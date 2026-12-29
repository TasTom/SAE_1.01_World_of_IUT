"""Head-local UV work. Only edit texels visible from the front of the face."""
import runpy,io
from pathlib import Path
import numpy as np,cv2
from PIL import Image
from scipy.ndimage import distance_transform_edt,gaussian_filter
raster=runpy.run_path('web/tools/uv-bake.py')['raster']
base=Path('output/playwright/clairval-continu')
folder=base/'hero-head-C'
def ramp(x):
    u=np.clip(x,0,1)
    return u*u*(3-2*u)
def sample(im,uv):
    uv=uv.astype('f')
    if len(uv)>24000:return np.concatenate([sample(im,uv[i:i+24000]) for i in range(0,len(uv),24000)])
    if not len(uv):return np.empty((0,3))
    return cv2.remap(im,uv[:,0,None],uv[:,1,None],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[:,0]
def front_buffer(head,f,albedo,prefix=''):
    p=head['POSITION'];uv=head['TEXCOORD_0']
    size=1024
    xy=(p[:,:2]*[1,-1]+.5)*size
    z=np.full((size,size),-1.,np.float32)
    image=np.zeros((size,size,3),np.uint8)
    for ii,x,y,wt in raster(xy[f],size):
        val=np.einsum('ij,ij->i',p[f[ii],2],wt)
        np.maximum.at(z,(y,x),val)
        m=val==z[y,x]
        coord=np.einsum('ijk,ij->ik',uv[f[ii[m]]],wt[m])
        image[y[m],x[m]]=sample(albedo,coord*albedo.shape[0]-.5)
    mask=z<-.75
    closest=distance_transform_edt(mask,return_distances=False,return_indices=True)
    value=z[tuple(closest)]
    Image.fromarray(image).save(folder/(prefix+'raw-ortho.png'))
    np.save(folder/(prefix+'front-depth.npy'),value)
    return value
def unpack(maps):
    return [np.asarray(Image.open(io.BytesIO(b)).convert('RGB')).copy() for b in maps]
def inspect(head,faces,maps):
    color=unpack(maps)[0]
    front_buffer(head,faces,color)
    Image.fromarray(color).resize((768,768)).save(folder/'native-uv.png')

# Calibrated in the orthographic depth pass, in the source head's local frame.
eyes=[(435,466,.195),(630,466,.1985)]
radius=.041
def lid(x,y,u,v):
    t=(x-u)/36
    return 10.8*(1-abs(t)**1.62)-abs(y-v-1.8*t*t)

def refine(head,faces,maps):
    color,orm,normal=unpack(maps)
    orm[:,:,2]=0
    orm[:,:,1]=np.maximum(orm[:,:,1],150)
    p=head['POSITION']
    uv=head['TEXCOORD_0']
    for ii,xx,yy,w in raster(uv[faces]*len(color),len(color)):
        xyz=np.einsum('ijk,ij->ik',p[faces[ii]],w)
        x,y,z=xyz.T;x=512+x*1024;y=512-y*1024
        rgb=color[yy,xx].astype(float)
        for u,v,_ in eyes:
            d=lid(x,y,u,v)
            mix=(ramp((d+8)/5)*(z>.192)*(z<.255))[:,None]
            edge=np.exp(-((d+1)/2.6)**2)[:,None]
            tone=np.array([135,72,54])-edge*np.array([89,52,39])
            rgb+=mix*(tone-rgb)
        dx=abs(x-533)
        line=670+4*np.exp(-(dx/12)**2)+.0013*dx**2
        lip=ramp((79-dx)/19)*(z>.258)
        rgb*=1-(lip*(.71*np.exp(-((y-line)/2.9)**2)+.13*np.exp(-((y-line+5)/6)**2)))[:,None]
        rgb+=(lip*np.exp(-((y-line-10)/6)**2))[:,None]*[16,8,5]
        color[yy,xx]=np.clip(rgb,0,255)
    # Refine only the two small patches, interpolating UVs on each island.
    for _ in range(3):
        center=head['POSITION'][faces].mean(1)
        select=np.zeros(len(faces),bool)
        for u,v,_ in eyes:
            select|=(abs(center[:,0]*1024+512-u)<60)&(abs(512-center[:,1]*1024-v)<36)&(center[:,2]>.18)&(center[:,2]<.268)
        tri=faces[select]
        edges,indices=np.unique(np.sort(np.stack((tri,np.roll(tri,-1,1)),2).reshape(-1,2),axis=1),axis=0,return_inverse=True)
        a,b,c=tri.T
        ab,bc,ca=indices.reshape(-1,3).T+len(head['POSITION'])
        faces=np.vstack([faces[~select],np.array([[a,ab,ca],[ab,b,bc],[bc,c,ca],[ab,bc,ca]]).transpose(0,2,1).reshape(-1,3)])
        for k,A in head.items():
            head[k]=np.vstack([A,A[edges].mean(1)])
    p=head['POSITION']
    x=512+1024*p[:,0];y=512-1024*p[:,1]
    for u,v,depth in eyes:
        d=lid(x,y,u,v)
        orb=depth+np.sqrt(np.maximum(0,radius**2-((x-u)**2+(y-v)**2)/1024**2))
        mix=ramp((d+8)/5)*(p[:,2]>.195)*(p[:,2]<.257)
        p[:,2]+=mix*(orb-.0045*np.tanh(d/3)-p[:,2])
    return faces,[color,orm,normal]
