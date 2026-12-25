#!/usr/bin/env python3
"""Automated QC & blocking validator for rendered cartoon shorts.

Usage:
  python3 tools/qc_validate.py out/video.mp4 [--timeline work/timeline.json] [--out out/qc_report]

Outputs:
  - <out>.txt  (human-readable report: VIDEO, STORYTELLING, ANIMATION, CAMERA, AUDIO, FINAL STATUS)
  - <out>.json (machine-readable summary)

Exit codes:
  0 = PASS or PASS WITH WARNINGS
  1 = FAIL (blocks release publishing)
"""
import json, os, re, subprocess, sys

EXPECTED_W = 1080
EXPECTED_H = 1920
EXPECTED_FPS = 30.0

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)

def parse_fps(r):
    if "/" in r:
        a, b = r.split("/")
        return float(a) / float(b) if float(b) else 0.0
    return float(r)

def validate(mp4_path, timeline_path=None):
    issues = []
    warnings = []
    sections = {
        "VIDEO": [],
        "STORYTELLING": [],
        "ANIMATION": [],
        "CAMERA": [],
        "AUDIO": [],
    }

    if not os.path.exists(mp4_path) or os.path.getsize(mp4_path) == 0:
        issues.append("Output MP4 missing or empty")
        sections["VIDEO"].append("FAIL: MP4 file missing or 0 bytes.")
        return build_report("FAIL", sections, issues, warnings)

    # 1. Probe streams & format
    pr = run([
        "ffprobe", "-v", "error", "-print_format", "json",
        "-show_format", "-show_streams", mp4_path
    ])
    if pr.returncode != 0:
        issues.append("ffprobe failed to parse MP4")
        sections["VIDEO"].append(f"FAIL: ffprobe error: {pr.stderr.strip()}")
        return build_report("FAIL", sections, issues, warnings)

    info = json.loads(pr.stdout)
    streams = info.get("streams", [])
    fmt = info.get("format", {})
    v = next((s for s in streams if s.get("codec_type") == "video"), None)
    a = next((s for s in streams if s.get("codec_type") == "audio"), None)

    if not v:
        issues.append("Missing video stream")
        sections["VIDEO"].append("FAIL: No video stream found.")
    else:
        w, h = int(v.get("width", 0)), int(v.get("height", 0))
        fps = parse_fps(v.get("r_frame_rate", "0/1"))
        v_dur = float(v.get("duration") or fmt.get("duration") or 0.0)
        pix = v.get("pix_fmt", "")
        codec = v.get("codec_name", "")
        if (w, h) != (EXPECTED_W, EXPECTED_H):
            issues.append(f"Unexpected resolution {w}x{h} (expected {EXPECTED_W}x{EXPECTED_H})")
            sections["VIDEO"].append(f"FAIL: Resolution {w}x{h} != {EXPECTED_W}x{EXPECTED_H}.")
        else:
            sections["VIDEO"].append(f"Resolution: {w}x{h} (upscaled final output OK).")
        if abs(fps - EXPECTED_FPS) > 0.2:
            issues.append(f"Unexpected FPS {fps:.2f} (expected {EXPECTED_FPS})")
            sections["VIDEO"].append(f"FAIL: Frame rate {fps:.2f} != {EXPECTED_FPS}.")
        else:
            sections["VIDEO"].append(f"FPS: {fps:.2f}, codec: {codec}, pix_fmt: {pix}, duration: {v_dur:.2f}s.")
        if pix != "yuv420p":
            warnings.append(f"pix_fmt is {pix} instead of yuv420p")

    # 2. Decode integrity + black/freeze checks
    chk = run([
        "ffmpeg", "-v", "warning", "-i", mp4_path,
        "-vf", "freezedetect=n=0.0005:d=1.2,blackdetect=d=0.10:pix_th=0.05",
        "-an", "-f", "null", "-"
    ])
    black_hits = re.findall(r"black_start:\s*([\d.]+)", chk.stderr)
    freeze_hits = re.findall(r"freeze_start:\s*([\d.]+)", chk.stderr)
    if black_hits:
        issues.append(f"Black frame span(s) detected at {black_hits}")
        sections["VIDEO"].append(f"FAIL: Black span(s) at {black_hits}s.")
    else:
        sections["VIDEO"].append("Black frame check: clean (none detected).")

    if freeze_hits:
        warnings.append(f"Frozen span(s) >1.2s at {freeze_hits}s")
        sections["ANIMATION"].append(f"WARN: Possible frozen span(s) >1.2s at {freeze_hits}s.")
    else:
        sections["ANIMATION"].append("Motion continuity: no frozen spans >1.2s detected.")

    # 3. Audio checks
    if not a:
        issues.append("Missing audio stream")
        sections["AUDIO"].append("FAIL: No audio stream present.")
    else:
        a_dur = float(a.get("duration") or fmt.get("duration") or 0.0)
        v_dur = float((v or {}).get("duration") or fmt.get("duration") or 0.0)
        drift = abs(a_dur - v_dur)
        eb = run(["ffmpeg", "-i", mp4_path, "-af", "ebur128=peak=true", "-f", "null", "-"])
        lufs_m = re.findall(r"\bI:\s*([-\d.]+)\s*LUFS", eb.stderr)
        lufs = float(lufs_m[-1]) if lufs_m else None
        if drift > 0.35:
            issues.append(f"A/V duration mismatch: video={v_dur:.2f}s audio={a_dur:.2f}s (drift={drift:.2f}s)")
            sections["AUDIO"].append(f"FAIL: A/V drift {drift:.2f}s > 0.35s.")
        else:
            sections["AUDIO"].append(f"A/V sync duration match: drift {drift:.3f}s (OK).")
        if lufs is not None:
            sections["AUDIO"].append(f"Integrated loudness: {lufs:.1f} LUFS (target -14.0 LUFS).")
            if lufs < -22.0 or lufs > -9.0:
                warnings.append(f"Loudness {lufs:.1f} LUFS outside ideal range [-22, -9]")
        else:
            warnings.append("Could not measure integrated LUFS")

    # 4. Storytelling & Camera checks via timeline.json (if present)
    if timeline_path and os.path.exists(timeline_path):
        with open(timeline_path, encoding="utf-8") as f:
            tl = json.load(f)
        scenes = tl.get("scenes", [])
        tl_dur = float(tl.get("duration", 0.0))
        v_dur = float((v or {}).get("duration") or fmt.get("duration") or 0.0)
        if not scenes:
            issues.append("timeline.json has 0 scenes")
            sections["STORYTELLING"].append("FAIL: No planned narration scenes.")
        else:
            sections["STORYTELLING"].append(f"Beats planned: {len(scenes)} (alignment: {tl.get('alignment_method', 'unknown')}).")
            if abs(tl_dur - v_dur) > 0.5:
                warnings.append(f"Timeline duration {tl_dur:.2f}s differs from MP4 {v_dur:.2f}s")
            shots = [s.get("visual", {}).get("camera", {}).get("shot", "unknown") for s in scenes]
            distinct = len(set(shots))
            dups = sum(1 for i in range(1, len(shots)) if shots[i] == shots[i - 1])
            sections["CAMERA"].append(f"Distinct shot types: {distinct} across {len(shots)} beats; consecutive repeats: {dups}.")
            if distinct < min(3, len(shots)):
                warnings.append(f"Low shot variety ({distinct} distinct shots)")
            if dups > 0:
                warnings.append(f"{dups} consecutive duplicate camera shot(s)")
    else:
        sections["STORYTELLING"].append("Timeline JSON not provided; skipped beat-coverage check.")
        sections["CAMERA"].append("Timeline JSON not provided; skipped shot-variety check.")

    status = "FAIL" if issues else ("PASS WITH WARNINGS" if warnings else "PASS")
    return build_report(status, sections, issues, warnings)

def build_report(status, sections, issues, warnings):
    lines = []
    for k in ["VIDEO", "STORYTELLING", "ANIMATION", "CAMERA", "AUDIO"]:
        lines.append(f"{k}:")
        for item in sections[k]:
            lines.append(f"  - {item}")
    if issues:
        lines.append("BLOCKING ISSUES:")
        for x in issues:
            lines.append(f"  - {x}")
    if warnings:
        lines.append("WARNINGS:")
        for x in warnings:
            lines.append(f"  - {x}")
    lines.append(f"FINAL STATUS: {status}")
    return {"status": status, "sections": sections, "issues": issues, "warnings": warnings, "text": "\n".join(lines)}

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 tools/qc_validate.py out/video.mp4 [--timeline work/timeline.json] [--out out/qc_report]")
        sys.exit(2)
    mp4 = sys.argv[1]
    tl = sys.argv[sys.argv.index("--timeline") + 1] if "--timeline" in sys.argv else None
    out_prefix = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else "out/qc_report"
    os.makedirs(os.path.dirname(out_prefix) or ".", exist_ok=True)
    rep = validate(mp4, tl)
    with open(f"{out_prefix}.txt", "w", encoding="utf-8") as f:
        f.write(rep["text"] + "\n")
    with open(f"{out_prefix}.json", "w", encoding="utf-8") as f:
        json.dump(rep, f, indent=2)
    print(rep["text"])
    sys.exit(1 if rep["status"] == "FAIL" else 0)
