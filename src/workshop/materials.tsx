import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { asset } from "./assets";

export const BENCH_Y = 0.78;
export const SHELF_Y = 1.2;

type Maps = {
  woodA: THREE.Texture;
  woodN: THREE.Texture;
  woodR: THREE.Texture;
  woodDarkA: THREE.Texture;
  woodDarkN: THREE.Texture;
  woodDarkR: THREE.Texture;
  floorA: THREE.Texture;
  floorN: THREE.Texture;
  floorR: THREE.Texture;
  wallA: THREE.Texture;
  wallN: THREE.Texture;
  wallR: THREE.Texture;
  metalA: THREE.Texture;
  metalN: THREE.Texture;
  metalR: THREE.Texture;
  esdA: THREE.Texture;
  esdN: THREE.Texture;
  esdR: THREE.Texture;
  fabricA: THREE.Texture;
  fabricN: THREE.Texture;
  fabricR: THREE.Texture;
  rubberA: THREE.Texture;
  rubberN: THREE.Texture;
  rubberR: THREE.Texture;
  pegA: THREE.Texture;
  pegN: THREE.Texture;
  sky: THREE.Texture;
  bread: THREE.Texture;
};

function colorize(tex: THREE.Texture, flipY: boolean, rx = 1, ry = 1) {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.flipY = flipY;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function linearize(tex: THREE.Texture, flipY: boolean, rx = 1, ry = 1) {
  tex.colorSpace = THREE.LinearSRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.flipY = flipY;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function pbr(
  albedo: THREE.Texture,
  normal: THREE.Texture,
  rough: THREE.Texture,
  params: THREE.MeshStandardMaterialParameters & {
    clearcoat?: number;
    clearcoatRoughness?: number;
    anisotropy?: number;
  },
) {
  const { clearcoat, clearcoatRoughness, anisotropy, ...rest } = params;
  const physical: THREE.MeshPhysicalMaterialParameters = {};
  if (clearcoat != null) physical.clearcoat = clearcoat;
  if (clearcoatRoughness != null) physical.clearcoatRoughness = clearcoatRoughness;
  if (anisotropy != null) physical.anisotropy = anisotropy;
  if (clearcoat != null || anisotropy != null) {
    return new THREE.MeshPhysicalMaterial({
      map: albedo,
      normalMap: normal,
      roughnessMap: rough,
      ...physical,
      ...rest,
    });
  }
  return new THREE.MeshStandardMaterial({
    map: albedo,
    normalMap: normal,
    roughnessMap: rough,
    ...rest,
  });
}

export type MatLib = {
  wood: THREE.Material;
  woodDark: THREE.Material;
  esd: THREE.Material;
  steel: THREE.Material;
  steelDark: THREE.Material;
  black: THREE.Material;
  white: THREE.Material;
  cream: THREE.Material;
  blue: THREE.Material;
  orange: THREE.Material;
  rubber: THREE.Material;
  brass: THREE.Material;
  red: THREE.Material;
  fabric: THREE.Material;
  plastic: THREE.Material;
  glass: THREE.Material;
  lamp: THREE.Material;
  rgb: THREE.Material;
  led: THREE.Material;
  ledRed: THREE.Material;
  yellow: THREE.Material;
  copper: THREE.Material;
  peg: THREE.Material;
  bread: THREE.Material;
  floor: THREE.Material;
  wall: THREE.Material;
  trim: THREE.Material;
  sky: THREE.Material;
  panel: THREE.Material;
  ceiling: THREE.Material;
};

function build(maps: Maps): MatLib {
  const glb = false;
  colorize(maps.woodA, glb);
  linearize(maps.woodN, glb);
  linearize(maps.woodR, glb);
  colorize(maps.woodDarkA, glb);
  linearize(maps.woodDarkN, glb);
  linearize(maps.woodDarkR, glb);
  colorize(maps.metalA, glb);
  linearize(maps.metalN, glb);
  linearize(maps.metalR, glb);
  colorize(maps.esdA, glb);
  linearize(maps.esdN, glb);
  linearize(maps.esdR, glb);
  colorize(maps.fabricA, glb, 3, 3);
  linearize(maps.fabricN, glb, 3, 3);
  linearize(maps.fabricR, glb, 3, 3);
  colorize(maps.rubberA, glb);
  linearize(maps.rubberN, glb);
  linearize(maps.rubberR, glb);
  colorize(maps.pegA, glb, 0.42, 0.42);
  linearize(maps.pegN, glb, 0.42, 0.42);
  colorize(maps.bread, glb);
  colorize(maps.floorA, true, 3.2, 2.5);
  linearize(maps.floorN, true, 3.2, 2.5);
  linearize(maps.floorR, true, 3.2, 2.5);
  colorize(maps.wallA, true, 2.1, 0.85);
  linearize(maps.wallN, true, 2.1, 0.85);
  linearize(maps.wallR, true, 2.1, 0.85);
  colorize(maps.sky, false);

  const wood = pbr(maps.woodA, maps.woodN, maps.woodR, {
    roughness: 0.58,
    metalness: 0.02,
    clearcoat: 0.22,
    clearcoatRoughness: 0.4,
    envMapIntensity: 0.55,
  });
  const woodDark = pbr(maps.woodDarkA, maps.woodDarkN, maps.woodDarkR, {
    roughness: 0.66,
    metalness: 0.03,
    clearcoat: 0.1,
    clearcoatRoughness: 0.48,
    envMapIntensity: 0.45,
  });
  const steel = pbr(maps.metalA, maps.metalN, maps.metalR, {
    color: "#f4f7f8",
    metalness: 0.92,
    roughness: 0.4,
    anisotropy: 0.7,
    envMapIntensity: 1.25,
  });
  const steelDark = new THREE.MeshPhysicalMaterial({
    color: "#3c444d",
    map: maps.metalA,
    normalMap: maps.metalN,
    roughnessMap: maps.metalR,
    metalness: 0.82,
    roughness: 0.46,
    envMapIntensity: 0.85,
  });
  steelDark.map!.colorSpace = THREE.SRGBColorSpace;

  const lib: MatLib = {
    wood,
    woodDark,
    esd: pbr(maps.esdA, maps.esdN, maps.esdR, {
      roughness: 0.9,
      metalness: 0.02,
      envMapIntensity: 0.2,
    }),
    steel,
    steelDark,
    black: new THREE.MeshStandardMaterial({
      color: "#16181b",
      roughness: 0.52,
      metalness: 0.22,
      envMapIntensity: 0.55,
    }),
    white: new THREE.MeshStandardMaterial({
      color: "#e7e2d8",
      roughness: 0.42,
      metalness: 0.04,
      envMapIntensity: 0.3,
    }),
    cream: new THREE.MeshStandardMaterial({ color: "#d9d0c0", roughness: 0.55, metalness: 0.03 }),
    blue: new THREE.MeshStandardMaterial({
      color: "#1d3f66",
      roughness: 0.38,
      metalness: 0.28,
      envMapIntensity: 0.6,
    }),
    orange: new THREE.MeshStandardMaterial({ color: "#d86a22", roughness: 0.48, metalness: 0.08 }),
    rubber: pbr(maps.rubberA, maps.rubberN, maps.rubberR, {
      roughness: 0.94,
      metalness: 0,
      envMapIntensity: 0.15,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: "#b8893e",
      roughness: 0.32,
      metalness: 0.88,
      envMapIntensity: 1,
    }),
    red: new THREE.MeshStandardMaterial({
      color: "#b4332c",
      roughness: 0.42,
      metalness: 0.12,
      envMapIntensity: 0.35,
    }),
    fabric: pbr(maps.fabricA, maps.fabricN, maps.fabricR, {
      roughness: 0.92,
      metalness: 0,
      envMapIntensity: 0.15,
    }),
    plastic: new THREE.MeshStandardMaterial({
      color: "#d5dbe2",
      roughness: 0.38,
      metalness: 0.04,
      envMapIntensity: 0.35,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: "#d5e6ee",
      roughness: 0.05,
      metalness: 0,
      transparent: true,
      opacity: 0.12,
      envMapIntensity: 1,
      thickness: 0.01,
    }),
    lamp: new THREE.MeshStandardMaterial({
      color: "#fff4dc",
      emissive: "#ffd7a0",
      emissiveIntensity: 4.6,
      roughness: 0.35,
      toneMapped: false,
    }),
    rgb: new THREE.MeshStandardMaterial({
      color: "#9af6ff",
      emissive: "#3ad4ff",
      emissiveIntensity: 5.2,
      roughness: 0.25,
      toneMapped: false,
    }),
    led: new THREE.MeshStandardMaterial({
      color: "#b8ffd2",
      emissive: "#39ff88",
      emissiveIntensity: 6,
      roughness: 0.3,
      toneMapped: false,
    }),
    ledRed: new THREE.MeshStandardMaterial({
      color: "#ffd0c8",
      emissive: "#ff3b2a",
      emissiveIntensity: 5,
      roughness: 0.3,
      toneMapped: false,
    }),
    yellow: new THREE.MeshStandardMaterial({ color: "#e0b02a", roughness: 0.48, metalness: 0.06 }),
    copper: new THREE.MeshStandardMaterial({
      color: "#b87333",
      roughness: 0.35,
      metalness: 0.85,
      envMapIntensity: 0.9,
    }),
    peg: new THREE.MeshStandardMaterial({
      map: maps.pegA,
      normalMap: maps.pegN,
      roughness: 0.72,
      metalness: 0.04,
      envMapIntensity: 0.25,
    }),
    bread: new THREE.MeshStandardMaterial({
      map: maps.bread,
      roughness: 0.55,
      metalness: 0.02,
    }),
    floor: pbr(maps.floorA, maps.floorN, maps.floorR, {
      color: "#fbf6ee",
      roughness: 0.7,
      metalness: 0.04,
      clearcoat: 0.14,
      clearcoatRoughness: 0.5,
      envMapIntensity: 0.32,
    }),
    wall: new THREE.MeshStandardMaterial({
      color: "#eceae4",
      normalMap: maps.wallN,
      roughness: 0.92,
      envMapIntensity: 0.6,
    }),
    trim: new THREE.MeshStandardMaterial({ color: "#efe8dc", roughness: 0.55, metalness: 0.02 }),
    sky: new THREE.MeshStandardMaterial({
      map: maps.sky,
      emissive: "#d5e6f2",
      emissiveMap: maps.sky,
      emissiveIntensity: 0.85,
      roughness: 1,
      metalness: 0,
    }),
    panel: new THREE.MeshStandardMaterial({
      color: "#fff8ee",
      emissive: "#fff1d4",
      emissiveIntensity: 1.7,
      roughness: 0.35,
    }),
    ceiling: new THREE.MeshStandardMaterial({
      color: "#f1f0ec",
      normalMap: maps.wallN,
      roughness: 0.92,
      envMapIntensity: 0.6,
    }),
  };
  tune(lib.wood, 0.7);
  tune(lib.woodDark, 0.65);
  tune(lib.floor, 0.45);
  tune(lib.wall, 0.16);
  tune(lib.ceiling, 0.1);
  tune(lib.steel, 1.15);
  tune(lib.steelDark, 0.9);
  tune(lib.esd, 0.55);
  tune(lib.fabric, 0.3);
  tune(lib.rubber, 0.7);
  return lib;
}

function tune(mat: THREE.Material, scale: number) {
  const std = mat as THREE.MeshStandardMaterial;
  if (std.normalScale) std.normalScale.set(scale, scale);
}

const MAP_URLS = {
  woodA: asset("textures/wood_albedo.webp"),
  woodN: asset("textures/wood_normal.webp"),
  woodR: asset("textures/wood_rough.webp"),
  woodDarkA: asset("textures/wood_dark_albedo.webp"),
  woodDarkN: asset("textures/wood_dark_normal.webp"),
  woodDarkR: asset("textures/wood_dark_rough.webp"),
  floorA: asset("textures/floor_albedo.webp"),
  floorN: asset("textures/floor_normal.webp"),
  floorR: asset("textures/floor_rough.webp"),
  wallA: asset("textures/wall_albedo.webp"),
  wallN: asset("textures/wall_normal.webp"),
  wallR: asset("textures/wall_rough.webp"),
  metalA: asset("textures/metal_albedo.webp"),
  metalN: asset("textures/metal_normal.webp"),
  metalR: asset("textures/metal_rough.webp"),
  esdA: asset("textures/esd_albedo.webp"),
  esdN: asset("textures/esd_normal.webp"),
  esdR: asset("textures/esd_rough.webp"),
  fabricA: asset("textures/fabric_albedo.webp"),
  fabricN: asset("textures/fabric_normal.webp"),
  fabricR: asset("textures/fabric_rough.webp"),
  rubberA: asset("textures/rubber_albedo.webp"),
  rubberN: asset("textures/rubber_normal.webp"),
  rubberR: asset("textures/rubber_rough.webp"),
  pegA: asset("textures/peg_albedo.webp"),
  pegN: asset("textures/peg_normal.webp"),
  sky: asset("textures/sky.webp"),
  bread: asset("textures/breadboard.webp"),
};

const Ctx = createContext<MatLib | null>(null);

// Le hook partage la bibliothèque créée par MaterialLibrary.
// eslint-disable-next-line react-refresh/only-export-components
export function useMatLib() {
  const lib = useContext(Ctx);
  if (!lib) throw new Error("Bibliothèque de matériaux indisponible");
  return lib;
}

export function MaterialLibrary({ children }: { children: ReactNode }) {
  const maps = useTexture(MAP_URLS) as Maps;
  const lib = useMemo(() => build(maps), [maps]);
  return <Ctx.Provider value={lib}>{children}</Ctx.Provider>;
}
