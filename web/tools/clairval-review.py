from PIL import Image,ImageDraw,ImageFont,ImageChops
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import numpy as np
base=Path('output/playwright/clairval-continu')
out=base/'duo-after'
def load(path):return Image.open(base/(path+'.png')).convert('RGB')
def board(key,rows):
    width=max(sum(img.width for img in images) for _,images in rows)
    sheet=Image.new('RGB',(width+32,16+sum(max(img.height for img in images)+62 for _,images in rows)),(20,21,29))
    draw=ImageDraw.Draw(sheet)
    font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',22)
    y=0
    for title,images in rows:
        draw.text((16,y+12),title,font=font,fill=(246,210,155))
        x=16
        for im in images:
            sheet.paste(im,(x,y+48))
            x+=im.width
        y+=max(im.height for im in images)+62
    sheet.save(out/(key+'.png'))
ids=['orren','lys']
board('Blender',[(id.title()+'   /   Corps et buste articulés',[load(id+'/'+k+'-blender') for k in ['body','head']]) for id in ids])
board('Flux',[(id.title()+'   /   '+label,[load(id+'/'+k)]) for id in ids for k,label in [('body','Corps'),('head','Buste')]])
board('Dialogues',[(id.title()+'   /   '+label,[load('duo-'+folder+'/'+id)]) for id in ids for folder,label in [('before','Avant'),('after','Après')]])
board('Mobile',[('Orren et Lys   /   Dialogues sur mobile',[load('duo-after/'+id+'-mobile') for id in ids])])
board('Carte',[(label,[load(folder+'/personnages').crop((531,77,1081,554))]) for folder,label in [('habitants-livraison','Avant   /   Squelette commun'),('duo-final','Après   /   Modèles individuels')]])
board('Clairval',[(id.title()+'   /   Deux instants dans le village',[load('duo-final/'+id+suffix).crop((276,93,824,451)) for suffix in ['', '-motion']]) for id in ids])
with ZipFile(out/'Orren-Lys-3D.zip','w',ZIP_DEFLATED) as pack:
    pack.write('docs/CLAIRVAL_3D.md','Notice.md')
    for id in ids:
        for kind in ['body','head']:
            pack.write('web/assets/'+id+'/'+kind+'.glb',id+'/'+kind+'.glb')
            pack.write(sorted((base/'mira-3d').glob(id+'_'+kind+'_*.png'))[-1],id+'/'+kind+'-flux.png')
        frames=[load(f'duo-after/{id}-{i:03d}') for i in range(36)]
        print(id,frames[0].size,len({im.tobytes() for im in frames}),'distinct frames')
        assert len({im.tobytes() for im in frames})>15
