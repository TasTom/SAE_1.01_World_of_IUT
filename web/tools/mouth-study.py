from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
base=Path('output/playwright/clairval-continu/anatomie')
out=base/'mouth'
out.mkdir(exist_ok=True)
for who in ['lys','orren']:
    d=np.load(base/(who+'-head-map.npz'))
    rgb,depth=d['rgb'],d['depth']
    crop=Image.fromarray(rgb[570:790,550:880]).resize((990,660))
    draw=ImageDraw.Draw(crop,'RGBA')
    for x in range(550,880,20):
        draw.line(((x-550)*3,0,(x-550)*3,660),fill=(110,200,255,64))
        draw.text(((x-550)*3,10),str(x))
    for y in range(570,790,10):
        draw.line((0,(y-570)*3,990,(y-570)*3),fill=(110,200,255,64))
        draw.text((6,(y-570)*3),str(y))
    crop.save(out/(who+'-guide.png'))
    print(who,depth[620:761:20,620:811:30].round(3))
