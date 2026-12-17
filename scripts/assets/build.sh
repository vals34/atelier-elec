#!/usr/bin/env bash
# Régénère les textures procédurales, le HDR et les GLB.
# Attention : public/textures (sauf peg, ciel, breadboard) et public/hdri/room.hdr
# sont des fichiers CC0. Ce script les écrase. Voir CREDITS.md.
set -euo pipefail
cd "$(dirname "$0")/../.."
python3 scripts/assets/textures.py
python3 scripts/assets/hdr.py
blender --background --python scripts/assets/generate_models.py
