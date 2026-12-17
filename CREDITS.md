# Crédits

## Textures — CC0 1.0

[ambientCG](https://ambientcg.com) (CC0). Les cartes sont en 1K, réexportées en WebP.

| Fichier | Source |
| --- | --- |
| `wood_*` | [Wood049](https://ambientcg.com/view?id=Wood049) |
| `wood_dark_*` | [Wood051](https://ambientcg.com/view?id=Wood051) |
| `floor_*` | [WoodFloor051](https://ambientcg.com/view?id=WoodFloor051) |
| `wall_*`, plafond | [Plaster001](https://ambientcg.com/view?id=Plaster001) |
| `metal_*` | [Metal009](https://ambientcg.com/view?id=Metal009) |
| `fabric_*` | [Fabric004](https://ambientcg.com/view?id=Fabric004) |
| `rubber_*` | [Rubber001](https://ambientcg.com/view?id=Rubber001) |
| `esd_*` | Rubber001, albedo recoloré en vert (tapis antistatique) |

Restent générées par `scripts/assets/textures.py` : pegboard, ciel de la fenêtre, breadboard.

## Éclairage — CC0

HDR `public/hdri/room.hdr` : [Brown Photostudio 02](https://polyhaven.com/a/brown_photostudio_02), 1K, par Sergej Majboroda, [Poly Haven](https://polyhaven.com) (CC0). Il sert aux reflets, pas comme fond.

## Modèles

Les `.glb` de `public/models/` sont d’origine, à l’échelle réelle, produits par `scripts/assets/generate_models.py` (Blender headless). Aucun modèle tiers ne couvrait l’ensemble du poste (fer, scope, microscope, etc.) sans casser l’échelle ni le style. `bash scripts/assets/build.sh` les régénère — et écrase aussi les textures CC0 ci-dessus.
