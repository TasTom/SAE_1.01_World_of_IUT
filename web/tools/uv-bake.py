"""Bake on Blender UV islands. Keep the original triangle order and animation tracks."""
import io,struct,json,sys,runpy
from pathlib import Path
import numpy as np
import cv2
from PIL import Image
from scipy.ndimage import distance_transform_edt
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix

root=Path('output/playwright/clairval-continu/uv')
src=root.parent/'mira-3d'
size=2048
def smooth(a,b,x):
    v=np.clip((x-a)/(b-a),0,1)
    return v*v*(3-2*v)

def unpack(path):
    data=path.read_bytes()
    n=struct.unpack_from('<I',data,12)[0]
    j=json.loads(data[20:20+n])
    buffers=[data[28+n+v['byteOffset']:28+n+v['byteOffset']+v['byteLength']] for v in j['bufferViews']]
    def arr(i):
        a=j['accessors'][i]
        return np.frombuffer(buffers[a['bufferView']],{5126:'<f4',5125:'<u4',5121:'u1'}[a['componentType']]).reshape(a['count'],-1)
    return j,buffers,arr

def pack(path,j,buffers):
    data=bytearray()
    for v,chunk in zip(j['bufferViews'],buffers):
        data.extend(bytes(-len(data)%4))
        v.update(byteOffset=len(data),byteLength=len(chunk))
        data.extend(chunk)
    j['buffers'][0]['byteLength']=len(data)
    data.extend(bytes(-len(data)%4))
    info=json.dumps(j,separators=(',',':')).encode()
    info+=b' '*(-len(info)%4)
    path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(info)+len(data),len(info),b'JSON')+info+
                     struct.pack('<I4s',len(data),b'BIN\0')+data)

def raster(tri,bounds):
    # Bucket triangles by bounding-box size. Generate barycentrics only for
    # actual covered pixels. The same routine is used for visibility and UVs.
    lo=np.maximum(0,np.ceil(tri.min(1)-.5).astype(int))
    hi=np.minimum(bounds-1,np.floor(tri.max(1)-.5).astype(int))
    wh=np.maximum(hi-lo+1,0)
    area=wh.prod(1)
    for level in range(23):
        ids=np.flatnonzero((area>=2**level)&(area<2**(level+1)))
        batch=max(1,250000//2**(level+1))
        for start in range(0,len(ids),batch):
            ii=ids[start:start+batch]
            t=np.arange(area[ii].max())[None,:]
            x=lo[ii,0,None]+t%wh[ii,0,None]
            y=lo[ii,1,None]+t//wh[ii,0,None]
            a,b,c=tri[ii].transpose(1,0,2)
            u,v=b-a,c-a
            den=(u[:,0]*v[:,1]-u[:,1]*v[:,0])[:,None]
            den=np.where(abs(den)<1e-9,np.nan,den)
            dx=x+.5-a[:,0,None];dy=y+.5-a[:,1,None]
            w1=(dx*v[:,1,None]-dy*v[:,0,None])/den
            w2=(dy*u[:,0,None]-dx*u[:,1,None])/den
            i,k=np.where((t<area[ii,None])&(w1>=-1e-6)&(w2>=-1e-6)&(w1+w2<=1.000001))
            if len(i):
                b1,b2=w1[i,k],w2[i,k]
                yield ii[i],x[i,k],y[i,k],np.stack([1-b1-b2,b1,b2],1).astype('f')

def normals(p,f):
    a,b,c=p[f].transpose(1,0,2)
    n=np.zeros_like(p)
    for k in f.T:np.add.at(n,k,np.cross(b-a,c-a))
    return n/np.maximum(1e-9,np.linalg.norm(n,axis=1,keepdims=True))

def bake(key):
    who,kind=key.split('-')
    body=kind=='body'
    base=root/'A'/who
    dest=root/'C'/who
    dest.mkdir(parents=True,exist_ok=True)
    j,buffers,arr=unpack(base/(kind+'.glb'))
    prim=j['meshes'][0]['primitives'][0]
    attrs=prim['attributes']
    maps=np.load(root/(key+'.npz'))
    p,f=maps['points'],maps['faces']
    uv=(maps['uv']*(size-16)+8)/size
    old=maps['idx'].ravel()
    assert np.array_equal(p[f.ravel()],arr(attrs['POSITION'])[old])
    # Hammer has its own paint and must never receive skin projections.
    skip=72 if key=='orren-body' else 0
    bodyIds=np.unique(f[skip:])
    q=p.copy()
    if body:
        q/=2.84 if who=='orren' else 2.69
        h=q[:,1]*1.0222
        h=np.where(h>.815,.815+(h-.815)/1.12,h)
        q[:,[0,2]]/=(1.025+.095*smooth(.77,.87,h))[:,None]
        q[:,1]=h-.5
    else:
        q[:,1]+=.13;q/=2.26
    # Continuous 3D prior from the native Pixal colour decoder.
    decode=runpy.run_path('web/tools/mira-bake.py')['decode']
    raw,col,_=decode(sorted(src.glob(key+'-native*.glb'))[-1])
    raw=(raw-(raw.min(0)+raw.max(0))/2)/np.ptp(raw[:,1])
    valid=(col.max(1)>.008)&np.isfinite(col).all(1)
    distance,neighbors=cKDTree(raw[valid]).query(q,k=8,workers=4)
    native=(np.clip(col[valid][neighbors],0,1).mean(1)**(1/2.2)*255).astype('f')
    n=normals(p,f)
    graph=coo_matrix((np.ones(f.size),(f.ravel(),f[:,[1,2,0]].ravel())),shape=(len(q),len(q))).tocsr()
    graph=graph+graph.T
    degree=np.maximum(1,np.asarray(graph.sum(1)))
    sn=n.copy()
    for _ in range(5):sn=.35*sn+.65*(graph@sn)/degree
    sn/=np.maximum(.001,np.linalg.norm(sn,axis=1,keepdims=True))
    cams=[]
    for i,(name,horiz,depth) in enumerate([('front',q[:,0],q[:,2]),('back',-q[:,0],-q[:,2]),('left',-q[:,2],q[:,0]),('left',-q[:,2],-q[:,0])]):
        im=np.array(Image.open(src/'input'/f'{key}-{name}.png').convert('RGB'))
        yy,xx=np.where(im.max(2)>42)
        u=(xx.min()+xx.max())*.5+horiz*np.ptp(xx)/np.ptp(horiz[bodyIds])
        v=(yy.min()+yy.max())*.5-q[:,1]*np.ptp(yy)
        coords=np.stack([u,v],1).astype('f')
        # Ignore hidden surfaces (braid over shoulder, arm over apron).
        surface=np.full((1024,1024),-3.,'f')
        for face,x,y,bary in raster(coords[f[skip:]],1024):
            np.maximum.at(surface,(y,x),(depth[f[face+skip]]*bary).sum(1))
        surface=cv2.dilate(surface,np.ones((3,3),np.uint8))
        mask=(im.max(2)>(32 if body else 15)).astype('uint8')
        originalMask=mask.copy()
        mask=cv2.morphologyEx(mask,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
        edge=cv2.distanceTransform(mask,cv2.DIST_L2,5)
        im=im[tuple(distance_transform_edt(originalMask==0,return_distances=False,return_indices=True))]
        facing=[sn[:,2],-sn[:,2],sn[:,0],-sn[:,0]][i]
        # Favour frontal and rear paint. Side plates have partly different
        # poses, so use their low frequencies only on exposed flanks.
        dirWeight=smooth(-.12,.76,facing)
        if i>=2:
            im=cv2.GaussianBlur(im,(0,0),1.25)
            dirWeight*=.52 if body else .65
            if body:dirWeight*=1-smooth(.10,.17,abs(q[:,0]))
        else:
            side=smooth(.50,.95,abs(sn[:,0]))
            dirWeight*=1-.82*side
        cams.append((im,coords,depth,surface,edge,dirWeight.astype('f')))
    # Simultaneously bake all source views into one chart layout.
    def paint(tris,bary,nativeOnly=False):
        ids=f[tris]
        def interp(values):return (values[ids]*bary).sum(1)
        prior=np.einsum('ijk,ij->ik',native[ids],bary)
        if nativeOnly:
            if skip:
                hammer=tris<skip
                prior[hammer]=hammerPaint[tris[hammer]]
            return prior.clip(0,255).astype('uint8')
        accum=np.zeros_like(prior);total=np.zeros(len(tris),'f')
        for i,(im,coords,depth,surface,edge,direction) in enumerate(cams):
            pt=np.einsum('ijk,ij->ik',coords[ids],bary)
            x,y=pt.clip(0,1023).astype(int).T
            weight=interp(direction)*smooth(0,9,edge[y,x])*(1-smooth(.004,.045,surface[y,x]-interp(depth)))
            # Preserve the face from the front plate, never double-print eyes.
            if not body:
                face=(1-smooth(.12,.25,abs(interp(q[:,0]))))*smooth(.08,.22,interp(q[:,2]))
                weight=np.maximum(weight,face) if i==0 else weight*(1-face)
            elif i<2:
                # Keep the boot and sleeve colour on their own side. The
                # side plate has neither a second foot nor an outstretched hand.
                arm=smooth(.10,.17,abs(interp(q[:,0])))
                weight=np.maximum(weight,arm*smooth(-.04,.025,interp(depth))*.89)
            sample=cv2.remap(im,pt.reshape(-1,1,2).astype('f'),None,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).reshape(-1,3)
            accum+=sample*weight[:,None];total+=weight
        keep=np.maximum(.025,1-np.minimum(1,total))
        output=(accum+prior*keep[:,None])/(total+keep)[:,None]
        if body:
            h=interp(q[:,1])+.5
            ax=abs(interp(q[:,0]))
            def glaze(tone,amount):
                output[:]+=(np.asarray(tone)-output)*np.clip(amount,0,1)[:,None]
            def band(lo,hi,width=.016):
                return smooth(lo-width,lo,h)*(1-smooth(hi,hi+width,h))
            # Narrow limbs are occluded by the belt in the profile plate.
            # Keep hue/material continuous over both sides of each forearm.
            arm=smooth(.120,.153,ax-.34*np.maximum(0,.67-h))*band(.389,.56,.024)
            if who=='lys':
                arm=smooth(.099,.131,ax-.36*np.maximum(0,.71-h))*band(.399,.51,.024)
            light=np.clip(output.mean(1)/155,.68,1.17)
            skin=np.array([242,184,139] if who=='lys' else [222,148,103])
            flank=smooth(.38,.82,abs(interp(sn[:,0])))
            glaze(skin*(.84+.16*light[:,None]),arm*np.maximum(.86*flank,1-smooth(70,150,output[:,0])))
            if who=='lys':
                skirt=band(.202,.475)*flank*(1-arm)
                shadow=1-smooth(43,88,output[:,1])
                glaze([81,94,48],skirt*np.maximum(shadow,.44))
                glaze([117,80,49],band(.438,.504,.038)*flank*(1-arm)*.22)
            else:
                glaze([64,77,90],band(.607,.72)*flank*(1-smooth(20,56,output.mean(1))))
        if skip:
            hammer=tris<skip
            output[hammer]=hammerPaint[tris[hammer]]
        return output.clip(0,255).astype('uint8')
    stream=bytearray((base/(key+'.bin')).read_bytes())
    rgba=np.frombuffer(stream,'u1',count=4*f.size).reshape(-1,4)
    hammerPaint=rgba[:skip*3:3,:3].copy()
    atlas=np.zeros((size,size,3),'u1')
    comparison=np.zeros_like(atlas)
    seen=np.zeros((size,size),'u1')
    for tri,x,y,w in raster(uv.reshape(-1,3,2)*size,size):
        for start in range(0,len(x),28000):
            s=slice(start,start+28000)
            atlas[y[s],x[s]]=paint(tri[s],w[s])
            comparison[y[s],x[s]]=paint(tri[s],w[s],True)
        seen[y,x]=1
    assert seen.mean()>.2
    atlas=atlas[tuple(distance_transform_edt(1-seen,return_distances=False,return_indices=True))]
    # Reuse exactly this per-surface colour function for the ASCII stream.
    for start in range(0,f.size,24000):
        ids=np.arange(start,min(start+24000,f.size))
        rgba[ids,:3]=paint(ids//3,np.eye(3,dtype='f')[ids%3])
    (dest/(key+'.bin')).write_bytes(stream)
    image=io.BytesIO()
    Image.fromarray(atlas).save(image,format='PNG',compress_level=4)
    (dest/(kind+'.png')).write_bytes(image.getvalue())
    buffers[j['images'][0]['bufferView']]=image.getvalue()
    j['images'][0]['mimeType']='image/png'
    j['asset']['generator']='Kavok / UV multiview'
    # Split UV seams without changing weights, morphs or triangle order.
    _,first,index=np.unique(np.column_stack([old,uv]),axis=0,return_index=True,return_inverse=True)
    def replace(i,value):
        a=j['accessors'][i]
        a['count']=len(value)
        buffers[a['bufferView']]=value.tobytes()
    for field,i in attrs.items():
        value=arr(i)[old[first]]
        if field=='TEXCOORD_0':value=uv[first].astype('<f4')
        if field=='NORMAL':value=n[f.ravel()[first]].astype('<f4')
        replace(i,value)
    for target in prim.get('targets',[]):
        for i in target.values():replace(i,arr(i)[old[first]])
    replace(prim['indices'],index.ravel().astype('<u4'))
    pack(dest/(kind+'.glb'),j,buffers)
    nativeDest=root/'B'/who
    nativeDest.mkdir(parents=True,exist_ok=True)
    image=io.BytesIO()
    comparison=comparison[tuple(distance_transform_edt(1-seen,return_distances=False,return_indices=True))]
    Image.fromarray(comparison).save(image,format='PNG',compress_level=3)
    buffers[j['images'][0]['bufferView']]=image.getvalue()
    pack(nativeDest/(kind+'.glb'),j,buffers)
    print(key,'coverage',round(seen.mean(),3),'vertices',len(first),flush=True)

if __name__=='__main__':
    for key in sys.argv[1:]:bake(key)
