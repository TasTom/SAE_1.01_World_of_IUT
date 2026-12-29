from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from PIL import Image,ImageDraw,ImageFont
root=Path('output/playwright/clairval-continu')
out=root/'hero-peint'
def img(key):return Image.open(root/(key+'.png')).convert('RGB')
def board(path,items,n):
    w=items[0][1].width;h=items[0][1].height
    result=Image.new('RGB',((w+4)*n-4,(h+58)*((len(items)+n-1)//n)),(18,22,26))
    draw=ImageDraw.Draw(result)
    for j,(label,image) in enumerate(items):
        x=(j%n)*(w+4);y=(j//n)*(h+58)
        draw.text((x+24,y+13),label,font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',22),fill=(236,212,172))
        result.paste(image,(x,y+58))
    result.save(out/(path+'.png'))
board('Kavok-Avant-Apres',[(name,img(folder+'/face').crop((95,0,545,816))) for name,folder in [
  ('Avant  /  modèle D','heroM'),('Après  /  version peinte','Aurel'),('Avant  /  modèle D','heroF'),('Après  /  version peinte','Elane')]],2)
board('Kavok-Blender',[(name,img(folder+'/'+view).crop((89,56,551,815))) for name,folder,view in [
  ('Voyageur  /  face','Aurel','face'),('Éclaireuse  /  face','Elane','face'),('Voyageur  /  dos','Aurel','dos'),('Éclaireuse  /  dos','Elane','dos')]],2)
board('Kavok-ASCII',[(name,img(folder+'/heros').crop((0,88,1100,568))) for name,folder in [
  ('Avant  /  premier modèle Blender','hero-blender/final'),('Après  /  version peinte','hero-peint/final')]],1)
for key in ['Aurel','Elane']:
    with ZipFile(out/('Kavok-'+key+'.zip'),'w',ZIP_DEFLATED) as archive:
        for path in [root/key/('Kavok-'+key+'-12.glb'),root/key/('Kavok-'+key+'.blend'),
                     root/'mira-3d'/(key+'_body_00001_.png'),Path('docs/HERO_PAINTED.md')]:
            archive.write(path,path.name)
    with ZipFile(out/('Kavok-'+key+'.zip')) as archive:
        assert archive.testzip() is None and len(archive.namelist())==4
        print(key,archive.namelist())
