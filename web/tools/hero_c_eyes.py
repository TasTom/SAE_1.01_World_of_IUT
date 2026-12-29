"""Two independent sclera/iris meshes, oriented along character +Z."""
import numpy as np
from PIL import Image
def iris_map():
    # Polar iris fibres, warm brown limbal ring and a slightly translucent
    # edge. No cast shadows in this map: those come from the eyelids.
    y,x=np.mgrid[0:512,0:512].astype('f')
    theta=(x/511-.5)*2*np.pi;phi=(.5-y/511)*np.pi
    u=np.sin(theta)*np.cos(phi);v=np.sin(phi);front=np.cos(theta)>0
    r=np.hypot(u,v)/.48;a=np.arctan2(u,v)
    rng=np.random.default_rng(471)
    base=np.array([212,191,168])*np.ones((*r.shape,1))
    base-=np.clip(r-1,0,1)[...,None]*np.array([24,39,37])
    fiber=np.zeros_like(r)
    for i in range(3,96,3):fiber+=np.sin(a*i+np.sin(r*(i%7+1))*.67+rng.random()*6.28)/np.sqrt(i)
    c=1+.19*fiber+.11*rng.standard_normal(r.shape)+.12*np.sin(23*r+fiber)-.21*v
    gold=np.exp(-((r-.57)/.2)**2)
    iris=np.array([100,54,27])*c[...,None]+np.array([35,28,8])*gold[...,None]
    iris*=np.clip(1-(r-.8)*3.5,.19,1)[...,None]
    iris[r<.405]=[19,12,10]
    inside=front&(r<1)
    base[inside]=iris[inside]
    for cx,cy,s,intensity in [(-.134,.14,.058,.88),(.163,-.104,.024,.55)]:
        spec=np.exp(-((u-cx)**2+(v-cy)**2)/s**2)*front*intensity
        base=base*(1-spec[...,None])+np.array([255,248,223])*spec[...,None]
    return np.clip(base,0,255).astype('uint8')

def globe(center,radius):
    nx,ny=80,48
    v,u=np.mgrid[0:ny+1,0:nx+1].astype(float)
    u/=nx;v/=ny
    a=(u-.5)*np.pi*2;b=(.5-v)*np.pi
    n=np.stack((np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b)),axis=2)
    coords=np.array(center)+n*radius
    idx=np.arange(u.size).reshape(u.shape)
    faces=[]
    for y in range(ny):
        for x in range(nx):
            i=idx[y,x];j=idx[y+1,x]
            if y:faces.append([i,j,i+1])
            if y<ny-1:faces.append([j,j+1,i+1])
    return {'POSITION':coords.reshape(-1,3),'NORMAL':n.reshape(-1,3),
            'TEXCOORD_0':np.stack([u,v],axis=2).reshape(-1,2)},np.array(faces)
