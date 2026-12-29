"""Split approved FLUX turnarounds and preserve a common camera scale."""
import sys
import numpy as np
from PIL import Image, ImageOps
from pathlib import Path
root=Path('output/playwright/clairval-continu/mira-3d')
name,kind=sys.argv[1:3]
sources={'heroM':'HeroD_masculine','heroF':'HeroD_feminine'}
sheet=Image.open(sorted(root.glob(sources.get(name,f'{name}_{kind}')+'_*.png'))[-1]).convert('RGB')
folder=root.parent/name
folder.mkdir(exist_ok=True)
sheet.resize((sheet.width//2,sheet.height//2)).save(folder/(kind+'.png'))
mask=np.asarray(sheet).max(2)>42
w=sheet.width
def split(center):
    x=np.arange(int(center-w*.08),int(center+w*.08))
    return int(x[np.argmin(mask[:,x].sum(0)+abs(x-center)*.02)])
cuts=[0,split(w/3),split(2*w/3),w]
if len(sys.argv)>4:cuts[1:3]=map(int,sys.argv[3:5])
print('cuts',cuts)
views=[]
for l,r in zip(cuts,cuts[1:]):
    stop=(360 if name=='orren' else 442) if kind=='head' else sheet.height
    y,x=np.where(mask[:stop,l:r])
    bounds=(l+x.min(),y.min(),l+x.max()+1,y.max()+1)
    print(bounds)
    views.append(sheet.crop(bounds))
side=round(1.10*max(max(v.size) for v in views))
for k,v in zip(['front','left','back'],views):
    frame=Image.new('RGB',(side,side))
    frame.paste(v,((side-v.width)//2,(side-v.height)//2))
    frame=frame.resize((1024,1024),Image.Resampling.LANCZOS)
    frame.save(root/'input'/f'{name}-{kind}-{k}.png')
    if k=='front' and kind=='body':
        h=round(v.height*.42)
        img=v.crop((max(0,(v.width-h)//2),0,(v.width+h)//2,h))
        ImageOps.pad(img,(768,768)).save(root/'input'/f'{name}-ref.png')
