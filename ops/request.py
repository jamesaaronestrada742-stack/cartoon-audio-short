#!/usr/bin/env python3
"""Validate render/request.json and write job outputs. mode: vo | preview | render."""
import json, os, pathlib, re, subprocess

req = json.loads(pathlib.Path("render/request.json").read_text())
story = req.get("story")
if not isinstance(story, str) or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]*", story):
    raise SystemExit("::error::story must contain only letters, numbers, underscores, hyphens")
mode = req.get("mode", "render")
if mode not in ("vo", "preview", "render"):
    raise SystemExit("::error::mode must be vo, preview or render")
folder = pathlib.Path("example") / story
need = ["script.txt"] if mode == "vo" else ["script.txt", "story.js", "audio.py", "voice.mp3"]
for name in need:
    if not (folder / name).is_file():
        raise SystemExit(f"::error::missing {folder / name} (run mode vo first for voice.mp3)")
total, parts, all_parts = 0, [0], True
if mode != "vo":
    total = int(subprocess.check_output(["node", "--input-type=module", "-e",
        "import {pathToFileURL} from 'node:url'; const s = await import(pathToFileURL(process.argv[1])); process.stdout.write(String(s.TOTAL));",
        str(folder / "story.js")], text=True))
    count = (total + 899) // 900
    want = req.get("parts", "all")
    all_parts = want == "all"
    parts = list(range(count)) if all_parts else want
    if not parts or any(not isinstance(n, int) or not 0 <= n < count for n in parts):
        raise SystemExit("::error::invalid parts")
with open(os.environ["GITHUB_OUTPUT"], "a") as out:
    out.write(f"story={story}\nmode={mode}\ntotal_frames={total}\nparts={json.dumps(parts)}\nall_parts={str(all_parts).lower()}\n")
print(story, mode, total, parts)
