from pathlib import Path
from PIL import Image
import sys,cv2,numpy as np
root=Path('output/playwright/clairval-continu')
src=root/'mira-3d'
out=root/'hero-head-C'
person='Elane' if '--elane' in sys.argv else 'Aurel'
im=np.array(Image.open(sorted(src.glob(person+'-C-views*.png'))[-1]).convert('RGB'))
w=im.shape[1];c=im.max(2)>19
def valley(x):
    i=np.arange(x-110,x+110)
    return i[np.argmin(c[:,i].sum(0)+.012*abs(i-x))]
cuts=[0,valley(w//3),valley(2*w//3),w]
if len(sys.argv)>2:cuts[1:3]=map(int,sys.argv[1:3])
views=[]
for l,r in zip(cuts,cuts[1:]):
    img=im[:,l:r].copy()
    mask=cv2.morphologyEx((img.max(2)>13).astype('uint8'),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    _,labels,stats,_=cv2.connectedComponentsWithStats(mask)
    m=(labels==1+stats[1:,4].argmax()).astype('uint8')
    filled=m.copy();cv2.floodFill(filled,None,(0,0),2);m[filled==0]=1
    y,x=np.where(m)
    print(l,r,x.min(),x.max(),y.min(),y.max())
    rgb=(img*(cv2.GaussianBlur(m*255,(3,3),.55).astype('f')/255)[:,:,None]).round().astype('uint8')
    views.append(rgb[y.min():y.max()+1,x.min():x.max()+1])
side=round(max(max(v.shape[:2]) for v in views)*1.10)
plate=[]
for name,v in zip(['front','left','back'],views):
    img=Image.new('RGB',(side,side))
    img.paste(Image.fromarray(v),((side-v.shape[1])//2,(side-v.shape[0])//2))
    frame=img.resize((1024,1024),Image.Resampling.LANCZOS)
    frame.save(src/'input'/(person+'-C-'+name+'.png'))
    plate.append(np.array(frame.resize((400,400))))
Image.fromarray(np.hstack(plate)).save(out/('Elane-views.png' if person=='Elane' else 'views.png'))
