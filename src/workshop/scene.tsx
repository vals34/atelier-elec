import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Html,
  OrbitControls,
  TransformControls,
  useGLTF,
} from "@react-three/drei";
import {
  Bloom,
  EffectComposer,
  N8AO,
  SMAA,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { CATALOG, entry, type Item } from "./data";
import { HDR_URL, modelUrl } from "./assets";
import { Model, Prop } from "./models";
import { BENCH_Y, MaterialLibrary, useMatLib } from "./materials";
import { useQuality } from "./quality";
import { penalty, slide } from "./physics";
import { HERO } from "./hero";
import { useWorkshop } from "./store";
import { CharacterAvatar } from "./character";
import { RapierWorld } from "./rapierWorld";
import {
  CapsuleCollider,
  RigidBody,
  useRapier,
  type RapierCollider,
  type RapierRigidBody,
} from "@react-three/rapier";

const BG = "#d9dcdd";

function ColorGrade() {
  const gl = useThree((s) => s.gl);
  const quality = useQuality((s) => s.quality);
  useEffect(() => {
    // Le compositeur applique le rendu neutre. Le renderer reste linéaire pour ne pas l’appliquer deux fois.
    gl.toneMapping = THREE.NoToneMapping;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.shadowMap.type = THREE.PCFShadowMap;
    const cap = quality === "high" ? 1.5 : 1;
    gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
  }, [gl, quality]);
  return null;
}

function BenchKey() {
  const light = useRef<THREE.SpotLight>(null);
  const target = useRef<THREE.Object3D>(null);
  useLayoutEffect(() => {
    if (light.current && target.current) light.current.target = target.current;
  }, []);
  return (
    <>
      <object3D ref={target} position={[-0.7, 0.7, -2.5]} />
      <spotLight
        ref={light}
        position={[-0.5, 2.7, -1.5]}
        angle={0.78}
        penumbra={0.86}
        intensity={16}
        distance={6.2}
        decay={2}
        color="#fff0dc"
      />
    </>
  );
}

function Lighting() {
  const high = useQuality((s) => s.quality) === "high";
  return (
    <>
      <hemisphereLight args={["#f4f7fa", "#a08f7a", high ? 0.75 : 1.05]} />
      {/* Plafonniers : ombres douces vers le mur nord. */}
      <directionalLight
        position={[0, 6, 2.1]}
        intensity={1.35}
        color="#fff6ea"
        castShadow
        shadow-mapSize={high ? [2048, 2048] : [1024, 1024]}
        shadow-camera-near={2}
        shadow-camera-far={11}
        shadow-camera-left={-4.4}
        shadow-camera-right={4.4}
        shadow-camera-top={3.6}
        shadow-camera-bottom={-3.6}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
        shadow-radius={5}
      />
      {/* Soleil par la fenêtre ouest. */}
      {high ? (
        <directionalLight
          position={[-7, 4.9, -1.6]}
          intensity={3.4}
          color="#ffe9c9"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={0.5}
          shadow-camera-far={15}
          shadow-camera-left={-4.6}
          shadow-camera-right={4.6}
          shadow-camera-top={4.2}
          shadow-camera-bottom={-4.2}
          shadow-bias={-0.0004}
          shadow-normalBias={0.03}
          shadow-radius={2}
        />
      ) : null}
      <directionalLight position={[3.6, 2.4, 3.4]} intensity={0.5} color="#e8eef4" />
      <BenchKey />
    </>
  );
}

function Finish() {
  const quality = useQuality((s) => s.quality);
  if (quality !== "high") {
    return (
      <EffectComposer multisampling={0}>
        <Vignette eskil={false} offset={0.3} darkness={0.28} />
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
        <SMAA />
      </EffectComposer>
    );
  }
  return (
    <EffectComposer multisampling={0} enableNormalPass>
      <N8AO
        halfRes
        quality="performance"
        aoRadius={0.38}
        intensity={1.55}
        distanceFalloff={1}
        color="#1a120c"
      />
      <Bloom luminanceThreshold={1.05} luminanceSmoothing={0.28} mipmapBlur intensity={0.38} />
      <Vignette eskil={false} offset={0.24} darkness={0.32} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <SMAA />
    </EffectComposer>
  );
}

// [centre y, centre z, hauteur, profondeur]
const WEST_WALL: [number, number, number, number][] = [
  [0.455, -0.15, 0.91, 1.7],
  [2.445, -0.15, 0.71, 1.7],
  [1.4, -2.1, 2.8, 2.2],
  [1.4, 1.95, 2.8, 2.5],
];

function Room() {
  const lib = useMatLib();
  const mode = useWorkshop((s) => s.mode);
  const mat = (m: THREE.Material) => <primitive object={m} attach="material" dispose={null} />;
  const clear = () => useWorkshop.getState().select(null);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow onClick={clear}>
        <planeGeometry args={[8.4, 6.4]} />
        {mat(lib.floor)}
      </mesh>
      <mesh position={[0, 1.4, -3.2]} receiveShadow onClick={clear}>
        <boxGeometry args={[8.4, 2.8, 0.12]} />
        {mat(lib.wall)}
      </mesh>
      <mesh position={[4.2, 1.4, 0]} receiveShadow onClick={clear}>
        <boxGeometry args={[0.12, 2.8, 6.4]} />
        {mat(lib.wall)}
      </mesh>
      {/* Mur ouest percé pour la fenêtre (centre z = -0,15, y = 1,5). */}
      {WEST_WALL.map(([y, z, h, d]) => (
        <mesh key={`${y}:${z}`} position={[-4.2, y, z]} castShadow receiveShadow onClick={clear}>
          <boxGeometry args={[0.12, h, d]} />
          {mat(lib.wall)}
        </mesh>
      ))}
      <Suspense fallback={null}>
        <Prop name="decor" />
        <Prop name="railLight" position={[-0.45, 2.24, -2.3]} />
        <Prop name="plant" position={[-3.68, 0.33, -2.68]} rotation={[0, 0.6, 0]} scale={1.35} />
        <Prop name="plantSmall" position={[3.86, BENCH_Y, -1.38]} scale={1.1} />
      </Suspense>
      {mode === "visit" ? <SouthWall /> : null}
      <Ceiling />
    </group>
  );
}

function SouthWall() {
  const lib = useMatLib();
  return (
    <group>
      <mesh position={[0, 1.4, 3.2]} receiveShadow>
        <boxGeometry args={[8.4, 2.8, 0.12]} />
        <primitive object={lib.wall} attach="material" dispose={null} />
      </mesh>
      <mesh position={[0, 0.045, 3.13]}>
        <boxGeometry args={[8.15, 0.09, 0.018]} />
        <primitive object={lib.trim} attach="material" dispose={null} />
      </mesh>
    </group>
  );
}

function Ceiling() {
  const lib = useMatLib();
  const ref = useRef<THREE.Group>(null);
  const mode = useWorkshop((s) => s.mode);
  useFrame(({ camera }) => {
    if (ref.current) ref.current.visible = mode === "visit" || camera.position.y < 2.25;
  });
  const mat = (m: THREE.Material) => <primitive object={m} attach="material" dispose={null} />;
  return (
    <group ref={ref}>
      <mesh position={[0, 2.78, 0]} receiveShadow>
        <boxGeometry args={[8.4, 0.06, 6.4]} />
        {mat(lib.ceiling)}
      </mesh>
      <mesh position={[-1.15, 2.72, -0.35]}>
        <boxGeometry args={[1.15, 0.025, 0.28]} />
        {mat(lib.panel)}
      </mesh>
      <mesh position={[1.45, 2.72, 0.65]}>
        <boxGeometry args={[1.15, 0.025, 0.28]} />
        {mat(lib.panel)}
      </mesh>
      <mesh position={[0.2, 2.74, 1.8]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.02, 16]} />
        {mat(lib.white)}
      </mesh>
    </group>
  );
}

function Reach() {
  const items = useWorkshop((s) => s.items);
  const mode = useWorkshop((s) => s.mode);
  const chair = items.find((i) => i.kind === "chair");
  const held = useWorkshop((s) => s.selectedId);
  if (!chair || mode !== "arrange" || !held) return null;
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

function Highlight({ object, active }: { object: THREE.Object3D | null; active: boolean }) {
  useEffect(() => {
    if (!object || !active) return;
    const touched: { mesh: THREE.Mesh; prev: THREE.Material | THREE.Material[] }[] = [];
    object.traverse((node) => {
      const mesh = node as THREE.Mesh;
      if (!mesh.isMesh || mesh.userData.marker) return;
      touched.push({ mesh, prev: mesh.material });
      const lift = (mat: THREE.Material) => {
        if (mat.name === "screen" || mat.name === "screenB") return mat;
        const next = mat.clone();
        const std = next as THREE.MeshStandardMaterial;
        if (std.isMeshStandardMaterial) {
          std.emissive = std.emissive.clone();
          std.emissive.lerp(new THREE.Color("#e6c48a"), 0.28);
          std.emissiveIntensity = Math.min(2.4, std.emissiveIntensity + 0.2);
        }
        return next;
      };
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(lift) : lift(mesh.material);
    });
    return () => {
      for (const { mesh, prev } of touched) {
        const current = mesh.material;
        mesh.material = prev;
        const drop = (mat: THREE.Material) => {
          const shared = mat === prev || (Array.isArray(prev) && prev.includes(mat));
          if (!shared) mat.dispose();
        };
        if (Array.isArray(current)) current.forEach(drop);
        else drop(current);
      }
    };
  }, [object, active]);
  return null;
}

function Piece({ item }: { item: Item }) {
  const [obj, setObj] = useState<THREE.Group | null>(null);
  const lift = useRef(0);
  const selected = useWorkshop((s) => s.selectedId === item.id);
  const hovered = useWorkshop((s) => s.hoveredId === item.id);
  const gizmo = useWorkshop((s) => s.gizmo);
  const mode = useWorkshop((s) => s.mode);
  const arrange = mode === "arrange";
  const info = entry(item.kind);
  const good = useRef({
    x: item.position[0],
    y: item.position[1],
    z: item.position[2],
    ry: item.rotationY,
  });
  const allow = useRef(0);
  useFrame((_, delta) => {
    if (!obj || selected) return;
    const target = hovered && mode !== "visit" ? 0.016 : 0;
    lift.current = THREE.MathUtils.damp(lift.current, target, 12, delta);
    obj.position.y = item.position[1] + lift.current;
  });
  return (
    <>
      <group
        ref={(node) => {
          if (node) node.userData.itemId = item.id;
          setObj(node);
        }}
        position={item.position}
        rotation={[0, item.rotationY, 0]}
        onClick={(e) => {
          e.stopPropagation();
          const current = useWorkshop.getState().mode;
          if (current === "arrange" || current === "cinema") useWorkshop.getState().select(item.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (useWorkshop.getState().mode === "visit") return;
          useWorkshop.getState().setHovered(item.id);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          const still = e.intersections.some((hit) => {
            let node: THREE.Object3D | null = hit.object;
            while (node) {
              if (node === e.eventObject) return true;
              node = node.parent;
            }
            return false;
          });
          if (!still && useWorkshop.getState().hoveredId === item.id) {
            useWorkshop.getState().setHovered(null);
          }
        }}
      >
        <Model kind={item.kind} />
        <Highlight object={obj} active={hovered || selected} />
        {(hovered || selected) && (
          <mesh userData={{ marker: true }} rotation-x={-Math.PI / 2} position={[0, 0.012, 0]}>
            <ringGeometry args={[0.16, 0.2, 40]} />
            <meshBasicMaterial
              color={selected ? "#e7c27a" : "#f4efe6"}
              transparent
              opacity={0.9}
              depthWrite={false}
            />
          </mesh>
        )}
        {hovered && !selected && mode !== "visit" && (
          <Html
            position={[0, 0.46, 0]}
            center
            distanceFactor={7}
            zIndexRange={[20, 0]}
            style={{ pointerEvents: "none" }}
          >
            <div className="whitespace-nowrap rounded-md border border-line bg-bg/92 px-2 py-1 text-xs text-fg shadow-lg">
              {info.label}
            </div>
          </Html>
        )}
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
            good.current = {
              x: obj.position.x,
              y: obj.position.y,
              z: obj.position.z,
              ry: obj.rotation.y,
            };
            const others = useWorkshop.getState().items.filter((it) => it.id !== item.id);
            allow.current = penalty(
              {
                ...item,
                position: [obj.position.x, obj.position.y, obj.position.z],
                rotationY: obj.rotation.y,
              },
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

const FOLLOW = 2.15;
const EYE = 1.6;
const VISIT_FOV = 62;
const START = { x: 0.35, z: 0.55, yaw: 0.3, pitch: -0.14 };

const pilot = {
  ...START,
  phase: 0,
  moving: false,
  show: false,
  // Vue extérieure avec le personnage, touche V.
  third: false,
};

function pressed(code: string) {
  return held.has(code) || injected.has(code);
}

function aimFromYaw(yaw: number, target: THREE.Vector3) {
  target.set(-Math.sin(yaw), 0, -Math.cos(yaw));
}

function setFov(camera: THREE.Camera, fov: number) {
  const persp = camera as THREE.PerspectiveCamera;
  if (!persp.isPerspectiveCamera || persp.fov === fov) return;
  persp.fov = fov;
  persp.updateProjectionMatrix();
}

function placeCamera(camera: THREE.Camera) {
  aimFromYaw(pilot.yaw, forward);
  const back = pilot.third ? FOLLOW : 0;
  camera.position.set(pilot.x - forward.x * back, EYE, pilot.z - forward.z * back);
  camera.position.x = THREE.MathUtils.clamp(camera.position.x, -3.9, 3.9);
  camera.position.z = THREE.MathUtils.clamp(camera.position.z, -2.9, 2.95);
  lookAt.copy(camera.position).addScaledVector(forward, Math.cos(pilot.pitch));
  lookAt.y += Math.sin(pilot.pitch);
  camera.lookAt(lookAt);
  setFov(camera, VISIT_FOV);
}

function look(dx: number, dy: number) {
  pilot.yaw -= dx;
  pilot.pitch = THREE.MathUtils.clamp(pilot.pitch - dy, -1.2, 1.1);
}

function Pilot() {
  const [shown, setShown] = useState(false);
  const view = useRef({ x: pilot.x, z: pilot.z, yaw: pilot.yaw, speed: 0, show: false });
  useFrame(() => {
    view.current.x = pilot.x;
    view.current.z = pilot.z;
    view.current.yaw = pilot.yaw;
    view.current.speed = pilot.moving ? 1.8 : 0;
    view.current.show = pilot.show && pilot.third;
    if (view.current.show && !shown) setShown(true);
  });
  return shown ? (
    <Suspense fallback={null}>
      <CharacterAvatar pilot={view.current} />
    </Suspense>
  ) : null;
}

export function Walker() {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const speed = useRef(0);
  const body = useRef<RapierRigidBody>(null);
  const collider = useRef<RapierCollider>(null);
  const { world } = useRapier();
  const controller = useRef<ReturnType<typeof world.createCharacterController> | null>(null);
  useEffect(() => {
    if (!world?.createCharacterController) return;
    const next = world.createCharacterController(0.02);
    next.setSlideEnabled(true);
    next.enableAutostep(0.28, 0.12, true);
    next.enableSnapToGround(0.25);
    controller.current = next;
    return () => {
      world.removeCharacterController(next);
      controller.current = null;
    };
  }, [world]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "KeyV" && useWorkshop.getState().mode === "visit") pilot.third = !pilot.third;
      held.add(e.code);
    };
    const upKey = (e: KeyboardEvent) => held.delete(e.code);
    const blur = () => held.clear();
    const el = gl.domElement;
    const onMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== el) return;
      if (useWorkshop.getState().mode !== "visit") return;
      look(e.movementX * 0.0022, e.movementY * 0.0018);
    };
    // Au doigt : glisser sur la scène oriente le regard.
    let touch: { id: number; x: number; y: number } | null = null;
    const touchDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !touch) touch = { id: e.pointerId, x: e.clientX, y: e.clientY };
    };
    const touchMove = (e: PointerEvent) => {
      if (touch?.id !== e.pointerId) return;
      if (useWorkshop.getState().mode === "visit") look((touch.x - e.clientX) * 0.005, (touch.y - e.clientY) * 0.004);
      touch = { id: e.pointerId, x: e.clientX, y: e.clientY };
    };
    const touchUp = (e: PointerEvent) => {
      if (touch?.id === e.pointerId) touch = null;
    };
    const onClick = () => {
      if (useWorkshop.getState().mode === "visit" && document.pointerLockElement !== el && !matchMedia("(pointer: coarse)").matches) {
        void el.requestPointerLock();
      }
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", upKey);
    window.addEventListener("blur", blur);
    window.addEventListener("mousemove", onMove);
    el.addEventListener("click", onClick);
    el.addEventListener("pointerdown", touchDown);
    window.addEventListener("pointermove", touchMove);
    window.addEventListener("pointerup", touchUp);
    window.addEventListener("pointercancel", touchUp);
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
      el.removeEventListener("pointerdown", touchDown);
      window.removeEventListener("pointermove", touchMove);
      window.removeEventListener("pointerup", touchUp);
      window.removeEventListener("pointercancel", touchUp);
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
    const col = collider.current;
    const ctrl = controller.current;
    if (col && ctrl) {
      ctrl.computeColliderMovement(col, { x: move.x, y: -0.08, z: move.z });
      const solved = ctrl.computedMovement();
      pilot.x += solved.x;
      pilot.z += solved.z;
    } else {
      const steps = 4;
      for (let i = 0; i < steps; i++) {
        const next = slide(
          pilot.x,
          pilot.z,
          pilot.x + move.x / steps,
          pilot.z + move.z / steps,
          items,
        );
        pilot.x = next.x;
        pilot.z = next.z;
      }
    }
    body.current?.setNextKinematicTranslation({ x: pilot.x, y: 0.86, z: pilot.z });
    const moved = Math.hypot(pilot.x - fromX, pilot.z - fromZ);
    speed.current = dt > 0 ? moved / dt : 0;
    pilot.moving = speed.current > 0.15;
    if (pilot.moving) pilot.phase += speed.current * dt * 7;
    placeCamera(camera);
  });

  return (
    <>
      <RigidBody
        ref={body}
        type="kinematicPosition"
        colliders={false}
        position={[pilot.x, 0.86, pilot.z]}
      >
        <CapsuleCollider ref={collider} args={[0.62, 0.2]} />
      </RigidBody>
      <Pilot />
    </>
  );
}

function OverviewRig() {
  const camera = useThree((s) => s.camera);
  const mode = useWorkshop((s) => s.mode);
  const prev = useRef(mode);
  const [rig, setRig] = useState(true);
  useLayoutEffect(() => {
    if (prev.current === mode) return;
    if (mode !== "visit") setFov(camera, HERO.fov);
    if (mode === "arrange") {
      document.exitPointerLock?.();
      camera.position.set(HERO.position[0], HERO.position[1], HERO.position[2]);
      camera.lookAt(HERO.target[0], HERO.target[1], HERO.target[2]);
      setRig(true);
    } else {
      if (mode === "visit") {
        Object.assign(pilot, START);
      } else {
        document.exitPointerLock?.();
      }
      setRig(false);
    }
    prev.current = mode;
  }, [mode, camera]);
  return mode === "arrange" && rig ? (
    <OrbitControls
      makeDefault
      enableDamping
      dampingFactor={0.075}
      rotateSpeed={0.62}
      zoomSpeed={0.72}
      target={HERO.target}
      maxPolarAngle={Math.PI / 2.08}
      minPolarAngle={0.28}
      minDistance={0.85}
      maxDistance={7.5}
    />
  ) : null;
}

const cinemaLook = new THREE.Vector3(-0.5, 0.95, -2.45);
const cinemaDest = new THREE.Vector3();

function CinemaRig() {
  const camera = useThree((s) => s.camera);
  const mode = useWorkshop((s) => s.mode);
  const angle = useRef(0.85);
  const armed = useRef(false);
  const reduce = useRef(false);
  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);
  useFrame((_, delta) => {
    if (mode !== "cinema") {
      armed.current = false;
      return;
    }
    const dt = Math.min(delta, 0.05);
    if (!armed.current) {
      angle.current = Math.atan2(camera.position.x + 0.15, camera.position.z - 0.2);
      armed.current = true;
    }
    angle.current += dt * (reduce.current ? 0.04 : 0.16);
    const a = angle.current;
    cinemaDest.set(
      -0.3 + Math.sin(a) * 2.2,
      1.45 + Math.sin(a * 2) * 0.06,
      -0.55 + Math.cos(a) * 1.35,
    );
    camera.position.lerp(cinemaDest, 1 - Math.exp(-dt * 2.4));
    camera.lookAt(cinemaLook);
  });
  return null;
}

function Grounding() {
  const quality = useQuality((s) => s.quality);
  const layoutKey = useWorkshop((s) =>
    s.items.map((i) => `${i.id}:${i.position.join(",")}:${i.rotationY.toFixed(2)}`).join("|"),
  );
  const [tick, setTick] = useState(0);
  const shadows = useRef<THREE.Group>(null);
  useEffect(() => {
    const late = window.setTimeout(() => setTick(2), 1400);
    return () => window.clearTimeout(late);
  }, []);
  useLayoutEffect(() => {
    shadows.current?.traverse((obj) => {
      obj.raycast = () => undefined;
    });
  }, [tick, layoutKey, quality]);
  if (tick === 0) return null;
  return (
    <ContactShadows
      ref={shadows}
      key={`${quality}:${layoutKey}:${tick}`}
      position={[0, 0.004, 0]}
      opacity={quality === "high" ? 0.62 : 0.5}
      scale={9.5}
      blur={1.6}
      far={2.7}
      resolution={quality === "high" ? 512 : 256}
      color="#140e0a"
      frames={1}
    />
  );
}

function Cursor() {
  const hovered = useWorkshop((s) => s.hoveredId);
  const mode = useWorkshop((s) => s.mode);
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    gl.domElement.style.cursor = hovered ? "pointer" : mode === "visit" ? "crosshair" : "grab";
  }, [hovered, mode, gl]);
  return null;
}

function CenterInspect() {
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const raycaster = new THREE.Raycaster();
    const center = new THREE.Vector2(0, 0);
    const onClick = () => {
      if (useWorkshop.getState().mode !== "visit") return;
      if (document.pointerLockElement !== gl.domElement) return;
      raycaster.setFromCamera(center, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      for (const hit of hits) {
        let node: THREE.Object3D | null = hit.object;
        while (node) {
          const id = node.userData?.itemId as string | undefined;
          if (id) {
            useWorkshop.getState().select(id);
            return;
          }
          node = node.parent;
        }
      }
    };
    gl.domElement.addEventListener("click", onClick);
    return () => gl.domElement.removeEventListener("click", onClick);
  }, [camera, scene, gl]);
  return null;
}

function WarmModels() {
  const items = useWorkshop((s) => s.items);
  useEffect(() => {
    for (const item of items) useGLTF.preload(modelUrl(item.kind), false, true);
    const id = window.setTimeout(() => {
      for (const entry of CATALOG) useGLTF.preload(modelUrl(entry.kind), false, true);
    }, 800);
    return () => window.clearTimeout(id);
  }, [items]);
  return null;
}

export function WorkshopScene() {
  return (
    <>
      <color attach="background" args={[BG]} />
      <ColorGrade />
      <Cursor />
      <WarmModels />
      <Suspense fallback={null}>
        <MaterialLibrary>
          <RapierWorld>
            <Lighting />
            <Room />
            <Grounding />
            <Reach />
            <Pieces />
            <OverviewRig />
            <CinemaRig />
            <Walker />
            <CenterInspect />
          </RapierWorld>
          <Suspense fallback={null}>
            <Environment
              files={HDR_URL}
              environmentIntensity={0.7}
              environmentRotation={[0, 0.85, 0]}
            />
          </Suspense>
          <Finish />
        </MaterialLibrary>
      </Suspense>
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
