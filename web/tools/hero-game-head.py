"""Build continuous, bald game topology from Pixal3D face depth and native UV albedo.

The two halves share the temple, brow and jaw rings. The neck socket is beneath
the skull, and no clothing, scalp hair or dialogue artwork is in this asset.
"""
import json,runpy,sys,hashlib
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates
from scipy.interpolate import PchipInterpolator
from PIL import Image
from hero_c_face import folder,base,front_buffer,unpack
read=runpy.run_path('web/tools/hero-c-assemble.py')['load']
female='--elane' in sys.argv
name='Elane' if female else 'Aurel'
src=sorted((base/'mira-3d').glob(name+'-C-head*.glb'))[-1]
prefix=name+'-'
if '--inspect' in sys.argv or not (folder/(prefix+'front-depth.npy')).exists():
    attrs,f,maps,_=read(src.name)
    front_buffer(attrs,f,unpack(maps)[0],prefix)
    if '--inspect' in sys.argv:sys.exit(0)
depth=gaussian_filter(np.load(folder/(prefix+'front-depth.npy')),2.6)
color=gaussian_filter(np.array(Image.open(folder/(prefix+'raw-ortho.png')),float),(2,2,0))
def sample(arr,x,y):
    return map_coordinates(arr,[[y],[x]],order=1,mode='nearest')[0]
def blend(x):
    t=min(1,max(0,x))
    return t*t*(3-2*t)
def bell(x,y,a,b):return np.exp(-((x/a)**2+(y/b)**2))
cx,ey,gap,mouth,chin=(529,470,105,680,825) if female else (533,466,98,671,828)
scale=.344/(chin-ey)
skin=np.array([186,126,92] if not female else [205,148,117])
def layer():return {'p':[],'rgb':[],'f':[]}
face,skull=layer(),layer()
def vertex(part,xyz,rgb):
    i=len(part['p'])
    part['p'].append([2,*[round(float(x),5) for x in xyz]])
    part['rgb'].append(np.clip(rgb,3,255).round().astype(int).tolist())
    return i
def join(part,a,b,closed=False):
    for j in range(len(a) if closed else len(a)-1):
        k=(j+1)%len(a)
        part['f'].extend([[a[j],b[j],a[k],0],[b[j],b[k],a[k],0]])
# Continuous chin, mandibular angle and temples. A monotone spline avoids
# bulges at the narrow ends and the break left by linear jaw sections.
width=PchipInterpolator([.054,.068,.086,.106,.13,.17,.23,.32,.42,.5,.57,.64,.69,.73,.759,.775],
    [0,.069,.112,.145,.17,.19,.198,.218,.234,.241,.241,.213,.178,.136,.081,0] if not female else
    [0,.048,.084,.112,.139,.158,.18,.212,.229,.231,.226,.204,.172,.13,.078,0])
profile=PchipInterpolator([.054,.068,.086,.106,.133,.16,.181,.209,.23,.253,.275,.296,.317,.34,.387,.43,.486,.54],
    [.142,.218,.263,.287,.299,.295,.285,.298,.302,.293,.29,.303,.343,.34,.313,.303,.313,.30] if not female else
    [.139,.2,.24,.263,.276,.273,.265,.28,.286,.28,.274,.303,.333,.327,.308,.30,.314,.306])
def lips(x):
    a=abs(x)/(.085 if female else .09)
    return .43+(ey-mouth)*scale+.0025*np.exp(-((a-.32)/.26)**2)+(.006 if female else -.003)*a*a
def relief(x,y,d,z0,z):
    # Keep the native depth outside the lower face. In the midline use
    # the profile as a guard against stray beard and nostril depth samples.
    ax=abs(x)
    seam=lips(x)
    tip=bell(x,y-(.319 if female else .323),.044,.039)
    bridge=bell(x,y-.368,.033,.081)
    projection=(.044 if female else .04)*tip+.025*bridge
    centre=(.044 if female else .04)*bell(0,y-(.319 if female else .323),.044,.039)+.025*bell(0,y-.368,.033,.081)
    curve=np.sqrt(max(0,1-d*d))
    target=z0+(float(profile(y))-z0-centre)*curve+projection
    target+=.012*bell(ax-.038,y-.306,.016,.015)
    target+=.014*bell(ax-.132,y-.359,.061,.041)-.008*bell(ax-.14,y-.266,.06,.051)
    target-=.009*bell(ax-gap*scale,y-.424,.064,.034)
    target+=.007*bell(ax-.016,y-.267,.009,.024)
    target+=.011*bell(x,y-seam-.011,.068,.009)+.013*bell(x,y-seam+.014,.056,.012)
    target-=.006*bell(x,y-seam,.074,.004)
    weight=(1-blend((y-.374)/.105))*blend((.99-d)/.21)
    weight*=1-.41*blend((y-.098)/.065)
    return z+weight*(target-z)
def surface(x,y):
    ax=abs(x);u=cx+x/scale;v=ey+(.43-y)/scale
    w=width(y);d=ax/max(w,.001)
    z0=np.interp(y,[.054,.068,.086,.106,.16,.24,.38,.53,.62,.71,.775],[.142,.107,.078,.057,.025,.003,-.006,-.01,-.016,-.017,-.02])
    r=np.interp(y,[.032,.06,.086,.106,.16,.24,.38,.53,.62,.71,.775],[.015,.11,.18,.232,.28,.30,.293,.306,.275,.19,0])
    fallback=z0+r*np.sqrt(max(0,1-d*d))
    # Only the actual face is transferred. Fall off before the hairstyle,
    # end of the chin and sideburns to leave a continuous bare cranium.
    fade=blend((y-.081)/.042)*blend((.606-y)/.11)*blend((.97-d)/.20)
    if y>.455:fade*=1-blend((ax-.098)/.059)*blend((y-.456)/.05)
    dep=sample(depth,u,v)
    zFace=dep*(1024*scale)+(.003 if female else .025)
    # A smooth weight avoids ridges left by strands crossing the forehead.
    if y>.433:
        fade*=1-blend((y-.433)/.055)*blend((ax-.027)/.059)
        zFace=min(zFace,fallback+.026)
    if dep<.058:fade*=blend((dep-.01)/.048)
    z=fallback+fade*(zFace-fallback)
    if y<.48:z=relief(x,y,d,z0,z)
    shade=.91+.052*np.cos(x*17)+.05*np.sin(8*y)-.14*d**2
    rgb=skin*shade
    if fade>0:
        srcColor=np.array([sample(color[:,:,k],u,v) for k in range(3)])
        if female:
            srcColor=srcColor*[.96,1.01,1.14]+[0,5,8]
            if .283<y<.405:srcColor=srcColor*.7+skin*.3
        else:srcColor=srcColor*[1.02,1.07,1.09]+[1,2,1]
        if y>.45:
            t=blend((y-.45)/.017)
            srcColor=srcColor*(1-t)+skin*shade*t
        rgb=rgb*(1-fade)+srcColor*fade
    xx=(ax-gap*scale)
    lid=bell(xx,y-.43,.061,.032)
    if .366<y<.494:
        t=blend((.079-abs(xx))/.022)*blend((.041-abs(y-.43))/.013)
        rgb=rgb*(1-t)+skin*.85*t
    rgb*=1-.16*lid-.072*bell(ax-.145,y-.319,.064,.05)
    # The recessed socket and the soft shadow of the upper lid are part
    # of the face. They remain visible with the hair removed.
    rgb*=1-.22*bell(xx,y-.457-.028*xx,.054,.007)
    rgb+=np.array([16,12,8])*bell(xx,y-.403,.047,.009)
    # Rebuild the local value structure where the source albedo contains
    # baked red blush, hard beard patches and a second painted lip line.
    seam=lips(x)
    mask=blend((.418-y)/.09)*blend((1-d)/.14)
    rgb+=mask*(.42 if female else .57)*(skin*shade-rgb)
    rgb*=1-.21*blend((.139-y)/.071)
    rgb*=1-.115*bell(ax-.133,y-.265,.062,.042)
    rgb+=np.array([18,12,9])*bell(ax-.128,y-.358,.056,.033)
    rgb*=1-.084*bell(ax-.034,y-.365,.019,.062)
    rgb+=np.array([17,14,11])*bell(x,y-.344,.019,.044)
    rgb*=1-.35*bell(ax-.029,y-.302,.012,.007)-.098*bell(x,y-.293,.041,.009)
    rgb*=1-.16*bell(x,y-.181,.056,.012)
    if not female:
        beard=blend((.179+.123*blend((ax-.059)/.13)-y)/.084)
        moustache=bell(ax-.038,y-.266+.192*ax,.055,.015)
        rgb*=1-.28*beard-.41*moustache-.22*bell(x,y-.178,.029,.019)
        rgb+=np.array([4,6,7])*beard
        rgb=rgb*[.99,1.025,1.04]
    # Sculpt and shade the two lips separately, without an expression rig.
    extent=.086 if female else .091
    fall=blend(1-abs(x/extent)**2)
    top=seam+.009+.006*bell(ax-.021,0,.014,1)
    rgb+=fall*bell(0,y-top,1,.011)*(np.array([149,68,56] if female else [115,59,46])-rgb)
    rgb+=fall*bell(0,y-seam+.012,1,.012)*(np.array([191,103,83] if female else [153,83,67])-rgb)
    rgb*=1-.64*bell(x,y-seam,extent,.0045)-.32*bell(ax-extent*.93,y-seam,.012,.007)
    rgb+=np.array([35,29,25])*bell(x,y-seam+.011,.039,.005)
    return [x,y,z],rgb
prev=None
detail=np.r_[np.arange(.191,.277,.004),np.arange(.288,.337,.005),
    np.arange(.392,.49,.006),.068,.086,.097,.106,.133,.181]
rows=sorted([round(y,5) for y in np.linspace(.054,.775,44) if min(abs(y-detail))>.005]+list(detail))
for y in rows:
    w=width(y)
    fr=[];back=[]
    for x in np.linspace(-w,w,49):
        p,rgb=surface(x,y);fr.append(vertex(face,p,rgb))
    left=face['p'][fr[0]][1:];right=face['p'][fr[-1]][1:]
    for i,a in enumerate(np.linspace(0,np.pi,23)):
        z=right[2]-np.sin(a)*np.interp(y,[.054,.068,.13,.25,.4,.56,.69,.775],[0,.064,.16,.238,.301,.292,.209,0])
        xyz=right if not i else left if i==22 else [w*np.cos(a),y,z]
        # Warmth behind the ears, occlusion under the jaw, and the same
        # albedo as the face along both temple seams.
        baseTone=skin*(.68+.2*y+.055*np.cos(3*a))
        baseTone+=np.array([14,-5,-4])*bell(np.cos(a)**2-.9,y-.355,.24,.112)
        baseTone+=np.array([4,5,8])*np.sin(a)*np.sin(5*y)
        seamColor=np.array(face['rgb'][fr[0 if i>11 else -1]])
        t=blend(min(i,22-i)/4)
        back.append(vertex(skull,xyz,baseTone*t+seamColor*(1-t)))
    if prev is not None:
        join(face,prev[0],fr);join(skull,prev[1],back)
    prev=fr,back
# Smaller features use their own curved surfaces, all rigidly bound to Head.
face['apertures']=[]
for s in [-1,1]:
    x0=s*gap*scale
    # Conform to the piecewise-linear surface, not to a billboard.
    def onface(x,y,offset):
        return [x,y,surface(x,y)[0][2]+offset]
    n=37
    begin=len(face['p'])
    last=None
    for j,t in enumerate(np.linspace(-1,1,17)):
        line=[]
        for u in np.linspace(-1,1,n):
            x=x0+s*u*(.056 if female else .052)
            hh=max(.012,1-abs(u)**1.8)
            y=.428+(.006 if female else .003)*u+(.024 if female else .021)*t*hh+.003*hh
            ix=x-x0+.002*s;iy=y-.432
            iris=np.hypot(ix,iy)/(.0205 if female else .0186)
            rgb=np.array([225,214,194])*(.93-.13*t-.17*u*u)
            if iris<1.08:
                angle=np.arctan2(iy,ix)
                fibre=1+.10*np.sin(19*angle+iris*2)+.08*np.cos(7*angle-iris*7)
                ring=np.array([25,122,96] if female else [148,84,29])
                rgb=ring*fibre*(1.02-.32*t)+np.array([37,22,2])*np.exp(-((iris-.58)/.14)**2)
                rgb*=1-.74*blend((iris-.76)/.22)
                if iris<.44:rgb=np.array([16,13,15])
            if j in [0,1]:rgb=np.array([136,78,57])*(1+.12*j)
            if j>=14 or j==13 and u>.45:rgb=np.array([39,22,19])*(1.11-.23*u)
            if np.hypot(x-x0+.007,iy-.005)<.0054:rgb=np.array([255,249,230])
            line.append(vertex(face,onface(x,y,.009+.008*hh*(1-t*t)),rgb))
        if last:join(face,last,line)
        last=line
    face['apertures'].append([begin,len(face['p'])])
    last=None
    for t in [-1,0,1]:
        line=[]
        for a in np.linspace(0,1,22):
            x=s*(.032+.136*a)
            y=.472+(.027 if female else .016)*np.sin(a*2.8)+.004*a+t*(.008 if female else .012)*(1-.85*a*a)
            line.append(vertex(face,onface(x,y,.008),np.array([76,43,28] if female else [53,29,18])*(1+.18*t)))
        if last:join(face,last,line)
        last=line
    # A cupped pinna with a rolled rim, a second fold and a shallow concha.
    # The outer surface turns forward slightly, then sinks into the temple.
    last=None
    for radius,outward,value in [(1,.207,.69),(.99,.243,.81),(.895,.261,1.04),
            (.765,.264,1.01),(.69,.25,.74),(.53,.253,.87),(.39,.248,.69),(.20,.241,.56),(0,.237,.61)]:
        ring=[]
        for a in np.linspace(0,2*np.pi,25)[:-1]:
            h=radius*np.cos(a)
            q=radius*np.sin(a)*(.92+.17*h)
            lobe=bell(q,h+.72,.48,.255)
            p=[s*(outward-.014*q+.005*h-.006*lobe),.352+.079*h,.026+.053*q-.017*h]
            shade=value+.06*h+.052*q-.13*bell(q-.2,h+.07,.27,.29)
            ring.append(vertex(skull,p,skin*shade+[10,-3,-4]))
        if last:join(skull,last,ring,True)
        last=ring
for part in [face,skull]:
    for row in part['p']:
        row[1]=round(row[1]*(1.062 if female else 1.083),5)
        row[2]=round(.41+(row[2]-.41)*.974,5)
asset={'version':1,'identity':name,'source':src.name,'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'body':skull,'eyes':face}
target=Path('web/assets/models')/('hero-head-'+('feminine' if female else 'masculine')+'.json')
target.write_text(json.dumps(asset,separators=(',',':')))
print(target,len(face['f']),len(skull['f']))
