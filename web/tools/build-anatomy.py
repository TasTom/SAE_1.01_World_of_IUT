"""Build articulated objects and the matching triangle stream from UV edition C."""
import io,sys,copy,runpy,json,struct
from pathlib import Path
import numpy as np
import cv2
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter,distance_transform_edt
from scipy.spatial.transform import Rotation

tools=runpy.run_path('web/tools/uv-bake.py')
base=tools['root'].parent/'anatomie'
def smooth(a,b,x):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
def unit(a):
    return a/np.maximum(1e-9,np.linalg.norm(a,axis=-1,keepdims=True))
def grid(n,m):
    a=np.arange((n-1)*m).reshape(-1,m)[:,:-1].ravel()
    return np.vstack([np.stack([a,a+1,a+m],1),np.stack([a+1,a+1+m,a+m],1)])
def surface(p,f):
    a,b,c=p[f].transpose(1,0,2)
    n=np.zeros_like(p)
    cross=np.cross(b-a,c-a)
    for i in f.T:np.add.at(n,i,cross)
    n[np.linalg.norm(n,axis=1)<1e-8]=[0,0,1]
    return unit(n)
def shell(rows,n=20):
    # y, center x, center z, transverse and sagittal radii; ordered top to bottom
    a=np.linspace(0,2*np.pi,n+1)
    p=np.vstack([np.stack([x+w*np.sin(a),np.full_like(a,y),z+d*np.cos(a)],1) for y,x,z,w,d in rows])
    return p,grid(len(rows),n+1)[:,::-1]

class Actor:
    def __init__(self,who,kind):
        self.who=who;self.kind=kind;self.small=kind=='body';self.lys=who=='lys'
        self.key=who+'-'+kind
        self.src=base/'source'/who
        self.dst=base/'D'/who
        self.dst.mkdir(parents=True,exist_ok=True)
        self.doc,self.buf,self.arr=tools['unpack'](self.src/(kind+'.glb'))
        self.mesh=self.doc['meshes'][0]
        self.prim=self.mesh['primitives'][0]
        self.nodes=self.doc['nodes']
        self.bones=[self.nodes[i]['name'] for i in self.doc['skins'][0]['joints']]
        self.geo={k:self.arr(i).copy() for k,i in self.prim['attributes'].items()}
        self.f=self.arr(self.prim['indices']).reshape(-1,3)
        self.p=self.geo['POSITION']
        self.uv=self.geo['TEXCOORD_0']
        self.atlas=np.asarray(Image.open(io.BytesIO(self.buf[self.doc['images'][0]['bufferView']]))).copy()
        self.targets=[self.arr(t['POSITION']).copy() for t in self.prim.get('targets',[])]
        self.meta=json.loads((self.src/(who+'.json')).read_text())[self.key]
        self.parts={}
        guide=np.load(base/(self.key+'-map.npz'))
        self.depth=guide['depth'];self.scale=float(guide['scale']);self.origin=float(guide['origin'])
        self.cx=self.depth.shape[1]/2
        self.skin=np.array([245,191,157] if self.lys else [193,120,83])
        if self.small:
            self.eyes=[(451,434,28,18),(563,428,29,19)] if self.lys else [(474,282,22,9),(554,278,22,9)]
        else:
            self.eyes=[(591,584,55,36),(824,568,60,42)] if self.lys else [(620,504,43,15),(806,498,45,16)]
    def add(self,name,p,f,joint,rgb,tag=8,blink=None):
        p=np.array(p,float);n=len(p)
        bones=np.zeros((n,4),'u1');weights=np.zeros((n,4),'f')
        if isinstance(joint,str):
            bones[:,0]=self.bones.index(joint);weights[:,0]=1
        else:
            for k,(bone,weight) in enumerate(joint.items()):
                bones[:,k]=self.bones.index(bone);weights[:,k]=weight
        attr={'POSITION':p,'NORMAL':surface(p,f),'TEXCOORD_0':np.zeros((n,2)),
              'JOINTS_0':bones,'WEIGHTS_0':weights,'COLOR_0':(np.broadcast_to(rgb,(n,3)).clip(0,255)/255.)**2.2}
        shapes=[np.zeros_like(p) for _ in self.targets]
        if blink is not None and shapes:shapes[3]=blink
        self.parts.setdefault(name,[]).append((attr,f,shapes,np.full(len(f),tag)))
    def project(self,p):
        return self.cx+p[...,0]*self.scale,(self.origin-p[...,1])*self.scale
    def separate(self):
        p,f=self.p,self.f
        center=p[f].mean(1)
        x,y,z=center.T
        u,v=self.project(center)
        labels=np.full(len(f),'Garment',dtype='U20')
        ax=np.abs(x)
        if self.small:
            # Face boundary, ear line, forehead fringe and the two long braids.
            if self.lys:
                face=(abs(u-512)<107)&(v>392-.38*(u-512))&(v<557)&(z>.045)
                hair=(v<485)|((abs(u-516)>74)&(abs(u-516)<166)&(v<735)&(z>.04))
                neck=(abs(x)<.091)&(v<624)&(v>451)&(z>0)
                hands=(v>975)&(ax>.475)
            else:
                face=(abs(u-511)<103)&(v>225)&(v<342)&(z>.06)
                hair=(v<421)&((v<350)|(z>.045)|(z<0))
                neck=(abs(x)<.105)&(v>386)&(v<566-abs(u-520)*1.6)&(z>.03)
                hands=(v>951)&(ax>.47)
            labels[hair]='Hair'
            labels[neck|face]='Face'
            if not self.lys:
                labels[(v<436)&(v>308+abs(u-514)*.55)&(abs(u-514)<80)&(z>.082)]='Beard'
                labels[(v>734)&(v<984)&(ax>.45)]='Forearms'
                labels[(v<238)&(v>148)&(abs(u-512)<115)&(z>.074)]='Goggles'
            labels[hands]='discard'
            if not self.lys:labels[:72]='Hammer'
            labels[(v>1550 if self.lys else v>1590)]='Boots'
        elif self.lys:
            fringe=np.interp(u,[470,540,664,754,804,890,956],[550,501,501,438,369,462,545])
            face=(v>fringe)&(v<812)&(abs(u-712)<np.interp(v,[480,618,725,813],[215,210,154,49]))&(z>.14)
            neck=(v>731)&(v<1049-abs(u-710)*.79)&(abs(u-710)<126)&(z>-.06)
            labels[(v<773)|((abs(u-721)>164)&(abs(u-721)<388)&(v<1165)&(z>-.08))]='Hair'
            labels[face|neck]='Face'
            labels[(v<462)&(abs(u-695)>193)&(z>.08)]='Flowers'
        else:
            face=(abs(u-711)<234)&(v>365)&(v<645+abs(u-710)*.05)&(z>.23)
            neck=(v>756)&(v<1128-abs(u-705)*1.12)&(abs(u-705)<145)&(z>0)
            labels[(v<798)|((v<924)&(abs(u-720)<332)&(abs(u-720)>182)&(z>.04))]='Hair'
            labels[face|neck]='Face'
            labels[(v>579+np.maximum(0,80-abs(u-711))*.64)&(v<888-abs(u-710)*.47)&(abs(u-710)<196)&(z>.285)]='Beard'
            labels[(v>159)&(v<406)&(z>.33)&(abs(u-710)<231)]='Goggles'
        # Facial landmarks are independent of the painted original. Remove
        # its duplicate iris on the UV chart under each new ocular surface.
        self.clean_eyes()
        for name in sorted(set(labels)-{'discard'}):
            group=np.where(labels==name)[0]
            ids,sub=np.unique(f[group],return_inverse=True)
            attr={k:val[ids].copy() for k,val in self.geo.items()}
            shapes=[val[ids].copy() for val in self.targets]
            if not self.small:
                joints=attr['JOINTS_0']
                for key in ['Eye.L','Eye.R']:
                    joints[joints==self.bones.index(key)]=self.bones.index('Head')
                # Blender replaces repeated influences rather than summing
                # them, so combine weights after removing the old iris bones.
                for k in range(1,4):
                    for prev in range(k):
                        same=joints[:,prev]==joints[:,k]
                        attr['WEIGHTS_0'][same,prev]+=attr['WEIGHTS_0'][same,k]
                        attr['WEIGHTS_0'][same,k]=0
                shapes[3]*=0
            region={'Face':249,'Hair':247,'Flowers':248,'Beard':247,'Hammer':248,'Goggles':248}.get(name,246)
            if self.small and name=='Garment':
                region=np.where(abs(y[group]-(1.405 if self.lys else 1.55))<.087,248,246)
            if not self.small:region=12 if name=='Hair' else 8
            self.parts[name]=[(attr,sub.reshape(-1,3),shapes,np.broadcast_to(region,len(group)))]
    def clean_eyes(self):
        p=self.p;f=self.f;u,v=self.project(p)
        for cx,cy,w,h in self.eyes:
            zone=(((u-cx)/w)**2+((v-cy)/h)**2<4.6)&(p[:,2]>.03)
            tri=f[zone[f].any(1)]
            for indices,x,y,b in tools['raster'](self.uv[tri]*2048,2048):
                t=tri[indices]
                a=((u[t]*b).sum(1)-cx)/w
                d=((v[t]*b).sum(1)-cy)/h
                r=(a/1.06)**2+(d/1.03)**2
                blend=1-smooth(.87,1.5,r)
                rgb=self.atlas[y,x].astype(float)
                self.atlas[y,x]=rgb+(self.skin-rgb)*blend[:,None]
    def tailor(self):
        # Add turned hems only along actual mesh borders. Welding by position
        # avoids mistaking internal UV islands for garment boundaries.
        for name in ['Garment','Hair','Beard','Flowers','Goggles','Boots','Forearms','Face']:
            if name not in self.parts:continue
            a,f,shapes,tags=self.parts[name][0]
            p=a['POSITION'];x,y,z=p.T
            if self.small and name in ('Forearms','Garment'):
                cuff=1.43 if self.lys else 1.47
                w=smooth(.47,.53,abs(x))*smooth(cuff+.11,cuff-.035,y)
                pivot=np.where(x<0,.025,-.018)
                z+=w*(pivot+.064*np.tanh((z-pivot)*10)-z)
            if name=='Face':
                # Round the cheekbones and define the nose bridge.
                u,v=self.project(p)
                (l,ly,w,h),(r,ry,_,_)=self.eyes
                eyeY=(ly+ry)/2
                nose=(l+r)/2
                relief=np.exp(-((u-nose)/(.44*w))**2-((v-eyeY-.83*w)/(.96*w))**2)
                cheeks=np.exp(-((abs(u-nose)-2.1*w)/(.92*w))**2-((v-eyeY-.84*w)/(.65*w))**2)
                z+=smooth(.04,.14,z)*w/self.scale*(.196*relief+.069*cheeks)
                continue
            _,rev=np.unique(p,axis=0,return_inverse=True)
            edges=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]])
            key=np.sort(rev.ravel()[edges],axis=1)
            _,first,count=np.unique(key,axis=0,return_index=True,return_counts=True)
            boundary=edges[first[count==1]]
            if len(boundary)==0:continue
            ids,edge=np.unique(boundary,return_inverse=True)
            edge=edge.reshape(-1,2)
            n=len(p);i,j=edge.T+n
            t=first[count==1]%len(f)
            wall=np.vstack([np.stack([ids[edge[:,1]],ids[edge[:,0]],i],1),
                            np.stack([ids[edge[:,1]],i,j],1)])
            thick=(.009 if self.small else .017)*(1.7 if name=='Hair' else 1.)
            more={k:v[ids].copy() for k,v in a.items()}
            more['POSITION']-=more['NORMAL']*thick
            a={k:np.vstack([v,more[k]]) for k,v in a.items()}
            shapes=[np.vstack([s,s[ids]]) for s in shapes]
            self.parts[name]=[(a,np.vstack([f,wall]),shapes,np.r_[tags,tags[t],tags[t]])]
    def strands(self):
        # Free-standing tapered temple locks, attached to the lateral hair bones.
        for s,side in [(-1,'R'),(1,'L')]:
            if self.small:
                path=[(414,354),(407,417),(421,480),(435,509)] if self.lys else [(423,203),(412,240),(413,292),(421,308)]
                center=512
            else:
                path=[(496,443),(484,523),(510,616),(529,680)] if self.lys else [(477,379),(467,445),(473,517),(491,562)]
                center=714
            for strand in range(2):
                knots=np.array(path)
                t=np.linspace(0,1,11)
                u=center+s*(center-np.interp(t,[0,.34,.7,1],knots[:,0])+strand*9)
                v=np.interp(t,[0,.34,.7,1],knots[:,1])-strand*t*29
                z=map_coordinates(gaussian_filter(self.depth,2),[v,u],order=1)
                rows=[]
                for u0,v0,z0,a in zip(u,v,z,t):
                    width=(.009 if self.small else .017)*(1-.9*a**3)*(.68 if strand else 1)
                    rows.append([self.origin-v0/self.scale,(u0-self.cx)/self.scale,z0+width*(.18-1.65*(1-a)**6),width,width*.68])
                if z.min()<-.1:continue
                pos,faces=shell(rows,8)
                color=np.array([125,68,43] if self.lys else [144,62,27])
                band=np.tile(.88+.32*np.cos(np.linspace(-2,2,9)),11)
                bone=('Braid.' if self.small else 'Hair.')+side
                self.add('Locks.'+side,pos,faces,{'Head':1-np.repeat(t*.5,9),bone:np.repeat(t*.5,9)},
                         band[:,None]*color,247 if self.small else 12)
    def eyes3d(self):
        for index,(cx,cy,w,h) in enumerate(self.eyes):
            side='R' if index==0 else 'L'
            sx=1 if index else -1
            # A convex socket seated on the measured orbital surface.
            scale=self.scale
            local=gaussian_filter(self.depth,1.8)
            def xyz(x,y,lift):
                a=cx+x*w;b=cy-y*h-sx*x*h*.14
                z=map_coordinates(local,[b,a],order=1,mode='nearest')
                return np.stack([(a-self.cx)/scale,self.origin-b/scale,z+lift*w/scale],-1)
            def iris(u,v):
                radius=np.hypot((u+sx*.04)/(.66 if self.lys else .5),(v-.18)/(1.13 if self.lys else 1.43))
                rgb=np.broadcast_to([234,212,192] if self.lys else [221,199,184],u.shape+(3,)).copy().astype(float)
                a=np.arctan2(v-.13,u)
                glint=1+.12*np.sin(a*19)+.07*np.sin(a*34)
                shade=np.clip(.73-.52*v,.23,1.35)*glint
                pigment=[97,137,61] if self.lys else [66,109,135]
                rgb[radius<1.03]=[42,37,35]
                m=radius<.88
                rgb[m]=shade[m,None]*np.array(pigment)
                rgb[radius<.54]=[24,24,31]
                rgb[np.hypot((u+.19)*1.6,(v-.39))<.19]=[255,250,235]
                rgb[np.hypot((u-.18)*1.6,(v+.36))<.09]=[186,228,221]
                return rgb*(1-.46*smooth(.12,.94,v))[:,:,None]
            def surface_grid(n,m):
                return np.meshgrid(np.linspace(-1,1,m),np.linspace(0,1,n))
            n,m=(17,33) if self.small else (31,61)
            x,t=surface_grid(n,m)
            arch=np.maximum(.006,1-x*x)**.68
            y=(2*t-1)*arch
            p=xyz(x,y,.045+.091*(1-x*x)*np.sin(np.pi*t))
            closed=xyz(x,-.18*arch+.03*y,.09+0*x)
            self.add('Ocular.'+side,p.reshape(-1,3),grid(n,m),'Head' if self.small else 'Eye.'+side,
                     iris(x,y).reshape(-1,3),249 if self.small else 30+index,(closed-p).reshape(-1,3))
            # Separate upper/lower skin and lash rim, driven by Blink.
            for s in [-1,1]:
                for rim in (False,True):
                    n=3 if rim else 8
                    x,t=surface_grid(n,m)
                    arch=np.maximum(.004,1-x*x)**.68
                    edge=s*arch
                    if rim:
                        width=.183 if s==1 else .037
                        y=edge+(t-.55)*width
                        cy2=-.18*arch+(t-.55)*width
                        lift=.069+0*x
                        pigment=[49,26,26] if s==1 else [123,67,51]
                    else:
                        y=edge*(1+.32*t)
                        cy2=(-.18*arch)*(1-t)+t*1.32*edge
                        lift=.056*(1-t)+.006
                        pigment=(self.skin*(.9+.09*t[:,:,None])).reshape(-1,3)
                    p=xyz(x,y,lift);q=xyz(x,cy2,lift+.012*(1-t))
                    self.add('Lids',p.reshape(-1,3),grid(n,m)[:,::s],'Head',pigment,
                             249 if self.small else 8,(q-p).reshape(-1,3))

    def scaffold(self):
        if self.small:
            H=2.69 if self.lys else 2.84
            torso=[(.805,0,0,.042,.032),(.766,0,0,.097,.045),(.716,0,0,.103,.052),
                   (.645,0,0,.078,.05),(.57,0,0,.066,.046),(.505,0,0,.082,.055),(.444,0,0,.07,.047),(.424,0,0,.001,.001)]
            p,f=shell(np.asarray(torso)*H)
            w=smooth(.50,.68,p[:,1]/H)
            self.add('Anatomy',p,f,{'Chest':w,'Hips':1-w},[77,58,51] if self.lys else [57,59,65],246)
            # Fitted underlayer and shoulder/leg volumes, distinct from outer clothes.
            for s,side in [(-1,'.R'),(1,'.L')]:
                rows=[(.48,.052,.04),(.425,.054,.041),(.35,.057,.037),(.285,.061,.027),
                      (.258,.063,.026),(.20,.066,.027),(.11,.066,.017),(.067,.067,.013)]
                p,f=shell(np.array([[y,s*x,0,w,w] for y,x,w in rows])*H,14)
                w=smooth(.22,.29,p[:,1]/H)
                self.add('Anatomy',p,f,{'Thigh'+side:w,'Knee'+side:1-w},[56,47,42],246)
                p,f=shell(np.array([[y,s*x,0,w,w] for y,x,w in [(.769,.103,.012),(.733,.126,.025),
                    (.673,.153,.023),(.626,.177,.02),(.563,.201,.016),(.506,.222,.015)]])*H,14)
                w=smooth(.595,.669,p[:,1]/H)
                self.add('Anatomy',p,f,{'Arm'+side:w,'Elbow'+side:1-w},self.skin*.88,249)
            p,f=shell(np.asarray([(.94,0,0,.001,.001),(.914,0,0,.046,.045),(.874,0,0,.052,.048),
                  (.83,0,.006,.041,.041),(.804,0,.012,.024,.024),(.794,0,.012,.001,.001)])*H,28)
            self.add('Anatomy',p,f,'Head',self.skin*.94,249)
            p,f=shell(np.asarray([(.853,0,0,.031,.031),(.794,0,0,.028,.027),(.733,0,0,.038,.034)])*H)
            self.add('Anatomy',p,f,'Neck',self.skin*.87,249)
        else:
            p,f=shell([(y,0,z,w,d) for y,z,w,d in [(.71,.025,.001,.001),(.62,.015,.24,.21),
               (.456,.038,.374,.326),(.27,.052,.417,.37),(.096,.086,.399,.346),
               (-.095,.13,.324,.273),(-.249,.172,.238,.198),(-.34,.19,.142,.118),(-.359,.204,.001,.001)]],36)
            if not self.lys:p[:,2]+=.12
            self.add('Anatomy',p,f,'Head',self.skin*.94)
            p,f=shell([(-.16,0,.045,.142,.14),(-.38,0,.03,.125,.113),(-.625,0,.005,.137,.112),
                       (-.739,0,-.01,.171,.124),(-.89,0,-.02,.317,.151),(-1.02,0,-.025,.505,.17),
                       (-1.183,0,-.015,.61,.15),(-1.205,0,0,.001,.001)],32)
            w=smooth(-.86,-.48,p[:,1])
            self.add('Anatomy',p,f,{'Neck':w,'Chest':1-w},self.skin*.82)

    def fit(self):
        # Constrain the support geometry between the front and back of the
        # original shell, not the midpoint of its bounding box.
        x,y=self.project(self.p)
        H,W=self.depth.shape
        uv=np.stack([x,y],1)
        back=np.full((H,W),10,'f')
        for tri,u,v,bary in tools['raster'](uv[self.f],max(H,W)):
            ok=(u<W)&(v<H)
            np.minimum.at(back,(v[ok],u[ok]),(self.p[self.f[tri[ok]],2]*bary[ok]).sum(1))
        good=(self.depth-back)>.044
        dist=distance_transform_edt(good)
        valid=dist>(10 if self.small else 17)
        nearest=distance_transform_edt(~valid,return_distances=False,return_indices=True)
        for section,(attr,f,_,_) in enumerate(self.parts['Anatomy']):
            p=attr['POSITION']
            x,y=self.project(p)
            row,col=nearest[:,np.rint(y).astype(int).clip(0,H-1),np.rint(x).astype(int).clip(0,W-1)]
            p[:,0]=(col-self.cx)/self.scale
            p[:,1]=self.origin-row/self.scale
            hi=self.depth[row,col]
            lo=back[row,col]
            p[:,2]=.5*(hi+lo)+.54*(hi-lo)*np.tanh((p[:,2]-p[:,2].mean())/(.09 if self.small else .27))*.58
            if self.small and section in (2,4):
                # Use the animated sleeve's medial axis. At the armpit the
                # torso and sleeve join, so constrain both radius and centre.
                s=-1 if section==2 else 1
                for first in range(0,len(p),15):
                    seg=p[first:first+15]
                    row=int(np.clip(np.round((self.origin-seg[:,1].mean())*self.scale),0,H-1))
                    arm=np.where(good[row]&((np.arange(W)-self.cx)*s>110))[0]
                    if not self.lys and s<0 and row>762:arm=arm[arm>135]
                    outside=arm.max() if s==1 else arm.min()
                    center=int(outside-s*(33 if self.lys else 45))
                    center=int(arm[np.argmin(abs(arm-center))])
                    seg[:,0]=(center-self.cx)/self.scale+(seg[:,0]-seg[:,0].mean())*.46
                    seg[:,2]=(seg[:,2]-seg[:,2].mean())*.28+.5*(self.depth[row,center]+back[row,center])
                    seg[:,1]=self.origin-row/self.scale
            elif self.small:
                p[:,0]*=.85 if section==0 else .94
            attr['NORMAL']=surface(p,f)
    def hands(self):
        for s,side in [(-1,'R'),(1,'L')]:
            grip=not self.lys and s<0
            name='Hand.'+side
            x=s*(.598 if self.lys else .622)
            z=(.031 if s<0 else -.015) if self.lys else (.037 if s<0 else -.017)
            y=1.387 if self.lys else 1.432
            w=.068 if self.lys else .082
            # Separate palm, then five tapering digits with bent knuckles.
            palm=[(y+.085,x-s*.025,z,w*.59,w*.59),(y+.012,x,z,w*.94,w*.81),
                  (y-.025,x+s*.012,z,w,w*.74),(y-.086,x+s*.037,z+.011,w*1.12,w*.69),
                  (y-.128,x+s*.05,z+.022,w*.91,w*.53),(y-.149,x+s*.05,z+.026,w*.04,w*.04)]
            p,f=shell(palm,16)
            wrist=smooth(y-.056,y+.04,p[:,1])
            self.add(name,p,f,{name:1-wrist,'Elbow.'+side:wrist},self.skin*.95,249)
            # A soft cuff bridges the seam under the sleeve in every pose.
            height=y+.035
            for delta,radius,colour in [(0,1,[74,91,52] if self.lys else [84,46,34]),
                                        (-.034,1.035,[217,165,79]),(.036,1.035,[183,129,65])]:
                length=.04 if not delta else .005
                rows=[(height+delta+off,x-s*(.011+.27*(off+delta)),z-.006,w*1.11*radius,w*1.07*radius) for off in [length,-length]]
                p,f=shell(rows,16)
                self.add('Cuffs',p,f,{name:.6,'Elbow.'+side:.4},colour,248)
            for i in range(5):
                a=(i-1.5)*.48
                r=w*(.245 if i!=4 else .318)
                length=w*[1.26,1.49,1.39,1.12,1.24][i]
                rows=[]
                for t,d in [(0,.91),(.22,1),(.49,.91),(.63,.88),(.82,.77),(.94,.63),(1,.12)]:
                    if i==4:
                        u=x-s*w*(.57+.60*np.sin(t*1.65))
                        v=y-.018-t*length
                        depth=z+w*(.12+.52*t)
                    else:
                        u=x+s*(.044+a*w*(1+.19*t)+.048*t)
                        v=y-.093-t*length
                        depth=z+.013+w*(.18+.45*t*t)
                    if grip:
                        u=-.647+(t-.47)*(.123 if i<4 else -.12)
                        v=1.345+(i-1.5)*.032-.024*t if i<4 else 1.344-.061*t
                        depth=.065+(.048 if i<4 else -.035)*np.sin(np.pi*t)
                    rows.append([v,u,depth,r*d,r*d*.9])
                if grip:
                    p,f=shell([(u,v,d,a,b) for v,u,d,a,b in rows],10)
                    p=p[:,[1,0,2]]
                    if i==4:f=f[:,::-1]
                else:p,f=shell(rows,10)
                self.add(name,p,f,name,self.skin*(.95+.022*i),249)

    def write(self):
        doc=self.doc
        # Retain animation samplers and inverse bind matrices. Rebuild the
        # geometry accessors rather than leaving the fused mesh in the file.
        old=doc['accessors']
        oldViews=doc['bufferViews']
        doc['accessors']=[];doc['bufferViews']=[];doc['meshes']=[]
        chunks=[]
        def store(data):
            chunks.append(data)
            doc['bufferViews'].append({'buffer':0})
            return len(chunks)-1
        def copyaccess(i):
            desc=old[i].copy();desc['bufferView']=store(self.buf[desc['bufferView']])
            doc['accessors'].append(desc)
            return len(doc['accessors'])-1
        def put(data,typ='f',bounds=False):
            a=np.asarray(data,{'f':'<f4','u':'<u4','b':'u1'}[typ]).reshape(len(data),-1)
            assert np.isfinite(a).all()
            desc=dict(bufferView=store(a.tobytes()),componentType={'f':5126,'u':5125,'b':5121}[typ],
                      count=len(a),type={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4'}[a.shape[1]])
            if bounds:desc.update(min=a.min(0).tolist(),max=a.max(0).tolist())
            doc['accessors'].append(desc)
            return len(doc['accessors'])-1
        image=io.BytesIO()
        Image.fromarray(self.atlas).save(image,format='PNG',compress_level=4)
        doc['images'][0]['bufferView']=store(image.getvalue())
        doc['materials'].append(dict(name='Detail',doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.65)))
        skin=doc['skins'][0]
        skin['inverseBindMatrices']=copyaccess(skin['inverseBindMatrices'])
        lookup={}
        self.clipValues={}
        for anim in doc['animations']:
            for sample in anim['samplers']:
                for key in ['input','output']:
                    i=sample[key]
                    if i not in lookup:
                        lookup[i]=copyaccess(i)
                        desc=old[i]
                        self.clipValues[lookup[i]]=np.frombuffer(self.buf[desc['bufferView']],'<f4').reshape(desc['count'],-1)
                    sample[key]=lookup[i]
        if hasattr(self,'speech_clip'):
            self.speech_clip(doc,put)
        runtime=[]
        for name in ['Face']+sorted(set(self.parts)-{'Face'}):
            group=self.parts[name]
            attrs,faces,shapes,regions=zip(*group)
            val={key:np.vstack([a[key] for a in attrs]) for key in attrs[0]}
            f=np.vstack([tri+offset for tri,offset in zip(faces,np.cumsum([0]+[len(a['POSITION']) for a in attrs]))])
            morph=[np.vstack(items) for items in zip(*shapes)]
            assert np.max(abs(val['WEIGHTS_0'].sum(1)-1))<.001
            val['JOINTS_0'][val['WEIGHTS_0']==0]=0
            primitive=dict(attributes={k:put(v,'b' if k=='JOINTS_0' else 'f',k=='POSITION') for k,v in val.items()},
                           indices=put(f.ravel(),'u'),material=int('COLOR_0' in val))
            mesh=dict(name=str(name),primitives=[primitive])
            meshId=len(doc['meshes'])
            node=dict(name=str(name),mesh=meshId,skin=0)
            if meshId==0:self.nodes[0]=node
            else:
                doc['scenes'][0]['nodes'].append(len(self.nodes))
                self.nodes.append(node)
            if morph:
                primitive['targets']=[{'POSITION':put(delta,bounds=True)} for delta in morph]
                mesh.update(weights=[0]*len(morph),extras=self.mesh['extras'])
                if meshId:
                    for anim in doc['animations']:
                        sample=next(t['sampler'] for t in anim['channels'] if t['target']['path']=='weights')
                        anim['channels'].append(dict(sampler=sample,target=dict(node=len(self.nodes)-1,path='weights')))
            doc['meshes'].append(mesh)
            runtime.append((str(name),val,f,morph,np.concatenate(regions)))
        doc['asset']['generator']='Kavok / '+('Orbites H' if self.meta.get('closedOrbits') else 'Regard G' if self.meta.get('eyeRig') else 'Portrait F' if self.meta.get('sculpted') else 'Parole E' if self.meta.get('oralGeometry') else 'Anatomie D')
        if hasattr(self,'materials'):self.materials(doc)
        tools['pack'](self.dst/(self.kind+'.glb'),doc,chunks)
        self.runtime(runtime)

    def runtime(self,parts):
        data=[v for v in parts if v[0]!='Anatomy']
        att={k:np.vstack([a[k] for _,a,_,_,_ in data]) for k in ['POSITION','JOINTS_0','WEIGHTS_0']}
        rgb=[];tags=[];corners=[];layers=[];offset=0
        for name,a,f,m,tag in data:
            uv=a['TEXCOORD_0']
            if 'COLOR_0' in a:color=a['COLOR_0']**(1/2.2)*255
            else:
                u,v=(uv*2048).astype(int).clip(0,2047).T
                color=self.atlas[v,u]
            rgb.append(color[f.ravel()]);tags.append(np.repeat(tag,3))
            corners.append(f.ravel()+offset)
            layers.append(dict(name=name,count=f.size))
            offset+=len(uv)
        idx=np.concatenate(corners)
        rgba=np.column_stack([np.vstack(rgb),np.concatenate(tags)]).astype('u1')
        poses=[]
        if self.small:
            parents={c:i for i,n in enumerate(self.nodes) for c in n.get('children',[])}
            bind=np.array([n['translation'] for n in self.nodes[1:1+len(self.bones)]])
            pos=bind.copy()
            for i in range(len(pos)):
                if i+1 in parents:pos[i]+=pos[parents[i+1]-1]
            for anim in self.doc['animations']:
                turns={}
                for channel in anim['channels']:
                    if channel['target']['path']!='rotation':continue
                    sampler=anim['samplers'][channel['sampler']]
                    turns[channel['target']['node']-1]=Rotation.from_quat(self.clipValues[sampler['output']]).as_matrix()
                count=self.meta['clips'][anim['name']][1]
                for frame in range(count):
                    matrices=[]
                    for i,pivot in enumerate(pos):
                        mat=np.eye(4)
                        if i in turns:mat[:3,:3]=turns[i][frame]
                        mat[:3,3]=pivot-mat[:3,:3]@pivot
                        matrices.append(matrices[parents[i+1]-1]@mat if i+1 in parents else mat)
                    blend=(np.asarray(matrices)[att['JOINTS_0']]*att['WEIGHTS_0'][:,:,None,None]).sum(1)
                    poses.append(np.einsum('nij,nj->ni',blend[:,:3,:3],att['POSITION'])+blend[:,:3,3])
        else:
            poses=[att['POSITION']]
            ds=[np.vstack([m[i] for _,a,f,m,t in data]) for i in range(6)]
            packed=np.column_stack([ds[i][:,1] for i in [0,1,2,3,5]]+[ds[4][:,0],ds[1][:,0],ds[4][:,2]])
            if self.meta.get('eyeRig'):
                # Eyelids follow the curvature of the eyeball. They do not
                # use Round, so share its Z slot without growing the stream.
                start=0
                for name,a,_,_,_ in data:
                    end=start+len(a['POSITION'])
                    if name=='Lids' or name.startswith('Lashes.'):
                        packed[start:end,7]=ds[3][start:end,2]
                    elif name.startswith(('Iris.','Pupil.','Light.')):
                        # Local dz/dx and dz/dy so a glance follows each
                        # curved orbit. These pieces have no oral morphs.
                        u,v=self.project(a['POSITION'])
                        field=getattr(self,'ocularDepth',self.orbit)
                        du=map_coordinates(field,[v,u+2],order=1)-map_coordinates(field,[v,u-2],order=1)
                        dv=map_coordinates(field,[v-2,u],order=1)-map_coordinates(field,[v+2,u],order=1)
                        packed[start:end,6]=du*self.scale*.012
                        packed[start:end,7]=dv*self.scale*.012
                    start=end
            (self.dst/(self.who+'-face.bin')).write_bytes(np.rint(packed[idx]*1000).clip(-127,127).astype('i1').tobytes())
        pts=np.asarray(poses)[:,idx]
        assert len(poses)==self.meta['frames'] and abs(pts).max()<5.42
        self.meta.update(vertices=len(idx),layers=layers,min=pts.min((0,1)).tolist(),max=pts.max((0,1)).tolist())
        (self.dst/(self.key+'.bin')).write_bytes(rgba.tobytes()+np.rint(pts*6000).astype('<i2').tobytes())
        print(self.key,len(self.parts),'objects',len(idx)//3,'game triangles',flush=True)

    def build(self):
        self.separate();self.tailor();self.scaffold();self.fit();self.eyes3d();self.strands()
        if self.small:self.hands()
        self.write()

if __name__=='__main__':
    for who in sys.argv[1:]:
        meta={}
        for kind in ['head','body']:
            actor=Actor(who,kind);actor.build()
            meta[actor.key]=actor.meta
        (actor.dst/(who+'.json')).write_text(json.dumps(meta,indent=2))
