"""Shared local Kokoro (kokoro-onnx) helper: free, offline after the model download, deterministic per (voice, speed, text).
Model files are cached in $KOKORO_DIR (default ./kokoro_models) and restored by actions/cache in CI."""
import os, pathlib, subprocess, urllib.request
import numpy as np

DIR = pathlib.Path(os.environ.get("KOKORO_DIR", "kokoro_models"))
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
FILES = ["kokoro-v1.0.onnx", "voices-v1.0.bin"]
SR = 48000


def load():
    DIR.mkdir(parents=True, exist_ok=True)
    for name in FILES:
        p = DIR / name
        if not p.is_file() or p.stat().st_size < 1000:
            print(f"downloading {name}", flush=True)
            urllib.request.urlretrieve(BASE + name, p)
    from kokoro_onnx import Kokoro
    return Kokoro(str(DIR / FILES[0]), str(DIR / FILES[1]))


def resample(x, sr):
    """float32 mono at any rate -> float32 mono at 48 kHz"""
    raw = np.asarray(x, dtype="<f4").tobytes()
    out = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-",
                          "-f", "f32le", "-ar", str(SR), "-ac", "1", "-"], input=raw, check=True, stdout=subprocess.PIPE).stdout
    return np.frombuffer(out, dtype="<f4").copy()


def speak(k, voice, speed, text):
    samples, sr = k.create(text, voice=voice, speed=float(speed), lang="en-us")
    return resample(samples, sr)


def pitch(x, semitones):
    """pitch shift that keeps the duration (asetrate + atempo)"""
    if not semitones:
        return x
    p = 2 ** (semitones / 12.0)
    raw = np.asarray(x, dtype="<f4").tobytes()
    out = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                          "-af", f"asetrate={SR * p:.3f},aresample={SR},atempo={1 / p:.5f}", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-"],
                         input=raw, check=True, stdout=subprocess.PIPE).stdout
    return np.frombuffer(out, dtype="<f4").copy()


def tidy(x, level=1.0):
    """trim silence, level every clip to the same speech RMS (x level), limit peaks"""
    loud = np.where(np.abs(x) > 0.012)[0]
    if loud.size:
        x = x[max(0, loud[0] - int(0.03 * SR)): loud[-1] + int(0.06 * SR)]
    act = x[np.abs(x) > 0.02]
    rms = float(np.sqrt(np.mean(act.astype(np.float64) ** 2))) if act.size else 0.0
    if rms > 0:
        x = x * (0.1 * level / rms)
    peak = float(np.max(np.abs(x))) if x.size else 0.0
    return x * (0.95 / peak) if peak > 0.95 else x
