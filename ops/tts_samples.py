#!/usr/bin/env python3
"""Gemini TTS voice samples. Usage: tts_samples.py <config.json> <outdir>
config: {"voices": ["Puck", ...], "line": "text", "style": "optional delivery prompt"}"""
import base64, json, os, pathlib, subprocess, sys, urllib.error, urllib.request

cfg = json.loads(pathlib.Path(sys.argv[1]).read_text())
out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
key = os.environ.get("GEMINI_API_KEY", "").strip()
if not key:
    raise SystemExit("::error::GEMINI_API_KEY secret is empty")
style = cfg.get("style", "Say this fast, punchy and excited, like a viral YouTube storyteller hooking viewers in the first seconds")
text = f"{style}: {cfg['line']}"
failed = []
for voice in cfg["voices"]:
    payload = {"contents": [{"parts": [{"text": text}]}],
               "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    result = None
    for model in ("gemini-3.8-flash-tts", "gemini-2.5-flash-preview-tts"):
        req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
            data=json.dumps(payload).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                result = json.load(r)
            break
        except urllib.error.HTTPError as e:
            print(f"{voice} {model}: HTTP {e.code}: {e.read().decode(errors='replace')[:300]}")
    if not result:
        failed.append(voice); continue
    part = next(p["inlineData"] for p in result["candidates"][0]["content"]["parts"] if "inlineData" in p)
    raw = pathlib.Path("/tmp/raw_" + voice)
    raw.write_bytes(base64.b64decode(part["data"]))
    fmt = [] if raw.read_bytes()[:4] == b"RIFF" else ["-f", "s16le", "-ar", "24000", "-ac", "1"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", *fmt, "-i", str(raw), "-ar", "48000", "-ac", "1", "-b:a", "96k", str(out / f"{voice}.mp3")], check=True)
    print(f"{voice}: ok via {model}")
if failed:
    print(f"::warning::no audio for {failed}")
if not list(out.glob("*.mp3")):
    raise SystemExit("::error::no samples generated")
