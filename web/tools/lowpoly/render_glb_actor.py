"""Render a real animated GLB character into four directional game frames.

The source asset and Blender are production tools only. The result is a set of
raster frames to convert with Image to ASCII; the game never loads a GLB.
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


DIRECTIONS = {"down": 0, "right": 90, "up": 180, "left": 270}
MATERIAL_THEMES = {
    "none": {},
    "wolf": {
        "wolf": (0.18, 0.22, 0.25),
    },
    "bat": {
        "main": (0.12, 0.05, 0.20),
        "black": (0.025, 0.016, 0.045),
        "belly": (0.50, 0.25, 0.06),
        "nose": (0.33, 0.08, 0.15),
        "eyes": (0.95, 0.16, 0.035),
    },
    "skeleton": {
        "skeleton": (0.62, 0.54, 0.40),
    },
    "dragon": {
        "main": (0.34, 0.045, 0.055),
        "wings": (0.075, 0.025, 0.032),
        "belly": (0.60, 0.34, 0.075),
        "claws": (0.52, 0.46, 0.35),
        "eyes": (1.0, 0.32, 0.035),
    },
}
def blender_args():
    return sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


def parse_args():
    parser = argparse.ArgumentParser()
    parser.add_argument("--glb", required=True, type=Path)
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--character", default="character-a")
    parser.add_argument("--frame-width", type=int, default=384)
    parser.add_argument("--frame-height", type=int, default=512)
    parser.add_argument("--ortho-scale", type=float, default=3.4)
    parser.add_argument("--target-height", type=float, default=1.35)
    parser.add_argument("--elevation", type=float, default=58.0)
    parser.add_argument("--texture", type=Path)
    parser.add_argument("--direction-offset", type=float, default=0.0)
    parser.add_argument("--idle-action", help="Exact or short action name; defaults to Idle or Flying.")
    parser.add_argument("--walk-action", help="Exact or short action name; defaults to Walk, Walking, Run, Running or Flying.")
    parser.add_argument("--auto-frame", action="store_true",
                        help="Fit the camera to the imported model bounds with a safety margin.")
    parser.add_argument("--material-gamma", type=float, default=1.0,
                        help="Lift source material channels with pow(color, gamma); 1 keeps the source.")
    parser.add_argument("--material-emission", type=float, default=0.0,
                        help="Add self-illumination so very dark models remain readable.")
    parser.add_argument("--flat-materials", action="store_true",
                        help="Rebuild imported materials as unlit emission shaders.")
    parser.add_argument("--rebuild-shaded-materials", action="store_true",
                        help="Rebuild imported materials with a controlled Principled shader.")
    parser.add_argument("--theme", choices=tuple(MATERIAL_THEMES), default="none")
    parser.add_argument("--balanced-idle", action="store_true",
                        help="Blend opposing walk poses to test a neutral standing pose.")
    parser.add_argument("--idle-cycle-only", action="store_true",
                        help="Render eight subtle breathing poses around the balanced standing pose.")
    parser.add_argument("--preview-only", action="store_true",
                        help="Render idle and first walk frame in each direction for review.")
    parser.add_argument("--outfit", choices=("none", "quaternius-traveler"), default="none")
    parser.add_argument("--variant", choices=("original", "scout", "guard", "mystic"), default="original")
    parser.add_argument("--license", default="CC0")
    parser.add_argument("--source-url", default="https://kenney.nl/assets/blocky-characters")
    return parser.parse_args(blender_args())


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def add_area(name, location, energy, color, size):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = energy
    data.color = color
    data.shape = "DISK"
    data.size = size
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector((0, 0, 1.2)) - obj.location).to_track_quat("-Z", "Y").to_euler()
    return obj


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
        scene.world = bpy.data.worlds.new("Actor world")
    scene.world.color = (0, 0, 0)
    scene.world.use_nodes = True
    background = scene.world.node_tree.nodes.get("Background")
    background.inputs["Color"].default_value = (0, 0, 0, 1)
    background.inputs["Strength"].default_value = 0.02
    scene.view_settings.view_transform = "Standard"
    for look in ("Medium High Contrast", "Agx - Medium High Contrast", "None"):
        try:
            scene.view_settings.look = look
            break
        except TypeError:
            continue
    scene.view_settings.exposure = 0.45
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
        lineset.linestyle = bpy.data.linestyles.new("Actor contour")
    lineset.linestyle.color = (0.005, 0.008, 0.008)
    lineset.linestyle.thickness = 1.1

    add_area("Key", (3.4, -4.2, 5.2), 420, (1.0, 0.83, 0.66), 4.5)
    add_area("Fill", (-4.2, -2.4, 3.4), 220, (0.55, 0.72, 1.0), 4.0)
    add_area("Rim", (2.0, 4.2, 4.8), 300, (0.5, 0.7, 1.0), 3.6)

    bpy.ops.object.camera_add()
    camera = bpy.context.object
    camera.name = "Directional actor camera"
    camera.data.type = "ORTHO"
    camera.data.sensor_fit = "VERTICAL"
    camera.data.ortho_scale = args.ortho_scale
    elevation = math.radians(args.elevation)
    camera.location = (0, -8 * math.cos(elevation), target.z + 8 * math.sin(elevation))
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = camera


def make_material(name, color, roughness=.78, metallic=0.0):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    node = material.node_tree.nodes.get("Principled BSDF")
    value = color.lstrip("#")
    rgba = tuple(int(value[index:index + 2], 16) / 255 for index in (0, 2, 4)) + (1.0,)
    node.inputs["Base Color"].default_value = rgba
    node.inputs["Roughness"].default_value = roughness
    node.inputs["Metallic"].default_value = metallic
    material.diffuse_color = rgba
    return material


def apply_material_theme(theme):
    """Apply Vaeloria-specific albedo while retaining each imported material slot."""
    colors = MATERIAL_THEMES[theme]
    if not colors:
        return
    for material in bpy.data.materials:
        color = colors.get(material.name.lower())
        if color is None:
            continue
        rgba = tuple(color) + (1.0,)
        material.diffuse_color = rgba
        if material.use_nodes and material.node_tree:
            node = material.node_tree.nodes.get("Principled BSDF")
            if node:
                node.inputs["Base Color"].default_value = rgba


def adjust_source_materials(gamma, emission, flat=False, rebuild_shaded=False):
    """Lift dark albedo and add a small emission floor for stylized previews."""
    if gamma == 1.0 and emission == 0.0 and not flat and not rebuild_shaded:
        return
    for material in bpy.data.materials:
        if not material.use_nodes or not material.node_tree:
            continue
        node = material.node_tree.nodes.get("Principled BSDF")
        base = node.inputs["Base Color"].default_value if node else material.diffuse_color
        color = tuple(min(1.0, max(0.0, value) ** gamma) for value in base[:3]) + (base[3],)
        material.diffuse_color = color
        if flat:
            nodes = material.node_tree.nodes
            nodes.clear()
            output = nodes.new("ShaderNodeOutputMaterial")
            shader = nodes.new("ShaderNodeEmission")
            shader.inputs["Color"].default_value = color
            shader.inputs["Strength"].default_value = max(1.0, emission)
            material.node_tree.links.new(shader.outputs["Emission"], output.inputs["Surface"])
            continue
        if rebuild_shaded:
            nodes = material.node_tree.nodes
            roughness = node.inputs["Roughness"].default_value if node else .78
            metallic = node.inputs["Metallic"].default_value if node else 0.0
            nodes.clear()
            output = nodes.new("ShaderNodeOutputMaterial")
            shader = nodes.new("ShaderNodeBsdfPrincipled")
            shader.inputs["Base Color"].default_value = color
            shader.inputs["Roughness"].default_value = roughness
            shader.inputs["Metallic"].default_value = metallic
            emission_input = shader.inputs.get("Emission Color")
            strength_input = shader.inputs.get("Emission Strength")
            if emission_input:
                emission_input.default_value = color
            if strength_input:
                strength_input.default_value = emission
            material.node_tree.links.new(shader.outputs["BSDF"], output.inputs["Surface"])
            continue
        if not node:
            continue
        node.inputs["Base Color"].default_value = color
        if emission > 0:
            emission_input = node.inputs.get("Emission Color")
            if emission_input is None:
                emission_input = node.inputs.get("Emission")
            strength_input = node.inputs.get("Emission Strength")
            if emission_input:
                emission_input.default_value = color
            if strength_input:
                strength_input.default_value = emission


def add_outfit_mesh(name, vertices, faces, material, armature, bone):
    mesh = bpy.data.meshes.new(name + " mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    group = obj.vertex_groups.new(name=bone)
    group.add(list(range(len(vertices))), 1.0, "REPLACE")
    modifier = obj.modifiers.new("Rig", "ARMATURE")
    modifier.object = armature
    return obj


def add_quaternius_traveler_outfit(armature, pivot, variant="original"):
    colors = {"original": ("#244554", "#416b82", "#bd7547"),
              "scout": ("#405b35", "#86905b", "#b98a4d"),
              "guard": ("#713c36", "#b17856", "#c09d61"),
              "mystic": ("#493958", "#837093", "#c1aa82")}[variant]
    cloak = make_material("Traveler cloak", colors[0], roughness=.9)
    cloak_light = make_material("Traveler cloak rim", colors[1], roughness=.82)
    leather = make_material("Traveler clasp", colors[2], roughness=.42, metallic=.55)

    # The Quaternius character faces +X. The hood covers the back and sides of
    # the head while leaving the face open.
    angles = [math.radians(55 + index * 25) for index in range(11)]
    rings = [(4.52, .47, .43), (4.78, .56, .49), (5.12, .56, .50), (5.42, .52, .49)]
    if variant == "mystic":
        rings = [(z, rx * 1.12, ry * 1.12) for z, rx, ry in rings]
    vertices, faces = [], []
    center_x = -.04
    for z, rx, ry in rings:
        for angle in angles:
            vertices.append((center_x + math.cos(angle) * rx, math.sin(angle) * ry, z))
    columns = len(angles)
    for row in range(len(rings) - 1):
        for column in range(columns - 1):
            a = row * columns + column
            faces.append((a, a + 1, a + columns + 1, a + columns))
    top = len(vertices)
    vertices.append((center_x - .08, 0, 5.95))
    last = (len(rings) - 1) * columns
    for column in range(columns - 1):
        faces.append((last + column, last + column + 1, top))
    # Close only the crown. The lower front of the hood remains open for the face.
    faces.append((last + columns - 1, last, top))
    hood = add_outfit_mesh("Traveler hood", vertices, faces, cloak, armature, "Head")
    solidify = hood.modifiers.new("Hood thickness", "SOLIDIFY")
    solidify.thickness = .035
    solidify.offset = 0
    solidify.material_offset = 1
    hood.data.materials.append(cloak_light)

    # A faceted cape hangs from the shoulders and follows the upper spine.
    rows = [(4.30, .62, -.36), (3.85, .74, -.44), (3.15, .82, -.52),
            (2.35, .90, -.60), (1.90, .94, -.65), (1.45, .98, -.69)]
    if variant == "scout":
        rows = [(z, width * .9, back) for z, width, back in rows[:4]]
    elif variant == "guard":
        rows = [(z, width * 1.1, back) for z, width, back in rows[:5]]
    elif variant == "mystic":
        rows = [(z, width * 1.18, back) for z, width, back in rows] + [(1.05, 1.20, -.72)]
    units = [-1, -.62, -.24, .24, .62, 1]
    vertices, faces = [], []
    for row, (z, width, back) in enumerate(rows):
        for column, unit in enumerate(units):
            fold = .035 * math.sin((column + row % 2) * math.pi)
            vertices.append((back + .24 * unit * unit + fold, unit * width, z))
    columns = len(units)
    for row in range(len(rows) - 1):
        for column in range(columns - 1):
            a = row * columns + column
            faces.append((a, a + 1, a + columns + 1, a + columns))
    cape = add_outfit_mesh("Traveler cape", vertices, faces, cloak, armature, "Spine2")
    solidify = cape.modifiers.new("Cape thickness", "SOLIDIFY")
    solidify.thickness = .025
    solidify.offset = 0
    solidify.material_offset = 1
    cape.data.materials.append(cloak_light)

    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1, location=(.36, 0, 4.18))
    clasp = bpy.context.object
    clasp.name = "Traveler clasp"
    clasp.scale = (.075, .11, .075)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    clasp.data.materials.append(leather)
    group = clasp.vertex_groups.new(name="Spine2")
    group.add(list(range(len(clasp.data.vertices))), 1.0, "REPLACE")
    modifier = clasp.modifiers.new("Rig", "ARMATURE")
    modifier.object = armature
    # All outfit meshes must share the model's direction pivot. Their armature
    # modifier then evaluates in the same coordinate space as the body.
    outfit = [hood, cape, clasp]
    if variant != "original":
        # A front tabard adds a distinct garment, weighted to the same upper spine.
        width = {"scout": .28, "guard": .46, "mystic": .38}[variant]
        bottom = {"scout": 2.85, "guard": 2.55, "mystic": 2.20}[variant]
        vertices = [( .48, -width, 4.03), (.48, width, 4.03),
                    (.55, width * .82, bottom), (.55, 0, bottom - .15),
                    (.55, -width * .82, bottom)]
        tabard = add_outfit_mesh("Traveler tabard", vertices, [(0, 1, 2, 3, 4)], cloak_light, armature, "Spine2")
        outfit.append(tabard)
    for obj in outfit:
        obj.parent = pivot


def find_action(name):
    wanted = name.lower()
    for action in bpy.data.actions:
        full = action.name.lower()
        short = full.split("|")[-1]
        if full == wanted or short == wanted or short.endswith("_" + wanted) or short.endswith("." + wanted):
            return action
    return None


def find_first_action(*names):
    for name in names:
        action = find_action(name)
        if action:
            return action
    return None


def set_action(action):
    for obj in bpy.context.scene.objects:
        animation = obj.animation_data
        if not animation:
            continue
        tracks = {track.name: track for track in animation.nla_tracks}
        if tracks:
            animation.action = None
            target = action.name if action and action.name in tracks else None
            if target is None and "static" in tracks:
                target = "static"
            for name, track in tracks.items():
                track.mute = name != target
        elif action:
            animation.action = action


def balanced_walk_pose(scene, character, action, start, end):
    """Blend opposite walk poses in bone-local space, retaining the actual rig."""
    samples = []
    set_action(action)
    for frame in (start, start + (end - start) / 2):
        scene.frame_set(int(frame), subframe=frame - math.floor(frame))
        bpy.context.view_layer.update()
        samples.append({bone.name: bone.matrix_basis.decompose() for bone in character.pose.bones})
    blended = {}
    for name in samples[0]:
        pos_a, rot_a, scale_a = samples[0][name]
        pos_b, rot_b, scale_b = samples[1][name]
        blended[name] = Matrix.LocRotScale(pos_a.lerp(pos_b, .5), rot_a.slerp(rot_b, .5), scale_a.lerp(scale_b, .5))
    return blended


def breathing_pose(balanced, phase):
    """Move the upper body around the neutral stance; the legs stay planted."""
    for name in ("Spine2", "Head"):
        if name not in balanced:
            raise ValueError(f"Breathing requires bone {name}")
    breath = math.sin(phase * 2 * math.pi)
    pose = dict(balanced)
    pose["Spine2"] = balanced["Spine2"] @ Matrix.Rotation(breath * .035, 4, "X")
    pose["Head"] = balanced["Head"] @ Matrix.Rotation(-breath * .012, 4, "X")
    return pose


def render_frame(scene, output, direction, action, index, frame, pivot, angle, character, pose_override=None):
    set_action(action)
    pivot.rotation_euler[2] = math.radians(angle)
    whole = math.floor(frame)
    scene.frame_set(whole, subframe=frame - whole)
    if pose_override is not None:
        # Detach the action so dependency-graph evaluation cannot overwrite
        # the blended bone matrices just before the render.
        character.animation_data.action = None
        for name, matrix in pose_override.items():
            character.pose.bones[name].matrix_basis = matrix
    bpy.context.view_layer.update()
    scene.render.filepath = str(output)
    bpy.ops.render.render(write_still=True)
    return {
        "direction": direction,
        "action": "balanced-walk-pose" if pose_override is not None else action.name if action else None,
        "index": index,
        "frame": None if pose_override is not None else frame,
        "angle": angle,
        "file": output.name,
        "sha256": hashlib.sha256(output.read_bytes()).hexdigest(),
    }


def main():
    args = parse_args()
    args.output_dir = args.output_dir.resolve()
    args.output_dir.mkdir(parents=True, exist_ok=True)
    frames_dir = args.output_dir / "frames"
    frames_dir.mkdir(exist_ok=True)
    clear_scene()
    source = args.glb.resolve()
    if source.suffix.lower() == ".fbx":
        bpy.ops.import_scene.fbx(filepath=str(source))
    else:
        bpy.ops.import_scene.gltf(filepath=str(source))
    if args.texture:
        texture = args.texture.resolve()
        for image in bpy.data.images:
            image.filepath = str(texture)
    apply_material_theme(args.theme)
    adjust_source_materials(
        args.material_gamma,
        args.material_emission,
        args.flat_materials,
        args.rebuild_shaded_materials,
    )
    character = bpy.data.objects.get(args.character)
    if not character:
        raise SystemExit(f"Character root not found: {args.character}")
    pivot = bpy.data.objects.new("Direction pivot", None)
    bpy.context.collection.objects.link(pivot)
    # An imported asset can contain several root objects (for example a body
    # armature and a separate eye armature). Rotate all of them together.
    roots = [
        obj for obj in bpy.context.scene.objects
        if obj is not pivot and obj.parent is None and obj.type in {"ARMATURE", "MESH", "EMPTY"}
    ]
    for obj in roots:
        obj.parent = pivot
    if args.outfit == "quaternius-traveler":
        add_quaternius_traveler_outfit(character, pivot, args.variant)
    proportions = {"original": (1, 1, 1), "scout": (.91, .84, .96),
                   "guard": (1.12, 1.25, .97), "mystic": (.94, .94, 1.06)}
    pivot.scale = proportions[args.variant]
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    points = [obj.matrix_world @ Vector(corner) for obj in meshes for corner in obj.bound_box]
    bounds_min = Vector((min(point.x for point in points), min(point.y for point in points), min(point.z for point in points)))
    bounds_max = Vector((max(point.x for point in points), max(point.y for point in points), max(point.z for point in points)))
    size = bounds_max - bounds_min
    if args.auto_frame:
        elevation = math.radians(args.elevation)
        horizontal_radius = math.sqrt(size.x * size.x + size.y * size.y) / 2
        screen_height = size.z * math.sin(elevation) + size.y * math.cos(elevation)
        args.ortho_scale = max(screen_height * 1.28, horizontal_radius * 2.56 / 0.75)
        args.target_height = bounds_min.z + size.z / 2
    target = Vector((
        (bounds_min.x + bounds_max.x) / 2,
        (bounds_min.y + bounds_max.y) / 2,
        args.target_height,
    ))
    configure_scene(args, target)
    scene = bpy.context.scene
    idle_action = find_action(args.idle_action) if args.idle_action else find_first_action("idle")
    walk_action = find_action(args.walk_action) if args.walk_action else find_first_action(
        "walk", "walking", "run", "running", "fly", "flying"
    )
    if not walk_action:
        raise SystemExit("Animated source must contain a walk, run or flying action.")
    if not idle_action:
        idle_action = walk_action
    start, end = walk_action.frame_range
    idle_pose = balanced_walk_pose(scene, character, walk_action, start, end) if args.balanced_idle else None
    if args.idle_cycle_only and (idle_pose is None or args.preview_only):
        raise SystemExit("--idle-cycle-only requires --balanced-idle and cannot use --preview-only")
    walk_frames = [start + (end - start) * index / 8 for index in range(8)]
    directions = {direction: (angle + args.direction_offset) % 360
                  for direction, angle in DIRECTIONS.items()}
    outputs = []
    for direction, angle in directions.items():
        if args.idle_cycle_only:
            for index in range(8):
                output = render_frame(scene, frames_dir / f"{direction}-{index:02d}-idle.png",
                                      direction, idle_action, index, idle_action.frame_range[0],
                                      pivot, angle, character, breathing_pose(idle_pose, index / 8))
                output["action"] = "balanced-breathing"
                output["phase"] = index / 8
                outputs.append(output)
            continue
        outputs.append(render_frame(
            scene, frames_dir / f"{direction}-00-idle.png",
            direction, idle_action, 0, idle_action.frame_range[0], pivot, angle, character, idle_pose,
        ))
        for index, frame in enumerate(walk_frames[:1] if args.preview_only else walk_frames, start=1):
            outputs.append(render_frame(
                scene, frames_dir / f"{direction}-{index:02d}-walk.png",
                direction, walk_action, index, frame, pivot, angle, character,
            ))
    report = {
        "format": "vaeloria-real-glb-actor-v1",
        "character": args.character,
        "sourceGlb": str(args.glb.resolve()),
        "sourceSha256": hashlib.sha256(args.glb.read_bytes()).hexdigest(),
        "sourceUrl": args.source_url,
        "license": args.license,
        "renderer": f"Blender {bpy.app.version_string}",
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "camera": {
            "projection": "orthographic-elevated-topdown",
            "elevationDegrees": args.elevation,
            "orthoScale": args.ortho_scale,
            "targetHeight": args.target_height,
            "target": [round(value, 3) for value in target],
            "autoFrame": args.auto_frame,
            "materialGamma": args.material_gamma,
            "materialEmission": args.material_emission,
            "flatMaterials": args.flat_materials,
            "rebuildShadedMaterials": args.rebuild_shaded_materials,
            "materialTheme": args.theme,
        },
        "directions": directions,
        "directionOffset": args.direction_offset,
        "outfit": args.outfit,
        "variant": args.variant,
        "bodyScale": proportions[args.variant],
        "idleAction": idle_action.name,
        "idleStrategy": ({"type": "balanced-walk", "sourceAction": walk_action.name,
                          "frames": [start, start + (end - start) / 2], "weight": .5}
                         if args.balanced_idle else {"type": "source-idle"}),
        "idleCycle": ({"type": "balanced-breathing", "frames": 8, "durationMs": 3200,
                       "spine2RotationRadians": .035, "headRotationRadians": -.012,
                       "axis": "local X"} if args.idle_cycle_only else None),
        "previewOnly": args.preview_only,
        "walkAction": walk_action.name,
        "walkFrames": walk_frames,
        "frameSize": [args.frame_width, args.frame_height],
        "outputs": outputs,
        "visualReview": "pending",
        "approvedForGame": False,
    }
    (args.output_dir / "report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print("GLB_ACTOR_RESULT=" + json.dumps({"outputDir": str(args.output_dir), "frames": len(outputs)}))


if __name__ == "__main__":
    main()
