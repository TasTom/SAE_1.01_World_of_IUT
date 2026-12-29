"""Blender 5: fitted Pixal sections -> editable, weighted meshes and game bind data.

Use after hero-depth.py and hero-surface.py. Axes in the fitting code are those
of rig.json: Y up, Z forward. The axis conversion is applied once, on export.
"""
from pathlib import Path
import sys, json, math, bpy, bmesh
from math import sin,cos,pi,sqrt
from mathutils import Vector, Matrix
import numpy as np

root=Path('output/playwright/clairval-continu')
dest=Path('web/assets/models')
rig=json.loads((dest/'rig.json').read_text())
side=[(-1,'Right'),(1,'Left')]
H,C,P='Head','Spine2','Hips'
axes=Matrix.Rotation(pi/2,4,'X')
def frame(o,y=(0,1,0),z=(0,0,1)):
    y=Vector(y).normalized()
    x=y.cross(Vector(z)).normalized()
    m=Matrix((x,y,x.cross(y))).transposed().to_4x4()
    m.translation=Vector(o)
    return m
rest={P:frame((0,2.62,0)),C:frame((0,3.74,0)),H:frame((0,4.39,0))}
parents={C:P,H:C}
for s,b in side:
    a=frame((.56*s,3.94,0),(.34*s,-1,0))
    rest[b+'Arm']=a
    rest[b+'ForeArm']=a@Matrix.Translation((0,.89,0))
    rest[b+'Hand']=a@Matrix.Translation((0,1.79,0))
    l=frame((.24*s,2.46,0),(.09*s,-1,0))
    rest[b+'UpLeg']=l
    rest[b+'Leg']=l@Matrix.Translation((0,1.2,0))
    rest[b+'Foot']=frame((s*.451,.19,0),(0,-.382,.924),(0,.924,.382))
    parents.update({b+'Arm':C,b+'ForeArm':b+'Arm',b+'Hand':b+'ForeArm',b+'UpLeg':P,b+'Leg':b+'UpLeg',b+'Foot':b+'Leg'})
names=list(rest)
palette=['efaf82','75381f','683620','f3dbb1','28354c','194d79','36aec9','f5bd50']
ink='291824'; trim='c67b40'; deep='3c1f23'; light='ffdda0'
def rgb(col):
    h=palette[col] if isinstance(col,int) else col
    return [((int(h[k:k+2],16)/255+.055)/1.055)**2.4 for k in (0,2,4)]
def material(col,shade):
    k=(col,shade)
    if k in mats:return mats[k]
    name=['Peau','Cheveux','Cuir','Lin','Pantalon','Cape','Doublure','Or'][col] if isinstance(col,int) else col
    m=bpy.data.materials.new(name+' '+str(shade))
    m.diffuse_color=(*[min(1,v*shade**2) for v in rgb(col)],1)
    m.metallic=.52 if col==7 else 0
    m.roughness=.38 if col in [2,7] else .69
    m.use_nodes=True
    tree=m.node_tree
    bs=tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=m.diffuse_color
    bs.inputs['Roughness'].default_value=m.roughness
    bs.inputs['Metallic'].default_value=m.metallic
    if col in (1,2,3,4,5,6):
        # A woven or grained microtexture in unwrapped UV coordinates.
        # Pigment is continuous, never a photograph pasted across a seam.
        tex=tree.nodes.new('ShaderNodeTexImage')
        tex.location=(-455,192)
        n=768
        v,u=np.mgrid[:n,:n]*(2*pi/n)
        noise=np.random.default_rng(691+col).normal(0,.024,(n,n))
        if col==1:grain=.046*np.sin(173*u+2*np.cos(15*v))+.02*np.cos(41*u)
        elif col==2:grain=noise*2+.024*np.sin(31*u+3*np.cos(24*v))
        else:grain=.046*np.sin(224*u)*np.cos(224*v)+.03*np.cos(187*(u+v))
        rgba=np.ones((n,n,4),np.float32)
        rgb_linear=np.minimum(1,(1+grain+noise)[:,:,None]*np.array(m.diffuse_color[:3]))
        rgba[:,:,:3]=np.clip(1.055*rgb_linear**(1/2.4)-.055,0,1)
        img=bpy.data.images.new(name,n,n,alpha=False)
        img.pixels.foreach_set(rgba.ravel());img.update();img.pack()
        tex.image=img;tree.links.new(tex.outputs[0],bs.inputs['Base Color'])
    mats[k]=m
    return m

def surface(zone,t,x,rear=False):
    a=zones[zone][int(rear)]
    v=min(30.999,max(0,t*31));u=min(31.999,max(0,(x+1)*16))
    i,j=int(v),int(u)
    def z(k):return a[k][j]*(1-u+j)+a[k][j+1]*(u-j)
    return z(i)*(1-v+i)+z(i+1)*(v-i)

def fitted(zone,t,u,z,d,weight):
    # Fit front/back against each depth field in its own local frame. Discard
    # extreme residuals at occlusions (blade, satchel, cape bridging a sleeve).
    depth=surface(zone,t,u,z<0)
    mid=surface(zone,t,0,z<0)
    base=abs(mid)*5.46
    sign=1 if z>=0 else -1
    expected=d*sqrt(max(0,1-u*u))
    change=(abs(depth)-abs(mid))*5.46+.72*(d-expected)
    target=expected+.45*(base-d)+change
    bound=.23*d
    return z+sign*weight*min(bound,max(-bound,target-abs(z)))*min(1,abs(z)/max(.001,.47*d))

class Piece:
    def __init__(self,name):
        self.name=name;self.p=[];self.f=[];self.colors=[];self.palms={}
        pieces[name]=self
    def point(self,b,p,second=None):
        co=Vector(p)
        if second:
            other,w=second
            local=rest[other].inverted()@rest[b]@co
            mix=[names.index(other),*[round(v,5) for v in local],round(w,4)]
        else:mix=[]
        self.p.append([names.index(b),*[round(v,5) for v in co],*mix])
        return len(self.p)-1
    def face(self,ids,col,shade=1):
        self.f.append(ids);self.colors.append((col,shade))
    def strip(self,a,b,col,closed=True,shades=None):
        for j in range(len(a)-(not closed)):
            k=(j+1)%len(a)
            self.face([a[j],a[k],b[k],b[j]],col,shades(j) if shades else 1)
    def loft(self,b,c,rows,n=10,fn=None,zone=None,blend=None,pattern=None):
        rings=[]
        for i,row in enumerate(rows):
            y,w,d,z,x=(*row,*([0]*(5-len(row))))
            d=d or w
            t=i/(len(rows)-1)
            ring=[]
            for j in range(n):
                a=2*pi*j/n;u=sin(a);v=d*cos(a)
                if zone:v=fitted(zone,t,u,v,d,.76)
                p=(x+w*u,y,z+v)
                if fn:p=fn(*p,a,t)
                ring.append(self.point(b,p,blend(*p) if blend else None))
            if i:self.strip(rings[-1],ring,c,True,pattern)
            rings.append(ring)
        self.face(rings[0][::-1],c);self.face(rings[-1],c)
        return rings
    def gem(self,b,c,x,y,z,w,h,d,n=8,fn=None):
        self.loft(b,c,[(y+h*t,w*r,d*r,z,x) for t,r in [(-.99,.12),(-.61,.8),(0,1),(.61,.8),(.99,.12)]],n,fn)
    def plume(self,b,c,path,n=6,flat=.7):
        # Cross sections follow the tangent, including swept tips.
        axis=Vector((1,0,0));prev=None
        for i,(*pos,r) in enumerate(path):
            direction=(Vector(path[min(len(path)-1,i+1)][:3])-Vector(path[max(i-1,0)][:3])).normalized()
            if abs(direction.dot(axis))>.985:axis=Vector((0,1,0))
            z=axis.cross(direction).normalized();axis=direction.cross(z).normalized()
            ring=[self.point(b,Vector(pos)+r*(axis*sin(2*pi*j/n)+z*flat*cos(2*pi*j/n))) for j in range(n)]
            if prev:self.strip(prev,ring,c,True,lambda j:1.19 if j==1 else .79 if j==n-2 else 1)
            else:self.face(ring[::-1],c)
            prev=ring
        self.face(prev,c)

def waist(x,y,z):return P,max(0,min(1,(-y-.19)/.79))
def anatomy():
    m=Piece('body')
    w=.375 if female else .454
    m.loft(C,3,[(-1.26,.496,.346),(-1.12,.48,.332),(-.93,w,.309),(-.78,w-.016,.317),
        (-.61,w+.012,.328),(-.44,w+.039,.355,.025),(-.28,.484 if female else .544,.392,.049),
        (-.09,.504 if female else .571,.369,.027),(.075,.538 if female else .611,.32),
        (.206,.49,.285),(.298,.322,.221),(.36,.222,.203)],18,
        lambda x,y,z,a,t:(x,y,z+.018*sin(7*a+t*4)),zone='chest',blend=waist)
    m.loft(C,0,[(.185,.221,.206),(.39,.175,.172),(.599,.184,.188),(.75,.204,.2)],12)
    m.gem(P,4,0,-.146,0,.5,.333,.36,12)
    # Restore eyelid support and the jaw under the hair. Keep sockets symmetric.
    jaw=.238 if female else .324
    rows=[(-.067,.071,.11,.222),(-.012,.186,.235,.119),(.071,jaw,.313,.086),
      (.162,.364,.362,.061),(.217,.391,.383,.044),(.303,.407,.414,.021),(.399,.419,.432,.004),
      (.517,.422,.441,-.012),(.64,.396,.408,-.027),(.747,.319,.34,-.047),(.809,.219,.23,-.052),(.85,.063,.084,-.065)]
    def skull(x,y,z,a,t):
        if z>.09 and y<.55:return x*(.94 if female and y<.25 else 1),y,z
        d=rows[round(t*(len(rows)-1))][2]
        return x,y,fitted('skull',1-t,sin(a),z,d,.44)
    m.loft(H,0,rows,24,skull)
    m.loft(H,0,[(.157,.025,.013,.424),(.18,.052,.045,.445),(.202,.04,.057,.435),(.287,.021,.017,.428)],8)
    m.plume(H,'8e3d38',[(-.088,.106,.393,.006),(-.042,.094,.41,.012),(0,.091,.413,.012),(.052,.097,.407,.011),(.088,.11,.393,.005)])
    m.gem(H,'dd805f',0,.078,.407,.054,.011,.009,6)
    for s,b in side:
        m.gem(H,0,s*.391,.219,-.004,.084,.134,.083)
        m.gem(H,'b65b43',s*.416,.223,.065,.042,.076,.02,6)
        l=b+'UpLeg';k=b+'Leg';foot=b+'Foot'
        m.loft(l,4,[(-.109,.211,.23),(.099,.261,.265),(.29,.264,.273),(.51,.235 if female else .251,.25),
          (.718,.222,.234),(.93,.185,.2),(1.091,.207,.214),(1.212,.193,.207),(1.34,.125,.141)],12,
          zone='leg',blend=lambda x,y,z:(k,max(0,min(.9,(y-.99)*2.63))))
        m.loft(k,4,[(-.111,.168,.166),(.022,.196,.21),(.32,.203,.21),(.48,.173,.171)])
        m.gem(k,4,0,0,.014,.196,.221,.207,10)
        m.loft(k,2,[(.296,.246,.235),(.41,.242,.241),(.557,.217,.222),(.713,.224,.214),
          (.866,.183,.194),(.925,.197,.218),(.996,.213,.223),(1.075,.184,.202),(1.229,.189,.21)],12,zone='boot')
        for y,d,c,h in [(.263,.272,trim,.049),(.307,.268,2,.142),(.446,.251,deep,.078),(.932,.218,deep,.079),(1.08,.201,trim,.047)]:
            m.loft(k,c,[(y,d+.008,d+.028),(y+h,d+.003,d+.024)],12,lambda x,y,z,a,t:(x,y+.17*x*s,z))
        for y,z in [(.49,.277),(.969,.251)]:
            m.gem(k,7,0,y,z,.075,.065,.024,4);m.gem(k,deep,0,y,z+.024,.042,.036,.014,4)
        def shoe(x,y,z,a,t):return x,.924*z-.382*y,.382*z+.924*y
        m.loft(foot,deep,[(-.19,.222,.43,.194),(-.161,.243,.453,.217),(-.105,.242,.454,.214)],14,shoe)
        m.loft(foot,trim,[(-.109,.246,.456,.214),(-.082,.243,.453,.214)],14,shoe)
        m.loft(foot,2,[(-.086,.242,.451,.219),(.006,.233,.433,.206),(.076,.214,.371,.162),(.133,.198,.241,.04),(.192,.178,.195)],14,shoe)

def arms():
    m=Piece('arms')
    for s,b in side:
        u=b+'Arm';l=b+'ForeArm';h=b+'Hand'
        m.loft(u,3,[(-.222,.069,.068),(-.138,.202,.201),(.041,.258,.245),(.214,.27,.25),(.371,.245,.238),
           (.518,.213,.212),(.622,.195,.213),(.709,.232,.213),(.79,.189,.197),(.925,.149,.166)],12,
           lambda x,y,z,a,t:(x,y+.024*cos(3*a+3*t),z),zone='arm')
        m.loft(l,3,[(-.141,.133),(.021,.197),(.092,.222),(.207,.166)])
        m.loft(l,2,[(.126,.211),(.22,.216),(.312,.206),(.48,.187),(.621,.168),(.731,.152),(.811,.139)],10,zone='wrist')
        for y,r,c in [(.134,.228,trim),(.207,.226,deep),(.598,.188,deep),(.66,.181,7),(.725,.169,6)]:
            m.loft(l,c,[(y,r+.006,r+.025),(y+.042,r+.004,r+.021)])
        m.gem(l,7,0,.316,.215,.091,.114,.022,4);m.gem(l,6,0,.316,.242,.052,.068,.018,4)
        glove=m.loft(h,2,[(-.1,.133,.14),(.091,.141,.157),(.202,.159,.181),(.3,.16,.185),(.406,.13,.161),(.465,.101,.117)],10)
        m.palms[h]=[glove[3][0],glove[3][5]]
        m.plume(h,2,[(.113*s,.124,.051,.079),(.151*s,.223,.113,.081),(.109*s,.287,.161,.061),(.076*s,.318,.164,.024)])
        for i in range(4):
            x=(i-1.5)*.076;y=.46-.018*abs(i-1)
            m.plume(h,deep,[(x,.24,.123,.047),(x,.367,.151,.052),(x,y,.098,.046),(x,y+.02,.021,.039),(x,y-.026,-.043,.021)])

def outfit():
    m=Piece('coat')
    for s,b in side:
        prev=None
        for t in [0,.14,.31,.49,.69,.86,.933,.969,1]:
            row=[]
            for j in range(15):
                a=.03+(.19 if female else .246)*t+j*(pi-.062-.19*t)/14
                x=s*(.52+.149*t)*sin(a);z=(.397+.079*t)*cos(a)
                y=-(.684 if female else .94)*t+.042*cos(a*4)*t
                z=fitted('pelvis',t,sin(a)*s,z,.397+.079*t,.54)+.024*sin(7*a)*t
                row.append(m.point(P,(x,y,z),(b+'UpLeg',t**1.52*.83)))
            if prev:
                for j in range(14):
                    c=7 if t==.969 or j==0 else 3
                    m.strip(prev[j:j+2],row[j:j+2],c,False)
            prev=row
    m.loft(P,2,[(-.121,.533,.414),(-.068,.543,.418),(.074,.535,.41),(.121,.514,.401)],16)
    for y in [-.121,.09]:m.loft(P,trim,[(y,.547,.423),(y+.023,.546,.42)],16)
    for d,z,col in [(.193,.425,7),(.144,.481,deep),(.103,.52,7),(.061,.569,6)]:
        m.gem(P,col,0,0,z,d,d,.067,4)
    for s,b in side:
        for x in [.245,.31]:m.gem(P,7,s*x,0,.388-.23*(x-.21),.024,.12,.022,6)
    m.loft(P,2,[(-.627,.155,.132,.317,.627),(-.566,.204,.168,.302,.618),(-.181,.206,.175,.235,.566),(-.068,.183,.127,.169,.516)],8)
    m.loft(P,trim,[(-.361,.141,.17,.334,.593),(-.294,.218,.188,.307,.573),(-.136,.219,.174,.259,.56)],8)
    m.gem(P,7,.587,-.338,.507,.063,.079,.024)
    prev=None
    for i in range(14):
        t=i/13;x=-.431+.799*t;y=.124-1.154*t
        z=float(np.interp(t,[0,.17,.31,.48,.67,.86,1],[.29,.421,.464,.447,.394,.371,.309]))
        row=[]
        for d in [-.098,-.078,.078,.098]:
            p=(x+d,y+.59*d,z+.075)
            row.append(m.point(C,p,waist(*p)))
        if prev:
            for j in range(3):m.strip(prev[j:j+2],row[j:j+2],2 if j==1 else trim,False)
        prev=row
    for s,b in side:
        prev=None
        for t in [0,.21,.44,.65,.84,.938,.972,1]:
            row=[]
            for j in range(15):
                a=pi*j/14
                x=s*(.181+.425*t+(.075+.257*t)*sin(a))
                y=.462-.519*t+.194*sin(a)+s*.023
                z=(.381+.101*t)*cos(a)
                row.append(m.point(C,(x,y,z),(b+'Arm',.27*t*t)))
            if prev:m.strip(prev,row,7 if t==.972 else 6 if t==1 else 5,False)
            prev=row
    for y,r,c,lean in [(.172,.544,5,.166),(.255,.548,6,-.176),(.322,.538,5,-.201),(.427,.484,5,.14)]:
        m.loft(C,c,[(y-.095,r*.85,r*.88),(y-.021,r,r*.938),(y+.061,r*.991,r*.92),(y+.101,r*.82,r*.71)],18,
          lambda x,h,z,a,t:(x,h+lean*x-.37*z+.028*sin(3*a),z+.045))
    for i in range(10):
        a=i*pi/5
        m.plume(C,7,[(.346+.065*sin(a),.106+.065*cos(a),.54,.03),(.346+.116*sin(a),.106+.116*cos(a),.545,.037),
          (.346+.181*sin(a),.106+.181*cos(a),.542,.006)],5)
    m.gem(C,deep,.346,.106,.554,.106,.106,.037)
    m.gem(C,7,.346,.106,.597,.081,.081,.051)
    m.gem(C,light,.326,.136,.637,.026,.024,.013,6)
    m=Piece('cape')
    prev=None
    for t in [0,.054,.142,.246,.37,.5,.642,.775,.898,.952,.975,1]:
        row=[]
        for j in range(23):
            u=(j-11)/11
            x=(.513+.405*t)*u
            y=.233-2.22*t+.136*u*u*t-.058*abs(u)
            z=-.434-.335*t+.084*u*u+.041*cos(u*14+t*1.2)
            z=fitted('cloak',t,u,z,.56,.71)
            row.append(m.point(C,(x,y,z),(P,.85*t)))
        if prev:
            for j in range(22):
                c=7 if t==.975 else 6 if j in [0,21] or t==1 else 5
                m.strip(prev[j:j+2],row[j:j+2],c,False,lambda _: .72 if j%5==1 else 1.14 if j%5==3 else 1)
        prev=row

def features():
    m=Piece('eyes')
    for s,b in side:
        def eye(x,y,z,a,t):return s*(.171+x),.309+y*(1.04 if female else .86)+.135*x,.399+.65*z-.43*x-1.42*x*x
        for col,x,y,z,w,h,d in [(ink,0,.009,.024,.135,.092,.016),('fff3df',0,-.005,.037,.124,.079,.015),
            ('217860' if female else 'a35b1d',-.014,.001,.055,.069,.078,.014),(ink,-.014,.009,.071,.038,.057,.009),
            ('fffbee',-.038,.036,.082,.021,.022,.007)]:
            m.gem(H,col,x,y,z,w,h,d,10,eye)
        m.plume(H,ink,[(s*.058,.447,.441,.011),(s*.134,.476,.428,.022),(s*.231,.498,.381,.024),(s*.292,.469,.332,.006)])
        m.plume(H,ink,[(s*.225,.385,.408,.014),(s*.285,.372,.366,.019),(s*.329,.412,.326,.004)])
    m=Piece('hair')
    m.loft(H,1,[(.231,.424,.458),(.441,.479,.503),(.621,.481,.484),(.762,.419,.433),(.873,.32,.359),
      (.921,.17,.214),(.938,.062,.089)],20,lambda x,y,z,a,t:(x,y+(.313*cos(a))*max(0,1-3*t),z-.051),zone='skull')
    for s,b in side:
        for k in range(6):
            a=.826+.424*k;u=s*sin(a);v=cos(a)
            m.plume(H,1,[(u*.19,.864,v*.26-.055,.092),(u*.364,.717,v*.417-.071,.143),
               (u*.438,.481,v*.455-.059,.119),(u*.457,.321-.034*k,v*.476-.027,.074),
               (u*(.479+.041*cos(2*k)),.192-.034*k+.056*sin(k*3),v*.516-.017,.009)],7)
        m.plume(H,1,[(s*.221,.748,.207,.121),(s*.326,.547,.286,.089),(s*.346,.312,.241,.054),(s*.373,.109,.18,.007)])
    if female:
        for s,b in side:
            for j in range(3):
                m.plume(H,1,[(.104,.854+.032*j,.161,.069),(.13*s,.763+.046*j,.372-.041*j,.112),
                  (.264*s,.561+.058*j,.396-.057*j,.088),(.438*s,.487+.057*j,.241-.059*j,.042),
                  (.567*s,.562+.059*j,.175-.067*j,.005)],8)
        m.gem(H,7,0,.839,-.346,.183,.153,.174)
        for j in range(-2,3):
            m.plume(H,1,[(0,.851,-.354,.084),(.039*j,1.032,-.541,.137),(.061*j,.929,-.722,.137),
              (.067*j,.618,-.843,.108),(.081*j+.056,.263,-.923,.091),(.106*j+.085,.092+.096*j,-1.02,.048),(.155*j+.084,.143+.106*j,-1.113,.007)],8)
    else:
        for j in range(-3,4):
            x=j*.104
            m.plume(H,1,[(x-.071,.861,.162,.096),(x-.074,.736,.396-.013*j*j,.106),
              (x-.056,.594,.467-.014*j*j,.073),(x+.045*sin(j*2),.421+.038*abs(j),.485-.017*j*j,.005)],8)
        for s,b in side:
            for j in range(4):
                m.plume(H,1,[(s*.081,.793,.19-.117*j,.086),(s*.3,.828-.042*j,.18-.14*j,.134),
                  (s*.447,.654-.043*j,.185-.142*j,.064),(s*.577,.681-.053*j,.174-.141*j,.006)])
        m.plume(H,1,[(-.16,.818,.13,.094),(.001,.977,.135,.106),(.105,1.005,.091,.061),(.196,.968,.074,.006)])

def armature():
    data=bpy.data.armatures.new('Kavok')
    obj=bpy.data.objects.new('Kavok',data)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj;obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    for name in names:
        bone=data.edit_bones.new(name)
        bone.head=(0,0,0);bone.tail=(0,0,.54)
        bone.matrix=axes@rest[name]
        if name in parents:bone.parent=data.edit_bones[parents[name]]
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.select_set(False)
    return obj

def export_piece(m):
    points=[]
    for row in m.p:
        i,x,y,z=row[:4]
        if names[i]==H:
            c,s=cos(.415),sin(.415)
            x,y,z=x*1.18,.06+1.15*(y*c+z*s),.145+1.16*(z*c-y*s)
        points.append(axes@rest[names[i]]@Vector((x,y,z)))
    mesh=bpy.data.meshes.new(m.name)
    mesh.from_pydata(points,[],m.f);mesh.update()
    obj=bpy.data.objects.new(m.name,mesh);bpy.context.collection.objects.link(obj)
    obj.select_set(True);bpy.context.view_layer.objects.active=obj
    colors=list(dict.fromkeys(m.colors))
    for col,shade in colors:mesh.materials.append(material(col,shade))
    for face,col in zip(mesh.polygons,m.colors):
        face.material_index=colors.index(col)
        face.use_smooth=True
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh);bm.free()
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.19,island_margin=.0035,area_weight=.54,scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    assert len(mesh.uv_layers.active.data)==len(mesh.loops)
    groups=[obj.vertex_groups.new(name=name) for name in names]
    for i,row in enumerate(m.p):
        w=row[8] if len(row)>4 else 0
        groups[row[0]].add([i],1-w,'REPLACE')
        if w:groups[row[4]].add([i],w,'REPLACE')
    obj.parent=arm
    mod=obj.modifiers.new('Rig Kavok','ARMATURE');mod.object=arm
    mesh.calc_loop_triangles()
    triangles=[]
    for tri in mesh.loop_triangles:
        col,shade=colors[tri.material_index]
        triangles.append([*tri.vertices,col,shade])
    # One packed bind mesh rather than 115 copies. Game and .blend use the
    # same Blender vertex order, bone coordinates and triangle material IDs.
    assert len(mesh.vertices)==len(m.p)
    print(m.name,len(m.p),len(triangles),flush=True)
    obj.select_set(False)
    return {'p':m.p,'f':triangles,'palms':m.palms}

def animate():
    scene=bpy.context.scene;scene.render.fps=30
    scene.frame_start=1;scene.frame_end=rig['frames']
    for clip,(start,n,fps) in rig['clips'].items():
        scene.timeline_markers.new(clip+' '+str(fps)+' fps',frame=start+1)
    # All game bones are exported in world space; convert through rest matrices
    # before keying the local channels in the Blender hierarchy.
    for f in range(rig['frames']):
        target={}
        for b in names:
            row=rig['bones'][b][9*f:9*f+9]
            target[b]=axes@frame(row[:3],row[3:6],row[6:])
            pose=arm.pose.bones[b];local=arm.data.bones[b].matrix_local
            inv=local.inverted()
            if b in parents:
                parent=parents[b]
                inv=inv@arm.data.bones[parent].matrix_local@target[parent].inverted()
            previous=pose.rotation_quaternion.copy()
            pose.matrix_basis=inv@target[b]
            if f and previous.dot(pose.rotation_quaternion)<0:pose.rotation_quaternion.negate()
            for path in ('location','rotation_quaternion'):pose.keyframe_insert(data_path=path,frame=f+1)
    arm.animation_data.action.name='Kavok_115'
    scene.frame_set(1)
    arm['clips']=json.dumps(rig['clips'])

def preview(folder):
    scene=bpy.context.scene
    scene.render.engine='CYCLES';scene.cycles.samples=5;scene.cycles.use_denoising=True
    scene.render.resolution_x=640;scene.render.resolution_y=816;scene.render.resolution_percentage=100
    scene.world=bpy.data.worlds.new('Ardoise');scene.world.color=(.043,.063,.093)
    scene.view_settings.view_transform='AgX'
    def aim(o,pos):
        o.location=pos;o.rotation_euler=(Vector((0,0,2.77))-o.location).to_track_quat('-Z','Y').to_euler()
    for pos,power,size in [((-4,-6,8),830,5),((4,-3,5),435,4),((1,4,7),1040,3)]:
        bpy.ops.object.light_add(type='AREA')
        obj=bpy.context.object;aim(obj,pos);obj.data.energy=power;obj.data.shape='DISK';obj.data.size=size
    bpy.ops.object.camera_add()
    cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=6.29;scene.camera=cam
    for label,pos in [('face',(-2,-10,4)),('dos',(4,10,4))]:
        aim(cam,pos);scene.render.filepath=str((folder/(label+'.png')).resolve())
        bpy.ops.render.render(write_still=True)

for key in ([arg for arg in sys.argv[sys.argv.index('--')+1:] if arg!='--install'] if __name__=='__main__' else []):
    folder=root/key;female=key=='heroF'
    source=json.loads((folder/'surface.json').read_text())
    zones=source['zones']
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mats={};pieces={};arm=armature()
    anatomy();arms();outfit();features()
    layers={k:export_piece(v) for k,v in pieces.items()}
    doc={'version':1,'body':'feminine' if female else 'masculine','shapeHash':source['hash'],'points':source['points'],
         'bones':names,'layers':layers}
    (folder/'bind.json').write_text(json.dumps(doc,separators=(',',':')))
    if '--install' in sys.argv:
        (dest/('hero-blender-'+doc['body']+'.json')).write_bytes((folder/'bind.json').read_bytes())
    animate()
    path=str((folder/('Kavok-'+key)).resolve())
    bpy.context.scene.render.fps=20
    bpy.ops.wm.save_as_mainfile(filepath=path+'.blend',compress=True)
    bpy.ops.export_scene.gltf(filepath=path+'.glb',export_format='GLB',export_animations=True,
        export_animation_mode='SCENE',export_force_sampling=True,export_frame_range=True,export_texcoords=True)
    preview(folder)
