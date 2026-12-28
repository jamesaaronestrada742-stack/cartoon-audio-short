#!/usr/bin/env bash
# Creates a story project: bash tools/setup.sh <project_dir> <story_name>
# Needs: node >= 22.6 (type stripping), python3 + numpy, ffmpeg, git, Playwright Chromium.
set -e
KIT="$(cd "$(dirname "$0")/.." && pwd)"; P="${1:?project dir}"; STORY="${2:?story name}"
STORY_DIR="$KIT/example/$STORY"
TOON_PIN=e3b817b6afc6cd413466d43f11ba31209e034bbf
[ -f "$STORY_DIR/story.js" ] || { echo "missing $STORY_DIR/story.js" >&2; exit 1; }
[ -f "$STORY_DIR/audio.py" ] || { echo "missing $STORY_DIR/audio.py" >&2; exit 1; }
mkdir -p "$P/web/lib" "$P/work" "$P/stills" "$P/out"
cp "$KIT"/engine/*.js "$KIT"/engine/index.html "$P/web/"
cat "$KIT/engine/storylib.js" "$STORY_DIR/story.js" > "$P/web/story.js"
cp "$STORY_DIR/audio.py" "$P/audio.py"
cp "$KIT"/tools/*.mjs "$KIT"/tools/*.py "$P/" 2>/dev/null || true
if [ ! -f "$P/web/lib/three.module.js" ]; then
  ( cd /tmp && rm -rf _three && mkdir _three && cd _three && npm pack three@0.160.0 >/dev/null 2>&1 && tar xzf three-0.160.0.tgz && cp package/build/three.module.js "$P_ABS/web/lib/" ) 2>/dev/null \
  || { T="$(mktemp -d)"; (cd "$T" && npm pack three@0.160.0 >/dev/null && tar xzf three-0.160.0.tgz); cp "$T/package/build/three.module.js" "$P/web/lib/"; }
fi
if [ ! -f "$KIT/vendor/toon.ts" ]; then
  mkdir -p "$KIT/vendor"; T="$(mktemp -d)"
  git clone -q https://github.com/mromidev/claude-animated-shorts "$T" && git -C "$T" checkout -q "$TOON_PIN"
  cp "$T/templates/bridge/toon.ts" "$KIT/vendor/toon.ts"
fi
node -e "const m=require('node:module'),fs=require('fs');fs.writeFileSync('$P/web/toonbase.js',m.stripTypeScriptTypes(fs.readFileSync('$KIT/vendor/toon.ts','utf8'),{mode:'transform'}))" 2>/dev/null
cat "$P/web/toonbase.js" "$P/web/roman.js" "$P/web/cast_ext.js" > "$P/web/toon.js"
mkdir -p "$P/node_modules"; [ -e "$P/node_modules/playwright" ] || ln -sf "$(npm root -g)/playwright" "$P/node_modules/playwright"
echo "ready: $P"
