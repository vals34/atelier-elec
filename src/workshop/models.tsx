import { useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import type { Kind } from "./data";
import { M, type MatKey } from "./materials";

type V = [number, number, number];

function Shared({ m }: { m: MatKey }) {
  return <primitive object={M[m]} attach="material" dispose={null} />;
}

function Box({ a, p, rot, m }: { a: V; p: V; rot?: V; m: MatKey }) {
  return (
    <mesh position={p} rotation={rot} castShadow receiveShadow>
      <boxGeometry args={a} />
      <Shared m={m} />
    </mesh>
  );
}

function Cyl({ r, h, p, rot, m }: { r: number; h: number; p: V; rot?: V; m: MatKey }) {
  return (
    <mesh position={p} rotation={rot} castShadow receiveShadow>
      <cylinderGeometry args={[r, r, h, 18]} />
      <Shared m={m} />
    </mesh>
  );
}

function Tor({ r, t, p, rot, m }: { r: number; t: number; p: V; rot?: V; m: MatKey }) {
  return (
    <mesh position={p} rotation={rot} castShadow>
      <torusGeometry args={[r, t, 8, 18]} />
      <Shared m={m} />
    </mesh>
  );
}

function Legs({ pts, h = 0.74 }: { pts: V[]; h?: number }) {
  return (
    <group>
      {pts.map((p, i) => (
        <Box key={i} a={[0.045, h, 0.045]} p={[p[0], h / 2, p[2]]} m="steelDark" />
      ))}
    </group>
  );
}

function DeskL() {
  return (
    <group>
      <Box a={[1.8, 0.045, 0.72]} p={[0, 0.76, 0]} m="wood" />
      <Box a={[0.62, 0.045, 1.08]} p={[0.59, 0.76, 0.74]} m="wood" />
      <Box a={[1.15, 0.012, 0.5]} p={[-0.12, 0.788, 0.02]} m="esd" />
      <Box a={[0.42, 0.012, 0.7]} p={[0.59, 0.788, 0.78]} m="esd" />
      <Legs
        pts={[
          [-0.82, 0, -0.28],
          [0.82, 0, -0.28],
          [-0.82, 0, 0.28],
          [0.4, 0, 1.18],
          [0.82, 0, 1.18],
        ]}
      />
      <Box a={[1.55, 0.03, 0.08]} p={[-0.05, 0.58, -0.22]} m="steelDark" />
      <Box a={[0.04, 0.42, 0.04]} p={[-0.7, 0.98, -0.28]} m="steelDark" />
      <Box a={[0.04, 0.42, 0.04]} p={[0.7, 0.98, -0.28]} m="steelDark" />
      <Box a={[1.55, 0.03, 0.26]} p={[0, 1.18, -0.24]} m="woodDark" />
    </group>
  );
}

function DeskStraight() {
  return (
    <group>
      <Box a={[1.6, 0.045, 0.75]} p={[0, 0.76, 0]} m="wood" />
      <Box a={[1.15, 0.012, 0.52]} p={[0, 0.788, 0.02]} m="esd" />
      <Legs
        pts={[
          [-0.72, 0, -0.3],
          [0.72, 0, -0.3],
          [-0.72, 0, 0.3],
          [0.72, 0, 0.3],
        ]}
      />
      <Box a={[1.4, 0.025, 0.22]} p={[0, 1.16, -0.26]} m="woodDark" />
      <Box a={[0.04, 0.38, 0.04]} p={[-0.65, 0.97, -0.28]} m="steelDark" />
      <Box a={[0.04, 0.38, 0.04]} p={[0.65, 0.97, -0.28]} m="steelDark" />
    </group>
  );
}

function DeskGaming() {
  return (
    <group>
      <Box a={[1.6, 0.05, 0.78]} p={[0, 0.755, 0]} m="black" />
      <Box a={[1.6, 0.07, 0.04]} p={[0, 0.72, 0.38]} m="steelDark" />
      <mesh position={[0, 0.69, 0.36]} castShadow>
        <boxGeometry args={[1.42, 0.015, 0.025]} />
        <primitive object={M.rgb} attach="material" dispose={null} />
      </mesh>
      <Legs
        h={0.73}
        pts={[
          [-0.72, 0, -0.3],
          [0.72, 0, -0.3],
          [-0.72, 0, 0.3],
          [0.72, 0, 0.3],
        ]}
      />
      <Cyl r={0.035} h={0.012} p={[0.62, 0.786, -0.12]} m="steelDark" />
      <Tor r={0.05} t={0.008} p={[-0.68, 0.79, 0.18]} rot={[Math.PI / 2, 0, 0]} m="steel" />
    </group>
  );
}

function Chair() {
  return (
    <group>
      {[0, 1, 2, 3, 4].map((i) => (
        <Box key={i} a={[0.32, 0.018, 0.04]} p={[0, 0.045, 0]} rot={[0, (i * Math.PI * 2) / 5, 0]} m="steelDark" />
      ))}
      <Cyl r={0.028} h={0.4} p={[0, 0.24, 0]} m="steel" />
      <Box a={[0.48, 0.07, 0.46]} p={[0, 0.48, 0]} m="fabric" />
      <Box a={[0.46, 0.48, 0.05]} p={[0, 0.78, 0.2]} m="fabric" />
      <Box a={[0.08, 0.035, 0.22]} p={[-0.26, 0.54, 0.02]} m="black" />
      <Box a={[0.08, 0.035, 0.22]} p={[0.26, 0.54, 0.02]} m="black" />
    </group>
  );
}

function Microscope() {
  return (
    <group>
      <Box a={[0.2, 0.028, 0.28]} p={[0, 0.02, 0]} m="cream" />
      <Box a={[0.14, 0.01, 0.08]} p={[0, 0.038, 0.06]} m="black" />
      <Cyl r={0.018} h={0.3} p={[0, 0.18, -0.1]} m="steel" />
      <Box a={[0.05, 0.08, 0.12]} p={[0, 0.34, -0.04]} m="white" />
      <Box a={[0.1, 0.055, 0.09]} p={[0, 0.4, 0.02]} m="white" />
      <Cyl r={0.016} h={0.07} p={[-0.028, 0.45, 0.04]} rot={[0.7, 0, -0.25]} m="black" />
      <Cyl r={0.016} h={0.07} p={[0.028, 0.45, 0.04]} rot={[0.7, 0, 0.25]} m="black" />
      <Cyl r={0.012} h={0.055} p={[0, 0.46, -0.005]} m="black" />
      <Cyl r={0.02} h={0.018} p={[0, 0.495, -0.005]} m="steel" />
      <Cyl r={0.03} h={0.02} p={[0, 0.345, 0.045]} m="black" />
      {[0, 1, 2, 3].map((i) => {
        const a = i * 1.15;
        return (
          <Cyl
            key={i}
            r={0.008}
            h={0.05}
            p={[Math.sin(a) * 0.022, 0.31, 0.045 + Math.cos(a) * 0.018]}
            m={i === 0 ? "brass" : "steel"}
          />
        );
      })}
      <Box a={[0.14, 0.012, 0.12]} p={[0, 0.155, 0.03]} m="black" />
      <Box a={[0.045, 0.004, 0.04]} p={[0, 0.164, 0.03]} m="glass" />
      <Box a={[0.04, 0.006, 0.012]} p={[-0.04, 0.168, 0.07]} m="steel" />
      <Box a={[0.04, 0.006, 0.012]} p={[0.04, 0.168, 0.07]} m="steel" />
      <Cyl r={0.02} h={0.02} p={[0.055, 0.22, -0.05]} rot={[0, 0, Math.PI / 2]} m="black" />
      <Cyl r={0.012} h={0.016} p={[0.06, 0.19, -0.02]} rot={[0, 0, Math.PI / 2]} m="steel" />
      <Cyl r={0.022} h={0.02} p={[0, 0.1, 0.03]} m="lamp" />
    </group>
  );
}

function Solder() {
  return (
    <group>
      <Box a={[0.18, 0.06, 0.14]} p={[0, 0.04, 0]} m="black" />
      <Box a={[0.07, 0.03, 0.004]} p={[-0.02, 0.075, 0.07]} m="screen" />
      <Cyl r={0.028} h={0.05} p={[0.05, 0.09, 0]} m="steelDark" />
      <Cyl r={0.008} h={0.12} p={[0.07, 0.14, 0.02]} rot={[0.8, 0.2, 0.4]} m="black" />
      <Cyl r={0.004} h={0.03} p={[0.1, 0.18, 0.05]} rot={[0.8, 0.2, 0.4]} m="brass" />
      <Box a={[0.045, 0.012, 0.035]} p={[-0.05, 0.076, -0.02]} m="esd" />
      <Cyl r={0.016} h={0.012} p={[-0.02, 0.076, -0.03]} m="brass" />
    </group>
  );
}

function HotAir() {
  return (
    <group>
      <Box a={[0.2, 0.07, 0.16]} p={[0, 0.045, 0]} m="steelDark" />
      <Box a={[0.06, 0.028, 0.004]} p={[-0.03, 0.084, 0.08]} m="screen" />
      <Cyl r={0.02} h={0.04} p={[0.06, 0.1, 0.01]} m="black" />
      <Cyl r={0.012} h={0.14} p={[0.08, 0.16, 0.04]} rot={[0.9, 0, 0.3]} m="black" />
      <Cyl r={0.016} h={0.03} p={[0.11, 0.22, 0.07]} rot={[0.9, 0, 0.3]} m="steel" />
    </group>
  );
}

function useTraceTexture(draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, w: number, h: number) {
  const drawRef = useRef(draw);
  drawRef.current = draw;
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    if (g) drawRef.current(g, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [w, h]);
}

function Scope() {
  const tex = useTraceTexture((g, w, h) => {
    g.fillStyle = "#06140f";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#143028";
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
    g.strokeStyle = "#3dff9a";
    g.lineWidth = 3;
    g.beginPath();
    for (let x = 0; x < w; x++) {
      const y = h * 0.55 + Math.sin(x * 0.06) * 28 + (x > 90 && x < 120 ? -36 : 0);
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }, 256, 160);
  return (
    <group>
      <Box a={[0.34, 0.16, 0.16]} p={[0, 0.1, 0]} m="blue" />
      <mesh position={[0, 0.12, 0.082]} castShadow>
        <planeGeometry args={[0.2, 0.11]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {[ -0.1, -0.04, 0.04, 0.1 ].map((x) => (
        <Cyl key={x} r={0.014} h={0.012} p={[x, 0.045, 0.08]} m="black" />
      ))}
      <Box a={[0.04, 0.012, 0.02]} p={[-0.12, 0.02, 0.04]} m="rubber" />
      <Box a={[0.04, 0.012, 0.02]} p={[0.12, 0.02, 0.04]} m="rubber" />
    </group>
  );
}

function Psu() {
  return (
    <group>
      <Box a={[0.26, 0.14, 0.18]} p={[0, 0.08, 0]} m="steelDark" />
      <Box a={[0.07, 0.035, 0.004]} p={[-0.05, 0.12, 0.092]} m="screen" />
      <Box a={[0.07, 0.035, 0.004]} p={[0.05, 0.12, 0.092]} m="screen" />
      <Cyl r={0.016} h={0.012} p={[-0.06, 0.06, 0.09]} m="black" />
      <Cyl r={0.016} h={0.012} p={[0.06, 0.06, 0.09]} m="black" />
      <Cyl r={0.01} h={0.016} p={[-0.02, 0.05, 0.095]} m="red" />
      <Cyl r={0.01} h={0.016} p={[0.02, 0.05, 0.095]} m="black" />
    </group>
  );
}

function Meter() {
  return (
    <group>
      <Box a={[0.09, 0.16, 0.04]} p={[0, 0.09, 0]} m="orange" />
      <Box a={[0.06, 0.035, 0.004]} p={[0, 0.14, 0.02]} m="screen" />
      <Cyl r={0.012} h={0.01} p={[0, 0.08, 0.02]} m="black" />
      <Box a={[0.008, 0.05, 0.008]} p={[-0.02, 0.03, 0.01]} m="red" />
      <Box a={[0.008, 0.05, 0.008]} p={[0.02, 0.03, 0.01]} m="black" />
    </group>
  );
}

function Drawers() {
  return (
    <group>
      <Box a={[0.46, 0.9, 0.38]} p={[0, 0.45, 0]} m="steelDark" />
      {Array.from({ length: 8 }, (_, i) => (
        <Box key={i} a={[0.4, 0.08, 0.02]} p={[0, 0.12 + i * 0.1, 0.19]} m={i % 2 ? "plastic" : "cream"} />
      ))}
    </group>
  );
}

function Fume() {
  return (
    <group>
      <Box a={[0.16, 0.14, 0.16]} p={[0, 0.1, 0]} m="black" />
      <Cyl r={0.04} h={0.02} p={[0, 0.18, 0]} m="steelDark" />
      <Cyl r={0.012} h={0.16} p={[0.04, 0.26, 0.04]} rot={[0.4, 0, 0.5]} m="steel" />
      <Cyl r={0.012} h={0.14} p={[0.1, 0.34, 0.1]} rot={[1.1, 0.2, 0.2]} m="steel" />
      <Cyl r={0.028} h={0.04} p={[0.14, 0.3, 0.16]} rot={[1.2, 0, 0]} m="black" />
    </group>
  );
}

function Lamp() {
  return (
    <group>
      <Cyl r={0.06} h={0.02} p={[0, 0.015, 0]} m="steelDark" />
      <Cyl r={0.012} h={0.16} p={[0, 0.1, 0]} m="steel" />
      <Box a={[0.16, 0.02, 0.02]} p={[0.08, 0.18, 0]} rot={[0, 0, 0.4]} m="steel" />
      <Box a={[0.16, 0.02, 0.02]} p={[0.18, 0.28, 0.02]} rot={[0.3, 0.2, -0.6]} m="steel" />
      <mesh position={[0.22, 0.34, 0.06]} rotation={[0.8, 0.2, 0]} castShadow>
        <coneGeometry args={[0.05, 0.07, 16]} />
        <primitive object={M.lamp} attach="material" dispose={null} />
      </mesh>
      <pointLight position={[0.22, 0.32, 0.08]} intensity={6} distance={2.4} color="#ffe2b0" />
    </group>
  );
}

function PegTools() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    if (g) {
      g.fillStyle = "#d5dbe2";
      g.fillRect(0, 0, 256, 256);
      g.fillStyle = "#2c333a";
      for (let y = 18; y < 256; y += 32) {
        for (let x = 18; x < 256; x += 32) {
          g.beginPath();
          g.arc(x, y, 5, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <group>
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.05, 0.85, 0.03]} />
        <meshStandardMaterial map={tex} roughness={0.8} />
      </mesh>
      <Box a={[0.035, 0.22, 0.02]} p={[-0.32, 1.5, 0.03]} m="red" />
      <Box a={[0.02, 0.16, 0.02]} p={[-0.28, 1.42, 0.04]} m="steel" />
      <Box a={[0.03, 0.18, 0.018]} p={[-0.08, 1.45, 0.03]} m="orange" />
      <Box a={[0.012, 0.2, 0.012]} p={[0.16, 1.48, 0.03]} m="brass" />
      <Cyl r={0.012} h={0.08} p={[0.16, 1.34, 0.03]} m="black" />
    </group>
  );
}

function Helping() {
  return (
    <group>
      <Box a={[0.14, 0.02, 0.08]} p={[0, 0.015, 0]} m="steelDark" />
      <Cyl r={0.008} h={0.12} p={[-0.04, 0.08, 0]} rot={[0.3, 0, -0.5]} m="steel" />
      <Cyl r={0.008} h={0.12} p={[0.04, 0.08, 0]} rot={[0.3, 0, 0.5]} m="steel" />
      <Box a={[0.02, 0.03, 0.015]} p={[-0.07, 0.14, 0.02]} m="black" />
      <Box a={[0.02, 0.03, 0.015]} p={[0.07, 0.14, 0.02]} m="black" />
      <Tor r={0.028} t={0.004} p={[0, 0.1, 0.02]} rot={[Math.PI / 2.4, 0, 0]} m="brass" />
    </group>
  );
}

function Breadboard() {
  return (
    <group>
      <Box a={[0.17, 0.012, 0.1]} p={[0, 0.01, 0]} m="white" />
      <Box a={[0.15, 0.004, 0.008]} p={[0, 0.018, -0.03]} m="blue" />
      <Box a={[0.15, 0.004, 0.008]} p={[0, 0.018, 0.03]} m="red" />
      <Box a={[0.004, 0.004, 0.05]} p={[-0.04, 0.018, 0]} m="steelDark" />
      <Box a={[0.004, 0.004, 0.05]} p={[0.02, 0.018, 0]} m="steelDark" />
    </group>
  );
}

function Monitor() {
  const tex = useTraceTexture((g, w, h) => {
    g.fillStyle = "#101820";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#1e3344";
    g.fillRect(18, 16, w * 0.62, h - 32);
    g.fillStyle = "#16382c";
    g.fillRect(w * 0.68, 16, w * 0.26, 70);
    g.fillStyle = "#8fd0b0";
    g.fillRect(28, h * 0.45, w * 0.4, 6);
    g.fillRect(28, h * 0.58, w * 0.22, 6);
    g.strokeStyle = "#c4a36a";
    g.lineWidth = 2;
    g.strokeRect(40, 40, 90, 60);
    g.beginPath();
    g.moveTo(40, 100);
    g.lineTo(90, 40);
    g.lineTo(130, 100);
    g.stroke();
  }, 320, 180);
  return (
    <group>
      <Cyl r={0.08} h={0.015} p={[0, 0.01, 0]} m="black" />
      <Box a={[0.04, 0.16, 0.04]} p={[0, 0.1, 0]} m="steelDark" />
      <Box a={[0.62, 0.36, 0.03]} p={[0, 0.36, 0]} m="black" />
      <mesh position={[0, 0.36, 0.018]}>
        <planeGeometry args={[0.56, 0.3]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Pc() {
  return (
    <group>
      <Box a={[0.22, 0.48, 0.46]} p={[0, 0.24, 0]} m="black" />
      <Box a={[0.01, 0.4, 0.36]} p={[0.11, 0.25, 0]} m="glass" />
      <mesh position={[0.112, 0.32, 0.08]}>
        <boxGeometry args={[0.008, 0.28, 0.02]} />
        <primitive object={M.rgb} attach="material" dispose={null} />
      </mesh>
      <Tor r={0.05} t={0.008} p={[-0.112, 0.34, 0.08]} rot={[0, Math.PI / 2, 0]} m="steel" />
      <Tor r={0.05} t={0.008} p={[-0.112, 0.18, 0.08]} rot={[0, Math.PI / 2, 0]} m="steel" />
    </group>
  );
}

function Keyboard() {
  return (
    <group>
      <Box a={[0.44, 0.02, 0.16]} p={[0, 0.015, 0]} m="black" />
      <Box a={[0.4, 0.012, 0.1]} p={[0, 0.028, -0.01]} m="steelDark" />
      <Box a={[0.16, 0.012, 0.018]} p={[0, 0.028, 0.05]} m="cream" />
    </group>
  );
}

function Bins() {
  return (
    <group>
      <Box a={[0.36, 0.16, 0.16]} p={[0, 0.08, 0]} m="plastic" />
      <Box a={[0.1, 0.1, 0.12]} p={[-0.11, 0.1, 0]} m="blue" />
      <Box a={[0.1, 0.1, 0.12]} p={[0, 0.1, 0]} m="orange" />
      <Box a={[0.1, 0.1, 0.12]} p={[0.11, 0.1, 0]} m="esd" />
    </group>
  );
}

function Spool() {
  return (
    <group>
      <Box a={[0.08, 0.02, 0.05]} p={[0, 0.01, 0]} m="black" />
      <Cyl r={0.028} h={0.03} p={[0, 0.04, 0]} rot={[0, 0, Math.PI / 2]} m="brass" />
      <Cyl r={0.012} h={0.04} p={[0, 0.04, 0]} rot={[0, 0, Math.PI / 2]} m="steel" />
    </group>
  );
}

function PowerStrip() {
  return (
    <group>
      <Box a={[0.34, 0.035, 0.06]} p={[0, 0.02, 0]} m="white" />
      {[-0.1, 0, 0.1].map((x) => (
        <Box key={x} a={[0.04, 0.006, 0.028]} p={[x, 0.04, 0]} m="black" />
      ))}
    </group>
  );
}

function Glasses() {
  return (
    <group>
      <Tor r={0.028} t={0.004} p={[-0.034, 0.03, 0]} rot={[Math.PI / 2, 0, 0]} m="steel" />
      <Tor r={0.028} t={0.004} p={[0.034, 0.03, 0]} rot={[Math.PI / 2, 0, 0]} m="steel" />
      <Box a={[0.02, 0.006, 0.006]} p={[0, 0.03, 0]} m="black" />
      <Box a={[0.006, 0.006, 0.06]} p={[-0.06, 0.03, -0.02]} m="black" />
      <Box a={[0.006, 0.006, 0.06]} p={[0.06, 0.03, -0.02]} m="black" />
    </group>
  );
}

function Shelf() {
  return (
    <group>
      <Box a={[0.04, 1.5, 0.04]} p={[-0.4, 0.75, -0.16]} m="woodDark" />
      <Box a={[0.04, 1.5, 0.04]} p={[0.4, 0.75, -0.16]} m="woodDark" />
      <Box a={[0.04, 1.5, 0.04]} p={[-0.4, 0.75, 0.16]} m="woodDark" />
      <Box a={[0.04, 1.5, 0.04]} p={[0.4, 0.75, 0.16]} m="woodDark" />
      {[0.28, 0.66, 1.04, 1.4].map((y) => (
        <Box key={y} a={[0.84, 0.025, 0.36]} p={[0, y, 0]} m="wood" />
      ))}
      <Box a={[0.18, 0.1, 0.16]} p={[-0.2, 0.74, 0]} m="blue" />
      <Box a={[0.16, 0.12, 0.14]} p={[0.15, 1.12, 0]} m="orange" />
      <Box a={[0.22, 0.08, 0.16]} p={[0, 1.46, 0]} m="esd" />
    </group>
  );
}

function Extinguisher() {
  return (
    <group>
      <Cyl r={0.07} h={0.38} p={[0, 0.24, 0]} m="red" />
      <Cyl r={0.02} h={0.06} p={[0, 0.46, 0]} m="black" />
      <Cyl r={0.01} h={0.12} p={[0.06, 0.4, 0]} rot={[0, 0, 1]} m="black" />
      <Box a={[0.04, 0.02, 0.08]} p={[0, 0.04, 0]} m="black" />
    </group>
  );
}

const MODELS: Record<Kind, () => ReactNode> = {
  deskL: DeskL,
  deskGaming: DeskGaming,
  deskStraight: DeskStraight,
  chair: Chair,
  microscope: Microscope,
  solder: Solder,
  hotair: HotAir,
  scope: Scope,
  psu: Psu,
  meter: Meter,
  drawers: Drawers,
  fume: Fume,
  lamp: Lamp,
  pegTools: PegTools,
  helping: Helping,
  breadboard: Breadboard,
  monitor: Monitor,
  pc: Pc,
  keyboard: Keyboard,
  bins: Bins,
  spool: Spool,
  powerstrip: PowerStrip,
  glasses: Glasses,
  shelf: Shelf,
  extinguisher: Extinguisher,
};

export function Model({ kind }: { kind: Kind }) {
  const Cmp = MODELS[kind];
  return <Cmp />;
}
