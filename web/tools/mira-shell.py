"""Blender: rebuild a closed envelope from the original multi-view surface."""
import bpy
import numpy as np
import runpy
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
folder=Path('output/playwright/clairval-continu/mira-3d')
path=next(folder.glob('Mira_mesh-head*.glb'))
bpy.ops.import_scene.gltf(filepath=str(path.resolve()))
obj=next(o for o in bpy.context.scene.objects if o.type=='MESH')
bpy.context.view_layer.objects.active=obj
obj.select_set(True)
mesh=obj.data
mesh.remesh_voxel_size=.006
mesh.use_remesh_preserve_volume=True
bpy.ops.object.voxel_remesh()
for name,typ in [('Relax','SMOOTH'),('Reduce','DECIMATE')]:
    mod=obj.modifiers.new(name,typ)
    if typ=='SMOOTH':
        mod.factor=.8;mod.iterations=6
    else:
        mod.ratio=min(1,72000/(len(obj.data.polygons)*2))
        mod.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=name)
mesh=obj.data;mesh.calc_loop_triangles()
p=np.empty(len(mesh.vertices)*3,np.float32);f=np.empty(len(mesh.loop_triangles)*3,np.int32)
mesh.vertices.foreach_get('co',p)
mesh.loop_triangles.foreach_get('vertices',f)
p=p.reshape(-1,3)[:,[0,2,1]]*[1,1,-1]
print('Shell',p.shape,p.min(0),p.max(0))
np.savez(folder.parent/'mira-b'/'shell.npz',p=p,f=f.reshape(-1,3))
