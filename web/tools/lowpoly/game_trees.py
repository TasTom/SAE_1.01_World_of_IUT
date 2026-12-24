"""Trees of the playable map, built for a camera looking down at 50 degrees.

Each crown is several separate clumps of leaves on real limbs, lifted high enough
for the trunk to show, so a wood never reads as a row of identical balls.
Deterministic: the same name always gives the same tree. Blender axes are Z-up.
"""
import math
import random

import bmesh
import bpy
from mathutils import Vector


def linear(channel):
    return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4


def material(name, color):
    """A material whose exported vertex colour is exactly the given sRGB hex."""
    found = bpy.data.materials.get(name)
    if found:
        return found
    result = bpy.data.materials.new(name)
    result.use_nodes = True
    value = color.lstrip("#")
    rgba = tuple(linear(int(value[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1.0,)
    node = next(n for n in result.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    node.inputs["Base Color"].default_value = rgba
    result.diffuse_color = rgba
    return result


def mesh(name, vertices, faces, shader):
    data = bpy.data.meshes.new(name)
    data.from_pydata([tuple(v) for v in vertices], [], faces)
    data.materials.append(shader)
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    return obj


def limb(start, end, wide, thin, shader, sides=6):
    """A tapered prism from one point to another."""
    start, end = Vector(start), Vector(end)
    axis = (end - start).normalized()
    side = axis.cross(Vector((0, 0, 1)) if abs(axis.z) < 0.9 else Vector((0, 1, 0))).normalized()
    other = axis.cross(side)
    ring = [side * math.cos(a) + other * math.sin(a) for a in (2 * math.pi * i / sides for i in range(sides))]
    vertices = [start + r * wide for r in ring] + [end + r * thin for r in ring]
    faces = [(i, (i + 1) % sides, sides + (i + 1) % sides, sides + i) for i in range(sides)]
    faces += [tuple(range(sides - 1, -1, -1)), tuple(range(sides, sides * 2))]
    mesh("limb", vertices, faces, shader)


def clump(centre, rx, rz, shader, rng, rough=0.3):
    """One lumpy mass of leaves."""
    shape = bmesh.new()
    bmesh.ops.create_icosphere(shape, subdivisions=2, radius=1.0)
    shape.verts.ensure_lookup_table()
    centre = Vector(centre)
    vertices = []
    for v in shape.verts:
        swell = 1 + (rng.random() - 0.5) * 2 * rough
        vertices.append(centre + Vector((v.co.x * rx, v.co.y * rx, v.co.z * rz)) * swell)
    faces = [tuple(v.index for v in f.verts) for f in shape.faces]
    shape.free()
    mesh("clump", vertices, faces, shader)


def shades(prefix, dark, mid, light):
    return [material(f"{prefix} leaf dark", dark), material(f"{prefix} leaf", mid), material(f"{prefix} leaf light", light)]


def broadleaf(rng, bark, leaves, trunk, height, spread, clumps, size, lean=0.12, roots=0):
    """A trunk forking into limbs, each carrying its own clump."""
    top = Vector(((rng.random() - 0.5) * lean, (rng.random() - 0.5) * lean, height))
    limb((0, 0, 0), top, trunk, trunk * 0.7, bark)
    for index in range(roots):
        a = 2 * math.pi * index / roots + rng.random()
        limb((0, 0, trunk * 1.6), (math.cos(a) * trunk * 2.1, math.sin(a) * trunk * 2.1, 0), trunk * 0.45, trunk * 0.1, bark, 5)
    turn = rng.random() * 6.3
    for index in range(clumps):
        a = turn + 2 * math.pi * index / clumps + (rng.random() - 0.5) * 0.6
        reach = spread * (0.75 + rng.random() * 0.35)
        rise = height + 0.3 + (rng.random() - 0.2) * 0.7
        tip = Vector((math.cos(a) * reach, math.sin(a) * reach, rise))
        fork = top * (0.86 + rng.random() * 0.14)
        limb(fork, tip, trunk * 0.3, trunk * 0.1, bark, 5)
        r = size * (1.0 + rng.random() * 0.35)
        # Higher clumps catch the light.
        tone = 2 if rise > height + 0.6 else 0 if rise < height + 0.2 else 1
        clump(tip, r, r * 0.68, leaves[tone], rng)
    crown = Vector((top.x, top.y, height + 0.95 + rng.random() * 0.2))
    limb(top, crown, trunk * 0.5, trunk * 0.18, bark, 5)
    clump(crown, size * 1.15, size * 0.85, leaves[2], rng)


def conifer(rng, bark, leaves, height, spread, tiers):
    """Ragged tiers with the trunk showing between them."""
    limb((0, 0, 0), (0, 0, height * 0.96), 0.17, 0.04, bark)
    base = height * 0.3
    step = (height - base) / tiers
    for tier in range(tiers):
        z = base + tier * step
        radius = spread * (1 - tier / (tiers + 0.6)) * (0.9 + rng.random() * 0.2)
        points = 8
        turn = rng.random() * 6.3
        rim = []
        for index in range(points * 2):
            a = turn + math.pi * index / points
            r = radius * (1.0 if index % 2 == 0 else 0.5) * (0.85 + rng.random() * 0.3)
            rim.append(Vector((math.cos(a) * r, math.sin(a) * r, z - (0.12 if index % 2 == 0 else 0.0))))
        count = len(rim)
        vertices = rim + [Vector((0, 0, z + step * 0.95)), Vector((0, 0, z + step * 0.2))]
        faces = [(i, (i + 1) % count, count) for i in range(count)]
        faces += [((i + 1) % count, i, count + 1) for i in range(count)]
        mesh("tier", vertices, faces, leaves[min(2, tier * 3 // tiers)])


def weeping(rng, bark, leaves, height, spread, strands):
    """A low dome of leaves with fronds falling around the trunk."""
    top = Vector(((rng.random() - 0.5) * 0.3, (rng.random() - 0.5) * 0.3, height))
    limb((0, 0, 0), top, 0.24, 0.15, bark)
    for index in range(4):
        a = index * math.pi / 2 + rng.random()
        tip = top + Vector((math.cos(a) * spread * 0.6, math.sin(a) * spread * 0.6, 0.45))
        limb(top, tip, 0.1, 0.05, bark, 5)
        clump(tip, spread * 0.42, spread * 0.24, leaves[1 + index % 2], rng)
    for index in range(strands):
        a = 2 * math.pi * index / strands + (rng.random() - 0.5) * 0.3
        r = spread * (0.8 + rng.random() * 0.35)
        start = Vector((top.x + math.cos(a) * r, top.y + math.sin(a) * r, height + 0.3 + rng.random() * 0.25))
        end = start + Vector((math.cos(a) * 0.14, math.sin(a) * 0.14, -(0.9 + rng.random() * 0.9)))
        side = Vector((-math.sin(a), math.cos(a), 0)) * 0.11
        mesh("frond", [start - side, start + side, end + side * 0.3, end - side * 0.3], [(0, 1, 2, 3), (3, 2, 1, 0)], leaves[index % 3])


def snag(rng, bark, pale, height, branches, lean):
    """A dead tree: a kinked trunk, crooked forked branches and a broken top."""
    knee = Vector(((rng.random() - 0.5) * lean, (rng.random() - 0.5) * lean, height * 0.55))
    top = knee + Vector(((rng.random() - 0.5) * lean, (rng.random() - 0.5) * lean, height * 0.45))
    limb((0, 0, 0), knee, 0.34, 0.24, bark, 7)
    limb(knee, top, 0.24, 0.14, bark, 7)
    for index in range(5):
        a = 2 * math.pi * index / 5 + rng.random()
        limb((0, 0, 0.45), (math.cos(a) * 0.72, math.sin(a) * 0.72, 0), 0.17, 0.04, bark, 5)
    turn = rng.random() * 6.3
    for index in range(branches):
        a = turn + 2.4 * index
        at = knee.lerp(top, index / branches) if index % 3 else knee * (0.7 + rng.random() * 0.25)
        out = Vector((math.cos(a), math.sin(a), 0))
        elbow = at + out * (0.45 + rng.random() * 0.3) + Vector((0, 0, 0.2 + rng.random() * 0.3))
        end = elbow + out * (0.2 + rng.random() * 0.3) + Vector((0, 0, 0.35 + rng.random() * 0.45))
        limb(at, elbow, 0.14, 0.1, bark, 5)
        limb(elbow, end, 0.1, 0.035, pale, 5)
        twig = elbow + Vector((-out.y, out.x, 0)) * (0.32 if index % 2 else -0.32) + Vector((0, 0, 0.28))
        limb(elbow, twig, 0.065, 0.025, pale, 4)
    for dx, rise in ((0.07, 0.5), (-0.08, 0.28)):
        limb(top, top + Vector((dx, -dx, rise)), 0.11, 0.015, pale, 5)


def build(name):
    rng = random.Random(f"kavok tree {name}")
    bark = material("trunk bark", "#7a5438")
    dark = material("old bark", "#5c4636")
    pale = material("birch bark", "#cfcabb")
    scar = material("birch scar bark", "#453f38")
    oak = shades("oak", "#3c6a34", "#558a3e", "#7aa84a")
    if name == "oak":
        broadleaf(rng, bark, oak, 0.2, 1.75, 0.95, 5, 0.6)
    elif name == "oak2":  # tall and narrow
        broadleaf(rng, bark, shades("ash", "#35604a", "#4a7e52", "#6c9a5c"), 0.17, 2.3, 0.62, 4, 0.55, lean=0.3)
    elif name == "oak3":  # wide and open
        broadleaf(rng, bark, shades("elm", "#4c6a2c", "#718a34", "#98a444"), 0.24, 1.55, 1.2, 5, 0.54, lean=0.4)
    elif name == "birch":
        broadleaf(rng, pale, shades("birch", "#5a8a3c", "#84ac48", "#b4c45c"), 0.12, 2.35, 0.6, 5, 0.38, lean=0.25)
        for index in range(5):
            z = 0.3 + index * 0.34
            limb((0, 0, z), (0, 0, z + 0.07), 0.128, 0.126, scar)
    elif name == "ancient":
        broadleaf(rng, dark, shades("ancient", "#2c4a34", "#3e6440", "#5c844c"), 0.4, 1.7, 1.1, 6, 0.7, lean=0.35, roots=6)
    elif name == "ancient2":
        broadleaf(rng, dark, shades("elder", "#33503c", "#4a6a42", "#72884a"), 0.36, 2.1, 0.95, 5, 0.68, lean=0.55, roots=5)
    elif name == "pine":
        conifer(rng, dark, shades("pine", "#2c5238", "#3a6644", "#538258"), 3.4, 1.05, 4)
    elif name == "pine2":  # slender spruce
        conifer(rng, dark, shades("spruce", "#28483e", "#365e50", "#4e7a64"), 4.0, 0.78, 6)
    elif name == "willow":
        weeping(rng, dark, shades("willow", "#55704a", "#75884f", "#98a060"), 1.9, 1.15, 22)
    elif name == "willow2":
        weeping(rng, dark, shades("sallow", "#4a6650", "#668060", "#8c9a70"), 2.3, 0.85, 16)
    elif name == "dead":
        snag(rng, material("snag trunk bark", "#6c5946"), material("snag pale bark", "#968468"), 2.5, 6, 0.6)
    elif name == "dead2":
        snag(rng, material("char trunk bark", "#584a40"), material("char pale bark", "#81715e"), 3.0, 5, 0.95)
    else:
        raise ValueError(name)


NAMES = ("oak", "oak2", "oak3", "birch", "ancient", "ancient2", "pine", "pine2", "willow", "willow2", "dead", "dead2")
