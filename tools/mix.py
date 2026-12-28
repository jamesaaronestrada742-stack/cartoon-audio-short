#!/usr/bin/env python3
"""Mix voice, music and SFX with fixed measured levels; no ducking or compression.
Output runs as long as the longer of voice and music, so the bed rings out past the last word."""
import math
import subprocess
import sys
import wave
import numpy as np

SR = 48000
CEILING = 0.98


def decode(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-acodec", "pcm_f32le",
         "-ac", "1", "-ar", str(SR), "-"],
        check=True, stdout=subprocess.PIPE
    ).stdout
    return np.frombuffer(raw, dtype="<f4").copy()


def gated_rms(x):
    if not x.size:
        return 0.0
    peak = float(np.max(np.abs(x)))
    if peak == 0:
        return 0.0
    # Ignore silence and low-level room/noise floor; gate at -45 dBFS or 3% of peak.
    threshold = max(10 ** (-45 / 20), peak * 0.03)
    active = x[np.abs(x) >= threshold]
    return float(np.sqrt(np.mean(active.astype(np.float64) ** 2))) if active.size else 0.0


def rms(x):
    return float(np.sqrt(np.mean(x.astype(np.float64) ** 2))) if x.size else 0.0


def db(value):
    return 20 * math.log10(max(value, 1e-12))


def write_wav(path, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes(pcm.tobytes())


def main():
    if len(sys.argv) != 4:
        raise SystemExit("usage: python3 mix.py voice.mp3 music.wav sfx.wav")
    voice, music, sfx = (decode(p) for p in sys.argv[1:])
    if not voice.size:
        raise SystemExit("voice track is empty")
    n = max(len(voice), len(music))
    voice_rms = gated_rms(voice)
    voice_peak = float(np.max(np.abs(voice)))
    voice = np.pad(voice, (0, n - len(voice)))
    music = np.pad(music[:n], (0, max(0, n - len(music))))
    sfx = np.pad(sfx[:n], (0, max(0, n - len(sfx))))
    if voice_rms <= 0 or voice_peak <= 0:
        raise SystemExit("voice track is silent")

    music_rms = rms(music)
    if music_rms > 0:
        music *= voice_rms * (10 ** (-6 / 20)) / music_rms
    sfx_rms = rms(sfx)
    if sfx_rms > 0:
        sfx *= voice_rms * 0.5 / sfx_rms
    sfx_peak = float(np.max(np.abs(sfx)))
    if sfx_peak > 0.7 * voice_peak:
        sfx *= 0.7 * voice_peak / sfx_peak

    mix = voice + music + sfx
    fade = int(0.4 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)
    raw_peak = float(np.max(np.abs(mix)))
    final_gain = min(1.0, CEILING / raw_peak) if raw_peak > 0 else 1.0
    mix = np.clip(mix * final_gain, -CEILING, CEILING)
    write_wav("mix_raw.wav", mix)
    print(f"Voice gated RMS {db(voice_rms):.2f} dBFS; music {db(rms(music) / voice_rms):.2f} dB, sfx {db(rms(sfx) / voice_rms):.2f} dB vs voice")
    print(f"Wrote mix_raw.wav ({len(mix) / SR:.3f}s)")


if __name__ == "__main__":
    main()
