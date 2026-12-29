"""Bake adaptive RGB/ASCII patches, not bitmaps, for the Lys dialogue canvas."""
import runpy,sys,hashlib,json,cv2
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import numpy as np
cfg=runpy.run_path('web/tools/lys-density.py')
base,zones,contrast,table,values=[cfg[k] for k in ('base','zones','contrast','table','values')]
out=base/'lys-live'
out.mkdir(exist_ok=True)
source=base/'lys-dialogue-2d'/'Lys-anime.png'
neutral=np.array(Image.open(source).convert('RGB')).astype('f')
Y,X=np.mgrid[0:1088,0:960].astype('f')
def smooth(t):
    a=np.clip(t,0,1)
    return a*a*(3-2*a)
def mix(a,b,t):
    return a+(b-a)*t[...,None]
def sample(src,x,y):
    return cv2.remap(src,x.astype('f'),y.astype('f'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
def png(src):
    return Image.fromarray(np.clip(src,0,255).astype('u1'))
def cards(poses):
    sheet=Image.new('RGB',(4*396,2*378),'#0c141b')
    draw=ImageDraw.Draw(sheet)
    for i,(key,img) in enumerate(poses.items()):
        x=i%4*396;y=i//4*378
        sheet.paste(png(img).crop((293,294,677,638)),(x+6,y+28))
        draw.text((x+6,y+3),key,font=ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf',17),fill='#edc481')
    sheet.save(out/'references.png')

names=['calm','joy','anger','sadness','worry','surprise','suspicion','laugh']
files={name:base/'mira-3d'/('Lys01_emotion_'+name+'_00001_.png') for name in names}
files['calm']=source
raw={m:np.array(Image.open(p).convert('RGB')).astype('f') for m,p in files.items() if p.exists()}
if 'study' in sys.argv:
    print(list(raw));cards(raw);sys.exit()
assert list(raw)==names
# mouth x, y, half width, corner lift, existing half-opening, eye height
marks={
    'calm':(486,595,62,11,0,434),
    'joy':(492,590,72,19,6,436),
    'anger':(492,600,56,-15,0,439),
    'sadness':(488,597,55,-6,0,443),
    'worry':(492,603,54,-13,6,433),
    'surprise':(489,617,25,0,18,442),
    'suspicion':(493,586,50,-13,0,434),
    'laugh':(485,601,82,29,27,434)
}
def face(name):
    if name=='calm':return neutral
    # Fixed exterior even if an edit subtly shifted the hair or collar.
    r=np.hypot((X-486)/198,(Y-431)/139)
    lower=np.hypot((X-486)/137,(Y-573)/133)
    alpha=np.maximum(smooth((1.09-r)/.22),smooth((.97-lower)/.18))
    alpha*=smooth((Y-290)/41)*smooth((694-Y)/39)
    return mix(neutral,raw[name],alpha)

def eyes(src,name,pose):
    if name=='laugh':return src
    im=src.copy()
    cy=marks[name][-1]
    for cx,sgn in [(388,-1),(584,1)]:
        cut=np.s_[cy-66:cy+66,cx-83:cx+83]
        x,y=X[cut],Y[cut]
        u=(x-cx)/51
        arch=np.maximum(0,1-u*u)**.62
        top=cy+10-6*sgn*u-(34 if name=='surprise' else 29)*arch
        bottom=cy+9-6*sgn*u+14*arch
        if pose in ('left','right'):
            area=smooth((1-abs(u))/.26)*smooth((y-top)/6)*smooth((bottom-y)/5)
            im[cut]=sample(src,x+area*(4.4 if pose=='left' else -4.4),y)
        else:
            blink=1 if pose=='closed' else .57
            stroke=top+blink*(cy+12-6*sgn*u+3*arch-top)
            skin=sample(src,x,cy+49+(y-cy)*.09)
            tint=np.array([242,191,164])
            color=mix(skin,tint,.73+0*x)
            color=mix(color,np.array([192,120,104]),.25*np.exp(-((y-stroke+8)/7)**2))
            edge=smooth((y-cy+43)/12)*smooth((cy+48-y)/12)*smooth((1.50-abs(u))/.27)
            if pose=='half':edge*=smooth((stroke+1-y)/3)
            line=smooth((3.4-abs(y-stroke))/1.5)*smooth((1.18-abs(u))/.2)
            im[cut]=mix(mix(src[cut],color,edge),np.array([46,23,23]),line)
    return im

def speak(src,name,pose):
    cx,cy,r,lift,old,_=marks[name]
    im=src.copy()
    cut=np.s_[522:687,355:620]
    x,y=X[cut],Y[cut]
    v=y-cy
    mask=smooth((r+32-abs(x-cx))/28)*smooth((69-abs(v))/26)
    dx=(x-cx)/(1-mask*(.21 if pose=='round' else .01))
    arch=np.maximum(0,1-(dx/r)**2)**.72
    line=cy-lift*(dx/r)**2
    size={'soft':.36,'round':.72,'open':1}[pose]*(21 if old<10 else 13)
    # Expand existing openings instead of painting over teeth on a smile.
    if old>=4:
        vy=y-(y-line)*mask*arch*(size/(2*old+size))
        im[cut]=sample(src,cx+dx,vy)
    else:
        a,b=-size*.22*arch,size*.78*arch
        dy=y-line
        color=sample(src,cx+dx,y-np.where(dy<0,a,b)*smooth((49-abs(dy))/22))
        h=(dy-a)/np.maximum(.01,b-a)
        room=np.broadcast_to([72.,28.,37.],color.shape)
        room=mix(room,np.array([180,81,84]),smooth((h-.54)/.36)*arch)
        room=mix(room,np.array([241,211,184]),smooth((size-10)/9)*smooth((.27-h)/.12)*smooth((.86-abs(dx/r))/.32))
        area=smooth((dy-a+1.4)/2.4)*smooth((b-dy+1.4)/2.4)*smooth((r-abs(dx))/5)
        im[cut]=mix(color,room,area)
    return im

def pack(img,rect):
    # Match the tested C sampler exactly, then keep one density per tile.
    small=png(img[::2,::2]).resize((480,512),Image.Resampling.LANCZOS)
    x0,y0,x1,y1=rect
    zone=zones[y0:y1,x0:x1]
    buf=np.zeros((y1-y0,x1-x0,9,4),'u1')
    for k in range(1,4):
        chars,colors=values(small,k)
        cells=np.dstack((chars,colors)).reshape(96,k,150,k,4).transpose(0,2,1,3,4)
        view=cells[y0:y1,x0:x1].reshape(*zone.shape,k*k,4)
        buf[zone==k,:k*k]=view[zone==k]
    return buf[np.arange(9)<(zone**2)[...,None]].tobytes()
shapes={m:face(m) for m in names}
cards(shapes)
data=bytearray(b'LYS1')
data+=np.rint(np.clip(table[2][32:127],0,1)*255).astype('u1').tobytes()
data+=zones.astype('u1').tobytes()
data+=np.rint(contrast*200).astype('u1').tobytes()
data+=pack(neutral,(0,0,150,96))
for name,art in shapes.items():
    data+=pack(art,(41,24,111,65))
    for pose in ('half','closed','left','right'):
        data+=pack(eyes(art,name,pose),(44,29,108,45))
    for pose in ('open','soft','round'):
        data+=pack(speak(art,name,pose),(55,46,97,61))
(out/'dialogue.bin').write_bytes(data)
print('ASCII bytes:',len(data))
manifest={k:hashlib.sha256(p.read_bytes()).hexdigest() for k,p in files.items()}
(out/'references.json').write_text(json.dumps(manifest,indent=2))
