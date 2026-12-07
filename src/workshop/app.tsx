import { Canvas } from "@react-three/fiber";
import { Hud } from "./hud";
import { WorkshopScene } from "./scene";
import { useWorkshop } from "./store";

export function WorkshopApp() {
  return (
    <main className="relative h-dvh overflow-hidden bg-bg text-fg">
      <Canvas
        className="absolute inset-0 touch-none"
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [1.6, 1.7, 1.55], fov: 46, near: 0.08, far: 40 }}
        gl={{ antialias: true }}
        onPointerMissed={() => {
          if (useWorkshop.getState().mode === "arrange") useWorkshop.getState().select(null);
        }}
      >
        <WorkshopScene />
      </Canvas>
      <Hud />
    </main>
  );
}
