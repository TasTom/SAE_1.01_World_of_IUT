"""Create matched proof sheets and verify both GLB archives."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from zipfile import ZipFile,ZIP_DEFLATED
base=Path('output/playwright/clairval-continu/anatomie')
root=base/'portrait-F'
def title(im,x,y,text,size=23,color='#f3dfc6'):
    ImageDraw.Draw(im).text((x,y),text,fill=color,font=ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf',size))
def sheet(size,heading):
    im=Image.new('RGB',size,'#121b21')
    title(im,32,18,'KAVOK WORLD    /    CLAIRVAL',18,'#e3b676')
    title(im,30,46,heading,36,'#fff7eb')
    return im
def place(im,path,x,y,w,h):
    with Image.open(path) as pic:
        assert abs(pic.width/pic.height-w/h)<.015
        im.paste(pic.resize((w,h),Image.Resampling.LANCZOS),(x,y))
def save(im,key):
    im.save(root/(key+'.png'))
    im.thumbnail((975,925))
    im.save(root/(key+'-preview.png'))
form=sheet((1540,1360),'Lys et Orren   /   Sculpture des portraits')
game=sheet((1300,1000),'Portraits de dialogue   /   ASCII en jeu')
for i,header in enumerate(['Avant   /   E','Après   /   F','Trois quarts   /   F']):
    title(form,30+i*500,110,header)
for i,who in enumerate(['lys','orren']):
    for j,pose in enumerate(['E-front','F-front','F-angle']):
        place(form,root/f'{who}-{pose}.png',30+500*j,160+i*590,480,544)
    for j,src in enumerate([base/'mouth'/'jeu',root/'jeu']):
        x=30+630*i+310*j
        title(game,x,109,who.capitalize()+('   /   Avant' if not j else '   /   Après'),20)
        n='015' if not i else '017'
        place(game,src/(who+'-'+n+'.png'),x,151,300,320)
    title(game,30+i*630,510,who.capitalize()+'   /   Dialogue mobile',20)
    with Image.open(root/'jeu'/(who+'-mobile.png')) as pic:
        pic.thumbnail((600,408))
        game.paste(pic,(30+i*630+(610-pic.width)//2,562))
    target=root/(who+'-Clairval-F.zip')
    with ZipFile(target,'w',ZIP_DEFLATED,compresslevel=6) as z:
        for key in ['head.glb','body.glb']:z.write(Path('web/assets')/who/key,key)
        z.write('docs/ANATOMIE_CLAIRVAL.md','Notice.md')
    with ZipFile(target) as z:
        assert z.testzip() is None
        for key in ['head.glb','body.glb']:assert z.read(key)==(Path('web/assets')/who/key).read_bytes()
    print(target,target.stat().st_size)
save(form,'Sculpture-F')
save(game,'En-jeu-F')
