"""Inspect original embedded GLB colours at rest, without lighting or ASCII."""
import bpy, math, sys
from mathutils import Vector
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
version=args[0] if args else None
base=Path('output/playwright/clairval-continu/uv').resolve()
out=base/version/'renders' if version else base.parent/'controle-uv'
out.mkdir(exist_ok=True)
for who in ([args[1]] if args else ['lys','orren']):
    for part in ['head','body']:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        path=base/version/who/(part+'.glb') if version else Path('web/assets',who,part+'.glb').resolve()
        bpy.ops.import_scene.gltf(filepath=str(path))
        scene=bpy.context.scene
        scene.render.engine='CYCLES'
        scene.cycles.samples=2
        scene.cycles.use_denoising=False
        scene.render.resolution_percentage=100
        scene.render.resolution_x=350
        scene.render.resolution_y=390 if part=='head' else 540
        scene.view_settings.view_transform='Standard'
        scene.world=bpy.data.worlds.new('neutral')
        scene.world.color=(.013,.016,.022)
        obj=next(o for o in scene.objects if o.type=='MESH')
        obj.modifiers.clear()
        if obj.data.shape_keys:
            obj.data.shape_keys.animation_data_clear()
            for block in obj.data.shape_keys.key_blocks:block.value=0
        for mat in obj.data.materials:
            tree=mat.node_tree
            tex=next(n for n in tree.nodes if n.type=='TEX_IMAGE')
            emission=tree.nodes.new('ShaderNodeEmission')
            output=next(n for n in tree.nodes if n.type=='OUTPUT_MATERIAL')
            tree.links.new(tex.outputs[0],emission.inputs[0])
            tree.links.new(emission.outputs[0],output.inputs[0])
        bpy.ops.object.camera_add()
        cam=scene.camera=bpy.context.object
        cam.data.type='ORTHO'
        cam.data.ortho_scale=2.71 if part=='head' else 3.04
        target=Vector((0,0,-.09 if part=='head' else 1.4))
        for deg in (range(0,360,10) if 'spin' in args else [0,65,90,180,-90]):
            t=math.radians(deg)
            cam.location=target+Vector((6*math.sin(t),-6*math.cos(t),0))
            cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
            scene.render.filepath=str(out/f'{who}-{part}-{deg}.png')
            bpy.ops.render.render(write_still=True)
