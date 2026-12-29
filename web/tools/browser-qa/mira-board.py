from pathlib import Path
from PIL import Image,ImageFont,ImageDraw
import sys

base=Path('output/playwright/clairval-continu')/sys.argv[1]
board=Image.new('RGB',(1280,856),'#13171e')
pen=ImageDraw.Draw(board)
def label(x,y,s,size=18,c='#dfdcd4',bold=False):
    font=ImageFont.truetype('C:/Windows/Fonts/'+('segoeuib' if bold else 'segoeui')+'.ttf',size)
    pen.text((x,y),s,font=font,fill=c)
label(28,15,'Mira à Clairval',32,'#f4dbaf',True)
label(28,63,'Même caméra et même pose   /   En haut : taille réelle   /   En bas : détail ×3, sans lissage',19)
for i,(key,name,stats) in enumerate([
    ('original','Actuelle','Mira B de référence'),
    ('A','A   Naturelle','Taille +8 %   ·   Tête +18 %'),
    ('B','B   Stylisée','Taille +15 %   ·   Tête +35 %'),
    ('C','C   Chibi','Taille +19 %   ·   Tête +77 %')]):
    x=24+312*i
    im=Image.open(base/(key+'.png')).convert('RGB')
    label(x,108,name,23,'#f4dbaf',True)
    label(x,146,stats,17)
    board.paste(im.crop((402,115,698,403)),(x,185))
    y=[197,190,184,180][i]
    board.paste(im.crop((501,y,599,y+119)).resize((294,357),Image.Resampling.NEAREST),(x+1,482))
board.save(base/'Mira-choix.png')
