#!/usr/bin/env python3
"""Pack CC0 external GLBs (character, Poly Haven microscope & lamp) into public/models."""

from __future__ import annotations

import math
import os
import sys

import bpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "public", "models")


def reset() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def mesh_bounds():
    mn = Vector((1e9, 1e9, 1e9))
    mx = Vector((-1e9, -1e9, -1e9))
    for obj in bpy.context.scene.objects:
        if obj.type != "MESH":
            continue
        for corner in obj.bound_box:
            w = obj.matrix_world @ Vector(corner)
            mn = Vector((min(mn.x, w.x), min(mn.y, w.y), min(mn.z, w.z)))
            mx = Vector((max(mx.x, w.x), max(mx.y, w.y), max(mx.z, w.z)))
    return mn, mx


def sit_on_origin() -> None:
    mn, mx = mesh_bounds()
    dx = -(mn.x + mx.x) * 0.5
    dy = -(mn.y + mx.y) * 0.5
    dz = -mn.z
    for obj in bpy.context.scene.objects:
        if obj.parent is None:
            obj.location.x += dx
            obj.location.y += dy
            obj.location.z += dz
    bpy.context.view_layer.update()


def export_glb(path: str, animations: bool) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
        export_animations=animations,
        export_skins=True,
        export_morph=False,
        export_image_format="AUTO",
    )
    print(f"PACK {os.path.basename(path):20} {os.path.getsize(path)/1024:8.1f} KB")


def pack_prop(src: str, dest_name: str, yaw=0.0) -> None:
    reset()
    bpy.ops.import_scene.gltf(filepath=src)
    if abs(yaw) > 1e-6:
        for obj in bpy.context.scene.objects:
            if obj.parent is None:
                obj.rotation_euler[2] += yaw
        bpy.context.view_layer.update()
        bpy.ops.object.select_all(action="SELECT")
        bpy.ops.object.transform_apply(rotation=True)
    sit_on_origin()
    export_glb(os.path.join(OUT, dest_name), animations=False)


def recolor(name: str, color: tuple[float, float, float], roughness=0.55) -> None:
    mat = bpy.data.materials.get(name)
    if not mat or not mat.use_nodes:
        return
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if not bsdf:
        return
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness


def pack_character(src: str) -> None:
    reset()
    bpy.ops.import_scene.gltf(filepath=src)
    for obj in list(bpy.data.objects):
        if obj.type == "MESH" and "icosphere" in obj.name.lower():
            bpy.data.objects.remove(obj, do_unlink=True)
    for mesh in list(bpy.data.meshes):
        if mesh.users == 0:
            bpy.data.meshes.remove(mesh)
    body = bpy.data.objects.get("Body")
    if body is None:
        raise RuntimeError("Character body mesh missing")
    zs = [(body.matrix_world @ v.co).z for v in body.data.vertices]
    height = max(zs) - min(zs)
    scale = 1.72 / max(height, 0.01)
    for obj in bpy.context.scene.objects:
        if obj.parent is None:
            obj.scale *= scale
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.transform_apply(scale=True)
    sit_on_origin()
    recolor("Skin", (0.89, 0.70, 0.55), 0.58)
    recolor("Face", (0.93, 0.78, 0.64), 0.5)
    recolor("Shirt", (0.16, 0.38, 0.28), 0.72)
    recolor("Pants", (0.16, 0.20, 0.26), 0.8)
    recolor("Hair", (0.10, 0.06, 0.04), 0.62)
    recolor("Belt", (0.08, 0.06, 0.04), 0.5)
    keep = {"Idle_CharacterArmature", "Walk_CharacterArmature", "Run_CharacterArmature"}
    for action in list(bpy.data.actions):
        if action.name not in keep:
            bpy.data.actions.remove(action)
    export_glb(os.path.join(OUT, "character.glb"), animations=True)


def main() -> None:
    args = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    mapping = {args[i]: args[i + 1] for i in range(0, len(args), 2)}
    if "character" in mapping:
        pack_character(mapping["character"])
    if "microscope" in mapping:
        pack_prop(mapping["microscope"], "microscope.glb", yaw=math.pi)
    if "lamp" in mapping:
        pack_prop(mapping["lamp"], "lamp.glb", yaw=0.4)


if __name__ == "__main__":
    main()
