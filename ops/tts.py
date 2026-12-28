#!/usr/bin/env python3
"""Gemini TTS: example/<story>/script.txt -> voice.mp3 (48 kHz mono). Usage: tts.py <story>"""
import base64, json, os, pathlib, subprocess, sys, urllib.error, urllib.request

folder = pathlib.Path("example") / sys.argv[1]
out = folder / "voice.mp3"
if out.is_file():
    print(f"{out} exists, keeping it (delete it to regenerate)")
    raise SystemExit(0)
key = os.environ.get("GEMINI_API_KEY", "").strip()
if not key:
    raise SystemExit("::error::GEMINI_API_KEY secret is empty")
payload = {"contents": [{"parts": [{"text": (folder / "script.txt").read_text().strip()}]}],
           "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Orus"}}}}}
result = None
for model in ("gemini-3.8-flash-tts", "gemini-2.5-flash-preview-tts"):
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps(payload).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            result = json.load(r)
        break
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors="replace")
        print(f"{model}: HTTP {e.code}: {body[:400]}")
        if e.code not in (400, 404):
            raise SystemExit("::error::Gemini TTS request failed")
if not result:
    raise SystemExit("::error::no Gemini TTS model available")
part = next(p["inlineData"] for p in result["candidates"][0]["content"]["parts"] if "inlineData" in p)
raw = pathlib.Path("/tmp/tts_raw")
raw.write_bytes(base64.b64decode(part["data"]))
fmt = [] if raw.read_bytes()[:4] == b"RIFF" else ["-f", "s16le", "-ar", "24000", "-ac", "1"]
subprocess.run(["ffmpeg", "-v", "error", "-y", *fmt, "-i", str(raw), "-ar", "48000", "-ac", "1", "-b:a", "64k", str(out)], check=True)
print(f"generated {out} with {model}")
