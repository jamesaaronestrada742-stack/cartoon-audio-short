"""Reusable SFX generators (all synthesized, 48 kHz mono). audio.py imports this and calls apply_cues().
cues.json (written by tools/setup.sh from the story's CUES export): [{"f": frame, "kind": "laugh", "gain": 1, ...kwargs}]"""
import numpy as np

SR = 48000
_rng = np.random.default_rng(11)


def tt(d):
    return np.arange(int(d * SR)) / SR


def tone(freq, d, decay, amp):
    t = tt(d)
    return amp * np.sin(2 * np.pi * freq * t) * np.exp(-decay * t) * np.minimum(1, t * 300)


def noise(d, decay=0.0, amp=1.0, smooth=1):
    t = tt(d)
    n = np.convolve(_rng.uniform(-1, 1, len(t)), np.ones(smooth) / smooth, mode="same")
    return amp * n * np.exp(-decay * t)


def swell(sig, power=2):
    return sig * np.sin(np.linspace(0, np.pi, len(sig))) ** power


def _mix(*sigs):
    n = max(len(s) for s in sigs)
    out = np.zeros(n)
    for s in sigs:
        out[:len(s)] += s
    return out


def _put(out, sig, offset_s):
    """Add sig into out at offset_s seconds, clipped to the buffer (never raises on length)."""
    o = int(offset_s * SR)
    sig = sig[:max(0, len(out) - o)]
    out[o:o + len(sig)] += sig


def voiced(freq, d, formants=((700, 1), (1200, 0.6)), vib=5.0, amp=1.0):
    t = tt(d)
    f = freq * (1 + 0.02 * np.sin(2 * np.pi * vib * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k for k in range(1, 8))
    out = np.zeros_like(t)
    for fc, a in formants:
        out += a * src * np.sin(2 * np.pi * fc * t) * 0.5
    return amp * 0.5 * (src + out) * np.sin(np.linspace(0, np.pi, len(t))) ** 0.7


def clang(amp=1.0):
    s = [tone(hz, d, dc, a) for hz, d, dc, a in ((620, 1.4, 3.5, 0.6), (1337, 1.4, 4.5, 0.35), (2210, 0.9, 6, 0.25), (3150, 0.6, 9, 0.15))]
    return amp * _mix(*s, tone(1400, 0.35, 16, 0.5), noise(0.25, 40, 0.35))


def creak(amp=1.0):
    t = tt(0.45)
    return amp * 0.35 * np.sign(np.sin(2 * np.pi * 34 * t)) * np.sin(2 * np.pi * (230 * t + 5 * np.sin(29 * t))) * np.exp(-5 * t)


def thud(amp=1.0):
    return amp * _mix(tone(70, 0.7, 6, 0.9), noise(0.7, 7, 0.4, 30))


def rumble(d=2.0, amp=1.0):
    return amp * swell(noise(d, 0, 1.6, 220))


def pop(amp=1.0, hz=520):
    return amp * _mix(tone(hz, 0.16, 20, 0.7), swell(noise(0.45, 0, 0.5, 8)))


def whoosh(amp=1.0, d=0.3):
    return amp * swell(noise(d, 0, 0.45, 14))


def sparks(amp=1.0):
    return amp * _mix(noise(0.35, 9, 0.35, 2), tone(3800, 0.2, 20, 0.12), tone(5200, 0.15, 25, 0.08))


def ring(amp=1.0):
    return amp * _mix(*[tone(hz, 0.8, 6, k) for hz, k in ((1046, 0.6), (1568, 0.35), (2637, 0.18))], noise(0.2, 30, 0.2))


def chime(amp=1.0, notes=(523, 659, 784, 1046, 1318)):
    out = np.zeros(int(SR * (2.1 + 0.13 * len(notes))))
    for i, hz in enumerate(notes):
        _put(out, tone(hz, 1.9, 1.8, 0.24), i * 0.13)
    return amp * out


def laugh(n=6, d=1.6, amp=1.0):
    out = np.zeros(int(SR * d))
    for v in range(n):
        base, off = 150 + 40 * _rng.random() * 3, _rng.random() * 0.25
        for k in range(5):
            s = voiced(base * (1 + 0.04 * k), 0.11, ((800, 1), (1400, 0.5)), amp=0.7) + noise(0.11, 0, 0.05)
            _put(out, s * (1 - 0.12 * k), off + k * 0.2)
    return amp * 0.18 * out


def gasp(n=5, d=0.9, amp=1.0):
    out = np.zeros(int(SR * d))
    for v in range(n):
        t = tt(0.55)
        s = swell(sum(np.sin(2 * np.pi * (hz * t + 110 * t * t)) for hz in (330 + 40 * v, 415, 494, 590)) * 0.07 + noise(0.55, 0, 0.35, 10))
        _put(out, s, _rng.random() * 0.15)
    return amp * 0.5 * out


def murmur(d=2.0, amp=1.0):
    t = tt(d)
    n = np.convolve(_rng.uniform(-1, 1, len(t)), np.ones(40) / 40, mode="same")
    am = 0.55 + 0.45 * np.sin(2 * np.pi * 3.7 * t) * np.sin(2 * np.pi * 1.3 * t + 1)
    return amp * 1.4 * swell(n * am, 0.5)


def cheer(n=7, d=1.8, amp=1.0):
    out = np.zeros(int(SR * d))
    for v in range(n):
        _put(out, voiced(220 + 60 * _rng.random(), d * 0.8, ((900, 1), (1700, 0.5)), vib=6, amp=0.8), _rng.random() * 0.2)
    return amp * 0.16 * (out + noise(d, 0, 0.9, 6)[:len(out)] * swell(np.ones(len(out)), 1))


KINDS = {k: v for k, v in globals().items() if k in ("clang", "creak", "thud", "rumble", "pop", "whoosh", "sparks", "ring", "chime", "laugh", "gasp", "murmur", "cheer")}
CROWD_KINDS = ("laugh", "gasp", "murmur", "cheer")


def add(bus, frame, sig, fps=30):
    i = int(frame / fps * SR)
    sig = sig[:max(0, len(bus) - i)]
    bus[i:i + len(sig)] += sig


def apply_cues(bus, cues, fps=30):
    for c in cues:
        kw = {k: v for k, v in c.items() if k not in ("f", "kind", "gain")}
        add(bus, c["f"], KINDS[c["kind"]](**kw) * c.get("gain", 1.0), fps)
