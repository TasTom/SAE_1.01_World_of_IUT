"""B and C from Lys's new, full-resolution frontal painting."""
import numpy as np, cv2,runpy,sys,subprocess
from PIL import Image
cfg=runpy.run_path('web/tools/lys-bc.py')
base,root,out,sm,pulse,phoneme,blend=[cfg[k] for k in ('base','root','out','sm','pulse','phoneme','blend')]
source=base/'lys-dialogue-2d'/'Lys-anime.png'
src=np.array(Image.open(source)).astype('f')
def pose(i):
    t=i/24
    live=sm(t/.58)*sm((7.5-t)/.86)
    breath=np.sin(t*2.14)*live
    close=max(pulse(t,1.89,2,2.16),pulse(t,5.6,5.708,5.88))
    gap,rnd=phoneme(t-.65)
    gaze=live*(-4.5*pulse(t,.75,1.1,2.12)+4.8*pulse(t,2.91,3.28,4.96)-2.1*pulse(t,5.82,6.2,7.4))
    smile=.33*pulse(t,.55,1.13,2.31)+.93*pulse(t,5.9,6.58,7.49)
    art=src.copy()
    def sample(x,y):
        return cv2.remap(src,x.astype('f'),y.astype('f'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    for cx,sgn in [(388,-1),(584,1)]:
        sl=np.s_[325:500,cx-83:cx+83]
        y,x=np.mgrid[sl].astype('f')
        u=(x-cx)/50
        arch=np.maximum(0,1-u*u)**.60
        edge=443-6*sgn*u
        upper=edge-28*arch
        lower=edge+14*arch
        cover=sm((1-abs(u))/.19)*sm((y-upper)/6)*sm((lower-y)/5)
        brow=sm((406-y)/20)*sm((y-326)/30)*sm((1.37-abs(u))/.31)
        im=sample(x-gaze*cover,y+1.7*breath*cover+brow*(3.6*smile+1.8*gap))
        if close:
            lid=upper+close*34*arch
            skin=sample(x,480+np.clip((y-434)*.13,-3,7))
            tint=np.array([241,194,169])
            col=blend(skin,tint,.74+0*x)
            col=blend(col,np.array([202,134,111]),.24*np.exp(-((y-lid+7)/7)**2))
            area=sm((y-393)/13)*sm((480-y)/12)*sm((1.53-abs(u))/.26)
            mask=np.maximum(sm((lid+1-y)/4),sm((close-.77)/.22))
            im=blend(im,col,mask*area*sm(close/.23))
            curve=lid-2*np.maximum(0,sgn*u-.66)
            lash=sm((3.4-abs(y-curve))/1.58)*sm((1.15-abs(u))/.18)*sm(close/.29)
            im=blend(im,np.array([50,25,25]),lash)
        art[sl]=im
    sl=np.s_[545:646,391:588]
    y,x=np.mgrid[sl].astype('f')
    fade=sm((95-abs(x-486))/32)*sm((49-abs(y-593))/15)
    dx=(x-486)/(1+fade*(smile*.055-rnd*.168))
    dy=y+smile*fade*(dx/61)**2*4
    center=595.5-.0034*dx*dx-.027*dx
    v=dy-center
    arch=np.maximum(0,1-(dx/62)**2)**.86
    a,b=-5.8*gap*arch,20.8*gap*arch
    im=sample(dx+486,dy-np.where(v<0,a,b)*sm((49-abs(v))/24))
    height=(v-a)/np.maximum(b-a,.01)
    interior=np.broadcast_to([74.,30.,36.],im.shape).copy()
    interior=blend(interior,np.array([190,96,96]),sm((height-.56)/.33)*np.exp(-(dx/34)**2))
    interior=blend(interior,np.array([255,227,196]),sm((gap-.45)/.39)*sm((.32-height)/.12)*sm((51-abs(dx))/14))
    cut=sm((v-a+1)/2)*sm((b-v+1)/2)*sm((62-abs(dx))/5)*sm(gap/.1)
    art[sl]=blend(im,interior,cut)
    y,x=np.mgrid[0:1088:2,0:960:2].astype('f')
    head=sm((826-y)/183)
    hair=sm((abs(x-483)-104)/70)*sm((y-460)/214)*sm((349-abs(x-483))/91)
    angle=live*(.013*np.sin(t*1.4)+.008*pulse(t,2.25,3.15,4.7))
    rx=live*5.2*np.sin(t*1.32)+(y-580)*angle
    ry=live*3.7*np.sin(t*2.71)+5.4*pulse(t,3.3,3.6,4.1)-(x-486)*angle
    xx=x-head*rx-hair*(live*6*np.sin(t*2.2-y*.006)+.4*rx)
    yy=y-head*ry-(1-head)*6*breath-2.7*gap*sm((y-575)/73)*head
    im=cv2.remap(art,xx.astype('f'),yy.astype('f'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    return Image.fromarray(np.clip(im,0,255).astype('u1')).resize((480,512),Image.Resampling.LANCZOS)
if __name__=='__main__':
    if 'preview' in sys.argv:
        for i in [0,48,85,146]:pose(i).save(out/f'pose{i}.png')
    else:
        for k in range(3):
            folder=out/f'frames{k}'
            folder.mkdir(exist_ok=True)
            for i in range(60*k,60*k+60):pose(i).save(folder/f'{i:03d}.png',compress_level=1)
            subprocess.run(['node','web/tools/skills/ascii-local/scripts/convert.mjs','--input-dir',str(folder),'--output',str(out/f'glyph{k}'),'--width','150','--height','96','--luma-gamma','.48','--color-gamma','.86','--python',sys.executable],check=True)
