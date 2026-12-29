"""Unwrap a welded rest mesh, retaining original glTF triangle order."""
import bpy,numpy as np,json,struct,sys
from pathlib import Path
root=Path('output/playwright/clairval-continu/uv')
for key in sys.argv[sys.argv.index('--')+1:]:
    who,part=key.split('-')
    raw=(root/'A'/who/(part+'.glb')).read_bytes()
    size=struct.unpack_from('<I',raw,12)[0]
    doc=json.loads(raw[20:20+size])
    def get(i,dtype):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']]
        return np.frombuffer(raw,dtype,v['byteLength']//4,28+size+v['byteOffset'])
    prim=doc['meshes'][0]['primitives'][0]
    p=get(prim['attributes']['POSITION'],'<f4').reshape(-1,3)
    f=get(prim['indices'],'<u4').reshape(-1,3)
    points,inv=np.unique(p,axis=0,return_inverse=True)
    faces=inv.ravel()[f]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mesh=bpy.data.meshes.new(key)
    mesh.from_pydata(points.tolist(),[],faces.tolist())
    mesh.update()
    obj=bpy.data.objects.new(key,mesh)
    bpy.context.collection.objects.link(obj)
    obj.select_set(True);bpy.context.view_layer.objects.active=obj
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.23,island_margin=.0035,area_weight=.65,correct_aspect=False,scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    corners=np.empty(len(mesh.loops),np.int32)
    mesh.loops.foreach_get('vertex_index',corners)
    assert np.array_equal(corners,faces.ravel())
    uv=np.empty((len(corners),2),np.float32)
    mesh.uv_layers.active.data.foreach_get('uv',uv.ravel())
    uv[:,1]=1-uv[:,1]
    print(key,len(f),uv.min(0),uv.max(0),flush=True)
    np.savez(root/(key+'.npz'),uv=uv,points=points,faces=faces,idx=f)
