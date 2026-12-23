// Compresse les modèles : node scripts/assets/pro/optimize.mjs ENTRÉE SORTIE [modèle ...]
// Les coordonnées de texture sont toutes conservées, en flottants : le site remplace certaines
// matières et a besoin du premier jeu même quand le modèle n'y attache aucune image.
import { mkdir, readdir } from "node:fs/promises";
import { join } from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTMeshoptCompression } from "@gltf-transform/extensions";
import { dedup, prune, quantize, reorder, resample, textureCompress, weld } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";

const [input, output, ...names] = process.argv.slice(2);
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, mkdir(output, { recursive: true })]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const files = names.length ? names.map((n) => `${n}.glb`) : (await readdir(input)).filter((f) => f.endsWith(".glb"));
for (const file of files) {
  const doc = await io.read(join(input, file));
  await doc.transform(
    // Deux écrans identiques gardent leur nom : chacun affiche sa propre valeur.
    dedup({ keepUniqueNames: true }),
    resample(),
    prune({ keepAttributes: true }),
    weld(),
    textureCompress({ encoder: sharp, targetFormat: "webp", resize: [2048, 2048], quality: 86 }),
    reorder({ encoder: MeshoptEncoder }),
    quantize({ pattern: /^(POSITION|NORMAL|TANGENT)$/ }),
  );
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
  await io.write(join(output, file), doc);
}
