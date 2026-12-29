"""Bind the four independently reconstructed surfaces to character-specific rigs."""
from pathlib import Path
import sys,json,runpy
import numpy as np
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial.transform import Rotation
import cv2

core=runpy.run_path('web/tools/mira-rig.py')
root=core['root']
dest=core['dest']
clip=lambda a:np.clip(a,0,1)
def smooth(a,b,x):
    t=clip((x-a)/(b-a))
    return t*t*(3-2*t)

def surface(who,kind):
    data=np.load(root.parent/who/(kind+'.npz'))
    p,f=data['p'],data['f']
    graph=coo_matrix((np.ones(f.size),(f.ravel(),f[:,[1,2,0]].ravel())),shape=(len(p),len(p)))
    _,label=connected_components(graph,directed=False)
    valid=np.bincount(label)[label]>max(45,.002*len(p))
    f=f[valid[f].all(1)]
    ids,f=np.unique(f,return_inverse=True)
    f=f.reshape(-1,3)
    p=p[ids]
    p=(p-(p.max(0)+p.min(0))/2)/np.ptp(p[:,1])
    if kind=='body':
        # Split both sides of shared edges, concentrating samples on the face.
        for _ in range(2):
            center=p[f].mean(1)
            select=(center[:,1]>.295)&(center[:,1]<.451)&(abs(center[:,0])<.085)&(center[:,2]>.012)
            edge=lambda a,b:(min(a,b),max(a,b))
            split={edge(a,b) for tri in f[select] for a,b in zip(tri,np.roll(tri,-1))
                   if np.linalg.norm(p[a]-p[b])>.005}
            if not split:break
            mid={pair:len(p)+i for i,pair in enumerate(sorted(split))}
            p=np.vstack([p,np.array([(p[a]+p[b])*.5 for a,b in mid])])
            faces=[]
            for t in f:
                parts=[tuple(t)]
                for a,b in zip(t,(t[1],t[2],t[0])):
                    m=mid.get(edge(a,b))
                    if m is None:continue
                    for i,tri in enumerate(parts):
                        if a in tri and b in tri:
                            c=next(v for v in tri if v!=a and v!=b)
                            parts[i:i+1]=[(a,m,c),(m,b,c)]
                            break
                faces.extend(parts)
            f=np.asarray(faces)
    # Calibrate UV axes against the actual silhouettes on the three plates.
    uv=[]
    for side,horizontal in [('front',p[:,0]),('left',-p[:,2]),('back',-p[:,0])]:
        img=np.asarray(Image.open(root/'input'/f'{who}-{kind}-{side}.png'))
        y,x=np.where(img.max(2)>42)
        u=(x.min()+x.max())*.5+horizontal/np.ptp(horizontal)*np.ptp(x)
        v=(y.min()+y.max())*.5-p[:,1]*np.ptp(y)
        uv.append(np.array([u,v]).T)
    return p,f,uv

def texture(rig,p,f,uv,weights,tags):
    # Split vertices at the UV seams, never move them. The neighbouring
    # islands retain identical skin weights through every pose.
    a,b,c=p[f].transpose(1,0,2)
    n=np.cross(b-a,c-a)
    center=(a+b+c)/3
    side=np.where(center[:,2]>=0,0,2)
    flanks=(abs(n[:,0])>2.7*abs(n[:,2]))&(abs(center[:,2])<np.ptp(p[:,2])*.16)
    if rig.kind=='body':flanks&=abs(center[:,0])<.39
    side[flanks]=1
    ids,faces=np.unique(f+len(p)*side[:,None],return_inverse=True)
    raw=ids%len(p);panel=ids//len(p)
    tex=np.array(uv)[panel,raw].copy()
    tex[:,0]+=panel*1024
    rig.add(p[raw],faces.reshape(-1,3),tex/[3072,1024],{k:v[raw] for k,v in weights.items()},tags[raw])
    rig.merge()

def hammer(rig):
    # Grip, wrapped haft, brass ferrules and forged head, in right-hand space.
    for j,(offset,scale,color) in enumerate([
            (0,[.046,.62,.045],[105,55,32]),(-.12,[.063,.23,.063],[62,40,35]),
            (-.233,[.071,.032,.071],[224,158,66]),(.205,[.077,.06,.077],[228,166,83]),
            (.302,[.156,.163,.36],[76,85,100]),(.302,[.17,.173,.105],[191,124,56])]):
        rig.atlas[4:20,4+20*j:20+20*j]=color
        corners=np.array([[a,b,c] for a in [-1,1] for b in [-1,1] for c in [-1,1]])
        pts=corners*scale*.5+[0,offset,0]
        pts=Rotation.from_euler('xyz',[.48,0,.21]).apply(pts)+[-.648,1.33,.074]
        quads=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]
        faces=np.array([[a,b,c] for a,b,c,d in quads]+[[a,c,d] for a,b,c,d in quads])
        rig.add(pts,faces,np.tile([(12+j*20)/3072,12/1024],(8,1)),{'Hand.R':1},248)

def body(who):
    smith=who=='orren'
    rig=core['Rig']('body',who)
    p,f,uv=surface(who,'body')
    x,y,z=p.T.copy();h=y+.5;ax=abs(x)
    height=2.84 if smith else 2.69
    # Scale around the neck in the same style as Mira A.
    crown=smooth(.77,.87,h)
    p[:,0]*=1.025+.095*crown
    p[:,2]*=1.025+.095*crown
    p[:,1]=(h+.12*np.maximum(0,h-.815))/1.0222
    p*=height
    def bone(key,parent,x,y,z=0):rig.bone(key,parent,np.array([x,y,z])*height)
    bone('Root',None,0,0);bone('Hips','Root',0,.48);bone('Spine','Hips',0,.57)
    bone('Chest','Spine',0,.69);bone('Neck','Chest',0,.801);bone('Head','Neck',0,.84)
    bone('Apron' if smith else 'Skirt','Hips',0,.55,.055)
    for s,k in [(-1,'.R'),(1,'.L')]:
        bone('Arm'+k,'Chest',s*.123,.754)
        bone('Elbow'+k,'Arm'+k,s*.183,.632)
        bone('Hand'+k,'Elbow'+k,s*.222,.51)
        bone('Thigh'+k,'Hips',s*.064,.47)
        bone('Knee'+k,'Thigh'+k,s*.068,.263,.014)
        bone('Foot'+k,'Knee'+k,s*.069,.057)
        bone('Braid'+k,'Head',s*.077,.828,.024)
    arm=smooth(.109 if smith else .088,.154 if smith else .122,ax-.38*np.maximum(0,.70-h))*smooth(.393,.477,h)*(1-smooth(.724,.81,h))
    legs=(1-arm)*(1-smooth(.41,.535,h))
    cloth=legs*smooth(.214 if smith else .15,.295 if smith else .235,h)
    if smith:cloth*=smooth(.012,.061,z)
    leg=legs-cloth
    upper=1-arm-legs
    skull=upper*smooth(.78,.845,h)
    hair=skull*smooth(.05,.08,ax)*(1-smooth(.81,.895,h))
    torso=upper-skull
    chest=smooth(.58,.71,h)
    hips=1-smooth(.47,.592,h)
    w={'Hips':torso*hips,'Spine':torso*(1-hips)*(1-chest),'Chest':torso*(1-hips)*chest,
       'Head':skull-hair,'Apron' if smith else 'Skirt':cloth}
    for sign,k in [(-1,'.R'),(1,'.L')]:
        s=(x<0) if sign<0 else (x>=0)
        hand=1-smooth(.468,.536,h)
        shoulder=smooth(.596,.671,h)
        ankle=1-smooth(.038,.084,h)
        hip=smooth(.216,.305,h)
        w.update({'Arm'+k:s*arm*shoulder,'Elbow'+k:s*arm*(1-shoulder-hand),'Hand'+k:s*arm*hand,
                  'Thigh'+k:s*leg*hip,'Knee'+k:s*leg*(1-hip-ankle),'Foot'+k:s*leg*ankle,'Braid'+k:s*hair})
    tags=np.full(len(p),246)
    tags[(h>.795)|((ax>.06)&(h>.68)&(z>.047))]=247
    tags[(h>.809)&(h<.915)&(ax<.06)&(z>.025)]=249
    tags[((h>.493)&(h<.581))|((h>.91)&(h<.969))|((h>.69)&(h<.764)&(z>.055))]=248
    if smith:hammer(rig)
    texture(rig,p,f,uv,w,tags)
    def pose(t,mode):
        a,b=np.sin(t),np.cos(t)
        gesture=(1-np.cos(t))*.5 if mode=='work' else 0
        gait=float(mode=='run')
        d={'Spine':(.017*b+.09*gesture,.025*a,0),'Chest':(-.025*b,-.045*a,0),
           'Neck':(.012*b,.028*a,0),'Head':(.032*a,.095*b,.016*a),
           'Apron' if smith else 'Skirt':(.018*a-.085*gait*abs(a),.035*b,.011*a)}
        for s,k in [(-1,'.R'),(1,'.L')]:
            stride=gait*s*a
            d['Arm'+k]=(.34*stride-.62*gesture*(1 if s<0 else .46)+.035*b,0,-s*(.085+.02*b))
            d['Elbow'+k]=(-.12-.54*gesture+.065*a,0,0)
            d['Hand'+k]=(.055*b,.10*gesture,0)
            d['Braid'+k]=(.045*b,.035*a,.018*a)
            d['Thigh'+k]=(-.31*stride,0,0)
            d['Knee'+k]=(.46*max(0,s*b)*gait,0,0)
            d['Foot'+k]=(.22*stride,0,0)
        return d
    clips={k:(dur,[pose(t,k) for t in np.linspace(0,2*np.pi,count+1)]) for k,dur,count in
           [('idle',3.6,6),('run',.92,8),('work',.86 if smith else .64,5)]}
    rig.export(clips);rig.bake(clips)
    return rig

def head(who):
    smith=who=='orren'
    rig=core['Rig']('head',who)
    p,f,uv=surface(who,'head')
    p*=2.26
    p[:,1]-=.13
    x,y,z=p.T
    # Facial landmarks measured on the unpadded front paintings.
    if smith:
        left,right,top,bottom=94,560,5,360
        eyes=[(291,138),(348,138)]
        lips=(320,196)
    else:
        left,right,top,bottom=116,520,6,442
        eyes=[(268,199),(350,193)]
        lips=(312,250)
    def point(u,v):
        return ((u-(left+right)/2)*np.ptp(x)/(right-left),((top+bottom)/2-v)*2.26/(bottom-top)-.13)
    ex,ey=np.array([point(*pt) for pt in eyes]).T
    mx,my=point(*lips)
    rig.bone('Chest',None,[0,-1.18,0])
    rig.bone('Neck','Chest',[0,-.66,0])
    rig.bone('Head','Neck',[mx,-.34,.08])
    rig.bone('Jaw','Head',[mx,my+.06,.26])
    front=smooth(.03,.26,z)
    neck=smooth(-.88,-.48,y)
    skull=neck*smooth(-.61,-.32,y)
    jaw=skull*front*smooth(my+.035,my-.135,y)*(1-smooth(.19,.39,abs(x-mx)))
    hair=neck*smooth(.235,.45,abs(x))*smooth(.3,-.42,y)
    w={'Chest':1-neck,'Neck':neck-skull,'Head':skull-jaw,'Jaw':jaw}
    w={k:v*(1-hair) for k,v in w.items()}
    tags=np.full(len(x),8)
    for i,k in enumerate(['.R','.L']):
        sel=(x<mx) if i==0 else (x>=mx)
        rig.bone('Hair'+k,'Head',[ex[i]*2.1,.04,.15])
        rig.bone('Eye'+k,'Head',[ex[i],ey[i],.33])
        w['Hair'+k]=sel*hair
        weight=front*np.exp(-((x-ex[i])/.09)**2-((y-ey[i])/.046)**2)
        for key in list(w):w[key]*=1-weight
        w['Eye'+k]=weight
        tags[weight>.48]=30+i
    texture(rig,p,f,uv,w,tags)
    x,y,z=rig.p.T
    idx=(x>=mx).astype(int)
    dx=x-ex[idx];dy=y-ey[idx]
    X=x-mx;Y=y-my
    front=smooth(.04,.23,z)
    def bell(x,y):return np.exp(-x*x-y*y)*front
    def morph(name,dx=0,dy=0,dz=0):
        rig.shapes[name]=np.stack(np.broadcast_arrays(dx,dy,dz),1)
    lip=bell(X/.142,Y/.082);corner=bell((abs(X)-.106)/.07,Y/.078)
    brow=bell(dx/.134,(dy-.113)/.067)
    morph('Open',dy=lip*np.tanh(Y*66)*.044,dz=lip*.009)
    morph('Smile',dx=corner*np.sign(X)*.02,dy=corner*.052)
    morph('Brow',dy=dx*np.sign(X)*brow*.8)
    morph('Blink',dy=-dy*bell(dx/.15,dy/.11)*1.19)
    morph('Round',dx=-X*lip*.61,dz=lip*.031)
    morph('Concern',dy=brow*.062*clip(1.4-abs(X)*4))
    def pose(t,say):
        a,b=np.sin(t),np.cos(t)
        d={'Neck':(.019*a,.034*b,0),'Head':(.027*a,-.067*b,.023*a),'Jaw':(.044*abs(a)*say,0,0)}
        for k in ['.L','.R']:
            d['Eye'+k]=(.018*b,.029*np.sin(2*t),0)
            d['Hair'+k]=(.03*a,.018*b,.02*a)
        return d
    clips={k:(dur,[pose(t,i) for t in np.linspace(0,2*np.pi,13)]) for i,(k,dur) in enumerate([('Idle',4),('Speak',2.1)])}
    rig.export(clips)
    rig.bake({'idle':(1,[{},{}])})
    morphs=np.column_stack([rig.shapes[k][:,1] for k in ['Open','Smile','Brow','Blink','Concern']]+
        [rig.shapes['Round'][:,0],rig.shapes['Smile'][:,0],rig.shapes['Round'][:,2]])
    (dest/f'{who}-face.bin').write_bytes(np.rint(morphs[rig.f.ravel()]*1000).clip(-127,127).astype('i1').tobytes())
    return [mx,my]

if __name__=='__main__':
    for who in sys.argv[1:]:
        assert who in ('orren','lys')
        body(who)
        mouth=head(who)
        meta={who+'-'+k:json.loads((root.parent/who/(k+'.json')).read_text()) for k in ['body','head']}
        meta[who+'-head']['mouth']=mouth
        meta[who+'-body']['clips']['smash' if who=='orren' else 'cast']=meta[who+'-body']['clips']['work']
        meta[who+'-body']['clips']['call']=meta[who+'-body']['clips']['work']
        (dest/(who+'.json')).write_text(json.dumps(meta,indent=2)+'\n')
