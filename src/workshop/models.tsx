import { Suspense, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { Kind } from "./data";
import { asset, modelUrl } from "./assets";
import { useMatLib, type MatLib } from "./materials";
import { useQuality } from "./quality";
import { screenFor, type Screen } from "./screens";

/* Matières remplacées par celles du site (textures ou émission). Les autres restent celles du modèle. */
const SHARED = new Set([
  "wood",
  "woodDark",
  "esd",
  "fabric",
  "rubber",
  "lamp",
  "rgb",
  "led",
  "ledRed",
  "glass",
  "sky",
]);

const dressed = new WeakMap<MatLib, WeakMap<THREE.Material, THREE.Material>>();

function dress(source: THREE.Material, lib: MatLib): THREE.Material {
  let known = dressed.get(lib);
  if (!known) dressed.set(lib, (known = new WeakMap()));
  const done = known.get(source);
  if (done) return done;
  const std = source as THREE.MeshStandardMaterial;
  let next: THREE.MeshStandardMaterial = std;
  if (SHARED.has(source.name)) {
    next = lib[source.name as keyof MatLib].clone() as THREE.MeshStandardMaterial;
    next.aoMap = std.aoMap;
  }
  next.name = source.name;
  if (next.aoMap) next.aoMapIntensity = 1;
  if (next.map) next.map.anisotropy = 8;
  if (next.transparent) next.depthWrite = false;
  known.set(source, next);
  return next;
}

function prepare(scene: THREE.Object3D, lib: MatLib, kind?: Kind) {
  const root = scene.clone(true);
  const screens: Screen[] = [];
  const spin: THREE.Object3D[] = [];
  let tip: THREE.MeshStandardMaterial | null = null;
  root.traverse((obj) => {
    if (obj.name === "fan" || obj.name.startsWith("keep_blade")) spin.push(obj);
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const pick = (mat: THREE.Material) => {
      if (kind && mat.name.startsWith("screen")) {
        const screen = screenFor(kind, mat.name);
        if (screen) {
          screens.push(screen);
          return screen.material;
        }
      }
      if (mat.name === "tip") {
        tip = (mat as THREE.MeshStandardMaterial).clone();
        tip.emissive.set("#ff6a2a");
        return tip;
      }
      return dress(mat, lib);
    };
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(pick) : pick(mesh.material);
    const clear = !Array.isArray(mesh.material) && mesh.material.transparent;
    mesh.castShadow =
      !clear && !(mesh.material instanceof THREE.Material && mesh.material.name === "sky");
    mesh.receiveShadow = true;
  });
  return { root, screens, spin, tip: tip as THREE.MeshStandardMaterial | null };
}

function Kit({ kind }: { kind: Kind }) {
  const { scene } = useGLTF(modelUrl(kind), false, true);
  const lib = useMatLib();
  const quality = useQuality((s) => s.quality);
  const kit = useMemo(() => prepare(scene, lib, kind), [scene, lib, kind]);
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    for (const obj of kit.spin) obj.rotation.z += delta * 8;
    // La matière est propre à cet exemplaire et vit hors de React.
    if (kit.tip) kit.tip.emissiveIntensity = 0.5 + Math.sin(t * 3) * 0.15;
    for (const screen of kit.screens) screen.tick(t);
  });
  return (
    <group>
      <primitive object={kit.root} dispose={null} />
      {kind === "lamp" ? (
        <pointLight
          position={[0.28, 0.52, 0.34]}
          intensity={quality === "high" ? 0.6 : 0.4}
          distance={2.2}
          decay={2}
          color="#ffe3b8"
        />
      ) : null}
    </group>
  );
}

export function Model({ kind }: { kind: Kind }) {
  return (
    <Suspense fallback={null}>
      <Kit kind={kind} />
    </Suspense>
  );
}

/** Élément de décor : non sélectionnable. */
export function Prop({
  name,
  ...props
}: {
  name: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  const { scene } = useGLTF(asset(`models/${name}.glb`), false, true);
  const lib = useMatLib();
  const root = useMemo(() => prepare(scene, lib).root, [scene, lib]);
  return (
    <group {...props}>
      <primitive object={root} dispose={null} />
    </group>
  );
}
