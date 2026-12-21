#!/usr/bin/env bash
# Régénère les textures procédurales, le HDR et les GLB.
# Attention : public/textures (sauf peg, ciel, breadboard) et public/hdri/room.hdr
# sont des fichiers CC0. Ce script les écrase. Voir CREDITS.md.
set -euo pipefail
cd "$(dirname "$0")/../.."
python3 scripts/assets/textures.py
python3 scripts/assets/hdr.py
blender --background --python scripts/assets/generate_models.py
# GLB CC0 externes (personnage Quaternius, microscope et lampe Poly Haven).
if [ -f vendor/cc0/character_src.glb ] && [ -f vendor/cc0/microscope_src.glb ] && [ -f vendor/cc0/lamp_src.glb ]; then
  blender --background --python scripts/assets/pack_external.py -- \
    character vendor/cc0/character_src.glb \
    microscope vendor/cc0/microscope_src.glb \
    lamp vendor/cc0/lamp_src.glb
fi
for f in public/models/*.glb; do
  npx @gltf-transform/cli optimize "$f" "$f" --compress false --texture-compress webp >/dev/null || true
done
