"""Convert ComfyUI's single primitive, vertex-coloured GLBs to Kavok triangle streams."""
import json
import struct
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

root = Path('output/playwright/clairval-continu/mira-3d')
dest = Path('web/assets/models')

def decode(path):
    data = path.read_bytes()
    size = struct.unpack_from('<I',data,12)[0]
    doc = json.loads(data[20:20+size])
    def array(i):
        a = doc['accessors'][i]
        view = doc['bufferViews'][a['bufferView']]
        assert 'byteStride' not in view
        offset = 28+size+view.get('byteOffset',0)+a.get('byteOffset',0)
        n = {'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']]
        return np.frombuffer(data,{5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']],
                             n*a['count'],offset).reshape(-1,n)
    primitive = doc['meshes'][0]['primitives'][0]
    attr = primitive['attributes']
    return array(attr['POSITION']), array(attr['COLOR_0'])[:,:3], array(primitive['indices']).reshape(-1,3)

def preview(name,p,c):
    for i, (a,b,d) in enumerate([(0,1,2),(2,1,0),(0,2,1)]):
        idx = np.argsort(p[:,d])
        plane = np.zeros((600,600,3),np.uint8)
        x,y = np.clip(300+p[idx][:,[a,b]]*[560,-560],0,599).astype(int).T
        plane[y,x] = np.clip(c[idx]*255,0,255)
        Image.fromarray(plane).save(root/f'{name}-{i}.png')

def compact(p,c,f,head):
    # Cluster neighbouring vertices, with a finer lattice across the face.
    grid = np.floor(p*(84 if head else 61)).astype(np.int32)
    if head:
        mask = (abs(p[:,0])<.175)&(abs(p[:,1]-.08)<.185)&(p[:,2]>.02)
        grid[mask] = np.floor(p[mask]*300)+512
    else:
        mask = (abs(p[:,0])<.06)&(abs(p[:,1]-.38)<.069)&(p[:,2]>.025)
        grid[mask] = np.floor(p[mask]*265)+512
    key = grid[:,0]*2048**2+grid[:,1]*2048+grid[:,2]
    _,inv,count = np.unique(key,return_inverse=True,return_counts=True)
    inv = inv.ravel()
    def mean(a):
        return np.stack([np.bincount(inv,v)/count for v in a.T],1)
    faces = inv[f]
    a,b,d = faces.T
    faces = faces[(a!=b)&(b!=d)&(d!=a)]
    _,keep = np.unique(np.sort(faces,axis=1),axis=0,return_index=True)
    ids = faces[keep].ravel()
    return mean(p)[ids],mean(c)[ids]

def export(name,p,c):
    # A portable copy of the neutral pose, without the engine animation streams.
    data = p.astype('<f4').tobytes()+(np.clip(c,0,1)**2.2).astype('<f4').tobytes()
    size = len(data)//2
    doc = dict(asset={'version':'2.0'},scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0)],
               meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,COLOR_0=1),material=0)])],
               materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.85))],
               buffers=[dict(byteLength=len(data))],
               bufferViews=[dict(buffer=0,byteOffset=i*size,byteLength=size) for i in range(2)],
               accessors=[dict(bufferView=i,componentType=5126,count=len(p),type='VEC3') for i in range(2)])
    doc['accessors'][0].update(min=p.min(0).tolist(),max=p.max(0).tolist())
    info = json.dumps(doc).encode()
    info += b' '*(-len(info)%4)
    header = struct.pack('<4sIII4s',b'glTF',2,28+len(info)+len(data),len(info),b'JSON')
    (root/f'Mira-{name}.glb').write_bytes(header+info+struct.pack('<I4s',len(data),b'BIN\0')+data)
    sheet = Image.new('RGB',(1800,600),(25,22,32))
    draw = ImageDraw.Draw(sheet)
    colors = np.clip(c.reshape(-1,3,3).mean(1)*255,0,255).astype(int).tolist()
    x,y,z = (p-(p.max(0)+p.min(0))/2).T
    for i,t in enumerate([0,.78,2.83]):
        depth = (z*np.cos(t)-x*np.sin(t)).reshape(-1,3).mean(1)
        points = np.stack([300+600*i+215*(x*np.cos(t)+z*np.sin(t)),300-y*215],1).reshape(-1,6).tolist()
        for j in depth.argsort():
            draw.polygon(points[j],tuple(colors[j]))
    sheet.resize((1200,400),Image.Resampling.LANCZOS).save(root/f'Mira-{name}-volume.png')

def bake(name):
    head = name=='head'
    p,c,f = decode(next(root.glob(f'Mira_mesh-{name}*.glb')))
    print(name,p.shape,f.shape,p.min(0),p.max(0),np.percentile(c,[5,50,95]))
    # This black-background pass generated near-zero radiance sheets around the
    # character. Discard those faces before clustering, not black hair shadows.
    valid = c.max(1)>.00015
    f = f[valid[f].all(1)]
    f = (np.cumsum(valid,dtype=np.int32)-1)[f]
    p,c = p[valid],np.clip(c[valid],0,1)**(1/2.2)
    if '--inspect' in sys.argv:
        preview(name,p,c)
        return
    p = (p-(p.min(0)+p.max(0))/2)/np.ptp(p[:,1])
    p,c = compact(p,c,f,head)
    # Recover the fine painted details lost to the voxel colour decoder.
    # Use front/back orthographic plates only on the corresponding surfaces.
    for side, sign in [('front',1),('back',-1)]:
        ref = Image.open(root/'input'/f'mesh-{name}-{side}.png').convert('RGB')
        left,top,right,bottom = ref.convert('L').point(lambda i:255 if i>30 else 0).getbbox()
        u = np.clip(512+sign*p[:,0]*(right-left)/np.ptp(p[:,0]),0,1023).astype(int)
        v = np.clip(512-p[:,1]*(bottom-top),0,1023).astype(int)
        sample = np.asarray(ref)[v,u]/255.
        weight = np.clip(sign*p[:,2]*14,0,1)*np.clip((sample.max(1)-.055)*16,0,1)
        weight *= .95 if sign==1 else .48
        c += weight[:,None]*(sample-c)
    p *= 2.5 if head else 2.55
    p[:,1] += -.17 if head else 1.275
    export(name,p,c)
    frames = [p]
    clips = {'idle':[0,1,1]}
    if not head:
        x,y,z = p.T
        weight = np.clip((y-.8)/.85,0,1)
        frames.append(p+np.stack([.012*weight,.024*weight,.015*weight],1))
        clips['idle'] = [0,2,.86]
        for phase in (0,1,0,-1):
            step = phase*np.tanh(x*15)*np.maximum(0,1-y)
            frames.append(p+np.stack([0*x,np.maximum(step,0)*.11,step*.34],1))
        clips['run'] = [2,4,6]
    rgba = np.full((len(p),4),8,np.uint8)
    rgba[:,:3] = np.clip(c*255,0,255)
    points = np.array(frames)
    assert np.isfinite(points).all() and np.max(abs(points))<5.4
    (dest/f'mira-{name}.bin').write_bytes(rgba.tobytes()+np.rint(points*6000).astype('<i2').tobytes())
    meta = dict(kind='static',frames=len(frames),clips=clips,vertices=len(p),quantum=1/6000,
                min=points.min((0,1)).tolist(),max=points.max((0,1)).tolist())
    print(meta)
    return meta

if __name__=='__main__':
    if '--inspect' in sys.argv or '--single' in sys.argv:
        kind=sys.argv[1]
        meta=bake(kind)
        if meta:
            (dest/'mira.json').write_text(json.dumps({'mira-'+kind:meta},indent=2)+'\n')
    else:
        models = {'mira-'+k:bake(k) for k in ('body','head')}
        (dest/'mira.json').write_text(json.dumps(models,indent=2)+'\n')
