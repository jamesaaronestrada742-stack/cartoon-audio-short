#!/usr/bin/env bash
# Creates a story project: bash tools/setup.sh <project_dir> <story_name>
# Needs: node >= 22.6 (type stripping), python3 + numpy, ffmpeg, git, Playwright Chromium.
set -e
KIT="$(cd "$(dirname "$0")/.." && pwd)"; P="${1:?project dir}"; STORY="${2:?story name}"
STORY_DIR="$KIT/example/$STORY"
TOON_PIN=e3b817b6afc6cd413466d43f11ba31209e034bbf
[ -f "$STORY_DIR/story.js" ] || { echo "missing $STORY_DIR/story.js" >&2; exit 1; }
[ -f "$STORY_DIR/audio.py" ] || { echo "missing $STORY_DIR/audio.py" >&2; exit 1; }
mkdir -p "$P/web/lib/loaders" "$P/web/lib/utils" "$P/web/assets" "$P/work" "$P/stills" "$P/out"
cp "$KIT"/engine/*.js "$KIT"/engine/index.html "$P/web/"
# sharper textures from near to mid range (cards and painted floors)
sed -i 's/anisotropy = 4/anisotropy = 16/' "$P/web/paint.js" "$P/web/main.js"
# story.js = VO data + storylib + camera rig + voice helpers + day-cycle sky + story + optional tune.js
{
  if [ -f "$STORY_DIR/vo.json" ]; then printf 'const VO = %s;\n' "$(cat "$STORY_DIR/vo.json")"; else echo 'const VO = { total: 0, lines: [], amp: {} };'; fi
  cat "$KIT/engine/storylib.js" "$KIT/engine/camrig.js" "$KIT/engine/votalk.js" "$KIT/engine/daycycle.js" "$STORY_DIR/story.js"
  [ -f "$STORY_DIR/tune.js" ] && cat "$STORY_DIR/tune.js"
  true
} > "$P/web/story.js"
cp "$STORY_DIR/audio.py" "$P/audio.py"
[ -f "$STORY_DIR/vo.json" ] && cp "$STORY_DIR/vo.json" "$P/vo.json"
cp "$KIT"/tools/*.mjs "$KIT"/tools/*.py "$P/" 2>/dev/null || true
# sound cues declared by the story (export const CUES = [{ f, kind, ... }]) -> cues.json for audio.py
cp "$P/web/story.js" "$P/web/_cues.mjs"
node --input-type=module -e "import fs from 'node:fs'; import {pathToFileURL} from 'node:url'; const s = await import(pathToFileURL(process.argv[1])); fs.writeFileSync(process.argv[2], JSON.stringify(s.CUES || []));" "$P/web/_cues.mjs" "$P/cues.json"
rm -f "$P/web/_cues.mjs"
T="$(mktemp -d)"; (cd "$T" && npm pack three@0.160.0 >/dev/null 2>&1 && tar xzf three-0.160.0.tgz)
cp "$T/package/build/three.module.js" "$P/web/lib/"
sed "s#from 'three'#from '../three.module.js'#" "$T/package/examples/jsm/loaders/GLTFLoader.js" > "$P/web/lib/loaders/GLTFLoader.js"
sed "s#from 'three'#from '../three.module.js'#" "$T/package/examples/jsm/utils/BufferGeometryUtils.js" > "$P/web/lib/utils/BufferGeometryUtils.js"
# .glb assets: CI builds them in an isolated job; locally they are built here
if ls "$STORY_DIR"/assets/*.sculta >/dev/null 2>&1; then
  if [ -z "$CI" ]; then bash "$KIT/ops/assets.sh" "$STORY"; fi
  cp "$STORY_DIR"/assets/*.glb "$P/web/assets/"
fi
# hook the generic asset loader into main.js in front of story.buildScene
python3 - "$P/web/main.js" <<'EOF'
import sys
p = sys.argv[1]; s = open(p).read()
hook = "if (typeof storyMod.buildScene === 'function') {"
call = "T, customWorld });"
assert s.count(hook) == 1 and s.count(call) == 1, "main.js buildScene hook moved"
s = s.replace(hook, "const models = await loadAssets(storyMod.ASSETS, toon, customWorld);\n" + hook).replace(call, "T, customWorld, models });")
open(p, "w").write("import { loadAssets } from './assets.js';\n" + s)
EOF
if [ ! -f "$KIT/vendor/toon.ts" ]; then
  mkdir -p "$KIT/vendor"; C="$(mktemp -d)"
  git clone -q https://github.com/mromidev/claude-animated-shorts "$C" && git -C "$C" checkout -q "$TOON_PIN"
  cp "$C/templates/bridge/toon.ts" "$KIT/vendor/toon.ts"
fi
node -e "const m=require('node:module'),fs=require('fs');fs.writeFileSync('$P/web/toonbase.js',m.stripTypeScriptTypes(fs.readFileSync('$KIT/vendor/toon.ts','utf8'),{mode:'transform'}))" 2>/dev/null
# series outfits (cast_series.js) ride along after the base cast
cat "$P/web/toonbase.js" "$P/web/roman.js" "$P/web/cast_ext.js" "$P/web/cast_series.js" > "$P/web/toon.js"
mkdir -p "$P/node_modules"; [ -e "$P/node_modules/playwright" ] || ln -sf "$(npm root -g)/playwright" "$P/node_modules/playwright"
echo "ready: $P"
