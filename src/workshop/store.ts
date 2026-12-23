import { create } from "zustand";
import { CATALOG, presetBeginner, presetIdeal, type Hand, type Item, type Kind } from "./data";
import { freeSpot, penalty, snapHeight } from "./physics";

export type Mode = "arrange" | "visit" | "cinema";
export type Gizmo = "translate" | "rotate";

const KEY = "atelier-elec-v2";

function uid(kind: string) {
  return `${kind}-${Math.random().toString(36).slice(2, 8)}`;
}

function load(): { items: Item[]; hand: Hand } {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { items: presetIdeal(), hand: "right" };
    const parsed = JSON.parse(raw) as { items?: Item[]; hand?: Hand };
    if (!Array.isArray(parsed.items) || parsed.items.length === 0) return { items: presetIdeal(), hand: "right" };
    return { items: parsed.items, hand: parsed.hand === "left" ? "left" : "right" };
  } catch {
    return { items: presetIdeal(), hand: "right" };
  }
}

type State = {
  items: Item[];
  selectedId: string | null;
  hoveredId: string | null;
  mode: Mode;
  gizmo: Gizmo;
  hand: Hand;
  past: Item[][];
  joy: { x: number; y: number };
  catalogOpen: boolean;
  select: (id: string | null) => void;
  setHovered: (id: string | null) => void;
  setMode: (mode: Mode) => void;
  setGizmo: (gizmo: Gizmo) => void;
  setHand: (hand: Hand) => void;
  setCatalogOpen: (open: boolean) => void;
  setJoy: (joy: { x: number; y: number }) => void;
  commit: (id: string, position: [number, number, number], rotationY: number) => void;
  nudge: (id: string, position: [number, number, number]) => void;
  add: (kind: Kind) => void;
  remove: (id: string) => void;
  duplicate: (id: string) => void;
  applyPreset: (name: "ideal" | "beginner" | "empty") => void;
  mirror: () => void;
  undo: () => void;
  replaceAll: (items: Item[]) => void;
};

const initial = load();

export const useWorkshop = create<State>((set) => ({
  items: initial.items,
  selectedId: null,
  hoveredId: null,
  mode: "arrange",
  gizmo: "translate",
  hand: initial.hand,
  past: [],
  joy: { x: 0, y: 0 },
  catalogOpen: false,
  select: (id) => set({ selectedId: id }),
  setHovered: (id) => set((s) => (s.hoveredId === id ? s : { hoveredId: id })),
  setMode: (mode) =>
    set((s) => ({
      mode,
      hoveredId: null,
      selectedId: mode === "visit" ? null : s.selectedId,
    })),
  setGizmo: (gizmo) => set({ gizmo }),
  setHand: (hand) => set({ hand }),
  setCatalogOpen: (catalogOpen) => set({ catalogOpen }),
  setJoy: (joy) => set({ joy }),
  commit: (id, position, rotationY) =>
    set((s) => {
      const current = s.items.find((it) => it.id === id);
      const snapped: [number, number, number] = current
        ? [position[0], snapHeight({ ...current, position }, s.items), position[2]]
        : position;
      return {
        past: [...s.past, s.items].slice(-30),
        items: s.items.map((it) => (it.id === id ? { ...it, position: snapped, rotationY } : it)),
      };
    }),
  nudge: (id, position) =>
    set((s) => {
      const current = s.items.find((it) => it.id === id);
      if (!current) return s;
      const trial = { ...current, position };
      const others = s.items.filter((it) => it.id !== id);
      if (penalty(trial, others) > penalty(current, others)) return s;
      return {
        past: [...s.past, s.items].slice(-30),
        items: s.items.map((it) => (it.id === id ? { ...it, position } : it)),
      };
    }),
  add: (kind) =>
    set((s) => {
      const spec = CATALOG.find((c) => c.kind === kind)!;
      const item: Item = {
        id: uid(kind),
        kind,
        position: freeSpot(s.items, kind, spec.spawnY),
        rotationY: 0,
      };
      return { past: [...s.past, s.items].slice(-30), items: [...s.items, item], selectedId: item.id };
    }),
  remove: (id) =>
    set((s) => ({
      past: [...s.past, s.items].slice(-30),
      items: s.items.filter((it) => it.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),
  duplicate: (id) =>
    set((s) => {
      const src = s.items.find((it) => it.id === id);
      if (!src) return s;
      const copy: Item = {
        ...src,
        id: uid(src.kind),
        position: [src.position[0] + 0.35, src.position[1], src.position[2] + 0.35],
      };
      return { past: [...s.past, s.items].slice(-30), items: [...s.items, copy], selectedId: copy.id };
    }),
  applyPreset: (name) =>
    set((s) => ({
      past: [...s.past, s.items].slice(-30),
      selectedId: null,
      items: name === "ideal" ? presetIdeal() : name === "beginner" ? presetBeginner() : [],
    })),
  mirror: () =>
    set((s) => ({
      past: [...s.past, s.items].slice(-30),
      hand: "left",
      items: s.items.map((it) => ({
        ...it,
        position: [-it.position[0], it.position[1], it.position[2]] as [number, number, number],
        rotationY: -it.rotationY,
      })),
    })),
  undo: () =>
    set((s) => {
      const prev = s.past[s.past.length - 1];
      if (!prev) return s;
      return { past: s.past.slice(0, -1), items: prev, selectedId: null };
    }),
  replaceAll: (items) => set((s) => ({ past: [...s.past, s.items].slice(-30), items, selectedId: null })),
}));

useWorkshop.subscribe((s, prev) => {
  if (s.items !== prev.items || s.hand !== prev.hand) {
    localStorage.setItem(KEY, JSON.stringify({ items: s.items, hand: s.hand }));
  }
});
