"""Synthesized dusk breeze + ocean waves + cheer SFX for Harbor Warning, mixed under voice.mp3."""
import numpy as np, subprocess, wave

SR = 48000
DUR = 450 / 30
N = int(DUR * SR)
rng = np.random.default_rng(19)

def load_voice():
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", "voice.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True
    ).stdout
    v = np.frombuffer(raw, np.float32).copy()
    out = np.zeros(N, np.float32)
    out[:min(N, len(v))] = v[:N]
    return out

def lp_fast(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)

def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR)
    j = min(N, i + len(sig))
    if i < N and j > i:
        buf[i:j] += sig[:j - i] * gain

def surf(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = lp_fast(rng.standard_normal(n).astype(np.float32), 420)
    mod = 0.55 + 0.45 * np.sin(2 * np.pi * 0.28 * t)
    return noise * mod * 0.14

def lantern_flicker():
    n = int(0.18 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 160 * t) * np.exp(-t * 28)).astype(np.float32) * 0.25

sfx = np.zeros(N, np.float32)
# Dusk breeze during street scene (0-4.5s)
breeze = lp_fast(rng.standard_normal(int(4.5 * SR)).astype(np.float32), 260) * 0.06
place(sfx, breeze, 0.0, 1.0)
for i in range(5):
    place(sfx, lantern_flicker(), 0.8 + i * 0.72, 0.6)
# Ocean surf across coast shots (4.5-15.0s)
place(sfx, surf(10.5), 4.5, 1.0)

voice = load_voice()
ve = np.abs(voice)
k = int(0.05 * SR)
ve = np.convolve(ve, np.ones(k) / k, "same")
mx = float(ve.max()) if ve.max() > 0 else 1.0
duck = 1 - 0.35 * np.clip(ve / (mx * 0.25), 0, 1)

mix = voice + sfx * duck
mix = np.tanh(mix * 0.95) / np.tanh(0.95)
fade = int(0.04 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)
pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open("mix_raw.wav", "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("ok", len(pcm) / SR)
