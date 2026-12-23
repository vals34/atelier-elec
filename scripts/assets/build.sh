#!/usr/bin/env bash
# Régénère les modèles de l'atelier : build.sh [modèle ...]
# Il faut Blender 4.5, uv et npm ci. Les textures et le HDR (CC0) ne sont pas touchés.
set -euo pipefail
cd "$(dirname "$0")/../.."
raw=$(mktemp -d); trap 'rm -rf "$raw"' EXIT
(cd scripts/assets/pro && uv run --no-project --with pillow python panels.py)
MODELS_OUT="$raw" blender -b --python scripts/assets/pro/make.py -- "$@"
node scripts/assets/pro/optimize.mjs "$raw" public/models
