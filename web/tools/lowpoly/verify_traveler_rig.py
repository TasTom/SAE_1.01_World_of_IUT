"""Check the actual Blender rig and attached outfit through 32 walking poses."""
import importlib.util
import math
from pathlib import Path
import sys

import bpy

source = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
module_path = Path(__file__).with_name('render_glb_actor.py')
spec = importlib.util.spec_from_file_location('traveler_render', module_path)
renderer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(renderer)
renderer.clear_scene()
bpy.ops.import_scene.fbx(filepath=str(source))
character = bpy.data.objects['Human Armature']
pivot = bpy.data.objects.new('Direction pivot', None)
bpy.context.collection.objects.link(pivot)
character.parent = pivot
renderer.add_quaternius_traveler_outfit(character, pivot)
objects = [bpy.data.objects[name] for name in ('Traveler hood', 'Traveler cape', 'Traveler clasp')]
for obj in objects:
    assert obj.parent == pivot, f'{obj.name}: direction pivot missing'
    assert any(m.type == 'ARMATURE' and m.object == character for m in obj.modifiers), obj.name

walk = renderer.find_action('walk')
renderer.set_action(walk)
scene = bpy.context.scene
max_difference = 0.0
for frame in (1, 4, 7, 10, 13, 16, 19, 22):
    scene.frame_set(frame)
    reference = None
    for angle in (0, 90, 180, 270):
        pivot.rotation_euler.z = math.radians(angle)
        bpy.context.view_layer.update()
        graph = bpy.context.evaluated_depsgraph_get()
        inv_pivot = pivot.matrix_world.inverted()
        positions = []
        for obj in objects:
            evaluated = obj.evaluated_get(graph)
            mesh = evaluated.to_mesh()
            positions.extend(inv_pivot @ evaluated.matrix_world @ vertex.co for vertex in mesh.vertices)
            evaluated.to_mesh_clear()
        if reference is None:
            reference = positions
        else:
            assert len(reference) == len(positions)
            difference = max((a - b).length for a, b in zip(reference, positions))
            max_difference = max(max_difference, difference)
            assert difference < 0.0001, f'outfit shifts at frame {frame}, angle {angle}: {difference}'
print(f'RIG_OK: 8 walking frames x 4 directions; max pivot-space error {max_difference:.8f}')
