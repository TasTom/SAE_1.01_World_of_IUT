"""H. Closed sculpted eyeballs and fitted orbital and perioral contours."""
import runpy
import numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates
from scipy.sparse import coo_matrix
G=runpy.run_path('web/tools/build-gaze.py')
core,base,grid,smooth=[G[k] for k in ('core','base','grid','smooth')]

def vec(field,u,v):
    return map_coordinates(field,[v,u],order=1,mode='nearest')

def relax(p,f,strength,steps):
    i,j=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]).T
    mat=coo_matrix((np.ones(len(i)),(i,j)),shape=(len(p),len(p))).tocsr()
    mat=mat+mat.T
    degree=np.maximum(1,np.asarray(mat.sum(axis=1)))
    for _ in range(steps):
        p=p+(mat@p/degree-p)*strength[:,None]
    return p

class Orbits(G['Gaze']):
    def __init__(self,who):
        super().__init__(who)
        self.dst=base/'portrait-H'/who
        self.dst.mkdir(parents=True,exist_ok=True)
        self.meta['closedOrbits']=True

    def clean_eyes(self):
        super().clean_eyes()
        # Soften baked highlights and spurious colour streaks on exposed
        # skin only. Retain the UV frequency outside the facial oval.
        u,v=self.project(self.p)
        cx,cy,w,h=(709,650,165,143) if self.lys else (712,540,162,116)
        r=np.hypot((u-cx)/w,(v-cy)/h)
        near=(r<1.25)&(self.p[:,2]>.30)
        tri=self.f[near[self.f].any(1)]
        guide=gaussian_filter(self.guide,(4,4,0))
        for i,x,y,b in core['tools']['raster'](self.uv[tri]*2048,2048):
            U=(u[tri[i]]*b).sum(1);V=(v[tri[i]]*b).sum(1)
            d=np.hypot((U-cx)/w,(V-cy)/h)
            cheeks=np.exp(-((abs(U-cx)-104)/42)**2-((V-cy+7)/28)**2)
            mask=(1-smooth(.76,1.04,d))*smooth(cy-94,cy-60,V)*smooth(self.v-32,self.v-56,V)
            old=self.atlas[y,x].astype(float)
            flat=np.stack([vec(c,U,V) for c in guide.transpose(2,0,1)],1)
            rose=np.array([6,-4,-4] if self.lys else [4,-2,-3])
            new=old+.39*(flat-old)+cheeks[:,None]*rose
            self.atlas[y,x]=np.clip(old+mask[:,None]*(new-old),0,255)

    def lid_finish(self):
        # Sample the final UV texture in camera space before recessing the
        # face. The lid margins must match this texture, not the old guide.
        self.dermis=self.guide.copy()
        depth=np.full(self.depth.shape,-9.)
        for name in ['Face','Nose','Hair']:
            a,f,_,_=self.parts[name][0]
            p=a['POSITION']
            u,v=self.project(p)
            near=(u>460)&(u<956)&(v>400)&(v<680)&(p[:,2]>.28)
            tris=f[near[f].any(1)]
            for i,x,y,b in core['tools']['raster'](np.column_stack([u,v])[tris],max(depth.shape)):
                z=(b*p[tris[i],2]).sum(1)
                np.maximum.at(depth,(y,x),z)
                ok=z>=depth[y,x]
                U,V=(np.einsum('ij,ijk->ik',b[ok],a['TEXCOORD_0'][tris[i[ok]]])*2048-.5).T
                self.dermis[y[ok],x[ok]]=np.stack([vec(c,U,V) for c in self.atlas.transpose(2,0,1)],1)
        self.dermis=gaussian_filter(self.dermis,(1.25,1.25,0))
        super().lid_finish()
        self.refine_mouth()

    def refine_mouth(self):
        # Relax interior edges of the existing cut without moving either
        # shared boundary. Apply identical weights to all speech channels.
        a,f,sh,_=self.parts['Perioral'][0]
        e,n=np.unique(np.sort(np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),axis=1),axis=0,return_counts=True)
        mask=np.full(len(a['POSITION']),.26)
        mask[e[n==1].ravel()]=0
        p=a['POSITION']
        # Only displace depth: avoid inversions on narrow UV triangles.
        p[:,2:]=relax(p[:,2:],f,mask,3)
        a['NORMAL']=core['unit'](relax(a['NORMAL'],f,mask,4))
        a['COLOR_0']=relax(a['COLOR_0'],f,mask*.67,2)
        for s in sh:s[:]=relax(s,f,mask*.5,2)
        for key in ['Lip.Upper','Lip.Lower']:
            a,f,sh,_=self.parts[key][0]
            n,m=22,81
            p=a['POSITION'].reshape(n,m,3)
            # Redistribute the longitudinal lip loops by arc length. Pin
            # corners, inner returns and outer boundary to their old seam.
            coords=np.arange(n)
            for j in range(3,m-3):
                arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p[:,j],axis=0),axis=1))]
                target=np.interp(coords,[0,4,10,16,n-1],arc[[0,4,10,16,n-1]])
                sample=np.interp(.54*target+.46*arc,arc,coords)
                for values in [a['POSITION'],a['NORMAL'],a['COLOR_0'],a['WEIGHTS_0'],*sh]:
                    sl=values.reshape(n,m,-1)[:,j]
                    sl[:]=np.stack([np.interp(sample,coords,row) for row in sl.T],1)
            a['NORMAL']=core['unit'](a['NORMAL'])

    def eye(self,index):
        # Retain G's pigment, pupil and brow artwork, but transport all
        # optical elements onto the new corneal surface.
        super().eye(index)
        side='L' if index else 'R'
        s=2*index-1
        cx,cy,w,h=self.eyes[index]
        tilt=.155 if self.lys else .21
        scale=self.scale
        if index==0:self.ocularDepth=self.orbit.copy()
        def uv(x,y):
            return cx+w*x,cy-h*(y+tilt*s*x)
        def xy(u,v):
            x=(u-cx)/w
            return x,(cy-v)/h-tilt*s*x
        def pos(x,y,z):
            u,v=uv(x,y)
            return np.stack([(u-self.cx)/scale,self.origin-v/scale,z],-1)
        def skin(x,y):return vec(self.orbit,*uv(x,y))
        # Deformed ellipsoid, broad in the horizontal plane. The front
        # follows the tangent of this specific socket, not a frontal plane.
        rx,ry,rz=(1.22,1.69,.105) if self.lys else (1.24,2.74,.083)
        def front(x,y):
            r2=(x/rx)**2+(y/ry)**2
            return skin(x,y)+.008+rz*(np.sqrt(np.maximum(0,1-r2))-1)*.50
        U,V=np.meshgrid(np.arange(cx-78,cx+79),np.arange(cy-68,cy+69))
        self.ocularDepth[V,U]=front(*xy(U,V))
        segments=80
        a,t=np.meshgrid(np.arange(segments)*np.pi*2/segments,np.linspace(0,np.pi,49)[1:-1])
        x=rx*np.sin(t)*np.cos(a);y=ry*np.sin(t)*np.sin(a)
        # Blend the visible cap into a rounded posterior. A pure projection
        # all the way back would extrude the cheek and brow into the globe.
        centre=skin(np.zeros(1),np.zeros(1))[0]+.008
        socket=skin(x,y)+.008+rz*(np.cos(t)-1)*.50
        back=centre+rz*(np.cos(t)-1.14)-.014*s*x
        blend=smooth(1.07,1.88,t)
        z=socket+blend*(back-socket)
        p=pos(x,y,z).reshape(-1,3)
        pole=len(p)
        p=np.vstack([p,pos(np.zeros(2),np.zeros(2),centre-rz*np.array([0,2.14]))])
        i=np.arange(pole-segments)
        nxt=i+1-(i%segments==segments-1)*segments
        j=np.arange(segments);k=(j+1)%segments
        f=np.vstack([np.column_stack([i,i+segments,nxt]),np.column_stack([nxt,i+segments,nxt+segments]),
            np.column_stack([np.full_like(j,pole),j,k]),
            np.column_stack([np.full_like(j,pole+1),pole-segments+k,pole-segments+j])])
        u,v=self.project(p);X,Y=xy(u,v)
        tint=np.array([246,228,207] if self.lys else [234,211,190])
        rgb=(1-.12*X**2-.14*smooth(.24,1,Y)-.18*smooth(.91,1.25,abs(X)))[:,None]*tint
        self.parts.pop('Ocular.'+side)
        self.add('Ocular.'+side,p,f,'Head',rgb)
        for name,lift in [('Iris',.0018),('Pupil',.0029),('Light',.0043)]:
            for attr,faces,_,_ in self.parts[name+'.'+side]:
                q=attr['POSITION']
                x,y=xy(*self.project(q))
                q[:,2]=front(x,y)+lift
                if name!='Light':attr['NORMAL']=core['surface'](q,faces)
        # Recess only the local skin. The socket carries the deforming
        # transition and its vertices inherit the original UV and rig.
        attr,faces,sh,tags=self.parts['Face'][0]
        q=attr['POSITION'];x,y=xy(*self.project(q))
        rad=np.hypot(x,y*.88)
        mask=((rad<1.09)&(q[:,2]>.235))[faces].any(1)
        selected=faces[mask]
        val,sub,deltas=G['F']['refine'](attr,selected,sh,4)
        # Keep exactly one segment on every edge touching the untouched
        # face. Splitting these edges would leave T-junctions after packing.
        _,rev=np.unique(q,axis=0,return_inverse=True)
        corners=rev.ravel()[selected]
        edge=np.vstack([corners[:,[0,1]],corners[:,[1,2]],corners[:,[2,0]]])
        _,ix,count=np.unique(np.sort(edge,axis=1),axis=0,return_index=True,return_counts=True)
        collapse=np.arange(len(val['POSITION']))
        for k in ix[count==1]:
            tri=k%len(selected)
            path=np.array([[0,5,9,12,14],[14,13,11,8,4],[4,3,2,1,0]])[k//len(selected)]+tri*15
            collapse[path[1:4]]=path[[0,0,4]]
        sub=collapse[sub]
        sub=sub[(np.diff(np.sort(sub,axis=1),axis=1)>0).all(1)]
        used,rev=np.unique(sub,return_inverse=True)
        val={k:v[used] for k,v in val.items()}
        deltas=[v[used] for v in deltas]
        sub=rev.reshape(-1,3)
        ids,remap=np.unique(faces[~mask],return_inverse=True)
        self.parts['Face']=[({k:v[ids] for k,v in attr.items()},remap.reshape(-1,3),[v[ids] for v in sh],tags[~mask])]
        q=val['POSITION'];x,y=xy(*self.project(q))
        r=np.hypot(x,y*.88)
        fall=1-smooth(.76,1.015,r)
        q[:,2]-=fall*(.046 if self.lys else .037)
        val['NORMAL']=core['unit'](val['NORMAL'])
        self.parts['Socket.'+side]=[(val,sub,deltas,np.full(len(sub),8))]
        # Inner canthus: turn the skin inwards at the junction with the
        # subdivided nose. This underfold sits beneath the outer skin and
        # in front of the posterior hemisphere at oblique viewing angles.
        a,t=np.meshgrid(np.linspace(0,2*np.pi,97),np.linspace(0,1,7))
        xx=(1.018+.65*t)*np.cos(a)
        yy=(1.10+(1.05 if self.lys else 2.29)*t)*np.sin(a)
        under=pos(xx,yy,skin(xx,yy)-.008-.008*t)
        rgb=np.stack([vec(c,*uv(xx,yy)) for c in self.dermis.transpose(2,0,1)],-1)
        self.add('Canthus.'+side,under.reshape(-1,3),grid(7,97)[:,::-1],'Head',rgb.reshape(-1,3))
        # Form the upper and lower folds from concentric loops, not a
        # translated skin patch. The lash edges share the same closure.
        def border(x,upper):
            a=np.maximum(0,1-x*x)
            return a**.68*(.91-.077*s*x) if upper else -a**.78*(.785 if self.lys else .78)
        def edge(x,y):
            return front(x,y)+.0058+.0019*(1-x*x)
        for upper in [False,True]:
            attr,f,sh,_=self.parts['Lids'][index*2+int(upper)]
            direction=1 if upper else -1
            x,t=np.meshgrid(np.sin(np.linspace(-np.pi/2,np.pi/2,65)),np.linspace(0,1,12))
            arch=np.sqrt(np.maximum(0,1-x*x))
            def rings(closed):
                r=smooth(0,1,t)
                xx=x*(1+.39*r)
                start=-.17*arch-direction*.033*arch if closed else border(x,upper)
                outer=direction*(1.62 if self.lys else 1.85)*arch
                yy=start+(outer-start)*t
                margin=edge(xx,yy)
                height=skin(xx,yy)-(.0036 if self.lys else .0012)+.001*np.sin(t*np.pi)**2*arch
                z=margin+(height-margin)*smooth(.04,.94,t)
                cushion=.0075*smooth(.84,.46,t) if self.lys else .0081*smooth(.96,.52,t)
                z=np.maximum(z,front(xx,yy)+(cushion if closed else .0062*smooth(.96,.52,t)))
                return pos(xx,yy,z)
            opened=rings(False);closed=rings(True)
            q=attr['POSITION']=opened.reshape(-1,3)
            sh[3][:]=(closed-opened).reshape(-1,3)
            if not upper:sh[1][:,1]=((.009 if self.lys else .0054)*arch**1.5*(1-t)**1.5).ravel()
            u,v=self.project(opened)
            normal=np.stack([vec(c,u,v) for c in self.normals.transpose(2,0,1)],-1)
            geom=core['surface'](q,f).reshape(opened.shape)
            wgt=(.16*(1-t)**2)[...,None]
            attr['NORMAL']=core['unit'](wgt*geom+(1-wgt)*normal).reshape(-1,3)
            col=np.stack([vec(c,u,v) for c in self.dermis.transpose(2,0,1)],-1)
            neutral=np.array([242,184,151] if self.lys else [174,103,78])
            color=col+(neutral-col)*(.32*(1-t)**2)[...,None]
            shade=1-(.084 if upper else .032)*np.exp(-((t-.22)/.17)**2)*arch
            attr['COLOR_0']=((color*shade[...,None]).clip(0,255)/255).reshape(-1,3)**2.2
        for i,(attr,faces,sh,_) in enumerate(self.parts['Lashes.'+side]):
            q=attr['POSITION']
            x,y=xy(*self.project(q))
            xx,yy=xy(*self.project(q+sh[3]))
            if i<2:
                xx=x.copy()
                dy=y-(np.maximum(0,1-x*x)**(.66 if i else .78)*((.90-.09*s*x) if i else (-.79 if self.lys else -.75)))
                y=border(x,i)+dy
                yy=-.17*np.sqrt(np.maximum(0,1-x*x))+dy
            else:
                yy+=.025
            def lash(x,y,closed):
                z=np.maximum(edge(x,y),skin(x,y)-.0004)
                if closed:z=np.maximum(z,front(x,y)+.0085)
                return pos(x,y,z+(.0025 if i else .0012))
            q[:]=lash(x,y,False)
            sh[3][:]=lash(xx,yy,True)-q
            attr['NORMAL']=core['surface'](q,faces)

if __name__=='__main__':
    for who in ['lys','orren']:Orbits(who).build()
