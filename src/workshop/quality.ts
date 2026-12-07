import { create } from "zustand";

export type Quality = "high" | "low";

const KEY = "atelier-elec-quality";

function detect(): Quality {
  if (typeof navigator === "undefined") return "high";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent);
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  if (mobile || cores <= 4 || memory <= 4) return "low";
  return "high";
}

function load(): Quality {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "high" || saved === "low") return saved;
  } catch {
    /* private mode */
  }
  return detect();
}

type QualityState = {
  quality: Quality;
  setQuality: (quality: Quality) => void;
  toggle: () => void;
};

export const useQuality = create<QualityState>((set, get) => ({
  quality: load(),
  setQuality: (quality) => {
    try {
      localStorage.setItem(KEY, quality);
    } catch {
      /* private mode */
    }
    set({ quality });
  },
  toggle: () => get().setQuality(get().quality === "high" ? "low" : "high"),
}));
