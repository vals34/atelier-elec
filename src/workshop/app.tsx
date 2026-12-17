import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import * as THREE from "three";
import { Hud } from "./hud";
import { HERO } from "./hero";
import { WorkshopScene } from "./scene";
import { useQuality } from "./quality";
import { useWorkshop } from "./store";

function Loader() {
  const active = useProgress((s) => s.active);
  const progress = useProgress((s) => s.progress);
  const [visible, setVisible] = useState(true);
  const saw = useRef(false);
  useEffect(() => {
    if (!visible) return;
    if (active) {
      saw.current = true;
      return;
    }
    const t = window.setTimeout(() => setVisible(false), saw.current ? 320 : 900);
    return () => window.clearTimeout(t);
  }, [active, visible]);
  if (!visible) return null;
  const pct = Math.max(6, Math.min(100, Math.round(progress || 6)));
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#14110e] text-fg">
      <div className="w-[min(24rem,calc(100%-2rem))]">
        <p className="font-mono text-[11px] tracking-[0.22em] text-accent">ATELIER ÉLEC</p>
        <h1 className="mt-2 text-2xl font-semibold">L’atelier s’allume</h1>
        <p className="mt-1 text-sm text-muted">Préparation du poste, des outils et de la lumière.</p>
        <div className="mt-5 h-1 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-accent transition-[width] duration-200" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 font-mono text-xs text-muted">{pct}%</p>
      </div>
    </div>
  );
}

export function WorkshopApp() {
  const quality = useQuality((s) => s.quality);
  return (
    <main className="relative h-dvh overflow-hidden bg-bg text-fg">
      <Canvas
        className="absolute inset-0 touch-none"
        shadows
        dpr={quality === "high" ? [1, 1.5] : [1, 1]}
        camera={{ position: HERO.position, fov: HERO.fov, near: 0.06, far: 40 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setClearColor("#221c17");
          gl.toneMapping = THREE.NoToneMapping;
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.shadowMap.type = THREE.PCFShadowMap;
        }}
        onPointerMissed={() => {
          const mode = useWorkshop.getState().mode;
          if (mode === "arrange" || mode === "cinema") useWorkshop.getState().select(null);
        }}
      >
        <WorkshopScene />
      </Canvas>
      <Loader />
      <Hud />
    </main>
  );
}
