"""Offline preparation of adaptive ASCII face patches for Mira and Orren."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import sys,runpy,json,hashlib,cv2,numpy as np
cfg=runpy.run_path('web/tools/lys-density.py')
base=cfg['base']
root=base/'duo-live'
names=['calm','joy','anger','sadness','worry','surprise','suspicion','laugh']
root.mkdir(exist_ok=True)
Y,X=np.mgrid[0:1088,0:960].astype('f')
def png(src):
    return Image.fromarray(np.clip(src,0,255).astype('u1'))
def smooth(t):
    a=np.clip(t,0,1)
    return a*a*(3-2*a)
def mix(a,b,t):
    return a+(b-a)*t[...,None]
def remap(src,x,y):
    return cv2.remap(src,x.astype('f'),y.astype('f'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)

def contact(raw,path,grid=False):
    im=Image.new('RGB',(4*396,2*414),'#0c141b')
    draw=ImageDraw.Draw(im,'RGBA')
    for i,(key,img) in enumerate(raw.items()):
        x=i%4*396+6;y=i//4*414+31
        im.paste(png(img).crop((298,287,682,660)),(x,y))
        draw.text((x,y-26),key,font=ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf',17),fill='#edc481')
        if grid:
            for yy in range(300,660,20):
                v=y+yy-287
                draw.line((x,v,x+383,v),fill=(116,237,255,65))
                draw.text((x+3,v),str(yy),fill='#ffffff')
            for xx in range(320,681,40):
                u=x+xx-298
                draw.line((u,y,u,y+372),fill=(116,237,255,44))
                draw.text((u,y+212),str(xx),fill='#ffffff')
    im.save(path)

# Mouth centre, half-width, lift at corners, half-gap, vertical reference
# for each eye. These are measured per portrait, not shared with Lys.
marks={
 'mira':{
    'calm':(495,610,62,16,0,456,456),
    'joy':(495,609,73,28,8,456,456),
    'anger':(495,621,57,-7,0,470,472),
    'sadness':(495,615,58,-12,0,460,461),
    'worry':(495,621,52,-6,5,460,458),
    'surprise':(496,621,28,0,11,466,466),
    'suspicion':(498,617,58,-13,0,472,465),
    'laugh':(500,599,93,38,30,458,458)},
 'orren':{
    'calm':(490,563,68,-5,0,402,396),
    'joy':(488,557,92,30,12,400,392),
    'anger':(489,563,65,-17,0,407,398),
    'sadness':(489,568,63,-17,0,405,403),
    'worry':(495,577,63,-7,7,405,399),
    'surprise':(498,584,65,-8,12,408,405),
    'suspicion':(490,563,68,-5,0,405,400),
    'laugh':(496,559,98,40,32,399,399)}
}
class Actor:
    def __init__(self,who):
        self.who=who
        self.out=root/who
        self.out.mkdir(exist_ok=True)
        self.mira=who=='mira'
        self.paths={m:base/'mira-3d'/f'{who}01_face_{m}_00001_.png' for m in names}
        self.raw={m:np.array(Image.open(p).convert('RGB')).astype('f') for m,p in self.paths.items() if p.exists()}
        if not self.mira and 'surprise' in self.raw:
            self.paths['surprise2']=base/'mira-3d/orren01_face_surprise2_00001_.png'
            extra=np.array(Image.open(self.paths['surprise2']).convert('RGB')).astype('f')
            dx=X-498;dy=Y-584
            lower=smooth((Y-478)/52)*smooth((148-abs(dx))/55)
            weight=smooth((103-abs(dy))/49)*smooth((112-abs(dx))/46)
            extra=remap(extra,X+weight*.11*dx,Y+weight*(.52*dy+13))
            self.raw['surprise']=mix(self.raw['surprise'],extra,lower)
            if 'suspicion' in self.raw:
                self.raw['suspicion']=mix(self.raw['suspicion'],self.raw['calm'],smooth((Y-479)/46))
        self.marks=marks[who]
        self.eyes=(405,584) if self.mira else (405,575)
        self.rects=([43,27,112,65],[46,33,109,47],[56,48,99,63]) if self.mira else ([42,24,112,62],[46,28,108,42],[53,43,100,60])
        self.center=495 if self.mira else 490
        self.eyeline=456 if self.mira else 399
        self.mouthline=608 if self.mira else 567
        e=cfg['ellipse']
        shape=e(self.center,self.eyeline+18,188,241)
        detail=(shape<1.2)|(e(self.center,794,148,221)<1)
        if self.mira:detail|=e(494,326,85,129)<1
        else:detail|=e(486,219,210,101)<1
        focus=(e(self.eyes[0],self.eyeline,85,65)<1)|(e(self.eyes[1],self.eyeline,85,65)<1)
        focus|=(e(self.center,self.mouthline,104,66)<1)|(e(self.center,self.eyeline+82,57,50)<1)
        focus|=(abs(shape-1)<.13)&(cfg['Y']>self.eyeline-10)
        self.zones=np.where(focus,3,np.where(detail,2,1)).astype('u1')
        self.contrast=cv2.GaussianBlur(np.where(self.zones==1,1.16,.74).astype('f'),(0,0),2.1)
    def adjust(self,m):
        src=self.raw[m]
        yl,yr=self.marks[m][-2:]
        xx=X.copy();yy=Y.copy()
        # Keep paired pupils on a shared horizontal axis. Preserve voluntary
        # eyebrow asymmetry for the skeptical expression.
        target=self.eyeline
        for i,cx in enumerate(self.eyes):
            s=2*i-1
            cy=(yl+yr)/2
            fade=smooth((108-abs(X-cx))/49)*smooth((100-abs(Y-target))/60)
            yy+=fade*((yl,yr)[i]-target)
            if not self.mira and m!='laugh':
                # Treat the whole opening and its iris as a pair. Leave
                # the nasal bridge and the frame of the goggles untouched.
                shift={'calm':(5.5,6.),'joy':(4.,6.),'anger':(3.,5.),'sadness':(5.,3.)}
                iris=smooth((42-abs(X-cx))/18)*smooth((21-abs(Y-target))/9)
                xx-=s*shift.get(m,(2,3))[i]*iris
        return remap(src,xx,yy)
    def compose(self):
        self.art={'calm':self.adjust('calm')}
        for mood in self.raw:
            if mood=='calm':continue
            panel=self.adjust(mood)
            # Keep the silhouette, jewelry, beard edges and shoulder fabric
            # fixed during changes of emotion.
            around=np.hypot((X-self.center)/171,(Y-self.eyeline+17)/(106 if self.mira else 92))
            lower=np.hypot((X-self.center)/130,(Y-self.mouthline)/90)
            mask=np.maximum(smooth((1.13-around)/.24),smooth((1.16-lower)/.30))
            if self.mira:
                mask*=1-smooth((419-Y)/23)*smooth((45-abs(X-494))/23)
            else:
                mask*=smooth((Y-298)/29)
            self.art[mood]=mix(self.art['calm'],panel,mask)
    def gaze(self,m,pose):
        src=self.art[m]
        if m=='laugh':return src
        result=src.copy()
        cy=self.eyeline
        for i,cx in enumerate(self.eyes):
            s=2*i-1
            region=np.s_[cy-64:cy+64,cx-84:cx+84]
            x,y=X[region],Y[region]
            w=54 if self.mira else 44
            u=(x-cx)/w
            arch=np.maximum(0,1-u*u)**.68
            top=cy+4-5*s*u-(23 if self.mira else 16)*arch
            bottom=cy+4-5*s*u+(17 if self.mira else 12)*arch
            if m in ('worry','surprise'):top-=7*arch
            if pose in ['left','right']:
                shift=smooth((1-abs(u))/.28)*smooth((y-top)/6)*smooth((bottom-y)/5)
                result[region]=remap(src,x+shift*(4.1 if pose=='left' else -4.1),y)
                continue
            shut=pose=='closed'
            line=cy+6-4*s*u+5*arch
            if not shut:line=top+.59*(line-top)
            outer=1.54 if self.mira else 1.32
            topMargin=(59 if m=='surprise' else 46) if self.mira else (40 if m=='surprise' else 24)
            edge=smooth((outer-abs(u))/.28)*smooth((y-cy+topMargin)/10)*smooth((cy+(45 if self.mira else 33)-y)/10)
            if not shut:edge*=smooth((line+2-y)/4)
            dermis=remap(src,x,cy+40+(y-cy)*.1)
            tint=np.array([232,169,146] if self.mira else [172,102,73])
            col=mix(cv2.GaussianBlur(dermis,(0,0),4),tint,.52+0*x)
            col*=1-.16*np.exp(-((y-line+8)/9)**2)[...,None]
            ink=np.array([39,21,23] if self.mira else [63,31,21])
            weight=3.6 if self.mira else 2.5
            lash=smooth((weight-abs(y-line))/1.7)*smooth((1.18-abs(u))/.17)
            if self.mira:
                # Preserve the hand-drawn lash fans, including their taper.
                # Flatten the raised laughter arc and seat it on this lid.
                lashY=440+12*u*u
                ref=remap(self.art['laugh'],x+3,lashY+(y-line)*1.27)
                opacity=smooth((176-ref[:,:,1])/123)*smooth((1.29-abs(u))/.25)*smooth((19-abs(y-line))/9)
                lash=np.maximum(opacity,lash*.62)
                ink=ref*.81+ink*.19
                col=mix(col,np.array([146,77,66]),.24*np.exp(-((y-line+18-6*u*u)/2.1)**2)*arch)
            else:
                # Keep the brow intact even with Orren's narrow lids.
                lash*=smooth((1.08-abs(u))/.24)
                col=mix(col,np.array([93,51,36]),.30*np.exp(-((y-line+8)/2.2)**2)*arch)
            result[region]=mix(mix(src[region],col,edge),ink,lash)
        return result
    def lips(self,m,pose):
        src=self.art[m]
        cx,cy,w,lift,gap,_,_=self.marks[m]
        region=np.s_[cy-74:cy+78,cx-128:cx+128]
        x,y=X[region],Y[region]
        mask=smooth((w+30-abs(x-cx))/28)*smooth((67-abs(y-cy))/25)
        dx=(x-cx)/(1-mask*((.21 if self.mira else .12) if pose=='round' else .008))
        arch=np.maximum(0,1-(dx/w)**2)**.75
        line=cy-lift*(dx/w)**2
        if not self.mira:line-=.052*dx
        size={'soft':.36,'round':.74,'open':1}[pose]*(21 if gap<10 else 14)
        if gap>=4:
            offset=y-line
            amount=min(.45*size,.68*gap)*np.tanh(offset/max(gap,6))*smooth((46-abs(offset))/23)
            if self.mira:amount=.45*size*np.tanh(offset/max(gap,6))*smooth((46-abs(offset))/23)
            color=remap(src,cx+dx,y-amount*arch*mask)
        else:
            v=y-line
            a,b=-.20*size*arch,.80*size*arch
            color=remap(src,cx+dx,y-np.where(v<0,a,b)*smooth((51-abs(v))/24))
            h=(v-a)/np.maximum(.01,b-a)
            cavity=np.broadcast_to([66.,25.,32.],color.shape)
            cavity=mix(cavity,np.array([181,78,83]),smooth((h-.54)/.38)*arch)
            tooth=smooth((size-10)/9)*smooth((.29-h)/.14)*smooth((.85-abs(dx/w))/.33)
            cavity=mix(cavity,np.array([244,212,182]),tooth)
            area=smooth((v-a+1.3)/2.5)*smooth((b-v+1.3)/2.5)*smooth((w-abs(dx))/6)
            color=mix(color,cavity,area)
        im=src.copy();im[region]=color
        return im
    def pack(self,img,rect):
        small=png(img[::2,::2]).resize((480,512),Image.Resampling.LANCZOS)
        x0,y0,x1,y1=rect
        zone=self.zones[y0:y1,x0:x1]
        buf=np.zeros((y1-y0,x1-x0,9,4),'u1')
        for k in [1,2,3]:
            chars,colors=cfg['values'](small,k)
            cells=np.dstack((chars,colors)).reshape(96,k,150,k,4).transpose(0,2,1,3,4)
            view=cells[y0:y1,x0:x1].reshape(*zone.shape,k*k,4)
            buf[zone==k,:k*k]=view[zone==k]
        return buf[np.arange(9)<(zone**2)[...,None]].tobytes()
    def build(self):
        self.compose()
        contact(self.art,self.out/'expressions.png')
        if 'study' in sys.argv:
            contact(self.raw,self.out/'landmarks.png',True)
            return
        assert list(self.raw)==names
        contact({m:self.gaze(m,'closed') for m in names},self.out/'eyelids.png')
        contact({m:self.lips(m,'open') for m in names},self.out/'lips.png')
        data=bytearray(b'DLG2')
        data.append(1 if self.mira else 2)
        for r in self.rects:data+=bytes(r)
        data+=np.rint(np.clip(cfg['table'][2][32:127],0,1)*255).astype('u1').tobytes()
        data+=self.zones.tobytes()
        data+=np.rint(self.contrast*200).astype('u1').tobytes()
        data+=self.pack(self.art['calm'],(0,0,150,96))
        for m,face in self.art.items():
            png(face).save(self.out/(m+'.png'))
            data+=self.pack(face,self.rects[0])
            for key in ['half','closed','left','right']:data+=self.pack(self.gaze(m,key),self.rects[1])
            for key in ['open','soft','round']:data+=self.pack(self.lips(m,key),self.rects[2])
        (self.out/'dialogue.bin').write_bytes(data)
        manifest={k:hashlib.sha256(p.read_bytes()).hexdigest() for k,p in self.paths.items()}
        (self.out/'sources.json').write_text(json.dumps(manifest,indent=2))
        print(self.who,len(data),'bytes',int((self.zones**2).sum()),'cells')

if __name__=='__main__':
    for id in sys.argv[1:]:
        if id in marks:Actor(id).build()
