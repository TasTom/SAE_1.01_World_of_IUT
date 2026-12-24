"""Export the human figure with its fighting poses, and the skeleton that wears the gear.

Run from the web/ directory:
  blender -b --factory-startup -P tools/export-hero.py

Rewrites human, hood-*, cape-* in assets/models, and assets/models/rig.json:
  { clips, frames, height, bones: { name: [x, y, z, ax, ay, az, fx, fy, fz] * frames }, aim: [x, y, z] * frames }
Every bone gives where it starts, where it points and where its front looks, in the
axes of the game (x across, y up, z forward). `aim` is the way a held arm points.
The poses are written below, as directions of the limbs: see POSES.
"""
import importlib.util
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

HERE = Path(__file__).resolve().parent
source = (HERE / "export-models.py").read_text(encoding="utf-8").rsplit("\nmain()", 1)[0]
kit = importlib.util.module_from_spec(importlib.util.spec_from_loader("kit", loader=None))
kit.__file__ = str(HERE / "export-models.py")
exec(compile(source, kit.__file__, "exec"), kit.__dict__)

CLIPS = [("idle", "Idle", 10, 5), ("run", "Run", 14, 21), ("strike", "Punch", 10, 20)]
FPS = 18
BONES = ["Hips", "Spine2", "Head", "RightArm", "LeftArm", "RightForeArm", "LeftForeArm", "RightHand", "LeftHand",
         "RightUpLeg", "LeftUpLeg", "RightLeg", "LeftLeg", "RightFoot", "LeftFoot"]

# One pose: ra, rf, la, lf = where the right and left arms and forearms point; aim = where
# the held arm points; turn = the chest twists (degrees, + to the left), lean = it bows,
# step = the whole body moves forward. x: -1 is the right hand side of the character.
REST = dict(ra=(-.5, -.85, .1), rf=(-.15, -.5, .85), la=(.55, -.8, .05), lf=(.2, -.6, .75), aim=(-.1, .55, .8), turn=0, lean=4, step=0)
def pose(**change): return {**REST, **change}

POSES = {
    # A cut: from above the right shoulder, across, down to the left.
    "slash": [(0, pose()), (.32, pose(ra=(-.8, .55, -.25), rf=(-.1, .8, -.6), la=(.5, -.5, .6), lf=(-.2, 0, .95), aim=(.1, .5, -.85), turn=-42, lean=-4, step=-.15)),
              (.55, pose(ra=(-.35, -.05, .95), rf=(.25, -.1, .95), la=(.7, -.6, -.3), lf=(.5, -.4, -.4), aim=(.35, .05, .95), turn=12, lean=14, step=.35)),
              (.75, pose(ra=(.35, -.5, .8), rf=(.75, -.5, .45), la=(.75, -.5, -.4), lf=(.6, -.6, -.3), aim=(.85, -.5, .1), turn=42, lean=18, step=.4)), (1, pose())],
    # Both hands over the head, then straight down.
    "smash": [(0, pose()), (.38, pose(ra=(-.45, .8, .1), rf=(.35, .75, -.5), la=(.45, .8, .15), lf=(-.35, .75, -.45), aim=(0, .25, -.95), turn=0, lean=-14, step=-.1)),
              (.6, pose(ra=(-.3, -.1, .95), rf=(.25, -.35, .9), la=(.3, -.1, .95), lf=(-.25, -.35, .9), aim=(0, -.35, .95), turn=0, lean=30, step=.3)),
              (.8, pose(ra=(-.3, -.35, .9), rf=(.25, -.5, .8), la=(.3, -.35, .9), lf=(-.25, -.5, .8), aim=(0, -.5, .85), turn=0, lean=32, step=.3)), (1, pose())],
    # The point goes straight ahead.
    "thrust": [(0, pose()), (.35, pose(ra=(-.55, -.45, -.75), rf=(-.1, -.1, 1), la=(.4, -.3, .85), lf=(-.1, .1, 1), aim=(.05, .08, 1), turn=-38, lean=6, step=-.25)),
               (.55, pose(ra=(-.1, -.05, 1), rf=(.05, 0, 1), la=(.6, -.6, -.5), lf=(.4, -.5, -.7), aim=(0, .02, 1), turn=34, lean=16, step=.55)),
               (.72, pose(ra=(-.1, -.05, 1), rf=(.05, 0, 1), la=(.6, -.6, -.5), lf=(.4, -.5, -.7), aim=(0, .02, 1), turn=34, lean=16, step=.55)), (1, pose())],
    # The free hand opens towards the foe; the other lifts what it holds.
    "cast": [(0, pose()), (.35, pose(ra=(-.75, .15, .2), rf=(-.25, .95, .2), la=(.6, -.5, -.2), lf=(.1, .5, .6), aim=(-.1, 1, .1), turn=20, lean=-8)),
             (.58, pose(ra=(-.7, .45, .25), rf=(-.1, 1, .15), la=(.15, .1, 1), lf=(0, .2, 1), aim=(-.05, 1, .15), turn=-28, lean=8, step=.2)),
             (.8, pose(ra=(-.7, .45, .25), rf=(-.1, 1, .15), la=(.15, .1, 1), lf=(0, .25, 1), aim=(-.05, 1, .15), turn=-28, lean=8, step=.2)), (1, pose())],
    # Both arms up: something is called, on oneself or from the ground.
    "call": [(0, pose()), (.4, pose(ra=(-.85, .3, .15), rf=(-.35, .95, .1), la=(.85, .3, .15), lf=(.35, .95, .1), aim=(-.1, 1, 0), lean=-10)),
             (.75, pose(ra=(-.8, .5, .15), rf=(-.3, .95, .1), la=(.8, .5, .15), lf=(.3, .95, .1), aim=(-.1, 1, 0), lean=-12)), (1, pose())],
    # The left hand holds the bow out, the right one pulls and lets go.
    "shoot": [(0, pose()), (.3, pose(ra=(-.3, 0, .95), rf=(.5, .05, .85), la=(.45, .02, .9), lf=(.25, .02, .97), aim=(.2, 0, 1), turn=-40, lean=0)),
              (.6, pose(ra=(-.95, .08, -.2), rf=(.75, .08, .65), la=(.45, .02, .9), lf=(.25, .02, .97), aim=(.2, 0, 1), turn=-46, lean=-2)),
              (.72, pose(ra=(-.95, .05, -.4), rf=(-.6, .2, -.6), la=(.45, .02, .9), lf=(.25, .02, .97), aim=(.2, 0, 1), turn=-46, lean=-2)), (1, pose())],
    # Behind what one holds, knees bent.
    "guard": [(0, pose()), (.3, pose(ra=(-.45, -.45, .75), rf=(.45, .75, .5), la=(.45, -.4, .8), lf=(-.45, .7, .55), aim=(.75, .65, .1), turn=14, lean=12, step=-.12)),
              (.85, pose(ra=(-.45, -.45, .75), rf=(.45, .75, .5), la=(.45, -.4, .8), lf=(-.45, .7, .55), aim=(.75, .65, .1), turn=14, lean=12, step=-.12)), (1, pose())],
    "hurt": [(0, pose()), (.35, pose(ra=(-.8, -.3, .45), rf=(-.3, .1, .9), la=(.8, -.3, .45), lf=(.3, .1, .9), aim=(-.6, .5, .5), turn=22, lean=-24, step=-.3)), (1, pose())],
    "drink": [(0, pose()), (.35, pose(la=(.55, -.15, .7), lf=(-.45, .85, .1), lean=-6)), (.8, pose(la=(.55, .05, .7), lf=(-.45, .9, 0), lean=-14)), (1, pose())],
}
SAMPLES = 9

to_blender = lambda v: Vector((v[0], -v[2], v[1]))
to_game = lambda v: (v.x, v.z, -v.y)


def blend(keys, t):
    for (a, start), (b, end) in zip(keys, keys[1:]):
        if t <= b:
            k = (t - a) / (b - a)
            k = k * k * (3 - 2 * k)
            return {name: (tuple(p + (q - p) * k for p, q in zip(start[name], end[name])) if isinstance(start[name], tuple)
                           else start[name] + (end[name] - start[name]) * k) for name in start}
    return keys[-1][1]


def turn_bone(arm, bone, rotation):
    world = arm.matrix_world @ bone.matrix
    head = world.to_translation()
    bone.matrix = arm.matrix_world.inverted() @ (Matrix.Translation(head) @ rotation.to_4x4() @ Matrix.Translation(-head) @ world)
    bpy.context.view_layer.update()


def aim_bone(arm, name, direction):
    bone = arm.pose.bones[name]
    now = (arm.matrix_world @ bone.tail) - (arm.matrix_world @ bone.head)
    turn_bone(arm, bone, now.rotation_difference(to_blender(direction)).to_matrix())


def strike(arm, base, p):
    for name, matrix in base.items():
        arm.pose.bones[name].matrix_basis = matrix
    bpy.context.view_layer.update()
    hips = arm.pose.bones["Hips"]
    world = arm.matrix_world @ hips.matrix
    hips.matrix = arm.matrix_world.inverted() @ (Matrix.Translation(to_blender((0, 0, p["step"]))) @ world)
    bpy.context.view_layer.update()
    # The fighting stance is already half turned: the chest is brought back first.
    chest = arm.pose.bones["Spine2"]
    across = (arm.matrix_world @ arm.pose.bones["LeftArm"].head) - (arm.matrix_world @ arm.pose.bones["RightArm"].head)
    facing = math.atan2(-across.y, across.x)  # + when the left shoulder is ahead
    turn = facing - math.radians(p["turn"]) * -1
    turn_bone(arm, arm.pose.bones["Spine"], Matrix.Rotation(turn * .6, 3, "Z"))
    turn_bone(arm, chest, Matrix.Rotation(turn * .4, 3, "Z") if abs(turn) > 1e-6 else Matrix.Identity(3))
    turn_bone(arm, arm.pose.bones["Spine"], Matrix.Rotation(math.radians(p["lean"]), 3, "X"))
    for name, key in (("RightArm", "ra"), ("RightForeArm", "rf"), ("LeftArm", "la"), ("LeftForeArm", "lf")):
        aim_bone(arm, name, p[key])
    aim_bone(arm, "RightHand", p["rf"])
    aim_bone(arm, "LeftHand", p["lf"])


def capture(groups, arm):
    frames, table, bones, aims = {g: [] for g in groups}, {}, {b: [] for b in BONES}, []
    rest = {b.name: b.matrix_local.to_3x3() for b in arm.data.bones}
    toe = arm.data.bones["RightToeBase"]
    front = toe.tail_local - toe.head_local
    spine = (arm.data.bones["Head"].head_local - arm.data.bones["Hips"].head_local).normalized()
    front = (front - spine * front.dot(spine)).normalized()
    ahead = {b: rest[b].inverted() @ front for b in BONES}

    def shot(aim):
        bpy.context.view_layer.update()
        for group, objects in groups.items():
            frames[group].append(kit.sample(objects))
        for name in BONES:
            m = arm.matrix_world @ arm.pose.bones[name].matrix
            turn = m.to_3x3()
            y = (turn @ Vector((0, 1, 0))).normalized()
            f = turn @ ahead[name]
            f = (f - y * f.dot(y)).normalized()
            bones[name].append([*to_game(m.to_translation()), *to_game(y), *to_game(f)])
        aims.append(aim)

    for name, suffix, samples, fps in CLIPS:
        action = next(a for a in bpy.data.actions if a.name.split("|")[-1].lower().endswith(suffix.lower()))
        kit.set_clip(action)
        start, end = action.frame_range
        table[name] = [len(aims), samples, fps]
        for i in range(samples):
            at = start + (end - start) * i / samples
            bpy.context.scene.frame_set(math.floor(at), subframe=at - math.floor(at))
            shot(None)
    kit.set_clip(next(a for a in bpy.data.actions if a.name.split("|")[-1] == "Idle"))
    bpy.context.scene.frame_set(1)
    bpy.context.view_layer.update()
    base = {b.name: b.matrix_basis.copy() for b in arm.pose.bones}
    arm.animation_data.action = None
    for name, keys in POSES.items():
        table[name] = [len(aims), SAMPLES, FPS]
        for i in range(SAMPLES):
            p = blend(keys, i / (SAMPLES - 1))
            strike(arm, base, p)
            shot(p["aim"])
    return frames, table, bones, aims


def main():
    path = kit.OUT / "models.json"
    manifest = json.loads(path.read_text(encoding="utf-8"))
    manifest.pop("sword", None)
    (kit.OUT / "sword.bin").unlink(missing_ok=True)
    folder = kit.SRC / "quaternius-rpg-characters"
    for variant in ("original", "scout", "guard", "mystic"):
        kit.load(folder / "Animated Human.fbx")
        image = bpy.data.images.load(str(folder / "ClothedLightSkin.png"))
        pixels = list(image.pixels)
        body = kit.mesh_objects()
        arm = next(o for o in bpy.context.scene.objects if o.type == "ARMATURE")
        pivot = bpy.data.objects.new("Pivot", None)
        bpy.context.collection.objects.link(pivot)
        before = set(kit.mesh_objects())
        kit.actor.add_quaternius_traveler_outfit(arm, pivot, variant)
        outfit = [o for o in kit.mesh_objects() if o not in before]
        for obj in outfit:
            if "cape" in obj.name.lower():
                for vertex in obj.data.vertices:
                    vertex.co.y *= 0.74
                    if vertex.co.z < 2.6:
                        vertex.co.z = 2.6 + (vertex.co.z - 2.6) * 0.45
                    vertex.co.x = max(vertex.co.x, -0.58)
        kit.set_clip(next(a for a in bpy.data.actions if a.name.split("|")[-1] == "Idle"))
        bpy.context.scene.frame_set(1)
        bpy.context.view_layer.update()
        low, high = kit.bounds(kit.sample(body))
        boot_line = low[1] + (high[1] - low[1]) * 0.085
        width, height = image.size

        def body_tag(obj, material, uv, at):
            u, v = (uv.x % 1.0, uv.y % 1.0) if uv else (.5, .5)
            x, y = min(width - 1, int(u * width)), min(height - 1, int(v * height))
            offset = (y * width + x) * 4
            part = min(4, int((1.0 - v) * 5))
            if part == 0 and at.z < boot_line:
                part = 2
            return (*(int(round(pixels[offset + i] * 255)) for i in range(3)), part)

        def cloth_tag(obj, material, uv, at):
            name = material.name.lower() if material else ""
            return (*kit.material_color(material), 7 if "clasp" in name else 6 if "rim" in name else 5)

        groups = {f"hood-{variant}": [o for o in outfit if "hood" in o.name.lower()], f"cape-{variant}": [o for o in outfit if "hood" not in o.name.lower()]}
        if variant == "original":
            groups["human"] = body
        attributes = {name: kit.vertex_attributes(objects, body_tag if name == "human" else cloth_tag) for name, objects in groups.items()}
        frames, table, bones, aims = capture(groups, arm)
        extra = {"yaw": 0, "height": round(high[1] - low[1], 4)}
        for name in groups:
            manifest[name] = kit.write(name, attributes[name], kit.centre(frames[name], low, high), table, "human", extra)
        if variant == "original":
            shift = ((low[0] + high[0]) / 2, low[1], (low[2] + high[2]) / 2)
            flat = {name: [round(v - (shift[i] if i < 3 else 0), 4) for row in rows for i, v in enumerate(row)] for name, rows in bones.items()}
            rig = {"clips": table, "frames": len(aims), "height": extra["height"], "bones": flat, "aim": [[round(v, 3) for v in a] if a else None for a in aims]}
            (kit.OUT / "rig.json").write_text(json.dumps(rig, separators=(",", ":")), encoding="utf-8")
    path.write_text(json.dumps(manifest, separators=(",", ":")), encoding="utf-8")
    print("@@ frames", len(aims), {k: v for k, v in table.items()})


main()
