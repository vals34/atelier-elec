#!/usr/bin/env python3
"""Tileable PBR textures for the electronics workshop. Original, generated."""

from __future__ import annotations

import math
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[2] / "public" / "textures"


def noise(h: int, w: int, seed: int, octaves: int = 4) -> np.ndarray:
    rng = np.random.default_rng(seed)
    acc = np.zeros((h, w), np.float32)
    amp = 1.0
    total = 0.0
    for i in range(octaves):
        gh = max(2, h // (2 ** (octaves - i)))
        gw = max(2, w // (2 ** (octaves - i)))
        grid = rng.random((gh, gw)).astype(np.float32)
        img = np.array(Image.fromarray(grid, mode="F").resize((w, h), Image.Resampling.BICUBIC))
        acc += img * amp
        total += amp
        amp *= 0.5
    return acc / total


def fbm(h: int, w: int, seed: int) -> np.ndarray:
    return noise(h, w, seed, 5)


def to_u8(img: np.ndarray) -> np.ndarray:
    return np.clip(img * 255.0 + 0.5, 0, 255).astype(np.uint8)


def save_rgb(path: Path, rgb: np.ndarray) -> None:
    Image.fromarray(to_u8(rgb), "RGB").save(path, "WEBP", quality=78, method=6)


def save_gray(path: Path, g: np.ndarray) -> None:
    Image.fromarray(to_u8(g), "L").save(path, "WEBP", quality=76, method=6)


def height_to_normal(height: np.ndarray, strength: float) -> np.ndarray:
    dy, dx = np.gradient(height.astype(np.float32))
    nx = -dx * strength
    ny = dy * strength
    nz = np.ones_like(height, np.float32)
    n = np.stack((nx, ny, nz), axis=-1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-8
    return n * 0.5 + 0.5


def wood(h: int, w: int, seed: int, tint: tuple[float, float, float]) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    n = fbm(h, w, seed)
    n2 = fbm(h, w, seed + 3)
    # Long, mostly straight grain. A few bands across the tile, not a zebra.
    phase = (ys / h) * 5.5 + (n - 0.5) * 0.85 + np.sin(xs / w * math.pi * 2.0) * 0.08
    grain = np.sin(phase * math.pi * 2.0)
    pores = np.sin(xs / w * math.pi * 2.0 * 18.0 + n2 * 3.0)
    lines = np.clip(grain * 0.5 + 0.5, 0, 1) ** 1.35
    base = np.array(tint, np.float32)
    dark = base * np.array([0.62, 0.5, 0.36], np.float32)
    color = dark + (base - dark) * (0.42 + 0.58 * lines[..., None])
    color *= 0.94 + n2[..., None] * 0.1
    color = np.clip(color + pores[..., None] * 0.025, 0, 1)
    height = 0.5 + grain * 0.1 + pores * 0.03 + (n - 0.5) * 0.05
    rough = np.clip(0.5 + (1 - lines) * 0.18 + (n2 - 0.5) * 0.05, 0.38, 0.82)
    return color, height_to_normal(height, 1.15), rough


def floor_tiles(h: int, w: int) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    tiles = 2
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    tx = (xs / w) * tiles
    ty = (ys / h) * tiles
    fx = np.minimum(tx - np.floor(tx), 1 - (tx - np.floor(tx)))
    fy = np.minimum(ty - np.floor(ty), 1 - (ty - np.floor(ty)))
    edge = np.minimum(fx, fy)
    grout_w = 0.055
    grout = np.clip((grout_w - edge) / grout_w, 0, 1)
    grout = grout**0.55
    speckle = fbm(h, w, 21)
    mottling = fbm(h, w, 22)
    tile_id = (np.floor(tx).astype(np.int32) * 13 + np.floor(ty).astype(np.int32) * 7) % 5
    variation = 0.92 + (tile_id.astype(np.float32) * 0.015)
    base = np.array([0.62, 0.60, 0.56], np.float32)
    color = base * variation[..., None]
    color *= 0.9 + speckle[..., None] * 0.16
    color = color * (1 - grout[..., None] * 0.72) + np.array([0.22, 0.21, 0.19]) * grout[..., None]
    color = np.clip(color + (mottling[..., None] - 0.5) * 0.03, 0, 1)
    height = (1 - grout) * 0.65 + speckle * 0.08
    rough = np.clip(0.72 + grout * 0.2 + speckle * 0.06, 0.55, 0.95)
    return color, height_to_normal(height, 3.2), rough


def plaster(h: int, w: int) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    fine = fbm(h, w, 4)
    broad = fbm(h, w, 5)
    stipple = fbm(h, w, 6)
    height = fine * 0.35 + broad * 0.15
    base = np.array([0.86, 0.84, 0.78], np.float32)
    color = base * (0.94 + stipple[..., None] * 0.08) + (broad[..., None] - 0.5) * 0.03
    color = np.clip(color, 0, 1)
    rough = np.clip(0.86 + fine * 0.08, 0.75, 0.98)
    return color, height_to_normal(height, 1.3), rough


def brushed_metal(h: int, w: int) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    streaks = fbm(h, w, 11)
    line = 0.5 + 0.5 * np.sin(ys * 0.85 + streaks * 6.0)
    scratch = np.clip(np.abs(fbm(h, w, 12) - 0.5) * 8, 0, 1)
    height = line * 0.25 + scratch * 0.15 + streaks * 0.05
    base = np.array([0.78, 0.80, 0.82], np.float32)
    color = base * (0.86 + line[..., None] * 0.18)
    color = np.clip(color - scratch[..., None] * 0.05, 0, 1)
    rough = np.clip(0.28 + (1 - line) * 0.18 + scratch * 0.1, 0.18, 0.55)
    return color, height_to_normal(height, 1.6), rough


def esd_mat(h: int, w: int) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    n = fbm(h, w, 30)
    n2 = fbm(h, w, 31)
    fiber = np.sin((np.mgrid[0:h, 0:w][1] * 0.4 + n * 20))
    height = n * 0.4 + np.abs(fiber) * 0.08
    base = np.array([0.05, 0.22, 0.13], np.float32)
    color = base * (0.75 + n2[..., None] * 0.45)
    color = np.clip(color + np.array([0.02, 0.05, 0.02]) * fiber[..., None], 0, 1)
    rough = np.clip(0.78 + n * 0.15, 0.7, 0.98)
    return color, height_to_normal(height, 2.0), rough


def fabric(h: int, w: int) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    weave = (np.sin(xs * 1.6) * np.sin(ys * 1.6)) * 0.5 + 0.5
    n = fbm(h, w, 40)
    height = weave * 0.3 + n * 0.15
    base = np.array([0.16, 0.20, 0.26], np.float32)
    color = np.clip(base * (0.8 + weave[..., None] * 0.35) + (n[..., None] - 0.5) * 0.03, 0, 1)
    rough = np.clip(0.84 + weave * 0.1, 0.75, 0.98)
    return color, height_to_normal(height, 2.2), rough


def rubber(h: int, w: int) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    n = fbm(h, w, 50)
    height = n * 0.5
    color = np.clip(np.array([0.09, 0.09, 0.1]) * (0.85 + n[..., None] * 0.3), 0, 1)
    rough = np.clip(0.88 + n * 0.08, 0.8, 0.98)
    return color, height_to_normal(height, 1.2), rough


def sky(h: int, w: int) -> np.ndarray:
    y = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    horizon = np.array([0.78, 0.84, 0.78], np.float32)
    zenith = np.array([0.45, 0.62, 0.78], np.float32)
    t = np.clip((1 - y) * 1.15, 0, 1)
    color = np.broadcast_to(horizon * (1 - t) + zenith * t, (h, w, 3)).copy()
    foliage = fbm(h, w, 60)[..., None]
    band = np.clip(1 - np.abs(y - 0.72) * 5.5, 0, 1)
    green = np.array([0.22, 0.38, 0.2], np.float32)
    leaves = green * (0.65 + foliage * 0.5)
    color = color * (1 - band * 0.72) + leaves * band * 0.72
    color += (fbm(h, w, 61)[..., None] - 0.5) * 0.025
    return np.clip(color, 0, 1)


def pegboard(h: int, w: int) -> tuple[np.ndarray, np.ndarray]:
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    step = w / 18
    cx = np.abs((xs % step) - step / 2)
    cy = np.abs((ys % step) - step / 2)
    dist = np.sqrt(cx**2 + cy**2)
    hole = np.clip((dist - step * 0.16) / (step * 0.05), 0, 1)
    n = fbm(h, w, 70)
    base = np.array([0.78, 0.8, 0.82], np.float32)
    color = base * (0.92 + n[..., None] * 0.1) * (0.35 + 0.65 * hole[..., None])
    color = np.clip(color, 0, 1)
    height = hole * 0.8 + n * 0.05
    return color, height_to_normal(height, 3.0)


def breadboard(h: int, w: int) -> np.ndarray:
    img = np.ones((h, w, 3), np.float32) * np.array([0.93, 0.93, 0.9])
    ys, xs = np.mgrid[0:h, 0:w]
    # hole grid
    step_x = max(3, w // 30)
    step_y = max(3, h // 18)
    hole = ((xs % step_x) < 2) & ((ys % step_y) < 2) & (xs > 8) & (xs < w - 8)
    # rails
    rail_top = (ys < h * 0.16) | (ys > h * 0.84)
    img[rail_top & (xs < w // 2)] = (0.7, 0.16, 0.14)
    img[rail_top & (xs >= w // 2)] = (0.12, 0.28, 0.62)
    img[hole] = (0.15, 0.15, 0.16)
    center = (ys > h * 0.46) & (ys < h * 0.54)
    img[center] = (0.75, 0.18, 0.16)
    return np.clip(img, 0, 1)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    specs: list[tuple[str, tuple[np.ndarray, np.ndarray, np.ndarray] | tuple[np.ndarray, np.ndarray]]] = []

    oak = wood(1024, 1024, 1, (0.72, 0.52, 0.30))
    dark = wood(512, 512, 8, (0.42, 0.26, 0.14))
    save_set("wood", *oak)
    save_set("wood_dark", *dark)
    save_set("floor", *floor_tiles(1024, 1024))
    save_set("wall", *plaster(512, 512))
    save_set("metal", *brushed_metal(512, 512))
    save_set("esd", *esd_mat(512, 512))
    save_set("fabric", *fabric(512, 512))
    save_set("rubber", *rubber(256, 256))
    peg_c, peg_n = pegboard(512, 512)
    save_rgb(OUT / "peg_albedo.webp", peg_c)
    save_rgb(OUT / "peg_normal.webp", peg_n)
    save_rgb(OUT / "sky.webp", sky(256, 512))
    save_rgb(OUT / "breadboard.webp", breadboard(256, 512))
    print(f"textures -> {OUT}")


def save_set(name: str, color: np.ndarray, normal: np.ndarray, rough: np.ndarray) -> None:
    save_rgb(OUT / f"{name}_albedo.webp", color)
    save_rgb(OUT / f"{name}_normal.webp", normal)
    save_gray(OUT / f"{name}_rough.webp", rough)


if __name__ == "__main__":
    main()
