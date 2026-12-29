"""Inspect the actual skinned portrait assets after Blender import."""
import bpy,sys,numpy as np
from pathlib import Path
from mathutils import Vector
folder=Path('output/playwright/clairval-continu/anatomie/mouth').resolve()
args=sys.argv[sys.argv.index('--')+1:]
for who in ['lys','orren']:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    path=folder/'E'/who/'head.glb'
    if 'live' in args:path=Path('web/assets',who,'head.glb').resolve()
    assert bpy.ops.import_scene.gltf(filepath=str(path))=={'FINISHED'}
    scene=bpy.context.scene
    arm=next(o for o in scene.objects if o.type=='ARMATURE')
    objs={o.name.removesuffix('.001'):o for o in scene.objects if o.type=='MESH' and any(m.type=='ARMATURE' for m in o.modifiers)}
    names=['Lip.Upper','Lip.Lower','OralCavity','Teeth.Upper','Teeth.Lower','Tongue']
    for name in names:
        o=objs[name]
        assert len(o.data.shape_keys.key_blocks)==7
        assert all(abs(sum(g.weight for g in v.groups)-1)<.001 for v in o.data.vertices)
    print('VALID',who,len(objs),'objects',len(arm.data.bones),'bones',[a.name for a in bpy.data.actions][:5])
    for o in objs.values():
        if o.data.shape_keys:o.data.shape_keys.animation_data_clear()
    arm.animation_data_clear()
    for bone in arm.pose.bones:bone.matrix_basis.identity()
    scene.render.engine='CYCLES';scene.cycles.samples=4;scene.cycles.use_denoising=True
    scene.render.resolution_percentage=100;scene.render.resolution_x=560;scene.render.resolution_y=340
    scene.view_settings.view_transform='Standard'
    scene.world=bpy.data.worlds.new('Studio');scene.world.color=(.072,.055,.066)
    focal=Vector((-.031,-.47,-.265) if who=='lys' else (-.023,-.775,-.224))
    bpy.ops.object.camera_add()
    cam=scene.camera=bpy.context.object
    cam.data.type='ORTHO'
    for loc,power,color in [((-3,-4,4),425,(1,.88,.78)),((3,-3,1),210,(.72,.84,1)),((1,2,3),370,(.68,.76,1))]:
        bpy.ops.object.light_add(type='AREA',location=Vector(loc))
        lamp=bpy.context.object
        lamp.rotation_euler=(-lamp.location).to_track_quat('-Z','Y').to_euler()
        lamp.data.energy=power;lamp.data.size=4;lamp.data.color=color
    def render(title,gap,smile,rounding,angle=.18,full=False):
        for o in objs.values():
            if not o.data.shape_keys:continue
            keys=o.data.shape_keys.key_blocks
            for k in keys:k.value=0
            keys['Open'].value=gap
            keys['Smile'].value=smile
            keys['Round'].value=rounding
        cam.data.ortho_scale=2.75 if full else (.54 if who=='lys' else .66)
        center=Vector((0,0,-.11)) if full else focal
        scene.render.resolution_x=630 if full else 560
        scene.render.resolution_y=710 if full else 340
        cam.location=center+Vector((angle,-6,.19))
        cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=str(folder/(who+'-'+title+'.png'))
        bpy.ops.render.render(write_still=True)
    for name,o in objs.items():o.hide_render=name not in ['Teeth.Upper','Teeth.Lower','Tongue']
    render('dental',.85,0,0,1.7)
    for o in objs.values():o.hide_render=False
    if 'dental' in args:continue
    render('rest',0,0,0)
    render('open',1,0,0)
    render('round',.64,0,1)
    if 'quick' in args:continue
    render('smile',.46,.9,0)
    render('angle',.85,.32,0,3.5)
    render('portrait',.72,.41,0,1.05,True)
    for name,o in objs.items():o.hide_render=name not in names
    render('cut',1,.05,0,1.35)
