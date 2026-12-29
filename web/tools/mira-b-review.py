"""Comparison boards of real captures; no resampling of ASCII."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED

base=Path('output/playwright/clairval-continu/mira-b')
def board(name,panels,columns):
    font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',20)
    width=max(im.width for _,im in panels)+28
    height=max(im.height for _,im in panels)+66
    dest=Image.new('RGB',(width*columns,height*((len(panels)+columns-1)//columns)),(18,19,27))
    draw=ImageDraw.Draw(dest)
    for i,(label,im) in enumerate(panels):
        x,y=(i%columns)*width,(i//columns)*height
        draw.text((x+14,y+12),label,font=font,fill=(238,209,164))
        dest.paste(im,(x+(width-im.width)//2,y+49))
    dest.save(base/(name+'.png'))
def img(name):return Image.open(base/(name+'.png')).convert('RGB')
board('Mira-B-terrain',[(label,img(folder+'/personnages').crop((286,122,545,561)))
   for label,folder in [('Avant','../mira-studio'),('Corps articulé','terrain')]],2)
board('Mira-B-dialogue',[('Avant',img('avant/mira')),('Buste articulé',img('final/mira'))],1)
board('Mira-B-expressions',[(label,img('final/'+key)) for key,label in
   [('joy','Joie'),('anger','Colère'),('sadness','Tristesse'),('worry','Inquiétude')]],2)
board('Mira-B-studio',[('Corps   /   24 os',img('body-blender')),('Portrait   /   8 os et 6 expressions de base',img('head-blender'))],2)
with ZipFile(base/'Mira-B-GLB.zip','w',ZIP_DEFLATED) as pack:
    for name in ['body','head']:
        pack.write('web/assets/mira/'+name+'.glb','Mira-'+name+'.glb')
    pack.write('docs/MIRA_B.md','Mira.md')
