import type { Kind } from "./data";

const base = import.meta.env.BASE_URL;

export function asset(path: string) {
  return `${base}${path.replace(/^\//, "")}`;
}

export function modelUrl(kind: Kind) {
  return asset(`models/${kind}.glb`);
}

export const HDR_URL = asset("hdri/room.hdr");
export const CHARACTER_URL = asset("models/character.glb");

export const TEXTURE_URLS = [
  "wood_albedo.webp",
  "wood_normal.webp",
  "wood_rough.webp",
  "wood_dark_albedo.webp",
  "wood_dark_normal.webp",
  "wood_dark_rough.webp",
  "floor_albedo.webp",
  "floor_normal.webp",
  "floor_rough.webp",
  "wall_albedo.webp",
  "wall_normal.webp",
  "wall_rough.webp",
  "metal_albedo.webp",
  "metal_normal.webp",
  "metal_rough.webp",
  "esd_albedo.webp",
  "esd_normal.webp",
  "esd_rough.webp",
  "fabric_albedo.webp",
  "fabric_normal.webp",
  "fabric_rough.webp",
  "rubber_albedo.webp",
  "rubber_normal.webp",
  "rubber_rough.webp",
  "peg_albedo.webp",
  "peg_normal.webp",
  "sky.webp",
  "breadboard.webp",
].map((name) => asset(`textures/${name}`));
