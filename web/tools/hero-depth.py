"""Inspect the real multiview shape in game axes, without texture or illustration."""
import sys, json, struct, hashlib
import cv2
import numpy as np
from pathlib import Path
from scipy.ndimage import distance_transform_edt,gaussian_filter
root=Path('output/playwright/clairval-continu')
for key in sys.argv[1:]:
    folder=root/key
    src=sorted((root/'mira-3d').glob(key+'-body-shape*.glb'))[-1]
    buf=src.read_bytes()
    size=struct.unpack_from('<I',buf,12)[0]
    gltf=json.loads(buf[20:20+size])
    mesh=gltf['meshes'][0]['primitives'][0]
    def data(i):
        a=gltf['accessors'][i]
        view=gltf['bufferViews'][a['bufferView']]
        offset=28+size+view.get('byteOffset',0)+a.get('byteOffset',0)
        return np.frombuffer(buf,{5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']],a['count']*(3 if a['type']=='VEC3' else 1),offset)
    p=data(mesh['attributes']['POSITION']).reshape(-1,3)
    f=data(mesh['indices']).reshape(-1,3)
    print(key,src.name,len(p),len(f),p.min(0),p.max(0))
    p=(p-(p.min(0)+p.max(0))*.5)/np.ptp(p[:,1])
    np.savez(folder/'raw.npz',p=p,f=f,sha=hashlib.sha256(buf).hexdigest())
    views=[]
    for x,y,z in [p.T,(-p[:,2],p[:,1],p[:,0]),(-p[:,0],p[:,1],-p[:,2])]:
        depth=np.full((800,530),-900,np.float32)
        np.maximum.at(depth,(np.rint(400-y*740).astype(int),np.rint(265+x*740).astype(int).clip(0,529)),z*740)
        dist,idx=distance_transform_edt(depth==-900,return_indices=True)
        d=gaussian_filter(depth[tuple(idx)],1.3)
        a,b=np.gradient(d)
        val=(.66+a*.57+b*.46)/np.sqrt(1+a*a+b*b)
        views.append(np.where(dist<2.8,np.clip(61+val*186,16,255),15).astype('uint8'))
    cv2.imwrite(str(folder/'depth.png'),np.hstack(views))
