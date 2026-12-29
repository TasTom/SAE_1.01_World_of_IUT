import bpy,sys
import numpy as np
from pathlib import Path
from mathutils import Vector
base=Path('output/playwright/clairval-continu/anatomie').resolve()
args=sys.argv[sys.argv.index('--')+1:]
def render(who,kind):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    src=base/'D'/who/(kind+'.glb')
    if 'live' in args:src=Path('web/assets',who,kind+'.glb').resolve()
    assert bpy.ops.import_scene.gltf(filepath=str(src))=={'FINISHED'}
    scene=bpy.context.scene
    arm=next(o for o in scene.objects if o.type=='ARMATURE')
    objects={o.name.removesuffix('.001'):o for o in scene.objects if o.type=='MESH' and any(m.type=='ARMATURE' for m in o.modifiers)}
    print('OBJECTS',who,kind,list(objects),flush=True)
    for name,obj in objects.items():
        assert any(m.type=='ARMATURE' and m.object==arm for m in obj.modifiers)
        assert all(abs(sum(g.weight for g in v.groups)-1)<.001 for v in obj.data.vertices)
    if kind=='head':
        assert objects['Lids'].data.shape_keys.key_blocks.get('Blink')
    def frame(t):
        scene.frame_set(t)
        dg=bpy.context.evaluated_depsgraph_get()
        result={}
        for name,o in objects.items():
            m=o.evaluated_get(dg).data
            p=np.empty(3*len(m.vertices),np.float32);m.vertices.foreach_get('co',p)
            assert np.isfinite(p).all()
            result[name]=p
        return result
    a=frame(1);b=frame(17)
    print('MOTION',[(n,round(float(abs(a[n]-b[n]).max()),4)) for n in a])
    assert all(abs(a[k]-b[k]).max()>.00001 for k in ('Face','Hair','Ocular.L','Ocular.R'))
    if 'check' in args:return
    scene.render.engine='CYCLES';scene.cycles.samples=3;scene.cycles.use_denoising=True
    scene.render.resolution_percentage=100;scene.render.resolution_x=640;scene.render.resolution_y=760
    scene.view_settings.view_transform='Standard'
    scene.world=bpy.data.worlds.new('Studio')
    scene.world.color=(.046,.041,.065)
    target=Vector((0,0,1.4 if kind=='body' else -.13))
    bpy.ops.object.camera_add()
    cam=scene.camera=bpy.context.object
    cam.data.type='ORTHO'
    cam.data.ortho_scale=3.15 if kind=='body' else 2.84
    for loc,power,color in [((-3,-4,4),485,(1,.88,.78)),((3,-3,1),280,(.72,.84,1)),((1,2,3),510,(.68,.76,1))]:
        bpy.ops.object.light_add(type='AREA',location=target+Vector(loc))
        lamp=bpy.context.object
        lamp.rotation_euler=(target-lamp.location).to_track_quat('-Z','Y').to_euler()
        lamp.data.energy=power;lamp.data.size=4;lamp.data.color=color
    def shot(key,offset):
        cam.location=target+Vector(offset)
        cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=str(base/(who+'-'+kind+'-'+key+'.png'))
        bpy.ops.render.render(write_still=True)
    scene.frame_set(1)
    if 'clay' in args:
        material=bpy.data.materials.new('Argile')
        material.use_nodes=True
        bsdf=material.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value=(.26,.21,.185,1)
        bsdf.inputs['Roughness'].default_value=.78
        scene.view_settings.exposure=-.42
        for o in objects.values():
            o.data.materials.clear()
            o.data.materials.append(material)
        shot('clay',(2.85,-6,.22))
        return
    if 'work' in args:
        if kind=='body':
            action=next(a for a in bpy.data.actions if a.name=='work')
            arm.animation_data.action=action
            if action.slots:arm.animation_data.action_slot=action.slots[0]
            scene.frame_set(int(action.frame_range[1]*.5))
            shot('work',(1.7,-6,.33))
        return
    shot('front',(.73,-6,.25))
    if 'quick' in args:return
    shot('profile',(5,-4,.19))
    if kind=='head':
        for obj in objects.values():
            if obj.data.shape_keys:
                obj.data.shape_keys.animation_data_clear()
                obj.data.shape_keys.key_blocks['Blink'].value=1
        shot('blink',(.73,-6,.25))
        for obj in objects.values():
            if obj.data.shape_keys:obj.data.shape_keys.key_blocks['Blink'].value=0
    # A separate view with the editable layers translated away from the head.
    for obj in objects.values():
        obj.data=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.copy()
        obj.modifiers.clear()
    cam.data.ortho_scale=9.7
    scene.render.resolution_x=1660;scene.render.resolution_y=940
    offsets={'Anatomy':(-3,0,0),'Hair':(2.85,0,.1),'Beard':(2.85,0,.1),
        'Goggles':(2.85,0,.62),'Flowers':(2.85,0,.62),'Garment':(0,0,-.96),
        'Lids':(0,-.35,.28),'Ocular.L':(.42,-.85,.28),'Ocular.R':(-.42,-.85,.28)}
    for name,obj in objects.items():obj.location+=Vector(offsets.get(name,(2.85,0,.1) if name.startswith('Locks.') else (0,0,0)))
    shot('layers',(1.55,-6,.59))
for who in ('lys','orren'):
    for kind in ('head','body'):render(who,kind)
