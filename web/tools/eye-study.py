from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
base=Path('output/playwright/clairval-continu/anatomie')
out=base/'portrait-G'
out.mkdir(exist_ok=True)
for who,top in [('lys',445),('orren',380)]:
    guide=np.load(base/(who+'-head-map.npz'))
    pic=Image.fromarray(guide['rgb']).crop((480,top,940,top+250)).resize((920,500))
    d=ImageDraw.Draw(pic,'RGBA')
    for x in range(480,940,20):
        k=(x-480)*2
        d.line((k,0,k,500),fill=(182,235,255,82))
        d.text((k,15),str(x))
    for y in range(top,top+250,10):
        k=(y-top)*2
        d.line((0,k,920,k),fill=(182,235,255,82))
        d.text((440,k),str(y))
    pic.save(out/(who+'-study.png'))
