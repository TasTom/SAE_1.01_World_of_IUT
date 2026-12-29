"""Unscaled browser captures of the same arm poses in the two builds."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import sys

root=Path('output/playwright/clairval-continu')
out=root/sys.argv[1]
title=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',24)
small=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',19)
bg='#14191e'
board=Image.new('RGB',(1368,1310),bg)
draw=ImageDraw.Draw(board)
for col,(folder,label) in enumerate([(root/'bras-avant','Avant'),(out,'Après')]):
    x=16+col*674
    draw.text((x+12,10),label,font=title,fill='#f2c280')
    for row,(key,caption) in enumerate([('short','Manches retroussées'),('long','Manches longues'),('run','Course avec armes')]):
        y=48+row*420
        draw.text((x+12,y),caption,font=small,fill='#eae8db')
        im=Image.open(folder/(key+'.png')).convert('RGB')
        assert im.size==(1100,680)
        for k,cx in enumerate(([284,829] if key=='run' else [280,820])):
            top=242 if key=='run' else 205
            tile=im.crop((cx-164,top,cx+164,top+376))
            board.paste(tile,(x+k*331,y+32))
board.save(out/'Kavok-epaules-bras.png')
