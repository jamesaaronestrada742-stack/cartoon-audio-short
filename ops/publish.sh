#!/usr/bin/env bash
# Publish result: upload MP4 to its story release (on success) and commit status.json.
# Usage (repo root): bash ops/publish.sh <job-status> <mp4-path> <run-id> <release-tag> <file-name>
# Needs env GH_TOKEN, GITHUB_REPOSITORY, and workflow permission contents: write.
set -u
STATUS="$1"; MP4="$2"; RUN="$3"; TAG="$4"; FILE_NAME="$5"; REPO="\${GITHUB_REPOSITORY:?}"
REL=""
if [ "$STATUS" = "success" ] && [ -f "$MP4" ]; then
  gh release upload "$TAG" "$MP4#$FILE_NAME" --clobber --repo "$REPO" \
    || gh release create "$TAG" "$MP4#$FILE_NAME" --repo "$REPO" --title "$FILE_NAME" --notes "Auto-rendered from main"
  REL="https://github.com/$REPO/releases/tag/$TAG"
fi
cat > status.json <<EOF
{"job":"$STATUS","run":"https://github.com/$REPO/actions/runs/$RUN","release":"$REL"}
EOF
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add status.json
git commit -qm "Record render status for run $RUN"
git pull --rebase origin main
git push -q origin HEAD:main || echo "status push skipped"
