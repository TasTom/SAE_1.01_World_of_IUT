"""Package the four verified production GLBs and comparison turntables."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import subprocess,zipfile
root=Path('output/playwright/clairval-continu/uv')
title=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',21)
small=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',17)
def get(v,who,part,angle):
    return Image.open(root/v/'renders'/f'{who}-{part}-{angle}.png').convert('RGB')
def video(who):
    folder=root/'sequence'
    folder.mkdir(exist_ok=True)
    for i in range(36):
        page=Image.new('RGB',(1100,1040),'#151922')
        pen=ImageDraw.Draw(page)
        pen.text((16,6),who.title()+'   /   Comparaison des textures',font=title,fill='#efd3a2')
        for j,(v,label) in enumerate([('A','A   Projection initiale'),('B','B   Couleurs Pixal3D'),('C','C   Fusion multivue')]):
            x=14+362*j
            pen.text((x,43),label,font=title,fill='#92e2c5' if j==2 else '#f0f0ee')
            for part,y in [('head',80),('body',482)]:
                page.paste(get(v,who,part,i*10),(x,y))
        page.save(folder/f'{i:02d}.png')
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','6','-i',str(folder/'%02d.png'),'-pix_fmt','yuv420p','-crf','14','-movflags','+faststart',str(root/(who+'-360.mp4'))],check=True)
def still():
    sheet=Image.new('RGB',(1460,1110),'#171a21')
    draw=ImageDraw.Draw(sheet)
    draw.text((16,10),'Lys et Orren   /   Atlas UV 2 048 × 2 048',font=title,fill='#efd3a2')
    for i,(who,angle) in enumerate([('lys',0),('lys',70),('orren',0),('orren',70)]):
        x=12+362*i
        draw.text((x,54),who.title()+('   /   Face' if not angle else '   /   Oblique'),font=small,fill='#f2efe9')
        for part,y in [('head',90),('body',493)]:sheet.paste(get('C',who,part,angle),(x,y))
    draw.text((16,1054),'Rendus Blender sans éclairage, pour inspecter les couleurs et les raccords.',font=small,fill='#e0dccf')
    sheet.save(root/'Lys-Orren-UV.png')
def game():
    sheet=Image.new('RGB',(932,1360),'#171a21')
    draw=ImageDraw.Draw(sheet)
    for y,name in [(12,'lys'),(446,'orren')]:
        sheet.paste(Image.open(root/'jeu'/(name+'.png')),(16,y))
    draw.text((16,888),'Sur la carte   /   Vue rapprochée',font=title,fill='#efd3a2')
    sheet.paste(Image.open(root/'terrain/personnages.png').crop((130,113,1030,538)),(16,922))
    sheet.save(root/'Clairval-ASCII.png')
for who in ['lys','orren']:video(who)
still()
with zipfile.ZipFile(root/'Clairval-UV-2K.zip','w',zipfile.ZIP_DEFLATED) as package:
    package.write('docs/CLAIRVAL_UV.md','Notice.md')
    for who in ['lys','orren']:
        for part in ['body','head']:
            for ext in ['png','glb']:
                src=root/'C'/who/(part+'.'+ext)
                if ext=='glb':assert src.read_bytes()==(Path('web/assets')/who/src.name).read_bytes()
                package.write(src,who+'/'+src.name)
if (root/'terrain/personnages.png').exists():game()
