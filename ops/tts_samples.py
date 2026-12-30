#!/usr/bin/env python3
"""Voice samples. Usage: tts_samples.py <config.json> <outdir>
config: {
  "narrators": [kokoro voice ids], "narrator_line": "text",                      -> narrator_<voice>.mp3
  "demos": [{"label", "voice", "line", "speed"?}],                                -> demo_<label>_<voice>.mp3
  "acting": [{"label", "profile" | "voice", "emotion", "line"}]                   -> act_<label>_<engine>.mp3 for every engine available:
        kokoro-flat    plain Kokoro, no emotion (what the characters sounded like before)
        kokoro-acted   Kokoro prosody tuning for the emotion (the offline fallback)
        gemini         Gemini TTS with the locked character voice + acting direction (only when GEMINI_API_KEY is set)
}
Every clip is levelled the same way tts.py does it, so samples compare fairly."""
import json, pathlib, re, subprocess, sys, time
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import kokoro_tts as K
import acting

cfg = json.loads(pathlib.Path(sys.argv[1]).read_text())
out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
k = K.load()
available = set(k.get_voices())


def write(name, x):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(K.SR), "-ac", "1", "-i", "-", "-b:a", "128k", str(out / f"{name}.mp3")],
                   input=np.asarray(x, dtype="<f4").tobytes(), check=True)
    print(f"{name}: ok {len(x) / K.SR:.1f}s", flush=True)


slug = lambda s: re.sub("[^a-z0-9-]", "", s.lower())
for v in cfg.get("narrators", cfg.get("voices", [])):
    if v in available:
        write(f"narrator_{v}", K.tidy(K.speak(k, v, float(cfg.get("speed", 1.0)), cfg.get("narrator_line", cfg.get("line", "")))))
    else:
        print(f"::warning::skipping narrator {v}: not in the model")
for d in cfg.get("demos", []):
    if d["voice"] in available:
        write(f"demo_{slug(d['label'])}_{d['voice']}", K.tidy(K.speak(k, d["voice"], float(d.get("speed", 1.0)), d["line"])))
key = acting.gemini_key()
print("gemini key:", "present" if key else "absent (Gemini samples skipped)")
for a in cfg.get("acting", []):
    p = acting.CFG["profiles"].get(a.get("profile", ""), {})
    kv, ks, gv = a.get("voice") or p.get("voice"), float(a.get("speed", p.get("speed", 1.0))), a.get("gemini") or p.get("gemini")
    name = f"act_{slug(a['label'])}"
    write(f"{name}_kokoro-flat", K.tidy(K.speak(k, kv, ks, a["line"])))
    write(f"{name}_kokoro-acted", acting.kokoro_acted(k, kv, ks, a["line"], a["emotion"]))
    if key and gv:
        try:
            write(f"{name}_gemini", K.tidy(acting.gemini_acted(gv, a["line"], a["emotion"])))
        except RuntimeError as err:
            print(f"::warning::{name} gemini failed: {err}")
        time.sleep(4)
if not list(out.glob("*.mp3")):
    raise SystemExit("::error::no samples generated")
