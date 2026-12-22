"""Music and SFX stems for "The King's Empty Flowerpot" (54.60 s, 30 fps, 1638 frames).
Writes music.wav and sfx.wav stems only; tools/mix.py locks exact gated-RMS levels."""
import numpy as np, wave

SR = 48000
DUR = 1638 / 30
N = int(round(DUR * SR))
rng = np.random.default_rng(19)

def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR)
    j = min(N, i + len(sig))
    if 0 <= i < N and j > i:
        buf[i:j] += sig[: j - i] * gain

def lp_fast(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)

def tone(f, d, a=0.02, r=0.5):
    t = np.arange(int(d * SR)) / SR
    return (np.sin(2 * np.pi * f * t) * np.minimum(1, t / a) * np.exp(-t / r)).astype(np.float32)

def pluck(f, d=0.35):
    t = np.arange(int(d * SR)) / SR
    s = sum((0.55 ** k) * np.sin(2 * np.pi * f * (k + 1) * t) / (k + 1) for k in range(5))
    return (s * np.minimum(1, t / 0.004) * np.exp(-t / (d * 0.35))).astype(np.float32)

def thud(f0=95, d=0.35):
    t = np.arange(int(d * SR)) / SR
    return (np.sin(2 * np.pi * (f0 - 40 * t / d) * t) * np.exp(-t / 0.12)).astype(np.float32)

def whoosh(d=0.45):
    t = np.arange(int(d * SR)) / SR
    return (lp_fast(rng.standard_normal(len(t)).astype(np.float32), 1400) * np.sin(np.pi * t / d) ** 2 * 0.6).astype(np.float32)

def sparkle(d=1.1):
    t = np.arange(int(d * SR)) / SR
    s = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(1568, 4), (2093, 5), (2637, 6), (3136, 7)])
    return (s * 0.25).astype(np.float32)

def boil(d=2.2):
    t = np.arange(int(d * SR)) / SR
    s = np.zeros(len(t), np.float32)
    for _ in range(18):
        pos = int(rng.uniform(0, d - 0.12) * SR)
        bn = int(0.09 * SR)
        bt = np.arange(bn) / SR
        bf = rng.uniform(220, 520)
        b = np.sin(2 * np.pi * (bf + 180 * bt / 0.09) * bt) * np.sin(np.pi * bt / 0.09)
        s[pos : pos + bn] += b.astype(np.float32) * rng.uniform(0.25, 0.55)
    return lp_fast(s, 1800)

def sting():
    d = 1.8
    t = np.arange(int(d * SR)) / SR
    low = np.sin(2 * np.pi * 49 * t) * np.exp(-t * 1.4) * 1.0
    hit = lp_fast(rng.standard_normal(len(t)).astype(np.float32), 700) * np.exp(-t * 5.0) * 0.6
    ch = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 2.1) for f in (110.0, 130.8, 155.6)) * 0.35
    return (low + hit + ch).astype(np.float32)

def save_stem(path, samples):
    pcm = (np.clip(samples, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())

# ---------------- music: royal storybook loop -> stop at reveal -> warm resolution ----------------
music = np.zeros(N, np.float32)
REVEAL_T = 1110 / 30   # 37.0 s: "Instead, the king raised his voice."
CROWN_T = 1380 / 30    # 46.0 s: "Then the king placed the golden crown..."

chords = [
    (293.66, 369.99, 440.00), # D
    (246.94, 293.66, 369.99), # Bm
    (196.00, 246.94, 293.66), # G
    (220.00, 277.18, 329.63), # A
]
bar_len = 2.4
tt = 0.0
bar = 0
while tt < REVEAL_T:
    ch = chords[bar % 4]
    for f in ch:
        place(music, tone(f * 0.5, bar_len * 0.96, a=0.25, r=1.4), tt, 0.11)
    for b in range(4):
        tb = tt + b * (bar_len / 4)
        if tb >= REVEAL_T:
            break
        place(music, pluck(ch[b % 3], 0.35), tb, 0.22)
    bar += 1
    tt += bar_len

# Clean cut before the boiled-seed reveal
i0 = int((REVEAL_T - 0.1) * SR)
fade_len = int(0.1 * SR)
if i0 + fade_len <= N:
    music[i0 : i0 + fade_len] *= np.linspace(1, 0, fade_len)
music[i0 + fade_len : int(CROWN_T * SR)] = 0.0

# Tension drone during reveal & courtyard freeze
dn = int((CROWN_T - REVEAL_T) * SR)
td = np.arange(dn) / SR
drone = lp_fast((np.sin(2 * np.pi * 55 * td) + 0.4 * np.sin(2 * np.pi * 82.4 * td)).astype(np.float32), 450)
drone *= np.minimum(1, td / 0.8)
place(music, drone, REVEAL_T, 0.10)

# Warm major resolution as the crown lands on Milo
for k, ch in enumerate([(293.66, 369.99, 440.00), (392.00, 493.88, 587.33), (293.66, 369.99, 440.00, 587.33)]):
    for f in ch:
        place(music, tone(f * 0.5, 3.0, a=0.35, r=1.6), CROWN_T + k * 2.8, 0.13)

# ---------------- sfx cues (seconds = frame / 30) ----------------
F = lambda fr: fr / 30
sfx = np.zeros(N, np.float32)
place(sfx, whoosh(0.5), F(4), 0.45)          # hook push-in
place(sfx, sparkle(0.9), F(115), 0.35)       # single seed glow
place(sfx, sparkle(1.0), F(270), 0.40)       # crown gleams
place(sfx, whoosh(0.4), F(365), 0.65)        # white flash: "A year later"
place(sfx, sparkle(1.1), F(395), 0.45)       # giant glowing flowers reveal
place(sfx, thud(80, 0.3), F(530), 0.40)      # nervous Milo beat
for d_i in range(4):
    place(sfx, tone(980 - d_i * 60, 0.14, a=0.005, r=0.05), F(645 + d_i * 18), 0.18)  # water drops
place(sfx, thud(72, 0.35), F(760), 0.35)     # bare dirt beat
place(sfx, sting(), F(1110), 0.85)           # twist sting: "Instead..."
place(sfx, boil(2.8), F(1148), 0.70)         # boiling seeds cauldron
place(sfx, whoosh(0.38), F(1290), 0.55)      # flash: courtyard freezes
place(sfx, thud(65, 0.45), F(1292), 0.60)    # shock impact
place(sfx, sparkle(1.4), F(1445), 0.60)      # crown lands on Milo's head

save_stem("music.wav", music)
save_stem("sfx.wav", sfx)
print(f"wrote music.wav and sfx.wav ({DUR:.3f}s)")
