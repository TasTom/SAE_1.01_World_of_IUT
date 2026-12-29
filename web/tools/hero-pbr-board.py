"""Build a reproducible test kit and same-camera photo comparisons."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from zipfile import ZipFile,ZIP_DEFLATED
import json
root=Path('output/playwright/clairval-continu')
out=root/'pbr-pilot'
key='Aurel'
def img(suffix,side):return Image.open(out/(key+suffix+'-'+side+'.png')).convert('RGB')
def board(path,items,n):
    w,h=items[0][1].size
    im=Image.new('RGB',((w+4)*n-4,(h+56)*((len(items)+n-1)//n)),(18,22,27))
    draw=ImageDraw.Draw(im)
    for i,(label,pic) in enumerate(items):
        x=i%n*(w+4);y=i//n*(h+56)
        draw.text((x+19,y+13),label,font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',20),fill=(241,216,171))
        im.paste(pic,(x,y+56))
    im.save(out/path)
board('Detourage-Pixal3D.png',[(title,img(s,view)) for view in ['face','relief'] for s,title in
    [('', 'Avant  /  fond presque noir'),('-clean','Après  /  silhouette détourée')]],2)
hd=(out/'Aurel-hd-relief.png').exists()
suffix='-hd' if hd else '-clean'
board('Controle-Pixal3D.png',[(title,img(suffix,view)) for title,view in [
    ('Face','face'),('Trois quarts','trois-quarts'),('Profil','profil'),('Dos','dos')]],2)
if hd:
    board('Details-Pixal3D.png',[(title,img(s,view)) for view in ['face','trois-quarts'] for s,title in
        [('-clean','Sans raffinement  /  PBR 2K'),('-hd','Raffinement 1 024  /  PBR 2K')]],2)
with ZipFile(out/'Kavok-pilote-ComfyUI-API.zip','w',ZIP_DEFLATED) as z:
    for s in (['-clean','-hd'] if hd else ['-clean']):
        file=out/(key+s+'-ComfyUI-API.json')
        graph=json.loads(file.read_text())
        z.write(file,file.name)
        for idx in ['1','2','3']:
            name=graph[idx]['inputs']['image']
            if 'input/'+name not in z.namelist():z.write(root/'mira-3d/input'/name,'input/'+name)
    z.write(out/'Aurel-masks.png','silhouettes.png')
    z.write('docs/HERO_PBR_PILOT.md','LIRE-MOI.md')
with ZipFile(out/'Kavok-pilote-ComfyUI-API.zip') as z:
    assert z.testzip() is None
    print(z.namelist())
