#!/usr/bin/env python3
"""VO-first pause/silence + phrase alignment -> words.json + phrases.json.

Usage:
  python3 tools/timing.py voice.mp3 script.txt [--out work/] [--use-whisper]

By default uses fast, zero-dependency pause/silence + DP phrase alignment
(ffprobe duration + ffmpeg silencedetect with adaptive dB fallback).
Pass --use-whisper only if faster-whisper/whisper is intentionally installed.
Always records exact alignment method and labels word timings as phrase-spread estimates
when using silence alignment.
"""
import functools, json, os, re, subprocess, sys

FPS = 30

def syll(w):
    w = re.sub(r"[^a-z]", "", w.lower())
    if not w: return 1
    if w.isdigit(): return 2
    v = re.findall(r"[aeiouy]+", w); n = len(v)
    if w.endswith("e") and n > 1 and not w.endswith("le"): n -= 1
    return max(1, n)

def duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
        capture_output=True, text=True, check=True
    ).stdout.strip()
    return float(out)

def detect_silences(path, db=-35, mind=0.12):
    err = subprocess.run(
        ["ffmpeg", "-i", path, "-af", f"silencedetect=n={db}dB:d={mind}", "-f", "null", "-"],
        capture_output=True, text=True
    ).stderr
    starts = [float(x) for x in re.findall(r"silence_start:\s*([\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end:\s*([\d.]+)", err)]
    D = duration(path)
    segs = []
    cur = 0.0
    for s, e in zip(starts, ends + [D] * max(0, len(starts) - len(ends))):
        if s - cur > 0.08:
            segs.append([round(cur, 3), round(s, 3)])
        cur = e
    if D - cur > 0.08:
        segs.append([round(cur, 3), round(D, 3)])
    return segs, D

def speech_segments(path, expected_phrases=1):
    """Adaptive silence threshold so noisy or tightly edited VO still splits cleanly."""
    best_segs, D, best_db = None, 0.0, -35
    for db, mind in [(-35, 0.14), (-32, 0.12), (-28, 0.11), (-24, 0.10)]:
        segs, D = detect_silences(path, db=db, mind=mind)
        if best_segs is None or (len(segs) >= min(expected_phrases, 2) and abs(len(segs) - expected_phrases) < abs(len(best_segs) - expected_phrases)):
            best_segs, best_db = segs, db
        if expected_phrases > 2 and len(segs) >= max(2, int(expected_phrases * 0.55)):
            best_segs, best_db = segs, db
            break
    if not best_segs:
        best_segs = [[0.0, round(D, 3)]]
    return best_segs, D, best_db

def whisper_words(path):
    try:
        from faster_whisper import WhisperModel
        m = WhisperModel("base.en", compute_type="int8")
        segs, _ = m.transcribe(path, word_timestamps=True)
        return [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "exact": True} for s in segs for w in s.words]
    except Exception:
        pass
    try:
        import whisper
        r = whisper.load_model("base.en").transcribe(path, word_timestamps=True)
        return [{"w": w["word"].strip(), "s": round(w["start"], 3), "e": round(w["end"], 3), "exact": True} for s in r["segments"] for w in s["words"]]
    except Exception:
        return None

def split_phrases(script):
    raw = re.findall(r"[^,.;:!?]+[,.;:!?\"”']*", script.replace("\n", " "))
    return [p.strip() for p in raw if p.strip()]

def align(script, segs):
    phrases = split_phrases(script)
    P, S = len(phrases), len(segs)
    if P == 0:
        return [], [], 0.0
    syl = [sum(syll(w) for w in p.split()) for p in phrases]
    tot_syl = max(1, sum(syl))
    tot_dur = max(0.1, sum(e - s for s, e in segs))
    rate = tot_syl / tot_dur
    INF = 1e9

    @functools.lru_cache(None)
    def best(i, j):
        if i == P and j == S: return (0.0, ())
        if i == P or j == S: return (INF, ())
        out = (INF, ())
        max_k = min(P, i + max(4, P - S + 2))
        max_l = min(S, j + max(3, S - P + 2))
        for k in range(i + 1, max_k + 1):
            for l in range(j + 1, max_l + 1):
                if k - i > 1 and l - j > 1:
                    continue
                d = segs[l - 1][1] - segs[j][0]
                s_ = sum(syl[i:k]) / rate
                cost = (d - s_) ** 2 / max(d, 0.3)
                cost += sum(0.35 for m in range(i, k - 1) if re.search(r"[.!?][\"”']?$", phrases[m]))
                cost += sum(1.5 * (segs[m + 1][0] - segs[m][1]) for m in range(j, l - 1))
                sub = best(k, l)
                if sub[0] + cost < out[0]:
                    out = (sub[0] + cost, ((i, k, j, l),) + sub[1])
        return out

    cost, plan = best(0, 0)
    if not plan:
        # Linear syllable-proportional fallback if DP could not partition (e.g. 1 huge segment)
        a0, b0 = segs[0][0], segs[-1][1]
        t = a0
        plan = []
        words, phr = [], []
        for p, sy_p in zip(phrases, syl):
            pd = (b0 - a0) * (sy_p / tot_syl)
            a, b = t, t + pd
            phr.append({
                "text": p, "s": round(a, 3), "e": round(b, 3),
                "f0": int(round(a * FPS)), "f1": int(round(b * FPS)),
                "confidence": "estimated-proportional"
            })
            ws = p.split(); sy = [syll(w) for w in ws]; T = max(1, sum(sy)); wt = a
            for w, s_ in zip(ws, sy):
                d = pd * s_ / T
                words.append({"w": w, "s": round(wt, 3), "e": round(wt + d, 3), "exact": False})
                wt += d
            t = b
        return words, phr, -1.0

    words, phr = [], []
    for i, k, j, l in plan:
        a, b = segs[j][0], segs[l - 1][1]
        text = " ".join(phrases[i:k])
        ws = text.split()
        sy = [syll(w) for w in ws]
        T = max(1, sum(sy))
        t = a
        phr.append({
            "text": text, "s": round(a, 3), "e": round(b, 3),
            "f0": int(round(a * FPS)), "f1": int(round(b * FPS)),
            "confidence": "pause-aligned"
        })
        for w, s_ in zip(ws, sy):
            d = (b - a) * s_ / T
            words.append({"w": w, "s": round(t, 3), "e": round(t + d, 3), "exact": False})
            t += d
    return words, phr, cost

if __name__ == "__main__":
    use_whisper = "--use-whisper" in sys.argv
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    out = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else "."
    if out in args:
        args.remove(out)
    os.makedirs(out, exist_ok=True)
    audio = args[0]
    script = open(args[1], encoding="utf-8").read() if len(args) > 1 and os.path.exists(args[1]) else (args[1] if len(args) > 1 else None)
    expected = len(split_phrases(script)) if script else 1
    segs, D, db = speech_segments(audio, expected_phrases=expected)
    words = whisper_words(audio) if use_whisper else None
    if words:
        phr = []; cur = []
        for w in words:
            cur.append(w)
            if re.search(r"[,.;:!?]$", w["w"]):
                phr.append({
                    "text": " ".join(x["w"] for x in cur),
                    "s": cur[0]["s"], "e": cur[-1]["e"],
                    "f0": int(round(cur[0]["s"] * FPS)), "f1": int(round(cur[-1]["e"] * FPS)),
                    "confidence": "whisper-word"
                })
                cur = []
        if cur:
            phr.append({
                "text": " ".join(x["w"] for x in cur),
                "s": cur[0]["s"], "e": cur[-1]["e"],
                "f0": int(round(cur[0]["s"] * FPS)), "f1": int(round(cur[-1]["e"] * FPS)),
                "confidence": "whisper-word"
            })
        src = "whisper"
        method = "whisper-word-timestamps"
    elif script:
        words, phr, cost = align(script, segs)
        src = f"silence-phrase-dp (db={db}, cost={cost:.2f})"
        method = "silence-phrase-dp"
    else:
        print("ERROR: script.txt is required for pause/silence + phrase alignment.")
        sys.exit(2)

    with open(os.path.join(out, "words.json"), "w", encoding="utf-8") as f:
        json.dump(words, f, indent=1)
    with open(os.path.join(out, "phrases.json"), "w", encoding="utf-8") as f:
        json.dump({
            "duration": round(D, 3),
            "fps": FPS,
            "frames30": int(round(D * FPS)),
            "source": src,
            "timeline_alignment_method": method,
            "word_timestamps_exact": bool(words and words[0].get("exact")),
            "silence_threshold_db": db,
            "segments": segs,
            "phrases": phr
        }, f, indent=1)
    print(f"source={src} duration={D:.3f}s frames30={int(round(D*FPS))} phrases={len(phr)}")
    for p in phr:
        print(f"{p['s']:6.2f}-{p['e']:6.2f}  f{p['f0']:4d}-{p['f1']:4d}  [{p['confidence']}]  {p['text']}")
