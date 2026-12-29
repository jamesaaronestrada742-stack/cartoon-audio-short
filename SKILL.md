---
name: cartoon-audio-short
description: Make a vertical animated cartoon short. Offers ideas, writes a multi-voice script, then produces a finished 1080x1920 MP4 with narrator and character voices, lip-sync, music and SFX through a VO-first GitHub Actions pipeline. Use for any cartoon short or animated story video request.
---

# Cartoon short: idea -> dialogue -> VO -> preview -> render

Look: flat 2D bean-head character cards with thin black stick limbs in an inked, painted, toon-shaded 3D world. 1080x1920, 30 fps, no subtitles. `soldier.mp4` is a guide for pacing, energy and camera feel only: every topic gets its own setting, colour mood, architecture, props and outfits.

## Rules
- Original stories and shots. No real living people, brands or mascots. Verify facts before presenting a story as true.
- Never edit or re-time the voice. The picture is timed to it (`SL.start(lineIndex, offset)`); reactions land 0-3 frames before their word.
- Music bed -6 dB under gated voice RMS, SFX at or below that; always mix with `tools/mix.py`. No ducking.
- `engine/*`, `tools/*`, `ops/*`, `example/*`, workflow and doc commits carry `[skip ci]`. Only a `render/request.json` (or `render/tts_samples.json`) commit triggers a run.
- Never overwrite a published release until the user has approved the CI preview.

## Ideas and script
Offer 10 ideas (title, hook line, twist, 2-3 visual moments, true or legend). Open on a curiosity hook in the first 2-3 s: a striking claim plus tension, with the first shot changing within 2.4 s. Then 2-4 escalating beats, a pivot and an ironic last line.

`example/<name>/dialogue.txt`: one utterance per line, `[ROLE] text`. Untagged lines are the narrator. Balance narrator and character lines so the film feels alive. `cast.json` maps roles to voices by age and gender: `"MERCHANT": "male-middle"`, or `{ "voice": "Kore" }`. Profiles live in `ops/voices.json` (boy, male-young/adult/middle/old, girl, female-young/adult/old). **Permanent narrator: Achird.**

## Pipeline
`render/request.json`: `{"story": "<name>", "parts": "all", "mode": "vo|preview|render"}`

1. **vo**: CI renders each line with its own Gemini voice (throttled, retried on quota errors), joins them, and commits `voice.mp3`, `vo.json` (line frames plus per-frame mouth amplitude per role), `script.txt` and `phrases.json`. It re-runs only when the dialogue, cast or voices change. `render/tts_samples.json` (voices + one line) makes a sample set in release `tts-samples`; do not put style instructions in the text, the voices read them aloud.
2. **Story**: `story.js` (no imports; helpers on `SL`), `audio.py`, optional `tune.js`, `assets/*.sculta`. `TOTAL = SL.total` (voice + 1.5 s). Everything is timed from `vo.json`.
3. **preview**: gates run; stills (`export const PREVIEW = [frames]`) and the audio mix go to release `<name>-preview`. Review before rendering.
4. **render**: native 1080x1920, shards of 900 frames, blocking QC, release `<name>-v1`.

## Gates (all block)
- `preflight_story.mjs --strict-physics`: colliders, overlaps. Edge-clipping warnings for actors walking in or out are normal; groups must sit inside the frame.
- `gates.mjs`: video = voice (+1.5 s tail); `scene: 'custom'` with `buildScene`; known outfits, faces (incl. lip-sync variants), arm poses; macro shots export `FOCUS[shotId]` with a clear sightline; `fxAt` on 25%+ of frames; **no static shots** (camera move score), **no shot over 4 s**, **opening shot under 2.4 s**; **crowd laugh/gasp/murmur/cheer cues need 2+ crowd actors in view**; **a speaking character is on screen for 60%+ of their line**.
- `finish.sh` + `qc_validate.py`: 1080x1920, 30 fps, A/V drift, timeline mismatch, black frames, dead silence at the end.

## Camera (never still)
`SL.cam` adds a breathing drift to every shot. Build shots with `SL.crane` (pull back or rise from tight to wide), `SL.glide` (dolly past foreground posts, ropes, arches for parallax), `SL.orbit`, `SL.push` (fast zoom in), `SL.flythrough` (low path through a crowd). Add Dutch `roll` of 3-8 degrees on tension and `KICKS` on every impact frame. Keep camera paths clear of other actors (a head filling the frame is a bug). Target an average shot of about 2 s.

## Acting, limbs and effects
- Act toward targets: walk, crouch (`o.crouch` 0..1, feet planted), point, shove. Stagger crowd reactions and blinks.
- Limbs are thin black sticks. Draw sleeves only for roles that wear them. Close-ups use `T.fxHandRig(pen, 'chisel'|'point', swing, { torso, apron, sleeve })`: it draws a visible torso with the black arms attached to it, never floating hands; its tip is the card anchor.
- Lip-sync: `expr: SL.talk(f, 'ROLE', baseFace)` swaps in `<face>~1` / `<face>~2` mouths from the real audio amplitude.
- VFX: `fxImpact`, `fxSparks`, `fxDebris`, `fxRing`, `fxDust`, `fxCrack`, `fxCreak`, `fxEmote`, `fxShockMarks`, `fxDrip`, `fxMote`. Anchor them on the object that caused them, on the same frame as the kick and SFX.
- SFX: the story exports `CUES = [{ f, kind, ... }]`; `tools/sfxlib.py` renders them (clang, creak, thud, rumble, pop, whoosh, sparks, ring, chime, laugh, gasp, murmur, cheer). Every crowd cue needs a cut to the crowd on that beat.
- Outfits and props live in `engine/roman.js` (`OUTFITS`); add new roles there or in `engine/cast_ext.js`.

## 3D assets and detail by distance (sculta)
- `example/<name>/assets/<thing>.sculta` (Z-up, front is -y). `sculta spec` prints the language. `scale()` acts about the origin: scale, then `move`.
- `export const ASSETS = ['statue', { name: 'arch', at: [x, y, z], rotY, scale, lod: { name: 'arch_far', dist: 30 } }]`. Near = full detail, mid = lighter, far = a `_far` silhouette beyond `dist`. All models also reach `buildScene` as `models[name]`.
- CI builds them in the `assets` job with pinned `sculta-3d@0.4.7` (GPL-3.0), with no secrets or write access.
- Floors use 2048 px textures (anisotropy 16 is applied by `setup.sh`), and `dofAt` returns `near: 0.15` so close-up ground stays sharp. Fog starts near 16 m and ends near 85 m with far hills in hazy colours, so foreground characters pop.
- Geometry and sets only. Characters, acting, effects, camera, audio and encoding stay in this pipeline.

## Local check
`bash tools/setup.sh /tmp/p <name>`, then `node tools/gates.mjs /tmp/p/web example/<name>/voice.mp3` and `python3 ops/preview.py /tmp/p`.
