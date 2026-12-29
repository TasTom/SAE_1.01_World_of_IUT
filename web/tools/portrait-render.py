"""Same lighting, framing and expression for E and F. Import from the GLBs."""
import bpy,sys
from mathutils import Vector
from pathlib import Path
root=Path('output/playwright/clairval-continu/anatomie').resolve()
out=root/'portrait-F'
args=sys.argv[sys.argv.index('--')+1:]
orbit='orbit' in args
gaze='gaze' in args or orbit
if gaze:out=root/'portrait-G'
if orbit:out=root/'portrait-H'
for who in ['lys','orren']:
    editions=['G','H'] if orbit else ['F','G'] if gaze else ['E','F']
    for edition in (editions[-1:] if 'only' in args else editions):
        path=(root/('portrait-'+edition) if edition!='E' else root/'mouth'/'E')/who/'head.glb'
        bpy.ops.wm.read_factory_settings(use_empty=True)
        assert bpy.ops.import_scene.gltf(filepath=str(path))=={'FINISHED'}
        scene=bpy.context.scene
        objs={o.name:o for o in scene.objects if o.type=='MESH'}
        arm=next(o for o in scene.objects if o.type=='ARMATURE')
        arm.animation_data_clear()
        for b in arm.pose.bones:b.matrix_basis.identity()
        for o in objs.values():
            if not o.data.shape_keys:continue
            o.data.shape_keys.animation_data_clear()
            for k in o.data.shape_keys.key_blocks:k.value=0
        scene.render.engine='CYCLES'
        scene.cycles.samples=5
        scene.cycles.use_denoising=True
        scene.render.resolution_percentage=100
        scene.view_settings.view_transform='Standard'
        scene.world=bpy.data.worlds.new('Fond')
        scene.world.color=(.042,.060,.072)
        bpy.ops.object.camera_add()
        cam=scene.camera=bpy.context.object
        cam.data.type='ORTHO'
        for loc,power,color in [((-3,-4,4),395,(1,.88,.78)),((3,-3,1),196,(.72,.84,1)),((1,2,3),370,(.68,.76,1))]:
            bpy.ops.object.light_add(type='AREA',location=Vector(loc))
            lamp=bpy.context.object
            lamp.rotation_euler=(-lamp.location).to_track_quat('-Z','Y').to_euler()
            lamp.data.energy=power;lamp.data.size=4;lamp.data.color=color
        def shot(key,at,angle,scale,w,h):
            center=Vector(at)
            cam.location=center+Vector((angle,-6,.08))
            cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
            cam.data.ortho_scale=scale
            scene.render.resolution_x=w;scene.render.resolution_y=h
            scene.render.filepath=str(out/f'{who}-{edition}-{key}.png')
            bpy.ops.render.render(write_still=True)
        lys=who=='lys'
        if gaze:
            def pose(blink=0,smile=0,brow=0,concern=0,gap=0):
                for o in objs.values():
                    if not o.data.shape_keys:continue
                    keys=o.data.shape_keys.key_blocks
                    for label,value in [('Blink',blink),('Smile',smile),('Brow',brow),('Concern',concern),('Open',gap)]:
                        keys[label].slider_min=-1
                        keys[label].value=value
            center=(-.04,-.47,.056) if lys else (-.03,-.683,.19)
            def eyes(name,angle=.26):
                shot(name,center,angle,1.016 if lys else .94,860,345)
            eyes('eyes')
            shot('front',(-.025,-.45,.035),.26,2.22,600,680)
            if orbit and 'fast' in args:
                pose(1);eyes('closed')
                pose(.5);eyes('half')
                print('CHECK',who,edition,len(objs))
                continue
            if edition=='F':
                pose(1);eyes('closed')
                continue
            shot('angle',(-.015,-.24,.015),5.25,2.17,600,680)
            pose(.5);eyes('half')
            pose(1);eyes('closed')
            pose(0,1,.1,0,.53);shot('smile',(-.025,-.45,.035),.26,2.22,600,680)
            pose(0,-.32,-1,1,.23);eyes('worry')
            pose(0,-.55,1,0,.67);eyes('anger')
            if orbit and edition=='H':
                pose()
                for o in objs.values():
                    o.hide_render=not o.name.startswith(('Ocular.','Iris.','Pupil.','Light.'))
                shot('globes',(-.028,-.39,.02) if lys else (-.03,-.62,.16),4.,1.05,860,345)
            print('CHECK',who,edition,len(objs))
            continue
        shot('front',(-.025,-.45,.035),.26,2.22,600,680)
        shot('angle',(-.015,-.24,.015),5.25,2.17,600,680)
        shot('nose',(-.035,-.52,-.132) if lys else (-.033,-.77,-.018),1.7,.46 if lys else .6,540,350)
        shot('ear',(.44,-.2,-.088) if lys else (.445,-.134,.105),6,.52 if lys else .56,450,470)
        if edition=='F':
            for o in objs.values():
                if not o.data.shape_keys:continue
                keys=o.data.shape_keys.key_blocks
                keys['Blink'].value=1
                keys['Smile'].value=.65
                keys['Open'].value=.63
            shot('blink',(-.025,-.45,.035),.26,2.22,600,680)
        print('CHECK',who,edition,len(objs))
