"""Synthesized playful comedy music (music.wav) + action SFX (sfx.wav) for The Two Stubborn Chefs.
Outputs both 48 kHz mono 16-bit PCM WAVs required by mix.py (voice.mp3 + music.wav + sfx.wav).
"""
import numpy as np, wave

SR = 48000
DUR = 2100 / 30  # 70.0 s
N = int(DUR * SR)
rng = np.random.default_rng(42)

def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR)
    j = min(N, i + len(sig))
    if i < N and j > i:
        buf[i:j] += sig[:j - i] * gain

def lp(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)

def pluck(freq, dur=0.28, amp=0.18):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.exp(-t * 11.0)
    sig = (np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * 2 * freq * t) + 0.12 * np.sin(2 * np.pi * 3 * freq * t))
    return (sig * env * amp).astype(np.float32)

def coin_clink():
    n = int(0.24 * SR)
    t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * 3150 * t) * 0.6 + np.sin(2 * np.pi * 4680 * t) * 0.4) * np.exp(-t * 22)
    return (s * 0.25).astype(np.float32)

def bubble_pop(freq=280):
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    f = freq + 420 * (t / 0.09) ** 1.4
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.09) * 0.14).astype(np.float32)

def gavel_thud():
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (125 - 65 * t) * t) * np.exp(-t * 24)
    snap = lp(rng.standard_normal(n).astype(np.float32), 1800) * np.exp(-t * 55) * 0.5
    return ((body + snap) * 0.55).astype(np.float32)

def salt_shimmer():
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    s = np.zeros(n, np.float32)
    for k, fr in enumerate([2200, 2790, 3320, 4180]):
        s += np.sin(2 * np.pi * fr * t) * np.exp(-np.maximum(0, t - k * 0.06) * 14) * (t >= k * 0.06)
    return (s * 0.06).astype(np.float32)

def cheer_swell(dur=3.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = lp(rng.standard_normal(n).astype(np.float32), 1250)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7
    return (noise * env * 0.12).astype(np.float32)

def write_wav(path, sig):
    sig = np.tanh(sig * 0.95) / np.tanh(0.95)
    fade = int(0.05 * SR)
    sig[-fade:] *= np.linspace(1, 0, fade)
    pcm = (np.clip(sig, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print("wrote", path, round(len(pcm) / SR, 2), "s")

# ---------- music.wav: light plucked village groove (pauses cleanly before Taste 2 reveal!) ----------
music = np.zeros(N, np.float32)
scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25]  # C major pentatonic
bass = [130.81, 146.83, 164.81, 196.00]
beat = 0.42
t = 0.0
step = 0
while t < DUR - 0.5:
    # dramatic silent beat right before Bruno grins on Tomas's bowl (55.2-58.2s)
    if not (55.2 <= t < 58.2):
        note = scale[(step * 3 + (step // 4)) % len(scale)]
        place(music, pluck(note, 0.30, 0.10), t, 1.0)
        if step % 2 == 0:
            place(music, pluck(bass[(step // 2) % len(bass)], 0.42, 0.11), t, 1.0)
    t += beat
    step += 1

# ---------- sfx.wav: synced 1:1 to story.js cues ----------
sfx = np.zeros(N, np.float32)
# Marco slams gold coins (~13.0s)
for i in range(4):
    place(sfx, coin_clink(), 13.0 + i * 0.09, 0.85)
# Marco wild bubbling cauldron (15.3-25.5s)
bt = 15.3
while bt < 25.5:
    place(sfx, bubble_pop(float(rng.uniform(220, 420))), bt, 0.75)
    bt += float(rng.uniform(0.18, 0.34))
# Tomas calm gentle simmer hiss (27.0-40.5s)
hiss = lp(rng.standard_normal(int(13.5 * SR)).astype(np.float32), 680) * 0.035
place(sfx, hiss, 27.0, 1.0)
# Salt pinch shimmer (~36.0s)
place(sfx, salt_shimmer(), 36.0, 1.0)
# Hall gavel lower at Taste 1 (~42.5s)
place(sfx, gavel_thud(), 42.6, 0.85)
# Cough / recoil pop (~49.5s)
place(sfx, bubble_pop(175), 49.5, 1.1)
# Winning double gavel bang (60.8s & 62.1s)
place(sfx, gavel_thud(), 60.8, 1.0)
place(sfx, gavel_thud(), 62.1, 1.0)
# Finale crowd cheer (65.0-69.5s)
place(sfx, cheer_swell(4.4), 65.0, 1.0)

write_wav("music.wav", music)
write_wav("sfx.wav", sfx)
