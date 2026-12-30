#!/usr/bin/env python3
"""unbreakable-statue: music.wav + sfx.wav (48 kHz mono). Cue-driven: sound effects come from cues.json
(the story's CUES export) through tools/sfxlib.py, which prefers the CC0 recordings in assets/sfx/ and falls back to
synthesis per cue. Music uses the CC0 loops in assets/music/ (music_main*, music_tense*) when present, else the
procedural bed below."""
import json
import wave
import numpy as np
import sfxlib as sx

SR = sx.SR
TOTAL = int(json.load(open("vo.json"))["total"]) if __import__("os").path.exists("vo.json") else 1562
DUR = TOTAL / 30
N = int(round(SR * DUR))
music, sfx = np.zeros(N), np.zeros(N)
rng = np.random.default_rng(3)
cues = json.load(open("cues.json"))
TENSE = min([c["f"] for c in cues if c["kind"] == "pop"] or [int(TOTAL * 0.6)])
CODA = max([c["f"] for c in cues if c["kind"] == "chime"] or [TOTAL - 40]) - 20


def add(bus, frame, sig):
    sx.add(bus, frame, sig)


# calm mood loop until the twist lands
if not sx.place_loop(music, "music_main", 0, TENSE):
    # plucked march (procedural fallback)
    bass = [110, 110, 146.8, 130.8]
    for i, f in enumerate(range(0, TENSE - 30, 12)):
        add(music, f, sx.tone(bass[(i // 4) % 4], 0.4, 8, 0.5))
        if i % 2:
            add(music, f, sx.noise(0.1, 34, 0.22, 4))
        if i % 4 == 0:
            for m in (2, 2.52, 3):
                add(music, f, sx.tone(bass[(i // 4) % 4] * m, 1.1, 2.8, 0.09))
# tense mood loop from the twist to the coda
if not sx.place_loop(music, "music_tense", TENSE - 30, CODA):
    t = sx.tt((CODA - TENSE + 30) / 30)
    add(music, TENSE - 30, 0.2 * (np.sin(2 * np.pi * 73.4 * t) + 0.5 * np.sin(2 * np.pi * 110 * t)) * np.minimum(1, t))
    for f in range(TENSE, CODA, 18):
        add(music, f, sx.tone(55, 0.35, 9, 0.6))
# warm resolve that rings to the very end
t = sx.tt((TOTAL - CODA) / 30)
for hz, a in ((130.8, 0.2), (196, 0.13), (261.6, 0.09), (329.6, 0.06)):
    add(music, CODA, a * np.sin(2 * np.pi * hz * t) * np.minimum(1, t * 3))

sfx += np.convolve(rng.uniform(-1, 1, N), np.ones(60) / 60, mode="same") * 0.2   # room tone
for f in range(95, 175, 8):  # sculptor footsteps
    add(sfx, f, sx.tone(140, 0.1, 40, 0.4) + sx.noise(0.1, 50, 0.2, 6)[:int(0.1 * SR)])
sx.apply_cues(sfx, cues)

for name, data in (("music.wav", music), ("sfx.wav", sfx)):
    with wave.open(name, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(data, -1, 1) * 32767).astype("<i2").tobytes())
print(f"wrote music.wav, sfx.wav ({DUR:.2f}s, {len(cues)} cues)")
