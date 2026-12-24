"""Render a static low-poly prop in four top-down directions."""

import argparse
import hashlib
import json
import math
import sys
from datetime import datetime, timezone
from pathlib import Path

import bpy
from mathutils import Vector


DIRECTIONS = {"down": 0, "right": 90, "up": 180, "left": 270}


def blender_args():
    return sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


def parse_args():
    parser = argparse.ArgumentParser()
    parser.add_argument("--glb", required=True, type=Path)
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--name", required=True)
    parser.add_argument("--frame-width", type=int, default=384)
    parser.add_argument("--frame-height", type=int, default=384)
    parser.add_argument("--elevation", type=float, default=58.0)
    parser.add_argument("--direction-offset", type=float, default=0.0)
    parser.add_argument("--material-gamma", type=float, default=1.0)
    parser.add_argument("--material-emission", type=float, default=0.0)
    parser.add_argument("--rebuild-shaded-materials", action="store_true")
    parser.add_argument("--frame-padding", type=float, default=1.28)
    # The first pass rendered with the exposure of a bright studio set, and a
    # moonlit low-poly canopy came back at the top of the range with its
    # facets flattened into one value. These two knobs are what put the
    # modelling back inside the sprite before it is ever converted.
    parser.add_argument("--exposure", type=float, default=0.45)
    parser.add_argument("--view-transform", default="Standard")
    parser.add_argument("--license", default="CC0")
    parser.add_argument("--source-url", default="")
    return parser.parse_args(blender_args())


def configure_scene(args, target):
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = args.frame_width
    scene.render.resolution_y = args.frame_height
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"
    scene.render.image_settings.compression = 15
    scene.render.film_transparent = False
    if scene.world is None:
        scene.world = bpy.data.worlds.new("Prop world")
    scene.world.use_nodes = True
    background = scene.world.node_tree.nodes.get("Background")
    background.inputs["Color"].default_value = (0, 0, 0, 1)
    background.inputs["Strength"].default_value = 0.02
    scene.view_settings.view_transform = args.view_transform
    for look in ("Medium High Contrast", "Agx - Medium High Contrast", "None"):
        try:
            scene.view_settings.look = look
            break
        except TypeError:
            continue
    scene.view_settings.exposure = args.exposure
    scene.view_settings.gamma = 1.0
    scene.render.use_freestyle = True
    scene.render.line_thickness_mode = "ABSOLUTE"
    scene.render.line_thickness = 1.0
    layer = scene.view_layers[0]
    lineset = layer.freestyle_settings.linesets[0] if layer.freestyle_settings.linesets else layer.freestyle_settings.linesets.new("Contours")
    lineset.select_silhouette = True
    lineset.select_border = True
    lineset.select_crease = True
    if lineset.linestyle is None:
        lineset.linestyle = bpy.data.linestyles.new("Prop contour")
    lineset.linestyle.color = (0.005, 0.008, 0.008)
    lineset.linestyle.thickness = 1.1

    for name, location, energy, color, size in (
        ("Key", (3.4, -4.2, 5.2), 420, (1.0, 0.83, 0.66), 4.5),
        ("Fill", (-4.2, -2.4, 3.4), 220, (0.55, 0.72, 1.0), 4.0),
        ("Rim", (2.0, 4.2, 4.8), 300, (0.5, 0.7, 1.0), 3.6),
    ):
        data = bpy.data.lights.new(name, "AREA")
        data.energy = energy
        data.color = color
        data.shape = "DISK"
        data.size = size
        obj = bpy.data.objects.new(name, data)
        bpy.context.collection.objects.link(obj)
        obj.location = location
        obj.rotation_euler = (Vector((0, 0, 1.2)) - obj.location).to_track_quat("-Z", "Y").to_euler()

    bpy.ops.object.camera_add()
    camera = bpy.context.object
    camera.name = "Prop camera"
    camera.data.type = "ORTHO"
    camera.data.sensor_fit = "VERTICAL"
    camera.data.ortho_scale = args.ortho_scale
    elevation = math.radians(args.elevation)
    camera.location = (0, -8 * math.cos(elevation), target.z + 8 * math.sin(elevation))
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = camera


def adjust_materials(gamma, emission, rebuild_shaded):
    if gamma == 1.0 and emission == 0.0 and not rebuild_shaded:
        return
    for material in bpy.data.materials:
        if not material.use_nodes or not material.node_tree:
            continue
        node = material.node_tree.nodes.get("Principled BSDF")
        base = node.inputs["Base Color"].default_value if node else material.diffuse_color
        color = tuple(min(1.0, max(0.0, value) ** gamma) for value in base[:3]) + (base[3],)
        material.diffuse_color = color
        if rebuild_shaded:
            roughness = node.inputs["Roughness"].default_value if node else .8
            nodes = material.node_tree.nodes
            nodes.clear()
            output = nodes.new("ShaderNodeOutputMaterial")
            shader = nodes.new("ShaderNodeBsdfPrincipled")
            shader.inputs["Base Color"].default_value = color
            shader.inputs["Roughness"].default_value = roughness
            emission_input = shader.inputs.get("Emission Color")
            strength_input = shader.inputs.get("Emission Strength")
            if emission_input:
                emission_input.default_value = color
            if strength_input:
                strength_input.default_value = emission
            material.node_tree.links.new(shader.outputs["BSDF"], output.inputs["Surface"])


def main():
    args = parse_args()
    args.output_dir = args.output_dir.resolve()
    frames_dir = args.output_dir / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    source = args.glb.resolve()
    if source.suffix.lower() == ".fbx":
        bpy.ops.import_scene.fbx(filepath=str(source))
    else:
        bpy.ops.import_scene.gltf(filepath=str(source))
    adjust_materials(args.material_gamma, args.material_emission, args.rebuild_shaded_materials)

    pivot = bpy.data.objects.new("Prop pivot", None)
    bpy.context.collection.objects.link(pivot)
    for obj in list(bpy.context.scene.objects):
        if obj is not pivot and obj.parent is None and obj.type in {"ARMATURE", "MESH", "EMPTY"}:
            obj.parent = pivot

    points = [obj.matrix_world @ Vector(corner)
              for obj in bpy.context.scene.objects if obj.type == "MESH"
              for corner in obj.bound_box]
    if not points:
        raise SystemExit("The prop contains no visible mesh.")
    low = Vector((min(point.x for point in points), min(point.y for point in points), min(point.z for point in points)))
    high = Vector((max(point.x for point in points), max(point.y for point in points), max(point.z for point in points)))
    size = high - low
    elevation = math.radians(args.elevation)
    horizontal_radius = math.sqrt(size.x * size.x + size.y * size.y) / 2
    screen_height = size.z * math.sin(elevation) + size.y * math.cos(elevation)
    args.ortho_scale = max(
        screen_height * args.frame_padding,
        horizontal_radius * 2 * args.frame_padding,
    )
    target = Vector(((low.x + high.x) / 2, (low.y + high.y) / 2, (low.z + high.z) / 2))
    configure_scene(args, target)

    scene = bpy.context.scene
    directions = {name: (angle + args.direction_offset) % 360 for name, angle in DIRECTIONS.items()}
    outputs = []
    for direction, angle in directions.items():
        pivot.rotation_euler[2] = math.radians(angle)
        bpy.context.view_layer.update()
        output = frames_dir / f"{direction}.png"
        scene.render.filepath = str(output)
        bpy.ops.render.render(write_still=True)
        outputs.append({
            "direction": direction,
            "angle": angle,
            "file": output.name,
            "sha256": hashlib.sha256(output.read_bytes()).hexdigest(),
        })

    report = {
        "format": "vaeloria-static-prop-v1",
        "name": args.name,
        "sourceGlb": str(source),
        "sourceSha256": hashlib.sha256(source.read_bytes()).hexdigest(),
        "sourceUrl": args.source_url,
        "license": args.license,
        "renderer": f"Blender {bpy.app.version_string}",
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "camera": {
            "projection": "orthographic-elevated-topdown",
            "elevationDegrees": args.elevation,
            "orthoScale": args.ortho_scale,
            "target": [round(value, 3) for value in target],
            "autoFrame": True,
            "framePadding": args.frame_padding,
            "materialGamma": args.material_gamma,
            "materialEmission": args.material_emission,
            "exposure": args.exposure,
            "viewTransform": args.view_transform,
            "rebuildShadedMaterials": args.rebuild_shaded_materials,
        },
        "directionOffset": args.direction_offset,
        "frameSize": [args.frame_width, args.frame_height],
        "directions": directions,
        "outputs": outputs,
        "visualReview": "pending",
        "approvedForGame": False,
    }
    (args.output_dir / "report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print("STATIC_PROP_RESULT=" + json.dumps({"outputDir": str(args.output_dir), "frames": len(outputs)}))


if __name__ == "__main__":
    main()
