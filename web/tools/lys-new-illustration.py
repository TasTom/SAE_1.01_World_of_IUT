"""Rebalance the eye landmarks in the two standalone FLUX plates."""
from pathlib import Path
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
from scipy.interpolate import PchipInterpolator
import hashlib,json
base=Path('output/playwright/clairval-continu')
out=base/'lys-dialogue-2d'
out.mkdir(exist_ok=True)
def sm(x):
    x=np.clip(x,0,1)
    return x*x*(3-2*x)
def render(seed):
    source=base/f'mira-3d/Lys_dialogue_face_{seed}_00001_.png'
    im=np.array(Image.open(source).convert('RGB'))
    y,x=np.mgrid[:1088,:960].astype('f')
    anime=seed==276122
    if anime:
        # Upper lash, pupil and lower lid are matched independently.
        left,right=388,584
        yout=[285,374,403,414,434,457,475,546,590,690,810]
        yl=[285,380,408,418,438,462,480,548,592,693,810]
        yr=[285,366,398,410,430,455,471,544,587,687,810]
        mid=486
    else:
        left,right=401,568
        yout=[275,348,375,387,400,419,440,510,625]
        yl=[275,351,377,389,402,421,442,510,625]
        yr=[275,345,373,385,398,417,438,510,625]
        mid=484.5
    coords=np.clip(np.arange(1088),yout[0],yout[-1])
    l=(PchipInterpolator(yout,yl)(coords)-coords)[:,None]
    r=(PchipInterpolator(yout,yr)(coords)-coords)[:,None]
    grad=sm((x-left)/(right-left))
    mask=sm((292-abs(x-mid))/124.)
    sy=y+(l*(1-grad)+r*grad)*mask
    # Retain the original jawline and skew the central axis very gently.
    if anime:
        sx=x+sm((y-465)/215)*sm((812-y)/105)*sm((258-abs(x-mid))/118)*6
        # Match the distances to the tear ducts, without mirroring light.
        sx+=np.sign(x-mid)*sm((88-abs(x-mid))/30)*sm((abs(x-mid)-19)/31)*sm((69-abs(y-434))/29)*.9
    else:sx=x
    warped=cv2.remap(im,sx.astype('f'),sy.astype('f'),cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
    assert np.array_equal(warped[:yout[0]],im[:yout[0]])
    assert np.array_equal(warped[820:],im[820:])
    assert np.max(abs(sy-y))<10
    name='Lys-anime' if anime else 'Lys-aquarelle'
    Image.fromarray(warped).save(out/(name+'.png'))
    return Image.fromarray(warped),dict(seed=seed,sourceHash=hashlib.sha256(source.read_bytes()).hexdigest(),targetY=yout,left=yl,right=yr)
anime,a=render(276122)
paint,b=render(276121)
(out/'origins.json').write_text(json.dumps([a,b],indent=2))
board=Image.new('RGB',(1336,872),'#0c171d')
draw=ImageDraw.Draw(board)
def title(x,y,t,sz,ink='#f6dfb9'):
    draw.text((x,y),t,font=ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf',sz),fill=ink)
title(30,18,'KAVOK WORLD   /   LYS, HERBORISTE DE CLAIRVAL',19,'#cda96c')
for x,art,label in [(30,anime,'01   /   Anime'),(682,paint,'02   /   Aquarelle')]:
    title(x,51,label,26)
    board.paste(art.resize((624,707),Image.Resampling.LANCZOS),(x,103))
title(30,827,'FLUX.3 Klein     /     Études de portrait en 2D',17,'#c1cdcc')
board.save(out/'Lys-deux-portraits.png')
eyes=anime.crop((300,345,672,490)).resize((1116,435),Image.Resampling.LANCZOS)
eyes.save(out/'yeux.png')
