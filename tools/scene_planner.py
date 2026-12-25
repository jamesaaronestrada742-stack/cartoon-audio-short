#!/usr/bin/env python3
"""Narration-to-visual scene planner -> structured timeline.json.

Usage:
  python3 tools/scene_planner.py phrases.json [--out work/timeline.json] [--location square]

Reads phrases.json from tools/timing.py and produces a structured
narration-to-visual timeline connecting every narration segment to:
  - exact start/end timestamps & frames (30 FPS)
  - purposeful camera shot type & movement (no consecutive identical shots)
  - suggested character action, expression, VFX, SFX, and transition
"""
import json, os, re, sys

FPS = 30

SHOT_RULES = [
    (r"\b(suddenly|shocked|gasped|froze|stared|eyes|secret|revealed|realized|truth)\b", "close-up", "dolly-in", "shock", "stinger", "cut"),
    (r"\b(whispered|quiet|alone|wait|silence|still|paused|breath)\b", "extreme-close-up", "static", "nervous", "room_tone", "cut"),
    (r"\b(coin|gold|key|letter|map|pot|jar|gavel|sword|lantern|bread|butter|bottle|note|scroll)\b", "object-focused", "dolly-in", "focused", "clink", "cut"),
    (r"\b(ran|sprinted|chased|rushed|hurried|leapt|jumped|dashed|fled)\b", "medium-wide", "tracking", "nervous", "footsteps_fast", "match-cut"),
    (r"\b(walked|approached|crossed|stepped|marched|strolled|headed)\b", "medium-wide", "tracking", "neutral", "footsteps", "cut"),
    (r"\b(shouted|yelled|laughed|argued|cried|ordered|declared|slammed)\b", "low-angle", "dolly-in", "stern", "thud", "cut"),
    (r"\b(crowd|village|city|market|kingdom|harbor|bridge|hall|courtyard|street)\b", "wide", "pan-right", "neutral", "ambience", "crossfade"),
    (r"\b(smiled|grinned|winked|clever|idea|trick|plan|smart)\b", "reaction", "dolly-in", "grin", "chime", "cut"),
]

FALLBACK_CYCLE = [
    ("medium-wide", "dolly-in"),
    ("medium", "pan-left"),
    ("reaction", "static"),
    ("wide", "reveal"),
    ("over-the-shoulder", "dolly-in"),
    ("high-angle", "tilt-down"),
]

LOC_KEYWORDS = {
    "bridge": r"\b(bridge|river|crossing|arch)\b",
    "coast": r"\b(harbor|sea|ocean|lighthouse|dock|ship|boat|coast|shore)\b",
    "courtyard": r"\b(courtyard|garden|well|fountain|gate|villa)\b",
    "interior": r"\b(kitchen|hall|court|room|desk|throne|inside|tavern|bakery|shop|cellar)\b",
    "street": r"\b(alley|street|lane|lantern|night|road)\b",
    "square": r"\b(square|market|plaza|stall|crowd|town)\b",
}

def infer_location(text, prev_loc):
    low = text.lower()
    for loc, pat in LOC_KEYWORDS.items():
        if re.search(pat, low):
            return loc
    return prev_loc

def infer_fx(text):
    low = text.lower()
    fx = []
    if re.search(r"\b(fire|flame|torch|burn|lantern|glow|bright|light)\b", low):
        fx.append("glow")
    if re.search(r"\b(smoke|steam|boil|cook|pot|kitchen)\b", low):
        fx.append("steam")
    if re.search(r"\b(dust|slam|crash|fall|run|stomp)\b", low):
        fx.append("dust")
    if re.search(r"\b(rain|storm|wind|fog|mist)\b", low):
        fx.append("fog")
    if re.search(r"\b(spark|coin|gold|magic|flash)\b", low):
        fx.append("spark")
    return fx

def infer_action(text):
    low = text.lower()
    for word, act in [
        ("walk", "walking"), ("approach", "approaching"), ("run", "running"),
        ("point", "pointing"), ("look", "looking"), ("sit", "sitting"),
        ("stand", "standing"), ("pick", "picking up object"), ("slam", "slamming hand"),
        ("hand", "handing object"), ("laugh", "laughing"), ("whisper", "leaning in"),
    ]:
        if word in low:
            return act
    return "speaking/reacting"

def build_timeline(data, default_loc="square"):
    phrases = data.get("phrases", [])
    dur = float(data.get("duration", 0.0))
    entries = []
    prev_shot = None
    cur_loc = default_loc
    for idx, p in enumerate(phrases):
        text = p["text"]
        s = float(p["s"])
        e = float(p["e"])
        # Extend end gently to next phrase start if pause is short (<= 0.6s) to eliminate dead gaps
        if idx + 1 < len(phrases):
            nxt_s = float(phrases[idx + 1]["s"])
            if 0 < nxt_s - e <= 0.6:
                e = nxt_s
        elif dur > e:
            e = dur

        new_loc = infer_location(text, cur_loc)
        loc_changed = (idx > 0 and new_loc != cur_loc)
        cur_loc = new_loc

        if idx == 0:
            shot, move, expr, sfx, trans = "establishing", "reveal", "neutral", "ambience", "fade-in"
        elif idx == len(phrases) - 1:
            shot, move, expr, sfx, trans = "wide", "dolly-out", "smile", "resolve_chime", "fade-out"
        else:
            matched = None
            low = text.lower()
            for pat, sh, mv, ex, sf, tr in SHOT_RULES:
                if re.search(pat, low):
                    matched = (sh, mv, ex, sf, tr)
                    break
            if matched:
                shot, move, expr, sfx, trans = matched
            else:
                shot, move = FALLBACK_CYCLE[idx % len(FALLBACK_CYCLE)]
                expr, sfx, trans = "neutral", "soft_whoosh", "cut"
            if loc_changed:
                trans = "crossfade"

        # Prevent identical consecutive shots
        if shot == prev_shot:
            alt_shot, alt_move = FALLBACK_CYCLE[(idx + 2) % len(FALLBACK_CYCLE)]
            if alt_shot == prev_shot:
                alt_shot, alt_move = "medium", "dolly-in"
            shot, move = alt_shot, alt_move
        prev_shot = shot

        entries.append({
            "start": round(s, 3),
            "end": round(e, 3),
            "start_frame": int(round(s * FPS)),
            "end_frame": int(round(e * FPS)),
            "narration": text,
            "visual": {
                "location": cur_loc,
                "subject": "main_character",
                "action": infer_action(text),
                "expression": expr,
                "camera": {
                    "shot": shot,
                    "movement": move,
                },
                "objects": [],
                "effects": infer_fx(text),
                "sound_effects": [sfx] if sfx else [],
                "transition": trans,
            },
        })

    return {
        "duration": round(dur, 3),
        "fps": FPS,
        "frames": int(round(dur * FPS)),
        "alignment_method": data.get("timeline_alignment_method", data.get("source", "unknown")),
        "word_timestamps_exact": bool(data.get("word_timestamps_exact", False)),
        "scenes": entries,
    }

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 tools/scene_planner.py phrases.json [--out timeline.json] [--location square]")
        sys.exit(2)
    src = sys.argv[1]
    out = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else "timeline.json"
    loc = sys.argv[sys.argv.index("--location") + 1] if "--location" in sys.argv else "square"
    with open(src, encoding="utf-8") as f:
        data = json.load(f)
    tl = build_timeline(data, default_loc=loc)
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(tl, f, indent=2)
    distinct = len({s["visual"]["camera"]["shot"] for s in tl["scenes"]})
    print(f"planned {len(tl['scenes'])} beats across {tl['duration']:.2f}s ({tl['frames']}f), {distinct} distinct shot types -> {out}")
