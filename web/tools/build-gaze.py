"""G: dialogue heads with separate irises, occluding eyelids and brows."""
import runpy,cv2
from copy import deepcopy
import numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates
from scipy.interpolate import CubicSpline
F=runpy.run_path('web/tools/build-portrait.py')
core,base,grid,smooth=[F[k] for k in ('core','base','grid','smooth')]

class Gaze(F['Portrait']):
    def __init__(self,who):
        super().__init__(who)
        self.dst=base/'portrait-G'/who
        self.dst.mkdir(parents=True,exist_ok=True)
        self.meta['eyeRig']=True
        self.eyes=[(593,582,55,36),(822,570,58,39)] if self.lys else [(620,503,45,17),(807,497,46,17)]
        self.brows=([[(531,539),(554,524),(587,517),(618,514),(639,516)],
                     [(749,508),(770,477),(803,469),(844,473),(876,486)]] if self.lys else
                    [[(567,417),(594,440),(625,454),(653,467),(682,471)],
                     [(733,473),(758,465),(790,451),(826,440),(866,443)]])

    def clean_eyes(self):
        # Replace only the original illustrated markings on the UV atlas.
        # Keep the ambient colour across the bridge and under the fringe.
        source=np.load(base/(self.key+'-map.npz'))['rgb']
        mask=np.zeros(source.shape[:2],'u1')
        for k,(cx,cy,w,h) in enumerate(self.eyes):
            cv2.ellipse(mask,(cx,cy),(w+17,h+14),5 if k==0 else -5,0,360,255,-1)
            if self.lys and k==1:
                cv2.ellipse(mask,(883,548),(30,18),5,0,360,255,-1)
            if not (k==0 and self.lys):
                cv2.polylines(mask,[np.array(self.brows[k],'i4')],False,255,17 if self.lys else 23)
        # Blend in a warm skin gradient rather than sampling strands at
        # the perimeter of an eye hidden by the fringe.
        self.guide=source.astype(float)
        self.cover=gaussian_filter(mask.astype(float)/255,4)
        for cx,cy,w,h in self.eyes:
            yy,xx=np.mgrid[cy-110:cy+80,cx-94:cx+94]
            x=(xx-cx)/w;y=(yy-cy)/h
            tone=np.exp(-.87*x*x-.52*y*y)
            if self.lys:
                col=np.array([247,201,173])-tone[...,None]*[14,29,31]
                col-=np.maximum(0,-y-.4)[...,None]*[6,10,10]
            else:
                col=np.array([199,133,101])-tone[...,None]*[42,45,36]
                col-=np.clip(-y,0,2.3)[...,None]*[19,15,11]
            alpha=self.cover[yy,xx,None]
            self.guide[yy,xx]=source[yy,xx]*(1-alpha)+col*alpha
        u,v=self.project(self.p)
        region=(v>360)&(v<680)&(u>470)&(u<960)&(self.p[:,2]>.28)
        tris=self.f[region[self.f].any(1)]
        for indices,X,Y,b in core['tools']['raster'](self.uv[tris]*2048,2048):
            tri=tris[indices]
            U=(b*u[tri]).sum(1);V=(b*v[tri]).sum(1)
            a=map_coordinates(self.cover,[V,U],order=1)[:,None]
            new=self.sample(U,V)
            self.atlas[Y,X]=np.clip(self.atlas[Y,X]*(1-a)+new*a,0,255)

    def sample(self,u,v):
        return np.stack([map_coordinates(c,[v,u],order=1) for c in self.guide.transpose(2,0,1)],-1)

    def eyes3d(self):
        # Defer construction until the smoothed face and nose are in place.
        pass

    def lid_finish(self):
        depth=np.full(self.depth.shape,-9.,'f')
        normals=np.zeros(depth.shape+(3,),'f')
        for key in ['Face','Nose','Hair']:
            a,f,sh,_=self.parts[key][0]
            p=a['POSITION']
            u,v=self.project(p)
            region=(u>450)&(u<980)&(v>335)&(v<700)&(p[:,2]>.23)
            active=f[region[f].any(1)]
            for tri,x,y,b in core['tools']['raster'](np.column_stack([u,v])[active],max(depth.shape)):
                z=(p[active[tri],2]*b).sum(1)
                np.maximum.at(depth,(y,x),z)
                ok=z>=depth[y,x]
                normals[y[ok],x[ok]]=np.einsum('ij,ijk->ik',b[ok],a['NORMAL'][active[tri[ok]]])
            for cx,cy,w,h in self.eyes:
                strength=(1-smooth(1.37,2.05,np.hypot((u-cx)/w,(v-cy)/(h+14))))*region
                for channel in (1,2,3,5):
                    sh[channel]*=1-strength[:,None]
        # The new brow pieces carry these channels. Do not pull the
        # old forehead, goggle rims or hair with the underlying painted brow.
        for key in ['Face','Nose','Hair','Goggles','Ear.L','Ear.R','Flowers']:
            for a,_,sh,_ in self.parts.get(key,[]):
                sh[2][:]=0;sh[5][:]=0
        self.orbit=gaussian_filter(np.where(depth>0,depth,self.depth),2.1)
        self.normals=core['unit'](gaussian_filter(normals,(4,4,0)))
        for index in range(2):self.eye(index)

    def eye(self,index):
        sign=2*index-1
        side='L' if index else 'R'
        cx,cy,w,h=self.eyes[index]
        unit=self.scale
        def surface(u,v):
            return map_coordinates(self.orbit,[v,u],order=1)
        def pos(u,v,z):
            return np.stack([(u-self.cx)/unit,self.origin-v/unit,z],-1)
        def coord(x,y):
            return cx+w*x,cy-h*(y+sign*x*(.155 if self.lys else .21))
        def eyeform(x,y,extra=0):
            u,v=coord(x,y)
            z=surface(u,v)+.0035+(.0065 if self.lys else .005)*np.maximum(0,1-x*x-.45*y*y)
            return pos(u,v,z+extra)
        def patch(key,p,rgb,tag=8,closed=None,flip=1,bone='Head'):
            n,m=p.shape[:2]
            self.add(key,p.reshape(-1,3),grid(n,m)[:,::flip],bone,
                np.broadcast_to(rgb,p.shape).reshape(-1,3),tag,None if closed is None else (closed-p).reshape(-1,3))
            return self.parts[key][-1][2]
        def shape(x):
            arch=np.maximum(0,1-x*x)
            return arch**.66*(.90-.09*x*sign),-arch**.78*(.79 if self.lys else .75)
        x,t=np.meshgrid(np.linspace(-1,1,55),np.linspace(0,1,17))
        top,bottom=shape(x)
        y=bottom+t*(top-bottom)
        sclera=(np.array([254,239,217]) if self.lys else np.array([240,218,198]))*(1-.21*t**4-.17*x*x)[...,None]
        patch('Ocular.'+side,eyeform(x,y),sclera)
        # Polar rings give both irises a continuous outline. The upper
        # shadow, dark limbal ring and radial fibres are vertex colours.
        radius=35.5 if self.lys else 19
        def disc(key,radii,palette,dx=0,dy=0,rx=1,ry=1,offset=.0025,m=65):
            a,r=np.meshgrid(np.linspace(0,np.pi*2,m),radii)
            xx=dx+rx*r*np.cos(a)
            yy=dy+ry*r*np.sin(a)
            x=(xx*radius-sign*(3.1 if self.lys else 2.3))/w
            y=(yy*radius+(5.2 if self.lys else 2.1))/h-sign*x*(.155 if self.lys else .21)
            color=palette(a,r,yy) if callable(palette) else palette
            patch(key+'.'+side,eyeform(x,y,offset),color,30+index,flip=-1,bone='Eye.'+side)
        def iris(a,r,y):
            fibre=.068*np.sin(23*a+1.9*r)+.052*np.cos(12*a-r)+.035*np.sin(29*a+5*r)
            brightness=np.clip(.49-.49*y+fibre,.17,1.08)
            hue=np.array([129,162,66] if self.lys else [84,149,184])
            color=np.array([25,29,35])+brightness[...,None]*hue
            edge=smooth(.80,.965,r)+.36*smooth(.68,.48,r)
            return color*(1-edge[...,None])+np.array([32,30,35])*edge[...,None]
        disc('Iris',[.50,.55,.59,.7,.81,.88,.93,.97,1],iris,offset=.0019)
        disc('Pupil',[.002,.05,.19,.34,.45,.50,.55],[20,20,30],offset=.0031)
        disc('Light',[.002,.08,.7,1],[255,250,227],-.29,.34,.156,.153,.0049,23)
        disc('Light',[.002,.08,.72,1],[202,237,228],.32,-.35,.065,.064,.0048,15)
        for a,_,_,_ in self.parts['Light.'+side]:
            a['NORMAL'][:]=[-.2,.34,.919]
        # Fold the lids across the stationary eye. Both edges meet on
        # the same arc even when a second expression is active.
        for upper in [False,True]:
            s=1 if upper else -1
            x,t=np.meshgrid(np.linspace(-1,1,65),np.linspace(0,1,12))
            top,bottom=shape(x)
            edge=top if upper else bottom
            arch=np.maximum(0,1-x*x)**.68
            line=-.18*arch-s*.028
            outer=edge+s*(.92 if self.lys else 1.33)*(.38+.62*arch)
            def lid(x,y,t,closing=False):
                u,v=coord(x,y)
                height=.003+.006*np.maximum(0,1-x*x-.24*y*y)+.0046*(1-x*x)
                if closing:height+=.0021+.0045*(1-x*x)
                blend=smooth(.56 if closing else .26,1,t)
                z=surface(u,v)+height*(1-blend)-.0014*blend
                return pos(u,v,z)
            y=edge+(outer-edge)*t
            shut=line+(outer-line)*t
            u,v=coord(x,y)
            color=self.sample(u,v)
            neutral=np.array([241,188,157] if self.lys else [181,110,79])
            color+=.28*(1-t[...,None])*(neutral-color)
            shade=1-.065*np.exp(-((t-.38)/.22)**2)*arch+.025*np.sin(t*6)
            color=color*shade[...,None]
            p=lid(x,y,t);q=lid(x,shut,t,True)
            sh=patch('Lids',p,color,32,q,s)
            if not upper:sh[1][:,1]=((.011 if self.lys else .0058)*arch*(1-t)**1.4).ravel()
            a=self.parts['Lids'][-1][0]
            # Match the existing cheek and brow shading right up to the
            # eyelash margin instead of a hard bevel around the entire eye.
            normal=np.stack([map_coordinates(c,[v,u],order=1) for c in self.normals.transpose(2,0,1)],-1)
            factor=(.07+.18*(1-t)**3)[...,None]
            a['NORMAL']=core['unit'](factor*a['NORMAL'].reshape(p.shape)+(1-factor)*normal).reshape(-1,3)
            x,t=np.meshgrid(np.linspace(-1,1,65),np.linspace(0,1,4))
            arch=np.maximum(0,1-x*x)**.68
            top,bottom=shape(x)
            edge=top if upper else bottom
            width=(6.6 if self.lys else 3.8) if upper else (1.55 if self.lys else 1.1)
            dy=(t-.42)*width/h*(.52+.48*arch+.24*sign*x)
            y=edge+dy
            shut=-.18*arch+dy
            p=lid(x,y,t*0);q=lid(x,shut,t*0,True)
            p[...,2]+=.0022;q[...,2]+=.0023 if upper else .001
            tint=[55,29,28] if upper else [132,73,57]
            sh=patch('Lashes.'+side,p,tint,32,q)
            if not upper:sh[1][:,1]=((.011 if self.lys else .0058)*arch).ravel()
            if upper and self.lys:
                for k in range(3):
                    t,r=np.meshgrid(np.linspace(0,1,11),[-1,0,1])
                    x0=.74+.085*k
                    x=sign*(x0+t*(.23+.012*k))
                    a=(1-x0*x0)**.68
                    y0=a*(.90-.09*x0)
                    y=y0+t*(.07+.11*t)+r*.066*(1-.95*t)
                    shut=y-y0-.18*a
                    p=lid(x,y,t*0);q=lid(x,shut,t*0,True)
                    p[...,2]+=.0034+.011*t;q[...,2]+=.0034+.011*t
                    patch('Lashes.'+side,p,[60,29,26],32,q,sign)
        # Shaped brows raised from the orbital surface, not painted
        # directly onto the forehead. The fringe hides Lys's left arc.
        t,k=np.meshgrid(np.linspace(0,1,40),np.linspace(-1,1,7))
        u,v=CubicSpline(np.linspace(0,1,5),np.array(self.brows[index]))(t.ravel()).T
        u=u.reshape(t.shape);v=v.reshape(t.shape)
        inner=t if index==0 else 1-t
        width=(5.2 if self.lys else 9.3)*(.08+.83*np.sin(np.pi*t)**.6+.28*inner)
        v+=width*k
        height=.004+.0035*(1-k*k)
        if self.lys and index==0:height-=.023
        p=pos(u,v,surface(u,v)+height)
        tone=.89+.17*np.cos(k*2.5)+.08*np.sin(t*48+k)
        color=tone[...,None]*np.array([114,62,42] if self.lys else [87,42,26])
        sh=patch('Brow.'+side,p,color,flip=-1)
        sh[2][:,1]=(.007-.024*inner).ravel()
        sh[5][:,1]=(.012*inner-.003).ravel()
        sh[1][:,1]=(.004*np.sin(np.pi*t)+(.004 if self.lys else .016)*inner).ravel()

    def materials(self,doc):
        presets={'Peau':(.75,0),'Cheveux':(.58,0),'Etoffe':(.94,0),'Metal':(.36,.54),
                 'Cuir':(.67,.03),'Iris':(.4,0),'Cils':(.77,0),'Verre':(.28,.17),'Email':(.51,0)}
        cache={}
        for item in doc['meshes']:
            p=item['primitives'][0];name=item['name'].split('.')[0]
            label='Peau'
            if name in ['Hair','Plaits','Beard','Whiskers','Wisp','Locks','BeardLocks','Brow']:label='Cheveux'
            if name in ['Garment','Flowers','Piping']:label='Etoffe'
            if name in ['Leather']:label='Cuir'
            if name=='Fittings':label='Metal'
            if name=='Goggles':label='Verre'
            if name in ['Ocular','Iris','Pupil','Light']:label='Iris'
            if name=='Lashes':label='Cils'
            if name=='Teeth':label='Email'
            key=(label,p['material'])
            if key not in cache:
                mat=deepcopy(doc['materials'][p['material']])
                mat['name']=label
                rough,metal=presets[label]
                if label=='Verre':rough,metal=.69,.04
                mat['pbrMetallicRoughness'].update(roughnessFactor=rough,metallicFactor=metal)
                cache[key]=len(doc['materials'])
                doc['materials'].append(mat)
            p['material']=cache[key]

    def sweep(self,name,x,y,width,lift,depth,color,bone,tag=8,m=11):
        # Elliptical sections around the curve, including the underside.
        x=np.asarray(x);y=np.asarray(y)
        z=map_coordinates(self.depthField,[y,x],order=1)
        if z.min()<-.04:return
        dx,dy=np.gradient(x),np.gradient(y)
        l=np.maximum(.01,np.hypot(dx,dy))
        a=np.linspace(0,2*np.pi,m)[None,:]
        front=np.cos(a);span=np.sin(a)*np.broadcast_to(width,x.shape)[:,None]
        u=x[:,None]+span*(dy/l)[:,None]
        v=y[:,None]-span*(dx/l)[:,None]
        # Follow the surface tilt across each lock without projecting
        # the reverse side of the tube through the underlying shell.
        tilt=map_coordinates(self.depthField,[v,u],order=1)-z[:,None]
        d=(z+lift)[:,None]+np.clip(tilt,-.025,.025)*.85+front*np.broadcast_to(depth,x.shape)[:,None]
        p=np.stack([(u-self.cx)/self.scale,self.origin-v/self.scale,d],-1)
        shade=.78+.20*front+.09*np.sin(3*a)+.04*np.cos(5*a)
        rgb=np.broadcast_to(np.asarray(color),(len(x),3))[:,None]*shade[:,:,None]
        if name in ('BeardLocks','Plaits','Leather','Piping'):
            local=self.sample_skin((u-self.u)/self.scale,(self.v-v)/self.scale)
            weight=.72 if name=='BeardLocks' else .49
            rgb=(1-weight)*rgb+weight*local
            if name in ('BeardLocks','Plaits'):
                streak=(.97+.09*np.sin(a*5+.48*np.sin(v*.03))+.045*np.cos(a*8+v*.012))
                rgb*=streak[...,None]
        self.add(name,p.reshape(-1,3),grid(len(x),m)[:,::-1],bone,rgb.reshape(-1,3),tag)

    def detail(self):
        super().detail()
        if self.lys:
            self.parts.pop('Plaits')
            for s,side in [(-1,'R'),(1,'L')]:
                y=np.linspace(706,1171,97)
                t=(y-y[0])/(y[-1]-y[0])
                center=CubicSpline([706,810,946,1080,1171],
                    [481,481,444,406,379] if s<0 else [950,968,997,1030,1043])(y)
                taper=smooth(0,.22,t)*smooth(1,.86,t)
                for i in range(3):
                    a=(t*5.2+.71*t*t)*np.pi+i*2*np.pi/3+.24*s
                    x=center+s*(41-12*t)*np.sin(a)
                    width=(27-8*t)*(.17+.83*taper)*(1+.10*np.cos(a*2.15))
                    lift=.011*np.sin(2*a)*taper-.023*(1-taper)-.003
                    col=np.array([147,85,51])*(.96+.06*i+.075*np.sin(a*2))[:,None]
                    self.sweep('Plaits',x,y,width,lift,.018*taper+.002,col,'Hair.'+side,12,21)
        else:
            # Replace the coplanar chin accents with overlapping tapering
            # clumps. Keep the short moustache fibres pinned to speech.
            self.parts['Whiskers']=[p for p in self.parts['Whiskers'] if p[0]['POSITION'][:,1].mean()>-.235]
            for j,(a,_,sh,_) in enumerate(self.parts['Whiskers']):
                p=a['POSITION']
                t=np.repeat(np.linspace(0,1,24),7)
                p[:,2]-=.0018+.0022*np.cos(j*3+t*5)
                p[:,1]+=.005*np.sin(j*5.9+t*7)*np.sin(t*np.pi)
                a['COLOR_0']*=.86+.11*np.sin(j*8.7)
            for i in range(-11,12):
                t=np.linspace(0,1,22)
                a=abs(i)/11
                x=714+i*(14.8-6*t*t)+12*np.sin(5*t+i)*t+6*np.sin(i*3.6)
                y=(733-53*a+17*np.cos(i*11))+(151-28*a+16*np.cos(i*4))*t
                taper=(np.sin(t*np.pi)**.74)*(1-.38*t)
                col=np.array([155,76,35])*(1+.086*np.sin(i*7+3*t))[:,None]
                self.sweep('BeardLocks',x,y,1+(17+5*np.cos(i*4))*taper,
                    .013*taper-.009,.010*taper+.001,col,'Jaw',8,15)
        for s in [-1,1]:
            t=np.linspace(0,1,47)
            if self.lys:
                x=707+s*(172*(1-t)+5)
                y=971+183*t
                self.sweep('Piping',x,y,4,.002,.005,[105,105,56],'Chest')
                self.sweep('Fittings',x+s*6,y,1.9,.003,.003,[218,175,96],'Chest')
            else:
                x=714+s*(241-34*t)
                y=883+172*t
                self.sweep('Piping',x,y,5,.002,.007,[57,66,85],'Chest')
                x=714+s*(308+23*t)
                y=913+162*t
                self.sweep('Leather',x,y,9,.002,.008,[109,66,48],'Chest')
                for i in [11,27,39]:
                    a=np.linspace(-np.pi/2,np.pi/2,11)
                    self.sweep('Fittings',x[i]+a*0,y[i]+6*np.sin(a),6*np.cos(a),.007,.009*np.cos(a),[215,164,85],'Chest')

if __name__=='__main__':
    for who in ['lys','orren']:Gaze(who).build()
