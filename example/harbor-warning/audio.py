"""Synthesized music bed (music.wav) + dusk/ocean SFX (sfx.wav) for Harbor Warning."""
import numpy as np, wave

SR = 48000
DUR = 410 / 30
N = int(DUR * SR)
rng = np.random.default_rng(19)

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

def save_wav(path, sig):
    pcm = (np.clip(sig, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())

# Soft atmospheric music bed (low warm pad chord progression)
t = np.arange(N, dtype=np.float32) / SR
music = np.zeros(N, dtype=np.float32)
chords = [(0.0, 4.3, [146.83, 220.0, 261.63]), (4.3, 4.85, [130.81, 196.0, 246.94]), (9.15, DUR - 9.15, [174.61, 220.0, 261.63])]
for t0, dur, freqs in chords:
    n = int(dur * SR)
    tc = np.arange(n, dtype=np.float32) / SR
    env = np.minimum(1.0, tc / 0.4) * np.minimum(1.0, (dur - tc) / 0.4)
    pad = sum(np.sin(2 * np.pi * f * tc) for f in freqs) / len(freqs)
    place(music, (pad * env * 0.12).astype(np.float32), t0, 1.0)

# SFX track: dusk breeze + lantern flicker + ocean surf
sfx = np.zeros(N, dtype=np.float32)
breeze = lp_fast(rng.standard_normal(int(4.3 * SR)).astype(np.float32), 260) * 0.08
place(sfx, breeze, 0.0, 1.0)

for i in range(5):
    nf = int(0.16 * SR)
    tf = np.arange(nf, dtype=np.float32) / SR
    pop = (np.sin(2 * np.pi * 160 * tf) * np.exp(-tf * 28)).astype(np.float32) * 0.18
    place(sfx, pop, 0.8 + i * 0.65, 1.0)

ns = int((DUR - 4.3) * SR)
ts = np.arange(ns, dtype=np.float32) / SR
surf = lp_fast(rng.standard_normal(ns).astype(np.float32), 420) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.28 * ts)) * 0.16
place(sfx, surf.astype(np.float32), 4.3, 1.0)

save_wav("music.wav", music)
save_wav("sfx.wav", sfx)
print("ok music.wav + sfx.wav", N / SR)
