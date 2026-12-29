"""Remove residual non-zero background from the three FLUX panels before Pixal."""
from pathlib import Path
import sys,cv2
import numpy as np
from PIL import Image
root=Path('output/playwright/clairval-continu')
folder=root/'mira-3d/input'
out=root/'pbr-pilot'
for key in sys.argv[1:]:
    sheet=[]
    for angle in ['front','left','back']:
        name=f'{key}-body-{angle}.png'
        src=np.array(Image.open(folder/name).convert('RGB'))
        value=src.max(2)
        binary=cv2.morphologyEx((value>12).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
        _,labels,stats,_=cv2.connectedComponentsWithStats(binary)
        alpha=(labels==1+stats[1:,4].argmax()).astype('uint8')
        holes=alpha.copy()
        cv2.floodFill(holes,None,(0,0),2)
        alpha[holes==0]=1
        alpha=cv2.GaussianBlur(alpha*255,(3,3),.6)
        rgb=np.uint8(np.rint(src*alpha[...,None].astype('f')/255))
        print(name,'nonzero background removed',((value>0)&(alpha==0)).sum())
        Image.fromarray(rgb).save(folder/('cut-'+name))
        sheet.append(cv2.resize(alpha,(384,384),interpolation=cv2.INTER_AREA))
    Image.fromarray(np.hstack(sheet)).save(out/(key+'-masks.png'))
