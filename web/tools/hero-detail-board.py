"""Pair same-camera game screenshots without resampling the ASCII font."""
from pathlib import Path
import sys
from PIL import Image,ImageDraw,ImageFont,ImageChops

root=Path('output/playwright/clairval-continu')
profiles='--profiles' in sys.argv
before=root/('regard-2' if profiles else 'encre-finale')
after=root/sys.argv[1]
assert (after/'map.png').read_bytes()==(after/'map-still.png').read_bytes()
def shot(folder,name):
    image=Image.open(folder/(name+'.png')).convert('RGB')
    assert image.size==(1100,680)
    return image

bg='#121518'
angles=['face','angle','frame-090'] if profiles else ['face','angle']
height=366 if profiles else 320
board=Image.new('RGB',(1144,82+len(angles)*(height+5)),bg)
pen=ImageDraw.Draw(board)
title=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',22)
caption=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',18)
for i,(folder,label) in enumerate([(before,'Avant'),(after,'Après')]):
    left=16+i*560
    pen.text((left+10,11),label,font=title,fill='#f0c584')
    for n,(name,x) in enumerate([('Aurel',278),('Élane',815)]):
        pen.text((left+n*274+134,53),name,font=caption,anchor='mm',fill='#f3eadd')
    for row,angle in enumerate(angles):
        image=shot(folder,angle)
        for k,x in enumerate([278,815]):
            if angle=='angle':x+=16
            if angle=='frame-090':x+=(-24 if k==0 else 24)
            y=64 if angle=='frame-090' else 113
            board.paste(image.crop((x-136,y,x+136,y+height)),(left+274*k,70+row*(height+5)))
board.save(after/('Kavok-traits-cou.png' if profiles else 'Kavok-regards.png'))
diff=ImageChops.difference(shot(before,'map'),shot(after,'map'))
print('Changed pixels on the map, bounding box:',diff.getbbox())
