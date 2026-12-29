"""Reconstruct the outer shell from raw Pixal depth constrained by FLUX masks."""
from pathlib import Path
import numpy as np
from PIL import Image
import cv2,struct,json,sys
from scipy.ndimage import gaussian_filter,median_filter,distance_transform_edt
root=Path('output/playwright/clairval-continu/mira-3d')
def raw(key):
    b=sorted(root.glob(key+'-shape*.glb'))[-1].read_bytes()
    size=struct.unpack_from('<I',b,12)[0]
    doc=json.loads(b[20:20+size])
    a=doc['accessors'][doc['meshes'][0]['primitives'][0]['attributes']['POSITION']]
    v=doc['bufferViews'][a['bufferView']]
    return np.frombuffer(b,'<f4',3*a['count'],28+size+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,3)
def shape(key):
    who,kind=key.split('-')
    res=340 if kind=='body' else 320
    def mask(name):
        img=np.asarray(Image.open(root/'input'/f'{key}-{name}.png').resize((res,res)))
        pix=(img.max(2)>11).astype(np.uint8)
        pix=cv2.morphologyEx(pix,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
        _,labels,stats,_=cv2.connectedComponentsWithStats(pix)
        silhouette=(labels==1+stats[1:,4].argmax()).astype('uint8')
        # Dark pupils, collar recesses and black trousers are not holes.
        outside=silhouette.copy()
        cv2.floodFill(outside,None,(0,0),2)
        silhouette[outside==0]=1
        if name=='front' and who=='orren' and kind=='body':
            for row in range(222,263):
                for l,r in [(134,165),(175,206)]:
                    hits=np.flatnonzero(silhouette[row,l:r])
                    if len(hits):silhouette[row,l+hits.min():l+hits.max()+1]=1
        return silhouette.astype(bool)
    front=mask('front')
    profile=mask('left')[:,::-1]
    p=raw(key)
    p=(p-(p.min(0)+p.max(0))/2)/np.ptp(p[:,1])
    yy,xx=np.where(front)
    ix,iy,iz=[np.rint(a).clip(0,res-1).astype(int) for a in
        (res/2+p[:,0]*np.ptp(xx)/np.ptp(p[:,0]),res/2-p[:,1]*np.ptp(yy),res/2+p[:,2]*np.ptp(yy))]
    depth=[]
    for s in (1,-1):
        outer=np.full((res,res),-res,np.float32)
        use=front[iy,ix]&cv2.dilate(profile.astype('uint8'),np.ones((9,9),np.uint8))[iy,iz].astype(bool)
        np.maximum.at(outer,(iy[use],ix[use]),s*(iz[use]-res/2))
        outer=outer[tuple(distance_transform_edt(outer==-res,return_distances=False,return_indices=True))]
        depth.append(gaussian_filter(median_filter(outer,5),1.45)*s)
    axis=np.arange(res)-res/2
    low=np.where(profile,axis[None,:],res).min(1)
    high=np.where(profile,axis[None,:],-res).max(1)
    rows=np.where(high>low)[0]
    def remap(a):return np.interp(np.arange(res),np.linspace(yy.min(),yy.max(),len(rows)),a[rows])[:,None]
    half=(remap(high)-remap(low))*.5
    mid=(remap(high)+remap(low))*.5
    dist=distance_transform_edt(front)
    radius=np.clip((depth[0]-depth[1])/2,2,half+1)
    center=np.clip((depth[0]+depth[1])/2,mid-half+radius,mid+half-radius)
    radius=(radius*.85+.15*half)*np.sqrt(np.clip(dist/(.28*half+1),0,1))
    radius=np.minimum(radius,dist*2.4+2)
    if kind=='head':
        # Relax erroneous recessed eye sockets while preserving nose and jaw.
        row,col=np.indices(dist.shape)
        dx=(col-158)/(82 if who=='lys' else 54)
        dy=(row-(131 if who=='lys' else 132))/(85 if who=='lys' else 68)
        mask=np.clip((1.08-dx*dx-dy*dy)*3,0,1)*np.clip(dist/12,0,1)
        outer=center+radius
        closed=cv2.morphologyEx(outer,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(45,45)))
        target=gaussian_filter(closed,4)
        shift=(target-outer)*mask*.49
        center+=shift;radius+=shift
    xyz=np.where((abs(axis[None,None,:]-center[:,:,None])<=radius[:,:,None])&front[:,:,None])
    vol=np.zeros((res,)*3,bool)
    vol[xyz]=True
    # Generate boundary quads only. Blender welds, relaxes and decimates them.
    quads=[]
    for d in range(3):
        for s in (-1,1):
            edge=np.stack(np.where(vol&~np.roll(vol,-s,d)),1)
            face=np.repeat(edge[:,None,:],4,axis=1)
            face[:,:,d]+=(s==1)
            face[:,[1,2],(d+1)%3]+=1
            face[:,[2,3],(d+2)%3]+=1
            quads.append(face if s>0 else face[:,::-1])
    points=np.concatenate(quads)
    keys,idx=np.unique(points@np.array([res*res,res,1]),return_inverse=True)
    v=np.stack([keys//res%res,res-keys//res**2,keys%res],1)/res-.5
    np.savez(root.parent/who/(kind+'-clean.npz'),p=v,f=idx.reshape(-1,4))
    print(key,len(v))
for k in sys.argv[1:]:shape(k)
