#!/usr/bin/env python3
"""Render one still per shot (middle) and tile them. Usage: preview.py <project_dir> [frames]"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw

P = os.path.abspath(sys.argv[1])
if len(sys.argv) > 2:
    frames = [int(x) for x in sys.argv[2].split(",")]
else:
    js = "const s = await import(process.argv[1]); process.stdout.write(JSON.stringify(s.PREVIEW || s.SHOTS.map(x => (x.a + x.b) >> 1)));"
    frames = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", js, f"{P}/web/story.js"], text=True))
subprocess.run(["node", "render.mjs", "stills", ",".join(map(str, frames))], cwd=P, check=True, env={**os.environ, "RENDER_W": "360", "RENDER_H": "640"})
cols = 5
sheet = Image.new("RGB", (cols * 360, -(-len(frames) // cols) * 640), "black")
for i, f in enumerate(frames):
    im = Image.open(f"{P}/stills/f{f:04d}.jpg").convert("RGB")
    ImageDraw.Draw(im).text((8, 8), str(f), fill="yellow")
    sheet.paste(im, ((i % cols) * 360, (i // cols) * 640))
os.makedirs(f"{P}/out", exist_ok=True)
sheet.save(f"{P}/out/preview.jpg", quality=88)
