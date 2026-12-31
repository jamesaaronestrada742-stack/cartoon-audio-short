"""Character acting for ops/tts.py and ops/tts_samples.py.
Per-line emotion tags (`[MERCHANT][panicked] text`) pick an entry of ops/voices.json `emotions`:
  * Gemini TTS (hybrid mode): the locked per-character Gemini voice + that emotion's `direction` as a style prompt. Only the few short
    character lines are sent (slow, retried calls, so no 429 bursts). Silent gaps in the result are capped at 0.5 s (squeeze).
  * Kokoro prosody (offline fallback, used when no Gemini key is set or a Gemini call fails): the locked per-character Kokoro voice with
    that emotion's speed / pitch / level / pauses / dynamics / punctuation tuning.
The narrator never goes through this module: it is always plain Kokoro am_fenrir."""
import base64, hashlib, json, os, pathlib, re, sys, time, urllib.error, urllib.request, wave
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import kokoro_tts as K

CFG = json.loads((pathlib.Path(__file__).parent / "voices.json").read_text())
EMOTIONS = CFG["emotions"]
GEMINI_MODELS = [os.environ.get("GEMINI_TTS_MODEL") or CFG.get("gemini", {}).get("model", "gemini-2.5-flash-preview-tts"), "gemini-2.5-flash-preview-tts"]


# Every successful Gemini clip is cached (final 48 kHz 16-bit wav) under $VO_CLIP_DIR keyed by model + voice + prompt, so a retried run only
# calls Gemini for the lines it does not have yet. ops/vo.sh commits the cache even when a run fails part-way.
def _clip_path(model, voice, prompt):
    d = os.environ.get("VO_CLIP_DIR")
    return pathlib.Path(d) / (hashlib.sha256(f"{model}|{voice}|{prompt}".encode()).hexdigest()[:20] + ".wav") if d else None


def _clip_load(p):
    if p and p.is_file():
        with wave.open(str(p), "rb") as w:
            return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32768.0
    return None


def _clip_save(p, x):
    if p:
        p.parent.mkdir(parents=True, exist_ok=True)
        with wave.open(str(p), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(K.SR)
            w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


def gemini_key():
    return os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY") or ""


def emotion(name):
    name = (name or "neutral").lower()
    if name not in EMOTIONS:
        raise SystemExit(f"::error::unknown emotion tag [{name}] (known: {', '.join(EMOTIONS)})")
    return name, EMOTIONS[name]


def _text(text, kk):
    t = text.strip()
    if kk.get("exclaim"):
        t = re.sub(r"[.]+$", "!", t)
    if kk.get("ellipsis"):
        t = re.sub(r"\.\s+(?=[A-Za-z])", "... ", t)
    return t


def squeeze(x, max_pause=0.5, thr=0.01):
    """Cap every silent gap inside a clip at `max_pause` seconds (Gemini sometimes stretches a 'dramatic pause' to several seconds)."""
    win = int(0.01 * K.SR)
    env = np.convolve(np.abs(x), np.ones(win) / win, mode="same")
    quiet = env < thr
    out, i, n, keep = [], 0, len(x), int(max_pause * K.SR)
    while i < n:
        if not quiet[i]:
            j = i
            while j < n and not quiet[j]:
                j += 1
            out.append(x[i:j]); i = j
        else:
            j = i
            while j < n and quiet[j]:
                j += 1
            seg = x[i:j]
            if len(seg) > keep and i > 0 and j < n:
                h = keep // 2
                seg = np.concatenate([seg[:h], seg[-h:]])
            out.append(seg); i = j
    return np.concatenate(out) if out else x


def kokoro_acted(k, voice, speed, text, emo):
    """locked Kokoro voice + the emotion's prosody tuning"""
    _, e = emotion(emo)
    kk = e.get("kokoro", {})
    x = K.speak(k, voice, max(0.55, min(1.7, speed * kk.get("speed", 1.0))), _text(text, kk))
    x = K.pitch(x, kk.get("pitch", 0))
    n = len(x)
    if kk.get("dyn") == "rise":
        x = x * np.linspace(0.78, 1.18, n)
    elif kk.get("dyn") == "fall":
        x = x * np.linspace(1.12, 0.8, n)
    x = K.tidy(x, kk.get("level", 1.0))
    pad = lambda s: np.zeros(int(s * K.SR), dtype=x.dtype)
    return np.concatenate([pad(kk.get("pre", 0)), x, pad(kk.get("post", 0))])


def gemini_acted(voice, text, emo, key=None, retries=7):
    """locked Gemini voice + the emotion's acting direction. Raises RuntimeError when the call cannot be completed."""
    key = key or gemini_key()
    _, e = emotion(emo)
    direction = e.get("direction", "")
    prompt = f"Say {direction}: {text.strip()}" if direction else text.strip()
    body = json.dumps({"contents": [{"parts": [{"text": prompt}]}],
                       "generationConfig": {"responseModalities": ["AUDIO"],
                                            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}).encode()
    cp = _clip_path(GEMINI_MODELS[0], voice, prompt)
    cached = _clip_load(cp)
    if cached is not None:
        print(f"  gemini clip cache hit: {cp.name}", flush=True)
        return cached
    last = None
    for model in dict.fromkeys(m for m in GEMINI_MODELS if m):
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        for attempt in range(retries):
            try:
                req = urllib.request.Request(url, body, {"Content-Type": "application/json", "x-goog-api-key": key})
                with urllib.request.urlopen(req, timeout=120) as r:
                    data = json.load(r)
                for part in ((data.get("candidates") or [{}])[0].get("content") or {}).get("parts", []):
                    inline = part.get("inlineData")
                    if inline and inline.get("data"):
                        pcm = np.frombuffer(base64.b64decode(inline["data"]), dtype="<i2").astype(np.float32) / 32768.0
                        m = re.search(r"rate=(\d+)", inline.get("mimeType", ""))
                        out = squeeze(K.resample(pcm, int(m.group(1)) if m else 24000))
                        _clip_save(cp, out)
                        return out
                last = f"{model}: response had no audio"
            except urllib.error.HTTPError as err:
                last = f"{model}: HTTP {err.code}"
                if err.code == 404:
                    break  # model name not available to this key: try the next one
                if err.code not in (429, 500, 502, 503, 504):
                    raise RuntimeError(f"Gemini TTS {last}: {err.read()[:200]!r}")
                body_txt = err.read().decode("utf-8", "ignore")
                flat = " ".join(body_txt.split())[:400]
                print(f"  gemini {last}: {flat}", flush=True)
                if err.code == 429 and re.search(r"PerDay|per day|daily", body_txt, re.I):
                    raise RuntimeError(f"Gemini TTS daily quota exhausted for this key ({last}); it resets at midnight Pacific time, or enable billing on the key")
                rd = re.search(r'"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"', body_txt)
                wait = float(err.headers.get("Retry-After") or (rd.group(1) if rd else min(90, 6 * 2 ** attempt))) + 1
                print(f"  retry in {wait:.0f}s", flush=True); time.sleep(wait); continue
            except (urllib.error.URLError, TimeoutError) as err:
                last = f"{model}: {err}"
            time.sleep(min(60, 4 * 2 ** attempt))
    raise RuntimeError(f"Gemini TTS failed ({last})")
