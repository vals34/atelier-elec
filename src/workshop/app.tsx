import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import * as THREE from "three";
import { Hud } from "./hud";
import { WorkshopScene } from "./scene";
import { useQuality } from "./quality";
import { useWorkshop } from "./store";

function Loader() {
  const { active, progress } = useProgress();
  const [visible, setVisible] = useState(true);
  const sawWork = useRef(false);
  useEffect(() => {
    if (active || progress > 0) sawWork.current = true;
    if (sawWork.current && !active && progress >= 100) {
      const t = window.setTimeout(() => setVisible(false), 220);
      return () => window.clearTimeout(t);
    }
    if (active) setVisible(true);
  }, [active, progress]);
  if (!visible) return null;
  const pct = Math.max(4, Math.min(100, Math.round(progress)));
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex justify-center px-3">
      <div className="w-full max-w-sm rounded-xl border border-line bg-bg/92 p-3 shadow-lg backdrop-blur-sm">
        <p className="font-mono text-xs tracking-wide text-accent-2">ATELIER ÉLEC</p>
        <p className="mt-1 text-sm">Chargement de l’atelier… {pct}%</p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-150"
            style={{ width: `${pct}%` }}
          />
        </div>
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
        dpr={quality === "high" ? [1, 1.75] : [1, 1.15]}
        camera={{ position: [1.6, 1.7, 1.55], fov: 46, near: 0.08, far: 48 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setClearColor("#c9c3b6");
          gl.toneMapping = THREE.AgXToneMapping;
          gl.toneMappingExposure = 1.12;
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
        onPointerMissed={() => {
          if (useWorkshop.getState().mode === "arrange") useWorkshop.getState().select(null);
        }}
      >
        <WorkshopScene />
      </Canvas>
      <Loader />
      <Hud />
    </main>
  );
}
