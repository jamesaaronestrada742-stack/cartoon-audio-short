#!/usr/bin/env python3
"""Multi-voice Gemini TTS. Usage (repo root): tts.py <story>
example/<story>/dialogue.txt: one line per utterance, `[ROLE] text` (untagged = NARRATOR).
example/<story>/cast.json (optional): {"MERCHANT": "male-middle", "GIRL": {"profile": "girl"}, "X": {"voice": "Kore"}}
Writes voice.mp3 (clips back to back + 1.5 s tail), vo.json (line frames + per-frame mouth amplitude per role)
and script.txt (plain spoken text for timing.py). Re-runs only when dialogue/cast/voices change.
Requests are throttled and retried with backoff because the API enforces per-minute quotas."""
import base64, hashlib, json, os, pathlib, re, subprocess, sys, time, urllib.error, urllib.request, wave
import numpy as np

SR, FPS, LEAD, GAP, TAIL = 48000, 30, 0.15, 0.14, 1.5
PAUSE = 7        # seconds between requests
RETRIES = 5      # per model, on quota errors
story = sys.argv[1]
folder = pathlib.Path("example") / story
voices = json.loads(pathlib.Path("ops/voices.json").read_text())
cast = json.loads((folder / "cast.json").read_text()) if (folder / "cast.json").is_file() else {}
src = folder / "dialogue.txt" if (folder / "dialogue.txt").is_file() else folder / "script.txt"
lines = []
for ln in src.read_text().splitlines():
    ln = ln.strip()
    if not ln or ln.startswith("#"):
        continue
    m = re.match(r"\[([A-Za-z0-9_]+)\]\s*(.+)", ln)
    lines.append((m.group(1).upper(), m.group(2)) if m else ("NARRATOR", ln))
if not lines:
    raise SystemExit(f"::error::{src} has no lines")
key = hashlib.sha256(json.dumps([lines, cast, voices], sort_keys=True).encode()).hexdigest()[:16]
vo_json = folder / "vo.json"
if vo_json.is_file() and (folder / "voice.mp3").is_file() and json.loads(vo_json.read_text()).get("hash") == key:
    print("vo.json matches dialogue, keeping voice.mp3 (change the dialogue or cast to regenerate)")
    raise SystemExit(0)


def voice_for(role):
    if role == "NARRATOR":
        c = cast.get(role)
        return (c.get("voice") if isinstance(c, dict) else None) or voices["narrator"]
    c = cast.get(role, "male-adult")
    if isinstance(c, dict):
        c = c.get("voice") or c.get("profile", "male-adult")
    return voices["profiles"].get(c, c)


key_api = os.environ.get("GEMINI_API_KEY", "").strip()
if not key_api:
    raise SystemExit("::error::GEMINI_API_KEY secret is empty")


def synth(voice, text):
    """Returns (bytes, None) or (None, reason) where reason is 'quota' or 'voice'."""
    payload = {"contents": [{"parts": [{"text": text}]}],
               "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    reason = "voice"
    for model in ("gemini-3.8-flash-tts", "gemini-2.5-flash-preview-tts"):
        for attempt in range(RETRIES):
            req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                data=json.dumps(payload).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key_api})
            try:
                with urllib.request.urlopen(req, timeout=300) as r:
                    res = json.load(r)
                part = next(p["inlineData"] for p in res["candidates"][0]["content"]["parts"] if "inlineData" in p)
                return base64.b64decode(part["data"]), None
            except urllib.error.HTTPError as e:
                body = e.read().decode(errors="replace")
                print(f"{voice} {model}: HTTP {e.code}: {body[:160].replace(chr(10), ' ')}")
                if e.code in (429, 500, 503):
                    reason = "quota" if e.code == 429 else reason
                    wait = 20 * (attempt + 1)
                    m = re.search(r"retry in ([0-9.]+)s", body)
                    if m:
                        wait = min(90, float(m.group(1)) + 3)
                    print(f"waiting {wait:.0f}s before retry {attempt + 1}/{RETRIES}")
                    time.sleep(wait)
                    continue
                reason = "voice"
                break
            except (StopIteration, KeyError, IndexError):
                print(f"{voice} {model}: no audio in response")
                break
    return None, reason


def decode(raw_bytes):
    p = pathlib.Path("/tmp/clip_raw"); p.write_bytes(raw_bytes)
    fmt = [] if raw_bytes[:4] == b"RIFF" else ["-f", "s16le", "-ar", "24000", "-ac", "1"]
    out = subprocess.run(["ffmpeg", "-v", "error", *fmt, "-i", str(p), "-f", "f32le", "-ar", str(SR), "-ac", "1", "-"], check=True, stdout=subprocess.PIPE).stdout
    return np.frombuffer(out, dtype="<f4").copy()


def tidy(x):
    loud = np.where(np.abs(x) > 0.012)[0]
    if loud.size:
        x = x[max(0, loud[0] - int(0.03 * SR)): loud[-1] + int(0.06 * SR)]
    act = x[np.abs(x) > 0.02]
    rms = float(np.sqrt(np.mean(act.astype(np.float64) ** 2))) if act.size else 0.0
    if rms > 0:
        x = x * (0.1 / rms)
    peak = float(np.max(np.abs(x))) if x.size else 0.0
    return x * (0.95 / peak) if peak > 0.95 else x


clips = []
for n, (role, text) in enumerate(lines):
    if n:
        time.sleep(PAUSE)
    v = voice_for(role)
    raw, why = synth(v, text)
    if raw is None and role != "NARRATOR" and why == "voice":
        print(f"::warning::voice {v} unavailable for {role}, using narrator voice")
        raw, why = synth(voices["narrator"], text)
    if raw is None:
        raise SystemExit(f"::error::TTS failed ({why}) for [{role}] {text}")
    clips.append(tidy(decode(raw)))
    print(f"[{role}] {v}: {len(clips[-1]) / SR:.2f}s  {text}", flush=True)

t = LEAD
placed = []
for (role, text), c in zip(lines, clips):
    placed.append((role, text, t, t + len(c) / SR))
    t += len(c) / SR + GAP
vo_end = placed[-1][3]
total = int(round((vo_end + TAIL) * FPS))
track = np.zeros(int(round(total / FPS * SR)))
for (role, text, s, e), c in zip(placed, clips):
    i = int(round(s * SR)); track[i:i + len(c)] += c

amp = {r: np.zeros(total) for r in {p[0] for p in placed}}
for (role, text, s, e), c in zip(placed, clips):
    win = SR // FPS
    vals = [float(np.sqrt(np.mean(c[k:k + win].astype(np.float64) ** 2))) if len(c[k:k + win]) else 0.0 for k in range(0, len(c), win)]
    ref = max(float(np.percentile(vals, 92)), 1e-6)
    f0 = int(round(s * FPS))
    for j, v in enumerate(vals):
        if f0 + j < total:
            amp[role][f0 + j] = min(1.0, v / ref)

pcm = (np.clip(track, -1, 1) * 32767).astype("<i2")
with wave.open("/tmp/vo.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/vo.wav", "-b:a", "96k", "-ar", "48000", "-ac", "1", str(folder / "voice.mp3")], check=True)
out = {"hash": key, "fps": FPS, "total": total, "vo_seconds": round(vo_end, 3),
       "lines": [{"i": i, "role": r, "text": tx, "f0": int(round(s * FPS)), "f1": int(round(e * FPS)), "s": round(s, 3), "e": round(e, 3)} for i, (r, tx, s, e) in enumerate(placed)],
       "amp": {r: [round(float(v), 2) for v in a] for r, a in amp.items()}}
vo_json.write_text(json.dumps(out, separators=(",", ":")))
(folder / "script.txt").write_text("\n".join(tx for _, tx in lines) + "\n")
print(f"voice.mp3 {vo_end:.2f}s, total {total} frames")
