"""Outils de modélisation de l'atelier. Unités : mètres. Repère Three.js (Y haut, façade = +Z)."""
import math, os
import bpy, bmesh
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get("MODELS_OUT") or os.path.join(HERE, "..", "..", "..", "public", "models")
TO_BLENDER = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
T = lambda x=0, y=0, z=0: Matrix.Translation((x, y, z))
def R(axis, deg): return Matrix.Rotation(math.radians(deg), 4, axis.upper())

# nom : (couleur sRGB, métal, rugosité, émission). Les noms repris par materials.tsx reçoivent leurs textures sur le site.
PALETTE = {
    "wood": ("#a5794f", 0, .5, 0), "woodDark": ("#5c4030", 0, .55, 0), "esd": ("#1f5a48", 0, .85, 0),
    "steel": ("#c9ced2", 1, .32, 0), "steelDark": ("#4b525a", .9, .42, 0), "fabric": ("#30363d", 0, .95, 0),
    "rubber": ("#1b1c1e", 0, .9, 0), "glass": ("#d5e6ee", 0, .05, 0), "screen": ("#07140f", 0, .2, .3), "screenB": ("#07140f", 0, .2, .3),
    "lamp": ("#fff4dc", 0, .4, 4), "led": ("#39ff88", 0, .3, 5), "ledRed": ("#ff3b2a", 0, .3, 5), "rgb": ("#3ad4ff", 0, .3, 5),
    "frame": ("#24282d", .35, .5, 0), "ink": ("#17191c", 0, .55, 0), "inkSoft": ("#2a2d31", 0, .7, 0), "shell": ("#dcdcd6", 0, .48, 0),
    "shellGrey": ("#8f969c", 0, .5, 0), "shellDark": ("#34393f", 0, .52, 0), "navy": ("#1f3f63", 0, .42, 0), "teal": ("#176b66", 0, .45, 0),
    "red": ("#b52a25", 0, .4, 0), "orange": ("#d9641c", 0, .45, 0), "yellow": ("#e3ae22", 0, .45, 0), "green": ("#2c7a47", 0, .45, 0),
    "blue": ("#235f9e", 0, .42, 0), "white": ("#f0efea", 0, .45, 0), "chrome": ("#e6e9eb", 1, .14, 0), "brass": ("#c79a4b", 1, .28, 0),
    "copper": ("#c27a48", 1, .3, 0), "gold": ("#d9b25a", 1, .25, 0), "tin": ("#b8bcc0", 1, .38, 0), "iron": ("#6d7278", 1, .5, 0),
    "sponge": ("#d8a93a", 0, 1, 0), "pcbGreen": ("#17633d", 0, .38, 0), "clear": ("#c9dbe2", 0, .12, 0), "card": ("#b58b5c", 0, .9, 0),
    "paper": ("#ece7db", 0, .9, 0), "tip": ("#9a8f86", 1, .35, 0), "skinTool": ("#7f868d", 1, .3, 0), "sky": ("#bcd6ea", 0, 1, .8), "lens": ("#223040", .1, .04, 0),
}
MATS = {}

def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]

def material(name):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    if name.startswith("panel:"):
        img = bpy.data.images.load(os.path.join(HERE, "panels", name[6:] + ".png")); tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = img
        uv = nt.nodes.new("ShaderNodeUVMap"); uv.uv_map = "UVMap"; nt.links.new(uv.outputs[0], tex.inputs[0])
        nt.links.new(tex.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .5
    else:
        col, metal, rough, emit = PALETTE[name]; rgb = srgb(col)
        b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Metallic"].default_value = metal; b.inputs["Roughness"].default_value = rough
        if emit: b.inputs["Emission Color"].default_value = (*rgb, 1); b.inputs["Emission Strength"].default_value = emit
        if name in ("glass", "clear"): b.inputs["Alpha"].default_value = .14 if name == "glass" else .45; m.surface_render_method = "BLENDED"
    MATS[name] = m
    return m

def finish(bm, mat, M=None, name="part", tile=.4, angle=38, uv=True):
    """Passe un bmesh (repère Three) dans Blender : normales, UV métriques, lissage."""
    if M is not None: bm.transform(M)
    lay = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    if uv:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update()
        for f in bm.faces:
            n = [abs(c) for c in f.normal]; k = n.index(max(n))
            for l in f.loops:
                x, y, z = l.vert.co
                l[lay].uv = ((z, y), (x, z), (x, y))[k][0] / tile, ((z, y), (x, z), (x, y))[k][1] / tile
    bm.transform(TO_BLENDER)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(material(mat))
    me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(angle))
    return o

def rbox(c, s, mat, r=.002, seg=3, M=None, tile=.4):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bm.transform(Matrix.Diagonal((*s, 1)))
    r = min(r, min(s) * .49)
    if r > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=r, segments=seg, profile=.5, affect="EDGES", clamp_overlap=True)
    return finish(bm, mat, (M or Matrix()) @ T(*c) if M else T(*c), tile=tile)

def rrect(w, h, r, n=5):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def ngon(r, n, ripple=0, per=2):
    return [((r - (ripple if i % per else 0)) * math.cos(2 * math.pi * i / n), (r - (ripple if i % per else 0)) * math.sin(2 * math.pi * i / n)) for i in range(n)]

def inset(p, d):
    """Rentre un profil fermé de d vers l'intérieur (normales moyennes, sens trigonométrique)."""
    out = []
    for i, (x, y) in enumerate(p):
        ax, ay = p[i - 1]; bx, by = p[(i + 1) % len(p)]; e1 = Vector((x - ax, y - ay)).normalized(); e2 = Vector((bx - x, by - y)).normalized()
        n = Vector((-e1.y - e2.y, e1.x + e2.x)); k = max(n.length_squared / 2, .5); out.append((x + n.x * d / k, y + n.y * d / k))
    return out

def prism(poly, depth, mat, M=None, r=0, seg=2, hole=None, tile=.4, angle=38):
    """Profil 2D (x, y) extrudé sur z de 0 à depth ; r = congé des arêtes de face ; hole = profil percé."""
    if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(poly, poly[1:] + poly[:1])) < 0: poly = poly[::-1]
    bm = bmesh.new(); r = min(r, depth * .49); q = [(r * (1 - math.sin(math.pi / 2 * i / seg)), r * (1 - math.cos(math.pi / 2 * i / seg))) for i in range(seg + 1)] if r else [(0, 0)]
    steps = [(d, z) for d, z in q] + [(d, depth - z) for d, z in q[::-1]]  # (retrait, hauteur)
    if r: steps = [(r - r * math.cos(math.pi / 2 * (1 - i / seg)), r - r * math.sin(math.pi / 2 * (1 - i / seg))) for i in range(seg + 1)]; steps += [(d, depth - z) for d, z in steps[::-1]]
    def shell(p, sgn):
        rings = [[bm.verts.new((x, y, z)) for x, y in (inset(p, d * sgn) if d else p)] for d, z in steps]; n = len(p)
        for a, b in zip(rings, rings[1:]):
            for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
        return rings[0], rings[-1]
    a, b = shell(poly, 1)
    if hole:
        ha, hb = shell(hole, -1)
        for o, h in ((a, ha), (b, hb)):
            es = [bm.edges.get((q[i], q[(i + 1) % len(q)])) for q in (o, h) for i in range(len(q))]; bmesh.ops.triangle_fill(bm, edges=es, use_beauty=True)
    else: bm.faces.new(a[::-1]); bm.faces.new(b)
    return finish(bm, mat, M, tile=tile, angle=angle)

def lathe(profile, mat, M=None, segs=28, tile=.4, angle=38):
    """Profil [(rayon, y)] tourné autour de Y."""
    bm = bmesh.new(); rings = []
    for r, y in profile:
        rings.append([bm.verts.new((0, y, 0))] if r < 1e-6 else [bm.verts.new((r * math.cos(2 * math.pi * i / segs), y, r * math.sin(2 * math.pi * i / segs))) for i in range(segs)])
    for p, q in zip(rings, rings[1:]):
        for i in range(segs):
            j = (i + 1) % segs
            if len(p) == 1 and len(q) == 1: break
            if len(p) == 1: bm.faces.new((p[0], q[j], q[i]))
            elif len(q) == 1: bm.faces.new((p[i], p[j], q[0]))
            else: bm.faces.new((p[i], p[j], q[j], q[i]))
    return finish(bm, mat, M, tile=tile, angle=angle)

def cyl(a, b, r, mat, segs=20, bev=.0008, r2=None, tile=.4):
    """Cylindre (ou cône) chanfreiné entre deux points."""
    a, b = Vector(a), Vector(b); d = b - a; h = d.length; r2 = r if r2 is None else r2; e = min(bev, r * .4, r2 * .4 if r2 else 1, h * .3)
    q = Vector((0, 1, 0)).rotation_difference(d.normalized()).to_matrix().to_4x4()
    return lathe([(0, 0), (r - e, 0), (r, e), (r2, h - e), (max(r2 - e, 0), h), (0, h)], mat, Matrix.Translation(a) @ q, segs, tile)

def smooth_path(pts, sub=8):
    p = [Vector(x) for x in pts]
    if len(p) < 3: return p
    p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; out = []
    for i in range(1, len(p) - 2):
        for k in range(sub):
            t = k / sub; a, b, c, d = p[i - 1:i + 3]
            out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [p[-2]]

def tube(pts, r, mat, sides=8, sub=8, smooth=True):
    """Câble ou tige cintrée passant par les points."""
    path = smooth_path(pts, sub) if smooth else [Vector(p) for p in pts]; bm = bmesh.new(); rings = []
    t0 = (path[1] - path[0]).normalized(); n = t0.orthogonal().normalized()
    for i, p in enumerate(path):
        t = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        n = (n - t * n.dot(t)).normalized(); b = t.cross(n); rad = r(i / (len(path) - 1)) if callable(r) else r
        rings.append([bm.verts.new(p + rad * (math.cos(2 * math.pi * k / sides) * n + math.sin(2 * math.pi * k / sides) * b)) for k in range(sides)])
    for p, q in zip(rings, rings[1:]):
        for k in range(sides): bm.faces.new((p[k], p[(k + 1) % sides], q[(k + 1) % sides], q[k]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    return finish(bm, mat, angle=60)

def quad(c, w, h, mat, M=None, uv=(0, 0, 1, 1)):
    """Plaque texturée face à +Z ; uv = (u0, v0, u1, v1), v vers le haut."""
    bm = bmesh.new(); lay = bm.loops.layers.uv.new("UVMap"); u0, v0, u1, v1 = uv
    vs = [bm.verts.new((x, y, 0)) for x, y in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))]
    f = bm.faces.new(vs)
    for l, t in zip(f.loops, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))): l[lay].uv = t
    return finish(bm, mat, (M or Matrix()) @ T(*c), uv=False)

def cushion(w, h, d, mat, M=None, e=.28, bend=None, n=(40, 14), tile=.22):
    """Coussin : superellipsoïde ; bend(x, y, z) déforme chaque point."""
    sp = lambda v, p: math.copysign(abs(v) ** p, v); bm = bmesh.new(); rings = []
    for i in range(n[1] + 1):
        v = -math.pi / 2 + math.pi * i / n[1]; row = []
        for j in range(1 if i in (0, n[1]) else n[0]):
            u = 2 * math.pi * j / n[0]; c = sp(math.cos(v), .55); p = Vector((w / 2 * c * sp(math.cos(u), e), h / 2 * sp(math.sin(v), .75), d / 2 * c * sp(math.sin(u), e)))
            row.append(bm.verts.new(Vector(bend(*p)) if bend else p))
        rings.append(row)
    for p, q in zip(rings, rings[1:]):
        for j in range(n[0]):
            k = (j + 1) % n[0]
            if len(p) == 1: bm.faces.new((p[0], q[j], q[k]))
            elif len(q) == 1: bm.faces.new((p[j], p[k], q[0]))
            else: bm.faces.new((p[j], p[k], q[k], q[j]))
    return finish(bm, mat, M, tile=tile, angle=80)

def pivot(o, c):
    """Place l'origine de la pièce en c (repère Three) pour qu'elle tourne sur elle-même."""
    b = TO_BLENDER @ Vector(c); o.data.transform(Matrix.Translation(-b)); o.location = b; return o

# --- petites pièces ---------------------------------------------------------
def screw(c, M=None, r=.003, mat="steelDark"):
    B = (M or Matrix()) @ T(*c); lathe([(0, .0012), (r * .45, .0012), (r * .45, .0022), (r * .8, .0022), (r, .0012), (r, 0)], mat, B @ R("x", 90), 12)

def knob(c, r=.009, h=.013, mat="ink", cap="shellDark", M=None, mark="white", n=36):
    B = (M or Matrix()) @ T(*c)
    lathe([(r * 1.16, 0), (r * 1.16, .0015), (r * 1.02, .003)], mat, B @ R("x", 90), 24)
    prism(ngon(r, n, r * .07), h, mat, B, r=min(.0012, r * .15), angle=25)
    lathe([(r * .74, 0), (r * .74, .0006), (r * .6, .0011), (0, .0011)], cap, B @ T(0, 0, h - .0003) @ R("x", 90), 24)
    if mark: rbox((0, r * .62, h + .0005), (r * .12, r * .5, .0009), mark, 0, M=B)

def button(c, w=.012, h=.006, d=.003, mat="shellGrey", M=None, r=.0012): return rbox((c[0], c[1], c[2] + d / 2), (w, h, d), mat, r, 2, M=M)

def bnc(c, M=None, ring=None):
    B = (M or Matrix()) @ T(*c) @ R("x", 90)
    lathe([(.0088, 0), (.0088, .002), (.0062, .0026), (.0062, .011), (.0058, .0115), (.005, .0115), (.005, .003), (0, .003)], "tin", B, 24)
    lathe([(.0022, .003), (.0022, .009), (.0012, .009), (.0012, .004), (0, .004)], "white", B, 12)
    for s in (0, 180): cyl(*[(B @ R("y", s) @ Vector(p)) for p in ((.006, .0085, 0), (.0078, .0085, 0))], .001, "tin", 8, 0)
    if ring: lathe([(.0112, 0), (.0112, .0009), (.009, .0009)], ring, B, 28)

def jack(c, mat, M=None):
    B = (M or Matrix()) @ T(*c) @ R("x", 90)
    lathe([(.0095, 0), (.0095, .0035), (.0078, .005), (.0078, .013), (.0068, .0145), (.0036, .0145), (.0036, .004), (0, .004)], mat, B, 24)

def vents(c, w, n, pitch=.005, th=.002, M=None, mat="ink", depth=.0012):
    for i in range(n): rbox((c[0], c[1] + (i - (n - 1) / 2) * pitch, c[2]), (w, th, depth), mat, .0008, 2, M=M)

def feet(w, d, mat="rubber", r=.008, h=.006, y=0):
    for x in (-w / 2, w / 2):
        for z in (-d / 2, d / 2): lathe([(0, y), (r * .85, y), (r, y + .001), (r, y + h), (0, y + h)], mat, T(x, 0, z), 16)

def led(c, mat="led", r=.0022, M=None):
    lathe([(r, 0), (r, .0008), (r * .7, .002), (0, .0024)], mat, (M or Matrix()) @ T(*c) @ R("x", 90), 12)

def keep(o, name): o.name = name; o["keep"] = True; return o

# --- fabrication ------------------------------------------------------------
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear()

def ao_bake(objs, size, floor):
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 24 if size > 1024 else 48; sc.cycles.use_denoising = False
    sc.world = bpy.data.worlds.new("w"); sc.world.light_settings.distance = .12 if not floor else .35
    img = bpy.data.images.new("ao", size, size); img.colorspace_settings.name = "Non-Color"
    for o in bpy.context.view_layer.objects: o.select_set(False)
    for o in objs:
        o.select_set(True); uv = o.data.uv_layers.new(name="AO"); o.data.uv_layers.active = uv
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.004, area_weight=0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    ground = None
    if floor:
        bpy.ops.mesh.primitive_plane_add(size=6); ground = bpy.context.object; ground.select_set(False)
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
    mats = {m for o in objs for m in o.data.materials}
    for m in mats:
        t = m.node_tree.nodes.new("ShaderNodeTexImage"); t.image = img; t.name = "AO"; m.node_tree.nodes.active = t
        u = m.node_tree.nodes.new("ShaderNodeUVMap"); u.uv_map = "AO"; m.node_tree.links.new(u.outputs[0], t.inputs[0])
    bpy.ops.object.bake(type="AO", margin=6, use_clear=True)
    if ground: bpy.data.objects.remove(ground)
    g = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree"); g.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    for m in mats:
        n = m.node_tree.nodes.new("ShaderNodeGroup"); n.node_tree = g; m.node_tree.links.new(m.node_tree.nodes["AO"].outputs[0], n.inputs[0])
    for o in objs: o.data.uv_layers.active = o.data.uv_layers["UVMap"]; o.data.uv_layers["UVMap"].active_render = True
    img.pack()

def build(kind, fn, ao=512, floor=True, export=True):
    reset(); fn(); objs = [o for o in bpy.data.objects if o.type == "MESH"]; groups = {}
    for o in objs:
        if not o.get("keep"): groups.setdefault(o.data.materials[0].name, []).append(o)
    out = [o for o in objs if o.get("keep")]
    for name, g in groups.items():
        for o in bpy.context.view_layer.objects: o.select_set(False)
        for o in g: o.select_set(True)
        bpy.context.view_layer.objects.active = g[0]
        if len(g) > 1: bpy.ops.object.join()
        g[0].name = name; out.append(g[0])
    for o in out:
        bpy.context.view_layer.objects.active = o; m = o.modifiers.new("wn", "WEIGHTED_NORMAL"); m.keep_sharp = True; m.weight = 60
        bpy.ops.object.modifier_apply(modifier="wn")
    tris = sum(len(p.vertices) - 2 for o in out for p in o.data.polygons)
    if ao: ao_bake(out, ao, floor)
    if export:
        for o in bpy.context.view_layer.objects: o.select_set(o in out)
        bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, kind + ".glb"), export_format="GLB", use_selection=True, export_yup=True, export_apply=True,
                                  export_animations=False, export_image_format="WEBP", export_image_quality=88)
    print(f"[ok] {kind} : {tris} triangles, {len(out)} mailles"); return out

def render(path, size=(760, 560), direction=(.75, .5, 1), samples=40):
    """Aperçu studio pour contrôler un modèle."""
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.samples = samples; sc.cycles.use_denoising = True
    pts = [o.matrix_world @ Vector(c) for o in bpy.data.objects if o.type == "MESH" for c in o.bound_box]
    lo = Vector([min(p[i] for p in pts) for i in range(3)]); hi = Vector([max(p[i] for p in pts) for i in range(3)]); mid = (lo + hi) / 2; rad = (hi - lo).length / 2
    if not sc.world: sc.world = bpy.data.worlds.new("w")
    sc.world.use_nodes = True; sc.world.node_tree.nodes["Background"].inputs[0].default_value = (.55, .6, .66, 1); sc.world.node_tree.nodes["Background"].inputs[1].default_value = .55
    bpy.ops.mesh.primitive_plane_add(size=rad * 40, location=(mid.x, mid.y, lo.z - .0002)); bpy.context.object.data.materials.append(material("paper"))
    for d, e, s in (((-1.2, -1.4, 1.8), 9, 1.2), ((1.8, -.8, .9), 3.5, 1), ((.4, 1.6, 1.4), 5, 1)):
        l = bpy.data.lights.new("a", "AREA"); l.energy = e * rad * rad * 9; l.size = s * rad * 2; o = bpy.data.objects.new("a", l); bpy.context.collection.objects.link(o)
        o.location = mid + Vector(d) * rad * 1.7; o.rotation_euler = (mid - o.location).to_track_quat("-Z", "Y").to_euler()
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); bpy.context.collection.objects.link(cam); cam.data.lens = 60; sc.camera = cam
    v = (TO_BLENDER.to_3x3() @ Vector(direction)).normalized(); cam.location = mid + v * rad * 3.7; cam.rotation_euler = (-v).to_track_quat("-Z", "Y").to_euler()
    sc.render.resolution_x, sc.render.resolution_y = size; sc.view_settings.view_transform = "AgX"; sc.render.filepath = path; bpy.ops.render.render(write_still=True)
