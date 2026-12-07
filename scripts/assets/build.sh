#!/usr/bin/env bash
# Regenerate textures, the indoor HDRI and the GLB workshop models.
set -euo pipefail
cd "$(dirname "$0")/../.."
python3 scripts/assets/textures.py
python3 scripts/assets/hdr.py
blender --background --python scripts/assets/generate_models.py
