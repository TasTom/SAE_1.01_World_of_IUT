"""Re-import both delivery GLBs in a clean scene, not the authoring session."""
from pathlib import Path
import bpy,json,sys
root=Path('output/playwright/clairval-continu')
clips=json.loads(Path('web/assets/models/rig.json').read_text())['clips']
fine='--fine' in sys.argv
for key in (['Aurel','Elane'] if '--painted' in sys.argv or fine else ['heroM','heroF']):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    path=root/key/('fine' if fine else '')/('Kavok-'+key+'-12.glb')
    # The default importer adds its own Icosphere to display bone handles.
    bpy.ops.import_scene.gltf(filepath=str(path.resolve()),disable_bone_shape=True)
    arm,=[o for o in bpy.context.scene.objects if o.type=='ARMATURE']
    meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
    assert len(arm.data.bones)==15 and len(meshes)==6
    assert all(o.data.uv_layers.active and o.find_armature()==arm for o in meshes)
    actions=[a.name for a in bpy.data.actions]
    print(key,actions,len(meshes),len(arm.data.bones),flush=True)
    assert all(any(c==a.split('_')[0] or a.startswith(c+'.') for a in actions) for c in clips)
    assert all(min(v.co)>-7 and max(v.co)<7 for o in meshes for v in o.data.vertices)
    assert len([i for i in bpy.data.images if i.packed_file])>=(1 if '--painted' in sys.argv or fine else 6)
    print(key,'OK',sum(len(o.data.polygons) for o in meshes),'triangles')
