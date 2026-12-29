"""Blender 5.2 headless import, action and deformation checks for the actual GLBs."""
import bpy
import numpy as np
from pathlib import Path

import sys
who=next((s for s in sys.argv if s in ('orren','lys')),'mira')
for kind in (['body'] if '--body' in sys.argv else ['body','head']):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    path=Path('web/assets')/who/(kind+'.glb')
    assert bpy.ops.import_scene.gltf(filepath=str(path.resolve()))=={'FINISHED'}
    rig=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
    mesh=next(o for o in bpy.context.scene.objects if o.type=='MESH')
    assert mesh.data.uv_layers and mesh.data.materials and bpy.data.images
    assert any(m.type=='ARMATURE' and m.object==rig for m in mesh.modifiers)
    assert len(bpy.data.actions)>=2
    assert all(abs(sum(g.weight for g in v.groups)-1)<.001 for v in mesh.data.vertices)
    if kind=='head':
        assert len(mesh.data.shape_keys.key_blocks)==7
    def sample(frame):
        bpy.context.scene.frame_set(frame)
        data=mesh.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
        pts=np.empty(len(data.vertices)*3,np.float32)
        data.vertices.foreach_get('co',pts)
        return pts.reshape(-1,3)
    a=sample(1);b=sample(17)
    delta=np.linalg.norm(b-a,axis=1)
    assert np.isfinite(delta).all() and delta.max()>.001
    print('VERIFIED',kind,len(rig.data.bones),[act.name for act in bpy.data.actions],len(mesh.data.polygons),
          'moving vertices',int((delta>.0001).sum()),'max displacement',float(delta.max()))
    if '--preview' in __import__('sys').argv:
        from mathutils import Vector
        scene=bpy.context.scene
        scene.render.engine='CYCLES'
        scene.cycles.samples=4
        scene.cycles.use_denoising=True
        scene.render.resolution_percentage=100
        scene.render.resolution_x=520 if kind=='body' else 760
        scene.render.resolution_y=800
        scene.view_settings.view_transform='Standard'
        scene.world=bpy.data.worlds.new('Studio')
        scene.world.color=(.045,.037,.068)
        target=Vector((0,0,(1.28 if who=='mira' else 1.40) if kind=='body' else -.13))
        bpy.ops.object.camera_add(location=target+Vector((1.45,-6,.26)))
        scene.camera=bpy.context.object
        scene.camera.rotation_euler=(target-scene.camera.location).to_track_quat('-Z','Y').to_euler()
        scene.camera.data.type='ORTHO'
        scene.camera.data.ortho_scale=(2.86 if who=='mira' else 3.12) if kind=='body' else 2.65
        for loc,power,color in [((-3,-4,4),475,(1,.88,.78)),((3,-3,1),255,(.72,.84,1)),((1,2,3),500,(.68,.76,1))]:
            bpy.ops.object.light_add(type='AREA',location=target+Vector(loc))
            lamp=bpy.context.object
            lamp.rotation_euler=(target-lamp.location).to_track_quat('-Z','Y').to_euler()
            lamp.data.energy=power;lamp.data.size=4;lamp.data.color=color
        scene.frame_set(1)
        scene.render.filepath=str(Path('output/playwright/clairval-continu','mira-b' if who=='mira' else who,kind+'-blender.png').resolve())
        bpy.ops.render.render(write_still=True)
