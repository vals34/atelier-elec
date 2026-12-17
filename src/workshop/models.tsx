import { Suspense, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { Kind } from "./data";
import { modelUrl } from "./assets";
import { useMatLib, type MatLib } from "./materials";
import { useQuality } from "./quality";

const screenCache = new Map<string, THREE.MeshStandardMaterial>();

function canvasTex(
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  w: number,
  h: number,
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function screenTexture(kind: Kind, slot: string) {
  if (kind === "scope") {
    return canvasTex(
      (g, w, h) => {
        g.fillStyle = "#07140f";
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "#1c4638";
        g.lineWidth = 1;
        for (let x = 0; x <= w; x += 32) {
          g.beginPath();
          g.moveTo(x, 0);
          g.lineTo(x, h);
          g.stroke();
        }
        for (let y = 0; y <= h; y += 32) {
          g.beginPath();
          g.moveTo(0, y);
          g.lineTo(w, y);
          g.stroke();
        }
        g.strokeStyle = "#5dffb0";
        g.lineWidth = 3;
        g.beginPath();
        for (let x = 0; x < w; x++) {
          const y = h * 0.55 + Math.sin(x * 0.045) * 22 + (x > 120 && x < 160 ? -40 : 0);
          if (x === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
        g.fillStyle = "#8fd0b0";
        g.font = "16px monospace";
        g.fillText("CH1  2.00 V", 12, 22);
      },
      320,
      180,
    );
  }
  if (kind === "monitor") {
    return canvasTex(
      (g, w, h) => {
        g.fillStyle = "#121820";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#1c3344";
        g.fillRect(16, 16, w * 0.58, h - 32);
        g.fillStyle = "#16382c";
        g.fillRect(w * 0.64, 16, w * 0.3, 64);
        g.fillStyle = "#8fd0b0";
        g.font = "18px monospace";
        g.fillText("U1  AMS1117", 28, 48);
        g.fillText("C3  100 nF", 28, 78);
        g.fillText("R4  10 kΩ", 28, 108);
        g.strokeStyle = "#c4a36a";
        g.lineWidth = 2;
        g.strokeRect(36, 130, 110, 70);
        g.beginPath();
        g.moveTo(146, 165);
        g.lineTo(200, 130);
        g.lineTo(200, 200);
        g.stroke();
      },
      512,
      288,
    );
  }
  const readout =
    kind === "psu"
      ? slot === "screenB"
        ? "0.50 A"
        : "12.00 V"
      : kind === "solder"
        ? "350"
        : kind === "hotair"
          ? "320"
          : kind === "meter"
            ? "12.48"
            : "0.00";
  const color = kind === "psu" && slot === "screenB" ? "#ffb15a" : "#7CFFB2";
  return canvasTex(
    (g, w, h) => {
      g.fillStyle = "#06110d";
      g.fillRect(0, 0, w, h);
      g.fillStyle = color;
      g.font = `bold ${Math.floor(h * 0.62)}px monospace`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(readout, w / 2, h / 2 + 2);
    },
    256,
    128,
  );
}

function screenMaterial(kind: Kind, slot: string) {
  const key = `${kind}:${slot}`;
  let mat = screenCache.get(key);
  if (!mat) {
    const map = screenTexture(kind, slot);
    mat = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      map,
      emissive: "#d9fff0",
      emissiveMap: map,
      emissiveIntensity: 1.65,
      roughness: 0.22,
      metalness: 0,
      toneMapped: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    mat.name = slot;
    screenCache.set(key, mat);
  }
  return mat;
}

function pickMaterial(name: string, kind: Kind, lib: MatLib) {
  if (name === "screen" || name === "screenB") return screenMaterial(kind, name);
  if (kind === "pegTools" && name === "plastic") return lib.peg;
  if (kind === "breadboard" && name === "white") return lib.bread;
  if (name in lib) return lib[name as keyof MatLib];
  return lib.black;
}

function Kit({ kind }: { kind: Kind }) {
  const { scene } = useGLTF(modelUrl(kind), false, false);
  const lib = useMatLib();
  const quality = useQuality((s) => s.quality);
  const object = useMemo(() => {
    const root = scene.clone(true);
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const apply = (mat: THREE.Material) => pickMaterial(mat.name, kind, lib);
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map(apply)
        : apply(mesh.material);
    });
    return root;
  }, [scene, lib, kind]);
  return (
    <group>
      <primitive object={object} dispose={null} />
      {kind === "lamp" ? (
        <pointLight
          position={[0.2, 0.36, 0.16]}
          intensity={quality === "high" ? 4.5 : 2.4}
          distance={2.6}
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
