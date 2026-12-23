"""Façades sérigraphiées (Pillow). uv run --no-project --with pillow python panels.py"""
import math, os, random
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "panels"); F = "/usr/share/fonts/truetype/liberation/LiberationSans"
class Panel:
    """Dessin en millimètres, origine en bas à gauche ; k = pixels par mm."""
    def __init__(s, name, w, h, bg, k=4): s.name, s.w, s.h, s.k = name, w, h, k; s.im = Image.new("RGB", (round(w * k), round(h * k)), bg); s.d = ImageDraw.Draw(s.im)
    def p(s, x, y): return x * s.k, (s.h - y) * s.k
    def text(s, x, y, t, size=2.6, c="#fff", bold=False, a="mm", narrow=False):
        f = ImageFont.truetype(F + ("Narrow" if narrow else "") + ("-Bold" if bold else "-Regular") + ".ttf", max(6, round(size * s.k))); s.d.text(s.p(x, y), t, font=f, fill=c, anchor=a)
    def box(s, x, y, w, h, c=None, r=0, line=None, t=.3): s.d.rounded_rectangle([*s.p(x, y + h), *s.p(x + w, y)], r * s.k, c, line, max(1, round(t * s.k)))
    def line(s, pts, c="#fff", t=.3): s.d.line([s.p(*q) for q in pts], c, max(1, round(t * s.k)), "curve")
    def dot(s, x, y, r, c=None, line=None, t=.3): a, b = s.p(x, y); r *= s.k; s.d.ellipse([a - r, b - r, a + r, b + r], c, line, max(1, round(t * s.k)))
    def ticks(s, x, y, r0, r1, n, c="#fff", a0=225, a1=-45, t=.25):
        for i in range(n): a = math.radians(a0 + (a1 - a0) * i / (n - 1)); s.line([(x + r0 * math.cos(a), y + r0 * math.sin(a)), (x + r1 * math.cos(a), y + r1 * math.sin(a))], c, t)
    def save(s): os.makedirs(OUT, exist_ok=True); s.im.save(os.path.join(OUT, s.name + ".png"))

CH = ("#e8c73a", "#c86fc9", "#4fb4d8", "#58b368")
def scope():
    p = Panel("scope", 362, 192, "#3a4047"); p.box(4, 4, 354, 184, "#444b53", 4); p.box(236, 60, 118, 124, "#4d555e", 3); p.box(8, 6, 346, 33, "#3a4047", 3)
    p.text(16, 183.5, "VALTEK", 5, "#fff", True, "lm"); p.text(44, 183.3, "DSO 2204X", 3.6, "#c9d0d6", a="lm"); p.text(226, 183.3, "200 MHz   2 GSa/s", 3.2, "#c9d0d6", a="rm")
    for x, y, t in ((258, 176, "HORIZONTAL"), (300, 176, "TRIGGER"), (336, 176, "RUN")): p.text(x, y, t, 2.6, "#e6eaed", True)
    p.text(295, 127, "VERTICAL", 2.8, "#e6eaed", True); p.line([(242, 131), (348, 131)], "#737c85")
    for i in range(4):
        x = 254 + i * 27; p.ticks(x, 111, 10, 11.6, 9, "#aab2b9"); p.text(x, 95.5, "V/div", 2.2, "#c9d0d6"); p.text(x, 65, "POSITION", 1.9, "#c9d0d6")
        p.dot(60 + i * 46, 21, 12.2, None, CH[i], .9); p.text(60 + i * 46, 36, f"CH{i + 1}", 3, CH[i], True); p.text(81 + i * 46, 10.5, "1 MΩ 16 pF", 1.9, "#aab2b9")
    p.text(22, 32, "USB", 2.4, "#c9d0d6"); p.text(262, 33, "PROBE COMP", 2.2, "#c9d0d6"); p.text(262, 9.5, "3 V  1 kHz", 2, "#aab2b9"); p.text(326, 33, "300 V CAT II", 2.3, "#e8c73a", True); p.save()
def psu():
    p = Panel("psu", 252, 146, "#d9dad5"); p.box(5, 74, 242, 66, "#2b3036", 4); p.text(14, 135, "VALTEK", 4.6, "#fff", True, "lm"); p.text(238, 135, "PS 3005D   0-30 V / 0-5 A", 3.3, "#d2d7db", a="rm")
    for x, n, u in ((62, "TENSION", "V"), (152, "COURANT", "A")): p.text(x, 79, n, 3, "#d2d7db", True)
    for x, t in ((38, "TENSION"), (88, "FIN"), (138, "COURANT"), (188, "FIN")): p.ticks(x, 46, 13.4 if t != "FIN" else 9.6, 15.6 if t != "FIN" else 11.4, 11, "#41474d", t=.35); p.text(x, 66.5, t, 2.8, "#2b3036", True)
    for i, (x, t) in enumerate(((104, "-"), (136, "GND"), (168, "+"))): p.text(x, 25.5, t, 4, ("#2b3036", "#2c7a47", "#b52a25")[i], True)
    p.text(224, 60, "SORTIE", 2.8, "#2b3036", True); p.text(24, 25.5, "MARCHE", 2.8, "#2b3036", True); p.text(218, 124, "CV", 2.6, "#d2d7db", True); p.text(218, 108, "CC", 2.6, "#d2d7db", True); p.text(218, 92, "OUT", 2.6, "#d2d7db", True); p.save()
def solder():
    p = Panel("solder", 116, 92, "#23272c"); p.box(8, 46, 72, 36, "#101316", 2); p.text(44, 86, "VALTEK  SX-90  STATION", 3, "#e9ecee", True); p.ticks(58, 23, 15, 17.2, 13, "#e9ecee", t=.4)
    p.text(38, 8, "200", 3, "#e9ecee"); p.text(78, 8, "480 °C", 3, "#e9ecee"); p.text(97, 76, "CHAUFFE", 2.3, "#e9ecee", True); p.text(97, 60, "VEILLE", 2.3, "#e9ecee", True); p.text(20, 38, "ESD SAFE", 2.5, "#e8c73a", True); p.save()
def hotair():
    p = Panel("hotair", 146, 116, "#dedfda"); p.box(8, 62, 130, 46, "#1c2024", 3); p.text(14, 104, "VALTEK  HA-858", 3.6, "#fff", True, "lm"); p.text(45, 66, "TEMPÉRATURE", 2.5, "#c9d0d6", True); p.text(105, 66, "DÉBIT D'AIR", 2.5, "#c9d0d6", True)
    for x, t in ((38, "°C"), (84, "AIR")): p.ticks(x, 34, 13.5, 15.8, 11, "#33393f", t=.4); p.text(x, 55, t, 3.4, "#23272c", True)
    p.text(122, 50, "MARCHE", 2.6, "#23272c", True); p.save()
def meter():
    p = Panel("meter", 80, 166, "#2b2e32"); p.box(4, 4, 72, 158, "#33373c", 5); p.text(40, 156, "VALTEK 179", 4.2, "#fff", True); p.text(40, 151, "TRUE RMS MULTIMETER", 2.3, "#d5d9dc")
    for i, t in enumerate(("HOLD", "RANGE", "MIN/MAX", "Hz %")): p.text(14 + i * 17.4, 105.5, t, 2, "#d5d9dc", True)
    m = [("OFF", "#fff"), ("V~", "#e8c73a"), ("V=", "#e8c73a"), ("mV", "#fff"), ("Ω", "#fff"), ("))) ▸|", "#58b368"), ("°C", "#fff"), ("mA", "#d9641c"), ("10A", "#d9641c")]
    p.dot(40, 68, 24, None, "#565c62", .4)
    for i, (t, c) in enumerate(m): a = math.radians(200 - 220 * i / 8); p.text(40 + 28 * math.cos(a), 68 + 27 * math.sin(a), t, 3.5, c, True); p.line([(40 + 21.5 * math.cos(a), 68 + 21.5 * math.sin(a)), (40 + 23.4 * math.cos(a), 68 + 23.4 * math.sin(a))], c, .7)
    for x, t, c in ((14, "10 A", "#d9641c"), (31.5, "mA µA", "#d9641c"), (49, "COM", "#fff"), (66, "V Ω ▸|", "#e8c73a")): p.text(x, 29, t, 2.8, c, True)
    p.text(40, 8.5, "CAT III 1000 V   CAT IV 600 V", 2.2, "#e8c73a", True); p.save()
def peg():
    p = Panel("peg", 1000, 800, "#e4e2da", 1.6)
    for i in range(39):
        for j in range(31): p.dot(25 + i * 25, 25 + j * 25, 2.7, "#4a4a46"); p.dot(25 + i * 25, 24.6 + j * 25, 2.2, "#23231f")
    p.save()
def pcb():
    rnd = random.Random(11); p = Panel("pcb", 118, 78, "#14603a", 9)
    for _ in range(95):
        x, y = rnd.uniform(4, 114), rnd.uniform(4, 74); pts = [(x, y)]
        for _ in range(3):
            a = rnd.choice((0, 45, 90, 135, 180, 225, 270, 315)); l = rnd.uniform(3, 12); x = min(114, max(4, x + l * math.cos(math.radians(a)))); y = min(74, max(4, y + l * math.sin(math.radians(a)))); pts.append((x, y))
        p.line(pts, "#237d50", rnd.choice((.3, .3, .5))); [p.dot(*q, .6, "#c9a24a") or p.dot(*q, .27, "#0b2a1a") for q in (pts[0], pts[-1])]
    for i in range(20):
        for r in range(2): p.dot(12 + i * 2.54, 5 + r * 2.54, .85, "#c9a24a"); p.dot(12 + i * 2.54, 5 + r * 2.54, .42, "#0b2a1a")
    for x, y in ((4, 4), (114, 4), (4, 74), (114, 74)): p.dot(x, y, 2.6, "#c9a24a"); p.dot(x, y, 1.6, "#0b2a1a")
    for x, y, w, h, t in ((44, 40, 16, 16, "U1"), (74, 50, 9, 7, "U2"), (76, 28, 9, 7, "U3"), (96, 60, 15, 12, "J1"), (22, 58, 14, 14, "L1")): p.box(x - w / 2, y - h / 2, w, h, None, .3, "#e8efe9", .2); p.text(x, y + h / 2 + 1.6, t, 1.8, "#e8efe9", True)
    p.text(88, 7, "VALTEK PWR-CTRL  REV C", 2, "#e8efe9", True); p.save()
def bread():
    p = Panel("bread", 166, 56, "#f1efe8", 7); p.box(0, 26.4, 166, 3.2, "#d3d1c8")
    for y, c in ((2.6, "#2f63b0"), (9.3, "#c23b33"), (46.7, "#2f63b0"), (53.4, "#c23b33")): p.line([(6, y), (160, y)], c, .35)
    for i in range(62):
        x = 5.4 + i * 2.54
        for r in range(5): p.box(x - .55, 12.6 + r * 2.54 - .55, 1.1, 1.1, "#4b4a45"); p.box(x - .55, 32.6 + r * 2.54 - .55, 1.1, 1.1, "#4b4a45")
        if i % 6 != 5:
            for y in (4.6, 7.2, 48.8, 51.4): p.box(x - .55, y - .55, 1.1, 1.1, "#4b4a45")
        if i % 5 == 4: p.text(x, 25.2, str(i + 1), 1.4, "#66655f"); p.text(x, 30.8, str(i + 1), 1.4, "#66655f")
    p.save()
def labels():
    """Planche d'étiquettes 4 x 7 pour les tiroirs."""
    t = "10 Ω|47 Ω|100 Ω|220 Ω|470 Ω|1 kΩ|2,2 kΩ|4,7 kΩ|10 kΩ|47 kΩ|100 kΩ|1 MΩ|22 pF|100 nF|1 µF|10 µF|100 µF|470 µF|1N4148|1N4007|BC547|IRFZ44N|LED 3 mm|LED 5 mm|NE555|LM358|78L05|JST-XH".split("|"); p = Panel("labels", 160, 84, "#f4f1e6", 6)
    for i, x in enumerate(t): cx, cy = i % 4 * 40, 84 - (i // 4 + 1) * 12; p.box(cx + .4, cy + .4, 39.2, 11.2, None, 0, "#b9b4a4", .4); p.box(cx + .4, cy + .4, 4, 11.2, ("#235f9e", "#c79a2b", "#2c7a47", "#b52a25", "#5b4a8a", "#d9641c", "#33393f")[i // 4]); p.text(cx + 22, cy + 6, x, 6.4, "#23262a", True, narrow=True)
    p.save()
def extinguisher():
    p = Panel("extinguisher", 200, 160, "#b52a25", 4); p.box(46, 14, 108, 132, "#f2efe8", 3); p.text(100, 132, "EXTINCTEUR CO2", 9, "#b52a25", True); p.box(50, 106, 100, 16, "#b52a25"); p.text(100, 114, "2 kg  FEUX ÉLECTRIQUES", 6.6, "#fff", True)
    for i, t in enumerate(("Dégoupiller", "Viser la base", "Appuyer")): x = 66 + i * 34; p.dot(x, 86, 9, "#23262a"); p.text(x, 86, str(i + 1), 11, "#fff", True); p.text(x, 70, t, 4.4, "#23262a", True)
    for i in range(5): p.line([(54, 56 - i * 7), (146 - i * 6, 56 - i * 7)], "#a9a69c", 1.2)
    p.save()
def poster_ohm():
    p = Panel("poster_ohm", 500, 700, "#f4efe4", 1.5); g = "#1d5a4c"; p.text(40, 648, "LOI D'OHM", 46, g, True, "lm"); p.text(40, 606, "et puissance, en courant continu", 20, "#5c574c", a="lm"); p.box(40, 580, 420, 3, "#d9641c")
    for r, c in ((150, g), (92, "#f4efe4"), (88, "#d9641c")): p.dot(250, 385, r, c)
    p.line([(100, 385), (400, 385)], "#f4efe4", 4); p.line([(250, 235), (250, 535)], "#f4efe4", 4); p.dot(250, 385, 50, "#f4efe4")
    for x, y, t in ((212, 420, "U"), (288, 420, "I"), (212, 350, "P"), (288, 350, "R")): p.text(x, y, t, 34, "#f4efe4", True)
    for x, y, t in ((145, 455, "R × I"), (355, 455, "U / R"), (145, 315, "U × I"), (355, 315, "U / I")): p.text(x, y, t, 23, "#fff", True)
    for i, (a, b) in enumerate((("Diviseur de tension", "Us = Ue × R2 / (R1 + R2)"), ("Résistance de LED", "R = (Ualim - Uled) / Iled"), ("Constante RC", "t = R × C   (63 %)"))): p.text(40, 190 - i * 48, a, 20, "#23262a", True, "lm"); p.text(460, 190 - i * 48, b, 20, g, a="rm"); p.line([(40, 166 - i * 48), (460, 166 - i * 48)], "#cfc7b4", 1.5)
    p.save()
def poster_res():
    p = Panel("poster_res", 500, 700, "#22303c", 1.5); p.text(40, 648, "CODE COULEUR", 44, "#f4efe4", True, "lm"); p.text(40, 606, "des résistances", 24, "#e8b04a", a="lm"); p.line([(40, 540), (460, 540)], "#aab2b9", 5); p.box(120, 510, 260, 60, "#d8b98a", 26)
    for x, c in ((160, "#7a4a24"), (205, "#111"), (250, "#c9641c"), (330, "#d2a53a")): p.box(x, 510, 18, 60, c)
    p.text(250, 484, "10 kΩ  ±5 %", 22, "#f4efe4", True)
    for i, (n, c) in enumerate((("Noir", "#0d0d0d"), ("Marron", "#7a4a24"), ("Rouge", "#c0322b"), ("Orange", "#e0761f"), ("Jaune", "#e8c52f"), ("Vert", "#2f8a4c"), ("Bleu", "#2c62b0"), ("Violet", "#7d4aa3"), ("Gris", "#8b9196"), ("Blanc", "#f5f5f2"))):
        y = 428 - i * 39; p.box(40, y, 420, 33, c, 4); f = "#111" if i in (4, 9, 3, 8) else "#fff"; p.text(58, y + 16.5, n, 20, f, True, "lm"); p.text(300, y + 16.5, str(i), 23, f, True); p.text(440, y + 16.5, "×1" + "0" * i if i < 4 else f"×10^{i}", 18, f, a="rm")
    p.save()
def poster_esd():
    p = Panel("poster_esd", 500, 700, "#e8b62a", 1.5); p.box(24, 24, 452, 652, "#1a1c1f", 12); p.text(250, 632, "ZONE PROTÉGÉE", 44, "#e8b62a", True); p.text(250, 588, "contre les décharges électrostatiques", 19, "#f4efe4")
    q = [p.p(*a) for a in ((250, 555), (110, 315), (390, 315))]; p.d.polygon(q, fill="#e8b62a"); z = [p.p(*a) for a in ((262, 500), (212, 415), (246, 415), (230, 345), (292, 438), (256, 438))]; p.d.polygon(z, fill="#1a1c1f")
    for i, t in enumerate(("Bracelet relié à la terre", "Tapis dissipatif obligatoire", "Fer entre 330 et 360 °C", "Aspiration en marche avant de souder", "Lunettes pour couper les pattes")): p.dot(66, 262 - i * 46, 13, "#e8b62a"); p.text(66, 262 - i * 46, str(i + 1), 18, "#1a1c1f", True); p.text(96, 262 - i * 46, t, 20, "#f4efe4", a="lm")
    p.save()
def clock():
    p = Panel("clock", 270, 270, "#f6f4ee", 1.4)
    for i in range(60): a = math.radians(i * 6); r = 112 if i % 5 else 104; p.line([(135 + r * math.sin(a), 135 + r * math.cos(a)), (135 + 122 * math.sin(a), 135 + 122 * math.cos(a))], "#1a1c1f", 1.4 if i % 5 else 4)
    for i in range(1, 13): a = math.radians(i * 30); p.text(135 + 86 * math.sin(a), 135 + 86 * math.cos(a), str(i), 24, "#1a1c1f", True)
    p.save()
if __name__ == "__main__":
    import sys
    for n, f in list(globals().items()):
        if callable(f) and getattr(f, "__module__", "") == "__main__" and n != "Panel" and (len(sys.argv) < 2 or n in sys.argv[1:]): f(); print("façade", n)
