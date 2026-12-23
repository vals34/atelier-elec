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

## Modèles tiers — CC0 1.0

| Fichier | Source | Licence |
| --- | --- | --- |
| `public/models/character.glb` | Casual Male, [Ultimate Animated Character Pack](https://quaternius.com) par Quaternius. Idle / Walk / Run conservés, échelle 1,72 m. | CC0 |
| `public/models/microscope.glb` | [Industrial Microscope](https://polyhaven.com/a/industrial_microscope), Lukas Walzer, Poly Haven, textures 1K | CC0 |
| `public/models/lamp.glb` | [Desk Lamp Arm 01](https://polyhaven.com/a/desk_lamp_arm_01), Kuutti Siitonen & Yann Kervran, Poly Haven, textures 1K | CC0 |
| `public/models/plant.glb` | [Pachira Aquatica 01](https://polyhaven.com/a/pachira_aquatica_01), Poly Haven, maillage allégé | CC0 |
| `public/models/plantSmall.glb` | [Potted Plant 04](https://polyhaven.com/a/potted_plant_04), Poly Haven | CC0 |

Les autres `.glb` de `public/models/` sont modélisés à l’échelle réelle par `scripts/assets/pro/` (Blender sans interface) : façades sérigraphiées, biseaux, visserie, câbles et occlusion ambiante cuite. La marque « VALTEK » est fictive. `bash scripts/assets/build.sh [modèle ...]` les régénère et les compresse.

Innerscene propose des instruments CC0, mais leur bibliothèque refuse les téléchargements automatisés : ces fichiers n’ont pas été intégrés.
