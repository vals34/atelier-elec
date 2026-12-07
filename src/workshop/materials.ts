import * as THREE from "three";

function std(color: string, roughness: number, metalness: number) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

export const M = {
  wood: std("#c4a36a", 0.62, 0.05),
  woodDark: std("#7d5a34", 0.7, 0.05),
  esd: std("#1b6a44", 0.9, 0.02),
  steel: std("#b7c0c8", 0.28, 0.86),
  steelDark: std("#3e4650", 0.42, 0.72),
  black: std("#171a1e", 0.55, 0.3),
  white: std("#e8e4da", 0.48, 0.06),
  cream: std("#d7d0c2", 0.55, 0.05),
  blue: std("#2a4d78", 0.4, 0.4),
  orange: std("#e07a2f", 0.48, 0.18),
  rubber: std("#242824", 0.92, 0.02),
  brass: std("#c6a15a", 0.32, 0.74),
  red: std("#c4473a", 0.48, 0.22),
  fabric: std("#3c4652", 0.86, 0.02),
  plastic: std("#d5dbe2", 0.4, 0.14),
  wall: std("#e6eaee", 0.9, 0.02),
  floor: std("#6a7278", 0.92, 0.04),
  glass: new THREE.MeshStandardMaterial({
    color: "#c5e6ff",
    roughness: 0.06,
    metalness: 0.05,
    transparent: true,
    opacity: 0.38,
  }),
  lamp: new THREE.MeshStandardMaterial({
    color: "#fff3d4",
    emissive: "#ffd48a",
    emissiveIntensity: 1.6,
    roughness: 0.28,
  }),
  rgb: new THREE.MeshStandardMaterial({
    color: "#8ef6ff",
    emissive: "#3ad8ff",
    emissiveIntensity: 2.4,
    roughness: 0.2,
  }),
  screen: new THREE.MeshStandardMaterial({
    color: "#07140f",
    emissive: "#0e3d30",
    emissiveIntensity: 0.45,
    roughness: 0.18,
  }),
};

export type MatKey = keyof typeof M;

export const BENCH_Y = 0.78;
export const SHELF_Y = 1.2;
