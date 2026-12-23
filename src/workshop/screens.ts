import * as THREE from "three";
import type { Kind } from "./data";

type Ctx = CanvasRenderingContext2D;
type Draw = (g: Ctx, w: number, h: number, t: number) => void;

const SANS = "'IBM Plex Sans', 'Segoe UI', sans-serif";
const MONO = "'IBM Plex Mono', Menlo, monospace";

function text(
  g: Ctx,
  s: string,
  x: number,
  y: number,
  size: number,
  color: string,
  align: CanvasTextAlign = "left",
  font = MONO,
  weight = 500,
) {
  g.font = `${weight} ${size}px ${font}`;
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = "middle";
  g.fillText(s, x, y);
}

function polyline(g: Ctx, pts: [number, number][], color: string, width: number) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = "round";
  g.lineCap = "round";
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
}

/* Oscilloscope : sortie d'un convertisseur à découpage, ondulation, SPI décodé. */
const drawScope: Draw = (g, w, h, t) => {
  g.fillStyle = "#05080b";
  g.fillRect(0, 0, w, h);
  const top = 40;
  const right = w - 148;
  const bottom = h - 64;
  const dx = right / 12;
  const dy = (bottom - top) / 8;
  g.strokeStyle = "#1d2a33";
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i <= 12; i++) {
    g.moveTo(i * dx, top);
    g.lineTo(i * dx, bottom);
  }
  for (let i = 0; i <= 8; i++) {
    g.moveTo(0, top + i * dy);
    g.lineTo(right, top + i * dy);
  }
  g.stroke();
  g.strokeStyle = "#3d5361";
  g.beginPath();
  for (let i = 0; i <= 60; i++) {
    g.moveTo((i * dx) / 5, top + 4 * dy - 4);
    g.lineTo((i * dx) / 5, top + 4 * dy + 4);
  }
  for (let i = 0; i <= 40; i++) {
    g.moveTo(6 * dx - 4, top + (i * dy) / 5);
    g.lineTo(6 * dx + 4, top + (i * dy) / 5);
  }
  g.stroke();

  const noise = (x: number, k: number) =>
    Math.sin(x * 12.9898 + t * 78.2 + k * 37.7) * 0.5 + Math.sin(x * 4.137 + t * 41 + k) * 0.5;
  const period = 3 * dx;
  const duty = 0.42 + 0.02 * Math.sin(t * 0.6);
  const sw: [number, number][] = [];
  const ripple: [number, number][] = [];
  const spi: [number, number][] = [];
  const bits = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1];
  for (let x = 0; x <= right; x += 2) {
    const p = (((x - 1.5 * dx) % period) + period) % period;
    const on = p < period * duty;
    const edge = on ? p : p - period * duty;
    const ring = Math.exp(-edge / 16) * Math.sin(edge * 0.55) * 26;
    sw.push([x, top + (on ? 1.05 : 2.75) * dy + (on ? -ring : ring * 0.7) + noise(x, 1) * 1.6]);
    const ramp = on ? p / (period * duty) : 1 - edge / (period * (1 - duty));
    ripple.push([x, top + (4.95 - ramp * 0.95) * dy + noise(x, 2) * 3.4]);
    const bit = bits[Math.floor(x / (right / bits.length)) % bits.length];
    spi.push([x, top + (bit ? 5.75 : 6.5) * dy + noise(x, 3)]);
  }
  g.globalAlpha = 0.28;
  polyline(g, sw, "#ffd94a", 6);
  polyline(g, ripple, "#de7be0", 7);
  g.globalAlpha = 1;
  polyline(g, sw, "#ffe066", 2.4);
  polyline(g, ripple, "#ef8df0", 2.4);
  polyline(g, spi, "#5cc8ef", 2.4);
  for (let i = 0; i < 6; i++) {
    const bx = (i * right) / 6;
    g.fillStyle = "#123a2c";
    g.strokeStyle = "#43c983";
    g.lineWidth = 1.5;
    g.beginPath();
    g.roundRect(bx + 5, top + 6.95 * dy, right / 6 - 10, dy * 0.62, 6);
    g.fill();
    g.stroke();
    text(
      g,
      ["0x9F", "0xB2", "0xE5", "0x35", "0x00", "0x4C"][i],
      bx + right / 12,
      top + 7.27 * dy,
      19,
      "#8af0b6",
      "center",
    );
  }

  g.fillStyle = "#121a21";
  g.fillRect(0, 0, w, top - 4);
  g.fillStyle = "#1f9d55";
  g.fillRect(8, 6, 74, 25);
  text(g, "Déclen.", 45, 19, 17, "#fff", "center", SANS, 600);
  text(g, "H 1,00 µs/", 104, 19, 19, "#e8eef2");
  text(g, "2 GSa/s", 262, 19, 18, "#9fb0bb");
  text(g, "D 0,00 s", 386, 19, 18, "#9fb0bb");
  text(g, "T ↑ 1  6,40 V", right - 4, 19, 19, "#ffb74a", "right");
  polyline(
    g,
    [
      [1.5 * dx - 7, top],
      [1.5 * dx + 7, top],
      [1.5 * dx, top + 12],
      [1.5 * dx - 7, top],
    ],
    "#ffb74a",
    3,
  );

  g.fillStyle = "#121a21";
  g.fillRect(right + 4, top - 4, w - right, h);
  const measures: [string, string, string][] = [
    ["Fréq.", `${(333.2 + Math.sin(t * 0.9) * 0.3).toFixed(1)} kHz`, "#ffe066"],
    ["Rapport", `${(duty * 100).toFixed(1)} %`, "#ffe066"],
    ["Vmax", "12,6 V", "#ffe066"],
    ["Ondul.", `${(18.4 + Math.sin(t * 1.7) * 0.4).toFixed(1)} mV`, "#ef8df0"],
    ["Vmoy", "3,302 V", "#ef8df0"],
  ];
  measures.forEach(([name, value, color], i) => {
    const y = top + 22 + i * 86;
    text(g, name, right + 16, y, 17, "#9fb0bb", "left", SANS);
    text(g, value.replace(".", ","), right + 16, y + 27, 20, color);
  });

  g.fillStyle = "#121a21";
  g.fillRect(0, bottom + 6, w, h);
  const channels: [string, string, string, string][] = [
    ["1", "5,00 V/", "#ffe066", "DC"],
    ["2", "10,0 mV/", "#ef8df0", "AC"],
    ["3", "3,30 V/", "#5cc8ef", "DC"],
    ["B", "SPI hex", "#43c983", "DEC"],
  ];
  channels.forEach(([n, scale, color, mode], i) => {
    const x = 8 + (i * (w - 12)) / 4;
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.strokeRect(x, bottom + 14, w / 4 - 14, 42);
    g.fillStyle = color;
    g.fillRect(x, bottom + 14, 34, 42);
    text(g, n, x + 17, bottom + 36, 24, "#05080b", "center", SANS, 700);
    text(g, scale, x + 46, bottom + 36, 21, color);
    text(g, mode, x + w / 4 - 24, bottom + 36, 16, "#9fb0bb", "right", SANS);
  });
};

const SEGMENTS: Record<string, string> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abged",
  "3": "abgcd",
  "4": "fgbc",
  "5": "afgcd",
  "6": "afgedc",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
  "-": "g",
  " ": "",
};

/* Afficheur sept segments, avec les segments éteints légèrement visibles. */
function digits(
  g: Ctx,
  value: string,
  right: number,
  cy: number,
  height: number,
  on: string,
  off: string,
) {
  const hh = height / 2;
  const w = height * 0.52;
  const s = height * 0.115;
  let x = right;
  g.save();
  g.transform(1, 0, -0.1, 1, cy * 0.1, 0);
  for (const ch of [...value].reverse()) {
    if (ch === "." || ch === ",") {
      g.fillStyle = on;
      g.beginPath();
      g.arc(x - s * 0.1, cy + hh - s * 0.5, s * 0.62, 0, Math.PI * 2);
      g.fill();
      x -= s * 0.6;
      continue;
    }
    const l = x - w;
    const seg = (id: string, x0: number, y0: number, horizontal: boolean, len: number) => {
      g.fillStyle = SEGMENTS[ch]?.includes(id) ? on : off;
      const m = s / 2;
      g.beginPath();
      if (horizontal) {
        [
          [0, 0],
          [m, -m],
          [len - m, -m],
          [len, 0],
          [len - m, m],
          [m, m],
        ].forEach(([a, b], i) => (i ? g.lineTo(x0 + a, y0 + b) : g.moveTo(x0 + a, y0 + b)));
      } else {
        [
          [0, 0],
          [m, m],
          [m, len - m],
          [0, len],
          [-m, len - m],
          [-m, m],
        ].forEach(([a, b], i) => (i ? g.lineTo(x0 + a, y0 + b) : g.moveTo(x0 + a, y0 + b)));
      }
      g.fill();
    };
    const e = s * 0.12;
    const L = w - s;
    const V = hh - s / 2;
    const a = l + s / 2;
    const yt = cy - hh + s / 2;
    seg("a", a + e, yt, true, L - 2 * e);
    seg("g", a + e, cy, true, L - 2 * e);
    seg("d", a + e, cy + hh - s / 2, true, L - 2 * e);
    seg("f", a, yt + e, false, V - 2 * e);
    seg("b", a + L, yt + e, false, V - 2 * e);
    seg("e", a, cy + e, false, V - 2 * e);
    seg("c", a + L, cy + e, false, V - 2 * e);
    x -= w + s * 1.05;
  }
  g.restore();
}

const readout =
  (
    value: (t: number) => string,
    unit: string,
    on: string,
    off: string,
    extra?: (g: Ctx, w: number, h: number, t: number) => void,
  ): Draw =>
  (g, w, h, t) => {
    g.fillStyle = "#070807";
    g.fillRect(0, 0, w, h);
    digits(g, value(t), w * 0.79, h * 0.52, h * 0.66, on, off);
    text(g, unit, w * 0.9, h * 0.68, h * 0.24, on, "center", SANS, 700);
    extra?.(g, w, h, t);
  };

const drawMeter: Draw = (g, w, h, t) => {
  const ink = "#1b231d";
  g.fillStyle = "#b9c7ae";
  g.fillRect(0, 0, w, h);
  text(g, "AUTO", w * 0.05, h * 0.13, h * 0.12, ink, "left", SANS, 700);
  text(g, "DC", w * 0.3, h * 0.13, h * 0.12, ink, "left", SANS, 700);
  text(g, "TRUE RMS", w * 0.95, h * 0.13, h * 0.1, ink, "right", SANS, 700);
  digits(
    g,
    (12.483 + Math.sin(t * 0.5) * 0.004).toFixed(3),
    w * 0.84,
    h * 0.49,
    h * 0.5,
    ink,
    "#b0bea5",
  );
  text(g, "V", w * 0.93, h * 0.62, h * 0.24, ink, "center", SANS, 700);
  g.fillStyle = ink;
  for (let i = 0; i <= 40; i++) {
    const x = w * 0.05 + (i * w * 0.9) / 40;
    g.fillRect(x, h * 0.93, 1.5, -(i % 10 ? h * 0.03 : h * 0.06));
    if (i < 25) g.fillRect(x, h * 0.86, (w * 0.9) / 40 - 2, -h * 0.05);
  }
};

/* Écran du poste informatique : routage du circuit posé sur l'établi. */
const drawMonitor: Draw = (g, w, h) => {
  g.fillStyle = "#14181f";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#1f252e";
  g.fillRect(0, 0, w, 34);
  g.fillRect(0, 34, 44, h);
  g.fillRect(w - 268, 34, 268, h);
  text(g, "pwr-ctrl.pcb  —  Éditeur de circuit", 58, 18, 16, "#d5dce4", "left", SANS);
  ["Fichier", "Édition", "Routage", "Contrôle"].forEach((s, i) =>
    text(g, s, 420 + i * 86, 18, 15, "#8a96a3", "left", SANS),
  );
  for (let i = 0; i < 11; i++) {
    g.fillStyle = i === 3 ? "#2d6cdf" : "#2b333e";
    g.beginPath();
    g.roundRect(9, 48 + i * 40, 26, 26, 5);
    g.fill();
  }
  g.save();
  g.beginPath();
  g.rect(44, 34, w - 312, h - 60);
  g.clip();
  g.fillStyle = "#262c36";
  for (let x = 54; x < w - 268; x += 20)
    for (let y = 44; y < h - 26; y += 20) g.fillRect(x, y, 1.6, 1.6);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const X = 96;
  const Y = 84;
  const W = w - 412;
  const H = h - 164;
  g.fillStyle = "#10241c";
  g.strokeStyle = "#d9c65a";
  g.lineWidth = 2.5;
  g.beginPath();
  g.roundRect(X, Y, W, H, 14);
  g.fill();
  g.stroke();
  const route = (color: string, n: number, width: number) => {
    for (let i = 0; i < n; i++) {
      let x = X + 30 + rnd() * (W - 60);
      let y = Y + 30 + rnd() * (H - 60);
      const pts: [number, number][] = [[x, y]];
      for (let k = 0; k < 3; k++) {
        const a = (Math.floor(rnd() * 8) * Math.PI) / 4;
        const l = 24 + rnd() * 80;
        x = Math.min(X + W - 16, Math.max(X + 16, x + Math.cos(a) * l));
        y = Math.min(Y + H - 16, Math.max(Y + 16, y + Math.sin(a) * l));
        pts.push([x, y]);
      }
      polyline(g, pts, color, width);
      g.fillStyle = "#c9b26a";
      for (const [px, py] of [pts[0], pts[3]]) {
        g.beginPath();
        g.arc(px, py, 5, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#14181f";
        g.beginPath();
        g.arc(px, py, 2.2, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#c9b26a";
      }
    }
  };
  route("#2f62b8", 15, 3);
  route("#c2413a", 15, 3);
  route("#c2413a", 2, 8);
  const chip = (cx: number, cy: number, s: number, n: number, name: string) => {
    g.fillStyle = "#b8463f";
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * ((s * 0.86) / n);
      for (const k of [-1, 1]) {
        g.fillRect(cx + o - 2, cy + k * (s / 2 + 7) - 6, 4, 12);
        g.fillRect(cx + k * (s / 2 + 7) - 6, cy + o - 2, 12, 4);
      }
    }
    g.fillStyle = "#14241d";
    g.strokeStyle = "#e9eee9";
    g.lineWidth = 1.6;
    g.fillRect(cx - s / 2, cy - s / 2, s, s);
    g.strokeRect(cx - s / 2, cy - s / 2, s, s);
    text(g, name, cx, cy, 16, "#e9eee9", "center");
  };
  chip(X + W * 0.38, Y + H * 0.47, 104, 14, "U1");
  chip(X + W * 0.66, Y + H * 0.33, 54, 4, "U2");
  chip(X + W * 0.68, Y + H * 0.67, 54, 4, "U3");
  for (let i = 0; i < 20; i++)
    for (let r = 0; r < 2; r++) {
      g.fillStyle = "#c9b26a";
      g.beginPath();
      g.arc(X + 60 + i * 19, Y + H - 44 + r * 19, 6.4, 0, Math.PI * 2);
      g.fill();
    }
  g.restore();
  text(g, "Couches", w - 252, 58, 17, "#d5dce4", "left", SANS, 600);
  [
    ["#c2413a", "F.Cu"],
    ["#2f62b8", "B.Cu"],
    ["#e9eee9", "F.Silkscreen"],
    ["#d9c65a", "Edge.Cuts"],
    ["#7a4fa8", "F.Mask"],
    ["#3f8f8a", "B.Mask"],
  ].forEach(([c, s], i) => {
    g.fillStyle = c;
    g.fillRect(w - 252, 80 + i * 30, 16, 16);
    text(g, s, w - 226, 89 + i * 30, 15, "#a9b4c0");
  });
  text(g, "Propriétés", w - 252, 296, 17, "#d5dce4", "left", SANS, 600);
  [
    ["Référence", "U1"],
    ["Valeur", "STM32G071"],
    ["Boîtier", "LQFP-48"],
    ["Piste", "0,25 mm"],
    ["Isolement", "0,20 mm"],
  ].forEach(([a, b], i) => {
    text(g, a, w - 252, 326 + i * 28, 15, "#7f8b98", "left", SANS);
    text(g, b, w - 16, 326 + i * 28, 15, "#d5dce4", "right");
  });
  g.fillStyle = "#18452f";
  g.beginPath();
  g.roundRect(w - 252, 486, 236, 44, 6);
  g.fill();
  text(g, "✓ DRC : 0 erreur", w - 134, 508, 16, "#7ee2a8", "center", SANS, 600);
  g.fillStyle = "#1f252e";
  g.fillRect(0, h - 26, w, 26);
  text(
    g,
    "X 148,20   Y 92,75 mm     Grille 0,25     Pistes 212     Vias 64",
    58,
    h - 13,
    14,
    "#8a96a3",
  );
};

type Spec = { w: number; h: number; draw: Draw; live: number; glow: number };

const RED = ["#ff4a36", "#2a0d0a"] as const;
const GREEN = ["#49ff9a", "#0b2417"] as const;
const AMBER = ["#ffb03b", "#2a1b08"] as const;

const status = (label: string, color: string) => (g: Ctx, w: number, h: number) =>
  text(g, label, w * 0.9, h * 0.26, h * 0.15, color, "center", SANS, 700);

const SPECS: Partial<Record<Kind, Record<string, Spec>>> = {
  scope: { screen: { w: 1024, h: 594, draw: drawScope, live: 0.1, glow: 1.15 } },
  psu: {
    screen: {
      w: 384,
      h: 190,
      draw: readout((t) => (12 + Math.sin(t * 0.7) * 0.008).toFixed(2), "V", ...GREEN),
      live: 0.5,
      glow: 1.5,
    },
    screenB: {
      w: 384,
      h: 190,
      draw: readout((t) => (0.482 + Math.sin(t * 1.3) * 0.004).toFixed(3), "A", ...RED),
      live: 0.5,
      glow: 1.5,
    },
  },
  solder: {
    screen: {
      w: 384,
      h: 167,
      draw: readout(
        (t) => `${Math.round(350 + Math.sin(t) * 1.4)}`,
        "°C",
        ...AMBER,
        status("PRÊT", GREEN[0]),
      ),
      live: 0.5,
      glow: 1.5,
    },
  },
  hotair: {
    screen: {
      w: 384,
      h: 200,
      draw: readout((t) => `${Math.round(320 + Math.sin(t * 0.8) * 1.6)}`, "°C", ...RED),
      live: 0.5,
      glow: 1.5,
    },
    screenB: { w: 384, h: 200, draw: readout(() => "45", "L/m", ...GREEN), live: 0, glow: 1.5 },
  },
  meter: { screen: { w: 384, h: 202, draw: drawMeter, live: 0.4, glow: 0.42 } },
  monitor: { screen: { w: 1280, h: 720, draw: drawMonitor, live: 0, glow: 1 } },
};

export type Screen = { material: THREE.MeshStandardMaterial; tick: (t: number) => void };

const cache = new Map<string, Screen>();

export function screenFor(kind: Kind, slot: string): Screen | null {
  const spec = SPECS[kind]?.[slot];
  if (!spec) return null;
  const key = `${kind}:${slot}`;
  const known = cache.get(key);
  if (known) return known;
  const canvas = document.createElement("canvas");
  canvas.width = spec.w;
  canvas.height = spec.h;
  const g = canvas.getContext("2d");
  if (!g) return null;
  spec.draw(g, spec.w, spec.h, 0);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.flipY = false;
  map.anisotropy = 8;
  const material = new THREE.MeshStandardMaterial({
    name: slot,
    color: "#0a0c0d",
    emissive: "#ffffff",
    emissiveMap: map,
    emissiveIntensity: spec.glow,
    roughness: 0.16,
    metalness: 0,
  });
  let last = 0;
  const tick = (t: number) => {
    if (!spec.live || t - last < spec.live) return;
    last = t;
    spec.draw(g, spec.w, spec.h, t);
    map.needsUpdate = true;
  };
  // Les polices web arrivent parfois après le premier dessin.
  void document.fonts?.ready.then(() => {
    spec.draw(g, spec.w, spec.h, last);
    map.needsUpdate = true;
  });
  const screen = { material, tick };
  cache.set(key, screen);
  return screen;
}
