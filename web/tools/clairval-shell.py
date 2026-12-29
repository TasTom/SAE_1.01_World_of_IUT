"""Blender background: simplify each actual Pixal surface, not a stock body."""
import sys
from pathlib import Path
import bpy
import numpy as np
folder=Path('output/playwright/clairval-continu')
for key in sys.argv[sys.argv.index('--')+1:]:
    who,kind=key.split('-')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    clean=np.load(folder/who/(kind+'-clean.npz'))
    mesh=bpy.data.meshes.new(key)
    mesh.from_pydata((clean['p'][:,[0,2,1]]*[1,-1,1]).tolist(),[],clean['f'].tolist())
    mesh.update()
    obj=bpy.data.objects.new(key,mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    mesh=obj.data
    print(key,'raw',len(mesh.vertices))
    for typ in ['SMOOTH','DECIMATE']:
        mod=obj.modifiers.new(typ,typ)
        if typ=='SMOOTH':
            mod.factor=.78;mod.iterations=10
        else:
            mod.ratio=min(1,(54000 if kind=='head' else 12800)/(len(obj.data.polygons)*2))
            mod.use_collapse_triangulate=True
        bpy.ops.object.modifier_apply(modifier=mod.name)
    mesh=obj.data
    mesh.calc_loop_triangles()
    p=np.empty(len(mesh.vertices)*3,np.float32);f=np.empty(len(mesh.loop_triangles)*3,np.int32)
    mesh.vertices.foreach_get('co',p)
    mesh.loop_triangles.foreach_get('vertices',f)
    p=p.reshape(-1,3)[:,[0,2,1]]*[1,1,-1]
    print(key,'reduced',p.shape,p.min(0),p.max(0))
    np.savez(folder/who/(kind+'.npz'),p=p,f=f.reshape(-1,3))
