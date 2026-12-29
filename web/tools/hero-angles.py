"""Repeatable material and animation comparison in Blender."""
from pathlib import Path
import bpy,sys
from mathutils import Vector
root=Path('output/playwright/clairval-continu')
folder=sys.argv[sys.argv.index('--')+1]
for key in ('Aurel','Elane'):
    src=root/key/folder
    bpy.ops.wm.open_mainfile(filepath=str((src/('Kavok-'+key+'.blend')).resolve()))
    scene=bpy.context.scene
    scene.render.engine='CYCLES';scene.cycles.samples=5;scene.cycles.use_denoising=True
    scene.render.resolution_x=512;scene.render.resolution_y=720;scene.render.resolution_percentage=100
    scene.world=bpy.data.worlds.new('Ardoise');scene.world.color=(.048,.064,.088)
    scene.view_settings.view_transform='AgX'
    def aim(o,pos):
        o.location=pos;o.rotation_euler=(Vector((0,0,2.65))-o.location).to_track_quat('-Z','Y').to_euler()
    for pos,power,size in [((-4,-6,8),830,5),((4,-3,5),435,4),((1,4,7),1040,3)]:
        bpy.ops.object.light_add(type='AREA')
        obj=bpy.context.object;aim(obj,pos);obj.data.energy=power;obj.data.shape='DISK';obj.data.size=size
    bpy.ops.object.camera_add()
    cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=5.95;scene.camera=cam
    for label,pos,f in [('front',(-2,-10,4),1),('side',(10,-1,3.2),1),('back',(-3,10,4),1),
                        ('run',(7,-6,4),14),('cast',(-6,-8,4),65)]:
        scene.frame_set(f);aim(cam,pos)
        scene.render.filepath=str((src/(label+'.png')).resolve());bpy.ops.render.render(write_still=True)
