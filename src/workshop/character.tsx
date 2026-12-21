import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { CHARACTER_URL } from "./assets";

type PilotView = {
  x: number;
  z: number;
  yaw: number;
  speed: number;
  show: boolean;
};

export function CharacterAvatar({ pilot }: { pilot: PilotView }) {
  const group = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(CHARACTER_URL);
  const cloned = useMemo(() => cloneSkinned(scene), [scene]);
  const { actions } = useAnimations(animations, group);
  const blend = useRef(0);

  useEffect(() => {
    cloned.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
    });
  }, [cloned]);

  useEffect(() => {
    const idle = actions.Idle;
    const walk = actions.Walk;
    idle?.reset().fadeIn(0.2).play();
    walk?.reset().play();
    if (walk) walk.setEffectiveWeight(0);
    return () => {
      idle?.fadeOut(0.1);
      walk?.fadeOut(0.1);
    };
  }, [actions]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    g.visible = pilot.show;
    g.position.set(pilot.x, 0, pilot.z);
    g.rotation.y = pilot.yaw;
    const target = THREE.MathUtils.clamp(pilot.speed / 1.6, 0, 1);
    blend.current = THREE.MathUtils.damp(blend.current, target, 8, delta);
    const walk = actions.Walk;
    const idle = actions.Idle;
    const run = actions.Run;
    if (walk) {
      walk.enabled = true;
      walk.setEffectiveWeight(blend.current);
      walk.setEffectiveTimeScale(0.85 + blend.current * 0.4);
    }
    if (idle) {
      idle.enabled = true;
      idle.setEffectiveWeight(1 - blend.current);
    }
    if (run) run.setEffectiveWeight(0);
  });

  return (
    <group ref={group} visible={false}>
      <primitive object={cloned} />
    </group>
  );
}

useGLTF.preload(CHARACTER_URL);
