"""Import painted cages, keep their per-island UVs, rig and render."""
from pathlib import Path
import bpy,bmesh,json,runpy,sys
from mathutils import Vector,Matrix
import numpy as np
core=runpy.run_path('web/tools/hero-blender.py')
rest=core['rest'];axes=core['axes'];root=core['root']
fine='--fine' in sys.argv
def apply(data,layer):
    pts=[]
    for row in layer['p']:
        b=data['bones'][row[0]];p=Vector(row[1:4])
        if b=='Head':
            p.x*=1.075
            p=Matrix.Rotation(-.329,3,'X')@p+Vector((0,.025,.09))
            row[1:4]=[round(x,5) for x in p]
        pts.append(axes@rest[b]@p)
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(pts,[],[face[:3] for face in layer['f']]);mesh.update()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    mesh.materials.append(mat)
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    # Open panels have no intrinsic volume. Check the orientation relative
    # to the centre of each front/back strip rather than guessing from Z.
    for f in bm.faces:
        if name=='cape':
            if f.normal.y<0:f.normal_flip()
        else:
            first=f.verts[0].index
            uvx=layer['uv'][first][0]
            if not fine and name in ('eyes','hair') and abs(f.normal.y)>.3:
                back=uvx>.6
                if (f.normal.y>0)!=back:f.normal_flip()
    bm.to_mesh(mesh);bm.free()
    uv=mesh.uv_layers.new(name='Peinture')
    for l in mesh.loops:
        u,v=layer['uv'][l.vertex_index];uv.data[l.index].uv=(u,1-v)
    for poly in mesh.polygons:poly.use_smooth=True
    groups=[obj.vertex_groups.new(name=b) for b in data['bones']]
    for i,row in enumerate(layer['p']):
        w=row[8] if len(row)==9 else 0
        groups[row[0]].add([i],1-w,'REPLACE')
        if w:groups[row[4]].add([i],w,'REPLACE')
    obj.parent=arm;mod=obj.modifiers.new('Kavok','ARMATURE');mod.object=arm
    assert len(mesh.vertices)==len(layer['p'])
    # The detailed atlas stays in GLB, game shaders use sampled corner RGB.
    layer.pop('uv')
    for poly,face in zip(mesh.polygons,layer['f']):face[:3]=poly.vertices[:]
    if fine:
        # Weld positions only after UVs and skin groups have been assigned,
        # so the texture boundaries remain split per loop.
        bm=bmesh.new();bm.from_mesh(mesh)
        bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.000016)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.normal_update()
        # Orient each connected sheet as a unit. Do not flip individual
        # triangles along the bridge of the nose or the sides of the cape.
        pending=set(bm.faces)
        while pending:
            pendingFace=pending.pop()
            todo=[pendingFace];piece=[pendingFace]
            while todo:
                face=todo.pop()
                for e in face.edges:
                    for other in e.link_faces:
                        if other in pending:
                            pending.remove(other);todo.append(other);piece.append(other)
            if name in ('eyes','cape'):
                score=sum(f.normal.y*f.calc_area() for f in piece)*(1 if name=='cape' else -1)
            elif name=='body' and min(f.calc_center_median().z for f in piece)>4.15:
                score=sum(f.normal.y*f.calc_area() for f in piece)
            else:
                mid=sum((f.calc_center_median() for f in piece),Vector())/len(piece)
                score=sum((f.calc_center_median()-mid).dot(f.normal)*f.calc_area() for f in piece)
            if score<0:bmesh.ops.reverse_faces(bm,faces=piece)
        bm.normal_update()
        print(key,name,'openEdges',sum(e.is_boundary for e in bm.edges),'multi',sum(len(e.link_faces)>2 for e in bm.edges))
        bm.to_mesh(mesh);bm.free();mesh.update()
        for poly in mesh.polygons:poly.use_smooth=True
        if name in ('body','eyes'):
            # Shared lighting across separate draw calls: compute one normal
            # from both halves of each temple, keeping their UV islands split.
            seamObjects.append(obj)

def smooth_seams(objects):
    common={}
    for ob in objects:
        for v in ob.data.vertices:
            if v.co.z>4.26:common.setdefault(tuple(round(x,5) for x in v.co),[]).append((ob,v.index,v.normal.copy()))
    normals={ob:[v.normal.copy() for v in ob.data.vertices] for ob in objects}
    matches=0
    for vs in common.values():
        if len(vs)<2:continue
        matches+=1
        n=sum((v[2] for v in vs),Vector()).normalized()
        for ob,index,_ in vs:normals[ob][index]=n
    for ob in objects:ob.data.normals_split_custom_set_from_vertices(normals[ob])
    assert matches>=80,matches

for key in [a for a in sys.argv[sys.argv.index('--')+1:] if a!='--fine']:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    folder=root/key/('fine' if fine else '')
    data=json.loads((folder/'painted.json').read_text())
    mat=bpy.data.materials.new('Peinture du voyageur')
    mat.use_nodes=True
    tree=mat.node_tree;bs=tree.nodes.get('Principled BSDF')
    tex=tree.nodes.new('ShaderNodeTexImage');tex.location=(-475,224)
    tex.image=bpy.data.images.load(str((folder/'paint.png').resolve()));tex.image.pack()
    tree.links.new(tex.outputs[0],bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value=.88
    bs.inputs['Specular IOR Level'].default_value=.16
    arm=core['armature']()
    core['animate'].__globals__['arm']=arm
    seamObjects=[]
    for name,layer in data['layers'].items():apply(data,layer)
    if fine:smooth_seams(seamObjects)
    core['animate']()
    path=str((folder/('Kavok-'+key)).resolve())
    bpy.context.scene.render.fps=20
    bpy.ops.wm.save_as_mainfile(filepath=path+'.blend',compress=True)
    bpy.ops.export_scene.gltf(filepath=path+'.glb',export_format='GLB',export_animations=True,
        export_animation_mode='SCENE',export_force_sampling=True,export_frame_range=True,export_texcoords=True)
    (folder/'bind.json').write_text(json.dumps(data,separators=(',',':')))
    core['preview'](folder)
