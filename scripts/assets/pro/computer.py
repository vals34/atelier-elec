"""Poste informatique."""
import math
from mathutils import Vector
from kit import *
from bench import fan_blades, grille

def monitor():
    W, H = .54, .312; cy = .30
    prism(rrect(.24, .19, .014, 5), .008, "frame", T(0, 0, -.02) @ R("x", -90), r=.002, seg=3); prism(rrect(.05, .03, .01, 5), .3, "frame", T(0, .006, -.075) @ R("x", -90), r=.002); rbox((0, cy, -.045), (.09, .09, .05), "ink", .006, 3)
    prism(rrect(W, H, .006, 4), .012, "ink", T(0, cy, -.012), r=.002, seg=2); prism(rrect(W * .7, H * .66, .03, 6), .02, "ink", T(0, cy, -.031), r=.008, seg=3)
    quad((0, cy + .004, .0004), W - .014, (W - .014) * 9 / 16, "screen"); rbox((0, cy - H / 2 + .0045, .0006), (.03, .003, .0006), "shellGrey", 0); led((W / 2 - .02, cy - H / 2 + .005, .0002), r=.0012)
    vents((0, cy + .07, 0), .2, 8, .006, .003, M=T(0, 0, -.0312) @ R("y", 180)); tube([(0, cy - .06, -.035), (.01, .14, -.1), (.0, .03, -.1), (.04, .004, -.14)], .004, "ink")

def keyboard():
    K = R("x", 4); prism(rrect(.362, .132, .008, 4), .014, "ink", T(-.09, .003, 0) @ K @ R("x", -90), r=.003, seg=2); u = .019; rows = ([1] * 13 + [2], [1.5] + [1] * 12 + [1.5], [1.75] + [1] * 11 + [2.25], [2.25] + [1] * 10 + [2.75], [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25])
    def key(x, z, w, m, row): h = .0075 + .0006 * abs(row - 2); prism(rrect(w - .0022, u - .0022, .002, 2), h, m, T(-.09, .0165, 0) @ K @ T(x, 0, z) @ R("x", -90), r=.0016, seg=1)
    for r, ks in enumerate(rows):
        x = -.169
        for i, k in enumerate(ks): key(x + k * u / 2, -.028 + r * u, k * u, "orange" if (r == 0 and i == 0) or (r == 2 and i == len(ks) - 1) else ("shellDark" if k > 1.2 and k < 6 else "shell"), r); x += k * u
    for i in range(13): key(-.169 + u / 2 + i * (15 * u - u) / 12 , -.052, u * .95, "shellDark" if i % 5 else "shellGrey", 0)
    for r in range(4): key(.13, -.028 + r * u, u, "shellDark", r)
    for i, (a, b) in enumerate(((0, 0),)): key(.151, -.028, u, "shellDark", 0)
    tube([(-.09, .012, -.066), (-.09, .006, -.085), (-.05, .003, -.11), (.0, .003, -.13)], .0022, "ink")
    # souris et tapis
    prism(rrect(.2, .17, .008, 4), .003, "inkSoft", T(.21, 0, .005) @ R("x", -90), r=.001)
    cushion(.063, .044, .112, "ink", T(.21, .012, .008), e=.75, bend=lambda x, y, z: (x * (1 - .1 * math.cos(z * 40) + .06), max(y, -.0085) * (1 - (z - .01) * 3 if y > 0 else 1), z), n=(32, 16)); cyl((.2075, .0275, -.026), (.2125, .0275, -.026), .0075, "shellGrey", 20); rbox((.21, .0338, -.012), (.0012, .002, .05), "shellDark", 0); tube([(.21, .014, -.046), (.21, .006, -.07), (.19, .004, -.1), (.15, .003, -.13)], .0016, "ink")

def pc():
    W, H, D = .215, .46, .45; rbox((0, .02, 0), (W - .02, .02, D - .03), "ink", .003); [rbox((s * .08, .006, t * .17), (.03, .012, .06), "rubber", .003) for s in (-1, 1) for t in (-1, 1)]
    t = .004; y0 = .03; cy = y0 + (H - y0) / 2; h = H - y0
    rbox((0, y0 + .002, 0), (W, .006, D), "frame", .001); rbox((0, H - .003, 0), (W, .006, D), "frame", .001); rbox((-W / 2 + t / 2, cy, 0), (t, h, D), "frame", .001); rbox((0, cy, -D / 2 + .003), (W, h, .006), "frame", .001)
    rbox((W / 2 - .001, cy, 0), (.003, h - .008, D - .008), "glass", .0008, 1); [rbox((W / 2 - .002, cy, s * (D / 2 - .006)), (.006, h, .012), "frame", .001) for s in (-1, 1)]
    prism(rrect(W, h, .006, 3), .012, "frame", T(0, cy, D / 2 - .012), r=.002, hole=rrect(W - .034, h - .04, .02, 4)); quad((0, cy, D / 2 - .013), W - .03, h - .036, "ink")
    # ventilateurs en façade
    for i in range(3):
        c = (0, y0 + .078 + i * .134, D / 2 - .006); prism(ngon(.062, 40), .003, "rgb", T(c[0], c[1], c[2] - .006), r=.0008, hole=ngon(.0585, 40)); keep(fan_blades((c[0], c[1], c[2] - .001), .056, "shellDark", 9), f"keep_blade{i}"); grille((c[0], c[1], c[2] + .005), .062, "ink")
    # intérieur : carte mère, ventirad, carte graphique, câbles
    x = -W / 2 + .012; rbox((x, .27, -.05), (.003, .3, .24), "pcbGreen", .0005, 1); rbox((x + .035, .33, -.06), (.06, .11, .1), "tin", .001, 1); [rbox((x + .035, .285 + i * .0085, -.06), (.066, .0016, .104), "chrome", 0) for i in range(11)]; rbox((x + .072, .33, -.06), (.02, .115, .115), "ink", .004)
    prism(ngon(.052, 36), .003, "rgb", T(x + .083, .33, -.06) @ R("y", 90), r=.0006, hole=ngon(.047, 36)); [rbox((x + .017, .33, .02 + i * .012), (.032, .12, .005), "ink", .001) for i in range(4)]; [rbox((x + .034, .33, .02 + i * .012), (.003, .12, .0055), "rgb", .0005, 1) for i in range(4)]
    rbox((x + .06, .2, -.03), (.1, .036, .28), "shellDark", .004, 3); rbox((x + .111, .2, -.03), (.002, .008, .2), "rgb", .0004, 1); rbox((-.005, .075, -.02), (W - .02, .08, D - .06), "ink", .003); rbox((.08, .078, 0), (.03, .012, .1), "paper", 0)
    for i in range(6): tube([(x + .02, .25 - i * .004, .12), (x + .05, .22, .15 + i * .003), (x + .04, .12, .15 + i * .004)], .002, "inkSoft", 6)
    for i in range(12): rbox((0, H + .0004, -.15 + i * .018), (W - .06, .0012, .008), "ink", .0004, 1)
    lathe([(0, 0), (.007, 0), (.007, .002), (.006, .0028), (0, .0028)], "chrome", T(-.07, H, .19), 24); [rbox((-.03 + i * .025, H + .0003, .19), (.013, .001, .006), "blue" if i < 2 else "ink", .0003, 1) for i in range(3)]

ALL = dict(monitor=monitor, keyboard=keyboard, pc=pc)
