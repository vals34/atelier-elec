"""Appareils de mesure et de soudure."""
import math
from mathutils import Matrix, Vector
from kit import *

def face(W, H, x0, y0, z):
    """Convertit les millimètres de la façade en position 3D."""
    return lambda x, y, dz=0: (x0 - W / 2000 + x / 1000, y0 + y / 1000, z + dz)

def scope():
    W, H, D = .376, .206, .122
    prism(rrect(W, H, .012), D, "shellDark", T(0, H / 2 + .012, -D / 2 - .012), r=.004, seg=3)
    prism(rrect(W + .006, H + .006, .013), .022, "shellDark", T(0, H / 2 + .012, D / 2 - .016), r=.005, seg=3)
    z = D / 2 + .0062; f = face(362, 192, 0, .012 + (H - .192) / 2, z); quad((0, .012 + H / 2, z), .362, .192, "panel:scope")
    # écran encastré
    cx, cy = 122, 110; c = f(cx, cy)
    prism(rrect(.222, .134, .006), .005, "ink", T(c[0], c[1], z - .001), hole=rrect(.206, .119, .002))
    quad((c[0], c[1], z + .0008), .206, .1195, "screen")
    for i in range(6): button(f(228.5, 60 + i * 20), .009, .0105, .0028, "shellGrey")
    # commandes
    for x, r in ((248, .0085), (270, .0062)): knob(f(x, 160), r, .012)
    knob(f(300, 160), .0075, .012); button(f(320, 166), .015, .008, .003, "shellGrey"); button(f(320, 154), .015, .008, .003, "shellGrey")
    button(f(342, 164), .017, .012, .0035, "green"); button(f(342, 149), .017, .009, .0035, "orange"); led(f(342, 155.8, .0002), r=.0012)
    cols = ("yellow", "copper", "blue", "green")
    for i in range(4):
        x = 254 + i * 27; knob(f(x, 111), .0092, .013); button(f(x, 87), .016, .0085, .0032, cols[i]); knob(f(x, 74), .0062, .010); bnc(f(60 + i * 46, 21))
    for x in (252, 274, 296, 318, 340): button(f(x, 138), .015, .0075, .003, "shellGrey")
    c = f(22, 21); rbox((c[0], c[1], c[2] + .0008), (.016, .008, .002), "tin", .0008); rbox((c[0], c[1], c[2] + .0016), (.0125, .0052, .001), "ink", .0004)
    for x in (257, 267): p = f(x, 21); tube([(p[0], p[1] + .006, p[2]), (p[0], p[1] + .006, p[2] + .007), (p[0], p[1] - .004, p[2] + .007), (p[0], p[1] - .004, p[2])], .0009, "tin", 6)
    button(f(14, 48), .012, .012, .004, "shellGrey"); led(f(14, 60), r=.0016)
    # poignée, aérations, pieds
    for s in (-1, 1):
        rbox((s * .128, .012 + H + .004, -.012), (.022, .014, .03), "ink", .004)
        for i in range(9): rbox((s * W / 2, .07 + i * .012, -.02), (.0014, .005, .064), "ink", .0006)
    tube([(-.128, H + .016, -.012), (-.126, H + .032, -.012), (-.1, H + .037, -.012), (.1, H + .037, -.012), (.126, H + .032, -.012), (.128, H + .016, -.012)], .0075, "rubber", 12)
    for x in (-.14, .14): rbox((x, .007, .035), (.034, .014, .02), "rubber", .003); rbox((x, .007, -.05), (.034, .014, .02), "rubber", .003)
    # deux sondes branchées
    for i, (m, dx) in enumerate((("yellow", .03), ("copper", .0))):
        p = Vector(f(60 + i * 46, 21)); cyl(p + Vector((0, 0, .004)), p + Vector((0, 0, .03)), .0078, "ink", 20); cyl(p + Vector((0, 0, .026)), p + Vector((0, 0, .032)), .0082, m, 20)
        e = p + Vector((-.02 + dx, -p.y + .004, .062)); tube([p + Vector((0, 0, .03)), p + Vector((0, -.004, .046)), p + Vector((-.008, -.022, .058)), e, e + Vector((-.05, 0, .006)), e + Vector((-.092, .001, -.012 + i * .012))], .0021, "ink", 8)
        a = e + Vector((-.092, .003, -.012 + i * .012)); b = a + Vector((-.052, .002, -.018)); cyl(a, a.lerp(b, .75), .0045, "shellDark", 14); cyl(a.lerp(b, .68), a.lerp(b, .75), .0052, m, 14); cyl(a.lerp(b, .75), b, .0032, "ink", 12, r2=.0012)

def psu():
    W, H, D = .264, .158, .165
    rbox((0, H / 2 + .01, -.006), (W, H, D), "shell", .005, 4); z = D / 2 - .006
    prism(rrect(W + .003, H + .003, .006), .010, "shellDark", T(0, H / 2 + .01, z - .004), r=.003, seg=3); z += .0062
    f = face(252, 146, 0, .01 + (H - .146) / 2, z); quad((0, H / 2 + .01, z), .252, .146, "panel:psu")
    for x, n in ((62, "screen"), (152, "screenB")):
        c = f(x, 105); prism(rrect(.082, .044, .003), .003, "ink", T(c[0], c[1], z - .0008), hole=rrect(.075, .037, .0015)); quad((c[0], c[1], z + .0008), .075, .037, n)
    for x, r in ((38, .0125), (88, .0088), (138, .0125), (188, .0088)): knob(f(x, 46), r, .016, "ink", "shellGrey")
    for x, m in ((104, "ink"), (136, "green"), (168, "red")): jack(f(x, 14), m)
    c = f(24, 14); prism(rrect(.022, .015, .002), .002, "ink", T(c[0], c[1], z)); rbox((c[0], c[1], z + .003), (.017, .010, .006), "red", .002, 2, M=T(*c) @ R("x", 7) @ T(-c[0], -c[1], -c[2]))
    button(f(224, 46), .02, .013, .005, "orange"); led(f(228, 124)); led(f(228, 108), "ledRed"); led(f(228, 92))
    for s in (-1, 1): vents((0, H * .55, 0), .09, 13, .0068, .0032, M=T(s * W / 2, 0, -.02) @ R("y", 90))
    for i in range(9): rbox((-.06 + i * .015, H + .0102, -.02), (.0055, .0012, .09), "ink", .0005)
    for s in (-1, 1): rbox((s * .06, H + .014, .02 * 0 - .062), (.012, .01, .012), "ink", .002)
    tube([(-.06, H + .016, -.062), (-.055, H + .028, -.062), (.055, H + .028, -.062), (.06, H + .016, -.062)], .0045, "rubber", 10); feet(W - .05, D - .05, h=.011)
    for x, m, dx in ((104, "ink", -.012), (168, "red", .012)):
        p = Vector(f(x, 14)); cyl(p + Vector((0, 0, .012)), p + Vector((0, 0, .044)), .0058, m, 16)
        tube([p + Vector((0, 0, .042)), p + Vector((0, -.003, .056)), p + Vector((dx, -p.y + .012, .062)), p + Vector((dx * 3, -p.y + .003, .07)), p + Vector((dx * 4 + .03, -p.y + .003, .058)), p + Vector((dx * 3 + .075, -p.y + .003, .03))], .0021, m)

def iron(base, tipdir, M):
    """Fer à souder le long de +Y local, panne vers le bas."""
    P = lambda y: tuple(M @ Vector((0, y, 0)))
    lathe([(0, 0), (.0004, 0), (.0024, .012), (.0032, .014), (.0032, .024), (0, .024)], "tip", M, 16)
    lathe([(.0032, .02), (.0048, .021), (.0048, .062), (.0068, .064), (.0068, .07)], "chrome", M, 20)
    lathe([(.0068, .068), (.0105, .071), (.0112, .078), (.0092, .084), (.0088, .11), (.0098, .125), (.0098, .165), (.0082, .18), (.005, .186), (0, .186)], "ink", M, 24)
    for i in range(7): lathe([(.0094, .088 + i * .0065), (.0106, .0895 + i * .0065), (.0106, .0915 + i * .0065), (.0094, .093 + i * .0065)], "teal", M, 20)
    return M @ Vector((0, .186, 0))

def solder():
    W, H, D = .124, .1, .13; x0 = -.072
    prism(rrect(D, H, .008), W, "shellDark", T(x0 - W / 2, H / 2 + .006, -.005) @ R("y", 90), r=.004, seg=3); z = -.005 + D / 2
    quad((x0, H / 2 + .006, z + .0006), .116, .092, "panel:solder"); f = face(116, 92, x0, .01, z + .0006)
    c = f(44, 64); prism(rrect(.066, .032, .002), .0024, "ink", T(c[0], c[1], z), hole=rrect(.06, .026, .001)); quad((c[0], c[1], z + .0012), .06, .026, "screen")
    knob(f(58, 23), .0145, .014, "ink", "teal", n=48); led(f(97, 70)); led(f(97, 54), "ledRed"); c = f(97, 24)
    lathe([(.0095, 0), (.0095, .006), (.0072, .007), (.0072, .003), (0, .003)], "tin", T(*c) @ R("x", 90), 24); cyl(c, (c[0], c[1], c[2] + .02), .0066, "ink", 18)
    c2 = f(20, 23); rbox((c2[0], c2[1], z + .003), (.013, .02, .006), "red", .002)
    vents((x0, H + .0062, 0), .07, 7, .008, .0035, M=T(0, H + .0062, -.01) @ R("x", -90) @ T(0, -H - .0062, 0)); feet_x = [x0 - .045, x0 + .045]
    for x in feet_x:
        for zz in (-.05, .04): lathe([(0, 0), (.007, 0), (.008, .001), (.008, .008), (0, .008)], "rubber", T(x, 0, zz), 14)
    # support : socle, éponge, laine de laiton, ressort
    sx = .062; prism(rrect(.092, .15, .012), .014, "shellDark", T(sx, 0, 0) @ R("x", -90), r=.003, seg=3)
    prism(rrect(.052, .046, .004), .012, "sponge", T(sx - .008, .009, .042) @ R("x", -90), r=.002); prism(rrect(.06, .054, .005), .004, "inkSoft", T(sx - .008, .0125, .042) @ R("x", -90), hole=rrect(.053, .047, .004))
    lathe([(.019, 0), (.021, .002), (.021, .026), (.0195, .027), (.0165, .027), (.0165, .02), (0, .02)], "steelDark", T(sx + .02, .013, -.012), 28)
    import random; rnd = random.Random(4)
    for k in range(9):
        pts = [(sx + .02 + rnd.uniform(-.013, .013), .034 + rnd.uniform(-.002, .009), -.012 + rnd.uniform(-.013, .013)) for _ in range(7)]; tube(pts, .0008, "brass", 5, 5)
    A = Vector((sx - .012, .052, .012)); M = Matrix.Translation(A) @ R("x", -34) @ R("z", 0)
    pts = []
    for i in range(14 * 9 + 1): a = i / 14 * 2 * math.pi; t = i / (14 * 9); r = .0125 - .0025 * abs(2 * t - 1) * 0 + .004 * t; pts.append(tuple(M @ Vector((r * math.cos(a), -.012 + t * .078, r * math.sin(a)))))
    tube(pts, .00095, "chrome", 6, 1, smooth=False)
    e = M @ Vector((0, .07, 0)); lathe([(.0168, 0), (.0195, .001), (.0195, .008), (.0168, .009)], "ink", M @ T(0, .064, 0), 26)
    for s in (-1, 1): tube([(e.x + s * .0185, e.y, e.z), (e.x + s * .022, .05, e.z + .004), (e.x + s * .024, .012, e.z + .012)], .003, "steelDark", 10)
    keep(cyl(M @ Vector((0, -.02, 0)), M @ Vector((0, .002, 0)), .0016, "tip", 12, r2=.003), "tip"); end = iron(0, 0, M @ T(0, .0, 0))
    p = Vector(c) + Vector((0, 0, .02)); tube([end, end + Vector((0, .02, -.026)), (sx + .04, .09, -.115), (.02, .03, -.1), (-.002, .006, -.03), (.0, .005, .06), (c[0] + .015, .008, .098), (p.x + .002, p.y - .008, p.z + .018), p], .0031, "ink", 10)

def hotair():
    W, H, D = .158, .13, .19
    rbox((0, H / 2 + .008, -.02), (W, H, D), "shell", .007, 4); z = -.02 + D / 2; quad((0, H / 2 + .008, z + .0005), .146, .116, "panel:hotair"); f = face(146, 116, 0, .015, z + .0005)
    for x, n in ((45, "screen"), (105, "screenB")): c = f(x, 84); prism(rrect(.052, .03, .002), .0024, "ink", T(c[0], c[1], z), hole=rrect(.047, .025, .001)); quad((c[0], c[1], z + .0012), .047, .025, n)
    for x in (38, 84): knob(f(x, 34), .0128, .015, "ink", "orange", n=44)
    c = f(122, 34); prism(rrect(.02, .028, .002), .002, "ink", T(c[0], c[1], z)); rbox((c[0], c[1], z + .003), (.0145, .022, .006), "red", .002); c = f(120, 12)
    for s in (-1, 1): vents((0, .075, 0), .11, 9, .008, .0038, M=T(s * W / 2, 0, -.02) @ R("y", 90))
    feet(W - .04, D - .05, h=.009)
    # poignée sur berceau latéral
    x = W / 2 + .032; rbox((x - .016, .092, .02), (.034, .006, .05), "steelDark", .0015)
    for s in (-1, 1): tube([(x - .02, .095, .02 + s * .018), (x, .1, .02 + s * .02), (x + .018, .118, .02 + s * .017)], .0028, "steelDark", 10)
    M = T(x, .03, .02) @ R("z", 6)
    lathe([(.0055, 0), (.0068, 0), (.0068, .02), (.0125, .03), (.0125, .078), (.0145, .08), (.0145, .084)], "chrome", M, 26); lathe([(.0055, .0002), (.0052, .012), (0, .012)], "ink", M, 20)
    lathe([(.0145, .082), (.018, .086), (.0185, .1), (.0165, .115), (.0165, .17), (.0175, .19), (.014, .2), (.008, .204), (0, .204)], "ink", M, 28)
    for i in range(6): lathe([(.0166, .122 + i * .008), (.0178, .1235 + i * .008), (.0178, .126 + i * .008), (.0166, .1275 + i * .008)], "orange", M, 24)
    e = M @ Vector((0, .203, 0)); c = Vector(f(134, 12))
    tube([e, e + Vector((.004, .03, -.005)), (x + .02, .235, -.05), (x + .035, .12, -.115), (x + .03, .02, -.09), (x + .02, .012, .03), (c.x + .03, .016, c.z + .03), (c.x + .004, c.y, c.z + .022), c], .0052, "inkSoft", 12)

def meter():
    M = T(0, .012, .012) @ R("x", -22); W, H, D = .084, .172, .036
    prism(rrect(W + .008, H + .008, .016, 7), D, "yellow", M @ T(0, H / 2, -D / 2), r=.007, seg=4); prism(rrect(W, H, .012, 6), .006, "shellDark", M @ T(0, H / 2, D / 2 - .003), r=.002)
    for s in (-1, 1):
        for i in range(7): rbox((s * (W / 2 + .0042), .05 + i * .012, 0), (.002, .005, D * .7), "yellow", .0009, 2, M=M)
    z = D / 2 + .0032; f = face(80, 166, 0, .003, z); quad((0, H / 2, z), .08, .166, "panel:meter", M); c = f(40, 128)
    prism(rrect(.066, .038, .004), .003, "ink", M @ T(c[0], c[1], z - .0006), hole=rrect(.059, .031, .002)); quad((c[0], c[1], z + .0005), .059, .031, "screen", M)
    for i in range(4): button(f(14 + i * 17.4, 100), .0125, .0058, .0028, "shellGrey", M)
    B = M @ T(*f(40, 68)); lathe([(.0205, 0), (.0205, .003), (.019, .0045), (0, .0045)], "ink", B @ R("x", 90), 36); prism(rrect(.034, .010, .004), .008, "inkSoft", B @ R("z", 70) @ T(0, 0, .004), r=.002); rbox((.013, 0, .0123), (.007, .0016, .0006), "white", 0, M=B @ R("z", 70))
    for x, m in ((14, "red"), (31.5, "red"), (49, "ink"), (66, "red")): lathe([(.0062, 0), (.0062, .0012), (.0046, .0012), (.0046, -.004), (0, -.004)], m, M @ T(*f(x, 18)) @ R("x", 90), 20)
    rbox((0, .07, -.036), (.05, .1, .003), "ink", .001, M=T(0, 0, .0) @ R("x", 16) @ T(0, .0, -.028))
    for x, m, s in ((49, "ink", -1), (66, "red", 1)):
        p = M @ Vector(f(x, 18)); q = M @ Vector(f(x, 18, .024)); cyl(p, q, .0052, m, 16); d = (q - p)
        e = Vector((s * .055 + .03, .003, .085 + s * .006)); tube([q, q + d * .5, (q.x + s * .018, .02, q.z + .022), e, e + Vector((.05, 0, -.02)), (.105, .004, .03 + s * .016), (.1, .006, -.012 + s * .014)], .0019, m)
        a = Vector((.1, .007, -.012 + s * .014)); b = a + Vector((-.0, 0, -.095)); cyl(a, a.lerp(b, .68), .005, m, 16); lathe([(.005, 0), (.0082, .001), (.0082, .003), (.005, .004)], m, Matrix.Translation(a.lerp(b, .62)) @ R("x", -90), 18); cyl(a.lerp(b, .68), b, .001, "chrome", 8)

ALL = dict(scope=scope, psu=psu, solder=solder, hotair=hotair, meter=meter)
