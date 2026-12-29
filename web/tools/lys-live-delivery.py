"""Release review: UI screenshots, unmodified dialogue crops, original assets."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from zipfile import ZipFile,ZIP_DEFLATED
import subprocess,hashlib,json
base=Path('output/playwright/clairval-continu')
root=base/'lys-live'
game=root/'final'
old=base/'anatomie/portrait-H/jeu'
def label(im,x,y,txt,size=21,ink='#f5e1bc'):
    ImageDraw.Draw(im).text((x,y),txt,font=ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf',size),fill=ink)
def sheet(w,h,title):
    im=Image.new('RGB',(w,h),'#0c151c')
    label(im,30,18,'KAVOK WORLD     /     L’HERBORISTERIE DE CLAIRVAL',17,'#dbb177')
    label(im,29,48,title,31)
    return im
def save(im,n):
    im.save(root/(n+'.png'))
    im.thumbnail((980,840));im.save(root/(n+'-check.png'))
def place(im,path,x,y):
    with Image.open(path) as pic:im.paste(pic,(x,y))
names=dict(calm='Neutre',joy='Joie',anger='Colère',sadness='Tristesse',worry='Inquiétude',surprise='Surprise',suspicion='Méfiance',laugh='Rire')
emotions=sheet(1320,900,'Lys    /    Huit expressions en ASCII adaptatif')
for i,(key,name) in enumerate(names.items()):
    x=30+i%4*320;y=111+i//4*384
    label(emotions,x,y,name)
    place(emotions,game/(key+'.png'),x,y+37)
save(emotions,'Lys-huit-expressions')
board=sheet(960,1060,'Lys    /    Du buste 3D au portrait animé')
for y,title,path in [(112,'Avant    /    Buste 3D en ASCII',old/'lys.png'),(574,'Après    /    Portrait 2D en ASCII adaptatif',game/'herboristerie.png')]:
    label(board,30,y,title)
    place(board,path,30,y+38)
save(board,'Lys-avant-apres')
panel=sheet(1338,770,'Lys    /    Le dialogue en jeu')
label(panel,30,110,'Après acceptation de la quête')
place(panel,game/'merci.png',30,148)
label(panel,952,110,'Sur mobile')
place(panel,game/'mobile.png',952,148)
save(panel,'Lys-quete-mobile')
assert (root/'dialogue.bin').read_bytes()==Path('web/assets/lys/dialogue.bin').read_bytes()
manifest=json.loads((root/'references.json').read_text())
with ZipFile(root/'Lys-illustrations-FLUX.zip','w',ZIP_DEFLATED) as z:
    for i,(key,name) in enumerate(names.items()):
        path=base/'lys-dialogue-2d/Lys-anime.png' if key=='calm' else base/f'mira-3d/Lys01_emotion_{key}_00001_.png'
        assert hashlib.sha256(path.read_bytes()).hexdigest()==manifest[key]
        # Deliver only pixels, not the local workflow embedded by ComfyUI.
        dest=root/f'Lys-{i+1}-{name}.png'
        Image.open(path).convert('RGB').save(dest)
        z.write(dest,dest.name)
with ZipFile(root/'Lys-illustrations-FLUX.zip') as z:assert z.testzip() is None and len(z.namelist())==8
assert len(list(game.glob('lys-???.png')))==96
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','16','-i',str(game/'lys-%03d.png'),'-vf','scale=596:636:flags=lanczos','-c:v','libx264','-crf','12','-pix_fmt','yuv420p','-movflags','+faststart',str(root/'Lys-dialogue-en-jeu.mp4')],check=True)
print('Verified eight original PNGs and 96 real portrait frames')
