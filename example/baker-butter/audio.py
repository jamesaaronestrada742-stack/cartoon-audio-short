"""Synthesized music and SFX stems for "The Baker Who Caught Himself" (80.0 s, 2400 frames @ 30 fps).
Writes mono 16-bit PCM stems music.wav and sfx.wav only; tools/mix.py sets exact gated-RMS levels.
"""
import math
import os
import random
import struct
import wave

SR = 48000
DUR = 80.0
N = int(SR * DUR)

random.seed(42)


def write_wav(path, buf):
    mx = max(1e-6, max(abs(x) for x in buf))
    scale = 0.88 / mx if mx > 0.88 else 1.0
    data = bytearray(len(buf) * 2)
    for i, x in enumerate(buf):
        v = int(max(-1.0, min(1.0, x * scale)) * 32767)
        struct.pack_into("<h", data, i * 2, v)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data)


def add_note(buf, t0, dur, freq, amp=0.22, decay=5.0, harm=0.28):
    i0 = max(0, int(t0 * SR))
    i1 = min(N, int((t0 + dur) * SR))
    for i in range(i0, i1):
        t = (i - i0) / SR
        env = (1.0 - math.exp(-t * 95.0)) * math.exp(-t * decay)
        s = math.sin(2 * math.pi * freq * t) + harm * math.sin(4 * math.pi * freq * t)
        buf[i] += amp * env * s


def add_thud(buf, t0, f0=110.0, dur=0.28, amp=0.65):
    i0 = max(0, int(t0 * SR))
    i1 = min(N, int((t0 + dur) * SR))
    for i in range(i0, i1):
        t = (i - i0) / SR
        env = math.exp(-t * 14.0)
        freq = f0 * math.exp(-t * 8.0) + 38.0
        buf[i] += amp * env * math.sin(2 * math.pi * freq * t)


def add_gasp(buf, t0, dur=0.42, amp=0.25):
    i0 = max(0, int(t0 * SR))
    i1 = min(N, int((t0 + dur) * SR))
    prev = 0.0
    for i in range(i0, i1):
        t = (i - i0) / SR
        env = math.sin(math.pi * t / dur) ** 1.4
        n = random.uniform(-1.0, 1.0)
        # simple band-ish smooth
        hp = n - prev * 0.72
        prev = n
        buf[i] += amp * env * hp * 0.45


def add_clink(buf, t0, freq=1480.0, dur=0.35, amp=0.32):
    i0 = max(0, int(t0 * SR))
    i1 = min(N, int((t0 + dur) * SR))
    for i in range(i0, i1):
        t = (i - i0) / SR
        env = math.exp(-t * 12.0)
        buf[i] += amp * env * (
            math.sin(2 * math.pi * freq * t)
            + 0.45 * math.sin(2 * math.pi * freq * 2.02 * t)
        )


def add_sting(buf, t0, dur=1.4, amp=0.42):
    freqs = [220.0, 261.63, 329.63, 440.0]
    for f in freqs:
        add_note(buf, t0, dur, f, amp=amp / len(freqs), decay=2.4, harm=0.35)


def add_laugh_chatter(buf, t0, dur=1.6, amp=0.28):
    for k in range(8):
        tk = t0 + k * 0.16 + random.uniform(-0.02, 0.02)
        f = 340.0 + (k % 3) * 70.0 + random.uniform(-20, 20)
        add_note(buf, tk, 0.14, f, amp=amp * 0.45, decay=11.0, harm=0.25)


def build_music():
    m = [0.0] * N
    # Playful village pizzicato progression (C - Am - F - G)
    prog = [
        [261.63, 329.63, 392.00],
        [220.00, 261.63, 329.63],
        [174.61, 220.00, 261.63],
        [196.00, 246.94, 293.66],
    ]
    melody = [523.25, 493.88, 440.00, 392.00, 440.00, 392.00, 329.63, 392.00]
    beat = 0.50

    # Part 1: brisk village court groove (0.0s .. 48.0s)
    t = 0.0
    step = 0
    while t < 48.0:
        ch = prog[(step // 4) % len(prog)]
        add_note(m, t, 0.36, ch[0] * 0.5, amp=0.20, decay=6.5, harm=0.18)
        if step % 2 == 1:
            add_note(m, t, 0.25, ch[1], amp=0.12, decay=9.0, harm=0.15)
            add_note(m, t, 0.25, ch[2], amp=0.11, decay=9.0, harm=0.15)
        add_note(m, t, 0.28, melody[step % len(melody)], amp=0.10, decay=7.5, harm=0.2)
        t += beat
        step += 1

    # Part 2: suspense low pulse before reveal (48.0s .. 63.0s)
    t = 48.0
    while t < 63.0:
        add_note(m, t, 0.9, 130.81, amp=0.16, decay=3.0, harm=0.12)
        add_note(m, t + 0.5, 0.45, 155.56, amp=0.09, decay=5.5, harm=0.1)
        t += 1.0

    # Part 3: comedic bright resolution after twist (64.0s .. 80.0s)
    t = 64.0
    step = 0
    happy = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 392.00]
    while t < 79.2:
        ch = prog[(step // 4) % len(prog)]
        add_note(m, t, 0.42, ch[0] * 0.5, amp=0.22, decay=5.0, harm=0.2)
        add_note(m, t, 0.34, happy[step % len(happy)], amp=0.13, decay=6.0, harm=0.24)
        t += 0.48
        step += 1
    # Final warm tonic chord
    for f in [261.63, 329.63, 392.00, 523.25]:
        add_note(m, 78.6, 1.4, f, amp=0.14, decay=2.0, harm=0.2)
    return m


def build_sfx():
    s = [0.0] * N
    # Butter slam on table (~12.5 s)
    add_thud(s, 12.6, f0=125.0, dur=0.32, amp=0.80)
    add_clink(s, 12.62, freq=980.0, dur=0.22, amp=0.22)

    # Crowd gasp (~19.0 s)
    add_gasp(s, 19.2, dur=0.55, amp=0.38)

    # Judge arrives, brass scale clink (~26.5 s)
    add_clink(s, 26.8, freq=1560.0, dur=0.38, amp=0.34)

    # Baker laugh (~41.5 s)
    add_laugh_chatter(s, 41.5, dur=1.2, amp=0.30)

    # Bread drops on scale (~56.5 s), butter drops (~59.5 s)
    add_thud(s, 56.5, f0=95.0, dur=0.20, amp=0.45)
    add_clink(s, 56.55, freq=1320.0, dur=0.30, amp=0.30)
    add_thud(s, 59.5, f0=102.0, dur=0.20, amp=0.45)
    add_clink(s, 59.55, freq=1480.0, dur=0.30, amp=0.30)

    # Reveal sting ("your bread is short!") (~63.0 s)
    add_sting(s, 63.0, dur=1.5, amp=0.55)
    add_thud(s, 63.0, f0=140.0, dur=0.35, amp=0.72)

    # Village bursts out laughing (~67.5 s)
    add_laugh_chatter(s, 67.5, dur=1.8, amp=0.35)

    # Judge bangs gavel ("Case dismissed!") (~72.5 s)
    add_thud(s, 72.5, f0=175.0, dur=0.18, amp=0.85)
    add_thud(s, 72.78, f0=170.0, dur=0.18, amp=0.75)

    return s


def main():
    out_dir = os.path.dirname(os.path.abspath(__file__))
    write_wav(os.path.join(out_dir, "music.wav"), build_music())
    write_wav(os.path.join(out_dir, "sfx.wav"), build_sfx())
    print("Wrote music.wav and sfx.wav (%.1fs)" % DUR)


if __name__ == "__main__":
    main()
