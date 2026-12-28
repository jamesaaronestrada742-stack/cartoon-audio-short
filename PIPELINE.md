# VO-first pipeline

All `engine/*`, `tools/*`, `ops/*`, `example/*` commits carry `[skip ci]`. Only a `render/request.json` commit triggers a run.

`render/request.json`: `{"story": "<name>", "parts": "all", "mode": "vo|preview|render"}`

1. **Brief**: write `example/<name>/script.txt`. Decide setting, palette, architecture, cast roles and props. Never reuse another story's set.
2. **vo**: CI generates `voice.mp3` + `phrases.json` and commits them. Delete `voice.mp3` to regenerate.
3. **Story**: time `SHOTS` to `phrases.json`. `TOTAL = round((vo + 1.5) * 30)`. `story.js` has no imports; use `SL` (engine/storylib.js). Custom sets use `scene: 'custom'`.
4. **preview**: gates run, then one still per shot (or `export const PREVIEW = [frames]`) goes to release `<name>-preview`. Look at it before rendering.
5. **render**: full 1080x1920 render, blocking QC, release `<name>-v1`.

Story rules: macro shots export `FOCUS[shotId]` and nobody stands in that line; `fxAt` active on 25%+ of frames, synced to kicks and SFX; every solid object is in `COLLIDERS`; actors act toward targets (walk, crouch, point), never a static row.
