"""Portrait edition E. Preserve the D eyes, limbs, wardrobe and speech channels."""
from pathlib import Path
import numpy as np,runpy,sys,json,cv2
from scipy.ndimage import map_coordinates,gaussian_filter
from scipy.spatial import Delaunay,cKDTree
core=runpy.run_path('web/tools/build-anatomy.py')
base=core['base'];grid=core['grid'];smooth=core['smooth']

class SpeakingActor(core['Actor']):
    def __init__(self,who):
        super().__init__(who,'head')
        self.dst=base/'mouth'/'E'/who
        self.dst.mkdir(parents=True,exist_ok=True)
        # Centre of contact, not the centre of the old shader's oval.
        self.u,self.v,self.width=(714,720,55) if self.lys else (718,699,78)
        self.mx=(self.u-self.cx)/self.scale
        self.my=self.origin-self.v/self.scale
        self.r=self.width/self.scale
        self.meta.update(mouth=[self.mx,self.my],oralGeometry=True)
        self.depthField=gaussian_filter(self.depth,2)
        guide=np.load(base/(self.key+'-map.npz'))['rgb']
        y,x=np.ogrid[:guide.shape[0],:guide.shape[1]]
        mask=(((x-self.u)/(self.width*1.07))**2+((y-self.v)/(self.width*.47))**2<1).astype('u1')
        self.clean=cv2.inpaint(guide,mask,5,cv2.INPAINT_TELEA)
    def depth_at(self,x,y):
        return map_coordinates(self.depthField,[self.v-y*self.scale,self.u+x*self.scale],order=1)
    def sample_skin(self,x,y):
        uv=np.stack([self.u+x*self.scale,self.v-y*self.scale],-1).astype('f')
        return cv2.remap(self.clean,uv,None,cv2.INTER_LINEAR).astype(float)
    def prepare(self):
        # Excise the painted contact zone. The inner returns of the new
        # vermilion loops lead into the cavity, not a painted black ellipse.
        x,y,z=self.p.T
        X=(x-self.mx)/self.r;Y=(y-self.my)/self.r
        radius=np.hypot(X,Y/.53)
        remove=((np.hypot(X/1.39,Y/.72)<1)&(z>.27))[self.f].any(1)
        assert remove.sum()>8
        self.cut=self.f[remove]
        ids,inv=np.unique(self.p,axis=0,return_inverse=True)
        edges=np.vstack([self.cut[:,[0,1]],self.cut[:,[1,2]],self.cut[:,[2,0]]])
        _,first,count=np.unique(np.sort(inv.ravel()[edges],axis=1),axis=0,return_index=True,return_counts=True)
        self.rim=edges[first[count==1]]
        self.f=self.f[~remove]
        # Distribute the jaw movement towards the chin. Leave the nose still.
        front=smooth(.19,.38,z)
        influence=front*(1-smooth(1.1,2.25,abs(X)))*smooth(.08,-.5,Y)*(1-smooth(1.1,2.0,-Y))
        zone=front*(1-smooth(1.55,2.4,abs(X)))*(1-smooth(.75,1.38,abs(Y)))
        for k in (0,1,4):self.targets[k]*=(1-zone[:,None])
        self.targets[0][:,1]-=.032*influence
        self.targets[1][:,1]+=.011*zone*smooth(.3,.95,abs(X))
        # D's atlas is reused; erase only residual painted lip corners.
        close=(radius<1.48)&(z>.26)
        tris=self.f[close[self.f].any(1)]
        for idx,u,v,w in core['tools']['raster'](self.uv[tris]*2048,2048):
            tri=tris[idx]
            x=(X[tri]*w).sum(1);y=(Y[tri]*w).sum(1)
            gain=1-smooth(1.,1.27,np.hypot(x,y/.5))
            col=self.sample_skin((x*self.r)[:,None],(y*self.r)[:,None])[:,0]
            self.atlas[v,u]=self.atlas[v,u]*(1-gain[:,None])+col*gain[:,None]
    def layer(self,name,p,f,colors,jaw,opening=0,smile=0,spread=0,purse=0,forward=0):
        n=p.size//3
        jaw=np.broadcast_to(jaw,p.shape[:-1]).ravel()
        self.add(name,p.reshape(n,3),f,{'Head':1-jaw,'Jaw':jaw},np.broadcast_to(colors,p.shape).reshape(n,3),8)
        _,_,shapes,_=self.parts[name][-1]
        for k,axis,v in [(0,1,opening),(1,1,smile),(1,0,spread),(4,0,purse),(4,2,forward)]:
            shapes[k][:,axis]=np.broadcast_to(v,p.shape[:-1]).ravel()
    def contact(self,u):
        # A shallow bow and natural asymmetry for Lys; firmer line for Orren.
        return self.r*((.147 if self.lys else -.052)*u*u+.029*u+.025*np.exp(-((abs(u)-.32)/.22)**2))
    def lips(self):
        for upper in (True,False):
            s=1 if upper else -1
            n,m=22,81
            u,t=np.meshgrid(np.sin(np.linspace(-np.pi/2,np.pi/2,m)),np.linspace(0,1,n))
            arch=np.sqrt(np.maximum(0,1-u*u))
            fullness=(1-u*u)**.78
            outer=smooth(.43,1,t)
            x=self.r*u*(1+.19*outer)
            crest=np.exp(-((abs(u)-.28)/.22)**2)
            height=(.178+.064*crest if upper else .245)*(1 if self.lys else .82)
            roll=smooth(.10,.49,t)
            y=self.contact(u)*(1-outer)+s*self.r*arch*(height*roll*(1-outer)+.58*outer)
            # Closed lips meet; rounded edges roll inward just behind the seam.
            inner=1-smooth(0,.16,t)
            y+=s*(.00025+inner*.006)*fullness*(1-outer)
            z=self.depth_at(x,y)
            volume=(.014 if upper else .018)*(.91 if self.lys else 1.06)
            z+=volume*np.exp(-((t-.30)/.215)**2)*arch-.022*inner+.002*(1-outer)**2
            p=np.stack([self.mx+x,self.my+y,z],-1)
            skin=self.sample_skin(x,y)
            if self.lys:
                red=np.array([179,77,66] if upper else [225,130,112])
            else:
                red=np.array([128,62,48] if upper else [186,100,77])
            color=red*(.68+.30*smooth(.05,.26,t))[:,:,None]
            color+=np.exp(-((t-.32)/.061)**2-(u/.5)**2)[:,:,None]*(6 if upper else 27)
            skinMix=smooth(.36,.63,t)
            color=color*(1-skinMix[:,:,None])+skin*skinMix[:,:,None]
            color*=1-.37*inner[:,:,None]
            ease=smooth(0,.98,outer)
            opening=(.016 if upper else -.048)*fullness*(1-ease)
            if not upper:opening-=.032*ease*arch
            smile=(.025 if self.lys else .022)*smooth(.08,.97,abs(u))*(1-.61*outer)
            reach=1-ease
            self.layer('Lip.Upper' if upper else 'Lip.Lower',p,grid(n,m)[:,::s],color,
                       (0 if upper else .6)*arch,opening,smile,.013*u*reach,-.34*self.r*u*(1-outer),.014*arch*reach)
        self.join(m)
    def join(self,m):
        # Bridge the exact cut edges to the outer lip loops, with the same
        # skin weights and morph deltas on both sides of each seam.
        outer,rev=np.unique(self.p[self.rim.ravel()],axis=0,return_inverse=True)
        edges=rev.reshape(-1,2)
        skin=[self.parts[k][0] for k in ['Face','Beard'] if k in self.parts]
        ids=cKDTree(np.vstack([a['POSITION'] for a,_,_,_ in skin])).query(outer)[1]
        attrs={k:np.vstack([a[k] for a,_,_,_ in skin])[ids] for k in skin[0][0]}
        shapes=[np.vstack(arr)[ids] for arr in zip(*(s for _,_,s,_ in skin))]
        uv=(attrs['TEXCOORD_0']*2048).astype(int).clip(0,2047)
        attrs['COLOR_0']=(self.atlas[uv[:,1],uv[:,0]]/255.)**2.2
        samples=[(attrs,shapes)]
        for name,sl in [('Lip.Upper',slice(-m,None)),('Lip.Lower',slice(-m+1,-1))]:
            a,_,sh,_=self.parts[name][0]
            samples.append(({k:v[sl] for k,v in a.items()},[v[sl] for v in sh]))
        a={k:np.vstack([val[k] for val,_ in samples]) for k in attrs}
        sh=[np.vstack(arr) for arr in zip(*(s for _,s in samples))]
        xy=a['POSITION'][:,:2].copy()
        xy-=np.array([self.mx,self.my])
        xy/=np.array([1.19,.58])*self.r
        # A concave beard outline may require extra vertices on long edges.
        splits=[]
        for _ in range(8):
            f=Delaunay(xy).simplices
            pairs={tuple(sorted(e)) for i in range(3) for e in f[:,[i,(i+1)%3]]}
            bad=np.array([tuple(sorted(e)) not in pairs for e in edges])
            if not bad.any():break
            i,j=edges[bad].T
            k=np.arange(len(i))+len(xy)
            splits.append((i,j,k))
            xy=np.vstack([xy,(xy[i]+xy[j])/2])
            for key,v in a.items():
                extra=(v[i]+v[j])/2
                if key in ('JOINTS_0','WEIGHTS_0'):
                    extra=v[i].copy()
                a[key]=np.vstack([v,extra])
            sh=[np.vstack([v,(v[i]+v[j])/2]) for v in sh]
            edges=np.vstack([edges[~bad],np.column_stack([i,k]),np.column_stack([k,j])])
        assert not bad.any()
        x,y=xy[f].mean(1).T
        inside=np.zeros(len(f),bool)
        for (x1,y1),(x2,y2) in xy[edges]:
            if y2!=y1:inside^=((y1>y)!=(y2>y))&(x<x1+(y-y1)*(x2-x1)/(y2-y1))
        ring=(f>=len(outer))&(f<len(outer)+2*m-2)
        f=f[inside&~ring.all(1)]
        assert len(f)==len(edges)+2*m-2
        self.parts['Perioral']=[(a,f,sh,np.full(len(f),8))]
        self.cheeks()
        # Apply the expression field only to shared endpoints, then split.
        # Evaluating a nonlinear field at midpoints would pull seams apart.
        for i,j,k in splits:
            for values in sh:values[k]=(values[i]+values[j])/2
        # Subdivide the bridge and sample the multiview colours rather than
        # stretching a single beard colour across each large triangle.
        for _ in range(2):
            e,idx=np.unique(np.sort(np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),axis=1),axis=0,return_inverse=True)
            i,j=e.T
            ab,bc,ca=(idx.ravel()+len(a['POSITION'])).reshape(3,-1)
            A,B,C=f.T
            f=np.vstack([np.column_stack(tri) for tri in [(A,ab,ca),(ab,B,bc),(ca,bc,C),(ab,bc,ca)]])
            # Interpolate influences by bone rather than by sorted slot.
            weights=np.zeros((len(a['POSITION']),len(self.bones)))
            for slot in range(4):
                weights[np.arange(len(weights)),a['JOINTS_0'][:,slot]]+=a['WEIGHTS_0'][:,slot]
            w=(weights[i]+weights[j])/2
            joints=np.argsort(-w,axis=1)[:,:4]
            w=np.take_along_axis(w,joints,axis=1)
            for key,v in a.items():
                add=(v[i]+v[j])/2
                if key=='JOINTS_0':add=joints
                if key=='WEIGHTS_0':add=w/w.sum(axis=1,keepdims=True)
                if key=='NORMAL':add=core['unit'](add)
                if key=='COLOR_0':
                    p=(a['POSITION'][i]+a['POSITION'][j])/2
                    add=(self.sample_skin((p[:,0]-self.mx)[:,None],(p[:,1]-self.my)[:,None])[:,0]/255.)**2.2
                a[key]=np.vstack([v,add])
            sh=[np.vstack([v,(v[i]+v[j])/2]) for v in sh]
        self.parts['Perioral']=[(a,f,sh,np.full(len(f),8))]
    def cheeks(self):
        # A single deformation field runs through both seams and fades on the
        # cheeks. Conserve the contour of the face as the corners move inward.
        for name in ['Face','Beard','Perioral','Lip.Upper','Lip.Lower']:
            if name not in self.parts:continue
            a,_,sh,_=self.parts[name][0]
            x,y,z=a['POSITION'].T
            X=x-self.mx;Y=y-self.my
            u=X/self.r;v=Y/self.r
            rad=np.hypot(u,v*1.48)
            i=np.where((rad<2.70)&(z>.27))[0]
            x0,y0=X[i],Y[i]
            gain=1-smooth(.76,1.98,rad[i])
            retain=smooth(1.94,2.70,rad[i])
            dx=-.32*x0*gain
            dz=self.depth_at(x0+dx,y0)-self.depth_at(x0,y0)
            sh[4][i,0]=dx+retain*sh[4][i,0]
            sh[4][i,2]=.012*gain+np.clip(dz,-.012,.018)+retain*sh[4][i,2]
            sh[1][i,0]=.009*u[i]*gain+retain*sh[1][i,0]
            sh[1][i,1]=(.014 if self.lys else .019)*smooth(.12,1.05,abs(u[i]))*gain+retain*sh[1][i,1]
    def cavity(self):
        # Tapered oral wall behind the lips and sealed rear palate.
        n,m=12,101
        a,t=np.meshgrid(np.linspace(0,2*np.pi,m),np.linspace(0,1,n))
        u=np.cos(a);v=np.sin(a)
        x=self.r*u*(1.01-.13*t)
        y=self.contact(u)+v*(.012+.058*smooth(0,.45,t))-.014*t
        x*=1-smooth(.84,1,t);y*=1-smooth(.84,1,t)
        z=self.depth_at(x,self.contact(u))-.026-.128*t
        p=np.stack([self.mx+x,self.my+y,z],-1)
        color=np.array([85,25,33])*(1-.68*t[:,:,None])
        self.layer('OralCavity',p,grid(n,m),color,0,
            np.where(v>0,.016,-.048)*v*v*(1-t),.016*u*u*(1-t),.009*u*(1-t),-.29*x*(1-t),.006*v*v*(1-t))
    def teeth(self):
        for upper in (True,False):
            s=1 if upper else -1
            step=self.r*(.219 if upper else .196)
            for i in range(-4,4):
                u=i+.5
                xx=step*u
                # Eight distinct rounded crowns per arch; no drawn tooth lines.
                n,m=13,21
                a,t=np.meshgrid(np.linspace(0,np.pi*2,m),np.linspace(0,1,n))
                contour=lambda v:np.sign(v)*abs(v)**.51
                t=np.interp(t,[0,.25,.75,1],[0,.075,.91,1])
                taper=np.interp(t,[0,.025,.075,.19,.78,.93,1],[.01,.80,.948,.999,.96,.78,.01])
                x=xx+.501*step*contour(np.sin(a))*taper
                base=(.002 if upper else -.019)+.004*(abs(u)/3.5)**2
                y=base+s*(.049*t+.0011*contour(np.sin(a))**4)
                z=self.depth_at(x,np.zeros_like(x))-.044-(.008 if not upper else 0)+.010*contour(np.cos(a))*taper-.021*(x/self.r)**2
                p=np.stack([self.mx+x,self.my+y,z],-1)
                tint=(.97 if upper else .82)-.16*t-.085*(abs(u)/3.5)**2
                color=np.array([255,240,208])*tint[:,:,None]
                self.layer('Teeth.Upper' if upper else 'Teeth.Lower',p,grid(n,m)[:,::s],color,
                           0 if upper else 1,0 if upper else -.027)
        a,t=np.meshgrid(np.linspace(0,2*np.pi,41),np.linspace(-np.pi/2,np.pi/2,14))
        x=.69*self.r*np.cos(t)*np.sin(a)
        y=-.023+.022*np.sin(t)-.003*np.exp(-(x/.019)**2)
        z=self.depth_at(x,np.zeros_like(x))-.088+.03*np.cos(t)*np.cos(a)
        self.layer('Tongue',np.stack([self.mx+x,self.my+y,z],-1),grid(14,41),[162,65,72],.8,-.027,forward=.009)
    def speech_clip(self,doc,put):
        # Preserve all original rig rotations; add a varied sample of lip poses.
        for anim in doc['animations']:
            if anim['name']!='Speak':continue
            channel=next(c for c in anim['channels'] if c['target']['path']=='weights')
            sampler=anim['samplers'][channel['sampler']]
            times=[0,.12,.25,.38,.52,.63,.78,.91,1.02,1.08,1.20,1.33,1.47,1.61,1.79,1.95,2.1]
            values=np.zeros((len(times),6))
            values[:,0]=[0,0,1,.23,.64,.17,0,.82,.54,.42,.2,0,.92,.45,.64,.29,0]
            values[:,1]=[0,.03,.12,.14,.1,.22,.3,.52,.57,.56,.59,.65,.62,.4,.16,.08,0]
            values[[4,14],4]=1
            values[9,3]=1
            sampler.update(input=put(np.array(times),bounds=True),output=put(values.ravel()))
    def build(self):
        self.prepare()
        self.separate();self.tailor();self.scaffold();self.fit();self.eyes3d();self.strands()
        self.lips();self.cavity();self.teeth()
        self.write()
        manifest=json.loads((base/'D'/self.who/(self.who+'.json')).read_text())
        manifest[self.key]=self.meta
        (self.dst/(self.who+'.json')).write_text(json.dumps(manifest,indent=2))

if __name__=='__main__':
    for who in ['lys','orren']:SpeakingActor(who).build()
