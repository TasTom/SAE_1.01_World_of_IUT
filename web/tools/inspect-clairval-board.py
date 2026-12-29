from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
d=Path('output/playwright/clairval-continu/controle-uv')
board=Image.new('RGB',(1490,2100),'#161a22')
draw=ImageDraw.Draw(board)
def label(x,y,s,size=21):
    draw.text((x,y),s,font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',size),fill='#f4dcbc')
label(24,12,'Clairval   /   Contrôle des textures sans éclairage',32)
for i,(angle,word) in enumerate([(0,'Face'),(65,'Oblique'),(90,'Profil'),(-90,'Profil opposé')]):
    label(22+365*i,68,word)
y=108
for person in ['lys','orren']:
    for part in ['head','body']:
        for i,angle in enumerate([0,65,90,-90]):
            im=Image.open(d/f'{person}-{part}-{angle}.png')
            board.paste(im,(22+365*i,y))
        y+=im.height+25
board.save(d/'Clairval-controle-textures.png')
