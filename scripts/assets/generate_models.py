#!/usr/bin/env python3
"""
Headless Blender generator for Atelier Élec.

Models are in metres, authored in Three.js coordinates (Y up, front = +Z)
and converted to Blender on the way in. Run:

  blender --background --python scripts/assets/generate_models.py
"""

from __future__ import annotations

import math
import os
import sys

import bpy
import bmesh
from mathutils import Vector

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "models")
MATS: dict[str, bpy.types.Material] = {}


def V(x: float, y: float, z: float) -> tuple[float, float, float]:
    """Three.js (x, y, z) -> Blender (x, -z, y)."""
    return (x, -z, y)


def S(sx: float, sy: float, sz: float) -> tuple[float, float, float]:
    """Three.js size (width, height, depth) -> Blender dimensions."""
    return (sx, sz, sy)


def select_only(obj: bpy.types.Object) -> None:
    if bpy.context.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def make_mat(name: str, color: tuple[float, float, float], metallic=0.0, roughness=0.5, emit=0.0, alpha=1.0):
    if name in MATS:
        return MATS[name]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emit > 0:
        bsdf.inputs["Emission Color"].default_value = (*color, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emit
    if alpha < 1:
        mat.blend_method = "BLEND"
        bsdf.inputs["Alpha"].default_value = alpha
    MATS[name] = mat
    return mat


def assign(obj: bpy.types.Object, mat: bpy.types.Material) -> None:
    obj.data.materials.clear()
    obj.data.materials.append(mat)


def uv_metric(obj: bpy.types.Object, tile: float) -> None:
    me = obj.data
    if not me.uv_layers:
        me.uv_layers.new(name="UVMap")
    bm = bmesh.new()
    bm.from_mesh(me)
    uv = bm.loops.layers.uv.active
    if uv is None:
        uv = bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        n = face.normal
        for loop in face.loops:
            co = loop.vert.co
            if abs(n.z) >= abs(n.x) and abs(n.z) >= abs(n.y):
                loop[uv].uv = (co.x / tile, co.y / tile)
            elif abs(n.x) >= abs(n.y):
                loop[uv].uv = (co.y / tile, co.z / tile)
            else:
                loop[uv].uv = (co.x / tile, co.z / tile)
    bm.to_mesh(me)
    bm.free()


def smooth(obj: bpy.types.Object, angle=math.radians(42)) -> None:
    me = obj.data
    bm = bmesh.new()
    bm.from_mesh(me)
    for edge in bm.edges:
        if len(edge.link_faces) == 2:
            edge.smooth = edge.calc_face_angle(0.0) < angle
        else:
            edge.smooth = False
    for face in bm.faces:
        face.smooth = True
    bm.to_mesh(me)
    bm.free()
    if hasattr(me, "use_auto_smooth"):
        me.use_auto_smooth = True
        me.auto_smooth_angle = angle
    else:
        select_only(obj)
        try:
            bpy.ops.object.shade_smooth_by_angle(angle=angle)
        except Exception:
            bpy.ops.object.shade_smooth()


def apply_bevel(obj: bpy.types.Object, width: float, segments: int) -> None:
    if width <= 0:
        return
    select_only(obj)
    mod = obj.modifiers.new("Bevel", "BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(48)
    try:
        bpy.ops.object.modifier_apply(modifier=mod.name)
    except Exception:
        if mod.name in obj.modifiers:
            obj.modifiers.remove(mod)


def box(center, size, mat, bevel=0.0012, segments=1, tile=0.45):
    sx, sy, sz = size
    bpy.ops.mesh.primitive_cube_add(location=V(*center))
    obj = bpy.context.active_object
    obj.dimensions = S(sx, sy, sz)
    select_only(obj)
    bpy.ops.object.transform_apply(scale=True)
    mn = min(sx, sy, sz)
    if bevel > 0 and mn > 0.01:
        apply_bevel(obj, min(bevel, mn * 0.18), segments)
    assign(obj, mat)
    if mat.name not in ("screen", "screenB"):
        uv_metric(obj, tile)
    smooth(obj)
    return obj


def cyl(center, radius, height, mat, axis="y", segs=16, tile=0.35):
    bpy.ops.mesh.primitive_cylinder_add(vertices=segs, radius=radius, depth=height, location=V(*center))
    obj = bpy.context.active_object
    if axis == "x":
        obj.rotation_euler[1] = math.pi / 2
    elif axis == "z":
        obj.rotation_euler[0] = math.pi / 2
    select_only(obj)
    bpy.ops.object.transform_apply(rotation=True)
    assign(obj, mat)
    uv_metric(obj, tile)
    smooth(obj)
    return obj


def sph(center, radius, mat, segs=16, rings=10):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=radius, location=V(*center))
    obj = bpy.context.active_object
    assign(obj, mat)
    uv_metric(obj, 0.3)
    smooth(obj, angle=math.radians(70))
    return obj


def tor(center, major, minor, mat, axis="y", major_seg=20, minor_seg=6):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major,
        minor_radius=minor,
        major_segments=major_seg,
        minor_segments=minor_seg,
        location=V(*center),
    )
    obj = bpy.context.active_object
    if axis == "z":
        obj.rotation_euler[0] = math.pi / 2
    elif axis == "x":
        obj.rotation_euler[1] = math.pi / 2
    select_only(obj)
    bpy.ops.object.transform_apply(rotation=True)
    assign(obj, mat)
    uv_metric(obj, 0.25)
    smooth(obj, angle=math.radians(70))
    return obj


def cyl_between(a, b, radius, mat, segs=10):
    mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
    d = (b[0] - a[0], b[1] - a[1], b[2] - a[2])
    length = math.sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2) or 0.001
    bpy.ops.mesh.primitive_cylinder_add(vertices=segs, radius=radius, depth=length, location=V(*mid))
    obj = bpy.context.active_object
    direction = Vector(V(*d))
    if direction.length > 1e-6:
        obj.rotation_mode = "QUATERNION"
        obj.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(direction.normalized())
    select_only(obj)
    bpy.ops.object.transform_apply(rotation=True)
    assign(obj, mat)
    uv_metric(obj, 0.3)
    smooth(obj, angle=math.radians(70))
    return obj


def cable(points, radius, mat, name="cable"):
    curve = bpy.data.curves.new(name, type="CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius
    curve.bevel_resolution = 3
    curve.resolution_u = 8
    spline = curve.splines.new("NURBS" if len(points) > 2 else "POLY")
    spline.points.add(len(points) - 1)
    if spline.type == "NURBS":
        spline.order_u = min(3, len(points))
        spline.use_endpoint_u = True
    for i, p in enumerate(points):
        spline.points[i].co = (*V(*p), 1.0)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    select_only(obj)
    bpy.ops.object.convert(target="MESH")
    obj = bpy.context.active_object
    obj.name = name
    assign(obj, mat)
    uv_metric(obj, 0.25)
    smooth(obj, angle=math.radians(70))
    return obj


def coil(center, radius, height, turns, tube, mat, name="coil"):
    pts = []
    steps = max(24, int(turns * 16))
    for i in range(steps + 1):
        t = i / steps
        a = t * turns * math.tau
        pts.append((center[0] + math.cos(a) * radius, center[1] + t * height, center[2] + math.sin(a) * radius))
    return cable(pts, tube, mat, name=name)


def screw(center, mat=None, axis="y"):
    mat = mat or MATS["steel"]
    cyl(center, 0.0024, 0.0016, mat, axis=axis, segs=10)
    if axis == "y":
        box((center[0], center[1] + 0.0009, center[2]), (0.0032, 0.0004, 0.0007), MATS["steelDark"], bevel=0)
    elif axis == "z":
        box((center[0], center[1], center[2] + 0.0009), (0.0032, 0.0007, 0.0004), MATS["steelDark"], bevel=0)


def vents(origin, count, step, size, mat=None, axis="x"):
    mat = mat or MATS["black"]
    for i in range(count):
        if axis == "x":
            box((origin[0], origin[1] - i * step, origin[2]), size, mat, bevel=0)
        else:
            box((origin[0] + i * step, origin[1], origin[2]), size, mat, bevel=0)


def keep(obj, name):
    obj.name = name
    return obj


def screen(center, w, h, mat_name="screen"):
    bpy.ops.mesh.primitive_plane_add(size=1, location=V(*center))
    obj = bpy.context.active_object
    obj.rotation_euler = (math.pi / 2, 0, 0)
    select_only(obj)
    bpy.ops.object.transform_apply(rotation=True)
    obj.scale = (w, 1.0, h)
    bpy.ops.object.transform_apply(scale=True)
    assign(obj, MATS[mat_name])
    for poly in obj.data.polygons:
        poly.use_smooth = False
    return obj


def knob(center, radius=0.009, height=0.012, mat=None, axis="z"):
    body = mat or MATS["black"]
    cyl(center, radius, height, body, axis=axis, segs=20)
    # knurl ridges
    ridges = 10
    for i in range(ridges):
        a = i * math.tau / ridges
        if axis == "z":
            box(
                (center[0] + math.cos(a) * radius * 0.92, center[1] + math.sin(a) * radius * 0.92, center[2]),
                (0.0016, 0.0016, height * 0.82),
                MATS["steelDark"],
                bevel=0,
            )
        elif axis == "y":
            box(
                (center[0] + math.cos(a) * radius * 0.92, center[1], center[2] + math.sin(a) * radius * 0.92),
                (0.0016, height * 0.82, 0.0016),
                MATS["steelDark"],
                bevel=0,
            )
    if axis == "z":
        box(
            (center[0], center[1] + radius * 0.42, center[2] + height * 0.5 + 0.001),
            (0.0022, radius * 0.85, 0.0016),
            MATS["white"],
            bevel=0,
        )
    else:
        box(
            (center[0], center[1] + height * 0.5 + 0.001, center[2] + radius * 0.42),
            (0.0022, 0.0016, radius * 0.85),
            MATS["white"],
            bevel=0,
        )


def foot_pads(xs, zs, y=0.012, mat=None):
    mat = mat or MATS["rubber"]
    for x in xs:
        for z in zs:
            box((x, y, z), (0.055, 0.02, 0.055), mat, bevel=0.002)


def tube_frame_leg(x, z, h=0.74, t=0.04):
    box((x, h / 2, z), (t, h, t), MATS["steelDark"], bevel=0.001)


def init_materials() -> None:
    make_mat("wood", (0.62, 0.42, 0.22), 0.0, 0.55)
    make_mat("woodDark", (0.28, 0.16, 0.08), 0.0, 0.62)
    make_mat("esd", (0.04, 0.16, 0.09), 0.0, 0.86)
    make_mat("steel", (0.78, 0.8, 0.82), 0.95, 0.32)
    make_mat("steelDark", (0.12, 0.13, 0.14), 0.85, 0.4)
    make_mat("black", (0.02, 0.022, 0.024), 0.15, 0.48)
    make_mat("white", (0.85, 0.84, 0.8), 0.0, 0.42)
    make_mat("cream", (0.75, 0.71, 0.6), 0.0, 0.5)
    make_mat("blue", (0.08, 0.18, 0.36), 0.25, 0.38)
    make_mat("orange", (0.72, 0.28, 0.05), 0.05, 0.46)
    make_mat("rubber", (0.015, 0.015, 0.016), 0.0, 0.9)
    make_mat("brass", (0.72, 0.52, 0.18), 0.9, 0.34)
    make_mat("red", (0.55, 0.04, 0.03), 0.05, 0.42)
    make_mat("fabric", (0.08, 0.1, 0.14), 0.0, 0.86)
    make_mat("plastic", (0.7, 0.73, 0.76), 0.0, 0.38)
    make_mat("glass", (0.75, 0.86, 0.9), 0.0, 0.05, alpha=0.28)
    make_mat("lamp", (1.0, 0.9, 0.7), 0.0, 0.3, emit=8.0)
    make_mat("rgb", (0.35, 0.85, 1.0), 0.0, 0.25, emit=6.0)
    make_mat("screen", (0.02, 0.12, 0.08), 0.0, 0.2, emit=1.5)
    make_mat("screenB", (0.12, 0.02, 0.015), 0.0, 0.2, emit=1.5)
    make_mat("led", (0.2, 1.0, 0.45), 0.0, 0.3, emit=8.0)
    make_mat("ledRed", (1.0, 0.12, 0.08), 0.0, 0.3, emit=6.0)
    make_mat("copper", (0.72, 0.38, 0.18), 0.85, 0.35)
    make_mat("yellow", (0.8, 0.62, 0.12), 0.0, 0.5)


def reset_objects() -> None:
    if bpy.context.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for mesh in list(bpy.data.meshes):
        if mesh.users == 0:
            bpy.data.meshes.remove(mesh)
    for curve in list(bpy.data.curves):
        if curve.users == 0:
            bpy.data.curves.remove(curve)


KEEP_NAMES = {"fan", "tip", "wheelL", "wheelR"}


def join_by_material() -> None:
    groups: dict[str, list[bpy.types.Object]] = {}
    for obj in list(bpy.context.scene.objects):
        if obj.type != "MESH" or not obj.material_slots or not obj.material_slots[0].material:
            continue
        if obj.name in KEEP_NAMES or obj.name.startswith("keep_"):
            continue
        groups.setdefault(obj.material_slots[0].material.name, []).append(obj)
    for objs in groups.values():
        if len(objs) < 2:
            continue
        select_only(objs[0])
        for obj in objs:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.join()


def export(kind: str) -> None:
    join_by_material()
    os.makedirs(OUT, exist_ok=True)
    path = os.path.abspath(os.path.join(OUT, f"{kind}.glb"))
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=False,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
        export_animations=False,
        export_skins=False,
        export_morph=False,
    )
    polys = 0
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH":
            polys += len(obj.data.polygons)
    print(f"EXPORT {kind:14} {polys:6} tris  {os.path.getsize(path)/1024:7.1f} KB")


def worktop(center, size):
    box(center, size, MATS["wood"], bevel=0.003, segments=2, tile=0.72)
    # darker front edge
    x, y, z = center
    sx, sy, sz = size
    box((x, y - sy * 0.15, z + sz / 2 - 0.006), (sx * 0.99, sy * 0.55, 0.012), MATS["woodDark"], bevel=0.0008, tile=0.5)


def desk_legs(points, h=0.74):
    for x, z in points:
        tube_frame_leg(x, z, h=h, t=0.038)
        box((x, 0.012, z), (0.05, 0.02, 0.05), MATS["rubber"], bevel=0.002)


def desk_straight():
    worktop((0, 0.76, 0), (1.6, 0.04, 0.75))
    desk_legs([(-0.74, -0.3), (0.74, -0.3), (-0.74, 0.3), (0.74, 0.3)])
    box((0, 0.18, 0), (1.42, 0.02, 0.02), MATS["steelDark"], bevel=0)
    box((0, 0.18, -0.28), (1.42, 0.02, 0.02), MATS["steelDark"], bevel=0)
    box((0, 0.18, 0.28), (1.42, 0.02, 0.02), MATS["steelDark"], bevel=0)
    box((0, 0.34, 0), (1.38, 0.016, 0.48), MATS["wood"], bevel=0.001, tile=0.7)
    box((0, 0.786, 0.02), (1.18, 0.005, 0.48), MATS["esd"], bevel=0, tile=0.28)
    box((0, 0.789, -0.22), (1.16, 0.0015, 0.008), MATS["yellow"], bevel=0)
    for x in (-0.68, 0.68):
        box((x, 0.98, -0.3), (0.028, 0.4, 0.028), MATS["steelDark"], bevel=0.0008)
    box((0, 1.17, -0.28), (1.42, 0.018, 0.18), MATS["wood"], bevel=0.0015, tile=0.6)
    cyl((0.55, 0.786, -0.18), 0.016, 0.01, MATS["steelDark"], segs=16)
    box((0, 0.62, -0.34), (1.2, 0.04, 0.05), MATS["steelDark"], bevel=0.001)


def desk_l():
    worktop((0, 0.76, 0), (1.8, 0.04, 0.72))
    # return meets the front edge of the main top
    box((0.59, 0.758, 0.86), (0.62, 0.036, 0.96), MATS["wood"], bevel=0.0025, segments=2, tile=0.7)
    desk_legs([(-0.82, -0.28), (0.82, -0.28), (-0.82, 0.28), (0.42, 1.22), (0.82, 1.22)])
    box((0, 0.2, -0.26), (1.55, 0.02, 0.02), MATS["steelDark"], bevel=0)
    box((0.62, 0.2, 0.7), (0.02, 0.02, 0.9), MATS["steelDark"], bevel=0)
    box((-0.1, 0.788, 0.02), (1.12, 0.005, 0.46), MATS["esd"], bevel=0, tile=0.28)
    box((0.59, 0.782, 0.9), (0.42, 0.004, 0.7), MATS["esd"], bevel=0, tile=0.28)
    for x in (-0.7, 0.7):
        box((x, 0.98, -0.28), (0.03, 0.4, 0.03), MATS["steelDark"], bevel=0.0008)
    box((0, 1.18, -0.24), (1.5, 0.02, 0.22), MATS["woodDark"], bevel=0.0015, tile=0.6)
    box((0, 0.55, -0.32), (1.4, 0.05, 0.04), MATS["steelDark"], bevel=0.001)


def desk_gaming():
    box((0, 0.755, 0), (1.6, 0.05, 0.78), MATS["black"], bevel=0.004, segments=2, tile=0.4)
    box((0, 0.72, 0.37), (1.58, 0.06, 0.03), MATS["steelDark"], bevel=0.001)
    box((0, 0.685, 0.35), (1.36, 0.012, 0.012), MATS["rgb"], bevel=0)
    desk_legs([(-0.72, -0.32), (0.72, -0.32), (-0.72, 0.32), (0.72, 0.32)], h=0.73)
    box((0, 0.16, 0), (1.35, 0.02, 0.02), MATS["steel"], bevel=0)
    cyl((0.58, 0.786, -0.16), 0.028, 0.012, MATS["steelDark"], segs=18)
    tor((-0.7, 0.7, 0.22), 0.035, 0.005, MATS["steel"], axis="x", major_seg=16, minor_seg=6)
    box((-0.7, 0.66, 0.22), (0.012, 0.08, 0.012), MATS["steel"], bevel=0)


def chair():
    length, inset = 0.30, 0.045
    for i in range(5):
        ang = i * math.tau / 5
        bpy.ops.mesh.primitive_cube_add(location=(0, 0, 0.058))
        obj = bpy.context.active_object
        obj.dimensions = (length, 0.042, 0.018)
        select_only(obj)
        bpy.ops.object.transform_apply(scale=True)
        for vert in obj.data.vertices:
            vert.co.x += inset + length / 2
        obj.rotation_euler[2] = ang
        select_only(obj)
        bpy.ops.object.transform_apply(rotation=True)
        assign(obj, MATS["steelDark"])
        uv_metric(obj, 0.3)
        smooth(obj)
        apply_bevel(obj, 0.003, 2)
        dist = inset + length
        x = dist * math.cos(ang)
        z = -dist * math.sin(ang)
        cyl((x, 0.038, z), 0.008, 0.032, MATS["steel"], segs=12)
        # twin caster wheels
        for side in (-0.012, 0.012):
            wx = x + math.cos(ang + math.pi / 2) * side
            wz = z - math.sin(ang + math.pi / 2) * side
            wheel = cyl((wx, 0.022, wz), 0.022, 0.012, MATS["rubber"], axis="z", segs=16)
            if i == 0 and side < 0:
                keep(wheel, "wheelL")
            elif i == 0 and side > 0:
                keep(wheel, "wheelR")
        cyl((x, 0.03, z), 0.01, 0.01, MATS["steelDark"], segs=10)
    cyl((0, 0.30, 0), 0.028, 0.38, MATS["steel"], segs=20)
    cyl((0, 0.13, 0), 0.058, 0.035, MATS["steelDark"], segs=20)
    cyl((0, 0.46, 0), 0.034, 0.04, MATS["steel"], segs=16)
    box((0, 0.475, 0.01), (0.24, 0.028, 0.2), MATS["steelDark"], bevel=0.003, segments=2)
    # seat cushion with piping
    box((0, 0.525, 0.01), (0.50, 0.075, 0.47), MATS["fabric"], bevel=0.016, segments=3, tile=0.18)
    box((0, 0.50, 0.01), (0.51, 0.012, 0.48), MATS["black"], bevel=0.004)
    # lumbar + back
    box((0, 0.78, 0.205), (0.44, 0.42, 0.05), MATS["fabric"], bevel=0.012, segments=3, tile=0.18)
    box((0, 0.98, 0.21), (0.36, 0.10, 0.055), MATS["fabric"], bevel=0.01, segments=2, tile=0.18)
    box((0, 0.70, 0.20), (0.18, 0.08, 0.035), MATS["black"], bevel=0.006)
    box((0, 0.62, 0.18), (0.05, 0.22, 0.03), MATS["steelDark"], bevel=0.002)
    for s in (-1, 1):
        box((s * 0.27, 0.64, 0.02), (0.055, 0.022, 0.26), MATS["black"], bevel=0.006, segments=2)
        box((s * 0.27, 0.655, 0.02), (0.048, 0.012, 0.22), MATS["fabric"], bevel=0.004)
        cyl_between((s * 0.22, 0.50, 0.05), (s * 0.27, 0.63, 0.02), 0.011, MATS["steel"], segs=10)
        cyl_between((s * 0.22, 0.50, -0.04), (s * 0.27, 0.63, -0.02), 0.011, MATS["steel"], segs=10)
    # tilt lever
    cyl_between((0.08, 0.46, 0.02), (0.16, 0.44, 0.08), 0.006, MATS["steel"], segs=8)
    sph((0.165, 0.438, 0.085), 0.01, MATS["black"], segs=10, rings=8)


def microscope():
    # Fallback procédural si le GLB Poly Haven n'est pas encore empaqueté.
    box((0, 0.016, 0.0), (0.24, 0.024, 0.32), MATS["steelDark"], bevel=0.003, segments=2)
    box((0, 0.032, 0.02), (0.16, 0.01, 0.14), MATS["black"], bevel=0.001)
    for x, z in ((-0.09, -0.12), (0.09, -0.12), (-0.09, 0.12), (0.09, 0.12)):
        cyl((x, 0.006, z), 0.012, 0.01, MATS["rubber"], segs=12)
    cyl((0, 0.22, -0.11), 0.018, 0.36, MATS["steel"], segs=20)
    box((0, 0.40, -0.04), (0.10, 0.12, 0.14), MATS["white"], bevel=0.004, segments=2)
    # trinocular head
    box((0, 0.46, 0.02), (0.11, 0.06, 0.10), MATS["steelDark"], bevel=0.003, segments=2)
    cyl((0, 0.54, -0.01), 0.016, 0.10, MATS["black"], segs=16)
    cyl((0, 0.60, -0.01), 0.022, 0.018, MATS["steel"], segs=18)
    cyl_between((-0.018, 0.47, 0.04), (-0.048, 0.54, 0.09), 0.013, MATS["black"], segs=14)
    cyl_between((0.018, 0.47, 0.04), (0.048, 0.54, 0.09), 0.013, MATS["black"], segs=14)
    cyl((-0.05, 0.55, 0.10), 0.014, 0.016, MATS["rubber"], axis="z", segs=14)
    cyl((0.05, 0.55, 0.10), 0.014, 0.016, MATS["rubber"], axis="z", segs=14)
    # revolving nosepiece + objectives
    cyl((0, 0.355, 0.05), 0.032, 0.028, MATS["steelDark"], segs=20)
    for i, col in enumerate(("brass", "steel", "steel", "black")):
        a = i * math.tau / 4
        cyl((math.sin(a) * 0.022, 0.31, 0.05 + math.cos(a) * 0.014), 0.008, 0.05, MATS[col], segs=12)
    box((0, 0.175, 0.04), (0.16, 0.012, 0.13), MATS["black"], bevel=0.001)
    box((0, 0.183, 0.04), (0.07, 0.003, 0.05), MATS["glass"], bevel=0)
    for s in (-1, 1):
        box((s * 0.05, 0.188, 0.08), (0.042, 0.006, 0.012), MATS["steel"], bevel=0)
        cyl((s * 0.078, 0.24, -0.05), 0.02, 0.018, MATS["black"], axis="x", segs=16)
        cyl((s * 0.086, 0.20, -0.02), 0.013, 0.016, MATS["steel"], axis="x", segs=14)
    cyl((0, 0.095, 0.03), 0.024, 0.014, MATS["lamp"], segs=18)
    cable([(0.08, 0.04, -0.12), (0.14, 0.02, -0.18), (0.18, 0.012, -0.22)], 0.0035, MATS["black"])


def solder():
    box((0, 0.038, 0), (0.20, 0.062, 0.16), MATS["blue"], bevel=0.004, segments=3)
    box((0, 0.012, 0), (0.21, 0.016, 0.17), MATS["steelDark"], bevel=0.002)
    box((0, 0.068, 0.078), (0.19, 0.05, 0.008), MATS["black"], bevel=0.001)
    screen((-0.038, 0.072, 0.084), 0.062, 0.030)
    knob((0.055, 0.070, 0.078), 0.012, 0.012, MATS["black"], axis="z")
    for x in (-0.08, 0.08):
        screw((x, 0.07, 0.083), axis="z")
    # stand + spring holster
    cyl((0.12, 0.018, -0.02), 0.038, 0.012, MATS["steelDark"], segs=20)
    coil((0.12, 0.03, -0.02), 0.016, 0.055, 6, 0.0018, MATS["steel"], name="keep_spring")
    # brass wool cup + sponge
    cyl((-0.07, 0.07, -0.03), 0.022, 0.016, MATS["steel"], segs=16)
    sph((-0.07, 0.082, -0.03), 0.016, MATS["brass"], segs=14, rings=10)
    box((-0.07, 0.068, 0.04), (0.046, 0.012, 0.034), MATS["yellow"], bevel=0.002)
    # iron resting in holster, tip named for glow
    cyl_between((0.12, 0.09, -0.02), (0.155, 0.175, 0.03), 0.008, MATS["black"], segs=14)
    cyl_between((0.155, 0.175, 0.03), (0.172, 0.205, 0.05), 0.004, MATS["steel"], segs=10)
    tip = cyl_between((0.172, 0.205, 0.05), (0.180, 0.218, 0.058), 0.0018, MATS["brass"], segs=8)
    keep(tip, "tip")
    coil((0.04, 0.02, -0.07), 0.018, 0.01, 4, 0.0026, MATS["black"], name="keep_cord")
    cable([(0.02, 0.03, -0.07), (-0.04, 0.02, -0.10), (-0.10, 0.012, -0.13)], 0.0032, MATS["black"])
    cyl((0.078, 0.055, 0.082), 0.0032, 0.004, MATS["led"], axis="z", segs=10)
    for i, x in enumerate((-0.078, -0.062, -0.046)):
        box((x, 0.048, 0.084), (0.011, 0.007, 0.004), MATS["steelDark"], bevel=0.0004)
    vents((0.101, 0.05, 0.0), 5, 0.01, (0.004, 0.005, 0.08))


def hotair():
    box((0, 0.042, 0), (0.22, 0.07, 0.17), MATS["steelDark"], bevel=0.0035, segments=3)
    box((0, 0.012, 0), (0.23, 0.016, 0.18), MATS["black"], bevel=0.0015)
    box((0, 0.078, 0.082), (0.20, 0.055, 0.008), MATS["black"], bevel=0.001)
    screen((-0.045, 0.082, 0.088), 0.068, 0.032)
    knob((0.04, 0.080, 0.082), 0.012, 0.012, MATS["black"], axis="z")
    knob((0.075, 0.080, 0.082), 0.009, 0.01, MATS["steelDark"], axis="z")
    # wand cradle
    cyl((0.07, 0.09, -0.02), 0.02, 0.028, MATS["black"], segs=16)
    cyl_between((0.07, 0.11, -0.01), (0.12, 0.19, 0.05), 0.012, MATS["black"], segs=14)
    cyl_between((0.12, 0.19, 0.05), (0.145, 0.225, 0.078), 0.008, MATS["steel"], segs=12)
    cyl((0.15, 0.232, 0.084), 0.006, 0.012, MATS["brass"], axis="z", segs=10)
    coil((0.02, 0.03, -0.08), 0.02, 0.012, 5, 0.003, MATS["rubber"], name="keep_hose")
    cable([(0.03, 0.04, -0.08), (-0.04, 0.025, -0.11), (-0.11, 0.012, -0.14)], 0.0036, MATS["black"])
    cyl((-0.085, 0.08, 0.086), 0.0032, 0.004, MATS["ledRed"], axis="z", segs=10)
    vents((0.111, 0.055, 0.0), 6, 0.01, (0.004, 0.005, 0.09))
    for x in (-0.09, 0.09):
        screw((x, 0.078, 0.087), axis="z")


def scope():
    box((0, 0.095, 0), (0.38, 0.16, 0.20), MATS["blue"], bevel=0.004, segments=3)
    box((0, 0.018, 0), (0.39, 0.02, 0.21), MATS["steelDark"], bevel=0.002)
    box((-0.04, 0.108, 0.092), (0.24, 0.125, 0.016), MATS["black"], bevel=0.002)
    screen((-0.04, 0.110, 0.102), 0.20, 0.108)
    # right control deck
    box((0.135, 0.105, 0.098), (0.09, 0.13, 0.01), MATS["steelDark"], bevel=0.001)
    for i in range(6):
        box((0.135, 0.155 - i * 0.02, 0.105), (0.032, 0.012, 0.004), MATS["black"], bevel=0.0004)
    for i, x in enumerate((-0.14, -0.08, -0.02, 0.04)):
        knob((x, 0.038, 0.098), 0.013, 0.013, MATS["black"] if i % 2 == 0 else MATS["steelDark"], axis="z")
    # 4 BNC + probe cables
    colors = ("yellow", "blue", "orange", "red")
    for i, x in enumerate((-0.15, -0.11, -0.07, -0.03)):
        cyl((x, 0.042, 0.104), 0.007, 0.012, MATS["steel"], axis="z", segs=12)
        cable(
            [(x, 0.042, 0.11), (x - 0.02, 0.02, 0.16), (x - 0.04, 0.012, 0.20), (x - 0.01, 0.01, 0.24)],
            0.0024,
            MATS[colors[i]],
        )
        cyl((x - 0.01, 0.012, 0.25), 0.004, 0.03, MATS["black"], axis="z", segs=8)
    box((0, 0.178, -0.02), (0.24, 0.012, 0.045), MATS["steelDark"], bevel=0.001)
    cyl_between((-0.11, 0.178, -0.02), (0.11, 0.21, -0.02), 0.007, MATS["rubber"], segs=10)
    for x in (-0.16, 0.16):
        box((x, 0.012, 0.06), (0.042, 0.014, 0.028), MATS["rubber"], bevel=0.002)
        screw((x, 0.175, 0.0))
    cyl((0.165, 0.15, 0.102), 0.0034, 0.004, MATS["led"], axis="z", segs=10)
    vents((0.191, 0.13, 0.0), 7, 0.012, (0.004, 0.006, 0.10))
    cable([(0.0, 0.04, -0.10), (0.06, 0.02, -0.14), (0.12, 0.012, -0.18)], 0.004, MATS["black"])


def psu():
    box((0, 0.08, 0), (0.28, 0.14, 0.22), MATS["steelDark"], bevel=0.0035, segments=3)
    box((0, 0.014, 0), (0.29, 0.018, 0.23), MATS["black"], bevel=0.0015)
    box((0, 0.09, 0.108), (0.26, 0.11, 0.01), MATS["black"], bevel=0.001)
    screen((-0.055, 0.118, 0.115), 0.078, 0.034, "screen")
    screen((0.055, 0.118, 0.115), 0.078, 0.034, "screenB")
    knob((-0.055, 0.062, 0.112), 0.013, 0.013, MATS["black"], axis="z")
    knob((0.055, 0.062, 0.112), 0.013, 0.013, MATS["black"], axis="z")
    # banana posts + leads
    cyl((-0.03, 0.042, 0.118), 0.009, 0.014, MATS["red"], axis="z", segs=14)
    cyl((0.03, 0.042, 0.118), 0.009, 0.014, MATS["black"], axis="z", segs=14)
    cyl((0.0, 0.042, 0.118), 0.009, 0.014, MATS["brass"], axis="z", segs=14)
    cable([(-0.03, 0.042, 0.13), (-0.08, 0.02, 0.18), (-0.12, 0.012, 0.22)], 0.0028, MATS["red"])
    cable([(0.03, 0.042, 0.13), (0.08, 0.02, 0.18), (0.12, 0.012, 0.22)], 0.0028, MATS["black"])
    cyl((-0.12, 0.012, 0.23), 0.003, 0.028, MATS["steel"], axis="z", segs=8)
    cyl((0.12, 0.012, 0.23), 0.003, 0.028, MATS["steel"], axis="z", segs=8)
    cyl((0.115, 0.12, 0.114), 0.0035, 0.004, MATS["led"], axis="z", segs=10)
    box((0.12, 0.07, 0.114), (0.018, 0.012, 0.006), MATS["red"], bevel=0.001)
    vents((0.141, 0.11, 0.0), 6, 0.014, (0.004, 0.006, 0.12))
    cable([(0, 0.04, -0.11), (0.05, 0.02, -0.15), (0.12, 0.012, -0.18)], 0.004, MATS["black"])
    for x in (-0.12, 0.12):
        screw((x, 0.15, 0.0))


def meter():
    box((0, 0.095, 0), (0.092, 0.168, 0.042), MATS["orange"], bevel=0.004, segments=3)
    box((0, 0.095, 0.004), (0.078, 0.148, 0.03), MATS["black"], bevel=0.002)
    screen((0, 0.138, 0.022), 0.058, 0.032)
    knob((0, 0.078, 0.02), 0.018, 0.012, MATS["black"], axis="z")
    for i, x in enumerate((-0.02, 0.0, 0.02)):
        cyl((x, 0.038, 0.02), 0.0065, 0.009, MATS["steelDark"], axis="z", segs=12)
    cable([(-0.02, 0.038, 0.026), (-0.04, 0.02, 0.06), (-0.05, 0.012, 0.10)], 0.0022, MATS["red"])
    cable([(0.02, 0.038, 0.026), (0.04, 0.02, 0.06), (0.05, 0.012, 0.10)], 0.0022, MATS["black"])
    cyl((-0.05, 0.012, 0.11), 0.0024, 0.04, MATS["steel"], axis="z", segs=8)
    cyl((0.05, 0.012, 0.11), 0.0024, 0.04, MATS["steel"], axis="z", segs=8)
    box((0, 0.028, -0.022), (0.062, 0.005, 0.032), MATS["black"], bevel=0.001)
    cyl((0, 0.158, 0.02), 0.003, 0.004, MATS["led"], axis="z", segs=8)
    for x, y in ((-0.036, 0.16), (0.036, 0.16), (-0.036, 0.03), (0.036, 0.03)):
        screw((x, y, 0.022), axis="z")


def drawers():
    box((0, 0.45, 0), (0.46, 0.9, 0.36), MATS["steelDark"], bevel=0.002, segments=1)
    box((0, 0.45, 0.0), (0.44, 0.86, 0.34), MATS["black"], bevel=0)
    colors = ["plastic", "cream", "blue", "orange", "white", "esd"]
    for row in range(7):
        for col in range(4):
            x = -0.155 + col * 0.103
            y = 0.12 + row * 0.115
            box((x, y, 0.182), (0.094, 0.1, 0.012), MATS[colors[(row + col) % len(colors)]], bevel=0.0008)
            box((x, y - 0.02, 0.192), (0.028, 0.008, 0.008), MATS["steelDark"], bevel=0)
            box((x, y + 0.028, 0.19), (0.06, 0.016, 0.003), MATS["white"], bevel=0)
    box((0, 0.02, 0), (0.48, 0.02, 0.38), MATS["steelDark"], bevel=0.001)
    cyl((0.2, 0.86, 0.19), 0.004, 0.006, MATS["led"], axis="z", segs=8)


def fume():
    box((0, 0.095, 0), (0.20, 0.16, 0.20), MATS["black"], bevel=0.003, segments=3)
    box((0, 0.018, 0), (0.21, 0.02, 0.21), MATS["steelDark"], bevel=0.0015)
    box((0, 0.125, 0.098), (0.13, 0.09, 0.008), MATS["steelDark"], bevel=0.001)
    for i in range(6):
        box((0, 0.158 - i * 0.014, 0.104), (0.11, 0.004, 0.003), MATS["steel"], bevel=0)
    # spinning fan behind the grill
    hub = cyl((0, 0.125, 0.07), 0.012, 0.01, MATS["steel"], axis="z", segs=12)
    keep(hub, "fan")
    for i in range(5):
        a = i * math.tau / 5
        blade = box((math.cos(a) * 0.028, 0.125 + math.sin(a) * 0.028, 0.07), (0.036, 0.012, 0.004), MATS["steelDark"], bevel=0.0006)
        # parent-less blades still rotate if we rotate the fan hub only; keep blades joined visually
        blade.name = f"keep_blade{i}"
    cyl((0, 0.185, 0), 0.038, 0.018, MATS["steelDark"], segs=18)
    joints = [(0.0, 0.20, 0.0), (0.05, 0.30, 0.04), (0.12, 0.38, 0.10), (0.17, 0.34, 0.18)]
    for a, b in zip(joints, joints[1:]):
        cyl_between(a, b, 0.011, MATS["steel"], segs=12)
        sph(b, 0.017, MATS["steelDark"], segs=12, rings=8)
    cyl_between((0.17, 0.34, 0.18), (0.19, 0.31, 0.25), 0.022, MATS["black"], segs=14)
    tor((0.19, 0.305, 0.26), 0.03, 0.0045, MATS["rubber"], axis="z", major_seg=18, minor_seg=8)
    cyl((-0.07, 0.16, 0.102), 0.004, 0.005, MATS["led"], axis="z", segs=10)
    cable([(0.06, 0.04, -0.09), (0.10, 0.02, -0.13), (0.14, 0.012, -0.16)], 0.0035, MATS["black"])
    vents((0.101, 0.14, 0.0), 5, 0.014, (0.004, 0.006, 0.10))


def lamp():
    # Fallback if the Poly Haven lamp is not packed yet.
    cyl((0, 0.012, 0), 0.075, 0.022, MATS["steelDark"], segs=28)
    cyl((0, 0.11, 0), 0.013, 0.18, MATS["steel"], segs=14)
    sph((0, 0.20, 0), 0.02, MATS["steelDark"], segs=14, rings=10)
    cyl_between((0, 0.20, 0), (0.11, 0.34, 0.03), 0.011, MATS["steel"], segs=12)
    sph((0.11, 0.34, 0.03), 0.018, MATS["steelDark"], segs=12, rings=8)
    cyl_between((0.11, 0.34, 0.03), (0.20, 0.46, 0.09), 0.011, MATS["steel"], segs=12)
    sph((0.20, 0.46, 0.09), 0.018, MATS["steelDark"], segs=12, rings=8)
    tor((0.22, 0.43, 0.13), 0.05, 0.009, MATS["white"], axis="z", major_seg=28, minor_seg=10)
    tor((0.22, 0.43, 0.136), 0.042, 0.0035, MATS["lamp"], axis="z", major_seg=24, minor_seg=8)
    cyl((0.22, 0.43, 0.13), 0.034, 0.004, MATS["glass"], axis="z", segs=22)
    cyl_between((0.20, 0.46, 0.09), (0.22, 0.43, 0.11), 0.008, MATS["steel"], segs=10)
    cable([(0.02, 0.02, -0.04), (0.08, 0.015, -0.1), (0.14, 0.01, -0.14)], 0.004, MATS["black"])


def peg_tools():
    box((0, 1.35, 0), (1.12, 0.92, 0.018), MATS["plastic"], bevel=0.001, tile=0.2)
    box((0, 1.35, -0.01), (1.16, 0.96, 0.01), MATS["steelDark"], bevel=0.001)
    for x in (-0.5, 0.5):
        for y in (1.0, 1.7):
            screw((x, y, 0.012), axis="z")

    def driver(x, grip, y=1.52):
        cyl((x, y, 0.038), 0.01, 0.12, MATS[grip], segs=12)
        cyl((x, y + 0.13, 0.038), 0.0034, 0.16, MATS["steel"], segs=10)
        box((x, y - 0.07, 0.038), (0.016, 0.012, 0.016), MATS["black"], bevel=0.001)

    def plier(x, grip, y=1.52, jaw=0.03):
        cyl_between((x - 0.014, y - 0.09, 0.032), (x - 0.004, y + 0.05, 0.042), 0.0065, MATS[grip], segs=10)
        cyl_between((x + 0.014, y - 0.09, 0.032), (x + 0.004, y + 0.05, 0.042), 0.0065, MATS[grip], segs=10)
        box((x, y + 0.075, 0.044), (jaw, 0.042, 0.012), MATS["steel"], bevel=0.0008)
        cyl((x, y + 0.05, 0.04), 0.005, 0.01, MATS["steelDark"], axis="z", segs=8)

    plier(-0.42, "red", 1.58, 0.026)  # flush cutters
    plier(-0.24, "orange", 1.50, 0.032)  # strippers
    plier(-0.06, "blue", 1.56, 0.03)  # needle-nose
    driver(0.12, "black")
    driver(0.24, "yellow", 1.48)
    driver(0.36, "red", 1.54)
    # tweezers
    cyl_between((0.46, 1.40, 0.03), (0.452, 1.56, 0.042), 0.002, MATS["steel"], segs=8)
    cyl_between((0.475, 1.40, 0.03), (0.468, 1.56, 0.042), 0.002, MATS["steel"], segs=8)
    # caliper
    box((-0.40, 1.22, 0.03), (0.16, 0.018, 0.01), MATS["steel"], bevel=0.0006)
    box((-0.46, 1.22, 0.036), (0.012, 0.04, 0.008), MATS["steelDark"], bevel=0)
    box((-0.34, 1.22, 0.036), (0.012, 0.03, 0.008), MATS["steelDark"], bevel=0)
    box((0, 1.00, 0.022), (1.02, 0.022, 0.032), MATS["steel"], bevel=0.0008)


def helping():
    box((0, 0.012, 0), (0.18, 0.02, 0.12), MATS["steelDark"], bevel=0.002, segments=2)
    cyl((0, 0.024, 0), 0.014, 0.022, MATS["steel"], segs=14)
    for s in (-1, 1):
        sph((s * 0.02, 0.04, 0), 0.01, MATS["steelDark"], segs=10, rings=8)
        cyl_between((s * 0.02, 0.04, 0), (s * 0.08, 0.13, 0.035), 0.0045, MATS["steel"], segs=10)
        sph((s * 0.08, 0.13, 0.035), 0.009, MATS["steelDark"], segs=10, rings=8)
        # alligator clip
        box((s * 0.09, 0.145, 0.04), (0.028, 0.01, 0.012), MATS["steel"], bevel=0.0006)
        box((s * 0.102, 0.145, 0.04), (0.016, 0.006, 0.01), MATS["black"], bevel=0)
        cyl((s * 0.078, 0.145, 0.04), 0.004, 0.01, MATS["brass"], axis="x", segs=8)
    cyl_between((0, 0.035, 0), (0, 0.11, 0.045), 0.004, MATS["brass"], segs=10)
    tor((0, 0.125, 0.055), 0.028, 0.0038, MATS["brass"], axis="z", major_seg=22, minor_seg=8)
    cyl((0, 0.125, 0.055), 0.022, 0.002, MATS["glass"], axis="z", segs=18)


def breadboard():
    box((0, 0.008, 0), (0.168, 0.014, 0.108), MATS["white"], bevel=0.001, tile=0.1)
    box((0, 0.016, -0.042), (0.152, 0.003, 0.01), MATS["blue"], bevel=0)
    box((0, 0.016, 0.042), (0.152, 0.003, 0.01), MATS["red"], bevel=0)
    box((0, 0.016, 0), (0.012, 0.003, 0.058), MATS["steelDark"], bevel=0)
    cable([(-0.05, 0.022, -0.012), (-0.02, 0.045, 0.0), (0.03, 0.022, 0.018)], 0.0013, MATS["orange"])
    cable([(0.035, 0.022, -0.022), (0.045, 0.04, 0.0), (0.055, 0.022, 0.022)], 0.0013, MATS["blue"])
    cable([(-0.02, 0.022, 0.02), (0.0, 0.038, 0.01), (0.02, 0.022, -0.015)], 0.0013, MATS["yellow"])
    cable([(-0.06, 0.022, 0.01), (-0.04, 0.036, -0.02), (-0.01, 0.022, -0.025)], 0.0013, MATS["red"])
    # DIP IC
    box((0.0, 0.024, -0.005), (0.028, 0.01, 0.014), MATS["black"], bevel=0.0006)
    for i in range(4):
        box((-0.01 + i * 0.007, 0.02, 0.006), (0.002, 0.006, 0.004), MATS["steel"], bevel=0)
        box((-0.01 + i * 0.007, 0.02, -0.016), (0.002, 0.006, 0.004), MATS["steel"], bevel=0)
    cyl((0.02, 0.032, 0.012), 0.0026, 0.022, MATS["cream"], axis="x", segs=10)
    cyl((0.009, 0.032, 0.012), 0.0029, 0.003, MATS["red"], axis="x", segs=8)
    cyl((0.028, 0.032, 0.012), 0.0029, 0.003, MATS["brass"], axis="x", segs=8)
    cyl((-0.035, 0.03, -0.016), 0.0032, 0.013, MATS["led"], segs=10)
    cyl((-0.035, 0.02, -0.022), 0.0008, 0.02, MATS["steel"], segs=6)


def monitor():
    cyl((0, 0.008, 0), 0.09, 0.012, MATS["steelDark"], segs=24)
    box((0, 0.1, -0.005), (0.05, 0.16, 0.03), MATS["steel"], bevel=0.002)
    box((0, 0.11, 0.01), (0.08, 0.02, 0.06), MATS["steelDark"], bevel=0.001)
    box((0, 0.36, 0), (0.58, 0.34, 0.02), MATS["black"], bevel=0.002, segments=2)
    screen((0, 0.36, 0.012), 0.52, 0.29)
    cyl((0.26, 0.2, 0.012), 0.003, 0.004, MATS["led"], axis="z", segs=8)
    cable([(0, 0.2, -0.02), (0.04, 0.08, -0.06), (0.1, 0.02, -0.1)], 0.004, MATS["black"])


def pc():
    box((0, 0.24, 0), (0.22, 0.46, 0.46), MATS["black"], bevel=0.003, segments=2)
    box((0.108, 0.25, 0), (0.008, 0.4, 0.38), MATS["glass"], bevel=0)
    # front mesh suggestion
    box((-0.108, 0.25, 0), (0.006, 0.4, 0.36), MATS["steelDark"], bevel=0)
    for i, y in enumerate((0.34, 0.18)):
        tor((-0.1, y, 0.05), 0.055, 0.008, MATS["steel"], axis="x", major_seg=18, minor_seg=6)
        cyl((-0.1, y, 0.05), 0.02, 0.012, MATS["black"], axis="x", segs=12)
        tor((-0.102, y, 0.05), 0.04, 0.003, MATS["rgb"], axis="x", major_seg=16, minor_seg=6)
    cyl((0.0, 0.44, 0.2), 0.006, 0.008, MATS["led"], segs=8)
    box((0, 0.01, 0), (0.24, 0.015, 0.48), MATS["steelDark"], bevel=0.001)
    # feet
    for z in (-0.16, 0.16):
        box((0, 0.008, z), (0.16, 0.01, 0.03), MATS["rubber"], bevel=0.001)


def keyboard():
    box((0, 0.012, 0), (0.44, 0.016, 0.15), MATS["black"], bevel=0.0015, tile=0.2)
    bm = bmesh.new()
    cols, rows = 14, 5
    kw, kd, gap = 0.016, 0.016, 0.0045
    ox = -((cols - 1) * (kw + gap)) / 2
    oz = -((rows - 1) * (kd + gap)) / 2 + 0.005
    for r in range(rows):
        for c in range(cols):
            if r == 4 and (c < 3 or c > 10):
                continue
            w = 0.09 if (r == 4 and c == 6) else kw
            cx = ox + c * (kw + gap)
            if r == 4 and c > 6:
                cx += 0.03
            res = bmesh.ops.create_cube(bm, size=1.0)
            verts = res["verts"]
            bmesh.ops.scale(bm, verts=verts, vec=S(w, 0.01, kd))
            bmesh.ops.translate(bm, verts=verts, vec=V(cx, 0.026, oz + r * (kd + gap)))
    me = bpy.data.meshes.new("keys")
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new("keys", me)
    bpy.context.collection.objects.link(obj)
    assign(obj, MATS["plastic"])
    uv_metric(obj, 0.15)
    smooth(obj)
    box((0.18, 0.01, 0.04), (0.06, 0.012, 0.1), MATS["black"], bevel=0.002)
    cable([(0.15, 0.01, -0.07), (0.22, 0.008, -0.1)], 0.0025, MATS["black"])


def bins():
    box((0, 0.02, 0), (0.38, 0.02, 0.18), MATS["steelDark"], bevel=0.001)
    specs = [(-0.12, "blue"), (0.0, "orange"), (0.12, "esd")]
    for x, col in specs:
        box((x, 0.07, 0), (0.11, 0.09, 0.14), MATS[col], bevel=0.0015)
        # open top lip
        box((x, 0.11, 0.04), (0.1, 0.012, 0.008), MATS["white"], bevel=0)
        box((x, 0.06, 0.072), (0.08, 0.04, 0.004), MATS["white"], bevel=0)


def spool():
    box((0, 0.008, 0), (0.10, 0.014, 0.07), MATS["black"], bevel=0.0015)
    cyl((0, 0.042, 0), 0.024, 0.022, MATS["brass"], axis="x", segs=22)
    cyl((-0.014, 0.042, 0), 0.032, 0.004, MATS["cream"], axis="x", segs=22)
    cyl((0.014, 0.042, 0), 0.032, 0.004, MATS["cream"], axis="x", segs=22)
    cyl((0, 0.042, 0), 0.004, 0.05, MATS["steel"], axis="x", segs=10)
    cable([(0.02, 0.05, 0.02), (0.05, 0.03, 0.04), (0.07, 0.012, 0.05)], 0.0012, MATS["brass"])


def powerstrip():
    box((0, 0.018, 0), (0.36, 0.03, 0.07), MATS["white"], bevel=0.002, segments=2)
    box((0, 0.012, 0), (0.37, 0.012, 0.05), MATS["steelDark"], bevel=0.001)
    for x in (-0.12, -0.04, 0.04, 0.12):
        cyl((x, 0.036, 0), 0.012, 0.006, MATS["black"], segs=16)
        cyl((x, 0.04, 0), 0.003, 0.006, MATS["brass"], segs=8)
        box((x + 0.008, 0.04, 0), (0.006, 0.004, 0.01), MATS["black"], bevel=0)
    box((-0.16, 0.038, 0), (0.016, 0.01, 0.012), MATS["red"], bevel=0.0005)
    cyl((-0.16, 0.046, 0.008), 0.0025, 0.003, MATS["led"], segs=8)
    cable([(0.18, 0.015, 0), (0.26, 0.01, 0.02), (0.32, 0.008, 0.06)], 0.004, MATS["black"])
    cable([(-0.12, 0.04, 0.0), (-0.14, 0.08, 0.06), (-0.10, 0.12, 0.10)], 0.003, MATS["black"])
    cable([(-0.04, 0.04, 0.0), (-0.02, 0.09, 0.07), (0.02, 0.11, 0.12)], 0.003, MATS["black"])
    cable([(0.04, 0.04, 0.0), (0.08, 0.08, 0.06), (0.12, 0.10, 0.11)], 0.003, MATS["steelDark"])


def glasses():
    tor((-0.034, 0.03, 0), 0.026, 0.0035, MATS["black"], axis="z", major_seg=18, minor_seg=6)
    tor((0.034, 0.03, 0), 0.026, 0.0035, MATS["black"], axis="z", major_seg=18, minor_seg=6)
    cyl((-0.034, 0.03, 0), 0.022, 0.002, MATS["glass"], axis="z", segs=16)
    cyl((0.034, 0.03, 0), 0.022, 0.002, MATS["glass"], axis="z", segs=16)
    box((0, 0.03, 0), (0.018, 0.005, 0.006), MATS["black"], bevel=0)
    cyl_between((-0.058, 0.03, 0), (-0.07, 0.03, -0.06), 0.0025, MATS["black"], segs=6)
    cyl_between((0.058, 0.03, 0), (0.07, 0.03, -0.06), 0.0025, MATS["black"], segs=6)


def shelf():
    for x in (-0.4, 0.4):
        for z in (-0.16, 0.16):
            box((x, 0.75, z), (0.035, 1.5, 0.035), MATS["steelDark"], bevel=0.001)
    for y in (0.28, 0.66, 1.04, 1.42):
        box((0, y, 0), (0.84, 0.02, 0.36), MATS["wood"], bevel=0.001, tile=0.55)
    box((-0.22, 0.78, 0), (0.2, 0.12, 0.18), MATS["blue"], bevel=0.0015)
    box((-0.22, 0.85, 0.0), (0.16, 0.01, 0.14), MATS["white"], bevel=0)
    box((0.18, 1.16, 0), (0.18, 0.14, 0.16), MATS["orange"], bevel=0.0015)
    box((0.0, 1.5, 0), (0.24, 0.1, 0.18), MATS["esd"], bevel=0.001)
    box((0.22, 0.4, 0), (0.16, 0.1, 0.14), MATS["cream"], bevel=0.001)
    cyl((-0.18, 1.12, 0.02), 0.04, 0.03, MATS["brass"], axis="x", segs=16)
    box((0.0, 0.36, 0.08), (0.12, 0.08, 0.02), MATS["white"], bevel=0)


def extinguisher():
    cyl((0, 0.24, 0), 0.07, 0.36, MATS["red"], segs=20)
    cyl((0, 0.43, 0), 0.04, 0.04, MATS["black"], segs=16)
    cyl((0, 0.47, 0), 0.012, 0.05, MATS["steel"], segs=10)
    cyl((0, 0.44, 0.03), 0.01, 0.008, MATS["white"], axis="z", segs=12)
    cyl_between((0.04, 0.42, 0), (0.09, 0.38, 0.02), 0.006, MATS["black"], segs=8)
    cable([(0.09, 0.38, 0.02), (0.1, 0.28, 0.03), (0.06, 0.16, 0.04), (0.0, 0.1, 0.03)], 0.005, MATS["black"])
    box((0, 0.02, 0), (0.1, 0.02, 0.1), MATS["black"], bevel=0.001)
    box((0, 0.24, 0.07), (0.06, 0.1, 0.004), MATS["white"], bevel=0)
    tor((0, 0.08, 0), 0.072, 0.004, MATS["yellow"], major_seg=20, minor_seg=6)


def logic():
    box((0, 0.018, 0), (0.12, 0.028, 0.08), MATS["black"], bevel=0.002, segments=2)
    box((0, 0.033, 0.01), (0.10, 0.006, 0.05), MATS["steelDark"], bevel=0.0008)
    screen((0, 0.037, 0.012), 0.07, 0.028)
    for i, col in enumerate(("yellow", "blue", "orange", "red", "white", "esd", "brass", "steel")):
        x = -0.049 + i * 0.014
        cyl((x, 0.02, 0.042), 0.003, 0.01, MATS["steel"], axis="z", segs=8)
        cable([(x, 0.02, 0.048), (x, 0.012, 0.07), (x * 0.6, 0.01, 0.09)], 0.0014, MATS[col] if col in MATS else MATS["black"])
    cable([(0.05, 0.016, -0.03), (0.08, 0.01, -0.06)], 0.0025, MATS["black"])
    cyl((0.048, 0.03, 0.038), 0.0025, 0.003, MATS["led"], axis="z", segs=8)


def flux():
    cyl((0, 0.055, 0), 0.012, 0.09, MATS["cream"], segs=16)
    cyl((0, 0.105, 0), 0.013, 0.012, MATS["orange"], segs=14)
    cyl((0, 0.13, 0), 0.004, 0.04, MATS["plastic"], segs=10)
    cyl((0, 0.155, 0), 0.0016, 0.018, MATS["steel"], segs=8)
    box((0, 0.055, 0.013), (0.016, 0.04, 0.002), MATS["white"], bevel=0)


def pump():
    cyl((0, 0.07, 0), 0.014, 0.12, MATS["blue"], segs=16)
    cyl((0, 0.135, 0), 0.016, 0.016, MATS["steelDark"], segs=14)
    cyl((0, 0.16, 0), 0.006, 0.04, MATS["steel"], segs=10)
    cyl((0, 0.185, 0), 0.0022, 0.02, MATS["brass"], segs=8)
    box((0, 0.02, 0), (0.04, 0.012, 0.04), MATS["black"], bevel=0.001)


def wick():
    cyl((0, 0.012, 0), 0.028, 0.016, MATS["yellow"], segs=20)
    cyl((0, 0.012, 0), 0.012, 0.018, MATS["black"], segs=14)
    cable([(0.02, 0.016, 0.01), (0.05, 0.012, 0.03), (0.07, 0.01, 0.02)], 0.0022, MATS["copper"])


def ipa():
    cyl((0, 0.07, 0), 0.028, 0.12, MATS["white"], segs=20)
    cyl((0, 0.135, 0), 0.018, 0.016, MATS["plastic"], segs=16)
    cyl((0, 0.155, 0), 0.01, 0.028, MATS["steelDark"], segs=12)
    box((0, 0.07, 0.029), (0.03, 0.05, 0.002), MATS["blue"], bevel=0)
    # pump head
    box((0.012, 0.168, 0), (0.028, 0.01, 0.012), MATS["black"], bevel=0.001)


def pcb():
    box((0, 0.003, 0), (0.12, 0.004, 0.08), MATS["esd"], bevel=0.0004, tile=0.08)
    box((0, 0.006, 0), (0.112, 0.002, 0.072), MATS["esd"], bevel=0)
    # through-hole + SMD suggestion
    box((-0.02, 0.012, 0.0), (0.028, 0.01, 0.016), MATS["black"], bevel=0.0005)
    for i in range(4):
        box((-0.03 + i * 0.007, 0.01, 0.012), (0.002, 0.006, 0.004), MATS["steel"], bevel=0)
        box((-0.03 + i * 0.007, 0.01, -0.012), (0.002, 0.006, 0.004), MATS["steel"], bevel=0)
    for x, z, col in ((0.03, 0.02, "cream"), (0.04, -0.015, "black"), (-0.04, 0.025, "orange"), (0.01, -0.025, "blue")):
        box((x, 0.01, z), (0.008, 0.005, 0.005), MATS[col], bevel=0.0003)
    cyl((0.045, 0.012, 0.02), 0.004, 0.01, MATS["steelDark"], segs=10)
    cyl((-0.045, 0.012, -0.02), 0.0035, 0.012, MATS["led"], segs=8)
    for x, z in ((-0.05, 0.03), (0.05, 0.03), (-0.05, -0.03), (0.05, -0.03)):
        cyl((x, 0.006, z), 0.002, 0.004, MATS["brass"], segs=8)


BUILDERS = {
    "deskL": desk_l,
    "deskGaming": desk_gaming,
    "deskStraight": desk_straight,
    "chair": chair,
    "microscope": microscope,
    "solder": solder,
    "hotair": hotair,
    "scope": scope,
    "psu": psu,
    "meter": meter,
    "drawers": drawers,
    "fume": fume,
    "lamp": lamp,
    "pegTools": peg_tools,
    "helping": helping,
    "breadboard": breadboard,
    "monitor": monitor,
    "pc": pc,
    "keyboard": keyboard,
    "bins": bins,
    "spool": spool,
    "powerstrip": powerstrip,
    "glasses": glasses,
    "shelf": shelf,
    "extinguisher": extinguisher,
    "logic": logic,
    "flux": flux,
    "pump": pump,
    "wick": wick,
    "ipa": ipa,
    "pcb": pcb,
}


def main() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    init_materials()
    only = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    kinds = only or list(BUILDERS)
    for kind in kinds:
        reset_objects()
        BUILDERS[kind]()
        export(kind)


if __name__ == "__main__":
    main()
