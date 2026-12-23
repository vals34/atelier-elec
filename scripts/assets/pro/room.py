"""Habillage de la pièce, en coordonnées de la scène (8,4 x 6,4 x 2,8 m ; murs à x = ±4,14 et z = -3,14)."""
import math
from mathutils import Matrix, Vector
from kit import *

WEST = T(-4.14, 0, 0) @ R("y", 90); EAST = T(4.14, 0, 0) @ R("y", -90); NORTH = T(0, 0, -3.14)
def socket(M):
    prism(rrect(.08, .08, .008, 4), .009, "white", M, r=.002, seg=2); lathe([(0, 0), (.021, 0), (.021, .0004), (0, .0004)], "shellGrey", M @ T(0, 0, .0092) @ R("x", 90), 28); prism(ngon(.0215, 30), .0014, "white", M @ T(0, 0, .009), r=.0004, hole=ngon(.02, 30)); [lathe([(0, 0), (.0026, 0), (.0026, .0004), (0, .0004)], "ink", M @ T(s * .0095, 0, .0098) @ R("x", 90), 12) for s in (-1, 1)]; cyl(M @ Vector((0, .0115, .009)), M @ Vector((0, .0115, .0155)), .0021, "brass", 10)
def frame(M, w, h, name):
    prism(rrect(w + .03, h + .03, .002, 1), .02, "ink", M, r=.002, hole=rrect(w, h, .001, 1)); quad((0, 0, .008), w, h, "panel:" + name, M=M)

def decor():
    # plinthes
    for M, w in ((NORTH, 8.28), (WEST, 6.28), (EAST, 6.28)): prism([(0, 0), (.014, 0), (.014, .085), (.006, .1), (0, .1)], w, "white", M @ T(-w / 2, 0, 0) @ Matrix(((0, 0, 1, 0), (0, 1, 0, 0), (1, 0, 0, 0), (0, 0, 0, 1))), r=0)
    # fenêtre : ciel, dormant, deux vantaux, tablette, store
    W = WEST @ T(.15, 1.5, 0); quad((0, 0, .004), 1.72, 1.2, "sky", M=W); prism(rrect(1.84, 1.32, .004, 1), .05, "white", W, r=.004, hole=rrect(1.7, 1.18, .003, 1))
    for s in (-1, 1): prism(rrect(.84, 1.17, .003, 1), .036, "white", W @ T(s * .425, 0, .008), r=.004, hole=rrect(.72, 1.05, .003, 1)); quad((s * .425, 0, .02), .72, 1.05, "glass", M=W)
    rbox((.03, -.02, .05), (.022, .06, .008), "chrome", .002, M=W); rbox((.03, -.045, .06), (.014, .11, .012), "chrome", .004, M=W); prism(rrect(1.96, .17, .006, 2), .028, "wood", W @ T(0, -.688, .085) @ R("x", -90), r=.004, tile=.62)
    rbox((0, .72, .045), (1.9, .09, .085), "white", .006, 3, M=W); rbox((0, .6, .03), (1.74, .16, .002), "paper", 0, M=W); rbox((0, .52, .03), (1.74, .016, .008), "white", .002, M=W); tube([W @ Vector(p) for p in ((.84, .68, .07), (.845, .2, .07), (.835, -.25, .07))], .0018, "white", 6)
    # radiateur
    Q = WEST @ T(.15, .42, .05); rbox((0, 0, .03), (1.3, .5, .05), "white", .006, 3, M=Q); [prism([(-.012, 0), (.012, 0), (.007, .009), (-.007, .009)], .43, "white", Q @ T(-.62 + i * .0327, .215, .054) @ R("x", 90), r=.0) for i in range(39)]; [tube([Q @ Vector((s * .6, -.24, .03)), Q @ Vector((s * .6, -.33, .03)), Q @ Vector((s * .6, -.42, .0))], .008, "white", 12) for s in (-1, 1)]; lathe([(0, 0), (.02, 0), (.023, .01), (.023, .05), (.02, .056), (0, .056)], "white", Q @ T(.67, -.19, .03) @ R("z", -90), 24)
    # goulotte technique et prises au-dessus du plan de travail
    N = NORTH @ T(-.55, .96, 0); rbox((0, 0, .022), (3.6, .1, .044), "white", .004, 2, M=N); rbox((0, 0, .0445), (3.58, .078, .002), "shell", .0006, 1, M=N); [socket(N @ T(x, 0, .045)) for x in (-1.5, -1.41, -.7, -.61, .1, .19, .28, 1.2, 1.29)]; rbox((-1.72, -.45, .015), (.04, .82, .028), "white", .003, M=N)
    [socket(NORTH @ T(x, .3, 0)) for x in (1.75, 3.4)]; [socket(EAST @ T(x, .3, 0)) for x in (.9, .99)]
    # peigne à cordons de mesure
    C = NORTH @ T(1.02, 1.86, 0); rbox((0, 0, .008), (.5, .05, .012), "steelDark", .002, M=C)
    for i in range(12):
        x = -.225 + i * .041; m = ("red", "ink", "blue", "green", "yellow", "red", "ink", "orange", "ink", "red", "shellGrey", "ink")[i]; L = .5 + .13 * math.sin(i * 1.9); tube([C @ Vector(p) for p in ((x, 0, .012), (x, -.004, .05), (x, .008, .058))], .003, "chrome", 8)
        for s in (-1, 1): tube([C @ Vector(p) for p in ((x, .0055, .035), (x + s * .006, -.03, .036), (x + s * .009, -L * .5, .034 + .004 * s), (x + s * .007, -L + s * .02, .034))], .0024, m, 6); a = C @ Vector((x + s * .007, -L + s * .02, .034)); cyl(a, a + Vector((0, -.036, 0)), .0046, m, 12); cyl(a + Vector((0, -.036, 0)), a + Vector((0, -.056, 0)), .002, "tin", 8)
    # affiches, horloge
    frame(NORTH @ T(-3.3, 1.72, 0), .5, .7, "poster_ohm"); frame(NORTH @ T(-2.68, 1.72, 0), .5, .7, "poster_res"); frame(EAST @ T(-.6, 1.62, 0), .5, .7, "poster_esd")
    K = NORTH @ T(1.75, 2.12, 0); lathe([(0, 0), (.15, 0), (.15, .03), (.143, .036), (.138, .03), (.138, .024)], "ink", K @ R("x", 90), 56); quad((0, 0, .025), .27, .27, "panel:clock", M=K @ T(0, 0, 0)); 
    for a, L, w in ((-55, .07, .008), (60, .105, .005)): rbox((0, L / 2 - .012, .029), (w, L, .0015), "ink", .0004, 1, M=K @ R("z", a))
    # porte et coffret électrique, mur est
    D = EAST @ T(1.75, 0, 0); prism(rrect(.98, 2.14, .003, 1), .05, "white", D @ T(0, 1.07, 0), r=.004, hole=rrect(.86, 2.06, .002, 1)); rbox((0, 1.03, .016), (.856, 2.05, .03), "shellGrey", .003, M=D); quad((0, 1.5, .0318), .22, .62, "glass", M=D); prism(rrect(.25, .65, .01, 3), .006, "white", D @ T(0, 1.5, .03), r=.002, hole=rrect(.21, .61, .008, 3)); rbox((-.37, 1.02, .034), (.04, .2, .006), "chrome", .002, M=D); tube([D @ Vector(p) for p in ((-.37, 1.05, .03), (-.37, 1.05, .075), (-.36, 1.05, .08), (-.25, 1.05, .08))], .009, "chrome", 12)
    E = EAST @ T(.55, 1.5, 0); rbox((0, 0, .05), (.42, .56, .1), "white", .008, 3, M=E); rbox((0, .01, .101), (.36, .44, .004), "clear", .002, 2, M=E)
    for r in range(3): rbox((0, .15 - r * .14, .098), (.33, .05, .006), "shell", .001, 1, M=E); [rbox((-.14 + i * .0275, .152 - r * .14, .102), (.008, .018, .008), "blue" if i else "red", .001, 1, M=E) for i in range(11)]
    # tapis de sol antistatique devant l'établi
    prism(rrect(1.5, 1.0, .03, 5), .008, "rubber", T(-.95, 0, -1.55) @ R("x", -90), r=.003); prism(rrect(1.5, 1.0, .03, 5), .0008, "yellow", T(-.95, .0076, -1.55) @ R("x", -90), hole=rrect(1.42, .92, .02, 5))
    # pot de la plante
    lathe([(0, .0), (.13, 0), (.137, .006), (.175, .34), (.181, .345), (.181, .36), (.166, .36), (.162, .318), (0, .322)], "white", T(-3.68, 0, -2.68), 48); lathe([(0, .33), (.08, .327), (.163, .32)], "card", T(-3.68, 0, -2.68), 40)
    # corbeille
    B = T(1.0, 0, -2.85); lathe([(0, .004), (.1, .004), (.105, 0), (.112, .0), (.135, .33), (.139, .334), (.139, .34), (.131, .34), (.108, .01), (0, .01)], "shellDark", B, 40)

def rail_light():
    """Suspension linéaire LED au-dessus de l'établi."""
    prism([(-.03, 0), (.03, 0), (.03, .05), (-.03, .05)], 1.5, "frame", T(-.75, 0, 0) @ Matrix(((0, 0, 1, 0), (0, 1, 0, 0), (1, 0, 0, 0), (0, 0, 0, 1))), r=.003); rbox((0, -.0005, 0), (1.46, .004, .046), "lamp", .001, 1); [cyl((s * .6, .05, 0), (s * .6, .55, 0), .0012, "steelDark", 6) for s in (-1, 1)]; tube([(.62, .05, 0), (.63, .3, .01), (.62, .55, 0)], .0025, "ink", 6)

ALL = dict(decor=decor, railLight=rail_light)
