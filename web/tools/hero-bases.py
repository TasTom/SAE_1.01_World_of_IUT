"""Retarget the CC0 MPFB adult base topology to Kavok, without any apparel."""
from pathlib import Path
import os,gzip,json,numpy as np
from scipy.spatial import cKDTree
source=Path(os.environ['APPDATA'])/'Blender Foundation/Blender/5.2/extensions/user_default/mpfb/data'
dest=Path('web/assets/models')
rig=json.loads((dest/'rig.json').read_text())
names=list(rig['bones'])
groups={};verts=[];faces=[];uv=[];fuv=[]
for line in (source/'3dobjs/base.obj').read_text().splitlines():
    row=line.split()
    if not row:continue
    if row[0]=='v':verts.append(list(map(float,row[1:4])))
    if row[0]=='vt':uv.append(list(map(float,row[1:3])))
    if row[0]=='g':group=row[1];groups[group]=set()
    if row[0]=='f':
        indices=[int(t.split('/')[0])-1 for t in row[1:]]
        groups[group].update(indices)
        if group=='body':
            tex=[int(t.split('/')[1])-1 for t in row[1:]]
            for i in range(2,len(indices)):
                faces.append([indices[0],indices[i-1],indices[i]])
                fuv.append([tex[0],tex[i-1],tex[i]])
weights=json.loads((source/'rigs/standard/weights.game_engine.json').read_text())['weights']
boneDefs=json.loads((source/'rigs/standard/rig.game_engine.json').read_text())
def frame(a,b):
    y=np.array(b)-a;y=y/np.linalg.norm(y)
    x=np.cross(y,[0,0,1]);x/=np.linalg.norm(x)
    return np.array(a),np.array([x,y,np.cross(x,y)]),np.linalg.norm(np.array(b)-a)
def deform(v,file,w=1):
    with gzip.open(file,'rt') as fp:
        rows=[s for s in fp if s.strip() and not s.lstrip().startswith('#')]
    if not rows:return
    a=np.loadtxt(rows,ndmin=2)
    v[a[:,0].astype(int)]+=a[:,1:]*w
def body(sex):
    v=np.array(verts)
    folder=source/'targets/macrodetails'
    deform(v,folder/f'caucasian-{sex}-young.target.gz')
    strong=.24 if sex=='female' else .55
    for kind,w in [('averagemuscle',1-strong),('maxmuscle',strong)]:
        deform(v,folder/f'universal-{sex}-young-{kind}-averageweight.target.gz',w)
    n=max(max(t) for t in faces)+1
    scale=5.21/np.ptp(v[:n,1]);v*=scale;v[:,1]-=v[:n,1].min()
    def joint(b):return v[list(groups[boneDefs[b]['head']['cube_name']])].mean(0)
    mapping={'pelvis':'Hips','spine_01':'Hips','spine_02':'Spine2','spine_03':'Spine2','head':'Head','neck_01':'Head','Root':'Hips'}
    local={}
    def loc(b,ctr):
        local[b]=v[:n]-ctr
    center=joint('pelvis')
    h=joint('head')
    ground=joint('foot_l')
    for name,y in [('Hips',2.62),('Spine2',3.74),('Head',4.39)]:
        loc(name,np.array([0,y,center[2]]))
    # Centre the skull in the existing headwear, blending back into the neck.
    eye=v[list(groups['joint-l-eye'])].mean(0)
    def skull(q):
        a=q-[0,4.39,center[2]]
        t=np.clip((a[...,1]-.01)/.14,0,1)
        a[...,2]-=(eye[2]-center[2]-.236)*t
        a[...,0]*=1+.08*t
        a[...,1]-=.064*t
        return a
    local['Head']=skull(v[:n])
    for short,s,side in [('l',1,'Left'),('r',-1,'Right')]:
        src=[joint(k+'_'+short) for k in ['upperarm','lowerarm','hand','thigh','calf','foot']]
        for k,b in [('upperarm','Arm'),('lowerarm','ForeArm'),('hand','Hand'),('thigh','UpLeg'),('calf','Leg'),('foot','Foot'),('ball','Foot')]:
            mapping[k+'_'+short]=side+b
        mapping['clavicle_'+short]='Spine2'
        for i,(b,length) in enumerate([('Arm',.89),('ForeArm',.9),('Hand',.52),('UpLeg',1.2),('Leg',1.2),('Foot',.6)]):
            if i==5:
                p=v[:n]-src[i]
                local[side+b]=np.stack([-p[:,0],-.382*p[:,1]+.924*p[:,2],.924*p[:,1]+.382*p[:,2]],1)
                continue
            end=src[i+1] if i!=2 else src[2]+(src[2]-src[1])*.58
            start,axes,l=frame(src[i],end)
            p=(v[:n]-start)@axes.T
            p[:,1]*=length/l
            if i==2:p[:,1]*=.85
            local[side+b]=p
    table=np.zeros((n,len(names)))
    for k,values in weights.items():
        target=mapping.get(k,('Left' if k.endswith('_l') else 'Right')+'Hand')
        for i,w in values:
            if i<n:table[i,names.index(target)]+=w
    zero=np.flatnonzero(table.sum(1)<.01)
    ok=np.flatnonzero(table.sum(1)>=.01)
    if len(zero):table[zero]=table[ok[cKDTree(v[ok]).query(v[zero])[1]]]
    picked=np.argsort(-table,axis=1)[:,:2]
    rows=[]
    for i,(a,b) in enumerate(picked):
        row=[int(a),*local[names[a]][i].round(5).tolist()]
        if table[i,b]>.001:row+=[int(b),*local[names[b]][i].round(5).tolist(),round(table[i,b]/(table[i,a]+table[i,b]),5)]
        rows.append(row)
    print(sex,n,len(faces),len(zero),center,h,ground,src[0],max(abs(x) for row in rows for x in row[1:4]))
    return {'body':'masculine' if sex=='male' else 'feminine','bones':names,'p':rows,'f':faces,
            'eye':skull(eye).round(5).tolist(),'license':'MPFB core assets, CC0','version':1}
for sex in ['male','female']:
    data=body(sex)
    (dest/('anatomy-'+data['body']+'.json')).write_text(json.dumps(data,separators=(',',':')))
