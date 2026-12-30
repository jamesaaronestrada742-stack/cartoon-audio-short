#!/usr/bin/env python3
"""Kokoro voice samples. Usage: tts_samples.py <config.json> <outdir>
config: {"narrators": [voice ids], "narrator_line": "text", "speed": 1.0,
         "demos": [{"label": "deep-male", "voice": "am_onyx", "line": "text", "speed": 1.0}]}
(legacy keys "voices" and "line" still work as narrators.) Every clip is levelled the same way tts.py does it,
so samples compare fairly. Writes narrator_<voice>.mp3 and demo_<label>_<voice>.mp3."""
import json, pathlib, re, subprocess, sys
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import kokoro_tts as K

cfg = json.loads(pathlib.Path(sys.argv[1]).read_text())
out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
k = K.load()
available = set(k.get_voices())
narrators = cfg.get("narrators", cfg.get("voices", []))
nline = cfg.get("narrator_line", cfg.get("line", ""))
jobs = [(f"narrator_{v}", v, float(cfg.get("speed", 1.0)), nline) for v in narrators]
jobs += [(f"demo_{re.sub('[^a-z0-9-]', '', d['label'].lower())}_{d['voice']}", d["voice"], float(d.get("speed", 1.0)), d["line"]) for d in cfg.get("demos", [])]
failed = []
for name, voice, speed, text in jobs:
    if voice not in available or not text:
        print(f"::warning::skipping {name}: voice {voice} missing from model or no line")
        failed.append(name); continue
    x = K.tidy(K.speak(k, voice, speed, text)).astype("<f4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(K.SR), "-ac", "1", "-i", "-", "-b:a", "128k", str(out / f"{name}.mp3")],
                   input=x.tobytes(), check=True)
    print(f"{name}: ok {len(x) / K.SR:.1f}s")
if not list(out.glob("*.mp3")):
    raise SystemExit("::error::no samples generated")
