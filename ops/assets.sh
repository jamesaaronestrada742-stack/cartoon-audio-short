#!/usr/bin/env bash
# Build every example/<story>/assets/*.sculta into a .glb next to it. Usage: bash ops/assets.sh <story>
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)/example/$1/assets"
[ -d "$DIR" ] || exit 0
shopt -s nullglob
for src in "$DIR"/*.sculta; do
  echo "sculta: ${src##*/}"
  npx -y sculta-3d@0.4.7 eval --strict --scene --out "${src%.sculta}.glb" < "$src"
done
