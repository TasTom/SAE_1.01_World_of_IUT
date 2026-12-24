"""Print bounds, armature orientation clues and actions for an FBX model."""

import sys

import bpy
from mathutils import Vector


def model_args():
    return sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


source = model_args()[0]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=source)

points = []
for obj in bpy.context.scene.objects:
    if obj.type != "MESH":
        continue
    world = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    points.extend(world)
    low = [min(point[index] for point in world) for index in range(3)]
    high = [max(point[index] for point in world) for index in range(3)]
    print("MESH", obj.name, "min", [round(value, 3) for value in low],
          "max", [round(value, 3) for value in high],
          "materials", [slot.material.name if slot.material else None for slot in obj.material_slots])

if points:
    low = [min(point[index] for point in points) for index in range(3)]
    high = [max(point[index] for point in points) for index in range(3)]
    size = [high[index] - low[index] for index in range(3)]
    print("BOUNDS", [round(value, 3) for value in low],
          [round(value, 3) for value in high], "size", [round(value, 3) for value in size])

for obj in bpy.context.scene.objects:
    if obj.type == "ARMATURE":
        print("ARMATURE", obj.name, "bones", len(obj.pose.bones))
        for bone in obj.pose.bones:
            short = bone.name.lower()
            if any(term in short for term in ("nose", "head", "neck", "tail", "face")):
                head = obj.matrix_world @ bone.head
                tail = obj.matrix_world @ bone.tail
                print("BONE", bone.name,
                      "head", [round(value, 3) for value in head],
                      "tail", [round(value, 3) for value in tail])

for action in bpy.data.actions:
    print("ACTION", action.name, tuple(round(value, 3) for value in action.frame_range))

for material in bpy.data.materials:
    color = tuple(round(value, 3) for value in material.diffuse_color)
    nodes = material.node_tree.nodes if material.use_nodes else []
    base = nodes.get("Principled BSDF") if nodes else None
    base_color = (tuple(round(value, 3) for value in base.inputs["Base Color"].default_value)
                  if base else None)
    inputs = [socket.name for socket in base.inputs] if base else []
    base_links = ([f"{link.from_node.type}:{link.from_node.name}" for link in base.inputs["Base Color"].links]
                  if base else [])
    emission_socket = base.inputs.get("Emission Color") if base else None
    emission_links = ([f"{link.from_node.type}:{link.from_node.name}" for link in emission_socket.links]
                      if emission_socket else [])
    images = [node.image.filepath for node in nodes if node.type == "TEX_IMAGE" and node.image]
    print("MATERIAL", material.name, "diffuse", color, "base", base_color,
          "backface", material.use_backface_culling, "base_links", base_links,
          "emission_links", emission_links, "images", images, "inputs", inputs)
