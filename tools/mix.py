#!/usr/bin/env python3
"""Mix voice, music and SFX with fixed measured levels; no ducking or compression."""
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
    n = len(voice)
    if not n:
        raise SystemExit("voice track is empty")
    music = np.pad(music[:n], (0, max(0, n - len(music))))
    sfx = np.pad(sfx[:n], (0, max(0, n - len(sfx))))

    voice_rms = gated_rms(voice)
    voice_peak = float(np.max(np.abs(voice)))
    if voice_rms <= 0 or voice_peak <= 0:
        raise SystemExit("voice track is silent")

    target_music = voice_rms * (10 ** (-6 / 20))
    music_rms = rms(music)
    music_gain = target_music / music_rms if music_rms > 0 else 0.0
    music *= music_gain

    target_sfx = voice_rms * 0.5
    sfx_rms = rms(sfx)
    sfx_gain = min(target_sfx / sfx_rms, 0.5) if sfx_rms > 0 else 0.0
    sfx *= sfx_gain
    sfx_peak = float(np.max(np.abs(sfx)))
    peak_limit = 0.7 * voice_peak
    if sfx_peak > peak_limit and sfx_peak > 0:
        sfx *= peak_limit / sfx_peak
        sfx_gain *= peak_limit / sfx_peak

    mix = voice + music + sfx
    raw_peak = float(np.max(np.abs(mix)))
    final_gain = min(1.0, CEILING / raw_peak) if raw_peak > 0 else 1.0
    mix *= final_gain
    # Hard peak ceiling only; no dynamics processing or time alteration.
    mix = np.clip(mix, -CEILING, CEILING)
    write_wav("mix_raw.wav", mix)

    print(f"Voice gated RMS: {voice_rms:.6f} ({db(voice_rms):.2f} dBFS)")
    print(f"Voice peak:      {voice_peak:.6f} ({db(voice_peak):.2f} dBFS)")
    print(f"Music RMS:       {rms(music):.6f} ({db(rms(music)):.2f} dBFS), "
          f"{db(rms(music) / voice_rms):.2f} dB vs voice gated RMS")
    print(f"SFX RMS:         {rms(sfx):.6f} ({db(rms(sfx)):.2f} dBFS), "
          f"{db(rms(sfx) / voice_rms):.2f} dB vs voice gated RMS")
    print(f"SFX peak:        {np.max(np.abs(sfx)):.6f} "
          f"({np.max(np.abs(sfx)) / voice_peak:.3f}x voice peak; max 0.700x)")
    print(f"Final gain:      {final_gain:.6f}; final peak {np.max(np.abs(mix)):.6f}")
    print(f"Wrote mix_raw.wav ({len(mix) / SR:.3f}s)")


if __name__ == "__main__":
    main()
