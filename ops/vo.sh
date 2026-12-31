#!/usr/bin/env bash
# Generate multi-voice VO + lip-sync data + phrase timings, commit them. Usage (repo root): STORY=x bash ops/vo.sh
# Narrator = Kokoro am_fenrir. Characters = Gemini acting; with GEMINI_API_KEY present Gemini is REQUIRED (no silent Kokoro fallback),
# and every Gemini clip is cached in example/<story>/vo_clips and committed even if the run fails part-way, so a retry only
# calls Gemini for the lines still missing.
set -euo pipefail
D="example/$STORY"
export VO_CLIP_DIR="$D/vo_clips"
if [ -n "${GEMINI_API_KEY:-}" ]; then export CHARACTER_TTS="${CHARACTER_TTS:-gemini}"; fi
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
save_clips() {
  git add "$D/vo_clips" 2>/dev/null || true
  if ! git diff --cached --quiet; then
    git commit -qm "vo($STORY): cache Gemini character clips [skip ci]" || true
    git pull -q --rebase origin main || true
    git push -q origin HEAD:main || true
  fi
}
trap save_clips EXIT
python3 ops/tts.py "$STORY"
python3 tools/timing.py "$D/voice.mp3" "$D/script.txt" --out /tmp/vo
cp /tmp/vo/phrases.json "$D/phrases.json"
git add "$D/voice.mp3" "$D/phrases.json" "$D/script.txt" "$D/vo.json"
git add "$D/vo_clips" 2>/dev/null || true
git diff --cached --quiet && exit 0
git commit -qm "vo($STORY): multi-voice voiceover, lip-sync data and timings [skip ci]"
git pull -q --rebase origin main
git push -q origin HEAD:main
