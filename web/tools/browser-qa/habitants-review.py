"""Assemble unmodified game captures at native resolution."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageChops

root=Path('output/playwright/clairval-continu')
before=root/'habitants-reference'
after=root/'habitants-livraison'
village=root/'habitants-village'
font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',22)

def capture(folder,name):
    return Image.open(folder/(name+'.png')).convert('RGB')

def board(name,rows):
    w=max(im.width for _,im in rows)
    h=sum(im.height+62 for _,im in rows)
    sheet=Image.new('RGB',(w+32,h+16),'#171820')
    pen=ImageDraw.Draw(sheet)
    top=0
    for label,im in rows:
        pen.text((18,top+15),label,font=font,fill='#f3d6ad')
        sheet.paste(im,(16,top+54))
        top+=im.height+62
    sheet.save(after/(name+'.png'))

def line(folder,name):
    return capture(folder,name).crop((0,61,1100,560))

for key,label in [('personnages','Voyageur, Mira, Orren et Lys'),('heros','Les quatre apparences du héros')]:
    board('Clairval-'+key,[(label+'   /   Avant',line(before,key)),(label+'   /   Après',line(after,key))])
board('Clairval-ateliers',[(label,line(after,key)) for key,label in [
    ('artisans','Fours, tisserands, cloches et verger'),
    ('marche','Halles, relais, cierges et teintures'),
    ('metiers','Moulin, arpenteurs, refuge et ruches')]])
print('Animal control:',ImageChops.difference(capture(before,'animaux'),capture(after,'animaux')).getbbox())
rows=[]
for key,label in [('orren','Orren à la forge'),('lys','Lys, herboriste'),('bard','Le musicien de passage')]:
    first=capture(village,key)
    second=capture(village,key+'-motion')
    assert ImageChops.difference(first,second).getbbox()
    strip=Image.new('RGB',(1100,318))
    for i,im in enumerate((first,second)):
        strip.paste(im.crop((275,107,825,425)),(i*550,0))
    rows.append((label+'   /   Deux instants en jeu',strip))
board('Clairval-en-jeu',rows)
