#!/usr/bin/env python3
"""Hybrid multi-voice TTS. Usage (repo root): tts.py <story>
example/<story>/dialogue.txt: one utterance per line, `[ROLE] text` or `[ROLE][emotion] text` (untagged = NARRATOR).
example/<story>/cast.json: every speaking ROLE -> a profile name from ops/voices.json, or {"voice": "am_adam", "speed": 1.0, "gemini": "Charon"}.

Engines
  * NARRATOR: always local Kokoro `am_fenrir` (ops/voices.json `narrator`), neutral delivery, never routed to Gemini, no emotion.
  * CHARACTERS: Gemini TTS (locked Gemini voice per role + the emotion tag as acting direction) when GEMINI_API_KEY is set; otherwise (or if any
    Gemini call fails) the locked Kokoro voice with that emotion's prosody tuning. The engine is chosen once per run for ALL characters, so
    a character never changes voice mid-film. CHARACTER_TTS=auto|gemini|kokoro overrides; with `gemini` a Gemini failure FAILS the run
    (ops/vo.sh sets it whenever the key exists, so CI never silently ships Kokoro characters).
Voice lock (hard errors): every role resolves to ONE voice per engine; every non-narrator role must be cast; no two roles share a voice.
Writes voice.mp3 (clips back to back + 1.5 s tail), vo.json (line frames, emotions, locked voices, per-frame mouth amplitude for CHARACTER
roles only: the narrator has no track and can never drive a mouth) and script.txt. Re-runs only when dialogue/cast/voices/engine change."""
import hashlib, json, os, pathlib, re, subprocess, sys, time, wave
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import kokoro_tts as K
import acting

SR, FPS, LEAD, GAP, TAIL = K.SR, 30, 0.15, 0.14, 1.5
story = sys.argv[1]
folder = pathlib.Path("example") / story
voices = acting.CFG
cast = json.loads((folder / "cast.json").read_text()) if (folder / "cast.json").is_file() else {}
src = folder / "dialogue.txt" if (folder / "dialogue.txt").is_file() else folder / "script.txt"
lines = []  # (role, emotion, text)
for ln in src.read_text().splitlines():
    ln = ln.strip()
    if not ln or ln.startswith("#"):
        continue
    m = re.match(r"\[([A-Za-z0-9_]+)\]\s*(?:\[([A-Za-z-]+)\]\s*)?(.+)", ln)
    role, emo, text = (m.group(1).upper(), (m.group(2) or "").lower(), m.group(3)) if m else ("NARRATOR", "", ln)
    if role == "NARRATOR" and emo:
        print(f"::warning::narrator lines are always neutral Kokoro am_fenrir; ignoring [{emo}] on: {text[:40]}")
        emo = ""
    acting.emotion(emo or "neutral")  # validates the tag
    lines.append((role, emo or "neutral", text))
if not lines:
    raise SystemExit(f"::error::{src} has no lines")


def resolve(c, where):
    """-> {"kokoro": (voice, speed), "gemini": name or None}"""
    gem = c.get("gemini") if isinstance(c, dict) else None
    if isinstance(c, dict):
        if c.get("voice"):
            return {"kokoro": (c["voice"], float(c.get("speed", 1.0))), "gemini": gem}
        c = c.get("profile")
    p = voices["profiles"].get(c) if isinstance(c, str) else None
    if p is not None:
        return {"kokoro": (p["voice"], float(p.get("speed", 1.0))), "gemini": gem or p.get("gemini")}
    if isinstance(c, str) and re.fullmatch(r"[abif][mf]_[a-z]+", c):
        return {"kokoro": (c, 1.0), "gemini": gem}
    raise SystemExit(f"::error::{where}: unknown voice/profile {c!r} (profiles: {', '.join(voices['profiles'])})")


roles = list(dict.fromkeys(r for r, _, _ in lines))
lock = {}
for role in roles:
    if role == "NARRATOR":
        n = voices["narrator"]
        lock[role] = {"kokoro": (n["voice"], float(n.get("speed", 1.0))), "gemini": None}  # the narrator is locked: cast.json cannot change it
    elif role in cast:
        lock[role] = resolve(cast[role], role)
    else:
        raise SystemExit(f"::error::casting: [{role}] speaks but has no voice in {folder}/cast.json (every character needs ONE locked voice)")
chars = [r for r in roles if r != "NARRATOR"]
for engine in ("kokoro", "gemini"):
    owners = {}
    for r in roles:
        if engine == "gemini" and r == "NARRATOR":
            continue
        v = lock[r][engine][0] if engine == "kokoro" else lock[r]["gemini"]
        if v is None:
            continue
        if v in owners:
            raise SystemExit(f"::error::casting: [{r}] and [{owners[v]}] both use {engine} voice {v}; each character needs a distinct voice")
        owners[v] = r

mode = os.environ.get("CHARACTER_TTS", "auto").lower()
have_key = bool(acting.gemini_key())
can_gemini = have_key and all(lock[r]["gemini"] for r in chars)
if mode == "gemini" and not can_gemini:
    raise SystemExit("::error::CHARACTER_TTS=gemini needs GEMINI_API_KEY and a gemini voice for every character")
engine_chars = "gemini" if (mode in ("auto", "gemini") and can_gemini and chars) else "kokoro"


def fingerprint(engine):
    return hashlib.sha256(json.dumps(["hybrid-1", engine, acting.GEMINI_MODELS[0] if engine == "gemini" else "", lines, {r: {"kokoro": list(v["kokoro"]), "gemini": v["gemini"]} for r, v in lock.items()}, acting.EMOTIONS if engine == "kokoro" else {e: acting.EMOTIONS[e].get("direction") for e in acting.EMOTIONS}], sort_keys=True).encode()).hexdigest()[:16]


vo_json = folder / "vo.json"
if vo_json.is_file() and (folder / "voice.mp3").is_file():
    old = json.loads(vo_json.read_text())
    if old.get("hash") == fingerprint(engine_chars):
        print(f"vo.json matches dialogue/cast/voices (characters: {engine_chars}), keeping voice.mp3")
        raise SystemExit(0)

kokoro = K.load()
available = set(kokoro.get_voices())
for r, v in lock.items():
    if v["kokoro"][0] not in available:
        raise SystemExit(f"::error::casting: [{r}] voice {v['kokoro'][0]} is not in this Kokoro model")


def synth(engine):
    clips = []
    for i, (role, emo, text) in enumerate(lines):
        kv, ks = lock[role]["kokoro"]
        if role == "NARRATOR":
            c = K.tidy(K.speak(kokoro, kv, ks, text))
            tag = f"kokoro {kv}"
        elif engine == "gemini":
            if clips and any(l[0] != "NARRATOR" for l in lines[:i]):
                time.sleep(4)  # gentle pacing between the few character calls
            c = K.tidy(acting.gemini_acted(lock[role]["gemini"], text, emo))
            tag = f"gemini {lock[role]['gemini']} [{emo}]"
        else:
            c = acting.kokoro_acted(kokoro, kv, ks, text, emo)
            tag = f"kokoro {kv} [{emo}]"
        clips.append(c)
        print(f"[{role}] {tag}: {len(c) / SR:.2f}s  {text}", flush=True)
    return clips


print("voice lock:", {r: {"kokoro": f"{v['kokoro'][0]}@{v['kokoro'][1]}", "gemini": v["gemini"]} for r, v in lock.items()}, "characters:", engine_chars, flush=True)
try:
    clips = synth(engine_chars)
except RuntimeError as err:
    if engine_chars != "gemini" or mode == "gemini":
        raise  # forced Gemini (CI vo): fail loudly instead of silently shipping Kokoro characters
    print(f"::warning::{err}; re-voicing ALL characters with Kokoro prosody so no character changes voice mid-film", flush=True)
    engine_chars = "kokoro"
    clips = synth(engine_chars)

t = LEAD
placed = []
for (role, emo, text), c in zip(lines, clips):
    placed.append((role, emo, text, t, t + len(c) / SR))
    t += len(c) / SR + GAP
vo_end = placed[-1][4]
total = int(round((vo_end + TAIL) * FPS))
track = np.zeros(int(round(total / FPS * SR)))
for (role, emo, text, s, e), c in zip(placed, clips):
    i = int(round(s * SR)); track[i:i + len(c)] += c

# mouth amplitude: characters only, each from its OWN clips. The narrator gets no track at all.
amp = {r: np.zeros(total) for r in {p[0] for p in placed} if r != "NARRATOR"}
for (role, emo, text, s, e), c in zip(placed, clips):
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
out = {"hash": fingerprint(engine_chars), "engine": "hybrid-1", "characters": engine_chars, "fps": FPS, "total": total, "vo_seconds": round(vo_end, 3),
       "voices": {r: {"kokoro": f"{v['kokoro'][0]}@{v['kokoro'][1]}", "gemini": v["gemini"]} for r, v in lock.items()},
       "lines": [{"i": i, "role": r, "emotion": em, "text": tx, "f0": int(round(s * FPS)), "f1": int(round(e * FPS)), "s": round(s, 3), "e": round(e, 3)} for i, (r, em, tx, s, e) in enumerate(placed)],
       "amp": {r: [round(float(v), 2) for v in a] for r, a in amp.items()}}
vo_json.write_text(json.dumps(out, separators=(",", ":")))
(folder / "script.txt").write_text("\n".join(tx for _, _, tx in lines) + "\n")
print(f"voice.mp3 {vo_end:.2f}s, total {total} frames, characters: {engine_chars}")
