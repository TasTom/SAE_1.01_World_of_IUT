"""Export the project's 3D sources to the compact format read by src/gfx/models.mjs.

Run from the web/ directory:
  blender -b --factory-startup -P tools/export-models.py

Each model becomes assets/models/<name>.bin:
  vertex block  : N x 4 bytes (r, g, b, tag)
  position block: frames x N x 3 int16, quantised by meta["quantum"]
Triangles are unindexed. Axes are converted to Y-up (x, z, -y).
"""
import json
import math
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Vector

WEB = Path(__file__).resolve().parent.parent
SRC = WEB / "assets" / "real-assets"
OUT = WEB / "assets" / "models"
sys.path.insert(0, str(WEB / "tools" / "lowpoly"))
sys.dont_write_bytecode = True
import render_glb_actor as actor  # noqa: E402  (outfit geometry is shared with the sprite pipeline)
import game_trees  # noqa: E402

# Glyph classes, mirrored in src/gfx/materials.mjs
STONE, WOOD, ROOF, FOLIAGE, CLOTH, EMISSIVE, METAL, FLOWER, HIDE = 4, 5, 6, 7, 8, 9, 10, 15, 16


def classify(name):
    n = name.lower()
    if any(k in n for k in ("glass", "fire", "eyes")):
        return EMISSIVE
    if any(k in n for k in ("flower gold", "flower pale", "flower violet", "herbalist flower")):
        return FLOWER
    if any(k in n for k in ("leaf", "leaves", "needle", "shoot", "moss", "willow", "grass", "rim", "mushroom cap")):
        return FOLIAGE
    if any(k in n for k in ("roof", "thatch", "slate")):
        return ROOF
    if any(k in n for k in ("iron", "metal")):
        return METAL
    if any(k in n for k in ("stone", "wall_", "grey", "rock", "plaster", "cap")):
        return STONE
    if any(k in n for k in ("cloth",)):
        return CLOTH
    return WOOD


def srgb(channel):
    channel = max(0.0, min(1.0, channel))
    return channel * 12.92 if channel <= 0.0031308 else 1.055 * channel ** (1 / 2.4) - 0.055


def material_color(material):
    if material is None:
        return (160, 160, 160)
    color = material.diffuse_color
    if material.use_nodes:
        for node in material.node_tree.nodes:
            if node.type == "BSDF_PRINCIPLED":
                color = node.inputs["Base Color"].default_value
                break
    return tuple(int(round(srgb(color[i]) * 255)) for i in range(3))


def load(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if path.suffix.lower() == ".fbx":
        bpy.ops.import_scene.fbx(filepath=str(path))
    else:
        bpy.ops.import_scene.gltf(filepath=str(path))


def mesh_objects():
    return [o for o in bpy.context.scene.objects if o.type == "MESH"]


def sample(objects):
    """World-space triangle soup for the current frame: [(x,y,z) ...], Y-up."""
    depsgraph = bpy.context.evaluated_depsgraph_get()
    points = []
    for obj in objects:
        evaluated = obj.evaluated_get(depsgraph)
        mesh = evaluated.to_mesh()
        mesh.calc_loop_triangles()
        matrix = evaluated.matrix_world
        world = [matrix @ v.co for v in mesh.vertices]
        for tri in mesh.loop_triangles:
            for index in tri.vertices:
                p = world[index]
                points.append((p.x, p.z, -p.y))
        evaluated.to_mesh_clear()
    return points


def vertex_attributes(objects, tagger):
    depsgraph = bpy.context.evaluated_depsgraph_get()
    attributes = []
    for obj in objects:
        evaluated = obj.evaluated_get(depsgraph)
        mesh = evaluated.to_mesh()
        mesh.calc_loop_triangles()
        uv = mesh.uv_layers.active.data if mesh.uv_layers.active else None
        matrix = evaluated.matrix_world
        for tri in mesh.loop_triangles:
            material = obj.data.materials[tri.material_index] if obj.data.materials else None
            for loop in tri.loops:
                point = matrix @ mesh.vertices[mesh.loops[loop].vertex_index].co
                attributes.append(tagger(obj, material, uv[loop].uv if uv else None, point))
        evaluated.to_mesh_clear()
    return attributes


def set_clip(action):
    for obj in bpy.context.scene.objects:
        data = obj.animation_data
        if not data:
            continue
        for track in data.nla_tracks:
            track.mute = True
        data.action = action
        slots = getattr(action, "slots", None)
        if slots and getattr(data, "action_slot", None) is None:
            data.action_slot = slots[0]


def write(name, attributes, frames, clips, kind, meta_extra=None):
    count = len(attributes)
    for frame in frames:
        assert len(frame) == count, f"{name}: vertex count changed between frames"
    base = frames[0]
    low = [min(p[i] for p in base) for i in range(3)]
    high = [max(p[i] for p in base) for i in range(3)]
    reach = max(abs(c) for frame in frames for p in frame for c in p) or 1.0
    quantum = reach / 32000.0
    blob = bytearray()
    for r, g, b, tag in attributes:
        blob += struct.pack("<4B", r, g, b, tag)
    for frame in frames:
        flat = [int(round(c / quantum)) for p in frame for c in p]
        blob += struct.pack(f"<{len(flat)}h", *flat)
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{name}.bin").write_bytes(bytes(blob))
    meta = {"vertices": count, "frames": len(frames), "quantum": quantum, "clips": clips,
            "min": [round(v, 4) for v in low], "max": [round(v, 4) for v in high], "kind": kind}
    meta.update(meta_extra or {})
    return meta


def centre(frames, low, high):
    """Put the origin on the ground, at the middle of the reference footprint."""
    cx, cz, floor = (low[0] + high[0]) / 2, (low[2] + high[2]) / 2, low[1]
    return [[(x - cx, y - floor, z - cz) for x, y, z in frame] for frame in frames]


def bounds(points):
    return ([min(p[i] for p in points) for i in range(3)], [max(p[i] for p in points) for i in range(3)])


# The source colours are tuned for a lit 3D viewer; some need correcting here.
WARM_PANE = {"house glass": (255, 186, 86)}  # somebody is home
RECOLOR = {"bush": {"leaves": (82, 140, 66), "tree": (112, 80, 56)},
           "cottage": WARM_PANE, "townhouse": WARM_PANE, "herbalist": WARM_PANE}
BRIGHTEN = {"cottage": 1.4, "townhouse": 1.4, "forge": 1.3, "herbalist": 1.25}


def static_color(name, material):
    override = RECOLOR.get(name, {}).get(material.name.lower() if material else "")
    if override:
        return override
    return tuple(min(255, int(c * BRIGHTEN.get(name, 1.0))) for c in material_color(material))


def static_model(name, path, build=None):
    if build:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        build(name)
    else:
        load(path)
    objects = mesh_objects()
    points = sample(objects)
    attributes = vertex_attributes(objects, lambda o, m, uv, h: (*static_color(name, m), classify(m.name if m else o.name)))
    low, high = bounds(points)
    return write(name, attributes, centre([points], low, high), {"idle": [0, 1, 1]}, "static")


def capture_clips(objects, clips):
    frames, table = [], {}
    for clip_name, action_suffix, samples, fps in clips:
        action = next(a for a in bpy.data.actions if a.name.split("|")[-1].lower().endswith(action_suffix.lower()))
        set_clip(action)
        start, end = action.frame_range
        table[clip_name] = [len(frames), samples, fps]
        for index in range(samples):
            at = start + (end - start) * index / samples
            bpy.context.scene.frame_set(math.floor(at), subframe=at - math.floor(at))
            bpy.context.view_layer.update()
            frames.append(sample(objects))
    return frames, table


def speckle(point, amount):
    value = math.sin(point.x * 12.9898 + point.y * 78.233 + point.z * 37.719) * 43758.5453
    return (value - math.floor(value) - 0.5) * 2 * amount


def wolf_coat(_, p):
    """Grey levels painted on the single-material wolf (head towards +X)."""
    value = 205
    if p.z > 3.0 and p.x < 2.2:
        value = 128  # dark saddle
    if p.z < 2.3 and -2.2 < p.x < 1.4:
        value = 255  # pale belly
    if p.z < 1.0:
        value = 92  # paws
    if p.x < -4.5:
        value = 96  # tail tip
    if p.x > 3.6 and p.z < 4.2:
        value = 255 if p.x < 4.2 else 40  # muzzle and nose
    if p.z > 4.75:
        value = 90  # ears
    return value + speckle(p, 22)


def skeleton_bone(_, p):
    """Banded ribs, dim joints and hollow eye sockets on the skeleton (facing -Y)."""
    value = 232
    if 2.3 < p.z < 3.7 and abs(p.x) < 0.8 and int(p.z * 4.6) % 2:
        value = 112
    if 1.9 < p.z < 2.35 or p.z < 0.3:
        value = 150
    if p.y < -0.3 and abs(abs(p.x) - 0.27) < 0.24 and abs(p.z - 4.55) < 0.24:
        value = 40
    return value + speckle(p, 14)


def bat_coat(part, p):
    """Pale belly, dark membranes and lighter wing bones (facing -Y)."""
    if part == "Belly":
        return 255
    if part == "Nose":
        return 215
    value = 105 if part == "Black" else 175
    if part == "Main" and abs(p.x) > 0.5 and p.y > 0.1:
        value = 235 if int((p.y + abs(p.x)) * 3.2) % 3 == 0 else 135
    if p.z > 3.55:
        value = 110  # ear tips
    if p.z < 0.9:
        value = 100  # feet
    return value + speckle(p, 22)


def dragon_coat(part, p):
    """Banded belly, pale claws and horns, striped wings and a dark crest."""
    if part == "Belly":
        return 255 if int(p.z * 7) % 2 else 195
    if part == "Claws":
        return 240
    if part == "Wings":
        return (190 if int((abs(p.x) + p.z) * 3.5) % 2 else 125) + speckle(p, 14)
    value = 140
    if abs(p.x) < 0.14:
        value = 75  # crest along the spine
    if p.z > 2.55 and p.y < -0.6:
        value = 175  # face
    if p.z < 0.8:
        value = 95
    return value + speckle(p, 30)


# The source eyes of these two are black.
EYE_COLORS = {"bat": (255, 92, 64), "dragon": (255, 208, 64)}


# Glowing eyes for the models that come without: (bone, colour, radius, centres).
EYES = {
    "wolf": ("Bone.003", "#ffb430", 0.34, [(3.95, -0.04, 4.64), (3.95, 0.76, 4.64)]),
    "skeleton": ("Head", "#70e8ff", 0.25, [(-0.29, -0.66, 4.55), (0.29, -0.66, 4.55)]),
}
COATS = {"wolf": wolf_coat, "skeleton": skeleton_bone, "bat": bat_coat, "dragon": dragon_coat}


# Read by MODEL_VS: a glowing eye that keeps its own colour under any tint.
EYE_TAG = 29


def add_eyes(armature, bone, color, radius, centres):
    material = actor.make_material("Creature eyes", color, roughness=.4)
    faces = [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]
    steps = [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]
    return [actor.add_outfit_mesh(f"Eye {index}", [tuple(c[i] + radius * step[i] for i in range(3)) for step in steps],
                                  faces, material, armature, bone) for index, c in enumerate(centres)]


def creature(name, path, clips, yaw):
    load(path)
    objects = mesh_objects()
    if name in EYES:
        armature = next(o for o in bpy.context.scene.objects if o.type == "ARMATURE")
        objects += add_eyes(armature, *EYES[name])

    def tag(obj, material, uv, at):
        if material and "eyes" in material.name.lower():
            return (*EYE_COLORS.get(name, material_color(material)), EYE_TAG)
        if name in COATS:
            grey = max(0, min(255, int(COATS[name](material.name if material else "", at))))
            return (grey, grey, grey, HIDE)
        return (*material_color(material), HIDE)

    attributes = vertex_attributes(objects, tag)
    frames, table = capture_clips(objects, clips)
    low, high = bounds(frames[0])
    return write(name, attributes, centre(frames, low, high), table, "creature", {"yaw": yaw})


# Palette rows of ClothedLightSkin.png, top to bottom: skin, hair, leather, shirt, trousers.
HUMAN_CLIPS = [("idle", "Idle", 10, 5), ("run", "Run", 14, 21), ("strike", "Punch", 10, 20)]


def add_sword(armature, pivot):
    """A sheathed blade slung across the back: the traveller's readable silhouette."""
    metal = actor.make_material("Sword iron", "#aab4bc", roughness=.35, metallic=.8)
    grip = actor.make_material("Sword grip", "#5a3418", roughness=.8)
    gold = actor.make_material("Sword guard metal", "#d0a048", roughness=.4, metallic=.7)
    top, bottom = Vector((-.74, -.78, 5.05)), Vector((-.74, .66, 1.95))
    along = (bottom - top).normalized()
    side = along.cross(Vector((1, 0, 0))).normalized()
    deep = Vector((1, 0, 0))
    objects = []

    def beam(name, start, end, wide, thick, shader, across=None):
        axis = (end - start).normalized()
        u = (across or side) * wide / 2
        w = deep * thick / 2
        corners = [start - u - w, start + u - w, start + u + w, start - u + w,
                   end - u - w, end + u - w, end + u + w, end - u + w]
        faces = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
        obj = actor.add_outfit_mesh(name, [tuple(c) for c in corners], faces, shader, armature, "Spine2")
        obj.parent = pivot
        objects.append(obj)

    hilt = top + along * .72
    beam("Sword pommel", top, top + along * .16, .2, .14, gold)
    beam("Sword grip", top + along * .16, hilt, .13, .1, grip)
    beam("Sword guard", hilt - side * .34, hilt + side * .34, .13, .14, gold, across=along)
    beam("Sword blade", hilt, bottom, .22, .08, metal)
    return objects


def human(manifest):
    base = SRC / "quaternius-rpg-characters"
    texture = base / "ClothedLightSkin.png"

    def body_tag(image_pixels, width, height, boot_line):
        def tag(obj, material, uv, at):
            u, v = (uv.x % 1.0, uv.y % 1.0) if uv else (0.5, 0.5)
            x, y = min(width - 1, int(u * width)), min(height - 1, int(v * height))
            offset = (y * width + x) * 4
            rgb = tuple(int(round(image_pixels[offset + i] * 255)) for i in range(3))
            part = min(4, int((1.0 - v) * 5))
            if part == 0 and at.z < boot_line:
                part = 2  # boots: the source figure is barefoot
            return (*rgb, part)
        return tag

    for variant in ("original", "scout", "guard", "mystic"):
        load(base / "Animated Human.fbx")
        image = bpy.data.images.load(str(texture))
        pixels = list(image.pixels)
        body = mesh_objects()
        armature = next(o for o in bpy.context.scene.objects if o.type == "ARMATURE")
        pivot = bpy.data.objects.new("Pivot", None)
        bpy.context.collection.objects.link(pivot)
        before = set(mesh_objects())
        actor.add_quaternius_traveler_outfit(armature, pivot, variant)
        outfit = [o for o in mesh_objects() if o not in before]
        # Narrower and ending above the knees, so arms and stride stay readable.
        for obj in outfit:
            if "cape" in obj.name.lower():
                for vertex in obj.data.vertices:
                    vertex.co.y *= 0.74
                    if vertex.co.z < 2.6:
                        vertex.co.z = 2.6 + (vertex.co.z - 2.6) * 0.45
                    vertex.co.x = max(vertex.co.x, -0.58)
        if variant == "original":
            sword = add_sword(armature, pivot)
        groups = {"hood": [o for o in outfit if "hood" in o.name.lower()],
                  "cape": [o for o in outfit if "hood" not in o.name.lower()]}

        def cloth_tag(obj, material, uv, at):
            name = material.name.lower() if material else ""
            part = 7 if "clasp" in name else 6 if "rim" in name else 5
            return (*material_color(material), part)

        wanted = list(groups.items())
        if variant == "original":
            wanted.insert(0, ("human", body))
            wanted.append(("sword", sword))
        # One capture per object group, all on identical animation times.
        captured = {}
        for group, objects in wanted:
            frames, table = capture_clips(objects, HUMAN_CLIPS)
            captured[group] = (objects, frames, table)
        set_clip(next(a for a in bpy.data.actions if a.name.split("|")[-1] == "Idle"))
        bpy.context.scene.frame_set(1)
        bpy.context.view_layer.update()
        low, high = bounds(sample(body))
        boot_line = low[1] + (high[1] - low[1]) * 0.085
        for group, (objects, frames, table) in captured.items():
            if group == "human":
                tagger = body_tag(pixels, image.size[0], image.size[1], boot_line)
            elif group == "sword":
                tagger = lambda o, m, uv, h: (*material_color(m), classify(m.name))
            else:
                tagger = cloth_tag
            attributes = vertex_attributes(objects, tagger)
            name = group if group in ("human", "sword") else f"{group}-{variant}"
            manifest[name] = write(name, attributes, centre(frames, low, high), table, "human",
                                   {"yaw": 0, "height": round(high[1] - low[1], 4)})


STATIC = {
    "bush": "quaternius-scenery/nature/Bush2.fbx",
    "rock": "quaternius-scenery/nature/Rock1.fbx",
    "stump": "vaeloria-ground/old-stump.glb",
    "flowers": "vaeloria-ground/flower-cluster.glb",
    "mushrooms": "vaeloria-ground/mushroom-cluster.glb",
    "tuft": "vaeloria-ground/grass-tuft.glb",
    "cottage": "vaeloria-houses/cottage.glb",
    "townhouse": "vaeloria-houses/townhouse.glb",
    "forge": "vaeloria-houses/forge.glb",
    "herbalist": "vaeloria-houses/herbalist.glb",
    "well": "quaternius-scenery/props/Well.fbx",
    "chest": "quaternius-scenery/props/Chest.fbx",
    "fence": "quaternius-scenery/props/Fence.fbx",
    "torch": "quaternius-scenery/props/Torch.fbx",
    "column": "quaternius-scenery/props/Column.fbx",
    "arch": "quaternius-scenery/props/Arch.fbx",
    "barrel": "vaeloria-town/barrel.glb",
    "bench": "vaeloria-town/bench.glb",
    "crate": "vaeloria-town/crate.glb",
    "signpost": "vaeloria-town/signpost.glb",
    "awning": "vaeloria-buildings/market-awning.glb",
    "gate": "vaeloria-buildings/town-gate.glb",
    "rubble": "vaeloria-ruins/rubble-pile.glb",
    "brokenwall": "vaeloria-ruins/broken-wall.glb",
    "brokenarch": "vaeloria-ruins/broken-arch.glb",
    "corner": "vaeloria-ruins/ruined-corner.glb",
}


def main():
    manifest = {}
    for name, relative in STATIC.items():
        manifest[name] = static_model(name, SRC / relative)
    for name in game_trees.NAMES:
        manifest[name] = static_model(name, None, game_trees.build)
    human(manifest)
    manifest["wolf"] = creature("wolf", SRC / "quaternius-animals/Wolf.fbx",
                                [("idle", "Idle", 10, 8), ("walk", "Walking", 14, 18)], -90)
    monsters = SRC / "quaternius-monsters"
    manifest["bat"] = creature("bat", monsters / "Bat.fbx", [("idle", "Flying", 14, 20), ("strike", "Attack", 10, 20)], 0)
    manifest["dragon"] = creature("dragon", monsters / "Dragon.fbx", [("idle", "Flying", 18, 16), ("strike", "Attack", 10, 18)], 0)
    manifest["skeleton"] = creature("skeleton", monsters / "Skeleton.fbx", [("idle", "Idle", 14, 8), ("strike", "Attack", 12, 20)], 0)
    (OUT / "models.json").write_text(json.dumps(manifest, separators=(",", ":")), encoding="utf-8")
    total = sum(p.stat().st_size for p in OUT.glob("*.bin"))
    print(f"@@ exported {len(manifest)} models, {total / 1024:.0f} KiB")
    for name, meta in manifest.items():
        size = [round(meta["max"][i] - meta["min"][i], 2) for i in range(3)]
        print("@@", name, meta["vertices"] // 3, "tris", meta["frames"], "frames", "size", size)


main()
