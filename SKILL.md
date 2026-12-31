---
name: cartoon-audio-short
description: Make a vertical animated cartoon short. Offers ideas, writes a multi-voice script with emotion tags, then produces a finished 1080x1920 MP4 with a locked Kokoro narrator, acted character voices (Gemini or Kokoro prosody), speaker-only lip-sync, a smooth day cycle, CC0 music and SFX through a VO-first GitHub Actions pipeline. Use for any cartoon short or animated story video request.
---

# Cartoon short: idea -> dialogue -> VO -> preview -> render

Look: flat 2D bean-head character cards with thin black stick limbs in an inked, painted, toon-shaded 3D world. 1080x1920, 30 fps, no subtitles. `soldier.mp4` is a guide for pacing, energy and camera feel only: every topic gets its own setting, colour mood, architecture, props and outfits.

## Rules
- Original stories and shots. No real living people, brands or mascots. Verify facts before presenting a story as true.
- Never edit or re-time the voice. The picture is timed to it (`SL.start(lineIndex, offset)`); reactions land 0-3 frames before their word.
- Music bed -6 dB under gated voice RMS, SFX at or below that; always mix with `tools/mix.py`. No ducking.
- `engine/*`, `tools/*`, `ops/*`, `example/*`, workflow, asset and doc commits carry `[skip ci]`. Only a `render/request.json` (or `render/tts_samples.json`) commit triggers a run.
- Never overwrite a published release until the user has approved the CI preview. Order for a new look or voice: files list + candidates -> `yes` -> `tts-samples` -> user picks narrator -> `vo` + `preview` (mix + contact sheet) -> approval -> full render.

## Voices: Kokoro narrator + acted characters (hybrid), strict 1-to-1 casting
- **Narrator: Kokoro `am_fenrir`, locked forever** (`ops/voices.json` `narrator`). Every narrator line of every story, neutral delivery, one identical voice first frame to last. It is never routed to Gemini and never takes an emotion tag; `cast.json` cannot change it.
- **Characters** each get ONE distinct locked voice for the whole film, chosen by age and gender in `example/<name>/cast.json` (`"MERCHANT": "male-deep"` or `{ "voice": "am_adam", "speed": 1.0, "gemini": "Charon" }`). Profiles in `ops/voices.json` carry a Kokoro voice AND a Gemini voice (boy, male-young/adult/middle/deep/old, girl, female-young/adult/old). A role that speaks must be cast and may not share a voice with another role, in either engine (`tts.py` fails otherwise).
- **Emotion tags:** `dialogue.txt` lines are `[ROLE][emotion] text` (`[MERCHANT][panicked] My statue!`). Emotions live in `ops/voices.json` `emotions`: neutral, panicked, smug, curious, deadpan, dramatic, whisper, excited, angry, sad, nervous, shocked, proud, cheerful (add more there). Tag every character line that carries a feeling; untagged character lines are neutral.
- **Hybrid engine, chosen once per run for ALL characters** (a character never changes voice mid-film):
  - `GEMINI_API_KEY` set -> Gemini TTS: the locked Gemini voice plus the emotion's `direction` as acting prompt. Only the few short character lines are sent, paced and retried with back-off, so no 429 bursts.
  - No key (or any Gemini call fails) -> offline Kokoro prosody: the locked Kokoro voice with that emotion's speed, pitch, level, pauses, rising/falling dynamics and punctuation. This is a modest change; Gemini is the big acting jump. `CHARACTER_TTS=auto|gemini|kokoro` overrides.
- Kokoro runs in the `vo` job only (`kokoro-onnx`, cached with `actions/cache`); render shards never install it. Kokoro has no true child or elderly voices: `boy`, `girl`, `male-old` are the nearest voice with a speed shift.
- **Speaker-only lip-sync:** `vo.json` carries a per-frame mouth amplitude track for CHARACTER roles only, each measured from that role's own clips; the narrator has no track and can never move a mouth. Faces use `expr: SL.talk(f, 'ROLE', baseFace)`. The role that says a line must be the character on screen at that beat (casting gate).
- **`tts-samples`:** commit `render/tts_samples.json` (`narrators`, `narrator_line`, `demos`, and `acting: [{label, profile, emotion, line}]`) to render samples into release `tts-samples`. `acting` entries produce `act_<label>_kokoro-flat` (no emotion), `_kokoro-acted` and, with the key, `_gemini` so the acting jump can be heard before a `vo` run.

## Ideas and script
Offer 10 ideas (title, hook line, twist, 2-3 visual moments, true or legend). Open on a curiosity hook in the first 2-3 s: a striking claim plus tension, with the first shot changing within 2.4 s. Then 2-4 escalating beats, a pivot and an ironic last line. Balance narrator and character lines so the film feels alive.

## Pipeline
`render/request.json`: `{"story": "<name>", "parts": "all", "mode": "vo|preview|render"}`

1. **vo**: CI renders the narrator with local Kokoro and the characters with Gemini acting (or Kokoro prosody), joins the clips, and commits `voice.mp3`, `vo.json` (line frames, emotions, locked voices, per-frame mouth amplitude per character role), `script.txt` and `phrases.json`. It re-runs only when the dialogue, emotion tags, cast, voices or character engine change.
2. **Story**: `story.js` (no imports; helpers on `SL`), `audio.py`, optional `tune.js`, `assets/*.sculta`. `TOTAL = SL.total` (voice + 1.5 s). Everything is timed from `vo.json`. Export `LINES = SL.VO.lines` and `SPEAKERS = { ROLE: 'actorName' }` so the gates can check casting. Build `PREVIEW` frames from `SHOTS` (middle of each shot), never hard-coded frame numbers, because re-recording the voice re-times the film.
3. **preview**: gates run; stills and the audio mix go to release `<name>-preview`. Review before rendering.
4. **render**: native 1080x1920, shards of 900 frames, blocking QC, release `<name>-v1`.

## Gates (all block unless marked)
- `preflight_story.mjs --strict-physics`: colliders, overlaps, plus
  - **casting gate**: every spoken role needs a `SPEAKERS` entry and that actor must be on screen for 60%+ of the line;
  - **macro gate**: a `FOCUS` macro shot may not draw a detached limb card (`fxHandRig`) and must keep the real acting character's head in frame;
  - **ground-shadow gate**: characters may not turn off the contact shadow (`blob`/`shadow` = false);
  - **focus-crop gate** (warning, error with `--strict-framing`): the speaking subject may not be sliced by a frame border;
  - camera energy warning below 0.050 m/frame average step (reference: flying `SL.rig` camera, preview mean YDIF target >= 8.5; soldier-style punchy cuts, Dutch tilts, impact `KICKS`).
  Edge-clipping warnings for actors walking in or out are normal; groups must sit inside the frame.
- `polish_gates.mjs` (universal, runs after preflight):
  - **atmosphere gate (blocks):** no sudden sun, sky, light-colour or fog snap between any two frames (so none between shots) unless the story marks a time jump (`{ jump: true }` SKY key or `TIME_JUMPS`). Validates the `SKY` timeline.
  - **occluder gate** (warning, error with `--strict-framing`): a story that exports `OCCLUDERS = [{x, z, r, h}]` (stanchion posts, foreground props) may not have one cover the knee or torso of the shot's subject (the speaker, else the main character the camera looks at, e.g. the one pointing).
  - **calm gate** (warning, error with `--strict-framing`): after each `REACTIONS` beat the next cut may not land within 8 frames and the camera must settle (`SL.holdWarp`).
- `gates.mjs`: video = voice (+1.5 s tail); `scene: 'custom'` with `buildScene`; known outfits, faces (incl. lip-sync variants), arm poses; macro shots export `FOCUS[shotId]` with a clear sightline; `fxAt` on 25%+ of frames; **no static shots**, **no shot over 4 s**, **opening shot under 2.4 s**; **crowd laugh/gasp/murmur/cheer cues need 2+ crowd actors in view**; **a speaking character is on screen for 60%+ of their line**.
- `finish.sh` + `qc_validate.py`: 1080x1920, 30 fps, A/V drift, timeline mismatch, black frames, dead silence at the end.

## Camera (never still)
`SL.cam` adds a breathing drift to every shot. Build shots with `SL.crane` (pull back or rise from tight to wide), `SL.glide` (dolly past foreground posts, ropes, arches for parallax), `SL.orbit`, `SL.push` (fast zoom in), `SL.flythrough` (low path through a crowd). Add Dutch `roll` of 3-8 degrees on tension and `KICKS` on every impact frame. Keep camera paths clear of other actors (a head filling the frame is a bug). Target an average shot of about 2 s.
- 9:16 is narrow: at distance d and vertical fov F the frame is only about `2 * d * tan(F/2) * 0.5625` m wide. Size every shot so the speaking or reacting subject's whole body span (about 0.6 m per person) sits inside it; pull the camera back or shift the look target instead of letting a head touch the left or right border.

## Day cycle and atmosphere continuity (`engine/daycycle.js`)
One ordered cycle: **sunrise -> day -> noon -> afternoon -> sunset -> night -> midnight** (then sunrise). The story exports a timeline and builds its light from it:
```js
export const SKY = [{ f: 0, phase: 'day' }, { f: st(5), phase: 'day' }, { f: st(8, 118), phase: 'afternoon' }, { f: st(11), phase: 'sunset' }, { f: TOTAL - 1, phase: 'sunset' }];
export const lightFor = (S, f) => SL.skyAt(f, SKY);     // per frame, never per shot
const tint = SL.tintAt(f, SKY);                          // warm/cool card tint that follows the key light
```
- Between two keys `SL.skyAt` glides sky gradient, sun/moon position, light colour, shadow angle and length, and fog tint through every phase in between, always forward in time. When the script says time passes ("several hours later", "by evening"), give the span enough frames (a few seconds) and key the phase the script reaches.
- **No snaps between shots and never back in time** unless the script marks a new scene or day: use a `{ f, phase, jump: true }` key (or `TIME_JUMPS = [frame]`). Sudden changes in anything lit (dust motes, rim colours) must follow the same cycle, not a per-shot flag.
- Night and midnight use the moon as the key light (cool colour, low intensity).

## Camera polish
- **Posts and props never cover the subject:** foreground stanchions/posts must not hide the knee or torso of the speaker or the character who points. Move the camera sideways past the post (or higher) and declare the posts in `OCCLUDERS`.
- **Calm on big reactions:** export `REACTIONS = [frame, ...]` for big crowd shock beats and build the camera with `SL.cam(CAMS[id], SL.holdWarp(f, S.a, S.b, REACTIONS), S.a, S.b)`: the camera holds about 0.27 s (8 frames) at 12% speed so faces can be read, then catches up so the shot still ends on time. No cut inside the hold.
- Keep the camera clear of every actor card (nothing within about 1.3 m of the lens, and no card on the lens-to-subject line).

## Acting, limbs, grounding and effects
- Act toward targets: walk, crouch (`o.crouch` 0..1, feet planted), point, shove. Stagger crowd reactions and blinks.
- Every character has thin **black stick arms, hands, legs and feet**; draw sleeves or cuffs only when the outfit explicitly has them.
- **Ground contact shadows** sit under every character's feet so the 2D cards blend into the 3D floor. Never set `blob: false`/`shadow: false` on a character.
- **Connected macros:** a close-up never uses a headless torso or floating hands. Keep the REAL character rig (head, bandana/hat, apron, shoulder, tools) in frame beside or behind the prop so the black stick arm visibly reaches it from a body. Frame body and prop together (see the 9:16 width rule); if they cannot fit, move the actor a little behind the prop for that shot only (`allowOverlap: true`). `T.fxHandRig` is legacy and rejected in macro shots.
- Lip-sync: `expr: SL.talk(f, 'ROLE', baseFace)` swaps in `<face>~1` / `<face>~2` mouths from that role's own audio amplitude.
- VFX: `fxImpact`, `fxSparks`, `fxDebris`, `fxRing`, `fxDust`, `fxCrack`, `fxCreak`, `fxEmote`, `fxShockMarks`, `fxDrip`, `fxMote`. Anchor them on the object that caused them, on the same frame as the kick and SFX.
- Outfits and props live in `engine/roman.js` (`OUTFITS`); add new roles there or in `engine/cast_ext.js`.

## SFX and music: real CC0 first
- The story exports `CUES = [{ f, kind, ... }]`; `tools/sfxlib.py` renders them. For each kind it uses a real **CC0 / public-domain** recording from `assets/sfx/` when one exists, else the synthesized version. File prefixes: `metal_clang`, `wood_creak`, `stone_rumble`, `stone_shift` (thud), `crown_clink` (ring), `ending_chime`, `crowd_laugh`, `crowd_gasp`, `crowd_murmur`, `crowd_cheer` (`.wav|.ogg|.mp3|.flac`; several files with one prefix are used as variants). Kinds with no file (`whoosh`, `sparks`, `pop`) stay synthesized.
- Music beds: `assets/music/music_main*` (calm, plays until the twist) and `assets/music/music_tense*` (twist to coda); procedural bed when absent. Both are tiled with fades by `sfxlib.place_loop`.
- **Only add a file after verifying CC0 / public domain on the source page**, and record the exact source URL, author, license and date in `assets/CREDITS.md`. No CC-BY, no "free to use" licenses, no paid keys.
- Every crowd cue needs a cut to the crowd on that beat: laugh -> crowd shot, gasp -> crowd shot, murmur -> crowd glide, cheer -> wide.

## 3D assets and detail by distance (sculta)
- `example/<name>/assets/<thing>.sculta` (Z-up, front is -y). `sculta spec` prints the language. `scale()` acts about the origin: scale, then `move`.
- `export const ASSETS = ['statue', { name: 'arch', at: [x, y, z], rotY, scale, lod: { name: 'arch_far', dist: 30 } }]`. Near = full detail, mid = lighter, far = a `_far` silhouette beyond `dist`. All models also reach `buildScene` as `models[name]`.
- CI builds them in the `assets` job with pinned `sculta-3d@0.4.7` (GPL-3.0), with no secrets or write access.
- Floors use 2048 px textures (anisotropy 16 is applied by `setup.sh`), and `dofAt` returns `near: 0.15` so close-up ground stays sharp. Fog starts near 16 m and ends near 85 m with far hills in hazy colours, so foreground characters pop.
- Geometry and sets only. Characters, acting, effects, camera, audio and encoding stay in this pipeline.

## Local check
`bash tools/setup.sh /tmp/p <name>`, then `node tools/preflight_story.mjs /tmp/p/web/story.js --strict-physics`, `node tools/polish_gates.mjs /tmp/p/web/story.js`, `node tools/gates.mjs /tmp/p/web example/<name>/voice.mp3` and `python3 ops/preview.py /tmp/p`. Voices locally: `pip install kokoro-onnx soundfile numpy`, then `python3 ops/tts.py <name>`.
