"""Compare actual browser screenshots, without changing their ASCII grid."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path('output/playwright/clairval-continu')
out = root/'mira-3d'
font = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',21)

def board(name,images,columns=2):
    width = max(im.width for _,im in images)+24
    height = max(im.height for _,im in images)+62
    sheet = Image.new('RGB',(width*columns,height*((len(images)+columns-1)//columns)),(20,18,26))
    draw = ImageDraw.Draw(sheet)
    for i,(label,im) in enumerate(images):
        x = width*(i%columns)+12
        y = height*(i//columns)
        draw.text((x,y+9),label,font=font,fill=(241,218,174))
        sheet.paste(im,(x,y+46))
    sheet.save(out/(name+'.png'))

board('Mira-terrain',[(label,Image.open(root/folder/'personnages.png').crop((290,115,552,575)))
                      for label,folder in [('Avant','modeles-livraison'),('Après','mira-studio')]])
if (root/'mira-dialogue'/'mobile.png').exists():
    board('Mira-conversation',[(label,Image.open(root/folder/'mira.png'))
                               for label,folder in [('Avant','expressions-final'),('Après','mira-dialogue')]],1)
    board('Mira-humeurs',[(label,Image.open(root/'mira-dialogue'/(key+'.png')))
                          for label,key in [('Joie','joy'),('Colère','anger'),('Tristesse','sadness'),('Inquiétude','worry')]])
