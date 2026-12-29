from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
d=Path('output/playwright/clairval-continu/hero-head-C')
def board(items,columns,filename):
    panels=[(Image.open(d/(key+'.png')).convert('RGB'),title) for key,title in items]
    w,h=panels[0][0].size
    image=Image.new('RGB',(columns*(w+4)-4,(h+65)*((len(items)+columns-1)//columns)),(21,24,30))
    draw=ImageDraw.Draw(image);font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',26)
    for i,(panel,title) in enumerate(panels):
        x=i%columns*(w+4);y=i//columns*(h+65)
        draw.text((x+23,y+13),title,font=font,fill=(241,218,179))
        image.paste(panel,(x,y+65))
    image.save(d/filename)
board([('A-face','A   /   Visage du modèle en pied'),('C-face','C   /   Tête reconstruite séparément'),
       ('A-angle','A   /   Trois quarts'),('C-angle','C   /   Trois quarts')],2,'Voyageur-avant-apres.png')
board([('C-face','Face'),('C-angle','Trois quarts'),('C-profil','Profil'),('C-dos','Nuque et col')],2,'Voyageur-angles.png')
board([('A-pied','A   /   Corps de référence'),('C-pied','C   /   Même corps, nouvelle tête')],2,'Voyageur-en-pied.png')
