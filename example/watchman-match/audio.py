#!/usr/bin/env python3
"""watchman-match audio generator -> music.wav + sfx.wav (48 kHz mono 16-bit PCM, exact 20.0s)."""
import math, random, struct, wave

SR = 48000
DUR = 20.0
N = int(SR * DUR)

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
    rng = random.Random(42)
    music = [0.0] * N
    sfx = [0.0] * N

    # 1. Dynamic background music (mysterious low harbor pulse -> silence drop before flare -> playful warm resolve)
    bass_notes = [110.0, 110.0, 98.0, 82.4, 110.0, 130.8, 146.8, 110.0]
    for i in range(N):
        t = i / SR
        if 8.9 <= t < 10.2:
            # Dramatic silence drop right as lantern dies
            music[i] = 0.0
            continue
        fade_in = min(1.0, t / 1.2)
        fade_out = min(1.0, (DUR - t) / 1.4)
        g = fade_in * fade_out
        if t < 10.2:
            # Tense dark pluck pulse
            step = int(t * 1.5)
            f0 = bass_notes[step % len(bass_notes)]
            lt = (t * 1.5) % 1.0
            pluck = math.sin(2 * math.pi * f0 * t) * math.exp(-lt * 4.2)
            pad = 0.25 * math.sin(2 * math.pi * (f0 * 2.0) * t)
            music[i] = 0.12 * g * (pluck + pad)
        else:
            # Bright warm comedy-relief groove after flare
            lt = (t - 10.2)
            chord_idx = int(lt / 2.4) % 4
            roots = [261.63, 293.66, 329.23, 261.63]
            r = roots[chord_idx]
            beat = (lt * 2.5) % 1.0
            bounce = math.exp(-beat * 5.5)
            tri = 0.5 * math.sin(2 * math.pi * r * t) + 0.3 * math.sin(2 * math.pi * r * 1.25 * t) + 0.25 * math.sin(2 * math.pi * r * 1.5 * t)
            music[i] = 0.14 * g * tri * (0.45 + 0.55 * bounce)

    # 2. Synchronized SFX
    # Harbor wind/waves bed (subtle filtered noise)
    lp = 0.0
    for i in range(N):
        t = i / SR
        n = rng.uniform(-1.0, 1.0)
        lp = 0.965 * lp + 0.035 * n
        swell = 0.5 + 0.5 * math.sin(2 * math.pi * 0.18 * t)
        sfx[i] += lp * 0.18 * swell

    # Footsteps on pier (0.3s - 3.6s)
    for ft in [0.35, 0.85, 1.35, 1.85, 2.35, 2.85, 3.35]:
        i0 = int(ft * SR)
        for j in range(int(0.14 * SR)):
            idx = i0 + j
            if idx < N:
                dt = j / SR
                thump = math.sin(2 * math.pi * 92 * dt) * math.exp(-dt * 28)
                grit = rng.uniform(-1, 1) * math.exp(-dt * 45) * 0.25
                sfx[idx] += 0.42 * (thump + grit)

    # Lantern sputter (7.2s - 8.85s) + snuff out
    for st in [7.3, 7.65, 8.0, 8.32, 8.65, 8.9]:
        i0 = int(st * SR)
        for j in range(int(0.09 * SR)):
            idx = i0 + j
            if idx < N:
                dt = j / SR
                sfx[idx] += 0.28 * rng.uniform(-1, 1) * math.exp(-dt * 38)

    # Golden flare ignition whoosh + pop (10.2s)
    i0 = int(10.2 * SR)
    lp2 = 0.0
    for j in range(int(1.4 * SR)):
        idx = i0 + j
        if idx < N:
            dt = j / SR
            env = env_ar(dt, 0.0, 0.04, 0.42)
            pop = math.sin(2 * math.pi * (140 - 70 * min(1.0, dt * 3)) * dt) * math.exp(-dt * 12)
            lp2 = 0.85 * lp2 + 0.15 * rng.uniform(-1, 1)
            sfx[idx] += 0.65 * (0.55 * pop + 0.75 * lp2 * env)

    # Bright comedy chime on "I brought spares!" (17.2s)
    for k, freq in enumerate([523.25, 659.25, 783.99]):
        ci0 = int((17.2 + k * 0.11) * SR)
        for j in range(int(0.75 * SR)):
            idx = ci0 + j
            if idx < N:
                dt = j / SR
                sfx[idx] += 0.22 * math.sin(2 * math.pi * freq * dt) * math.exp(-dt * 4.5)

    write_wav("music.wav", music)
    write_wav("sfx.wav", sfx)
    print(f"Wrote music.wav & sfx.wav ({DUR:.2f}s, {SR}Hz mono 16-bit PCM)")

if __name__ == "__main__":
    main()
