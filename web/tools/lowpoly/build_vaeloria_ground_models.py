"""Build the small Vaeloria ground props without external assets.

The generated GLBs are rendering sources only. They are rebuilt deterministically
from this script, then converted to ASCII by the normal local pipeline.
"""

import argparse
import hashlib
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def blender_args():
    return sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def parse_args():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--id", action="append", default=[])
    return parser.parse_args(blender_args())


def srgb_to_linear(channel):
    return channel / 12.92 if channel <= .04045 else ((channel + .055) / 1.055) ** 2.4


def hex_color(value):
    value = value.lstrip("#")
    return tuple(srgb_to_linear(int(value[index:index + 2], 16) / 255)
                 for index in (0, 2, 4))


def material(name, color, roughness=.82):
    result = bpy.data.materials.get(name)
    if result:
        return result
    rgb = hex_color(color)
    result = bpy.data.materials.new(name)
    result.use_nodes = True
    result.use_backface_culling = False
    result.diffuse_color = (*rgb, 1)
    shader = result.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*rgb, 1)
    shader.inputs["Roughness"].default_value = roughness
    result["sourceHex"] = color
    return result


def add_mesh(name, vertices, faces, shader):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(shader)
    return obj


def add_cylinder(name, center, radius, height, sides, shader, top_radius=None):
    center = Vector(center)
    top_radius = radius if top_radius is None else top_radius
    vertices, faces = [], []
    for index in range(sides):
        angle = 2 * math.pi * index / sides
        vertices.append((center.x + math.cos(angle) * radius,
                         center.y + math.sin(angle) * radius,
                         center.z))
    for index in range(sides):
        angle = 2 * math.pi * index / sides
        vertices.append((center.x + math.cos(angle) * top_radius,
                         center.y + math.sin(angle) * top_radius,
                         center.z + height))
    for index in range(sides):
        nxt = (index + 1) % sides
        faces.append((index, nxt, sides + nxt, sides + index))
    faces.append(tuple(range(sides - 1, -1, -1)))
    faces.append(tuple(range(sides, sides * 2)))
    return add_mesh(name, vertices, faces, shader)


def add_disc(name, center, radius, sides, shader, inner=0.0):
    center = Vector(center)
    vertices = [(center.x, center.y, center.z)]
    for index in range(sides):
        angle = 2 * math.pi * index / sides
        vertices.append((center.x + math.cos(angle) * radius,
                         center.y + math.sin(angle) * radius,
                         center.z))
    faces = [(0, index + 1, (index + 1) % sides + 1) for index in range(sides)]
    return add_mesh(name, vertices, faces, shader)


def add_blade(name, angle, radius, height, width, shader, lean=.10):
    direction = Vector((math.cos(angle), math.sin(angle), 0))
    side = Vector((-direction.y, direction.x, 0)) * width
    base = direction * radius
    mid = direction * (radius + lean * .55) + Vector((0, 0, height * .55))
    tip = direction * (radius + lean) + Vector((0, 0, height))
    vertices = [
        tuple(base - side), tuple(base + side),
        tuple(mid - side * .55), tuple(mid + side * .55),
        tuple(tip),
    ]
    faces = [(0, 1, 3, 2), (2, 3, 4)]
    return add_mesh(name, vertices, faces, shader)


def add_diamond_petal(name, center, angle, length, width, shader):
    center = Vector(center)
    direction = Vector((math.cos(angle), math.sin(angle), 0))
    side = Vector((-direction.y, direction.x, 0)) * width
    vertices = [
        tuple(center), tuple(center + direction * length * .45 + side),
        tuple(center + direction * length), tuple(center + direction * length * .45 - side),
    ]
    return add_mesh(name, vertices, [(0, 1, 2, 3)], shader)


def build_grass_tuft():
    stem = material("Grass deep", "#2f542f")
    light = material("Grass light", "#5e7f39")
    dry = material("Grass dry", "#8c8a4a")
    for index in range(9):
        angle = index * math.tau / 9 + (index % 3) * .09
        height = .54 + (index % 4) * .12
        shader = light if index % 3 == 0 else stem if index % 3 != 2 else dry
        add_blade(f"blade-{index}", angle, .015 + (index % 2) * .03,
                  height, .055 + (index % 3) * .015, shader,
                  lean=.12 + (index % 4) * .03)
    add_disc("grass base", (0, 0, .012), .16, 8, material("Grass soil", "#303024"))


def build_flower_cluster():
    stem = material("Flower stem", "#385b36")
    leaves = material("Flower leaves", "#587044")
    gold = material("Flower gold", "#e4bd5c")
    pale = material("Flower pale", "#e7dcc4")
    violet = material("Flower violet", "#9b7eb2")
    flowers = [
        (-.11, -.02, .53, gold),
        (.11, -.06, .62, pale),
        (.02, .13, .47, violet),
        (-.16, .12, .39, gold),
    ]
    for index, (x, y, height, shader) in enumerate(flowers):
        add_cylinder(f"stem-{index}", (x, y, 0), .012, height, 5, stem, .008)
        add_diamond_petal(f"leaf-a-{index}", (x, y, .13), index * 1.7, .14, .025, leaves)
        add_diamond_petal(f"leaf-b-{index}", (x, y, .21), index * 1.7 + math.pi, .12, .022, leaves)
        center = (x, y, height + .025)
        for petal in range(6):
            add_diamond_petal(f"petal-{index}-{petal}", center,
                              petal * math.tau / 6 + index * .13, .085, .021, shader)
        add_disc(f"heart-{index}", center, .018, 6, gold if shader is not gold else pale)


def add_mushroom(prefix, x, y, stem_height, cap_radius, stem_shader, cap_shader):
    add_cylinder(prefix + "-stem", (x, y, 0), cap_radius * .28,
                 stem_height, 7, stem_shader, cap_radius * .21)
    base = Vector((x, y, stem_height))
    rings = [
        (.00, cap_radius * .48),
        (.035, cap_radius * .92),
        (.085, cap_radius),
        (.135, cap_radius * .68),
        (.16, 0.0),
    ]
    sides = 9
    vertices = []
    for z, radius in rings[:-1]:
        for index in range(sides):
            angle = 2 * math.pi * index / sides
            vertices.append((base.x + math.cos(angle) * radius,
                             base.y + math.sin(angle) * radius,
                             base.z + z))
    vertices.append((base.x, base.y, base.z + rings[-1][0]))
    faces = []
    for ring in range(len(rings) - 2):
        for index in range(sides):
            nxt = (index + 1) % sides
            a = ring * sides + index
            b = ring * sides + nxt
            c = (ring + 1) * sides + nxt
            d = (ring + 1) * sides + index
            faces.append((a, b, c, d))
    top = len(vertices) - 1
    offset = (len(rings) - 2) * sides
    for index in range(sides):
        faces.append((offset + index, offset + (index + 1) % sides, top))
    faces.append(tuple(range(sides - 1, -1, -1)))
    add_mesh(prefix + "-cap", vertices, faces, cap_shader)
    add_disc(prefix + "-gills", (x, y, stem_height + .006), cap_radius * .55, 8, stem_shader)


def build_mushrooms():
    stem = material("Mushroom stem", "#d8cfad")
    cap = material("Mushroom cap", "#a85f42")
    dark = material("Mushroom dark cap", "#6d4333")
    moss = material("Mushroom moss", "#43573b")
    add_mushroom("large", -.07, .01, .28, .22, stem, cap)
    add_mushroom("medium", .16, -.06, .19, .15, stem, dark)
    add_mushroom("small", .03, .16, .13, .105, stem, cap)
    add_disc("mushroom ground", (0, 0, .008), .25, 10, moss)


def build_stump():
    bark = material("Stump bark", "#5a3d29")
    bark_dark = material("Stump dark bark", "#39291f")
    heart = material("Stump heart", "#b28b55")
    ring = material("Stump ring", "#d3b779")
    moss = material("Stump moss", "#52653d")
    add_cylinder("trunk", (0, 0, 0), .29, .45, 9, bark, .25)
    add_disc("heartwood", (0, 0, .452), .245, 9, heart)
    add_disc("ring outer", (0, 0, .456), .185, 9, ring)
    add_disc("ring inner", (0, 0, .459), .095, 9, heart)
    for index, angle in enumerate((.1, 2.25, 4.55)):
        direction = Vector((math.cos(angle), math.sin(angle), 0))
        side = Vector((-direction.y, direction.x, 0))
        base = direction * .2
        vertices = [
            tuple(base + side * .10), tuple(base - side * .10),
            tuple(direction * .56 + side * .035),
            tuple(direction * .58 - side * .035),
            tuple(base + Vector((0, 0, .10))),
        ]
        add_mesh(f"root-{index}", vertices,
                 [(0, 1, 4), (0, 4, 2), (1, 3, 4), (2, 4, 3)], bark_dark)
    add_disc("moss cap", (-.13, .05, .462), .10, 7, moss)


BUILDERS = {
    "grass-tuft": build_grass_tuft,
    "flower-cluster": build_flower_cluster,
    "mushroom-cluster": build_mushrooms,
    "old-stump": build_stump,
}


def export_model(identifier, output_dir):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    BUILDERS[identifier]()
    path = output_dir / f"{identifier}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        use_selection=False,
        export_apply=True,
        export_yup=True,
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
        raise SystemExit("Unknown ground props: " + ", ".join(unknown))
    results = [export_model(identifier, args.output_dir) for identifier in selected]
    print("GROUND_MODEL_RESULT=" + json.dumps(results))


if __name__ == "__main__":
    main()
