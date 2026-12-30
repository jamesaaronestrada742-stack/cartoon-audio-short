#!/usr/bin/env python3
"""Multi-voice LOCAL TTS (kokoro-onnx). Usage (repo root): tts.py <story>
example/<story>/dialogue.txt: one line per utterance, `[ROLE] text` (untagged = NARRATOR).
example/<story>/cast.json: every speaking ROLE -> a profile name from ops/voices.json, or {"voice": "am_adam", "speed": 1.0}.

Voice lock (hard errors, so drift is impossible):
  * each role resolves to ONE (voice, speed) once and uses it for every line of the film
  * the narrator is the single voice in ops/voices.json (unless cast.json overrides it for the whole story)
  * every non-narrator role must be cast, and no two roles may share a voice
Writes voice.mp3 (clips back to back + 1.5 s tail), vo.json (line frames + per-frame mouth amplitude for CHARACTER
roles only; the narrator has no amplitude track and can never drive a mouth) and script.txt.
Re-runs only when dialogue/cast/voices change."""
import hashlib, json, pathlib, re, subprocess, sys, wave
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import kokoro_tts as K

SR, FPS, LEAD, GAP, TAIL = K.SR, 30, 0.15, 0.14, 1.5
ENGINE = "kokoro-onnx-1"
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


def normalize(c, where):
    """-> (voice id, speed)"""
    if isinstance(c, dict):
        if c.get("voice"):
            return c["voice"], float(c.get("speed", 1.0))
        c = c.get("profile")
    p = voices["profiles"].get(c) if isinstance(c, str) else None
    if p is not None:
        return p["voice"], float(p.get("speed", 1.0))
    if isinstance(c, str) and re.fullmatch(r"[abif][mf]_[a-z]+", c):
        return c, 1.0
    raise SystemExit(f"::error::{where}: unknown voice/profile {c!r} (profiles: {', '.join(voices['profiles'])})")


roles = list(dict.fromkeys(r for r, _ in lines))
lock = {}
for role in roles:
    if role == "NARRATOR":
        lock[role] = normalize(cast.get(role) or voices["narrator"], "NARRATOR")
    elif role in cast:
        lock[role] = normalize(cast[role], role)
    else:
        raise SystemExit(f"::error::casting: [{role}] speaks but has no voice in {folder}/cast.json (every character needs ONE locked voice)")
owners = {}
for role, (v, _) in lock.items():
    if v in owners:
        raise SystemExit(f"::error::casting: [{role}] and [{owners[v]}] both use voice {v}; each character needs a distinct voice")
    owners[v] = role

key = hashlib.sha256(json.dumps([ENGINE, lines, lock], sort_keys=True).encode()).hexdigest()[:16]
vo_json = folder / "vo.json"
if vo_json.is_file() and (folder / "voice.mp3").is_file() and json.loads(vo_json.read_text()).get("hash") == key:
    print("vo.json matches dialogue, keeping voice.mp3 (change the dialogue, cast or voices to regenerate)")
    raise SystemExit(0)

kokoro = K.load()
available = set(kokoro.get_voices())
for role, (v, _) in lock.items():
    if v not in available:
        raise SystemExit(f"::error::casting: [{role}] voice {v} is not in this Kokoro model")
print("voice lock:", {r: f"{v}@{s}" for r, (v, s) in lock.items()}, flush=True)

clips = []
for role, text in lines:
    v, s = lock[role]
    clips.append(K.tidy(K.speak(kokoro, v, s, text)))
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

# mouth amplitude: characters only, each from its OWN clips. The narrator gets no track at all.
amp = {r: np.zeros(total) for r in {p[0] for p in placed} if r != "NARRATOR"}
for (role, text, s, e), c in zip(placed, clips):
    if role == "NARRATOR":
        continue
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
out = {"hash": key, "engine": ENGINE, "fps": FPS, "total": total, "vo_seconds": round(vo_end, 3),
       "voices": {r: f"{v}@{s}" for r, (v, s) in lock.items()},
       "lines": [{"i": i, "role": r, "text": tx, "f0": int(round(s * FPS)), "f1": int(round(e * FPS)), "s": round(s, 3), "e": round(e, 3)} for i, (r, tx, s, e) in enumerate(placed)],
       "amp": {r: [round(float(v), 2) for v in a] for r, a in amp.items()}}
vo_json.write_text(json.dumps(out, separators=(",", ":")))
(folder / "script.txt").write_text("\n".join(tx for _, tx in lines) + "\n")
print(f"voice.mp3 {vo_end:.2f}s, total {total} frames")
