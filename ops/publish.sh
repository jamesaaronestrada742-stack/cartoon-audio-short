#!/usr/bin/env bash
# Publish result: upload MP4 to release (on success) and commit status.json.
# Usage (repo root): bash ops/publish.sh <job-status> <mp4-path> <run-id>
# Needs env GH_TOKEN, GITHUB_REPOSITORY, and workflow permission contents: write.
set -u
STATUS="$1"; MP4="$2"; RUN="$3"; REPO="${GITHUB_REPOSITORY:?}"
REL=""
if [ "$STATUS" = "success" ] && [ -f "$MP4" ]; then
  gh release upload soldier-v1 "$MP4" --clobber --repo "$REPO" \
    || gh release create soldier-v1 "$MP4" --repo "$REPO" --title "Soldier short" --notes "Auto-rendered from main"
  REL="https://github.com/$REPO/releases/tag/soldier-v1"
fi
cat > status.json <<EOF
{"job":"$STATUS","run":"https://github.com/$REPO/actions/runs/$RUN","release":"$REL"}
EOF
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add status.json
git commit -qm "Record render status for run $RUN" && git push -q origin HEAD:main || echo "status push skipped"
