import type { Item, Kind } from "./data";

type BoxDef = { w: number; d: number; h: number; ox: number; oy: number; oz: number };

const one = (w: number, d: number, h: number, oy = h / 2): BoxDef[] => [
  { w, d, h, ox: 0, oy, oz: 0 },
];

const BODIES: Record<Kind, BoxDef[]> = {
  deskL: [
    { w: 1.8, d: 0.72, h: 0.74, ox: 0, oy: 0.37, oz: 0 },
    { w: 0.62, d: 1.05, h: 0.74, ox: 0.59, oy: 0.37, oz: 0.72 },
  ],
  deskStraight: one(1.6, 0.75, 0.74),
  deskGaming: one(1.6, 0.78, 0.74),
  chair: one(0.6, 0.58, 1.04),
  microscope: one(0.24, 0.5, 0.48),
  solder: one(0.28, 0.22, 0.22),
  hotair: one(0.24, 0.2, 0.24),
  scope: one(0.4, 0.28, 0.22),
  psu: one(0.3, 0.26, 0.16),
  meter: one(0.12, 0.16, 0.18),
  drawers: one(0.46, 0.38, 0.9),
  fume: one(0.24, 0.18, 0.35),
  lamp: one(0.2, 0.2, 0.9),
  pegTools: one(1.05, 0.05, 0.85, 1.35),
  helping: one(0.16, 0.12, 0.16),
  breadboard: one(0.18, 0.12, 0.04),
  monitor: one(0.54, 0.2, 0.46),
  pc: one(0.22, 0.46, 0.48),
  keyboard: one(0.6, 0.18, 0.05),
  bins: one(0.36, 0.16, 0.16),
  spool: one(0.08, 0.06, 0.06),
  powerstrip: one(0.34, 0.08, 0.05),
  glasses: one(0.12, 0.08, 0.05),
  shelf: one(0.88, 0.38, 1.5),
  extinguisher: one(0.16, 0.16, 0.5),
  logic: one(0.14, 0.12, 0.05),
  flux: one(0.04, 0.04, 0.16),
  pump: one(0.05, 0.05, 0.2),
  wick: one(0.08, 0.06, 0.03),
  ipa: one(0.07, 0.07, 0.18),
  pcb: one(0.13, 0.09, 0.02),
};

export function bodyBoxes(kind: Kind) {
  return BODIES[kind];
}

const DESKS = new Set<Kind>(["deskL", "deskStraight", "deskGaming"]);

export function snapHeight(item: Item, others: Item[]): number {
  const surfaces = [0];
  for (const other of others) {
    if (other.id === item.id || !DESKS.has(other.kind)) continue;
    const dx = item.position[0] - other.position[0];
    const dz = item.position[2] - other.position[2];
    const reach = other.kind === "deskL" ? 1.15 : 0.9;
    if (Math.hypot(dx, dz) < reach) {
      surfaces.push(0.78, 1.2);
    }
  }
  let best = surfaces[0];
  let dist = Math.abs(item.position[1] - best);
  for (const y of surfaces) {
    const d = Math.abs(item.position[1] - y);
    if (d < dist) {
      best = y;
      dist = d;
    }
  }
  return best;
}

const WALLS: Item[] = [
  { id: "wall-n", kind: "deskStraight", position: [0, 0, -3.28], rotationY: 0 },
  { id: "wall-s", kind: "deskStraight", position: [0, 0, 3.28], rotationY: 0 },
  { id: "wall-w", kind: "deskStraight", position: [-4.28, 0, 0], rotationY: Math.PI / 2 },
  { id: "wall-e", kind: "deskStraight", position: [4.28, 0, 0], rotationY: Math.PI / 2 },
];

const WALL_BOX: BoxDef = { w: 8.7, d: 0.2, h: 2.8, ox: 0, oy: 1.4, oz: 0 };

type OBB = { cx: number; cz: number; yaw: number; hw: number; hd: number; y0: number; y1: number };

function obbs(item: Item, boxes: BoxDef[]): OBB[] {
  const cos = Math.cos(item.rotationY);
  const sin = Math.sin(item.rotationY);
  return boxes.map((box) => {
    const y0 = item.position[1] + box.oy - box.h / 2;
    return {
      cx: item.position[0] + box.ox * cos + box.oz * sin,
      cz: item.position[2] - box.ox * sin + box.oz * cos,
      yaw: item.rotationY,
      hw: box.w / 2,
      hd: box.d / 2,
      y0,
      y1: y0 + box.h,
    };
  });
}

function itemObbs(item: Item) {
  return obbs(item, BODIES[item.kind]);
}

function yOverlap(a: OBB, b: OBB) {
  return a.y1 > b.y0 + 0.03 && b.y1 > a.y0 + 0.03;
}

function overlap2d(a: OBB, b: OBB) {
  if (!yOverlap(a, b)) return false;
  const axes = [a.yaw, a.yaw + Math.PI / 2, b.yaw, b.yaw + Math.PI / 2];
  for (const ang of axes) {
    const ax = Math.cos(ang);
    const az = -Math.sin(ang);
    const dist = Math.abs((b.cx - a.cx) * ax + (b.cz - a.cz) * az);
    if (proj(a, ax, az) + proj(b, ax, az) <= dist) return false;
  }
  return true;
}

function proj(o: OBB, ax: number, az: number) {
  const cos = Math.cos(o.yaw);
  const sin = Math.sin(o.yaw);
  return o.hw * Math.abs(cos * ax - sin * az) + o.hd * Math.abs(sin * ax + cos * az);
}

function insideRoom(o: OBB) {
  const cos = Math.cos(o.yaw);
  const sin = Math.sin(o.yaw);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const x = o.cx + sx * o.hw * cos + sz * o.hd * sin;
      const z = o.cz - sx * o.hw * sin + sz * o.hd * cos;
      if (Math.abs(x) > 4.13 || Math.abs(z) > 3.13) return false;
    }
  }
  return true;
}

function wallObbs() {
  return WALLS.flatMap((wall) => obbs(wall, [WALL_BOX]));
}

export function penalty(item: Item, others: Item[]) {
  let n = 0;
  const mine = itemObbs(item);
  for (const box of mine) if (!insideRoom(box)) n += 5;
  for (const other of others) {
    if (other.id === item.id) continue;
    for (const a of mine) for (const b of itemObbs(other)) if (overlap2d(a, b)) n += 1;
  }
  for (const a of mine) for (const b of wallObbs()) if (overlap2d(a, b)) n += 1;
  return n;
}

const PLAYER_R = 0.2;

function circleHits(x: number, z: number, box: OBB) {
  if (1.62 < box.y0 + 0.03 || box.y1 < 0.05) return false;
  const cos = Math.cos(box.yaw);
  const sin = Math.sin(box.yaw);
  const dx = x - box.cx;
  const dz = z - box.cz;
  const lx = dx * cos + dz * sin;
  const lz = -dx * sin + dz * cos;
  const cx = Math.max(-box.hw, Math.min(box.hw, lx));
  const cz = Math.max(-box.hd, Math.min(box.hd, lz));
  const ex = lx - cx;
  const ez = lz - cz;
  return ex * ex + ez * ez < PLAYER_R * PLAYER_R;
}

export function playerBlocked(x: number, z: number, items: Item[]) {
  for (const item of items)
    for (const box of itemObbs(item)) if (circleHits(x, z, box)) return true;
  for (const box of wallObbs()) if (circleHits(x, z, box)) return true;
  return false;
}

export function slide(x: number, z: number, nx: number, nz: number, items: Item[]) {
  if (!playerBlocked(nx, nz, items)) return { x: nx, z: nz };
  if (!playerBlocked(nx, z, items)) return { x: nx, z };
  if (!playerBlocked(x, nz, items)) return { x, z: nz };
  return { x, z };
}

export function freeSpot(items: Item[], kind: Kind, y: number): [number, number, number] {
  for (let i = 0; i < 48; i++) {
    const position: [number, number, number] = [
      -2.4 + (i % 8) * 0.6,
      y,
      1.7 - Math.floor(i / 8) * 0.55,
    ];
    const trial: Item = { id: "spawn", kind, position, rotationY: 0 };
    if (penalty(trial, items) === 0 && !playerBlocked(position[0], position[2] + 0.7, items))
      return position;
  }
  return [0, y, 1.6];
}
