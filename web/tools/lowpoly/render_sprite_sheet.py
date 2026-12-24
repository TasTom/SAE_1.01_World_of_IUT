"""Render deterministic low-poly top-down/isometric actor strips in Blender.

Run through web/tools/render-lowpoly-sprites.mjs. This script creates raster
production intermediates only. The game continues to consume ASCII glyphs and
RGB cells after a separate Image to ASCII export.
"""

import argparse
import hashlib
import json
import math
import sys
from datetime import datetime, timezone
from pathlib import Path

import bpy
from mathutils import Matrix, Vector


def blender_args():
    if "--" not in sys.argv:
        return []
    return sys.argv[sys.argv.index("--") + 1 :]


def parse_args():
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest", required=True, type=Path)
    parser.add_argument("--asset", required=True)
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--save-blend", action="store_true")
    return parser.parse_args(blender_args())


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for collection in (
        bpy.data.meshes,
        bpy.data.curves,
        bpy.data.cameras,
        bpy.data.lights,
    ):
        for block in list(collection):
            if block.users == 0:
                collection.remove(block)


def rgba(hex_color):
    value = hex_color.lstrip("#")
    if len(value) != 6:
        raise ValueError(f"Invalid RGB color: {hex_color}")
    return tuple(int(value[i : i + 2], 16) / 255 for i in (0, 2, 4)) + (1.0,)


def make_material(name, color, roughness=0.78, metallic=0.0):
    material = bpy.data.materials.new(name)
    material.diffuse_color = rgba(color)
    material.use_nodes = True
    node = material.node_tree.nodes.get("Principled BSDF")
    node.inputs["Base Color"].default_value = rgba(color)
    node.inputs["Roughness"].default_value = roughness
    node.inputs["Metallic"].default_value = metallic
    return material


def set_material(obj, material):
    obj.data.materials.append(material)
    return obj


def bevel(obj, width=0.025):
    modifier = obj.modifiers.new("Low-poly edge", "BEVEL")
    modifier.width = width
    modifier.segments = 1
    modifier.affect = "EDGES"
    return obj


def box(name, location, dimensions, material, rotation=(0, 0, 0), bevel_width=0.025):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    set_material(obj, material)
    if bevel_width:
        bevel(obj, bevel_width)
    return obj


def ico(name, location, scale, material, subdivisions=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdivisions, radius=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    set_material(obj, material)
    return obj


def segment(name, start, end, radius, material, vertices=6, radius_end=None):
    a, b = Vector(start), Vector(end)
    direction = b - a
    length = direction.length
    if length <= 1e-6:
        raise ValueError(f"Zero-length segment: {name}")
    bpy.ops.mesh.primitive_cone_add(
        vertices=vertices,
        radius1=radius,
        radius2=radius if radius_end is None else radius_end,
        depth=length,
        location=(a + b) / 2,
    )
    obj = bpy.context.object
    obj.name = name
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(direction.normalized())
    set_material(obj, material)
    return obj


def prism(name, vertices, faces, material):
    mesh = bpy.data.meshes.new(name + " mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    set_material(obj, material)
    return obj


def create_cloak(materials):
    vertices = [
        (-0.31, 0.14, 1.46),
        (0.31, 0.14, 1.46),
        (0.38, 0.19, 0.49),
        (-0.38, 0.19, 0.49),
        (-0.31, 0.25, 1.46),
        (0.31, 0.25, 1.46),
        (0.38, 0.29, 0.49),
        (-0.38, 0.29, 0.49),
    ]
    faces = [
        (0, 1, 2, 3),
        (7, 6, 5, 4),
        (0, 4, 5, 1),
        (1, 5, 6, 2),
        (2, 6, 7, 3),
        (3, 7, 4, 0),
    ]
    return prism("Cloak", vertices, faces, materials["cloak"])


def create_traveler(pose, materials):
    objects = []
    leg_swing = pose["legSwing"]
    arm_swing = -leg_swing * 0.82

    objects.append(create_cloak(materials))
    bpy.ops.mesh.primitive_cone_add(
        vertices=6,
        radius1=0.29,
        radius2=0.35,
        depth=0.56,
        location=(0, -0.015, 1.08),
    )
    torso = bpy.context.object
    torso.name = "Tunic"
    set_material(torso, materials["tunic"])
    objects.append(torso)
    objects.append(box("Belt", (0, -0.03, 0.78), (0.62, 0.34, 0.09), materials["leatherDark"], bevel_width=0.015))
    objects.append(box("Buckle", (0, -0.22, 0.79), (0.11, 0.055, 0.11), materials["copper"], bevel_width=0.012))

    for side, label in ((-1, "Left"), (1, "Right")):
        x = side * 0.18
        y = leg_swing * side
        hip = (x, 0, 0.74)
        knee = (x, y * 0.52, 0.43)
        ankle = (x, y, 0.17)
        objects.append(segment(label + " upper leg", hip, knee, 0.105, materials["trousers"]))
        objects.append(segment(label + " lower leg", knee, ankle, 0.09, materials["trousers"]))
        boot = box(
            label + " boot",
            (x, y - 0.11, 0.095),
            (0.22, 0.42, 0.17),
            materials["leatherDark"],
            bevel_width=0.04,
        )
        objects.append(boot)

    for side, label in ((-1, "Left"), (1, "Right")):
        shoulder = (side * 0.35, 0, 1.32)
        elbow = (side * 0.43, arm_swing * side, 1.08)
        hand = (side * 0.42, arm_swing * side * 1.65, 0.88)
        objects.append(segment(label + " upper arm", shoulder, elbow, 0.095, materials["cloak"]))
        objects.append(segment(label + " forearm", elbow, hand, 0.077, materials["skin"]))
        objects.append(ico(label + " hand", hand, (0.085, 0.075, 0.09), materials["skin"]))

    objects.append(ico("Head", (0, -0.055, 1.63), (0.18, 0.17, 0.21), materials["skin"], subdivisions=2))
    objects.append(ico("Hood", (0, 0.075, 1.62), (0.275, 0.23, 0.31), materials["cloakDark"], subdivisions=2))
    objects.append(ico("Hair", (0, 0.025, 1.77), (0.16, 0.12, 0.09), materials["hair"]))
    objects.append(box("Nose", (0, -0.222, 1.62), (0.055, 0.08, 0.07), materials["skinShadow"], bevel_width=0.012))

    objects.append(box("Satchel", (0.31, -0.18, 0.83), (0.25, 0.13, 0.28), materials["leather"], bevel_width=0.035))
    objects.append(segment("Satchel strap", (-0.22, -0.21, 1.39), (0.28, -0.22, 0.83), 0.025, materials["leatherDark"], vertices=5))
    objects.append(segment("Scabbard", (-0.28, 0.20, 1.27), (0.43, 0.22, 0.57), 0.048, materials["leatherDark"]))
    objects.append(segment("Sword guard", (-0.24, 0.18, 1.25), (-0.04, 0.18, 1.16), 0.025, materials["steel"], vertices=5))
    objects.append(ico("Pommel", (-0.31, 0.19, 1.31), (0.06, 0.06, 0.06), materials["copper"]))
    return objects


def transform_objects(objects, offset_x, angle_degrees, model_scale=(1, 1, 1)):
    scale = Matrix.Diagonal((*model_scale, 1))
    transform = Matrix.Translation((offset_x, 0, 0)) @ Matrix.Rotation(math.radians(angle_degrees), 4, "Z") @ scale
    for obj in objects:
        obj.matrix_world = transform @ obj.matrix_world


def add_camera(spec):
    camera_spec = spec["camera"]
    elevation = math.radians(camera_spec["elevationDegrees"])
    target = Vector((0, 0, camera_spec["targetHeight"]))
    distance = 8.0
    location = (
        target.x,
        target.y - distance * math.cos(elevation),
        target.z + distance * math.sin(elevation),
    )
    bpy.ops.object.camera_add(location=location)
    camera = bpy.context.object
    camera.name = "Topdown isometric camera"
    camera.data.type = "ORTHO"
    # Blender's AUTO sensor fit applies ortho_scale to the long horizontal edge
    # for these 4.5:1 sheets. The manifest stores the desired vertical framing.
    sheet_aspect = spec["frameWidth"] * spec["columns"] / spec["frameHeight"]
    camera.data.sensor_fit = "HORIZONTAL"
    camera.data.ortho_scale = camera_spec["orthographicScale"] * sheet_aspect
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = camera
    return camera


def add_area(name, location, energy, color, size):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = energy
    data.color = color
    data.shape = "DISK"
    data.size = size
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector((0, 0, 0.9)) - obj.location).to_track_quat("-Z", "Y").to_euler()
    return obj


def configure_scene(spec, output_path):
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = spec["frameWidth"] * spec["columns"]
    scene.render.resolution_y = spec["frameHeight"]
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    scene.render.image_settings.compression = 15
    scene.render.film_transparent = False
    scene.render.filepath = str(output_path)
    scene.render.image_settings.color_management = "FOLLOW_SCENE"
    scene.world.color = (0, 0, 0)
    scene.world.use_nodes = True
    background = scene.world.node_tree.nodes.get("Background")
    background.inputs["Color"].default_value = (0, 0, 0, 1)
    background.inputs["Strength"].default_value = 0.035
    scene.view_settings.view_transform = "Standard"
    for look in ("Medium High Contrast", "AgX - Medium High Contrast", "None"):
        try:
            scene.view_settings.look = look
            break
        except TypeError:
            continue
    lighting = spec.get("lighting", {})
    scene.view_settings.exposure = lighting.get("exposure", -0.15)
    scene.view_settings.gamma = 1.0
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.use_freestyle = True
    scene.render.line_thickness_mode = "ABSOLUTE"
    scene.render.line_thickness = 1.15
    view_layer = scene.view_layers[0]
    if view_layer.freestyle_settings.linesets:
        line_set = view_layer.freestyle_settings.linesets[0]
    else:
        line_set = view_layer.freestyle_settings.linesets.new("Low-poly contours")
    line_set.select_silhouette = True
    line_set.select_border = True
    line_set.select_crease = True
    line_set.linestyle.color = (0.005, 0.008, 0.008)
    line_set.linestyle.thickness = 1.1

    add_camera(spec)
    add_area("Key", (3.5, -4.0, 5.5), lighting.get("keyEnergy", 180), (1.0, 0.84, 0.67), lighting.get("keySize", 4.0))
    add_area("Fill", (-4.0, -2.0, 3.2), lighting.get("fillEnergy", 70), (0.55, 0.72, 1.0), lighting.get("fillSize", 3.2))
    add_area("Rim", (2.0, 4.0, 4.5), lighting.get("rimEnergy", 120), (0.48, 0.68, 1.0), lighting.get("rimSize", 3.0))


def render_direction(spec, direction, angle, output_dir, materials):
    clear_scene()
    output_path = output_dir / f"traveler-{direction}-source.png"
    configure_scene(spec, output_path)
    screen_width = spec["camera"]["orthographicScale"] * (spec["frameWidth"] * spec["columns"] / spec["frameHeight"])
    spacing = screen_width / spec["columns"]
    poses = (
        {"name": "idle", "legSwing": 0.0},
        {"name": "contact-left", "legSwing": 0.18},
        {"name": "contact-right", "legSwing": -0.18},
    )
    for index, pose in enumerate(poses):
        objects = create_traveler(pose, materials)
        transform_objects(objects, (index - 1) * spacing, angle, spec.get("modelScale", (1, 1, 1)))
    bpy.ops.render.render(write_still=True)
    return output_path, poses


def main():
    args = parse_args()
    manifest_path = args.manifest.resolve()
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    if args.asset not in manifest["assets"]:
        raise SystemExit(f"Unknown low-poly asset: {args.asset}")
    spec = manifest["assets"][args.asset]
    if spec.get("template") != "traveler":
        raise SystemExit(f"Unsupported template for {args.asset}: {spec.get('template')}")
    if spec["frameWidth"] / spec["frameHeight"] != 3 / 2:
        raise SystemExit("Frame aspect must stay 3:2 before Image to ASCII.")

    output_dir = args.output_dir.resolve()
    output_dir.mkdir(parents=True, exist_ok=True)
    palette = spec["palette"]
    materials = {
        "skin": make_material("Skin", palette["skin"]),
        "skinShadow": make_material("Skin shadow", palette["skinShadow"]),
        "hair": make_material("Hair", palette["hair"]),
        "cloak": make_material("Cloak", palette["cloak"]),
        "cloakDark": make_material("Cloak dark", palette["cloakDark"]),
        "tunic": make_material("Tunic", palette["tunic"]),
        "trousers": make_material("Trousers", palette["trousers"]),
        "leather": make_material("Leather", palette["leather"]),
        "leatherDark": make_material("Leather dark", palette["leatherDark"]),
        "copper": make_material("Copper", palette["copper"], roughness=0.4, metallic=0.65),
        "steel": make_material("Steel", palette["steel"], roughness=0.28, metallic=0.85),
        "ivory": make_material("Ivory", palette["ivory"]),
    }
    started = datetime.now(timezone.utc).isoformat()
    outputs = []
    for direction, angle in spec["directions"].items():
        path, poses = render_direction(spec, direction, angle, output_dir, materials)
        outputs.append(
            {
                "direction": direction,
                "rotationDegrees": angle,
                "file": path.name,
                "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
                "poses": poses,
            }
        )

    if args.save_blend:
        bpy.ops.wm.save_as_mainfile(filepath=str(output_dir / "lowpoly-source.blend"))

    report = {
        "format": "vaeloria-lowpoly-sprite-source-v1",
        "asset": args.asset,
        "label": spec["label"],
        "template": spec["template"],
        "projection": manifest["projection"],
        "manifest": str(manifest_path),
        "manifestSha256": hashlib.sha256(manifest_path.read_bytes()).hexdigest(),
        "renderer": f"Blender {bpy.app.version_string}",
        "generatedAt": started,
        "camera": spec["camera"],
        "modelScale": spec.get("modelScale", [1, 1, 1]),
        "lighting": spec.get("lighting", {"exposure": -0.15, "keyEnergy": 180, "fillEnergy": 70, "rimEnergy": 120}),
        "frameSize": [spec["frameWidth"], spec["frameHeight"]],
        "outputSize": [spec["frameWidth"] * spec["columns"], spec["frameHeight"]],
        "columns": spec["columns"],
        "background": "#000000",
        "asciiTarget": spec["ascii"],
        "outputs": outputs,
        "visualReview": "pending",
        "approvedForGame": False,
    }
    (output_dir / "report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print("LOWPOLY_RESULT=" + json.dumps({"outputDir": str(output_dir), "outputs": outputs}))


if __name__ == "__main__":
    main()
