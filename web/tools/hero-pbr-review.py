"""Render the untouched ComfyUI GLB, with and without material, in isolation."""
import bpy,sys,struct,json
from pathlib import Path
from mathutils import Vector
root=Path('output/playwright/clairval-continu')
out=root/'pbr-pilot'
key=sys.argv[-1]
suffix='-hd' if '--hd' in sys.argv else '-clean' if '--clean' in sys.argv else ''
path=sorted((root/'mira-3d').glob(key+'-pbr-pilot'+suffix+'_*.glb'))[-1]
key+=suffix
raw=path.read_bytes()
doc=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
print(path,doc.get('materials'),len(doc.get('images',[])),flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(path.resolve()),disable_bone_shape=True)
scene=bpy.context.scene
objs=[ob for ob in scene.objects if ob.type=='MESH']
points=[ob.matrix_world@Vector(pt) for ob in objs for pt in ob.bound_box]
low=Vector([min(v[j] for v in points) for j in range(3)])
high=Vector([max(v[j] for v in points) for j in range(3)])
center=(high+low)*.5;h=max(high-low)
report={'filename':path.name,'triangles':sum(len(o.data.polygons) for o in objs),
  'images':[[img.name,*img.size] for img in bpy.data.images if img.packed_file],
  'skins':len(doc.get('skins',[])),'materials':doc.get('materials',[])}
print(report,flush=True)
(out/(key+'-report.json')).write_text(json.dumps(report,indent=2))
scene.render.engine='CYCLES';scene.cycles.samples=5;scene.cycles.use_denoising=True
scene.render.resolution_x=496;scene.render.resolution_y=760;scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new('Ardoise');scene.world.color=(.075,.088,.108)
scene.view_settings.view_transform='AgX'
def aim(o,pos):
    o.location=center+Vector(pos)*h
    o.rotation_euler=(center-o.location).to_track_quat('-Z','Y').to_euler()
for pos,power,size in [((-.8,-1.3,1.5),30,.9),((.9,-.69,.6),14,.8),((.45,.72,1.41),32,.59)]:
    bpy.ops.object.light_add(type='AREA')
    obj=bpy.context.object;aim(obj,pos);obj.data.energy=power*h*h;obj.data.shape='DISK';obj.data.size=size*h
bpy.ops.object.camera_add()
cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=h*1.09;scene.camera=cam
for label,pos in [('face',(0,-3,.13)),('trois-quarts',(2,-3,.21)),('profil',(3,0,.13)),('dos',(0,3,.13)),('relief',(-1.35,-3,.26))]:
    if label=='relief':
        clay=bpy.data.materials.new('Clay');clay.diffuse_color=(.49,.52,.56,1)
        for obj in objs:
            obj.data.materials.clear();obj.data.materials.append(clay)
    aim(cam,pos);scene.render.filepath=str((out/(key+'-'+label+'.png')).resolve())
    bpy.ops.render.render(write_still=True)
