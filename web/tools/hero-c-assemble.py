"""Preserve the approved body buffers and maps. Replace only its old head."""
from pathlib import Path
import json,io,struct,copy,sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt
from scipy.spatial import cKDTree
import cv2
root=Path('output/playwright/clairval-continu')
out=root/'hero-head-C'
def load(name):
    b=(root/'mira-3d'/name).read_bytes()
    size=struct.unpack_from('<I',b,12)[0]
    d=json.loads(b[20:20+size])
    def get(i):
        v=d['bufferViews'][i];o=28+size+v.get('byteOffset',0)
        return b[o:o+v['byteLength']]
    def acc(i):
        a=d['accessors'][i];assert not a.get('byteOffset')
        return np.frombuffer(get(a['bufferView']),{5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']]).reshape(a['count'],-1).copy()
    m=d['meshes'][0]['primitives'][0]
    return {k:acc(i) for k,i in m['attributes'].items()},acc(m['indices']).reshape(-1,3),[get(i['bufferView']) for i in d['images']],d['materials'][0]

def newdoc():
    return dict(asset={'version':'2.0','generator':'Kavok - Voyageur C'},scene=0,scenes=[{'nodes':[]}],
                nodes=[],meshes=[],accessors=[],bufferViews=[],textures=[],images=[],materials=[],buffers=[])
doc=newdoc();buf=bytearray()
def view(b):
    buf.extend(bytes(-len(buf)%4))
    doc['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=len(b)))
    buf.extend(b)
    return len(doc['bufferViews'])-1
def accessor(x,indices=False):
    v=np.ascontiguousarray(x,'<u4' if indices else '<f4')
    spec=dict(bufferView=view(v.tobytes()),componentType=5125 if indices else 5126,
        type='SCALAR' if indices else 'VEC'+str(v.shape[1]),count=v.size if indices else len(v))
    if not indices and v.shape[1]==3:spec.update(min=v.min(0).tolist(),max=v.max(0).tolist())
    doc['accessors'].append(spec)
    return len(doc['accessors'])-1
def png(x):
    f=io.BytesIO();Image.fromarray(np.clip(x,0,255).astype('uint8')).save(f,format='PNG')
    return f.getvalue()
def texture(b,name):
    idx=len(doc['images'])
    doc['images'].append(dict(name=name,bufferView=view(b),mimeType='image/png'))
    doc['textures'].append({'source':idx})
    return idx
def mat(name,maps,mat):
    m=copy.deepcopy(mat)
    m['name']=name
    p=m['pbrMetallicRoughness']
    for b,key,dest,slot in zip(maps,['Albedo','ORM','Normales'],[p,p,m],['baseColorTexture','metallicRoughnessTexture','normalTexture']):
        dest[slot]['index']=texture(b,name+' '+key)
    doc['materials'].append(m)
    return len(doc['materials'])-1
def obj(name,attrs,faces,material):
    prim=dict(attributes={k:accessor(v) for k,v in attrs.items()},indices=accessor(faces,True),material=material,mode=4)
    idx=len(doc['meshes'])
    doc['meshes'].append(dict(name=name,primitives=[prim]))
    doc['nodes'].append(dict(name=name,mesh=idx));doc['scenes'][0]['nodes'].append(idx)
    print(name,len(faces),'triangles')
def save():
    buf.extend(bytes(-len(buf)%4))
    doc['buffers']=[dict(byteLength=len(buf))]
    info=json.dumps(doc,separators=(',',':')).encode('utf8');info+=b' '*(-len(info)%4)
    (out/'Voyageur-C.glb').write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(info)+28+len(buf),len(info),b'JSON')+info+struct.pack('<I4s',len(buf),b'BIN\0')+buf)

def clip_neck(attrs,faces):
    p=attrs['POSITION']
    # Clearance under the sloping collar. Cut intersecting triangles rather
    # than deleting whole rows. Every new UV is interpolated on its own edge.
    x,y,z=p.T
    rim=np.clip((np.hypot(x,.9*(z-.009))-.032)/.009,0,1)
    notch=np.exp(-(x/.006)**2)*np.clip((z-.033)/.012,0,1)
    cutoff=np.maximum(.318,.354-.42*z+.016*rim-.019*notch)
    d=y-cutoff
    valid=d[faces]<=0
    result=faces[valid.all(1)].tolist()
    new={k:[] for k in attrs}
    cache={}
    def edge(a,b):
        pair=tuple(sorted((a,b)))
        if pair in cache:return cache[pair]
        t=d[a]/(d[a]-d[b])
        for k,v in attrs.items():
            q=v[a]*(1-t)+v[b]*t
            if k in ['NORMAL','TANGENT']:
                q[:3]/=max(1.e-8,np.linalg.norm(q[:3]))
                if k=='TANGENT':q[3]=1 if q[3]>0 else -1
            new[k].append(q)
        cache[pair]=len(p)+len(new['POSITION'])-1
        return cache[pair]
    for face in faces[valid.any(1)&~valid.all(1)]:
        ring=[]
        for i,j in zip(face,np.roll(face,-1)):
            if d[i]<=0:ring.append(i)
            if (d[i]<=0)!=(d[j]<=0):ring.append(edge(i,j))
        for k in range(2,len(ring)):result.append([ring[0],ring[k-1],ring[k]])
    for k,v in attrs.items():attrs[k]=np.vstack((v,new[k]))
    return np.asarray(result)
if __name__=='__main__':
    body,bf,bmaps,bmat=load('Aurel-pbr-pilot-hd_00001_.glb')
    head,hf,hmaps,hmat=load('Aurel-C-head_00001_.glb')
    p=head['POSITION']
    print('head bounds',p.min(0),p.max(0))
    if '--measure' in sys.argv:
        for y in np.arange(.46,-.501,-.04):
            q=p[abs(p[:,1]-y)<.01]
            if len(q):print(round(y,3),np.round([q[:,0].min(),q[:,0].max(),q[:,2].min(),q[:,2].max()],3))
        sys.exit()
    bf=clip_neck(body,bf)
    obj('Corps',body,bf,mat('Habit PBR original',bmaps,bmat))
    from hero_c_face import refine,eyes,radius
    from hero_c_eyes import globe,iris_map
    hf,images=refine(head,hf,hmaps)
    hmaps=list(map(png,images))
    scale=.175
    offset=np.array([-.0036,.405,.022])
    p=head['POSITION']
    p[:]=p*scale+offset
    base=np.clip((.355-p[:,1])/.03,0,1)
    p[:,1]-=.016*base**2
    p[:,2]+=.0035*base
    for key in ['NORMAL','TANGENT']:
        v=head[key]
        v[:,:3]/=np.maximum(1e-8,np.linalg.norm(v[:,:3],axis=1,keepdims=True))
    hmat['normalTexture']['scale']=.58
    obj('Tete',head,hf,mat('Visage PBR',hmaps,hmat))
    doc['materials'].append({'name':'Iris noisette','pbrMetallicRoughness':{
        'metallicFactor':0,'roughnessFactor':.29,'baseColorTexture':{'index':texture(png(iris_map()),'Iris')}}})
    for (x,y,z),name in zip(eyes,['Oeil droit','Oeil gauche']):
        eye,ef=globe(np.array([x/1024-.5,.5-y/1024,z])*scale+offset,radius*scale)
        obj(name,eye,ef,len(doc['materials'])-1)
    save()
