"""Compare recovered surfaces with the three held orthographic silhouettes."""
import runpy
import numpy as np
import cv2
from PIL import Image
m=runpy.run_path('web/tools/mira-bake.py')
root=m['root']
for name,pattern in [('pixal','Mira_mesh-body*.glb'),('trellis','Mira_trellis*.glb')]:
    p,c,f=m['decode'](next(root.glob(pattern)))
    valid=c.max(1)>.00015
    p=p[valid];c=c[valid]
    p=(p-(p.min(0)+p.max(0))/2)/np.ptp(p[:,1])
    np.save(root.parent/'mira-b'/name,p)
    images=[]
    for view,x,z in [('front',p[:,0],p[:,2]),('left',-p[:,2],p[:,0]),('back',-p[:,0],-p[:,2])]:
        ref=np.asarray(Image.open(root/'input'/f'mesh-body-{view}.png').convert('RGB').resize((512,512)))
        a,b=np.clip(256+np.stack([x,-p[:,1]])*463,0,511).astype(int)
        plane=np.zeros_like(ref)
        order=np.argsort(z)
        plane[b[order],a[order]]=np.clip(c[order],0,1)**.4545*255
        target=ref.max(2)>18
        mask=cv2.morphologyEx((plane.max(2)>4).astype('uint8'),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))>0
        print(name,view,round((target&mask).sum()/(target|mask).sum(),3))
        images.append(plane[:,110:402])
    Image.fromarray(np.concatenate(images,1)).save(root.parent/'mira-b'/(name+'.png'))
