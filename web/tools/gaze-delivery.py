"""Matched G / F views and archives containing the installed models."""
from pathlib import Path
import sys
from PIL import Image,ImageDraw,ImageFont
from zipfile import ZipFile,ZIP_DEFLATED
base=Path('output/playwright/clairval-continu/anatomie')
orbit='--orbit' in sys.argv
current,old=('H','G') if orbit else ('G','F')
root=base/('portrait-'+current)
previous=base/('portrait-'+old) if orbit else root
def label(im,x,y,text,size=23,color='#efe1c7'):
    ImageDraw.Draw(im).text((x,y),text,fill=color,font=ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf',size))
def sheet(w,h,title):
    im=Image.new('RGB',(w,h),'#131c22')
    label(im,32,17,'KAVOK WORLD     /     CLAIRVAL',18,'#d7af73')
    label(im,30,44,title,34,'#fff5e9')
    return im
def place(im,path,x,y,w,h):
    with Image.open(path) as pic:
        assert abs(pic.width/pic.height-w/h)<.015
        im.paste(pic.resize((w,h),Image.Resampling.LANCZOS),(x,y))
def save(im,key):
    im.save(root/(key+'.png'))
    im.thumbnail((1000,900))
    im.save(root/(key+'-preview.png'))
form=sheet(1540,1330,'Les visages de Lys et d’Orren')
eyes=sheet(1520,1880 if orbit else 1530,'Le regard et le clignement')
game=sheet(1300,980,'Dialogues en ASCII coloré')
for i,header in enumerate(['Avant   /   '+old,'Après   /   '+current,'En conversation   /   '+current]):
    label(form,30+i*500,110,header)
for i,who in enumerate(['lys','orren']):
    for j,pose in enumerate([old+'-front',current+'-front',current+'-smile']):
        place(form,(root if j else previous)/f'{who}-{pose}.png',30+500*j,159+i*565,480,544)
    poses=[old+'-eyes',current+'-eyes',current+'-half',current+'-closed']
    if orbit:poses.append(current+'-globes')
    for j,pose in enumerate(poses):
        x=30+738*i;y=109+j*351
        text=['Avant','Après','Mi-clignement','Paupières fermées','Globes isolés de trois quarts'][j]
        label(eyes,x,y,who.capitalize()+'   /   '+text,21)
        place(eyes,(root if j else previous)/f'{who}-{pose}.png',x,y+39,720,289)
    for j,src in enumerate([base/('portrait-'+old)/'jeu',root/'jeu']):
        x=30+630*i+310*j
        label(game,x,109,who.capitalize()+('   /   Avant' if not j else '   /   Après'),20)
        frame='015' if not i else '017'
        place(game,src/(who+'-'+frame+'.png'),x,151,300,320)
    label(game,30+i*630,503,who.capitalize()+'   /   Dialogue mobile',20)
    with Image.open(root/'jeu'/(who+'-mobile.png')) as pic:
        pic.thumbnail((602,393))
        game.paste(pic,(30+i*630+(610-pic.width)//2,547))
    target=root/(who+'-Clairval-'+current+'.zip')
    with ZipFile(target,'w',ZIP_DEFLATED,compresslevel=6) as z:
        for key in ['head.glb','body.glb']:z.write(Path('web/assets')/who/key,key)
        z.write('docs/ANATOMIE_CLAIRVAL.md','Notice.md')
    with ZipFile(target) as z:
        assert z.testzip() is None
        for key in ['head.glb','body.glb']:assert z.read(key)==(Path('web/assets')/who/key).read_bytes()
    print(target,target.stat().st_size)
save(form,'Visages-'+current)
save(eyes,'Regard-'+current)
save(game,'En-jeu-'+current)
