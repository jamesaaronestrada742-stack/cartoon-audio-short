---
name: cartoon-audio-short
description: Make a vertical animated cartoon short. Offers ideas, writes the script, then produces a finished 1080x1920 MP4 with voiceover, music and SFX through a VO-first GitHub Actions pipeline. Use for any cartoon short or animated story video request.
---

# Cartoon short: idea -> script -> VO -> preview -> render

Look: flat 2D bean-head character cards (plum outlines) in an inked, painted, toon-shaded 3D world. 1080x1920, 30 fps, no subtitles. `soldier.mp4` is a guide for pacing, energy and camera feel only: every topic gets its own setting, colour mood, architecture, props and outfits.

## Rules
- Original stories and shots. No real living people, brands or mascots. Verify facts before presenting a story as true.
- Never edit or re-time the voice. The picture is timed to it; reactions land 0-3 frames before their word.
- Music bed -6 dB under gated voice RMS, SFX at or below that; always mix with `tools/mix.py`. No ducking.
- `engine/*`, `tools/*`, `ops/*`, `example/*`, workflow and doc commits carry `[skip ci]`. Only a `render/request.json` commit triggers a run.

## Ideas and script
Offer 10 ideas (title, hook line, twist, 2-3 visual moments, true or legend). Script about 3.7 words/s: hook, setting, 2-4 escalating beats, pivot, ironic last line.

## Pipeline
`render/request.json`: `{"story": "<name>", "parts": "all", "mode": "vo|preview|render"}`

1. **vo**: commit `example/<name>/script.txt`, then run. CI commits `voice.mp3` + `phrases.json`. Delete `voice.mp3` to regenerate.
2. **Story**: `story.js` (no imports; helpers on `SL`, `engine/storylib.js`), `audio.py`, optional `tune.js` (camera overrides) and `assets/*.sculta`. `TOTAL = round((vo + 1.5) * 30)`. Music and SFX must run to `TOTAL`.
3. **preview**: gates run; stills (`export const PREVIEW = [frames]`) and the audio mix go to release `<name>-preview`. Review before rendering.
4. **render**: native 1080x1920, two shards of 900 frames, blocking QC, release `<name>-v1`.

## Gates (all block)
- `preflight_story.mjs --strict-physics`: colliders, overlaps.
- `gates.mjs`: tail 1.5 s past VO; `scene: 'custom'` when using `buildScene`; known outfits, faces, arm poses; macro shots export `FOCUS[shotId]` with a clear sightline; `fxAt` on 25%+ of frames.
- `finish.sh` + `qc_validate.py`: 1080x1920, 30 fps, A/V drift, timeline mismatch, black frames, dead silence at the end.

## Staging
- A cue for every phrase: cut, push-in, expression or action. Average shot under 2.5 s; 3-8 degree rolls on tension; `KICKS` on every impact frame, with matching SFX and `fxAt`.
- Act toward targets: walk, crouch (`o.crouch` 0..1, feet planted), point, shove. Stagger crowd reactions and blinks.
- Close-ups use `T.fxHandRig(pen, 'chisel'|'mallet'|'point', swing)`; its working tip is the card's anchor point.
- VFX: `fxImpact`, `fxRing`, `fxDust`, `fxCrack`, `fxCreak`, `fxEmote`, `fxShockMarks`, `fxDrip`, `fxMote`. Place them on the object that caused them.
- Outfits and props live in `engine/roman.js` (`OUTFITS`); add new roles there, or extend in `engine/cast_ext.js`.

## 3D assets (sculta)
- Put `example/<name>/assets/<thing>.sculta`. Z-up, front is -y (three.js x,y,z = sculta x,-z,y). `sculta spec` prints the language.
- `export const ASSETS = ['statue', { name: 'arch', at: [x, y, z], rotY, scale }]`. Entries with `at` are placed automatically; all are passed to `buildScene` as `models[name]` (`clone()` to reuse).
- CI builds them in the `assets` job with the pinned `sculta-3d@0.4.7` (GPL-3.0), with no secrets or write access. `engine/assets.js` applies toon materials; the ink pass outlines them.
- Geometry and sets only. Characters, acting, effects, camera, audio and encoding stay in this pipeline.

## Local check
`bash tools/setup.sh /tmp/p <name>`, then `node tools/gates.mjs /tmp/p/web example/<name>/voice.mp3` and `python3 ops/preview.py /tmp/p`.
