"""Build biome-specific low-poly trees for the larger Vaeloria regions."""

import argparse
import hashlib
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_vaeloria_ground_models import add_cylinder, add_disc, add_mesh, material
from build_vaeloria_town_models import add_box


def blender_args():
    return sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def parse_args():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--id", action="append", default=[])
    return parser.parse_args(blender_args())


def add_cone(name, center, radius, height, sides, shader):
    cx, cy, cz = center
    vertices = []
    for index in range(sides):
        angle = 2 * math.pi * index / sides
        vertices.append((cx + math.cos(angle) * radius,
                         cy + math.sin(angle) * radius, cz))
    vertices.append((cx, cy, cz + height))
    faces = [(index, (index + 1) % sides, sides) for index in range(sides)]
    faces.append(tuple(range(sides - 1, -1, -1)))
    return add_mesh(name, vertices, faces, shader)


def add_branch(name, start, end, radius, shader, sides=5):
    start = Vector(start)
    end = Vector(end)
    direction = end - start
    if direction.length < .001:
        raise ValueError("Branch has zero length")
    direction.normalize()
    reference = Vector((0, 0, 1)) if abs(direction.z) < .9 else Vector((0, 1, 0))
    side = direction.cross(reference).normalized()
    other = direction.cross(side).normalized()
    vertices = []
    for center, scale in ((start, 1), (end, .55)):
        for index in range(sides):
            angle = 2 * math.pi * index / sides
            offset = side * math.cos(angle) * radius * scale + other * math.sin(angle) * radius * scale
            point = center + offset
            vertices.append(tuple(point))
    faces = []
    for index in range(sides):
        nxt = (index + 1) % sides
        faces.append((index, nxt, sides + nxt, sides + index))
    faces.append(tuple(range(sides - 1, -1, -1)))
    faces.append(tuple(range(sides, sides * 2)))
    return add_mesh(name, vertices, faces, shader)


def tree_materials():
    return {
        "bark": material("Tree bark", "#5b402d", .9),
        "dark_bark": material("Tree dark bark", "#3d2b20", .92),
        "pine": material("Pine needles", "#365b3d", .9),
        "pine_light": material("Pine shoots", "#5d804a", .86),
        "willow": material("Willow leaves", "#55704a", .9),
        "willow_light": material("Willow fringe", "#7d8d59", .86),
        "ancient": material("Ancient leaves", "#314e36", .92),
        "ancient_light": material("Ancient rim", "#688252", .88),
        "dead": material("Dead wood", "#5a5145", .95),
        "dead_light": material("Dead pale wood", "#7d735e", .92),
        "moss": material("Tree moss", "#4d633c", .95),
    }


def build_pine():
    colors = tree_materials()
    add_cylinder("pine trunk", (0, 0, 0), .12, 1.35, 7, colors["bark"], .055)
    layers = [
        (1.10, .72, .60, colors["pine"]),
        (1.38, .55, .54, colors["pine_light"]),
        (1.64, .39, .46, colors["pine"]),
        (1.88, .22, .36, colors["pine_light"]),
    ]
    for index, (z, radius, height, shader) in enumerate(layers):
        add_cone(f"pine crown-{index}", (0, 0, z), radius, height, 8, shader)


def build_willow():
    colors = tree_materials()
    add_cylinder("willow trunk", (0, 0, 0), .18, 1.55, 7, colors["bark"], .13)
    add_cone("willow crown low", (0, 0, 1.22), 1.00, .36, 9, colors["willow"])
    add_cone("willow crown mid", (0, 0, 1.50), .76, .30, 9, colors["willow_light"])
    add_cone("willow crown top", (0, 0, 1.76), .46, .24, 8, colors["willow"])
    for index in range(10):
        angle = index * math.tau / 10
        radius = .82 + (index % 2) * .05
        x = math.cos(angle) * radius
        y = math.sin(angle) * radius
        add_box(f"willow frond-{index}", (x, y, .86),
                (.055, .055, .72), colors["willow_light"], angle)
    add_disc("willow moss", (-.10, .06, 1.58), .22, 7, colors["moss"])


def build_ancient():
    colors = tree_materials()
    add_cylinder("ancient trunk", (0, 0, 0), .34, 1.55, 8, colors["dark_bark"], .23)
    add_cone("ancient crown low", (0, 0, 1.28), 1.25, .42, 10, colors["ancient"])
    add_cone("ancient crown mid", (0, 0, 1.58), .95, .38, 10, colors["ancient_light"])
    add_cone("ancient crown high", (0, 0, 1.86), .62, .32, 9, colors["ancient"])
    add_disc("ancient crown cap", (0, 0, 2.18), .28, 9, colors["ancient_light"])
    for index in range(5):
        angle = index * math.tau / 5
        x = math.cos(angle) * .32
        y = math.sin(angle) * .32
        add_box(f"ancient root-{index}", (x, y, .08),
                (.24, .24, .16), colors["bark"], angle)
    add_disc("ancient moss", (-.18, .10, 1.12), .18, 7, colors["moss"])


def build_dead():
    colors = tree_materials()
    add_branch("dead trunk", (0, 0, 0), (.08, .02, 1.35), .14, colors["dead"], 6)
    branches = [
        ((.04, 0, .54), (-.68, -.18, 1.15), .07),
        ((.05, .02, .72), (.62, -.08, 1.45), .065),
        ((.03, -.02, .82), (-.38, .58, 1.50), .055),
        ((.06, .03, 1.00), (.26, .52, 1.78), .05),
        ((.06, .02, 1.15), (-.15, -.55, 1.70), .045),
    ]
    for index, (start, end, radius) in enumerate(branches):
        add_branch(f"dead branch-{index}", start, end, radius,
                   colors["dead_light"] if index % 2 else colors["dead"])
    add_branch("dead fork", (.08, .02, 1.35), (-.10, .06, 1.88), .06, colors["dead_light"])


BUILDERS = {
    "pine-tree": build_pine,
    "willow-tree": build_willow,
    "ancient-tree": build_ancient,
    "dead-tree": build_dead,
}


def export_model(identifier, output_dir):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    BUILDERS[identifier]()
    path = output_dir / f"{identifier}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(path), export_format="GLB", use_selection=False,
        export_apply=True, export_yup=True,
    )
    return {
        "id": identifier,
        "file": path.name,
        "bytes": path.stat().st_size,
        "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
    }


def main():
    args = parse_args()
    args.output_dir = args.output_dir.resolve()
    args.output_dir.mkdir(parents=True, exist_ok=True)
    selected = args.id or list(BUILDERS)
    unknown = sorted(set(selected) - set(BUILDERS))
    if unknown:
        raise SystemExit("Unknown tree props: " + ", ".join(unknown))
    print("TREE_MODEL_RESULT=" + json.dumps(
        [export_model(identifier, args.output_dir) for identifier in selected]
    ))


if __name__ == "__main__":
    main()
