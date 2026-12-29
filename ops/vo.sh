#!/usr/bin/env bash
# Generate multi-voice VO + lip-sync data + phrase timings, commit them. Usage (repo root): STORY=x bash ops/vo.sh
set -euo pipefail
python3 ops/tts.py "$STORY"
D="example/$STORY"
python3 tools/timing.py "$D/voice.mp3" "$D/script.txt" --out /tmp/vo
cp /tmp/vo/phrases.json "$D/phrases.json"
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add "$D/voice.mp3" "$D/phrases.json" "$D/script.txt" "$D/vo.json"
git diff --cached --quiet && exit 0
git commit -qm "vo($STORY): multi-voice voiceover, lip-sync data and timings [skip ci]"
git pull -q --rebase origin main
git push -q origin HEAD:main
