"""Compare unretouched screenshots at equal scale and with identical framing."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
root=Path('output/playwright/clairval-continu')
out=root/'appuis-final'
font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',23)
text=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',19)
bg=(18,22,27)
gold=(246,217,170)
board=Image.new('RGB',(1100,1032),bg)
draw=ImageDraw.Draw(board)
for i,(name,title,desc) in enumerate([
    ('avant-appuis','Avant','Pose de garde au repos'),
    ('appuis-final','Après','Buste redressé et appuis stabilisés')]):
    im=Image.open(root/name/'posture.png')
    assert im.size==(1100,680)
    y=i*516
    draw.text((24,y+10),title,font=font,fill=gold)
    draw.text((132,y+13),desc,font=text,fill=(224,231,233))
    board.paste(im.crop((0,81,1100,547)),(0,y+50))
board.save(out/'Kavok-posture-avant-apres.png')
image=Image.open(out/'kit.png')
sheet=Image.new('RGB',(1100,536),bg)
draw=ImageDraw.Draw(sheet)
for i,caption in enumerate(['Manches courtes','Manteau et fourreau','Arc et chemise','Carquois et épaulières']):
    draw.text((137+275*i,27),caption,anchor='mm',font=text,fill=gold)
sheet.paste(image.crop((0,78,1100,560)),(0,54))
sheet.save(out/'Kavok-couches.png')
