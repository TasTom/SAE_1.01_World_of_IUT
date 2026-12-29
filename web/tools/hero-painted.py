"""Make a fitted, painted rest cage in the manner of Mira B. Each part has
its own front, back and flank coordinates and local skeletal influences.
Landmarks below are measured on the half-size FLUX turnarounds."""
import json,sys,math
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
from PIL import Image

root=Path('output/playwright/clairval-continu')
fine='--fine' in sys.argv
if fine:from hero_islands import Atlas
rig=json.loads(Path('web/assets/models/rig.json').read_text())
names=list(rig['bones'])
def mix(x,xp,values):return float(np.interp(x,xp,values))
def clamp(t):return max(0,min(1,t))
def smooth(t):
    t=clamp(t);return t*t*(3-2*t)
def interp(rows,step):
    out=[]
    for a,b in zip(rows,rows[1:]):
        count=max(1,int(np.ceil((b[0]-a[0])/step)))
        out.extend([np.array(a)+(np.array(b)-a)*i/count for i in range(count)])
    return out+[np.array(rows[-1],float)]
def frame(pos,y=(0,1,0),z=(0,0,1)):
    norm=lambda v:v/np.linalg.norm(v)
    y=norm(np.array(y,float));x=norm(np.cross(y,z))
    return np.array(pos),np.stack([x,y,np.cross(x,y)])
def local(b,p):
    o,basis=rest[b]
    return (basis@(p-o)).round(5).tolist()
def bind(p,b,extra=None):
    row=[names.index(b),*local(b,p)]
    if extra:
        other,w=extra
        row.extend([names.index(other),*local(other,p),round(clamp(w),4)])
    return row
def bodyheight(y):return mix(y,landmarks,[5.21,4.39,3.95,2.62,2.46,1.26,.19,0])
def distance(x,y,z):return np.array([x*unit,bodyheight(y),z*unit])
class Part:
    def __init__(self,key):
        self.key=key;self.rows=[];self.faces=[];self.uv=[];self.palms={}
        self.charts=[]
        layers[key]=self
    def vertex(self,p,uv,b,extra=None):
        self.rows.append(bind(p,b,extra));self.uv.append(uv)
        return len(self.rows)-1
    def strip(self,a,b,tag):
        if fine:
            if not self.charts or self.charts[-1][-1]!=a:self.charts.append([a])
            self.charts[-1].append(b)
        for i in range(1,len(a)):
            self.faces.extend([[a[i-1],b[i-1],b[i],tag],[a[i-1],b[i],a[i],tag]])
    def tube(self,rows,n,step,mapper,tag,fn=None,uvfn=None,back=True):
        # (sheet height, centre, half width, half depth, Z offset).
        # Front and back share seam coordinates in 3D but not UV space.
        rows=interp(rows,step)
        for panel in range(2 if back else 1):
            prev=None
            for i,(y,c,w,d,z) in enumerate(rows):
                ring=[]
                for j in range(n+1):
                    a=np.pi*(j/n-.5+panel)
                    u,v=math.sin(a),math.cos(a)
                    x=c+w*u;depth=z+d*v
                    uv=(cx+x,y) if not panel else (bx-x,y)
                    if uvfn:uv=uvfn(x,y,depth,u,v,panel)
                    if fn:x,y1,depth=fn(x,y,depth,u,v)
                    else:y1=y
                    ring.append(self.put(mapper(x,y1,depth),uv))
                if prev:self.strip(prev,ring,tag(y) if callable(tag) else tag)
                prev=ring
    def put(self,mapped,uv):
        p,b,extra=mapped
        return self.vertex(p,uv,b,extra)
    def pack(self):
        if fine:return painter.export(self)
        p=np.array(self.uv)
        u,v=np.rint(p.T*2).astype(int)
        rgb=atlas[v.clip(0,atlas.shape[0]-1),u.clip(0,atlas.shape[1]-1)].astype(int)
        return dict(p=self.rows,f=self.faces,uv=(p/[atlas.shape[1]/2,atlas.shape[0]/2]).round(7).tolist(),
                    rgb=rgb.tolist(),palms=self.palms)
def torso(x,y,z):
    return distance(x,y,z),'Spine2',('Hips',smooth((y-shoulder-20)/(belt-shoulder-26)))
def face(x,y,z):
    return distance(x,y,z),'Head',None
def fit(x,y,z,amount=.47):
    # Use the actual local Pixal depth in the vicinity of each surface.
    q=np.array([x,(bottom+top)*.5-y,z])/(bottom-top)
    dist,ids=cloud.query(q,k=12)
    w=clamp(1-dist[0]/.035)*amount
    offset=(pts[ids].mean(0)-q)*w*(bottom-top)
    return x+offset[0],y-offset[1],z+offset[2]
def skull(x,y,z,u,v):
    # High density at the nose, cheekbones, eye sockets, lips and jaw.
    def bell(xx,yy,rx,ry):return np.exp(-((abs(x)-xx)/rx)**2-((y-yy)/ry)**2)
    if v>0:
        z+=v*(4.9*bell(0,nose,3.3,4)+2.4*bell(0,nose-5,2.5,9)
              -1.65*bell(9,eye,5,3.5)+1.4*bell(11,eye+6,6,4)
              +1.26*bell(0,mouth,6,2.4)+.7*bell(0,mouth+4,6,2.3))
    return fit(x,y,z,.09)
def headUV(x,y,z,u,v,panel):
    # Keep the eyes inside one island. The back of the skull never samples
    # skin from the front. Align the temples to the profile at the seam.
    if panel:return bx-x,mix(y,[top,eye,chin],[top+2,eye+1,chin-2])
    return cx+x,y
def makehead():
    # The eyes layer is the continuous facial surface on this version. No
    # extra balls or eyelash geometry protrude through the skin in profile.
    facepart=Part('eyes')
    facepart.tube(headrows,32 if fine else 28,1.85 if fine else 2.2,face,0,skull,headUV)
    if fine:
        # Keep the entire face in one grid. Split only along the temple seam.
        body=layers['body']
        split=facepart.charts[1][0][0]
        offset=len(body.rows)-split
        body.rows.extend(facepart.rows[split:]);body.uv.extend(facepart.uv[split:])
        body.faces.extend([[a+offset,b+offset,c+offset,d] for a,b,c,d in facepart.faces if a>=split])
        body.charts.append([[i+offset for i in row] for row in facepart.charts.pop()])
        facepart.rows=facepart.rows[:split];facepart.uv=facepart.uv[:split]
        facepart.faces=[tri for tri in facepart.faces if tri[0]<split]
    else:split_face(facepart)
    makehair()

def split_face(facepart):
    # The cranium and jaw stay on the anatomical mesh, only the continuous
    # front facial surface around the eyes is on the detailed ink layer.
    body=layers['body']
    relocation={}
    front=[]
    for tri in facepart.faces:
        u,v=np.mean([facepart.uv[i] for i in tri[:3]],axis=0)
        if u<360 and eye-22<v<chin-5:
            front.append(tri)
        else:
            moved=[]
            for i in tri[:3]:
                if i not in relocation:
                    relocation[i]=len(body.rows)
                    body.rows.append(facepart.rows[i]);body.uv.append(facepart.uv[i])
                moved.append(relocation[i])
            body.faces.append([*moved,0])
    facepart.faces=front
    keep=sorted({i for tri in front for i in tri[:3]})
    remap={i:j for j,i in enumerate(keep)}
    facepart.faces=[[*[remap[i] for i in t[:3]],0] for t in front]
    facepart.rows=[facepart.rows[i] for i in keep];facepart.uv=[facepart.uv[i] for i in keep]
def makehair():
    hair=Part('hair')
    # Sweep the edge above the eyebrows. Edge and skull interpolate through
    # the exact same source landmarks to avoid a second pair of eyebrows.
    def wave(x,y,z,u,v):
        t=clamp((y-top)/(hairend-top))
        ht=y+(1-v)*t*t*(18 if not female else 15)+2.4*t*t*math.sin(x*.31)
        # Feather the rim into the skull instead of leaving a ledge at the nape.
        blend=smooth((t-.63)/.37)
        rw=mix(ht,np.array(headrows)[:,0],np.array(headrows)[:,2])-.74
        rd=mix(ht,np.array(headrows)[:,0],np.array(headrows)[:,3])-.6
        rz=mix(ht,np.array(headrows)[:,0],np.array(headrows)[:,4])
        x=x*(1+.018*math.cos(x*.73))*(1-blend)+blend*rw*u
        z=(z+.48*math.cos(x*.52))*(1-blend)+blend*(rz+rd*v)
        return fit(x,ht,z,.13)
    def crownuv(x,y,z,u,v,panel):
        t=clamp((y-top)/(hairend-top))
        ht=y+(1-v)*t*t*(18 if not female else 15)+2.4*t*t*math.sin(x*.31)
        return (bx-x,ht+2) if panel else (cx+x,min(ht,eye-5+max(0,abs(x)-14)*1.25))
    hair.tube(crown,24,2.7,face,1,wave,crownuv)
    if female:
        hair.tube(tail,14 if fine else 12,5 if fine else 7,face,1,uvfn=lambda x,y,z,u,v,p:(bx-x,y))
    for side in [-1,1]:
        hair.tube([(yy,side*xx,w,d,z) for yy,xx,w,d,z in locks],6,6,face,1,
            uvfn=lambda x,y,z,u,v,p:(cx+x,y))
def makebody():
    body=Part('body')
    def neckuv(x,y,z,u,v,p):
        if y<chin+12:
            return cx+x*.39,chin+5+(y-chest[0][0])*.35
        return cx+x*(.76 if p else 1),y
    body.tube(chest,16,6,torso,lambda y:0 if y<chin+10 else 3,
      lambda x,y,z,u,v:fit(x,y,z,.28),neckuv)
    coat=Part('coat')
    def collar(x,y,z,u,v):
        t=clamp((y-mantle[0][0])/(mantle[-1][0]-mantle[0][0]))
        lift=(45 if female else 39)*max(0,1-abs(u)**1.2)*t**1.35*max(0,v)**.38
        return y-lift
    def drape(x,y,z,u,v):
        h=collar(x,y,z,u,v)
        depth=z-(9 if female else 5)*clamp((y-113)/55)*max(0,v)**2
        if fine:
            # Collar meets neck; distribute extra cloth across the deltoid.
            w=smooth((y-101)/45)*abs(u)**3
            x*=1+.072*w
            h+=3.5*w*math.cos(x*.09)
            depth+=w*7*v+1.2*math.sin(x*.2)*smooth((y-98)/53)
        return fit(x,h,depth,.19)
    def shoulder_bind(x,y,z):
        if not fine:return torso(x,y,z)
        p=distance(x,y,z)
        s='Left' if x>0 else 'Right'
        w=smooth((abs(x)-35)/40)*smooth((y-113)/38)
        # Shoulder cape follows the upper sleeve, never the wrist. Maintain
        # clearance at the outer edge even when the elbow swings forward.
        p[0]*=1+.044*w
        p[2]+=w*.038*np.tanh(z*.17)
        return p,'Spine2',(s+'Arm',.84*w)
    coat.tube(mantle,26,5,shoulder_bind,5,drape,
      lambda x,y,z,u,v,p:(bx-x,y) if p else (cx+x,collar(x,y,z,u,v)))
    # Belt, leather pouch and the lower two cloth panels.
    def beltfit(x,y,z,u,v):
        if fine:
            t=smooth((y-belt+6)/30)
            x*=1+.12*t;z*=1+.18*t
        return fit(x,y,z,.26)
    coat.tube(waist,21,4,torso,2,beltfit,
      lambda x,y,z,u,v,p:(cx+x,y))
    def pouchmap(x,y,z):
        p=distance(x+8 if female else x-2,y,z+8)
        return p,'Hips',(('Right' if female else 'Left')+'UpLeg',.34*clamp((y-hip+8)/40))
    coat.tube(pouch,9,6,pouchmap,2,uvfn=lambda x,y,z,u,v,p:(cx+x,y))
    for s,side in [(-1,'Right'),(1,'Left')]:
        previous=None
        for y,r,depth,gap in interp(skirt,6):
            row=[]
            for i in range(19):
                a=(i/18)*math.pi
                x=s*(gap+(r-gap)*math.sin(a))
                t=clamp((y-belt)/(skirt[-1][0]-belt))
                z=(depth+5+8*t)*math.cos(a)+1.3*math.sin(a*7)
                if fine:
                    z+=math.cos(a)*(1.9*math.sin(9*a+.8*t)*t+1.4)
                    x*=1+.026*math.sin(a*9+.8*t)*t
                p=distance(x*(1+.058*t),y,z)
                if fine:
                    p[1]+=.087*(1-smooth(t/.29))
                    p[0]*=1+.067*(1-t)
                row.append(coat.vertex(p,(cx+x,y),'Hips',(side+'UpLeg',max(.04,smooth((y-belt)/42))*.99)))
            if previous:coat.strip(previous,row,3)
            previous=row
    cape=Part('cape');prev=None
    for y,w,d in interp(cloth,9):
        t=(y-cloth[0][0])/(cloth[-1][0]-cloth[0][0])
        row=[]
        for i in range(33):
            u=(i-16)/16;x=w*u
            yt=y-23*u*u*t**4;z=d+(4+4*t)*u*u+3.5*math.cos(u*14+t*1.9)*t
            if fine:
                z+=t*1.7*math.sin(23*u+1.7*t)
                z-=t*t*8
                yt=108+(yt-cloth[0][0])*(cloth[-1][0]-108)/(cloth[-1][0]-cloth[0][0])
            p=distance(x*(.79+.21*smooth(t*5)),yt if fine else max(118,yt),z)
            row.append(cape.vertex(p,(bx-x,yt),'Spine2',('Hips',.92*t)))
        if prev:cape.strip(prev,row,5)
        prev=row
    return body

def limbs(body):
    arms=Part('arms')
    for s,side in [(-1,'Right'),(1,'Left')]:
        upper,lower,hand=[side+b for b in ['Arm','ForeArm','Hand']]
        thigh,shin,foot=[side+b for b in ['UpLeg','Leg','Foot']]
        # The arms are longer on one plate than on the other. Fit their
        # centreline to the skeleton, while keeping the painted sleeve length.
        def sleeve(x,y,z):
            center=mix(y,*np.array(sleeves).T[:2])
            axis=mix(y,[sleeves[0][0],shoulder,elbow,wrist],[-.19,0,.89,1.79])
            radius=.84+.16*smooth((axis-.14)/.37) if fine else 1
            p=rest[upper][0]+rest[upper][1].T@[-(x-s*center)*.0091*radius,axis,z*.0092*radius]
            if axis<1.38:return p,upper,(lower,smooth((axis-.694)/.401))
            return p,lower,(hand,smooth((axis-1.641)/.21))
        def sleeveuv(x,y,z,u,v,panel):
            c=mix(y,*np.array(sleeves).T[:2])
            return cx+s*c+(x-s*c)*.932,y
        arms.tube([(y,s*c,w,d,z) for y,c,w,d,z in sleeves],12 if fine else 10,5 if fine else 6.3,sleeve,
                  lambda y:3 if y<elbow+9 else 2,lambda x,y,z,u,v:fit(x,y,z,.28),sleeveuv)
        def glove(x,y,z):
            p=rest[hand][0]+rest[hand][1].T@[x,y,z]
            return p,hand,None
        # Grip centres are exactly 0.30 along the hand, like gripAt/bowAt.
        anchors=[]
        for panel in range(2):
            prev=None
            for h,r,d in [(-.075,.11,.086),(.015,.115,.091),(.101,.123,.119),(.21,.144,.145),
                          (.30,.138,.151),(.361,.125,.118),(.416,.102,.085),(.441,.024,.026)]:
                ring=[]
                for i in range(11):
                    a=np.pi*(i/10-.5+panel)
                    u=math.sin(a);v=math.cos(a)
                    y=wrist+h*93
                    x=handc+min(.33,h)*24
                    idx=arms.put(glove(r*u,h,d*v),(cx+s*x-8*u,y))
                    if h==.30 and i==5:anchors.append(idx)
                    ring.append(idx)
                if prev:arms.strip(prev,ring,2)
                prev=ring
        arms.palms[hand]=anchors
        for j in range(4):
            h=.392-.019*abs(j-1)
            x=(j-1.5)*.061
            arms.tube([(.23,x,.03,.032,.113),(.318,x,.034,.032,.136),(h,x,.033,.038,.093),
                       (h+.041,x,.022,.036,.026)],4,.1,glove,2,
                       uvfn=lambda xp,y,z,u,v,p:(cx+s*(handc+6)-xp*76,wrist+y*98))
        arms.tube([(.113,.101*s,.038,.041,.047),(.207,.144*s,.049,.054,.096),
                   (.26,.113*s,.044,.045,.147),(.297,.079*s,.012,.014,.153)],5,.1,glove,2,
                   uvfn=lambda xp,y,z,u,v,p:(cx+s*handc-xp*50,wrist+y*90))
        def pants(x,y,z):
            center=mix(y,*np.array(legs).T[:2])
            axis=mix(y,[legs[0][0],hip,knee,ankle,bottom],[-.18,0,1.2,2.4,2.59])
            width=.8+.2*smooth((axis+.12)/.39) if fine else 1
            p=rest[thigh][0]+rest[thigh][1].T@[-(x-s*center)*.0093*width,axis,z*.0092*width]
            if axis<1.82:return p,thigh,(shin,smooth((axis-1.03)/.37))
            return p,shin,(foot,smooth((axis-2.165)/.245))
        def leguv(x,y,z,u,v,p):
            c=mix(y,*np.array(legs).T[:2])
            y1=max(y,skirt[-1][0]+6)
            if not fine and y>ankle-6 and v<.25:
                return profile-z-3,y1
            return cx+s*c+(x-s*c)*.91,y1
        body.tube([(y,s*c,w,d,z) for y,c,w,d,z in legs],14 if fine else 11,7 if fine else 8,pants,
          lambda y:4 if y<boot else 2,lambda x,y,z,u,v:fit(x,y,z,.24) if y<ankle else (x,y,z),leguv)

def measure(key):
    global cx,bx,profile,unit,top,eye,nose,mouth,chin,shoulder,belt,hip,knee,boot,ankle,bottom,elbow,wrist,handc
    global headrows,hairend,crown,locks,tail,chest,mantle,waist,pouch,skirt,cloth,sleeves,legs,landmarks
    if key=='Aurel':
        cx,bx,profile,unit=165.5,710,428,.00974
        top,eye,nose,mouth,chin=14,56,70,78,96
        shoulder,belt,hip,knee,boot,ankle,bottom=137,245,267,390,430,522,561
        elbow,wrist,handc=211,270,113
        headrows=[(15,0,4,6,-4),(22,0,21,23,-5),(32,0,29,29,-4),(44,0,31,32,-2),
          (54,0,28,32,0),(61,0,26,32,0),(70,0,24,31,1),(80,0,21,29,2),(88,0,17,24,5),(94,0,10,16,11),(96,0,3,5,18)]
        hairend=35
        crown=[(13,0,2,3,-5),(17,0,15,17,-6),(23,0,26,26,-6),(31,0,32,32,-4),(35,0,34,35,-3)]
        locks=[(27,18,6,9,12),(38,26,8,10,8),(51,28,6,8,5),(65,25,3,4,2),(71,24,1,1,1)]
        chest=[(83,0,13,13,0),(95,0,18,16,0),(108,0,21,17,0),(122,0,36,25,0),(136,0,52,31,0),
          (153,0,54,34,1),(175,0,51,34,0),(197,0,45,32,0),(218,0,47,29,0),(234,0,45,29,0),
          (248,0,46,29,0),(268,0,50,28,0),(286,0,42,24,0)]
        mantle=[(87,0,25,20,0),(94,0,29,25,0),(103,0,48,31,0),(112,0,64,34,0),
                 (127,0,75,39,0),(140,0,81,41,0),(154,0,89,42,0),(171,0,98,42,0)]
        waist=[(224,0,45,31,0),(232,0,46,33,1),(245,0,48,33,2),(258,0,51,32,2),(264,0,52,30,1)]
        pouch=[(244,47,9,8,19),(252,52,16,13,25),(273,55,18,17,29),(297,58,14,13,29),(305,58,6,6,28)]
        skirt=[(252,50,30,1),(266,54,33,4),(304,64,36,10),(341,71,38,16),(368,74,40,21),(375,74,39,22)]
        cloth=[(93,28,-22),(109,60,-35),(135,75,-43),(173,78,-46),(236,83,-51),(312,92,-58),(393,100,-62),(464,109,-70)]
        sleeves=[(118,48,9,10,0),(132,57,17,18,0),(151,67,21,21,0),(174,74,17,17,0),
           (194,81,18,18,0),(207,83,23,22,0),(217,87,22,23,0),(231,93,19,19,0),(240,98,16,17,0),
           (254,104,14,15,0),(269,113,12,13,0),(275,114,11,12,0)]
        legs=[(251,23,21,23,0),(271,24,24,25,0),(316,30,23,25,0),(366,35,21,21,0),(390,39,18,19,0),
          (412,41,20,19,0),(427,42,22,22,0),(434,43,20,19,0),(455,44,22,22,0),(489,45,17,17,0),
          (510,46,15,15,0),(522,47,17,18,3),(532,50,19,26,9),(545,53,22,37,16),(558,55,23,39,18),(561,55,21,37,18),(562,55,2,3,18)]
    else:
        cx,bx,profile,unit=184.5,705,431,.00955
        top,eye,nose,mouth,chin=15,65,77,85,99
        shoulder,belt,hip,knee,boot,ankle,bottom=138,239,261,388,429,521,558
        elbow,wrist,handc=214,267,114
        headrows=[(17,0,3,6,-8),(27,0,17,23,-5),(37,0,24,26,-4),(49,0,27,29,-3),
           (58,0,26,30,0),(67,0,24,30,0),(76,0,21,28,1),(85,0,18,26,3),(93,0,13,20,6),(98,0,6,11,11),(99,0,2,4,16)]
        hairend=43
        crown=[(15,0,3,4,-9),(22,0,10,12,-10),(26,0,18,23,-6),(34,0,25,28,-5),(43,0,29,32,-3)]
        locks=[(34,17,6,10,11),(47,24,6,9,7),(61,26,4,7,5),(75,24,3,4,4),(95,26,2,3,1),(110,34,.6,.7,2)]
        tail=[(17,0,5,5,-25),(28,0,12,14,-34),(44,2,19,18,-46),(75,1,22,19,-51),
              (105,2,22,18,-57),(134,4,18,16,-59),(157,2,13,11,-58),(182,0,2,3,-53)]
        chest=[(87,0,11,12,0),(99,0,15,15,0),(116,0,20,18,0),(128,0,39,23,0),(143,0,44,28,1),
          (163,0,43,35,5),(176,0,42,36,5),(190,0,37,31,2),(211,0,34,26,0),(224,0,36,28,0),
          (243,0,44,32,0),(269,0,49,33,0),(286,0,43,25,0)]
        mantle=[(94,0,22,20,0),(101,0,28,25,0),(111,0,48,31,0),(122,0,61,33,0),
          (137,0,70,37,0),(150,0,77,41,0),(162,0,81,43,0),(174,0,86,43,1)]
        waist=[(218,0,35,28,1),(226,0,39,31,1),(239,0,42,34,1),(253,0,48,35,1),(265,0,53,35,0)]
        pouch=[(248,-53,7,8,21),(257,-60,10,13,25),(273,-63,10,14,27),(287,-64,8,10,27),(291,-63,3,4,26)]
        skirt=[(244,44,33,1),(263,54,36,2),(295,60,38,5),(332,66,40,10),(345,65,38,12)]
        cloth=[(96,22,-22),(116,55,-35),(159,68,-45),(188,70,-48),(236,72,-53),(332,78,-59),(403,83,-62),(476,92,-69)]
        sleeves=[(119,43,8,10,0),(136,52,16,16,0),(153,61,17,18,0),(177,70,14,16,0),
          (189,74,14,15,0),(205,80,18,17,0),(215,82,18,18,0),(226,88,16,17,0),(238,95,15,16,0),(257,106,12,13,0),(267,113,11,12,0),(275,116,10,11,0)]
        legs=[(245,22,20,23,0),(266,23,24,25,0),(310,25,22,23,0),(346,26,21,21,0),
          (380,25,17,18,0),(388,25,16,17,1),(419,25,18,18,0),(429,25,21,21,0),(452,25,21,22,0),
          (487,25,15,16,0),(508,25,14,14,0),(521,25,15,18,3),(533,26,17,27,9),(544,28,19,35,14),(555,29,19,36,15),(558,29,18,35,15),(559,29,1,2,15)]
    landmarks=[top,chin,shoulder,belt,hip,knee,ankle,bottom]

for key in [arg for arg in sys.argv[1:] if arg!='--fine']:
    folder=root/key/('fine' if fine else '');folder.mkdir(exist_ok=True);female=key=='Elane'
    measure(key)
    raw=np.load(root/key/'raw.npz');pts=raw['p']
    pts=pts[(np.abs(pts)<np.max(abs(pts),0)-[.005,.006,.005]).all(1)]
    cloud=cKDTree(pts)
    atlas=np.array(Image.open(sorted((root/'mira-3d').glob(key+'_body_*.png'))[-1]).convert('RGB'))
    mask=atlas.max(2)<13
    indices=distance_transform_edt(mask,return_indices=True,return_distances=False)
    atlas[mask]=atlas[tuple(indices[:,mask])]
    if not fine:Image.fromarray(atlas).save(folder/'paint.png')
    rest={'Hips':frame([0,2.62,0]),'Spine2':frame([0,3.74,0]),'Head':frame([0,4.39,0])}
    for s,b in [(-1,'Right'),(1,'Left')]:
        for label,h in [('Arm',0),('ForeArm',.89),('Hand',1.79)]:
            o,a=frame([s*.56,3.94,0],[.34*s,-1,0])
            rest[b+label]=(o+a[1]*h,a)
        for label,h in [('UpLeg',0),('Leg',1.2)]:
            o,a=frame([s*.24,2.46,0],[s*.09,-1,0])
            rest[b+label]=(o+a[1]*h,a)
        rest[b+'Foot']=frame([s*.451,.19,0],[0,-.382,.924],[0,.924,.382])
    if fine:
        painter=Atlas(atlas,female)
        # Round out the skull and ponytail, remove the former step at the hair tie.
        if female:
            tail=[(19,0,4,5,-24),(24,0,11,10,-30),(34,1,15,15,-38),(46,2,16,16,-44),
              (67,2,19,17,-50),(86,-1,20,17,-55),(109,-4,19,15,-59),(127,-1,17,14,-62),
              (148,5,13,10,-64),(162,4,9,7,-63),(175,0,5,5,-60),(184,-4,1,1,-55)]
        headrows=[(y,c,w,d+1.9*math.exp(-((y-eye)/22)**2),z) for y,c,w,d,z in headrows]
    layers={}
    body=makebody();makehead();limbs(body)
    if fine:
        painter.bake(layers,folder)
    result={'version':2,'body':'feminine' if female else 'masculine','shapeHash':str(raw['sha']),
      'bones':names,'layers':{k:v.pack() for k,v in layers.items()}}
    print(key,[(k,len(m.faces)) for k,m in layers.items()])
    (folder/'painted.json').write_text(json.dumps(result,separators=(',',':')))
