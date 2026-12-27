#!/usr/bin/env python3
"""unbreakable-statue audio generator -> music.wav + sfx.wav (48 kHz mono 16-bit PCM, exact 104.70s)."""
import math, random, struct, wave

SR = 48000
DUR = 104.70
N = int(round(SR * DUR))

def write_wav(path, samples):
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for s in samples:
            v = max(-1.0, min(1.0, s))
            buf.extend(struct.pack("<h", int(v * 32767)))
        wf.writeframes(bytes(buf))

def env_ar(t, t0, a, r):
    if t < t0: return 0.0
    dt = t - t0
    if dt < a: return dt / max(a, 1e-4)
    return math.exp(-(dt - a) / max(r, 1e-4))

def main():
    rng = random.Random(101)
    music = [0.0] * N
    sfx = [0.0] * N

    # 1. Plucked Mediterranean comedy score -> silence drop (64.9-68.5s) -> bright payoff resolve
    prog = [261.63, 293.66, 329.23, 293.66, 261.63, 220.00, 246.94, 261.63]
    for i in range(N):
        t = i / SR
        if 64.9 <= t < 68.5:
            music[i] = 0.0
            continue
        fade_in = min(1.0, t / 1.2)
        fade_out = min(1.0, (DUR - t) / 2.2)
        g = fade_in * fade_out
        if t < 64.9:
            step = int(t * 2.0)
            f0 = prog[(step // 2) % len(prog)]
            lt = (t * 2.0) % 1.0
            pluck = math.sin(2 * math.pi * f0 * t) * math.exp(-lt * 4.8)
            fifth = 0.32 * math.sin(2 * math.pi * (f0 * 1.5) * t) * math.exp(-lt * 5.2)
            music[i] = 0.11 * g * (pluck + fifth)
        elif t < 84.4:
            # Tense low wobble pulse during lean/crown crash
            f0 = 130.81 if t < 74.4 else 110.0
            lt = (t * 3.0) % 1.0
            music[i] = 0.10 * g * math.sin(2 * math.pi * f0 * t) * math.exp(-lt * 6.0)
        else:
            lt = t - 84.4
            chord = [261.63, 329.23, 392.00, 523.25]
            r = chord[int(lt / 2.0) % len(chord)]
            beat = (lt * 2.4) % 1.0
            bounce = math.exp(-beat * 5.0)
            tri = 0.45 * math.sin(2 * math.pi * r * t) + 0.3 * math.sin(2 * math.pi * r * 1.25 * t)
            music[i] = 0.13 * g * tri * (0.45 + 0.55 * bounce)

    # 2. Gentle courtyard breeze bed
    lp = 0.0
    for i in range(N):
        t = i / SR
        lp = 0.97 * lp + 0.03 * rng.uniform(-1.0, 1.0)
        sfx[i] += lp * 0.08 * (0.6 + 0.4 * math.sin(2 * math.pi * 0.14 * t))

    # Cloth unveil whoosh (7.77s)
    i0 = int(7.77 * SR)
    lp_w = 0.0
    for j in range(int(0.95 * SR)):
        idx = i0 + j
        if idx < N:
            dt = j / SR
            env = env_ar(dt, 0.0, 0.12, 0.32)
            lp_w = 0.86 * lp_w + 0.14 * rng.uniform(-1, 1)
            sfx[idx] += 0.48 * lp_w * env

    # Guard stone thump (30.50s = f915)
    i0 = int(30.50 * SR)
    for j in range(int(0.35 * SR)):
        idx = i0 + j
        if idx < N:
            dt = j / SR
            sfx[idx] += 0.65 * math.sin(2 * math.pi * (95 - 35 * min(1.0, dt * 4)) * dt) * math.exp(-dt * 14)

    # Pebble bounce taps (57.2s, 59.1s, 61.2s, 63.3s)
    for pt in [57.2, 59.1, 61.2, 63.3]:
        i0 = int(pt * SR)
        for j in range(int(0.08 * SR)):
            idx = i0 + j
            if idx < N:
                dt = j / SR
                sfx[idx] += 0.34 * math.sin(2 * math.pi * 920 * dt) * math.exp(-dt * 52)

    # Click + wooden creak as pedestal leans (69.33s = f2080)
    i0 = int(69.33 * SR)
    for j in range(int(1.6 * SR)):
        idx = i0 + j
        if idx < N:
            dt = j / SR
            if dt < 0.08:
                sfx[idx] += 0.45 * math.sin(2 * math.pi * 1150 * dt) * math.exp(-dt * 48)
            else:
                creak_f = 185 + 35 * math.sin(dt * 19)
                sfx[idx] += 0.22 * math.sin(2 * math.pi * creak_f * dt) * math.exp(-(dt - 0.08) * 1.6)

    # Crown crash onto wooden crates + dust puff (80.33s = f2410)
    i0 = int(80.33 * SR)
    lp_c = 0.0
    for j in range(int(1.1 * SR)):
        idx = i0 + j
        if idx < N:
            dt = j / SR
            boom = math.sin(2 * math.pi * (120 - 65 * min(1.0, dt * 3)) * dt) * math.exp(-dt * 9.5)
            lp_c = 0.80 * lp_c + 0.20 * rng.uniform(-1, 1)
            sfx[idx] += 0.72 * (0.55 * boom + 0.65 * lp_c * math.exp(-dt * 5.0))

    # Cheerful comedy payoff chime on final punchline (98.5s)
    for k, freq in enumerate([523.25, 659.25, 783.99, 1046.50]):
        ci0 = int((98.5 + k * 0.11) * SR)
        for j in range(int(0.95 * SR)):
            idx = ci0 + j
            if idx < N:
                dt = j / SR
                sfx[idx] += 0.20 * math.sin(2 * math.pi * freq * dt) * math.exp(-dt * 3.8)

    write_wav("music.wav", music)
    write_wav("sfx.wav", sfx)
    print(f"Wrote music.wav & sfx.wav ({DUR:.2f}s, {SR}Hz mono 16-bit PCM)")

if __name__ == "__main__":
    main()
