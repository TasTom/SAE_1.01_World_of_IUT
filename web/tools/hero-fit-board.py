"""Compare the same field camera, without retouching any game pixels."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
root=Path('output/playwright/clairval-continu')
out=root/'visage-final'
def sheet(filename,rows,box):
    l,t,r,b=box
    w,h=r-l,b-t
    image=Image.new('RGB',(w,len(rows)*(h+52)),(23,25,30))
    draw=ImageDraw.Draw(image)
    font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',22)
    for i,(folder,key,label) in enumerate(rows):
        y=i*(h+52)
        im=Image.open(root/folder/(key+'.png'))
        assert im.size==(1100,680)
        draw.text((21,y+9),label,fill=(240,217,177),font=font)
        image.paste(im.crop(box),(0,y+52))
    image.save(out/filename)
sheet('Visages-Kavok.png',[('visage-avant','face-0','Avant   /   Visages des mannequins'),('visage-final','face-0','Après   /   Aurel et Élane en jeu')],(42,85,1058,554))
sheet('Raccord-Kavok.png',[('visage-avant','face-2','Avant   /   Profil sans manteau'),('visage-final','face-2','Après   /   Cou articulé et col ajusté'),('visage-final','face-4','En course   /   Mouvement de la tête et des épaules')],(95,91,1005,548))
sheet('Coupes-Kavok.png',[('visage-avant','dress','Avant   /   Tenues sans manteau ni ceinture'),('visage-final','dress','Après   /   Coupe droite et bottes hautes, puis coupe ample et bottes basses')],(0,76,1100,561))
