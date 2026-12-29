from pathlib import Path
from PIL import Image,ImageDraw,ImageFont

import sys
adaptive='--adaptive' in sys.argv
base=Path('output/playwright/clairval-continu')/('mira-adaptive-final' if adaptive else 'mira-A-final')
board=Image.new('RGB',(812,850),'#141820')
pen=ImageDraw.Draw(board)
def label(x,y,s,size=20,bold=False):
    font=ImageFont.truetype('C:/Windows/Fonts/'+('segoeuib' if bold else 'segoeui')+'.ttf',size)
    pen.text((x,y),s,font=font,fill='#f4dbaf' if bold else '#dedfe4')
label(24,16,'Mira à Clairval   /   Silhouette A',29,True)
label(24,61,'Taille de jeu en haut, détail ×3 sans lissage en bas.',18)
panels=[('../mira-A-final/detail','Avant   /   grille fine uniforme'),('detail','Après   /   grille adaptative')] if adaptive else [('A','Avant   /   grille standard'),('detail','Après   /   grille fine')]
for col,(key,text) in enumerate(panels):
    x=24+392*col
    im=Image.open(base/(key+'.png')).convert('RGB')
    label(x,104,text,22,True)
    board.paste(im.crop((368,110,732,409)),(x,147))
    board.paste(im.crop((490,188,611,312)).resize((363,372),Image.Resampling.NEAREST),(x,457))
board.save(base/'Mira-A-comparatif.png')
