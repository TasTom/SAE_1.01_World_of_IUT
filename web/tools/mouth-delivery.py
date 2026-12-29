"""Build contact sheets from Blender and real isolated game captures."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from zipfile import ZipFile,ZIP_DEFLATED
root=Path('output/playwright/clairval-continu/anatomie/mouth')
def label(im,at,title,size=22,ink='#eddabc'):
    draw=ImageDraw.Draw(im)
    draw.text(at,title,fill=ink,font=ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf',size))
def panel(w,h,title):
    im=Image.new('RGB',(w,h),'#141b20')
    label(im,(30,19),'KAVOK WORLD     /     CLAIRVAL',17,'#c7a575')
    label(im,(28,45),title,35,'#fff5e9')
    return im
def place(im,path,x,y,w,h):
    with Image.open(path) as pic:
        assert abs(pic.width/pic.height-w/h)<.01
        im.paste(pic.resize((w,h),Image.Resampling.LANCZOS),(x,y))
def save(im,key):
    im.save(root/(key+'.png'))
    im.thumbnail((920,800))
    im.save(root/(key+'-preview.png'))
detail=panel(1580,1196,'Lys et Orren   /   Les mouvements de la bouche')
game=panel(1296,855,'Portraits de dialogue   /   Rendu ASCII en jeu')
for index,who in enumerate(['lys','orren']):
    y=112+index*533
    label(detail,(30,y),who.capitalize(),26)
    place(detail,root/(who+'-portrait.png'),30,y+52,414,467)
    for i,(ref,title) in enumerate([('rest','Repos'),('open','Ouverture'),('round','Son « ou »'),('smile','Sourire'),('angle','Trois quarts'),('dental','Dents et langue isolées')]):
        x=467+363*(i%3);top=y+15+(i//3)*258
        label(detail,(x,top),title,19)
        place(detail,root/(who+'-'+ref+'.png'),x,top+34,352,214)
    n='015' if who=='lys' else '017'
    for j,src in enumerate([root.parent/'jeu',root/'jeu']):
        x=30+index*630+j*308
        label(game,(x,112),who.capitalize()+('   /   Avant' if not j else '   /   Après'),20)
        place(game,src/(who+'-'+n+'.png'),x,155,300,320)
    label(game,(30+630*index,505),who.capitalize()+'   /   Parole en mouvement',20)
    for k,frame in enumerate(['000','001','010','014','017','020','026','034']):
        path=root/'jeu'/(who+'-'+frame+'.png')
        with Image.open(path) as pic:
            crop=pic.crop((109,160,185,225))
            game.paste(crop.resize((148,127),Image.Resampling.NEAREST),(30+630*index+153*(k%4),550+132*(k//4)))
    target=root/(who+'-Clairval-E.zip')
    with ZipFile(target,'w',ZIP_DEFLATED,compresslevel=6) as z:
        for model in ['head.glb','body.glb']:z.write(Path('web/assets')/who/model,model)
        z.write('docs/ANATOMIE_CLAIRVAL.md','Notice.md')
    with ZipFile(target) as z:
        assert z.testzip() is None
        for model in ['head.glb','body.glb']:assert z.read(model)==(Path('web/assets')/who/model).read_bytes()
    print(target,target.stat().st_size)
save(detail,'Bouches-3D')
save(game,'Dialogues-ASCII')
