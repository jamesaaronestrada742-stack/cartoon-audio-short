"""Music and SFX stems for the bread-on-bridge short (50 s, 30 fps)."""
import numpy as np, wave

SR = 48000
DUR = 1500 / 30
N = int(DUR * SR)
rng = np.random.default_rng(3)


def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR)
    j = min(N, i + len(sig))
    if 0 <= i < N and j > i:
        buf[i:j] += sig[: j - i] * gain


def tone(f, d, a=0.02, r=0.6):
    t = np.arange(int(d * SR)) / SR
    return (np.sin(2 * np.pi * f * t) * np.minimum(1, t / a) * np.exp(-t / r)).astype(np.float32)


def thud(d=0.35):
    t = np.arange(int(d * SR)) / SR
    return (np.sin(2 * np.pi * (90 - 40 * t / d) * t) * np.exp(-t / 0.12)).astype(np.float32)


def burst(d=0.4, r=0.15):
    t = np.arange(int(d * SR)) / SR
    return (rng.standard_normal(len(t)) * np.exp(-t / r) * 0.4).astype(np.float32)


def save_stem(path, samples):
    pcm = (np.clip(samples, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


# ---------------- music: a gentle four-bar loop ----------------
music = np.zeros(N, np.float32)
chords = [(261.6, 329.6, 392.0), (220.0, 261.6, 329.6), (174.6, 220.0, 261.6), (196.0, 246.9, 293.7)]
for bar in range(int(DUR // 4) + 1):
    for f in chords[bar % 4]:
        place(music, tone(f * 0.5, 3.8, a=0.4, r=1.8), bar * 4.0, 0.12)

# ---------------- sfx at beat cues (seconds) ----------------
sfx = np.zeros(N, np.float32)
place(sfx, thud(), 7.2, 0.45)          # basket placed on the bridge
place(sfx, burst(), 15.3, 0.5)         # girl grabs the loaf
place(sfx, burst(0.8, 0.2), 20.2, 0.7) # trap springs
place(sfx, thud(0.6), 20.2, 0.6)
place(sfx, tone(880, 1.0, a=0.01, r=0.4), 30.2, 0.25)  # lantern reveal chime
place(sfx, thud(0.2), 36.2, 0.4)       # guard takes a bite

save_stem("music.wav", music)
save_stem("sfx.wav", sfx)
print(f"wrote music.wav and sfx.wav ({DUR:.3f}s)")
