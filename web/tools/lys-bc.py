"""Isolated static vs layered dialogue proof. No changes to game assets."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import numpy as np, cv2, json, hashlib, sys, subprocess
base=Path('output/playwright/clairval-continu')
root=base/'lys-bc'
run=sys.argv[1]
out=root/run
out.mkdir(parents=True,exist_ok=True)
source=base/'mira-3d/lys_head_00001_.png'
line='Trois feuilles de lune suffiraient pour mes remèdes. Elles poussent dans les prés, les bois et le marais.'
script="import {speechTrack} from './web/src/gfx/expressive-busts.mjs'; console.log(JSON.stringify(speechTrack([process.argv[1]])))"
track=json.loads(subprocess.check_output(['node','--input-type=module','-e',script,line]))
src=np.array(Image.open(source).convert('RGB'))[:452,:626]
assert src.shape==(452,626,3)
def sm(x):
    x=np.clip(x,0,1)
    return x*x*(3-2*x)
def pulse(t,start,peak,end):
    return sm((t-start)/(peak-start))*sm((end-t)/(end-peak))
def phoneme(t):
    gap=rnd=0.
    for f in track['frames']:
        t0=f['end']-f['duration']
        w=max(0,min(f['end'],t+.046)-max(t0,t-.046))/.092
        gap+=w*dict(round=.71,open=1,soft=.45,closed=0)[f['shape']]
        rnd+=w*(f['shape']=='round')
    return gap,rnd
H,W=src.shape[:2]
Y,X=np.mgrid[:H,:W].astype('f')
def sample(im,x,y):
    return cv2.remap(im,x.astype('f'),y.astype('f'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def blend(bg,fg,mask):
    return bg+(fg-bg)*mask[...,None]
# An eye-socket underpainting revealed by upper lid motion.
eyeParams=[(264.4,198,21.7,2.1),(354.3,192,21.1,-2.2)]
mask=np.zeros((H,W),'u1')
for cx,cy,w,tilt in eyeParams:
    cv2.ellipse(mask,(int(cx),int(cy)),(29,18),0,0,360,255,-1)
    cv2.ellipse(mask,(int(cx),int(cy-6)),(30,11),0,0,360,255,-1)
skin=cv2.inpaint(src,mask,6,cv2.INPAINT_TELEA)
skin=cv2.GaussianBlur(skin,(0,0),2.3)
def eyes(im,blink,gaze,up,brow):
    for j,(cx,cy,w,tilt) in enumerate(eyeParams):
        a,b=int(cy)-44,int(cx)-38
        sl=np.s_[a:a+72,b:b+76]
        x=X[sl];y=Y[sl]
        u=(x-cx)/w
        v=y-cy-tilt*u
        side=j*2-1
        arch=np.maximum(0,1-u*u)**.61
        upper=-13*arch-.5
        lower=15*arch+.5
        edge=(1-blink)*upper+blink*(5*arch)
        # Iris motion is masked to the white: the eye corners stay put.
        zone=sm((v-upper+1)/4)*sm((lower+2-v)/4)*sm((1-abs(u))/.22)
        plane=sample(src,x-gaze*zone,y-up*zone)
        if blink>0:
            cover=sm((edge-v+1.4)/2.4)*sm((v+24)/7)*sm((1.40-abs(u))/.26)
            if blink>.83:cover=np.maximum(cover,sm((blink-.83)/.16)*sm((1.26-abs(u))/.22)*sm((21-abs(v))/4))
            tint=np.array([246,195,165]) if j==0 else np.array([250,201,174])
            softness=sm((1.29-abs(u))/.42)*sm((v+23)/8)
            basecolor=blend(skin[sl].astype('f'),tint,softness*.79)
            basecolor*=(1-.07*np.exp(-((v-edge+5)/6)**2))[...,None]
            lid=blend(plane.astype('f'),basecolor,cover)
            width=(1.1+1.4*arch+.45*side*u)
            lashes=sm((width+.75-abs(v-edge))/1.55)*sm((1.14-abs(u))/.13)
            lid=blend(lid,np.array([53.,26.,25.]),lashes)
            plane=blend(plane.astype('f'),lid,sm(blink/.29))
        baseface=sample(src,x,y+brow*sm((-v-17)/10)*sm((43+v)/10)*sm((1.48-abs(u))/.35))
        im[sl]=blend(baseface.astype('f'),plane.astype('f'),sm((v+27)/6))
    return im
def mouth(im,gap,rnd,smile):
    if gap+smile<.00001:return
    sl=np.s_[228:276,270:351]
    x=X[sl];y=Y[sl]
    effort=sm((37-abs(x-312))/14)*sm((21-abs(y-250))/8)
    dx=(x-312)/(1+effort*(smile*.10-rnd*.29))
    dy=y+smile*2.5*effort*(dx/21)**2
    center=250.7-.034*dx-.0062*dx**2
    v=dy-center; arch=np.maximum(0,1-(dx/20.2)**2)**.76
    top=-2.4*gap*arch;bottom=10.6*gap*arch
    basecolor=sample(src,dx+312,dy-np.where(v<0,top,bottom)*sm((20-abs(v))/10)).astype('f')
    mask=sm((v-top+.68)/1.2)*sm((bottom-v+.68)/1.2)*sm((20.5-abs(dx))/2.2)
    rel=(v-top)/np.maximum(bottom-top,.01)
    color=np.broadcast_to([74.,29.,36.],basecolor.shape).copy()
    tongue=sm((rel-.53)/.31)*sm((.99-rel)/.18)*np.exp(-(dx/13)**2)
    color=blend(color,np.array([195,90,88]),tongue)
    teeth=sm((gap-.42)/.43)*sm((.30-rel)/.15)*sm((rel+.03)/.12)*sm((16-abs(dx))/6)
    color=blend(color,np.array([248,213,181]),teeth)
    im[sl]=np.clip(blend(basecolor,color,mask*sm(gap/.13)),0,255)

def pose(frame):
    t=frame/24.
    gain=sm(t/.55)*sm((7.5-t)/.76)
    blink=max(pulse(t,1.89,2.0,2.16),pulse(t,5.60,5.708,5.88))
    gap,rnd=phoneme(t-.65)
    breath=np.sin(t*2.45)*gain
    nod=1.9*np.sin(t*2.65)+2.4*pulse(t,3.28,3.6,4.1)
    glance=gain*(-2.45*pulse(t,.65,.96,2.18)+2.6*pulse(t,2.82,3.23,4.85)-1.4*pulse(t,5.9,6.1,7.05))
    smile=.68*pulse(t,2.2,2.86,3.8)+pulse(t,5.85,6.55,7.46)
    im=eyes(src.copy(),blink,glance,-.9*breath,1.6*smile+.9*gap)
    mouth(im,gap,rnd,smile)
    # Separate depth masks for shoulders, head, loose braids and flowers.
    head=sm((328-Y)/76)
    torso=1-head
    plait=sm((abs(X-312)-61)/34)*sm((Y-191)/100)*sm((175-abs(X-312))/37)
    angle=gain*(.017*np.sin(t*1.35)+.016*pulse(t,2.3,3.4,5.15))
    moveX=(3.2*np.sin(1.42*t)+.72*glance)*gain
    drift=(Y-267)*angle
    xx=X-head*(moveX-drift)-plait*gain*(3.65*np.sin(t*2.3-Y*.012)+.52*moveX)
    yy=Y-head*(gain*nod+(X-312)*angle)-torso*(2.75*breath)-.94*gap*sm((Y-239)/30)*head
    xx-=.55*glance*np.exp(-((X-311)/81)**2-((Y-209)/78)**2)
    shifted=sample(im,xx,yy)
    # Isolate the foreground on the black FLUX plate, preserving pupils.
    matte=(shifted.max(2)<31).astype('u1')
    _,labels=cv2.connectedComponents(matte)
    bg=(labels==labels[0,0])|(labels==labels[-1,-1])|(labels==labels[280,256])|(labels==labels[280,373])
    bg&=matte>0
    alpha=cv2.GaussianBlur((~bg).astype('f'),(0,0),.83)
    pic=np.dstack([shifted,(255*alpha).astype('u1')])
    return pic[:384,132:492]
if __name__=='__main__':
    if 'preview' in sys.argv:
        for i in [0,29,45,47,48,50,85,146,157]:
            Image.fromarray(pose(i)).save(out/f'pose{i}.png')
    else:
        for part in range(3):
            folder=out/f'frames{part}';folder.mkdir(exist_ok=True)
            for i in range(60*part,60*part+60):
                Image.fromarray(pose(i)).save(folder/f'{i:03d}.png',compress_level=1)
            subprocess.run(['node','web/tools/skills/ascii-local/scripts/convert.mjs','--input-dir',str(folder),'--output',str(out/f'glyph{part}'),'--width','150','--height','96','--luma-gamma','.48','--color-gamma','.86','--python',sys.executable],check=True)
