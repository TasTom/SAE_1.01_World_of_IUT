from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import zipfile
base=Path('output/playwright/clairval-continu/anatomie')
def load(name):return Image.open(base/(name+'.png')).convert('RGB')
def board(name,rows):
    w=max(sum(i.width for i in pics) for _,pics in rows)
    h=sum(max(i.height for i in pics)+70 for _,pics in rows)
    sheet=Image.new('RGB',(w+40,h+20),'#161924')
    draw=ImageDraw.Draw(sheet)
    font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',26 if w>1100 else 21)
    y=0
    for title,pics in rows:
        draw.text((20,y+17),title,font=font,fill='#f4d6a0')
        x=20
        for im in pics:
            sheet.paste(im,(x,y+59));x+=im.width
        y+=max(i.height for i in pics)+70
    sheet.save(base/(name+'.png'))
    sheet.thumbnail((770,880))
    sheet.save(base/(name+'-check.png'))
ids=['lys','orren']
board('Sculptures',[(w.title()+'   /   Volumes sans texture et rendu final',
      [load(w+'-'+part+'-'+mode).resize((480,570),Image.Resampling.LANCZOS) for part in ('body','head') for mode in ('clay','front')]) for w in ids])
board('Pieces',[(w.title()+'   /   Support, visage, yeux, tenue et cheveux',[load(w+'-head-layers')]) for w in ids])
board('Gestes',[(w.title()+'   /   Repos et geste de métier',[load(w+'-body-'+mode) for mode in ['front','work']]) for w in ids])
board('Avant-apres',[(w.title()+'   /   Ancien portrait, nouveau regard et clignement',
    [load('../uv/jeu/'+w).crop((20,65,320,385)),load('jeu/'+w+'-002'),load('jeu/'+w+'-033')]) for w in ids])
board('Dialogues',[(w.title()+'   /   Avant et après',[load('../uv/jeu/'+w),load('jeu/'+w)]) for w in ids])
for w in ids:
    zipname=base/(w+'-anatomie.zip')
    with zipfile.ZipFile(zipname,'w',zipfile.ZIP_DEFLATED) as pack:
        pack.write('docs/ANATOMIE_CLAIRVAL.md','Notice.md')
        for part in ['body','head']:
            asset=Path('web/assets')/w/(part+'.glb')
            assert asset.read_bytes()==(base/'D'/w/asset.name).read_bytes()
            pack.write(asset,asset.name)
    with zipfile.ZipFile(zipname) as pack:assert pack.testzip() is None
    print(zipname,zipname.stat().st_size)
