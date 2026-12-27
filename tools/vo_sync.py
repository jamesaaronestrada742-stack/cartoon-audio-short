#!/usr/bin/env python3
"""
vo_sync.py — Check or emit exact VO-locked SHOTS and TOTAL from timeline.json.

Usage:
  # Check an existing story.js against real Orus timeline.json:
  python3 tools/vo_sync.py check timeline.json story.js [--min-tail 1.5]

  # Emit exact VO-locked TOTAL & SHOTS snippet (with >= 1.5s tail hold):
  python3 tools/vo_sync.py emit timeline.json [--tail 1.5] [--fps 30]
"""
import json, re, sys

def load_timeline(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)

def parse_story_shots(story_path):
    with open(story_path, encoding="utf-8") as f:
        src = f.read()
    m_tot = re.search(r"\bTOTAL\s*=\s*(\d+)", src)
    total = int(m_tot.group(1)) if m_tot else None
    shots = []
    for m in re.finditer(r"\{\s*id:\s*['\"]([^'\"]+)['\"]\s*,\s*a:\s*(\d+)\s*,\s*b:\s*(\d+)", src):
        shots.append({"id": m.group(1), "a": int(m.group(2)), "b": int(m.group(3))})
    return total, shots

def cmd_emit(tl_path, tail=1.5, fps=30):
    tl = load_timeline(tl_path)
    scenes = tl.get("scenes", [])
    vo_dur = float(tl.get("duration", 0.0))
    total_dur = vo_dur + tail
    total_frames = int(round(total_dur * fps))
    print(f"// VO duration: {vo_dur:.3f}s | tail hold: {tail:.2f}s | TOTAL: {total_dur:.2f}s ({total_frames}f @ {fps} FPS)")
    print(f"export const FPS = {fps}, TOTAL = {total_frames};")
    print("export const SHOTS = [")
    for i, sc in enumerate(scenes):
        a = int(sc["start_frame"]) if i > 0 else 0
        b = int(scenes[i + 1]["start_frame"]) - 1 if i + 1 < len(scenes) else total_frames - 1
        nar = sc.get("narration", "").replace('"', "'")
        print(f"  {{ id: 'beat_{i+1}', a: {a:4d}, b: {b:4d}, light: 'day' }}, // {sc['start']:.2f}-{sc['end']:.2f}s \"{nar}\"")
    print("];")

def cmd_check(tl_path, story_path, min_tail=1.5):
    tl = load_timeline(tl_path)
    scenes = tl.get("scenes", [])
    vo_dur = float(tl.get("duration", 0.0))
    fps = int(tl.get("fps", 30))
    total, shots = parse_story_shots(story_path)
    if total is None:
        print("FAIL: Could not find TOTAL in story.js")
        sys.exit(1)
    story_dur = total / fps
    tail = story_dur - vo_dur
    print(f"=== VO SYNC CHECK ===")
    print(f"VO duration: {vo_dur:.2f}s | story.js TOTAL: {total}f ({story_dur:.2f}s) | tail hold: {tail:.2f}s (min {min_tail:.2f}s)")
    failed = False
    if tail < min_tail:
        print(f"FAIL: Tail hold {tail:.2f}s is below minimum {min_tail:.2f}s (ending may feel clipped/rushed).")
        failed = True
    if len(shots) != len(scenes):
        print(f"WARN: Beat count mismatch — timeline has {len(scenes)} beats, story.js has {len(shots)} shots.")
    for i in range(min(len(shots), len(scenes))):
        drift_f = shots[i]["a"] - int(scenes[i]["start_frame"])
        drift_s = drift_f / fps
        flag = "WARN" if abs(drift_s) > 0.35 else "OK"
        print(f"  [{flag}] beat {i+1} '{shots[i]['id']}': story a={shots[i]['a']} vs VO start={scenes[i]['start_frame']} (drift {drift_s:+.2f}s / {drift_f:+d}f)")
    print(f"STATUS: {'FAIL' if failed else 'PASS'}")
    sys.exit(1 if failed else 0)

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(__doc__.strip())
        sys.exit(2)
    mode = sys.argv[1]
    if mode == "emit":
        tail = float(sys.argv[sys.argv.index("--tail") + 1]) if "--tail" in sys.argv else 1.5
        fps = int(sys.argv[sys.argv.index("--fps") + 1]) if "--fps" in sys.argv else 30
        cmd_emit(sys.argv[2], tail=tail, fps=fps)
    elif mode == "check" and len(sys.argv) >= 4:
        min_tail = float(sys.argv[sys.argv.index("--min-tail") + 1]) if "--min-tail" in sys.argv else 1.5
        cmd_check(sys.argv[2], sys.argv[3], min_tail=min_tail)
    else:
        print(__doc__.strip())
        sys.exit(2)
