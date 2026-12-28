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

def swell(sig):
    return sig * np.sin(np.linspace(0, np.pi, len(sig))) ** 2

# plucked march until the twist, low drone with a pulse, then a warm resolve that rings to the end
bass = [110, 110, 146.8, 130.8]
for i, f in enumerate(range(0, 960, 12)):
    add(music, f, tone(bass[(i // 4) % 4], 0.4, 8, 0.5))
    if i % 2:
        add(music, f, noise(0.1, 34, 0.22, 4))
    if i % 4 == 0:
        for m in (2, 2.52, 3):
            add(music, f, tone(bass[(i // 4) % 4] * m, 1.1, 2.8, 0.09))
t = tt(1245 / 30 - 32)
add(music, 960, 0.2 * (np.sin(2 * np.pi * 73.4 * t) + 0.5 * np.sin(2 * np.pi * 110 * t)) * np.minimum(1, t))
for f in range(975, 1170, 18):
    add(music, f, tone(55, 0.35, 9, 0.6))
t = tt(DUR - 1245 / 30)
for hz, a in ((130.8, 0.2), (196, 0.13), (261.6, 0.09), (329.6, 0.06)):
    add(music, 1245, a * np.sin(2 * np.pi * hz * t) * np.minimum(1, t * 3))

sfx += np.convolve(rng.uniform(-1, 1, N), np.ones(60) / 60, mode="same") * 0.22
for f in (60, 112, 204, 306, 353, 400, 498, 662, 764, 966, 1030, 1078, 1252, 1308):  # camera whooshes
    add(sfx, f, swell(noise(0.3, 0, 0.45, 14)))
for f in range(410, 462, 8):  # footsteps
    add(sfx, f, tone(140, 0.1, 40, 0.4))
    add(sfx, f, noise(0.1, 50, 0.2, 6))
for f in (270, 278, 286):  # crowd chuckle
    add(sfx, f, swell(noise(0.18, 0, 0.3, 20)))
add(sfx, 580, tone(1400, 0.35, 16, 0.55))
add(sfx, 580, noise(0.25, 40, 0.35))
for hz, d, decay, amp in ((620, 1.4, 3.5, 0.6), (1337, 1.4, 4.5, 0.35), (2210, 0.9, 6, 0.25), (3150, 0.6, 9, 0.15)):  # metallic clang
    add(sfx, 607, tone(hz, d, decay, amp))
for f, hz in ((612, 880), (645, 660), (1046, 990)):  # emote pops
    add(sfx, f, tone(hz, 0.12, 25, 0.3))
add(sfx, 672, swell(noise(0.6, 0, 0.3, 30)))  # crouch cloth
for f in (850, 863, 876):  # finger taps on wood
    add(sfx, f, tone(210, 0.12, 35, 0.55))
add(sfx, 1004, tone(70, 0.7, 6, 0.9))
add(sfx, 1004, noise(0.7, 7, 0.4, 30))
add(sfx, 1012, tone(520, 0.16, 20, 0.7))  # shim pops and slides
add(sfx, 1012, swell(noise(0.45, 0, 0.5, 8)))
add(sfx, 1020, swell(noise(2.0, 0, 1.6, 220)))  # heavy stone rumble
for f in (1034, 1048, 1062, 1340):  # dry wood creaks
    t = tt(0.45)
    add(sfx, f, 0.35 * np.sign(np.sin(2 * np.pi * 34 * t)) * np.sin(2 * np.pi * (230 * t + 5 * np.sin(29 * t))) * np.exp(-5 * t))
t = tt(0.8)  # synthesized crowd gasp: rising breath plus voiced formants
gasp = sum(np.sin(2 * np.pi * (hz * t + 90 * t * t)) for hz in (330, 415, 494, 590)) * 0.08
add(sfx, 1042, swell(gasp + noise(0.8, 0, 0.5, 10)[:len(t)]))
for f, a in ((1165, 0.85), (1176, 0.4), (1184, 0.2)):  # crown rings and bounces
    for hz, k in ((1046, 0.6), (1568, 0.35), (2637, 0.18)):
        add(sfx, f, tone(hz, 0.8, 6, a * k))
    add(sfx, f, noise(0.2, 30, a * 0.3))
add(sfx, 1340, tone(65, 0.8, 5, 0.8))
for i, hz in enumerate((523, 659, 784, 1046, 1318)):  # final chime tail
    add(sfx, 1344 + i * 4, tone(hz, 1.9, 1.8, 0.24))

for name, data in (("music.wav", music), ("sfx.wav", sfx)):
    with wave.open(name, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(data, -1, 1) * 32767).astype("<i2").tobytes())
print(f"wrote music.wav, sfx.wav ({DUR:.2f}s)")
