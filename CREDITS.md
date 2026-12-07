# Crédits

Les modèles, les textures PBR et l’environnement HDR de l’atelier sont originaux.
Ils sont produits par les scripts du dossier `scripts/assets/` :

- `textures.py` — albedo, normales et rugosité (bois, carrelage, enduit, métal brossé, tapis ESD, tissu, caoutchouc, pegboard, ciel)
- `hdr.py` — petite HDR équirectangulaire d’intérieur, pour les reflets
- `generate_models.py` — géométrie à l’échelle réelle, exportée en `.glb` par Blender en mode headless

Aucune ressource téléchargée (pas de modèle ni de texture tiers). Pour régénérer :

```bash
bash scripts/assets/build.sh
```
