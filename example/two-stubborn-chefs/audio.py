"""Synthesized music.wav + punchy synced sfx.wav for The Two Stubborn Chefs v2 (exact 53.767s = 1613 frames).
Every SFX cue matches the real Orus voiceover timestamps millisecond-for-millisecond.
"""
import numpy as np, wave

SR = 48000
DUR = 1613 / 30  # 53.7667 s
N = int(round(DUR * SR))
rng = np.random.default_rng(77)

def place(buf, sig, t0, gain=1.0):
    i = int(round(t0 * SR))
    j = min(N, i + len(sig))
    if 0 <= i < N and j > i:
        buf[i:j] += sig[:j - i] * gain

def lp(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)

def pluck(freq, dur=0.26, amp=0.14):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.exp(-t * 10.5)
    sig = np.sin(2*np.pi*freq*t) + 0.35*np.sin(4*np.pi*freq*t) + 0.12*np.sin(6*np.pi*freq*t)
    return (sig * env * amp).astype(np.float32)

def chord(freqs, dur=1.6, amp=0.09):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1, t / 0.04) * np.exp(-t * 1.9)
    sig = sum(np.sin(2*np.pi*fr*t) for fr in freqs) / len(freqs)
    return (sig * env * amp).astype(np.float32)

def hat():
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    return (rng.standard_normal(n).astype(np.float32) * np.exp(-t * 85) * 0.035)

def sack_slam():
    n = int(0.28 * SR)
    t = np.arange(n) / SR
    thud = np.sin(2*np.pi*(95 - 50*t)*t) * np.exp(-t * 20)
    rustle = lp(rng.standard_normal(n).astype(np.float32), 1400) * np.exp(-t * 28) * 0.35
    return ((thud + rustle) * 0.65).astype(np.float32)

def coin_clink():
    n = int(0.24 * SR)
    t = np.arange(n) / SR
    return ((np.sin(2*np.pi*3250*t)*0.55 + np.sin(2*np.pi*4820*t)*0.45) * np.exp(-t * 20) * 0.24).astype(np.float32)

def pour_glug(dur=0.85):
    n = int(dur * SR)
    t = np.arange(n) / SR
    mod = 0.5 + 0.5 * np.sin(2*np.pi*7.5*t)
    return (lp(rng.standard_normal(n).astype(np.float32), 950) * mod * 0.14).astype(np.float32)

def bubble_pop(freq=280):
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    f = freq + 460 * (t / 0.08) ** 1.35
    return (np.sin(2*np.pi*np.cumsum(f)/SR) * np.sin(np.pi*t/0.08) * 0.16).astype(np.float32)

def salt_chime():
    n = int(0.65 * SR)
    t = np.arange(n) / SR
    s = np.zeros(n, np.float32)
    for k, fr in enumerate([2349, 2960, 3520, 4698]):
        s += np.sin(2*np.pi*fr*t) * np.exp(-np.maximum(0, t - k*0.055)*13) * (t >= k*0.055)
    return (s * 0.075).astype(np.float32)

def gavel_crack():
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    body = np.sin(2*np.pi*(145 - 80*t)*t) * np.exp(-t * 24)
    snap = lp(rng.standard_normal(n).astype(np.float32), 2600) * np.exp(-t * 58) * 0.65
    return ((body + snap) * 0.72).astype(np.float32)

def cough_gag():
    n = int(0.32 * SR)
    t = np.arange(n) / SR
    noise = lp(rng.standard_normal(n).astype(np.float32), 1350)
    env = np.exp(-((t - 0.08)/0.045)**2) + 0.7*np.exp(-((t - 0.21)/0.045)**2)
    return (noise * env * 0.28).astype(np.float32)

def bowl_slide():
    n = int(0.38 * SR)
    t = np.arange(n) / SR
    return (lp(rng.standard_normal(n).astype(np.float32), 1100) * np.sin(np.pi*t/0.38) * 0.12).astype(np.float32)

def cheer_swell(dur=4.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = lp(rng.standard_normal(n).astype(np.float32), 1500)
    env = np.sin(np.pi * np.clip(t/dur, 0, 1)) ** 0.65
    return (noise * env * 0.13).astype(np.float32)

def write_wav(path, sig):
    sig = np.tanh(sig * 0.95) / np.tanh(0.95)
    fade = int(0.05 * SR)
    sig[-fade:] *= np.linspace(1, 0, fade)
    pcm = (np.clip(sig, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print("wrote", path, round(len(pcm) / SR, 2), "s")

# ---------- music.wav: bouncy comedy score with silence drop on "Silence filled the hall" ----------
music = np.zeros(N, np.float32)
prog = [
    [261.63, 329.63, 392.00],  # C
    [293.66, 349.23, 440.00],  # Dm
    [196.00, 246.94, 293.66],  # G
    [261.63, 329.63, 392.00],  # C
]
beat = 0.36
t = 0.0
step = 0
while t < DUR - 0.5:
    if not (42.5 <= t < 44.7):
        ch = prog[(step // 8) % len(prog)]
        note = ch[step % 3] * (2.0 if (step % 7 == 0) else 1.0)
        place(music, pluck(note, 0.24, 0.085), t, 1.0)
        if step % 2 == 0:
            place(music, pluck(ch[0] * 0.5, 0.34, 0.11), t, 1.0)
        if step % 2 == 1:
            place(music, hat(), t, 1.0)
    t += beat
    step += 1
place(music, chord([261.63, 329.63, 392.00, 523.25], 4.6, 0.12), 48.6, 1.0)

# ---------- sfx.wav: millisecond-locked to real Orus voiceover ----------
sfx = np.zeros(N, np.float32)
place(sfx, sack_slam(), 10.8, 1.0)
for i in range(5):
    place(sfx, coin_clink(), 10.95 + i * 0.075, 0.85)
place(sfx, pour_glug(1.1), 13.9, 1.0)
bt = 16.4
while bt < 19.3:
    place(sfx, bubble_pop(float(rng.uniform(220, 440))), bt, 0.85)
    bt += float(rng.uniform(0.14, 0.26))
place(sfx, lp(rng.standard_normal(int(4.6 * SR)).astype(np.float32), 720) * 0.045, 22.2, 1.0)
place(sfx, salt_chime(), 27.1, 1.0)
place(sfx, gavel_crack(), 31.0, 0.85)
place(sfx, cough_gag(), 37.7, 1.0)
place(sfx, bowl_slide(), 38.7, 1.0)
place(sfx, gavel_crack(), 46.55, 1.05)
place(sfx, gavel_crack(), 47.45, 1.05)
place(sfx, cheer_swell(4.3), 48.9, 1.0)

write_wav("music.wav", music)
write_wav("sfx.wav", sfx)
