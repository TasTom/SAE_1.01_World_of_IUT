"""Unfiltered before/after crops from the same camera, rig and animation phase."""
from PIL import Image,ImageFont,ImageDraw
from pathlib import Path
base=Path('output/playwright/clairval-continu')
out=base/'encre-finale'
def read(p):return Image.open(base/p).convert('RGB')
assert (out/'map.png').read_bytes()==(out/'map-still.png').read_bytes()
font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',23)
bg=(19,22,26)
def panel(tiles,labels,name):
    w,h=tiles[0].size
    sheet=Image.new('RGB',(2*w+6,h+54),bg)
    draw=ImageDraw.Draw(sheet)
    for i,(tile,label) in enumerate(zip(tiles,labels)):
        x=i*(w+6)
        draw.text((x+19,10),label,font=font,fill=(241,216,170))
        sheet.paste(tile,(x,54))
    sheet.save(out/name)
panel([read(k+'/map.png').crop((456,227,644,409)).resize((564,546),Image.Resampling.NEAREST)
       for k in ['controle-jeu-1402','encre-finale']],['Avant   /   Clairval, détail ×3','Après   /   Même zoom, détail ×3'],'Kavok-place.png')
pair=[]
for source in ['visage-final/face-0.png','encre-finale/face.png']:
    im=read(source)
    tile=Image.new('RGB',(536,475),bg)
    for i,x in enumerate([278,815]):tile.paste(im.crop((x-134,91,x+134,566)),(268*i,0))
    pair.append(tile)
panel(pair,['Avant   /   Aurel et Élane','Après   /   Caractères entiers'],'Kavok-visages.png')
