"""Mira production rig. Y up, front +Z; poses baked from the exported joints."""
from pathlib import Path
import io, json, struct, runpy
import numpy as np
import cv2
from PIL import Image
from scipy.spatial.transform import Rotation

old=runpy.run_path('web/tools/mira-bake.py')
root=old['root']
out=Path('web/assets/mira')
out.mkdir(exist_ok=True)
work=root.parent/'mira-b'
dest=old['dest']

class Rig:
    def __init__(self,kind,identity='mira'):
        self.kind=kind
        self.identity=identity
        prefix='mesh' if identity=='mira' else identity
        self.names=[]; self.parents=[]; self.rest=[]
        self.parts=[]; self.shapes={}
        self.atlas=np.concatenate([np.asarray(Image.open(root/'input'/f'{prefix}-{kind}-{v}.png').convert('RGB'))
                                   for v in ['front','left','back']],axis=1)
        # Extend edge pigments under UV seams, with no black fringe.
        mask=self.atlas.max(2)<(31 if kind=='body' else 13)
        from scipy.ndimage import distance_transform_edt
        nearest=distance_transform_edt(mask,return_distances=False,return_indices=True)
        self.atlas[mask]=self.atlas[tuple(nearest[:,mask])]

    def bone(self,name,parent,xyz):
        self.names.append(name); self.parents.append(self.names.index(parent) if parent else -1)
        self.rest.append(np.array(xyz,float))

    def add(self,p,f,uv,influences,tag=8):
        n=len(p)
        weights=np.zeros((n,len(self.names)),np.float32)
        for k,v in influences.items(): weights[:,self.names.index(k)]=v
        joints=np.argsort(-weights,axis=1)[:,:4]
        weights=np.take_along_axis(weights,joints,axis=1)
        assert weights.sum(1).min()>0
        self.parts.append((p,f,uv,joints,weights/weights.sum(1)[:,None],np.broadcast_to(tag,n)))

    def merge(self):
        p,f,uv,j,w,t=zip(*self.parts)
        self.p=np.concatenate(p); self.uv=np.concatenate(uv)
        self.f=np.concatenate([a+offset for a,offset in zip(f,np.cumsum([0]+list(map(len,p))))])
        self.j=np.concatenate(j); self.w=np.concatenate(w); self.tag=np.concatenate(t)
        self.rest=np.array(self.rest)

    def pose(self,rot):
        matrices=[]
        for i,key in enumerate(self.names):
            parent=self.parents[i]
            m=np.eye(4)
            m[:3,:3]=Rotation.from_euler('xyz',rot.get(key,(0,0,0))).as_matrix()
            m[:3,3]=self.rest[i]-m[:3,:3]@self.rest[i]
            matrices.append(m if parent<0 else matrices[parent]@m)
        blend=(np.asarray(matrices)[self.j]*self.w[:,:,None,None]).sum(1)
        return np.einsum('nij,nj->ni',blend[:,:3,:3],self.p)+blend[:,:3,3]

    def export(self,clips):
        raw=bytearray()
        nodes=[dict(name=self.identity.title(),mesh=0,skin=0)]
        for i,parent in enumerate(self.parents):
            node=dict(name=self.names[i],translation=(self.rest[i]-(self.rest[parent] if parent>=0 else 0)).tolist())
            nodes.append(node)
            if parent>=0: nodes[parent+1].setdefault('children',[]).append(i+1)
        views=[]; acc=[]; animations=[]
        def view(data):
            raw.extend(bytes(-len(raw)%4))
            views.append(dict(buffer=0,byteOffset=len(raw),byteLength=len(data)))
            raw.extend(data)
            return len(views)-1
        def put(array,typ='f',bounds=False):
            a=np.asarray(array,dtype={'f':'<f4','I':'<u4','B':'u1'}[typ]).reshape(len(array),-1)
            item=dict(bufferView=view(a.tobytes()),componentType={'f':5126,'I':5125,'B':5121}[typ],
                      count=len(a),type={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}[a.shape[1]])
            if bounds: item.update(min=a.min(0).tolist(),max=a.max(0).tolist())
            acc.append(item)
            return len(acc)-1
        a,b,c=self.p[self.f].transpose(1,0,2)
        normals=np.zeros_like(self.p)
        cross=np.cross(b-a,c-a)
        for corner in self.f.T: np.add.at(normals,corner,cross)
        length=np.linalg.norm(normals,axis=1)
        normals[length<1e-10]=[0,0,1]
        normals/=np.linalg.norm(normals,axis=1)[:,None]
        attrs=dict(POSITION=put(self.p,bounds=True),NORMAL=put(normals),TEXCOORD_0=put(self.uv),
                   JOINTS_0=put(self.j,'B'),WEIGHTS_0=put(self.w))
        prim=dict(attributes=attrs,indices=put(self.f.ravel(),'I'),material=0)
        mesh=dict(name=self.identity.title()+' '+self.kind,primitives=[prim])
        if self.shapes:
            mesh.update(weights=[0]*len(self.shapes),extras=dict(targetNames=list(self.shapes)))
            prim['targets']=[dict(POSITION=put(d,bounds=True)) for d in self.shapes.values()]
        inv=np.tile(np.eye(4),(len(self.rest),1,1)); inv[:,3,:3]=-self.rest
        skin=dict(joints=list(range(1,len(nodes))),skeleton=1,inverseBindMatrices=put(inv))
        for name,(duration,poses) in clips.items():
            times=put(np.linspace(0,duration,len(poses)),bounds=True)
            channels=[]; samplers=[]
            for k in sorted(set().union(*poses)):
                q=Rotation.from_euler('xyz',[pose.get(k,(0,0,0)) for pose in poses]).as_quat()
                channels.append(dict(sampler=len(samplers),target=dict(node=1+self.names.index(k),path='rotation')))
                samplers.append(dict(input=times,output=put(q)))
            if self.shapes:
                keys=np.zeros((len(poses),len(self.shapes)))
                keys[len(poses)//2,list(self.shapes).index('Blink')]=1
                if name=='Speak':
                    keys[1::2,0]=.65
                    keys[:,1]=.4
                channels.append(dict(sampler=len(samplers),target=dict(node=0,path='weights')))
                samplers.append(dict(input=times,output=put(keys.ravel())))
            animations.append(dict(name=name,channels=channels,samplers=samplers))
        texture=io.BytesIO()
        Image.fromarray(self.atlas).save(texture,format='JPEG',quality=96,subsampling=0)
        image=view(texture.getvalue())
        doc=dict(asset={'version':'2.0','generator':'Kavok '+self.identity},scene=0,scenes=[dict(nodes=[0,1])],
                 nodes=nodes,meshes=[mesh],skins=[skin],animations=animations,accessors=acc,
                 images=[dict(bufferView=image,mimeType='image/jpeg')],textures=[dict(source=0)],
                 materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),
                                 metallicFactor=0,roughnessFactor=.86))],bufferViews=views,buffers=[dict(byteLength=len(raw))])
        info=json.dumps(doc,separators=(',',':')).encode()
        info+=b' '*(-len(info)%4);raw.extend(bytes(-len(raw)%4))
        data=struct.pack('<4sIII4s',b'glTF',2,28+len(info)+len(raw),len(info),b'JSON')
        target=out.parent/self.identity
        target.mkdir(exist_ok=True)
        (target/(self.kind+'.glb')).write_bytes(data+info+struct.pack('<I4s',len(raw),b'BIN\0')+raw)

    def bake(self,clips):
        poses=[]; anim={}
        for name,(duration,keys) in clips.items():
            anim[name]=[len(poses),len(keys)-1,(len(keys)-1)/duration]
            poses.extend(self.pose(k) for k in keys[:-1])
        idx=self.f.ravel()
        u,v=(self.uv*[3072,1024]).astype(int).T
        rgb=self.atlas[v.clip(0,1023),u.clip(0,3071)]
        if self.identity=='mira':old['export']('B-'+self.kind,self.p[idx],rgb[idx]/255.)
        rgba=np.column_stack([rgb,self.tag])[idx].astype('u1')
        points=np.asarray(poses)[:,idx]
        assert np.isfinite(points).all() and abs(points).max()<5.4
        key=('mira-b' if self.identity=='mira' else self.identity)+'-'+self.kind
        (dest/(key+'.bin')).write_bytes(rgba.tobytes()+np.rint(points*6000).astype('<i2').tobytes())
        meta=dict(kind='static',frames=len(poses),clips=anim,vertices=len(idx),quantum=1/6000,
                  min=points.min((0,1)).tolist(),max=points.max((0,1)).tolist(),file=key)
        folder=work if self.identity=='mira' else root.parent/self.identity
        (folder/(self.kind+'.json')).write_text(json.dumps(meta))
        print(self.kind,len(self.names),'bones',len(self.f),'triangles',len(poses),'frames')

def body():
    r=Rig('body')
    # Landmarks in the half-scale FLUX turnaround, with +Z towards the viewer.
    def xyz(x,y,z=0):return np.array([x,459-y,z])*2.55/440
    def bone(k,parent,x,y,z=0):r.bone(k,parent,xyz(x,y,z))
    bone('Root',None,0,459);bone('Hips','Root',0,222);bone('Spine','Hips',0,187)
    bone('Chest','Spine',0,148);bone('Neck','Chest',0,106);bone('Head','Neck',0,90)
    bone('Cape','Chest',0,118,-22);bone('Ponytail','Head',0,36,-18)
    for s,k in [(-1,'.R'),(1,'.L')]:
        bone('Hair'+k,'Head',s*24,63,-6)
        bone('Arm'+k,'Chest',s*41,123)
        bone('Elbow'+k,'Arm'+k,s*69,185)
        bone('Hand'+k,'Elbow'+k,s*90,222,4)
        bone('Thigh'+k,'Hips',s*17,216)
        bone('Shin'+k,'Thigh'+k,s*21,322,2)
        bone('Foot'+k,'Shin'+k,s*25,431)
        bone('Skirt'+k,'Hips',s*18,202)
    def loft(rows,chain,n=16,side_uv=False):
        # Duplicate only the UV boundary. All rings share the same angular order.
        pos=[];uv=[];faces=[]
        detail=chain[0][1]=='Head' and chain[-1][1]=='Neck'
        if detail or chain[-1][1] in ['Cape','Hips']:
            source=np.array(rows)
            heights=np.unique(np.r_[source[:,0],np.arange(46,94,1.45) if detail else
                                     np.arange(107,130,2) if chain[-1][1]=='Cape' else np.arange(182,199,2)])
            rows=np.stack([np.interp(heights,source[:,0],a) for a in source.T],1)
        for panel in range(2):
            for i,(y,x,z,w,d) in enumerate(rows):
                for j in range(n+1):
                    a=np.pi*(j/n-.5+panel)
                    X=x+w*np.sin(a);Z=z+d*np.cos(a)
                    if detail and panel==0:
                        Z+=4.5*np.exp(-(X/4.7)**2-((y-78)/5)**2)
                    if chain[-1][1]=='Cape' and panel==0:
                        # Keep the centre open over the high-neck shirt.
                        Z-=max(0,y-115)*.36*max(0,1-abs(X)/46)
                    pos.append(xyz(X,y,Z))
                    u=512+X*2.08 if not panel else 2560-X*2.09
                    if chain[-1][1]=='Ponytail':u=2560-X*2.09
                    uv.append((u/3072,(51+(y-19)*2.09)/1024))
                    if i and j:
                        v=len(pos)-1
                        faces.extend([[v-n-2,v-1,v],[v-n-2,v,v-n-1]])
        pos=np.array(pos); y=459-pos[:,1]*440/2.55
        if side_uv:
            # Split UV islands at the temples to prevent a stretched profile.
            faces=np.asarray(faces)
            flank=np.abs(np.sin(np.pi*((faces%(n+1)).mean(1)/n-.5)))>.76
            if flank.any():
                ids,extra=np.unique(faces[flank],return_inverse=True)
                faces=np.vstack([faces[~flank],len(pos)+extra.reshape(-1,3)])
                for i in ids:
                    uv.append(((1536-pos[i,2]*440/2.55*2.1)/3072,uv[i][1]))
                pos=np.vstack([pos,pos[ids]]);y=np.r_[y,y[ids]]
        weights={}
        for i,(_,k) in enumerate(chain):
            weights[k]=weights.get(k,0)+np.interp(y,[a for a,b in chain],np.eye(len(chain))[i])
        r.add(pos,np.array(faces),np.array(uv),weights)
    loft([(94,0,0,11,10),(103,0,0,15,13),(112,0,0,35,21),(124,0,0,46,25),
          (144,0,5,41,32),(157,0,3,37,28),(177,0,0,33,23),(185,0,0,35,24),
          (193,0,0,35,25),(208,0,0,40,26),(223,0,0,41,26),(234,0,0,29,18)],
         [(99,'Neck'),(126,'Chest'),(151,'Chest'),(175,'Spine'),(204,'Hips')])
    loft([(19,0,-11,1,1),(22,0,-12,11,12),(33,0,-9,15,15),(39,0,-3,22,20),
          (47,0,0,28,26),(58,0,1,30,29),(66,0,2,29,30),(71,0,2,28,30),
          (76,0,3,27,31),(82,0,2,24,29),(89,0,3,18,25),(96,0,6,10,18),(99,0,9,2,3)],
         [(90,'Head'),(105,'Neck')],40,True)
    loft([(25,0,-16,3,2),(34,0,-26,14,14),(59,0,-36,20,17),(87,0,-42,26,17),
          (116,0,-46,30,16),(140,0,-49,23,14),(158,0,-50,10,7),(165,0,-48,1,1)],
         [(40,'Head'),(100,'Ponytail')],14,True)
    # Cape collar and skirt use connected loops with flexible lower edges.
    loft([(96,0,-2,18,17),(107,0,-3,38,23),(117,0,-4,54,29),(134,0,-4,62,34),
          (156,0,-3,71,40),(174,0,-4,77,38),(179,0,-3,73,36)],
         [(118,'Chest'),(177,'Cape')],24,True)
    loft([(192,0,0,34,24),(208,0,0,40,26),(230,0,0,45,29),(250,0,0,47,31),
          (280,0,0,50,33),(311,0,0,54,35),(328,0,0,56,36),(337,0,0,55,35)],
         [(195,'Hips'),(330,'Skirt.L')],24)
    p,f,uv,j,w,t=r.parts[-1]
    split=np.clip(.5-p[:,0]*6,0,1)
    a=(w*(j==r.names.index('Skirt.L'))).sum(1)
    j[:,:3]=[r.names.index(k) for k in ['Hips','Skirt.L','Skirt.R']]
    w[:,:3]=np.stack([1-a,a*(1-split),a*split],1)
    for s,k in [(-1,'.R'),(1,'.L')]:
        def side(rows,chain,n=10):
            loft([(y,s*x,z,w,d) for y,x,z,w,d in rows],[(v,key+k) for v,key in chain],n)
        side([(51,24,2,4,8),(65,29,3,6,10),(83,32,6,7,9),(97,38,8,6,7),
              (112,46,12,5,6),(129,51,13,.6,1)],[(66,'Hair')],7)
        side([(120,41,0,9,10),(141,50,0,14,14),(165,60,0,13,13),(178,66,0,12,12),
              (185,69,1,10,11),(191,72,2,10,11),(199,77,3,11,11),(214,85,5,8,9),
              (220,89,6,7,8),(225,91,7,6,6),(234,94,9,7,6),(244,96,11,6,4),
              (248,97,11,4,3),(249,97,11,.5,.5)],
             [(148,'Arm'),(173,'Arm'),(196,'Elbow'),(213,'Elbow'),(230,'Hand')])
        for digit in range(4):
            x=93+digit*2.5
            end=[260,265,263,258][digit]
            side([(243,x,11,1.65,2.5),(251,x+1,12,1.45,1.8),(end-2,x+2,13,1.2,1.5),
                  (end,x+2,14,.3,.45)],[(243,'Hand')],4)
        side([(231,90,12,2,2),(240,87,14,2.5,2.5),(249,86,15,.75,1)],[(231,'Hand')],5)
        side([(214,18,0,17,17),(242,18,0,19,19),(298,20,2,15,16),(314,21,2,13,15),
              (323,21,2,13,15),(333,21,1,13,14),(351,22,0,14,15),(355,22,0,17,17),
              (365,23,0,16,16),(386,24,0,14,15),(417,25,0,11,13),(428,25,0,12,13),
              (434,25,4,12,17),(443,26,11,13,24),(451,26,12,14,27),(458,26,12,14,27),
              (459,26,12,.1,.1)],[(308,'Thigh'),(336,'Shin'),(422,'Shin'),(442,'Foot')])
    r.merge()
    # Fit the rest cage to the cleaned Pixal surface without welding nearby
    # limbs or losing the ordered elbow/knee loops. Keep soles and digits fixed.
    from scipy.spatial import cKDTree
    cloud=np.load(work/'pixal.npy')*2.55+[0,1.275,0]
    dist,indices=cKDTree(cloud).query(r.p,k=12)
    goal=cloud[indices].mean(1)
    amount=np.clip(1-dist[:,0]/.115,0,1)*.68
    amount[(r.p[:,1]<.06)|(abs(r.p[:,0])>.49)]=0
    amount[r.p[:,1]>2.02]*=.09
    r.p+=(goal-r.p)*amount[:,None]
    def pose(t,walk):
        a=np.sin(t);b=np.cos(t)
        d={'Spine':(.018*b,.04*a,0),'Chest':(-.03*b,.035*a,0),'Neck':(.02*a,.025*b,0),
           'Head':(.033*b,-.12*a,.025*a),'Ponytail':(.055*a,.07*b,.038*b),'Cape':(.045*b,.02*a,0)}
        for s,k in [(-1,'.R'),(1,'.L')]:
            swing=s*a*walk
            d.update({'Hair'+k:(.04*b,.06*a,.035*a),'Arm'+k:(.32*swing+.035*b,0,-s*(.16+.025*b)),
                      'Elbow'+k:(-.21-.12*swing,0,s*.035),'Hand'+k:(.075*b,0,s*.055),
                      'Thigh'+k:(-.36*swing,0,0),'Shin'+k:(max(0,s*b)*.52*walk,0,0),
                      'Foot'+k:(.24*swing-.21*max(0,s*b)*walk,0,0),'Skirt'+k:(-.22*swing+.035*b,0,0)})
        return d
    clips={name:(duration,[pose(t,walk) for t in np.linspace(0,2*np.pi,n+1)])
           for name,duration,n,walk in [('idle',3.8,8,0),('run',.94,12,1)]}
    r.export(clips);r.bake(clips)

def head():
    r=Rig('head')
    r.bone('Chest',None,[0,-1.26,0])
    r.bone('Neck','Chest',[0,-.69,0])
    r.bone('Head','Neck',[0,-.20,.10])
    r.bone('Jaw','Head',[.022,-.105,.38])
    for x,k in [(454,'.R'),(584,'.L')]:
        r.bone('Eye'+k,'Head',[(x-512)*2.5/908,.097,.56])
        r.bone('Hair'+k,'Head',[np.sign(x-512)*.36,.24,.16])
    shell=np.load(work/'shell.npz')
    p,f=shell['p'],shell['f']
    p=(p-(p.min(0)+p.max(0))/2)/np.ptp(p[:,1])
    # Extract outer depth envelopes on both sides of the voxel remesh. This
    # removes interior flakes and closes tiny holes left in the silk and neck.
    from scipy.spatial import Delaunay
    from scipy.ndimage import distance_transform_edt,gaussian_filter
    a,b,d=p[f].transpose(1,0,2)
    samples=np.vstack([p,(a+b+d)/3,(a+b)/2,(b+d)/2,(a+d)/2])
    px,py=np.rint(256+samples[:,:2]*490).astype(int).T
    visible=np.zeros((512,512),np.uint8);visible[py,px]=1
    outline=cv2.morphologyEx(visible,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    dist=distance_transform_edt(outline)
    yy,xx=np.indices(outline.shape)
    keep=(dist>0)&(((xx%4==0)&(yy%4==0))|(dist<=1.1)|
         ((abs(xx-260)<75)&(abs(yy-283)<70)&(xx%2==0)&(yy%2==0)))
    y,x=np.where(keep)
    tri=Delaunay(np.stack([x,y],1)).simplices
    tri=tri[outline[np.rint(y[tri].mean(1)).astype(int),np.rint(x[tri].mean(1)).astype(int)]>0]
    layers=[]
    for sign in (1,-1):
        depth=np.full(visible.shape,-1.,np.float32)
        np.maximum.at(depth,(py,px),sign*samples[:,2])
        depth=cv2.morphologyEx(depth,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
        depth=cv2.morphologyEx(depth,cv2.MORPH_CLOSE,np.ones((19,19),np.uint8))
        depth=depth[tuple(distance_transform_edt(depth<-.5,return_distances=False,return_indices=True))]
        layers.append(sign*gaussian_filter(depth,2)[y,x])
    center=np.mean(layers,axis=0)
    radius=np.maximum(.012,(layers[0]-layers[1])/2)*np.sqrt(np.clip((dist[y,x]-1)/9,0,1))
    p=np.vstack([np.stack([(x-256)/490,(y-256)/490,center+s*radius],1) for s in (1,-1)])
    f=np.vstack([tri,tri[:,::-1]+len(x)])
    for back in [False,True]:
        ids,faces=np.unique(f[len(tri):] if back else tri,return_inverse=True)
        q=p[ids]
        u=(2560-908*q[:,0]) if back else 512+908*q[:,0]
        uv=np.stack([u/3072,(512-908*q[:,1])/1024],1)
        vertices=q*2.5+[0,-.17,0]
        x,y,z=vertices.T
        neck=np.clip((y+.87)/.52,0,1)
        skull=neck*np.clip((y+.62)/.29,0,1)
        jaw=np.clip((-y-.18)/.19,0,1)*np.clip((z-.33)*5,0,1)*np.clip((.29-abs(x))*12,0,1)*skull
        locks=np.clip((abs(x)-.37)*6,0,1)*np.clip((.24-y)*1.6,0,1)*np.clip((y+1.12)*3,0,1)
        weights={'Chest':1-neck,'Neck':neck-skull,'Head':skull-jaw,'Jaw':jaw}
        weights={key:val*(1-locks) for key,val in weights.items()}
        weights.update({'Hair.L':locks*(x>0),'Hair.R':locks*(x<0)})
        r.add(vertices,faces.reshape(-1,3),uv,weights)
    # The iris is a separate curved disc attached to its eye joint. Replace
    # the original painted pupil with sclera, not a second fixed gaze.
    for x,k in [(454,'.R'),(584,'.L')]:
        yy,xx=np.ogrid[:1024,:1024]
        patch=r.atlas[:,:1024].copy()
        r.atlas[0:64,1024:1088]=patch[383:447,x-32:x+32]
        mask=((xx-x)/15.3)**2+((yy-415)/14.2)**2<1
        r.atlas[:,:1024][mask]=[238,218,210]
        points=[];uv=[];faces=[]
        for i in range(9):
            for j in range(32):
                angle=j*np.pi/16
                dx,dy=np.array([np.cos(angle),np.sin(angle)])*max(.01,i/8)*15.5
                points.append([(x+dx-512)*2.5/908,(512-415+dy)*2.5/908-.17,.667-.013*(i/8)**2])
                uv.append([(1056+dx)/3072,(32-dy)/1024])
                if i:
                    a=i*32+j;b=i*32+(j+1)%32
                    faces.extend([[a-32,a,b],[a-32,b,b-32]])
        r.add(np.array(points),np.array(faces),np.array(uv),{'Eye'+k:1},30 if k=='.R' else 31)
    r.merge()
    x,y,z=r.p.T
    eye=np.where(x<0,-58,72)*2.5/908
    def bell(dx,dy):return np.exp(-(dx**2+dy**2))*np.clip((z-.32)*8,0,1)
    def shape(name,dx=0,dy=0,dz=0):
        r.shapes[name]=np.stack(np.broadcast_arrays(dx,dy,dz),1)
    X=x-.024;Y=y+.184
    lips=bell(X/.122,Y/.072)
    corners=bell((abs(X)-.102)/.062,Y/.063)
    brow=bell((x-eye)/.12,(y-.205)/.054)
    shape('Open',dy=lips*np.tanh(Y*65)*.033,dz=lips*.006)
    shape('Smile',dx=np.sign(X)*corners*.017,dy=corners*.044)
    shape('Brow',dy=brow*(abs(x)-.185)*.72)
    shape('Blink',dy=-(y-.092)*np.maximum(bell((x-eye)/.112,(y-.097)/.083),r.tag>=30)*.99)
    shape('Round',dx=-X*lips*.49,dz=lips*.029)
    shape('Concern',dy=brow*.046* np.clip(1.4-abs(x)*4,0,1))
    def pose(t,speak):
        a,b=np.sin(t),np.cos(t)
        d={'Chest':(.009*a,0,0),'Neck':(.013*b,.021*a,0),'Head':(.022*a,.048*a,.016*b),
           'Jaw':(.055*abs(a)*speak,0,0)}
        for k in ['.L','.R']:
            d['Eye'+k]=(.031*b,.083*np.sin(2*t),0)
            d['Hair'+k]=(.031*a,.03*b,.024*b)
        return d
    clips={name:(duration,[pose(t,i) for t in np.linspace(0,2*np.pi,9)])
           for i,(name,duration) in enumerate([('Idle',4),('Speak',1.8)])}
    r.export(clips)
    r.bake({'idle':(1,[{},{}])})
    # Pack the six expressions into signed bytes, using the exact same
    # offsets as the master. Two axes suffice for four of these targets.
    morph=np.column_stack([r.shapes[k][:,1] for k in ['Open','Smile','Brow','Blink','Concern']]+
                          [r.shapes['Round'][:,0],r.shapes['Smile'][:,0],r.shapes['Round'][:,2]])
    (dest/'mira-b-face.bin').write_bytes(np.rint(morph[r.f.ravel()]*1000).clip(-127,127).astype('i1').tobytes())

if __name__=='__main__':
    import sys
    for action in sys.argv[1:]:
        if action=='head':head()
        elif action=='body':body()
        elif action=='publish':
            meta={'mira-'+k:json.loads((work/(k+'.json')).read_text()) for k in ['body','head']}
            (dest/'mira.json').write_text(json.dumps(meta,indent=2)+'\n')
        else:raise ValueError(action)
