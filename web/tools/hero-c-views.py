"""Consistent cameras for A and C. Import from the GLB after writing it."""
import bpy,sys,json
from pathlib import Path
from mathutils import Vector
base=Path('output/playwright/clairval-continu')
folder=base/'hero-head-C'
mode=sys.argv[-1]
source={'A':base/'mira-3d'/'Aurel-pbr-pilot-hd_00001_.glb',
        'head':base/'mira-3d'/'Aurel-C-head_00001_.glb','C':folder/'Voyageur-C.glb'}[mode]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(source.resolve()),disable_bone_shape=True)
objects=[o for o in bpy.context.scene.objects if o.type=='MESH']
for o in objects:print(o.name,len(o.data.polygons),o.dimensions[:],flush=True)
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=9;scene.cycles.use_denoising=True
scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new('Atelier');scene.world.color=(.09,.106,.137)
scene.view_settings.view_transform='AgX'
def aim(o,pos,center):
    o.location=center+Vector(pos)
    o.rotation_euler=(center-o.location).to_track_quat('-Z','Y').to_euler()
for pos,power,size in [((-.85,-1.25,1.36),34,.98),((.95,-.83,.52),14,.92),((.47,.81,1.31),33,.63)]:
    bpy.ops.object.light_add(type='AREA')
    o=bpy.context.object;aim(o,pos,Vector((0,0,0 if mode=='head' else .15)))
    o.data.energy=power;o.data.shape='DISK';o.data.size=size
bpy.ops.object.camera_add()
cam=bpy.context.object;cam.data.type='ORTHO';scene.camera=cam
if mode=='C':
    assert len(objects)>=4
    for ob in objects:
        if ob.name!='Corps':ob.parent=next(o for o in objects if o.name=='Corps')
    for im in bpy.data.images:
        if im.has_data and not im.packed_file:im.pack()
    aim(cam,(-.84,-3,.19),Vector((0,0,0)))
    cam.data.ortho_scale=1.13;scene.render.resolution_x=800;scene.render.resolution_y=1100
    bpy.ops.wm.save_as_mainfile(filepath=str((folder/'Voyageur-C.blend').resolve()),compress=True)
for view,pos in [('face',(0,-3,0)),('angle',(1.92,-3,.15)),('profil',(3,0,.08)),('dos',(-1,3,.23)),('pied',(-.58,-3,.14))]:
    if mode=='head' and view in ('pied','dos'):continue
    if mode=='A' and view=='dos':continue
    if mode=='head':
        target=Vector((0,0,0));cam.data.ortho_scale=1.05
    elif view=='pied':
        target=Vector((0,0,.002));cam.data.ortho_scale=1.072
    else:
        target=Vector((0,-.014,.405));cam.data.ortho_scale=.202
    aim(cam,pos,target);scene.render.resolution_x=760;scene.render.resolution_y=1140 if view=='pied' else 760
    scene.render.filepath=str((folder/(mode+'-'+view+'.png')).resolve())
    bpy.ops.render.render(write_still=True)
