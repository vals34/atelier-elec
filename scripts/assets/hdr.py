#!/usr/bin/env python3
"""Small indoor equirectangular HDR for metal reflections. Original, generated."""

from __future__ import annotations

import math
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parents[2] / "public" / "hdri" / "room.hdr"


def frexp_rgbe(rgb: np.ndarray) -> bytes:
    r = rgb[:, 0]
    g = rgb[:, 1]
    b = rgb[:, 2]
    m = np.maximum(np.maximum(r, g), b)
    out = np.zeros((rgb.shape[0], 4), np.uint8)
    ok = m > 1e-32
    # mantissa in [0.5, 1) * 256 -> [128, 256)
    exp = np.zeros_like(m)
    mant = np.zeros_like(m)
    exp[ok] = np.floor(np.log2(m[ok])) + 1
    mant[ok] = m[ok] / np.exp2(exp[ok]) * 256.0
    scale = np.zeros_like(m)
    scale[ok] = mant[ok] / m[ok]
    out[:, 0] = np.clip(r * scale, 0, 255).astype(np.uint8)
    out[:, 1] = np.clip(g * scale, 0, 255).astype(np.uint8)
    out[:, 2] = np.clip(b * scale, 0, 255).astype(np.uint8)
    out[:, 3] = np.clip(exp + 128, 0, 255).astype(np.uint8)
    out[~ok] = 0
    return out.tobytes()


def rle_scanline(raw: bytes, width: int) -> bytes:
    channels = [raw[c::4] for c in range(4)]
    out = bytearray([2, 2, (width >> 8) & 255, width & 255])
    for ch in channels:
        i = 0
        buf = bytes(ch)
        while i < width:
            run = 1
            while run < 127 and i + run < width and buf[i + run] == buf[i]:
                run += 1
            if run >= 3:
                out += bytes([128 + run, buf[i]])
                i += run
                continue
            dump = bytearray()
            while i < width and len(dump) < 127:
                if i + 2 < width and buf[i] == buf[i + 1] == buf[i + 2]:
                    break
                dump.append(buf[i])
                i += 1
            if not dump:
                out += bytes([128 + 1, buf[i]])
                i += 1
            else:
                out += bytes([len(dump)]) + dump
    return bytes(out)


def build(h: int = 256, w: int = 512) -> np.ndarray:
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    v = (ys + 0.5) / h
    u = (xs + 0.5) / w
    # latitude: 0 top (zenith) .. 1 bottom (nadir)
    elev = (0.5 - v) * math.pi
    az = (u - 0.5) * math.tau
    up = np.sin(elev)
    # room shell
    wall = np.array([0.55, 0.50, 0.42], np.float32)
    ceiling = np.array([0.95, 0.92, 0.84], np.float32)
    floor = np.array([0.08, 0.07, 0.06], np.float32)
    t_up = np.clip(up * 2.2, 0, 1)[..., None]
    t_down = np.clip(-up * 2.2, 0, 1)[..., None]
    rgb = wall * (1 - t_up - t_down) + ceiling * t_up + floor * t_down
    rgb = np.broadcast_to(rgb, (h, w, 3)).copy()
    # window: bright patch on the -X side (az ~ -pi/2), slightly above horizon
    window = np.exp(-((az + math.pi / 2) ** 2) / (0.18**2) - ((elev - 0.25) ** 2) / (0.22**2))
    sky = np.array([3.2, 3.6, 4.0], np.float32)
    rgb += sky * window[..., None]
    # ceiling panels
    panel = np.exp(-((az - 0.4) ** 2) / 0.08 - ((elev - 1.15) ** 2) / 0.02)
    panel += np.exp(-((az + 2.2) ** 2) / 0.08 - ((elev - 1.15) ** 2) / 0.02)
    rgb += np.array([6.0, 5.6, 4.6]) * panel[..., None]
    # soft bounce
    rgb += 0.15
    return rgb.astype(np.float32)


def main() -> None:
    h, w = 256, 512
    img = build(h, w)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    header = (
        b"#?RADIANCE\nFORMAT=32-bit_rle_rgbe\nEXPOSURE=1.0\n\n-Y %d +X %d\n" % (h, w)
    )
    body = bytearray()
    for y in range(h):
        raw = frexp_rgbe(img[y])
        body += rle_scanline(raw, w)
    OUT.write_bytes(header + body)
    print(f"hdr {OUT} {OUT.stat().st_size} bytes")


if __name__ == "__main__":
    main()
