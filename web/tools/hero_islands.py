"""Per-piece texture transfer and disjoint atlas packing for the two hero cages."""
import numpy as np
import cv2,json
from PIL import Image

def fade(x):
    t=np.clip(x,0,1)
    return t*t*(3-2*t)
def blend(a,b,t):
    return a+(b-a)*np.asarray(t)[...,None]
def remap(arr,x,y):
    return cv2.remap(arr,x.astype('f'),y.astype('f'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)

class Atlas:
    size=2048
    pad=6
    def __init__(self,src,female):
        self.src=src.astype('f')
        self.female=female
        self.tiles=[]
        self.image=np.full((self.size,self.size,3),[41,32,32],dtype='uint8')
        self.mask=np.zeros((self.size,self.size),dtype='uint8')
        self.cx,self.bx=(184.5,705) if female else (165.5,710)
    def sample(self,x,y):
        return remap(self.src,2*x,2*y)
    def dimensions(self,key,i):
        if key=='body':
            return [(246,342),(185,285),(219,222)][i] if i<3 else (133,491)
        if key=='arms':
            j=i%14
            return (126,322) if j<2 else (82,105) if j<4 else (29,48)
        if key=='hair':return (210,145) if i<2 else (123,292) if self.female and i<4 else (57,111)
        if key=='coat':return [(396,191),(302,166),(218,108),(173,93),(81,117),(74,97),(315,216),(315,216)][i]
        if key=='eyes':return (359,356)
        return (472,762)
    def paint(self,key,i,grid,orig,w,h):
        # Resample parametrically, NEVER interpolate between source cameras.
        yy,xx=np.mgrid[0:h,0:w].astype('f')
        u=xx/(w-1);v=yy/(h-1)
        px=u*(grid.shape[1]-1);py=v*(grid.shape[0]-1)
        x,y=remap(orig[grid].astype('f'),px,py).transpose(2,0,1)
        raw=self.sample(x,y)
        s=np.sin(np.pi*(u-.5));co=np.cos(np.pi*(u-.5))
        edge=fade((abs(s)-.64)/.36)
        F=self.female;cx=self.cx;bx=self.bx
        if key=='eyes' or (key=='body' and i==2):
            front=key=='eyes'
            # Anchor the ear at the temple instead of wrapping a second eye.
            centre=438 if F else 433
            sx=centre+(-1 if front else 1)*co*30
            sy=y+(0 if front else -1)
            profile=self.sample(sx,sy)
            raw=blend(raw,profile,fade((abs(s)-(.79 if front else .58))/(.21 if front else .42)))
        if key=='hair':
            if i<2:
                profile=self.sample((438 if F else 433)+(-1 if i==0 else 1)*co*30,y)
                raw=blend(raw,profile,edge)
            elif F and i<4:
                # The last quarter of the ponytail formerly repeated the
                # gold border of the cape. Use the interior strand strip.
                sy=24+v*132
                radius=np.interp(sy,[24,43,76,113,135,156],[5,13,13,12,8,3])
                sx=705+(s if i==2 else -s)*radius+np.interp(sy,[24,63,94,124,156],[0,1,-2,-5,-2])
                raw=self.sample(sx,sy)
                strand=.94+.085*np.sin(45*u+3*v+np.sin(v*9))+.055*np.sin(94*u+4*v)
                raw*=strand[...,None]
            else:
                # Locks cannot pick up the iris or the cheek through a seam.
                raw=self.sample(cx+(18 if F else 22)*np.sign(x-cx)+s*2.5,
                                (32 if F else 22)+v*(22 if F else 23))
        if key=='body' and i<2:
            # Interior layer is plain linen. Avoid doubling the shoulder
            # strap on the back and drawing the cape into the underarm.
            base=self.sample(cx-18+8*s,183+24*v)
            if i==1:raw=base
            raw=blend(raw,base,fade((abs(s)-.79)/.2)*fade((y-130)/25))
            neck=self.sample(cx+4*s,(101 if F else 96)+v*22)
            raw=blend(neck,raw,fade((y-102)/9))
        if key=='body' and i>=3:
            side=-1 if i<5 else 1
            rear=(i-3)%2==1
            # The source thigh is behind cloth: borrow matching folds of
            # trousers over an interval, rather than clamping to one row.
            knee=388 if F else 390
            upper=352 if F else 380
            actual=np.interp(v,np.linspace(0,1,len(grid)),self.leg_heights)
            sy=np.where(actual<knee,upper+(actual-(245 if F else 251))/(knee-(245 if F else 251))*(knee+9-upper),
                 np.interp(actual,[knee,428,520,561],[knee+9,428,520,561]))
            c=np.interp(sy,[upper,428,509,557],[26,28,28,30] if F else [38,42,46,54])
            r=np.interp(sy,[upper,429,511,555],[12,15,12,17])
            raw=self.sample(cx+side*c+s*r,sy)
            if rear:
                rearx=bx-side*(28 if F else 43)-s*11
                raw=blend(raw,self.sample(rearx,sy),fade((sy-487)/24))
            # Profile-only material for the toe box, with matched cuff.
            z=np.interp(sy,[510,520,532,545,559],[15,17,25,37,38])
            sx=(437 if F else 439)+(1 if rear else -1)*co*z-np.interp(sy,[520,539,555],[0,13,15])
            boot=self.sample(sx,sy)
            raw=blend(raw,boot,fade((sy-510)/16))
            leather=self.sample((441 if F else 447)+s*3,sy)
            raw=blend(raw,leather,fade((sy-433)/13)*(1-fade((sy-507)/13))*edge*.66)
            raw*=1-.36*fade((actual-551)/7)[...,None]
        if key=='arms':
            side=-1 if i<14 else 1
            j=i%14
            if j<2:
                # A dedicated sleeve, not a mirrored fragment of cape.
                sy=np.interp(y,[120,170,213,229,274],[179,183,210,225,270])
                centre=np.interp(sy,[179,194,211,228,249,270],
                    [63,70,77,88,94,105] if F else [73,81,88,95,105,113])
                radius=np.interp(sy,[179,203,216,240,270],[7,11,11,11,8])
                sleeve=self.sample(cx+side*centre+s*radius,sy)
                linen=self.sample(450+9*s,190+v*24)
                linen2=self.sample(cx-13+9*s,182+v*24)
                linen=blend(linen,linen2,fade((105-linen.mean(2))/38))
                clean=fade((119-sleeve.mean(2))/43)*(1-fade((sy-213)/10))
                raw=blend(sleeve,linen,clean)
                lining=self.sample((452 if not F else 443)+11*s,130+24*v)
                raw=blend(lining,raw,fade((y-159)/11))
                if j==1:raw*=.91
                raw*=1-.12*edge[...,None]
            else:
                # Keep knuckles out of the empty black gaps between fingers.
                px=cx+side*((115 if F else 117)+v*8)+s*(5.1 if j<4 else 2.2)
                raw=self.sample(px,270+v*22)
                raw=blend(raw,self.sample(447+s*4,247+18*v),fade((raw.mean(2)-94)/39))
                raw*=((.79 if j>=4 else .92)+.21*co)[...,None]
        if key=='coat':
            if i in (0,1):
                # Profile embroidery wraps around the shoulder seam, not
                # across the sternum. The skin at the neckline stays clean.
                flank=self.sample((447 if F else 454)+(1 if i else -1)*co*31,
                                  np.clip(y,107,171))
                raw=blend(raw,flank,edge*fade((y-99)/26))
                navy=self.sample((455 if not F else 445)+s*8,127+v*24)
                raw=blend(raw,navy,fade((raw[:,:,0]-raw[:,:,2]-3)/18)*fade((abs(s)-.66)/.24))
                if F and i==1:
                    raw=blend(raw,self.sample(748+6*s,np.maximum(y,118)),fade((30-abs(x-bx))/14))
            if i==3:raw=self.sample(cx-22+12*s,(231 if F else 232)+v*11)
            if i>=6:
                # Protect tunic edges from the dark opening between the
                # legs, and hide the printed duplicate of the hip pouch.
                side=-1 if i==6 else 1
                a=np.sin(u*np.pi)
                inner=np.interp(y,[245,267,340,375],[4,7,13,18] if F else [5,11,20,23])
                outer=np.interp(y,[245,267,340,375],[37,46,59,60] if F else [41,49,62,69])
                sx=cx+side*(inner+(outer-inner)*a)
                sy=np.minimum(y,(345 if F else 374)-6*(1-a))
                raw=self.sample(sx,sy)
                if side==(-1 if F else 1):
                    raw=blend(raw,self.sample(cx-side*(inner+(outer-inner)*a),sy),
                              fade((a-.52)/.28)*(1-fade((y-(287 if F else 301))/11)))
                raw*=1-.115*fade((u-.46)/.1)[...,None]
        if key=='cape':
            if F:
                # Remove the second painted ponytail under the physical one.
                mirror=self.sample(bx+39+np.abs(x-bx)*.29,np.maximum(y,126))
                raw=blend(raw,mirror,fade((36-abs(x-bx))/13)*(1-fade((y-168)/16)))
            raw=blend(raw,self.sample(bx+np.sign(x-bx)*(53+v*10),y),
                      fade((abs(x-bx)-60)/15)*fade((y-154)/26)*(1-fade((y-309)/25))*.88)
        raw=np.clip(raw,0,255).astype('f')
        # Mild local contrast only; leave the painted edges of the face intact.
        detail=raw-cv2.GaussianBlur(raw,(0,0),1.12)
        return np.clip(raw+.31*detail,0,255).astype('uint8')
    def bake(self,layers,folder):
        # Preserve row parameterization across variable spacing at the knees.
        body=layers['body']
        legs=body.charts[3]
        y=np.array(body.uv)[np.asarray(legs)[:,0],1]
        top=np.where(y>y.min())[0][0]
        y[:top]=np.linspace(245 if self.female else 251,y[top],top,endpoint=False)
        self.leg_heights=y
        for key,part in layers.items():
            part.coords=np.zeros((len(part.rows),2),float)
            used=set()
            for i,chart in enumerate(part.charts):
                grid=np.array(chart)
                assert not used.intersection(grid.ravel())
                used.update(grid.ravel())
                w,h=self.dimensions(key,i)
                w,h=round(w*1.26),round(h*1.26)
                tile=self.paint(key,i,grid,np.asarray(part.uv),w,h)
                self.tiles.append((part,grid,tile))
            assert len(used)==len(part.rows)
        self.stitch(layers)
        self.pack()
        self.close(layers)
        Image.fromarray(self.image).save(folder/'paint.png')
        print('atlas:',len(self.tiles),'charts,',round(100*self.mask.mean(),1),'% packed')
    def stitch(self,layers):
        # Seal colour transitions along the actual shared boundaries.
        def pair(a,b):
            for sign in (-1,1):
                aa=a[:,::sign];bb=b[:,::-sign]
                other=cv2.resize(bb[:,:1],(1,len(aa)),interpolation=cv2.INTER_LINEAR)
                seam=(aa[:,0].astype(float)+other[:,0])*.5
                second=cv2.resize(seam[:,None],(1,len(bb)),interpolation=cv2.INTER_LINEAR)[:,0]
                for d in range(7):
                    aa[:,d]=blend(seam,aa[:,d],fade(d/7))
                    bb[:,d]=blend(second,bb[:,d],fade(d/7))
        def get(key):return [t for p,g,t in self.tiles if p.key==key]
        for key,starts in [('body',[0,3,5]),('arms',range(0,28,2)),('coat',[0,2,4]),('hair',range(0,len(get('hair')),2))]:
            tiles=get(key)
            for i in starts:pair(tiles[i],tiles[i+1])
        face=get('eyes')[0];back=get('body')[2]
        for sign in (-1,1):
            a=face[:,::sign];b=back[:,::-sign]
            seam=cv2.resize(a[:,:1],(1,len(b)),interpolation=cv2.INTER_AREA)[:,0]
            for i in range(8):b[:,i]=blend(seam,b[:,i],fade(i/8))
    def pack(self):
        # Deterministic skyline packer. A six-pixel dilated border around
        # each chart keeps the mip chain away from unrelated material.
        skyline=np.zeros(self.size,int)
        for part,grid,tile in sorted(self.tiles,key=lambda item:-item[2].shape[0]):
            h,w=tile.shape[:2];p=self.pad
            width=w+2*p;height=h+2*p
            options=np.lib.stride_tricks.sliding_window_view(skyline,width).max(1)
            x=int(options.argmin());y=int(options[x])
            if y+height>self.size-156:raise ValueError(('atlas full',part.key,w,h,x,y))
            skyline[x:x+width]=y+height
            self.image[y:y+height,x:x+width]=cv2.copyMakeBorder(tile,p,p,p,p,cv2.BORDER_REPLICATE)
            self.mask[y+p:y+p+h,x+p:x+p+w]=1
            v,u=np.mgrid[:len(grid),:grid.shape[1]]
            uv=np.stack((x+p+.5+u*(w-1)/(grid.shape[1]-1),y+p+.5+v*(h-1)/(len(grid)-1)),2)
            part.coords[grid]=uv/self.size
    def close(self,layers):
        # Independent circular UVs for end caps; duplicate bind points use the
        # same two bone influences. The Blender exporter welds the 3D seam.
        counter=0
        def cap(part,front,back,end,up):
            nonlocal counter
            ring=front[end][:-1]+back[end][:-1]
            if up:ring=ring[::-1]
            x=32+counter%32*64;y=self.size-115+counter//32*68
            counter+=1
            assert y+29<self.size
            uvs=part.coords[ring]
            colors=self.image[tuple((uvs[:,::-1]*self.size).astype(int).T)].astype(float)
            start=len(part.rows)
            local=[]
            for i,idx in enumerate(ring):
                angle=2*np.pi*i/len(ring)
                local.append([(x+21*np.cos(angle))/self.size,(y+21*np.sin(angle))/self.size])
                part.rows.append(part.rows[idx])
            part.coords=np.vstack([part.coords,local])
            # Convex fan in UV and along ring; no extra bones or centre
            # vertices for the interpolator to split at a moving wrist.
            tag={'hair':1,'arms':2,'body':2,'coat':2}[part.key]
            for i in range(1,len(ring)-1):
                part.faces.append([start,start+i,start+i+1,tag])
            tint=np.mean(colors,axis=0)*(.49 if part.key=='body' and end==-1 else .87)
            self.image[y-28:y+29,x-28:x+29]=np.clip(tint,0,255)
        for name,starts in [('body',[3,5]),('arms',range(0,28,2)),('hair',range(0,len(layers['hair'].charts),2)),('coat',[4])]:
            part=layers[name]
            for i in starts:
                for end in [0,-1]:
                    if name=='hair' and i==0 and end==-1:continue
                    cap(part,part.charts[i],part.charts[i+1],end,end==0)
        print('Closed ends',counter)
    def export(self,part):
        p=part.coords
        assert np.all(p>0) and np.all(p<1)
        x,y=(p*self.size-.5).T
        rgb=remap(self.image,x[:,None],y[:,None])[:,0]
        return dict(p=part.rows,f=part.faces,uv=p.round(8).tolist(),rgb=rgb.tolist(),palms=part.palms)
