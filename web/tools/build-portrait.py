"""Portrait F: refine the UV surface locally, preserving E's speech rig."""
import runpy,json
import numpy as np
from scipy.ndimage import map_coordinates
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
mouth=runpy.run_path('web/tools/build-mouth.py')
core=mouth['core']
base,grid,smooth=mouth['base'],mouth['grid'],mouth['smooth']

def refine(a,f,sh,steps):
    # Common barycentric grid for the source triangle and all six deltas.
    ij=[(i,j) for i in range(steps+1) for j in range(steps+1-i)]
    index={p:k for k,p in enumerate(ij)}
    tris=[]
    for (i,j),k in index.items():
        if i+j>=steps:continue
        b,c=index[i+1,j],index[i,j+1]
        tris.append((k,b,c))
        if i+j+1<steps:tris.append((b,index[i+1,j+1],c))
    i,j=np.array(ij).T
    bary=np.column_stack([steps-i-j,i,j])/steps
    blend=lambda v:np.einsum('kt,ntc->nkc',bary,v[f]).reshape(-1,v.shape[1])
    weights=np.zeros((len(a['POSITION']),8))
    for col in range(4):
        weights[np.arange(len(weights)),a['JOINTS_0'][:,col]]+=a['WEIGHTS_0'][:,col]
    val={k:blend(v) for k,v in a.items() if k not in ('JOINTS_0','WEIGHTS_0')}
    weights=blend(weights)
    joints=np.argsort(-weights,axis=1)[:,:4]
    weights=np.take_along_axis(weights,joints,axis=1)
    val.update(JOINTS_0=joints,WEIGHTS_0=weights/weights.sum(1,keepdims=True))
    faces=(np.asarray(tris)[None]+np.arange(len(f))[:,None,None]*len(ij)).reshape(-1,3)
    return val,faces,[blend(v) for v in sh]

class Portrait(mouth['SpeakingActor']):
    def __init__(self,who):
        super().__init__(who)
        self.dst=base/'portrait-F'/who
        self.dst.mkdir(parents=True,exist_ok=True)
        self.meta.update(sculpted=True)
        self.nose=(710,654,31,20) if self.lys else (712,587,58,35)
        self.ears=[(478,637,25,50),(961,615,26,52)] if self.lys else [(473,541,29,82),(963,535,29,84)]

    def zones(self,p):
        u,v=self.project(p)
        z=p[:,2]
        cx,cy,w,h=self.nose
        nose=np.hypot((u-cx)/w,(v-cy)/h)
        out={'Nose':np.where(z>.39,np.minimum(nose,np.hypot((u-cx)/(.53*w),(v-cy+h)/1.54/h)),9.)}
        for k,(cx,cy,w,h) in enumerate(self.ears):
            x=(u-cx)/w*(-1 if not k else 1)
            y=(v-cy)/h
            out['Ear.'+('L' if k else 'R')]=np.where(z>(.045 if self.lys else -.035),np.hypot(x+.22*y,y),9.)
        return out

    def relief(self,name,a,f,sh):
        p=a['POSITION']
        u,v=self.project(p)
        radius=self.zones(p)[name]
        fade=1-smooth(.84,1.16,radius)
        if name=='Nose':
            cx,cy,w,h=self.nose
            x=(u-cx)/w
            y=(v-cy)/h
            tip=np.exp(-(x/.5)**2-((y-.03)/.58)**2)
            ala=np.exp(-((abs(x)-.65)/.24)**2-((y-.26)/.35)**2)
            d=np.hypot((abs(x)-.51)/.195,(y-.58+.23*(abs(x)-.51))/.152)
            pit=np.exp(-d**2)
            # Distance to the exact asymmetric mouth cut, not a flat clamp.
            edges=self.p[self.rim][:,:,:2]
            dist=np.full(len(p),1.)
            for a0,b0 in edges:
                e=b0-a0
                t=np.clip(((p[:,:2]-a0)*e).sum(1)/max(e@e,1e-12),0,1)
                dist=np.minimum(dist,np.linalg.norm(p[:,:2]-a0-t[:,None]*e,axis=1))
            local=fade*smooth(0,.021,dist)
            p[:,2]+=local*(.005 if self.lys else .010)*(.63*ala-.72*pit)
            sh[0][:,1]-=.0017*local*ala
            sh[1][:,1]+=.004*local*ala
            pigment=(1-(.49 if self.lys else .55)*np.exp(-d**2*1.24)+.015*tip-.034*ala)
            tint=None
        else:
            k=int(name=='Ear.L')
            side=2*k-1
            cx,cy,w,h=self.ears[k]
            y=(v-cy)/h
            x=(u-cx)/w*side+.22*y
            r=np.hypot(x*(1+.25*y)-.12*np.sin(3*y),y)
            helix=np.exp(-((r-.80)/.125)**2)*smooth(-.69,-.19,x+.12-y*.31)
            bowl=np.exp(-((x+.10)/.41)**2-((y-.09)/.38)**2)
            ridge=np.exp(-((x-.24+1.17*y*y)/.16)**2-((y+.06)/.53)**4)
            lobe=np.exp(-((y-.7)/.31)**2-(x/.62)**2)
            tragus=np.exp(-((x+.49)/.2)**2-((y-.22)/.25)**2)
            height=(.019 if self.lys else .017)
            relief=height*(.7*helix-.38*bowl+.59*ridge+.38*lobe+.63*tragus)
            p[:,2]+=fade*relief*.77
            p[:,0]+=side*fade*relief*.56
            pigment=.99+.10*helix-.20*bowl+.11*ridge+.1*tragus
            tint=np.array([234,159,129] if self.lys else [202,121,88])
        # Smooth normals across UV islands without welding the UV coordinates.
        _,ids,inv=np.unique(p.round(6),axis=0,return_index=True,return_inverse=True)
        normal=core['surface'](p[ids],inv.ravel()[f])[inv.ravel()]
        n=a['NORMAL']
        flip=(n*normal).sum(1)<0
        normal[flip]*=-1
        a['NORMAL']=core['unit'](n+(.55 if name=='Nose' else .84)*fade[:,None]*(normal-n))
        for tri,U,V,b in core['tools']['raster'](a['TEXCOORD_0'][f]*2048,2048):
            ids=f[tri]
            mix=(fade[ids]*b).sum(1)[:,None]
            gain=(pigment[ids]*b).sum(1)[:,None]
            old=self.atlas[V,U].astype(float)
            col=old if tint is None else old+(tint-old)*(.46 if self.lys else .12)
            self.atlas[V,U]=np.clip(old+mix*(col*gain-old),0,255)

    def lips(self):
        # Move cheeks before generating the mouth bridge so boundary points
        # inherit exactly the same interpolated delta on both surfaces.
        def skin():
            return np.vstack([self.parts[k][0][0]['POSITION'] for k in ('Face','Beard') if k in self.parts])
        rim=np.unique(self.rim)
        match=cKDTree(skin()).query(self.p[rim])[1]
        for name in ['Face','Beard','Hair']:
            if name not in self.parts:continue
            a,f,sh,tags=self.parts[name][0]
            p=a['POSITION']
            u,v=self.project(p)
            cx,cy,w,h=self.nose
            x=(u-cx)/w;y=(v-cy)/h
            nose=np.exp(-(x/.59)**2-((y-.10)/.83)**2)
            nose+=.49*np.exp(-(x/.4)**2-((y+.87)/1.26)**2)
            p[:,2]+=smooth(.32,.41,p[:,2])*nose*(.014 if self.lys else .039)
            for cx,cy,w,h in self.eyes:
                # Cheeks rise slightly in a smile, just under the lower lid.
                blush=np.exp(-((u-cx)/(.92*w))**2-((v-cy-h-32)/34)**2)*smooth(.28,.42,p[:,2])
                p[:,2]+=.009*blush
                sh[1][:,1]+=.009*blush
                sh[3][:,1]+=.002*blush
        self.p[rim]=skin()[match]
        super().lips()

    def sculpt(self):
        for name in ['Face','Beard','Hair']:
            if name not in self.parts:continue
            a,f,sh,tags=self.parts[name][0]
            p=a['POSITION']
            selected=np.zeros(len(f),bool)
            for region,radius in self.zones(p).items():
                if name=='Hair' and region=='Nose':continue
                mask=(radius[f].min(1)<1.23)&~selected
                if not mask.any():continue
                selected|=mask
                val,faces,deltas=refine(a,f[mask],sh,6 if region=='Nose' else 4)
                self.relief(region,val,faces,deltas)
                self.parts.setdefault(region,[]).append((val,faces,deltas,np.full(len(faces),8)))
            if selected.any():
                ids,remap=np.unique(f[~selected],return_inverse=True)
                self.parts[name]=[({k:v[ids] for k,v in a.items()},remap.reshape(-1,3),[s[ids] for s in sh],tags[~selected])]
        self.lid_finish()

    def lid_finish(self):
        # Give the existing lid margin a rounded fold and soften the edge.
        for i,(a,f,sh,_) in enumerate(self.parts['Lids']):
            if i%2:continue
            n=8
            t=np.repeat(np.linspace(0,1,n),len(a['POSITION'])//n)
            x=np.tile(np.linspace(-1,1,len(t)//n),n)
            bulge=np.sin(t*np.pi)*(1-x*x)
            a['POSITION'][:,2]+=.0016*bulge
            a['COLOR_0']*=(1-.12*bulge[:,None])
            sh[1][:,1]+=(.0015 if i%4==2 else .003)*(1-x*x)
            sh[5][:,1]+=(.003 if i%4==2 else -.001)*(1-x*x)
            a['NORMAL']=core['unit'](.67*a['NORMAL']+.33*core['surface'](a['POSITION'],f))

    def ribbon(self,name,points,width,pigment,bone,depth=.005):
        t=np.linspace(0,1,24)
        u,v=CubicSpline(np.linspace(0,1,len(points)),np.array(points))(t).T
        du,dv=np.gradient(u),np.gradient(v)
        length=np.hypot(du,dv)
        k=np.linspace(-1,1,7)[None,:]
        r=width*(.08+.92*np.sin(np.pi*t)**.69)[:,None]
        x=u[:,None]-r*k*(dv/length)[:,None]
        y=v[:,None]+r*k*(du/length)[:,None]
        z=map_coordinates(self.depthField,[y,x],order=1)
        if z.min()<-.17:return
        z+=depth*(1.05-k*k)*np.sin(np.pi*t[:,None])-.002
        p=np.stack([(x-self.cx)/self.scale,self.origin-y/self.scale,z],-1)
        tone=(.93+.155*np.exp(-((k+.35)/.48)**2)+.05*np.sin(t[:,None]*6))
        local=self.sample_skin((x-self.u)/self.scale,(self.v-y)/self.scale)
        color=tone[:,:,None]*(.74*local+.26*np.array(pigment))
        if name=='Whiskers':
            # Interpolate each whisker's anchor on the deformed skin beneath
            # it, including the speech deltas used by the compact game stream.
            q=p.reshape(-1,3)
            tree,source,deltas=self.anchors
            dist,ids=tree.query(q,k=7)
            w=1/(dist+.002)**2
            w/=w.sum(1,keepdims=True)
            offset=(w*(source[ids,2]-q[:,None,2])).sum(1)
            q[:,2]+=np.clip(offset,-.002,.018)*.58+.003
        self.add(name,p.reshape(-1,3),grid(len(t),7),bone,color.reshape(-1,3),8 if name=='Whiskers' else 12)
        if name=='Whiskers':
            shapes=self.parts[name][-1][2]
            for delta,field in zip(shapes,deltas):
                delta[:]=np.einsum('ij,ijk->ik',w,field[ids])

    def detail(self):
        if not self.lys:
            support=[self.parts[k][0] for k in ['Beard','Perioral','Lip.Upper','Lip.Lower']]
            source=np.vstack([a['POSITION'] for a,_,_,_ in support])
            deltas=[np.vstack(stack) for stack in zip(*(sh for _,_,sh,_ in support))]
            self.anchors=(cKDTree(source),source,deltas)
        for s,side in [(-1,'R'),(1,'L')]:
            def draw(key,path,w,rgb,bone,depth):
                self.ribbon(key,[(714+s*x,y) for x,y in path],w,rgb,bone,depth)
            bone='Hair.'+side
            if self.lys:
                for i in range(3):
                    draw('Wisp.'+side,[(185+i*9,390),(197+i*10,476),(211+i*7,545),(193+i*8,631),(198+i*6,677-i*14)],
                         4+i,[142+10*i,78+6*i,51+4*i],bone,.011)
                for i in range(5):
                    y=741+61*i
                    sign=(-1)**i
                    for j in range(2):
                        draw('Plaits',[(232-sign*36,y),(241-sign*22,y+22+j*8),(230+sign*15,y+44+j*7),(223+sign*36,y+82)],
                             3+j,[147,84,52],bone,.006)
            else:
                for i in range(3):
                    draw('Wisp.'+side,[(186+i*6,411),(206-i*4,469),(207-i*4,529),(196-i*6,608+i*9)],
                         3+i,[142+10*i,69+6*i,33],bone,.006)
                for i in range(6):
                    draw('Whiskers',[(14+9*i,636+i*2),(33+12*i,650),(57+14*i,668-i),(87+10*i,684-i*4),(104+9*i,687-i*5)],
                         2.4+i%3*.4,[157+5*i,74+4*i,31],'Head',.005)
                for i in range(6):
                    draw('Whiskers',[(39+24*i,725-i*6),(46+21*i,761-i*10),(33+22*i,803-i*12),(26+19*i,855-i*16)],
                         3+i%3,[134+6*i,63+3*i,33],'Jaw',.006)
    def strands(self):
        if self.lys:return super().strands()
        for s,side in [(-1,'R'),(1,'L')]:
            for i in [0,1]:
                path=[(714+s*x,y) for x,y in [(182,407),(199+i*6,441),(193+i*7,500),(205+i*3,565)]]
                self.ribbon('Locks.'+side,path,4,[130,60,32],'Hair.'+side,.009)
    def write(self):
        self.sculpt()
        self.detail()
        super().write()

if __name__=='__main__':
    for who in ['lys','orren']:Portrait(who).build()
