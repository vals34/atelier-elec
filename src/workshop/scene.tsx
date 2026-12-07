import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls, TransformControls } from "@react-three/drei";
import * as THREE from "three";
import type { Item } from "./data";
import { Model } from "./models";
import { M } from "./materials";
import { penalty, slide } from "./physics";
import { useWorkshop } from "./store";

function Room() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow onClick={() => useWorkshop.getState().select(null)}>
        <planeGeometry args={[8.4, 6.4]} />
        <primitive object={M.floor} attach="material" dispose={null} />
      </mesh>
      <mesh position={[0, 1.4, -3.2]} receiveShadow>
        <boxGeometry args={[8.4, 2.8, 0.12]} />
        <primitive object={M.wall} attach="material" dispose={null} />
      </mesh>
      <mesh position={[-4.2, 1.4, 0]} receiveShadow>
        <boxGeometry args={[0.12, 2.8, 6.4]} />
        <primitive object={M.wall} attach="material" dispose={null} />
      </mesh>
      <mesh position={[4.2, 1.4, 0]} receiveShadow>
        <boxGeometry args={[0.12, 2.8, 6.4]} />
        <primitive object={M.wall} attach="material" dispose={null} />
      </mesh>
      <mesh position={[-4.12, 1.55, -0.2]}>
        <boxGeometry args={[0.04, 1.15, 1.7]} />
        <meshStandardMaterial color="#d5ecff" emissive="#f4fbff" emissiveIntensity={0.55} roughness={0.15} />
      </mesh>
      <gridHelper args={[8, 16, "#8ea097", "#3d4a44"]} position={[0, 0.004, 0]} />
    </group>
  );
}

function Reach() {
  const items = useWorkshop((s) => s.items);
  const mode = useWorkshop((s) => s.mode);
  const chair = items.find((i) => i.kind === "chair");
  if (!chair || mode !== "arrange") return null;
  const x = chair.position[0] - Math.sin(chair.rotationY) * 0.4;
  const z = chair.position[2] - Math.cos(chair.rotationY) * 0.4;
  return (
    <group position={[x, 0.012, z]}>
      <mesh rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.4, 0.44, 48]} />
        <meshBasicMaterial color="#1f8a56" transparent opacity={0.85} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.7, 0.735, 56]} />
        <meshBasicMaterial color="#d4a36a" transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

function Piece({ item }: { item: Item }) {
  const [obj, setObj] = useState<THREE.Group | null>(null);
  const selected = useWorkshop((s) => s.selectedId === item.id);
  const gizmo = useWorkshop((s) => s.gizmo);
  const arrange = useWorkshop((s) => s.mode === "arrange");
  const good = useRef({ x: item.position[0], y: item.position[1], z: item.position[2], ry: item.rotationY });
  const allow = useRef(0);
  return (
    <>
      <group
        ref={setObj}
        position={item.position}
        rotation={[0, item.rotationY, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (useWorkshop.getState().mode === "arrange") useWorkshop.getState().select(item.id);
        }}
      >
        <Model kind={item.kind} />
      </group>
      {arrange && selected && obj && (
        <TransformControls
          object={obj}
          mode={gizmo}
          space="world"
          size={0.65}
          translationSnap={0.05}
          rotationSnap={Math.PI / 12}
          showX={gizmo === "translate"}
          showZ={gizmo === "translate"}
          onMouseDown={() => {
            good.current = { x: obj.position.x, y: obj.position.y, z: obj.position.z, ry: obj.rotation.y };
            const others = useWorkshop.getState().items.filter((it) => it.id !== item.id);
            allow.current = penalty(
              { ...item, position: [obj.position.x, obj.position.y, obj.position.z], rotationY: obj.rotation.y },
              others,
            );
          }}
          onObjectChange={() => {
            const y = Math.max(0, obj.position.y);
            obj.position.y = y;
            const trial: Item = {
              ...item,
              position: [obj.position.x, y, obj.position.z],
              rotationY: obj.rotation.y,
            };
            const others = useWorkshop.getState().items.filter((it) => it.id !== item.id);
            if (penalty(trial, others) > allow.current) {
              obj.position.set(good.current.x, good.current.y, good.current.z);
              obj.rotation.y = good.current.ry;
            } else {
              good.current = { x: obj.position.x, y, z: obj.position.z, ry: obj.rotation.y };
            }
          }}
          onMouseUp={() => {
            const p = good.current;
            obj.position.set(p.x, p.y, p.z);
            obj.rotation.y = p.ry;
            useWorkshop.getState().commit(item.id, [round(p.x), round(p.y), round(p.z)], p.ry);
          }}
        />
      )}
    </>
  );
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}

function Pieces() {
  const items = useWorkshop((s) => s.items);
  return (
    <>
      {items.map((item) => (
        <Piece key={item.id} item={item} />
      ))}
    </>
  );
}

const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const move = new THREE.Vector3();
const lookAt = new THREE.Vector3();
const up = new THREE.Vector3(0, 1, 0);
const held = new Set<string>();
const injected = new Set<string>();

const FOLLOW = 1.55;
const EYE = 1.72;

const pilot = {
  x: -0.15,
  z: 0.75,
  yaw: 0.2,
  pitch: 0.16,
  phase: 0,
  moving: false,
  show: false,
};

const avatarMat = {
  skin: new THREE.MeshStandardMaterial({ color: "#e4b48c", roughness: 0.62 }),
  cloth: new THREE.MeshStandardMaterial({ color: "#1f6b45", roughness: 0.72 }),
  denim: new THREE.MeshStandardMaterial({ color: "#2a3544", roughness: 0.84 }),
  shoe: new THREE.MeshStandardMaterial({ color: "#16181c", roughness: 0.5 }),
  hair: new THREE.MeshStandardMaterial({ color: "#1a120e", roughness: 0.7 }),
};

function pressed(code: string) {
  return held.has(code) || injected.has(code);
}

function aimFromYaw(yaw: number, target: THREE.Vector3) {
  target.set(-Math.sin(yaw), 0, -Math.cos(yaw));
}

function placeCamera(camera: THREE.Camera) {
  aimFromYaw(pilot.yaw, forward);
  camera.position.set(
    pilot.x - forward.x * FOLLOW,
    EYE + pilot.pitch * 0.35,
    pilot.z - forward.z * FOLLOW,
  );
  lookAt.set(pilot.x + forward.x * 0.4, 1.2 - pilot.pitch * 1.15, pilot.z + forward.z * 0.4);
  camera.lookAt(lookAt);
  camera.position.x = THREE.MathUtils.clamp(camera.position.x, -3.9, 3.9);
  camera.position.z = THREE.MathUtils.clamp(camera.position.z, -2.9, 2.95);
}

function Pilot() {
  const root = useRef<THREE.Group>(null);
  const hipL = useRef<THREE.Group>(null);
  const hipR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = root.current;
    if (!g) return;
    g.visible = pilot.show;
    g.position.set(pilot.x, 0, pilot.z);
    g.rotation.y = pilot.yaw;
    const swing = pilot.moving ? Math.sin(pilot.phase) * 0.55 : 0;
    if (hipL.current) hipL.current.rotation.x = swing;
    if (hipR.current) hipR.current.rotation.x = -swing;
    if (armL.current) armL.current.rotation.x = -swing * 0.75;
    if (armR.current) armR.current.rotation.x = swing * 0.75;
  });
  return (
    <group ref={root} visible={false}>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.015, 0]}>
        <circleGeometry args={[0.28, 20]} />
        <meshBasicMaterial color="#1b1714" transparent opacity={0.22} />
      </mesh>
      <group ref={hipL} position={[-0.09, 0.86, 0]}>
        <mesh position={[0, -0.36, 0]} castShadow material={avatarMat.denim}>
          <capsuleGeometry args={[0.055, 0.38, 4, 8]} />
        </mesh>
        <mesh position={[0, -0.68, 0.03]} castShadow material={avatarMat.shoe}>
          <boxGeometry args={[0.1, 0.06, 0.18]} />
        </mesh>
      </group>
      <group ref={hipR} position={[0.09, 0.86, 0]}>
        <mesh position={[0, -0.36, 0]} castShadow material={avatarMat.denim}>
          <capsuleGeometry args={[0.055, 0.38, 4, 8]} />
        </mesh>
        <mesh position={[0, -0.68, 0.03]} castShadow material={avatarMat.shoe}>
          <boxGeometry args={[0.1, 0.06, 0.18]} />
        </mesh>
      </group>
      <mesh position={[0, 1.12, 0]} castShadow material={avatarMat.cloth}>
        <boxGeometry args={[0.38, 0.42, 0.2]} />
      </mesh>
      <mesh position={[0, 1.28, 0.02]} material={avatarMat.cloth}>
        <boxGeometry args={[0.16, 0.08, 0.12]} />
      </mesh>
      <group ref={armL} position={[-0.24, 1.28, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow material={avatarMat.cloth}>
          <capsuleGeometry args={[0.045, 0.28, 3, 8]} />
        </mesh>
        <mesh position={[0, -0.42, 0]} material={avatarMat.skin}>
          <sphereGeometry args={[0.045, 10, 8]} />
        </mesh>
      </group>
      <group ref={armR} position={[0.24, 1.28, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow material={avatarMat.cloth}>
          <capsuleGeometry args={[0.045, 0.28, 3, 8]} />
        </mesh>
        <mesh position={[0, -0.42, 0]} material={avatarMat.skin}>
          <sphereGeometry args={[0.045, 10, 8]} />
        </mesh>
      </group>
      <mesh position={[0, 1.52, 0]} castShadow material={avatarMat.skin}>
        <sphereGeometry args={[0.12, 16, 12]} />
      </mesh>
      <mesh position={[0, 1.58, -0.01]} material={avatarMat.hair}>
        <sphereGeometry args={[0.125, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
      </mesh>
    </group>
  );
}

export function Walker() {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const speed = useRef(0);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      held.add(e.code);
    };
    const upKey = (e: KeyboardEvent) => held.delete(e.code);
    const blur = () => held.clear();
    const el = gl.domElement;
    const onMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== el) return;
      if (useWorkshop.getState().mode !== "visit") return;
      pilot.yaw -= e.movementX * 0.0022;
      pilot.pitch = THREE.MathUtils.clamp(pilot.pitch - e.movementY * 0.0018, -0.35, 0.5);
    };
    const onClick = () => {
      if (useWorkshop.getState().mode === "visit" && document.pointerLockElement !== el) {
        void el.requestPointerLock();
      }
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", upKey);
    window.addEventListener("blur", blur);
    window.addEventListener("mousemove", onMove);
    el.addEventListener("click", onClick);
    const probe = {
      getYaw: () => camera.rotation.y,
      getSpeed: () => speed.current,
      getPos: () => ({ x: camera.position.x, y: camera.position.y, z: camera.position.z }),
      setKeys: (codes: string[]) => {
        injected.clear();
        for (const c of codes) injected.add(c);
      },
      face: () => {
        pilot.x = 0;
        pilot.z = 0.55;
        pilot.yaw = 0;
        pilot.pitch = 0;
        placeCamera(camera);
        camera.updateMatrixWorld();
      },
    };
    window.__controlsTest = probe;
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", upKey);
      window.removeEventListener("blur", blur);
      window.removeEventListener("mousemove", onMove);
      el.removeEventListener("click", onClick);
      if (window.__controlsTest === probe) delete window.__controlsTest;
    };
  }, [camera, gl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    if (useWorkshop.getState().mode !== "visit") {
      speed.current = 0;
      pilot.moving = false;
      pilot.show = false;
      return;
    }
    pilot.show = true;
    aimFromYaw(pilot.yaw, forward);
    right.crossVectors(forward, up).normalize();
    let sx = 0;
    let sz = 0;
    if (pressed("KeyW") || pressed("ArrowUp")) sz += 1;
    if (pressed("KeyS") || pressed("ArrowDown")) sz -= 1;
    if (pressed("KeyD") || pressed("ArrowRight")) sx += 1;
    if (pressed("KeyA") || pressed("ArrowLeft")) sx -= 1;
    const joy = useWorkshop.getState().joy;
    sx += joy.x;
    sz += joy.y;
    move.set(0, 0, 0);
    move.addScaledVector(forward, sz);
    move.addScaledVector(right, sx);
    const len = move.length();
    if (len > 1) move.multiplyScalar(1 / len);
    move.multiplyScalar(2.4 * dt);
    const items = useWorkshop.getState().items;
    const fromX = pilot.x;
    const fromZ = pilot.z;
    const steps = 4;
    for (let i = 0; i < steps; i++) {
      const next = slide(pilot.x, pilot.z, pilot.x + move.x / steps, pilot.z + move.z / steps, items);
      pilot.x = next.x;
      pilot.z = next.z;
    }
    const moved = Math.hypot(pilot.x - fromX, pilot.z - fromZ);
    speed.current = dt > 0 ? moved / dt : 0;
    pilot.moving = speed.current > 0.15;
    if (pilot.moving) pilot.phase += speed.current * dt * 7;
    placeCamera(camera);
  });

  return <Pilot />;
}

function OverviewRig() {
  const camera = useThree((s) => s.camera);
  const mode = useWorkshop((s) => s.mode);
  const prev = useRef(mode);
  useEffect(() => {
    if (prev.current === mode) return;
    if (mode === "arrange") {
      document.exitPointerLock?.();
      camera.position.set(1.6, 1.7, 1.55);
      camera.lookAt(-0.6, 0.75, -1.2);
    } else {
      pilot.x = -0.15;
      pilot.z = 0.75;
      pilot.yaw = 0.2;
      pilot.pitch = 0.16;
    }
    prev.current = mode;
  }, [mode, camera]);
  return mode === "arrange" ? (
    <OrbitControls makeDefault target={[-0.6, 0.75, -1.2]} maxPolarAngle={Math.PI / 2.05} minDistance={0.8} maxDistance={11} />
  ) : null;
}

export function WorkshopScene() {
  return (
    <>
      <color attach="background" args={["#b7c3ce"]} />
      <hemisphereLight args={["#f7fbff", "#6d6258", 0.95]} />
      <ambientLight intensity={0.28} />
      <directionalLight
        position={[4.5, 7.5, 3.5]}
        intensity={2.1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={22}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <Room />
      <Reach />
      <Pieces />
      <ContactShadows opacity={0.38} scale={14} blur={2.2} far={3.5} resolution={512} color="#1b1714" />
      <OverviewRig />
      <Walker />
    </>
  );
}

declare global {
  interface Window {
    __controlsTest?: {
      getYaw: () => number;
      getSpeed: () => number;
      getPos: () => { x: number; y: number; z: number };
      setKeys: (codes: string[]) => void;
      face: () => void;
    };
  }
}
