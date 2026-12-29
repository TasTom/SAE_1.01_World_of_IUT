"""Extract a removable, vertex-coloured hair LOD from the C head's own UVs."""
import json,runpy,sys
from pathlib import Path
import numpy as np
from hero_c_face import sample,unpack
load=runpy.run_path('web/tools/hero-c-assemble.py')['load']
female='--elane' in sys.argv
a,f,maps,_=load(('Elane' if female else 'Aurel')+'-C-head_00001_.glb')
albedo=unpack(maps)[0]
rgb=sample(albedo,a['TEXCOORD_0']*len(albedo)-.5).astype(float)
p=a['POSITION'].astype(float)
x,y,z=p[f].mean(1).T
side=abs(x-.02)
dark=rgb[f].mean(1)[:,0]<89
region=(y>.245)|((z<.035)&(y>-.216))|((side>.201)&(y>-.106))|((y>.087)&(z>.26))
valid=region&dark&~((z>.18)&(y<.109)&(side<.19))
if female:
    valid=((y>.246)|((z<.035)&(y>-.165))|((side>.197)&(y>-.054))|((y>.07)&(z>.33)))&(rgb[f].mean(1)[:,0]<177)
    valid&=~((y<.026)&(z>.11))
tri=f[valid]
idx,inverse=np.unique(tri,return_inverse=True)
pts=p[idx]
# Collapse small locks into cells, unifying split texture boundaries.
_,rev=np.unique(np.round(pts/.032),axis=0,return_inverse=True)
rev=rev.ravel()
def aggregate(arr):
    return np.stack([np.bincount(rev,weights=col)/np.bincount(rev) for col in arr.T],axis=1)
v=aggregate(pts)
tones=aggregate(rgb[idx])
faces=rev[inverse].reshape(-1,3)
faces=faces[(np.diff(np.sort(faces,axis=1),axis=1)>0).all(1)]
_,keep=np.unique(np.sort(faces,axis=1),axis=0,return_index=True)
faces=faces[keep]
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
edges=coo_matrix((np.ones(faces.size),(faces.ravel(),np.roll(faces,1,axis=1).ravel())),shape=(len(v),len(v)))
_,labels=connected_components(edges,directed=False)
faces=faces[np.bincount(labels)[labels[faces[:,0]]]>12]
shading=np.clip(.95+.42*v[:,1]+.09*np.cos(v[:,0]*90+v[:,1]*32),.72,1.32)
v=(v-[.02,.045,.23])*[1.03,.98,1.02]+[0,.43,.284]
if female:
    v[:,2]-=.046
    v[:,0]*=1.01
    tones*=np.array([.75,.81,.86])
    shading*=.92+.12*np.sin(v[:,0]*79+v[:,1]*15+v[:,2]*34)+.076*np.cos(v[:,0]*34+v[:,1]*17)
else:
    v[:,0]*=1.036
    v[:,2]-=.024
    v[:,1]+=.017
    shading*=1+.15*np.sin(65*v[:,0]+22*v[:,1]-23*v[:,2])
# Pull the temple mass away from the upper lid. The previous sheet was
# almost vertical there and hid the far eye at a three-quarter view.
temple=np.clip((v[:,2]-.09)/.14,0,1)*np.clip((.63-v[:,1])/.18,0,1)
v[:,2]-=temple*.083
v[:,1]+=temple*.037
data={'p':np.column_stack((np.full(len(v),2),v.round(5))).tolist(),
      'f':np.column_stack((faces,np.ones(len(faces),int))).tolist(),
      'rgb':np.clip(tones*shading[:,None],0,255).astype(int).tolist(),
      'flex':[0]*len(v)}
def lock(points,width,light,free):
    # Cubic ribbon with a convex transverse profile. Seven columns give a
    # dark groove, broad midtone, narrow sheen and taper at each end.
    controls=np.array(points)
    previous=None
    for t in np.linspace(0,1,16):
        u=1-t
        p=np.array([u**3,3*t*u*u,3*t*t*u,t**3])@controls
        # Curl the ends back towards the temples instead of projecting
        # them in front of the cheek when viewed obliquely.
        p[2]-=t*t*(.047+.071*np.clip((abs(p[0])-.14)/.12,0,1))
        p[1]+=.022*t*t
        direction=np.array([u*u,2*t*u,t*t])@np.diff(controls,axis=0)
        across=np.array([direction[1],-direction[0],0.])
        across/=max(1e-6,np.linalg.norm(across))
        w=width*(.045+.955*np.sin(np.pi*t)**.69)*(1.16-.56*t)
        row=[]
        for f in [-1,-.69,-.38,-.1,.24,.64,1]:
            xyz=p+w*(f*across+[0,0,.48*(1-f*f)])
            baseTone=np.array([149,73,31] if female else [81,39,20])
            contour=.48+.48*(1-f*f)+.66*np.exp(-((f+.36)/.21)**2)
            sheen=.79+.40*np.exp(-((t-.38)/.22)**2)+.09*np.sin(9*t)
            color=baseTone*light*contour*sheen
            row.append(len(data['p']))
            data['p'].append([2,*xyz.round(5).tolist()])
            data['rgb'].append(np.clip(color,0,255).astype(int).tolist())
            data['flex'].append(round(float(free*t*t),4))
        if previous:
            for i in range(len(row)-1):
                data['f'].extend([[previous[i],row[i],row[i+1],1],[previous[i],row[i+1],previous[i+1],1]])
        previous=row
if female:
    lock([(.079,.753,.263),(-.012,.793,.393),(-.226,.62,.465),(-.29,.43,.237)],.058,1.02,.66)
    lock([(.096,.757,.262),(-.075,.688,.413),(-.089,.543,.445),(-.218,.46,.333)],.041,.93,.79)
    lock([(.089,.752,.275),(.195,.75,.359),(.285,.593,.425),(.278,.422,.261)],.043,1.04,.85)
    lock([(.085,.678,.336),(.131,.612,.405),(.183,.604,.418),(.204,.495,.321)],.028,.89,.65)
    lock([(-.182,.67,.396),(-.29,.575,.392),(-.31,.382,.206),(-.255,.341,.164)],.024,.87,1)
    lock([(.205,.66,.351),(.293,.542,.332),(.297,.399,.197),(.249,.334,.162)],.019,.93,1)
else:
    lock([(.002,.79,.302),(-.075,.861,.389),(-.258,.752,.401),(-.324,.631,.264)],.052,1.08,.47)
    lock([(.016,.779,.317),(-.157,.755,.473),(-.041,.565,.431),(-.145,.47,.325)],.052,1.01,.98)
    lock([(-.011,.729,.364),(-.072,.685,.417),(-.004,.584,.4),(-.042,.538,.316)],.021,1.12,.94)
    lock([(-.102,.771,.338),(-.249,.733,.377),(-.148,.538,.355),(-.279,.443,.211)],.036,.94,.83)
    lock([(.02,.793,.318),(.121,.829,.35),(.27,.69,.414),(.335,.68,.188)],.05,1.02,.69)
    lock([(.014,.73,.363),(.14,.748,.398),(.191,.596,.422),(.14,.492,.326)],.048,1.1,1)
    lock([(.13,.744,.312),(.247,.693,.391),(.226,.543,.348),(.31,.454,.199)],.032,.99,.83)
    lock([(-.205,.665,.28),(-.295,.632,.312),(-.319,.485,.173),(-.338,.416,.109)],.025,.93,.94)
assert len(data['p'])<6000 and len(data['f'])<10000
print('Elane' if female else 'Aurel',len(data['p']),len(data['f']))
Path('web/assets/models/'+('hero-elane-hair' if female else 'hero-wavy')+'.json').write_text(json.dumps(data,separators=(',',':')))
