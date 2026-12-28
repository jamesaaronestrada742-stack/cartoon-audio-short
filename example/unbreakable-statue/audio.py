#!/usr/bin/env python3
"""unbreakable-statue: music.wav + sfx.wav (48 kHz mono). Length and cue frames match story.js."""
import wave
import numpy as np

SR, DUR = 48000, 1402 / 30
N = int(round(SR * DUR))
rng = np.random.default_rng(3)
music, sfx = np.zeros(N), np.zeros(N)

def add(bus, frame, sig):
    i = int(frame / 30 * SR)
    sig = sig[:max(0, N - i)]
    bus[i:i + len(sig)] += sig

def tt(d):
    return np.arange(int(d * SR)) / SR

def tone(freq, d, decay, amp):
    t = tt(d)
    return amp * np.sin(2 * np.pi * freq * t) * np.exp(-decay * t) * np.minimum(1, t * 300)

def noise(d, decay, amp, smooth=1):
    t = tt(d)
    n = np.convolve(rng.uniform(-1, 1, len(t)), np.ones(smooth) / smooth, mode="same")
    return amp * n * np.exp(-decay * t)

# plucked march until the twist, then a low drone
bass = [110, 110, 146.8, 130.8]
for i, f in enumerate(range(0, 960, 15)):
    add(music, f, tone(bass[(i // 4) % 4], 0.45, 7, 0.5))
    if i % 2:
        add(music, f, noise(0.12, 30, 0.2, 4))
    for m in (2, 2.52, 3):
        if i % 4 == 0:
            add(music, f, tone(bass[(i // 4) % 4] * m, 1.2, 2.5, 0.09))
t = tt(DUR - 32)
add(music, 960, 0.22 * (np.sin(2 * np.pi * 73.4 * t) + 0.5 * np.sin(2 * np.pi * 110 * t)) * np.minimum(1, t))

sfx += np.convolve(rng.uniform(-1, 1, N), np.ones(60) / 60, mode="same") * 0.25
for f in (112, 206, 402, 764, 1030, 1076):  # whooshes on big moves
    w = noise(0.45, 0, 0.5, 14)
    add(sfx, f, w * np.sin(np.linspace(0, np.pi, len(w))) ** 2)
for f in range(410, 492, 8):  # footsteps
    add(sfx, f, tone(140, 0.1, 40, 0.4))
    add(sfx, f, noise(0.1, 50, 0.2, 6))
add(sfx, 580, tone(1400, 0.3, 18, 0.5))
add(sfx, 580, noise(0.3, 40, 0.3))
for hz, d, decay, amp in ((620, 1.2, 4, 0.6), (1337, 1.2, 5, 0.3), (2210, 0.8, 7, 0.2)):  # clang
    add(sfx, 610, tone(hz, d, decay, amp))
for f in (1004, 1340):
    add(sfx, f, tone(70, 0.7, 6, 0.9))
    add(sfx, f, noise(0.7, 7, 0.4, 30))
for f in (1036, 1048, 1060, 1344):  # creaks
    t = tt(0.4)
    add(sfx, f, 0.3 * np.sin(2 * np.pi * (190 * t + 6 * np.sin(38 * t))) * np.exp(-5 * t))
for f, a in ((1165, 0.8), (1175, 0.35), (1182, 0.18)):  # crown lands and bounces
    add(sfx, f, tone(1046, 0.6, 7, a * 0.6))
    add(sfx, f, tone(1568, 0.6, 9, a * 0.3))
    add(sfx, f, noise(0.2, 30, a * 0.3))
for i, hz in enumerate((523, 659, 784, 1046)):
    add(sfx, 1360 + i * 3, tone(hz, 0.9, 4, 0.25))

for name, data in (("music.wav", music), ("sfx.wav", sfx)):
    with wave.open(name, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(data, -1, 1) * 32767).astype("<i2").tobytes())
print(f"wrote music.wav, sfx.wav ({DUR:.2f}s)")
