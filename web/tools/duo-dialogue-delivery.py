"""Deliver the two real game captures and the exact 2D plates used to bake them."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from zipfile import ZipFile,ZIP_DEFLATED
import subprocess
base=Path('output/playwright/clairval-continu/duo-live')
game=base/'jeu'
names=dict(calm='Neutre',joy='Joie',anger='Colère',sadness='Tristesse',worry='Inquiétude',surprise='Surprise',suspicion='Méfiance',laugh='Rire')
def label(im,x,y,txt,size=22,ink='#f6e2bd'):
    ImageDraw.Draw(im).text((x,y),txt,font=ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf',size),fill=ink)
def board(w,h,title):
    im=Image.new('RGB',(w,h),'#0b141b')
    label(im,30,18,'KAVOK WORLD     /     CLAIRVAL',17,'#dbaf74')
    label(im,29,46,title,31)
    return im
def save(im,name):
    im.save(base/(name+'.png'))
    im.thumbnail((980,860));im.save(base/(name+'-check.png'))
def place(im,path,x,y,size=None):
    with Image.open(path) as pic:
        if size:
            assert abs(pic.width/pic.height-size[0]/size[1])<.012
            pic=pic.resize(size,Image.Resampling.LANCZOS)
        im.paste(pic,(x,y))
duo=['mira','orren']
expressions=board(1320,1630,'Mira et Orren    /    Les seize expressions en jeu')
compare=board(1876,1042,'Du buste 3D au portrait animé')
mobile=board(792,838,'Les dialogues sur mobile')
originals=board(1362,893,'Mira et Orren    /    Les illustrations de dialogue')
for j,title in enumerate(['Avant    /    Buste 3D en ASCII','Après    /    Illustration en ASCII adaptatif']):
    label(compare,30+j*916,108,title)
for index,who in enumerate(duo):
    assert (base/who/'dialogue.bin').read_bytes()==Path('web/assets',who,'dialogue.bin').read_bytes()
    assert sorted(game.glob(who+'-[0-9][0-9][0-9].png'))==[game/f'{who}-{i:03d}.png' for i in range(96)]
    for j,source in enumerate([base/'avant',game]):
        place(compare,source/(who+'.png'),30+j*916,155+431*index)
    label(mobile,30+376*index,110,who.capitalize())
    place(mobile,game/(who+'-mobile.png'),30+376*index,152)
    label(originals,30+661*index,105,who.capitalize())
    place(originals,base/who/'calm.png',30+661*index,145,(641,726))
    for i,(key,name) in enumerate(names.items()):
        x=30+320*(i%4);y=111+376*(i//4+2*index)
        label(expressions,x,y,who.capitalize()+'   /   '+name,19)
        place(expressions,game/f'{who}-{key}.png',x,y+36)
    archive=base/(who.capitalize()+'-portraits.zip')
    with ZipFile(archive,'w',ZIP_DEFLATED) as z:
        for i,(key,name) in enumerate(names.items()):
            path=base/who/(key+'.png')
            assert Image.open(path).size==(960,1088)
            z.write(path,f'{who.capitalize()}-{i+1}-{name}.png')
    with ZipFile(archive) as z:assert len(z.namelist())==8 and z.testzip() is None
    print(archive.name,archive.stat().st_size)
save(expressions,'Mira-Orren-expressions')
save(compare,'Mira-Orren-avant-apres')
save(mobile,'Mira-Orren-mobile')
save(originals,'Mira-Orren-illustrations')
subprocess.run(['ffmpeg','-y','-v','error','-framerate','16','-i',str(game/'mira-%03d.png'),
    '-framerate','16','-i',str(game/'orren-%03d.png'),'-filter_complex','hstack=inputs=2,scale=1192:636:flags=lanczos',
    '-c:v','libx264','-crf','12','-pix_fmt','yuv420p','-movflags','+faststart',str(base/'Mira-Orren-dialogue.mp4')],check=True)
