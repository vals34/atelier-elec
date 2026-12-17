import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Html,
  OrbitControls,
  TransformControls,
  useGLTF,
} from "@react-three/drei";
import { Bloom, EffectComposer, N8AO, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { CATALOG, entry, type Item } from "./data";
import { HDR_URL, modelUrl } from "./assets";
import { Model } from "./models";
import { MaterialLibrary, useMatLib } from "./materials";
import { useQuality } from "./quality";
import { penalty, slide } from "./physics";
import { HERO } from "./hero";
import { useWorkshop } from "./store";

const BG = "#221c17";

function ColorGrade() {
  const gl = useThree((s) => s.gl);
  const quality = useQuality((s) => s.quality);
  useEffect(() => {
    // Le compositeur applique AgX. Le renderer reste linéaire pour ne pas l’appliquer deux fois.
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
      <object3D ref={target} position={[-0.65, 0.7, -1.15]} />
      <spotLight
        ref={light}
        position={[-1.55, 2.45, -0.2]}
        angle={0.58}
        penumbra={0.86}
        intensity={40}
        distance={6.2}
        decay={2}
        color="#ffd2a4"
      />
    </>
  );
}

function Lighting() {
  const quality = useQuality((s) => s.quality);
  const map = quality === "high" ? 1024 : 512;
  return (
    <>
      <hemisphereLight args={["#d5e2ee", "#5a4030", 0.24]} />
      <directionalLight
        position={[-4.6, 3.8, -0.15]}
        intensity={2.05}
        color="#fff1df"
        castShadow
        shadow-mapSize-width={map}
        shadow-mapSize-height={map}
        shadow-camera-near={0.4}
        shadow-camera-far={14}
        shadow-camera-left={-4.4}
        shadow-camera-right={4.4}
        shadow-camera-top={4.2}
        shadow-camera-bottom={-4.2}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-radius={3}
      />
      <directionalLight position={[3.6, 2.1, 2.4]} intensity={0.38} color="#9eb4c8" />
      <BenchKey />
    </>
  );
}

function Finish() {
  const quality = useQuality((s) => s.quality);
  if (quality !== "high") {
    return (
      <EffectComposer multisampling={0}>
        <Vignette eskil={false} offset={0.3} darkness={0.5} />
        <ToneMapping mode={ToneMappingMode.AGX} />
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
      <Vignette eskil={false} offset={0.24} darkness={0.62} />
      <ToneMapping mode={ToneMappingMode.AGX} />
    </EffectComposer>
  );
}

function Outlet({ position }: { position: [number, number, number] }) {
  const lib = useMatLib();
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[0.086, 0.086, 0.016]} />
        <primitive object={lib.white} attach="material" dispose={null} />
      </mesh>
      <mesh position={[0, 0.014, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.008, 12]} />
        <primitive object={lib.black} attach="material" dispose={null} />
      </mesh>
      <mesh position={[0, -0.016, 0.01]}>
        <boxGeometry args={[0.022, 0.008, 0.008]} />
        <primitive object={lib.black} attach="material" dispose={null} />
      </mesh>
    </group>
  );
}

function Room() {
  const lib = useMatLib();
  const mode = useWorkshop((s) => s.mode);
  const poster = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 680;
    const g = canvas.getContext("2d");
    if (g) {
      g.fillStyle = "#f3eee4";
      g.fillRect(0, 0, 512, 680);
      g.fillStyle = "#1c3a32";
      g.font = "bold 40px sans-serif";
      g.fillText("Poste de soudure", 36, 72);
      g.font = "26px sans-serif";
      g.fillStyle = "#3d342c";
      [
        "Fer 330–360 °C",
        "Air chaud 280 °C",
        "Flux no-clean",
        "Loupe avant les CMS",
        "Extincteur près de la porte",
      ].forEach((line, i) => g.fillText(line, 36, 150 + i * 52));
      g.strokeStyle = "#8a5a2a";
      g.lineWidth = 3;
      g.strokeRect(48, 430, 150, 90);
      g.beginPath();
      g.moveTo(198, 475);
      g.lineTo(280, 430);
      g.lineTo(280, 520);
      g.stroke();
      g.fillStyle = "#b4332c";
      g.beginPath();
      g.arc(320, 520, 16, 0, Math.PI * 2);
      g.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62 });
  }, []);
  const mat = (m: THREE.Material) => <primitive object={m} attach="material" dispose={null} />;
  return (
    <group>
      <mesh
        rotation-x={-Math.PI / 2}
        receiveShadow
        onClick={() => useWorkshop.getState().select(null)}
      >
        <planeGeometry args={[8.4, 6.4]} />
        {mat(lib.floor)}
      </mesh>
      <mesh
        position={[0, 1.4, -3.2]}
        receiveShadow
        onClick={() => useWorkshop.getState().select(null)}
      >
        <boxGeometry args={[8.4, 2.8, 0.12]} />
        {mat(lib.wall)}
      </mesh>
      <mesh
        position={[-4.2, 1.4, 0]}
        receiveShadow
        onClick={() => useWorkshop.getState().select(null)}
      >
        <boxGeometry args={[0.12, 2.8, 6.4]} />
        {mat(lib.wall)}
      </mesh>
      <mesh
        position={[4.2, 1.4, 0]}
        receiveShadow
        onClick={() => useWorkshop.getState().select(null)}
      >
        <boxGeometry args={[0.12, 2.8, 6.4]} />
        {mat(lib.wall)}
      </mesh>

      <mesh position={[0, 0.045, -3.125]}>
        <boxGeometry args={[8.15, 0.09, 0.018]} />
        {mat(lib.trim)}
      </mesh>
      <mesh position={[-4.125, 0.045, 0]}>
        <boxGeometry args={[0.018, 0.09, 6.15]} />
        {mat(lib.trim)}
      </mesh>
      <mesh position={[4.125, 0.045, 0]}>
        <boxGeometry args={[0.018, 0.09, 6.15]} />
        {mat(lib.trim)}
      </mesh>

      <group position={[-4.11, 1.42, -0.15]}>
        <mesh rotation={[0, Math.PI / 2, 0]} position={[-0.012, 0, 0]}>
          <planeGeometry args={[1.36, 1.08]} />
          {mat(lib.sky)}
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]} position={[0.012, 0, 0]}>
          <planeGeometry args={[1.26, 0.98]} />
          {mat(lib.glass)}
        </mesh>
        <mesh position={[0.02, 0.56, 0]}>
          <boxGeometry args={[0.045, 0.05, 1.46]} />
          {mat(lib.steel)}
        </mesh>
        <mesh position={[0.02, -0.56, 0]}>
          <boxGeometry args={[0.045, 0.05, 1.46]} />
          {mat(lib.steel)}
        </mesh>
        <mesh position={[0.02, 0, 0.7]}>
          <boxGeometry args={[0.045, 1.12, 0.05]} />
          {mat(lib.steel)}
        </mesh>
        <mesh position={[0.02, 0, -0.7]}>
          <boxGeometry args={[0.045, 1.12, 0.05]} />
          {mat(lib.steel)}
        </mesh>
        <mesh position={[0.045, -0.62, 0]}>
          <boxGeometry args={[0.09, 0.028, 1.58]} />
          {mat(lib.woodDark)}
        </mesh>
      </group>
      <mesh position={[-4.08, 0.32, -0.15]}>
        <boxGeometry args={[0.04, 0.42, 1.15]} />
        {mat(lib.white)}
      </mesh>

      <mesh position={[0, 1.12, -3.11]}>
        <boxGeometry args={[5.6, 0.028, 0.02]} />
        {mat(lib.white)}
      </mesh>
      <mesh position={[-1.5, 0.7, -3.11]}>
        <boxGeometry args={[0.02, 0.8, 0.016]} />
        {mat(lib.black)}
      </mesh>
      <Outlet position={[-1.7, 1.05, -3.12]} />
      <Outlet position={[-0.35, 1.05, -3.12]} />
      <Outlet position={[1.35, 1.05, -3.12]} />
      <Outlet position={[3.15, 0.35, -3.12]} />

      <group position={[4.1, 1.55, -0.55]}>
        <mesh>
          <boxGeometry args={[0.02, 0.78, 0.6]} />
          {mat(lib.woodDark)}
        </mesh>
        <mesh position={[-0.012, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.52, 0.7]} />
          <primitive object={poster} attach="material" dispose={null} />
        </mesh>
      </group>
      <mesh position={[4.11, 1.45, 1.7]}>
        <boxGeometry args={[0.04, 0.46, 0.32]} />
        {mat(lib.steelDark)}
      </mesh>

      {mode === "visit" ? <SouthWall /> : null}
      <Ceiling />
    </group>
  );
}

function SouthWall() {
  const lib = useMatLib();
  const mat = (m: THREE.Material) => <primitive object={m} attach="material" dispose={null} />;
  return (
    <group>
      <mesh position={[-2.3, 1.4, 3.16]} receiveShadow>
        <boxGeometry args={[3.7, 2.8, 0.08]} />
        {mat(lib.wall)}
      </mesh>
      <mesh position={[2.3, 1.4, 3.16]} receiveShadow>
        <boxGeometry args={[3.7, 2.8, 0.08]} />
        {mat(lib.wall)}
      </mesh>
      <mesh position={[0, 2.45, 3.16]}>
        <boxGeometry args={[0.95, 0.7, 0.08]} />
        {mat(lib.wall)}
      </mesh>
      <mesh position={[0, 1.02, 3.12]} rotation={[0, -0.2, 0]} castShadow>
        <boxGeometry args={[0.82, 2.02, 0.04]} />
        {mat(lib.woodDark)}
      </mesh>
      <mesh position={[0.28, 0.95, 3.1]}>
        <boxGeometry args={[0.02, 0.12, 0.03]} />
        {mat(lib.steel)}
      </mesh>
      <mesh position={[0, 0.045, 3.12]}>
        <boxGeometry args={[8.15, 0.09, 0.018]} />
        {mat(lib.trim)}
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
          <mesh
            userData={{ marker: true }}
            rotation-x={-Math.PI / 2}
            position={[0, 0.012, 0]}
          >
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
          <Html position={[0, 0.46, 0]} center distanceFactor={7} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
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
  cloth: new THREE.MeshStandardMaterial({ color: "#24543c", roughness: 0.78 }),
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
      <mesh position={[0, 1.08, 0]} castShadow material={avatarMat.cloth}>
        <capsuleGeometry args={[0.15, 0.26, 6, 12]} />
      </mesh>
      <mesh position={[0, 1.34, 0]} material={avatarMat.skin}>
        <cylinderGeometry args={[0.045, 0.05, 0.08, 12]} />
      </mesh>
      <group ref={armL} position={[-0.2, 1.26, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow material={avatarMat.cloth}>
          <capsuleGeometry args={[0.045, 0.28, 3, 8]} />
        </mesh>
        <mesh position={[0, -0.42, 0]} material={avatarMat.skin}>
          <sphereGeometry args={[0.045, 10, 8]} />
        </mesh>
      </group>
      <group ref={armR} position={[0.2, 1.26, 0]}>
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
  const [rig, setRig] = useState(true);
  useLayoutEffect(() => {
    if (prev.current === mode) return;
    if (mode === "arrange") {
      document.exitPointerLock?.();
      camera.position.set(HERO.position[0], HERO.position[1], HERO.position[2]);
      camera.lookAt(HERO.target[0], HERO.target[1], HERO.target[2]);
      setRig(true);
    } else {
      if (mode === "visit") {
        pilot.x = -0.15;
        pilot.z = 0.75;
        pilot.yaw = 0.2;
        pilot.pitch = 0.16;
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

const cinemaLook = new THREE.Vector3(-0.5, 0.8, -1.12);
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
    cinemaDest.set(-0.15 + Math.sin(a) * 2.75, 1.28 + Math.sin(a * 2) * 0.05, 0.2 + Math.cos(a) * 1.65);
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
    for (const item of items) useGLTF.preload(modelUrl(item.kind), false, false);
    const id = window.setTimeout(() => {
      for (const entry of CATALOG) useGLTF.preload(modelUrl(entry.kind), false, false);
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
          <Lighting />
          <Room />
          <Grounding />
          <Reach />
          <Pieces />
          <OverviewRig />
          <CinemaRig />
          <Walker />
          <CenterInspect />
          <Suspense fallback={null}>
            <Environment
              files={HDR_URL}
              environmentIntensity={0.28}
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
