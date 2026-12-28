#!/usr/bin/env python3
"""Blocking QC for rendered shorts.
Usage: python3 tools/qc_validate.py out/video.mp4 [--timeline work/timeline.json] [--out out/qc_report]
Exit 1 = FAIL (blocks release publishing)."""
import json, os, re, subprocess, sys

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)

def validate(mp4, timeline=None):
    fail, warn, info = [], [], []
    if not os.path.exists(mp4) or os.path.getsize(mp4) == 0:
        return ["Output MP4 missing or empty"], warn, info
    pr = run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", mp4])
    if pr.returncode:
        return ["ffprobe failed to parse MP4"], warn, info
    data = json.loads(pr.stdout)
    v = next((s for s in data["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in data["streams"] if s["codec_type"] == "audio"), None)
    if not v or not a:
        return ["Missing video or audio stream"], warn, info
    w, h = v["width"], v["height"]
    n, d = v["r_frame_rate"].split("/")
    fps = float(n) / float(d)
    v_dur = float(v.get("duration") or data["format"]["duration"])
    a_dur = float(a.get("duration") or data["format"]["duration"])
    info.append(f"{w}x{h} {fps:.2f}fps video={v_dur:.2f}s audio={a_dur:.2f}s")
    if (w, h) != (1080, 1920):
        fail.append(f"Resolution {w}x{h} != 1080x1920")
    if abs(fps - 30) > 0.2:
        fail.append(f"FPS {fps:.2f} != 30")
    if abs(a_dur - v_dur) > 0.35:
        fail.append(f"A/V drift {abs(a_dur - v_dur):.2f}s")
    chk = run(["ffmpeg", "-v", "info", "-i", mp4, "-vf", "freezedetect=n=0.0005:d=1.2,blackdetect=d=0.10:pix_th=0.05", "-an", "-f", "null", "-"]).stderr
    black = re.findall(r"black_start:\s*([\d.]+)", chk)
    freeze = re.findall(r"freeze_start:\s*([\d.]+)", chk)
    if black:
        fail.append(f"Black span(s) at {black}")
    if freeze:
        warn.append(f"Frozen span(s) >1.2s at {freeze}")
    lufs = re.findall(r"\bI:\s*([-\d.]+)\s*LUFS", run(["ffmpeg", "-i", mp4, "-af", "ebur128", "-f", "null", "-"]).stderr)
    if lufs:
        info.append(f"Loudness {lufs[-1]} LUFS")
        if not -22 <= float(lufs[-1]) <= -9:
            warn.append(f"Loudness {lufs[-1]} LUFS outside [-22, -9]")
    if timeline and os.path.exists(timeline):
        with open(timeline, encoding="utf-8") as f:
            tl = json.load(f)
        tl_dur = float(tl.get("duration", 0))
        if not tl.get("scenes"):
            fail.append("timeline.json has 0 scenes")
        # timeline duration is the voiceover; MP4 = VO + 1.5s tail
        if abs(v_dur - tl_dur) > 1.55:
            fail.append(f"Timeline {tl_dur:.2f}s vs MP4 {v_dur:.2f}s mismatch > 1.5s (truncated or desynced)")
        elif tl_dur > v_dur + 0.05:
            fail.append(f"Voiceover {tl_dur:.2f}s is longer than MP4 {v_dur:.2f}s")
    else:
        fail.append("timeline.json missing: cannot verify VO length")
    return fail, warn, info

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(2)
    opt = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
    fail, warn, info = validate(sys.argv[1], opt("--timeline"))
    status = "FAIL" if fail else ("PASS WITH WARNINGS" if warn else "PASS")
    text = "\n".join(info + [f"FAIL: {x}" for x in fail] + [f"WARN: {x}" for x in warn] + [f"FINAL STATUS: {status}"])
    out = opt("--out", "out/qc_report")
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    open(out + ".txt", "w").write(text + "\n")
    json.dump({"status": status, "issues": fail, "warnings": warn}, open(out + ".json", "w"), indent=2)
    print(text)
    sys.exit(1 if fail else 0)
