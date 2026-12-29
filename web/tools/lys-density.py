"""Three RGB glyph samplers, one local set of poses. No live game changes."""
from pathlib import Path
import cv2,numpy as np,hashlib,sys,json,subprocess
from PIL import Image,ImageFont,ImageDraw
base=Path('output/playwright/clairval-continu')
root=base/'lys-density'
root.mkdir(exist_ok=True)
src=base/'lys-bc'/'revised'
portrait=base/'lys-dialogue-2d'/'Lys-anime.png'
proof=json.loads((base/'lys-dialogue-2d'/'proof.json').read_text())
assert hashlib.sha256(portrait.read_bytes()).hexdigest()==proof['source']
adapter="""import {getCharset} from './web/tools/skills/ascii-local/scripts/glyph/charsets.ts';
import {pixelBrightness} from './web/tools/skills/ascii-local/scripts/glyph/brightness.ts';
console.log(JSON.stringify([getCharset('detailed',''),Array.from({length:256},(_,i)=>pixelBrightness(i,i,i))]))"""
ramp,brightness=json.loads(subprocess.check_output(['node','--input-type=module','-e',adapter]))
lum=np.asarray(brightness,'f')
rgb=np.round(255*(np.arange(256)/255.)**.86).astype('u1')
codes=np.frombuffer(ramp.encode('ascii'),dtype='u1')
cv2.setNumThreads(3)

def letter(code,style):
    img=Image.new('L',(18,30))
    font=ImageFont.truetype('C:/Windows/Fonts/consolab.ttf',32)
    ImageDraw.Draw(img).text((9,13),chr(code),font=font,fill=255,anchor='mm',stroke_width=1)
    if not style:return np.array(img.resize((6,10),Image.Resampling.LANCZOS))
    box=img.getbbox()
    if not box:return np.zeros((10,6),'u1')
    if chr(code).isalnum() or chr(code) in '#&%$@':
        img=img.crop(box).resize((17,27),Image.Resampling.LANCZOS)
        plane=Image.new('L',(18,30));plane.paste(img,(0,1));img=plane
    return np.array(img.resize((6,10),Image.Resampling.LANCZOS))

original=np.stack([letter(c,False) for c in range(128)])
styled=np.stack([letter(c,True) for c in range(128)])
def values(source,k):
    w,h=150*k,96*k
    if k==1:cells=np.array(source.resize((w,h),Image.Resampling.BOX))
    else:cells=cv2.resize(np.asarray(source),(w,h),interpolation=cv2.INTER_AREA)
    r,g,b=cv2.split(cells)
    l=(lum[r]*.2126+lum[g]*.7152+lum[b]*.0722)**.48
    chars=codes[(l*(len(ramp)-1)).astype('i4')]
    return chars,rgb[cells]

# Preintegrate each printable symbol's ink coverage over each output pixel.
# The lookup never reads the original image after cell quantisation.
def atlas(step,soft=False):
    stack=styled if soft else original
    weights=stack.astype('f')/255
    if soft:
        mean=weights.mean((1,2))[:,None,None]
        weights=.49+.59*(weights-mean)
    if step==1:return weights
    if step==2:return weights.reshape(128,5,2,3,2).mean((2,4))
    return weights
table=[atlas(1),atlas(2),atlas(1,True),atlas(2,True),atlas(3,True)]
Y,X=np.mgrid[0:96,0:150].astype('f')
X=(X+.5)*960/150;Y=(Y+.5)*1088/96
def ellipse(x,y,rx,ry):
    return ((X-x)/rx)**2+((Y-y)/ry)**2
def levels():
    face=ellipse(486,455,178,234)
    mask=(face<1.23)|(ellipse(485,758,138,207)<1)
    mask|=(ellipse(485,880,236,84)<1)
    mask|=(ellipse(504,264,123,114)<1)
    focus=(ellipse(388,431,84,55)<1)|(ellipse(584,431,84,55)<1)
    focus|=(ellipse(488,586,91,46)<1)|(ellipse(486,520,47,52)<1)
    focus|=(abs(face-1)<.125)&(Y>423)&(Y<684)
    return np.where(focus,3,np.where(mask,2,1))
zones=levels()
contrast=cv2.GaussianBlur(np.where(zones==1,1.16,.74).astype('f'),(0,0),2.1)
def draw(chars,col,style):
    k=chars.shape[1]//150
    idx=([None,2,3,4] if style else [None,0,1])[k]
    paper=col.astype('f')*.68
    ink=np.minimum(255.,col.astype('f')*1.28+2)
    if style:
        # Conserve cell luminance over broad skin tones. Stronger ink
        # elsewhere keeps the braids, leaves and fabric legible as type.
        mean=.5*(ink+paper)
        delta=(ink-paper)*cv2.resize(contrast,(chars.shape[1],chars.shape[0]),interpolation=cv2.INTER_LINEAR)[...,None]
        paper=mean-.49*delta
        ink=paper+delta
    if k==3:
        # Ten scanlines of output for each group of three adjacent rows.
        # Supersample the three glyphs together, so no baseline drifts.
        roi=np.where(zones==3)
        r,c=roi
        block=chars.reshape(96,3,150,3).transpose(0,2,1,3)[r,c]
        def tiles(values):
            return values.reshape(96,3,150,3,3).transpose(0,2,1,3,4)[r,c]
        sub=table[4][block].reshape(-1,3,3,5,2,2,3).mean((4,6))
        # 5x2 samples per glyph, then reduce 15 vertical samples to 10.
        pix=tiles(paper)[:,:,:,None,None,:]+tiles(ink-paper)[:,:,:,None,None,:]*sub[...,None]
        pix=pix.transpose(0,1,3,2,4,5).reshape(-1,5,3,6,3)
        result=np.empty((len(r),5,2,6,3),'f')
        result[:,:,0]=(pix[:,:,0]*2+pix[:,:,1])/3
        result[:,:,1]=(pix[:,:,2]*2+pix[:,:,1])/3
        return result.reshape(-1,10,6,3).clip(0,255).astype('u1')
    pixel=table[idx][chars]
    mask=pixel.transpose(0,2,1,3).reshape(chars.shape[0]*pixel.shape[2],-1)
    big=lambda a:cv2.resize(a,(900,960),interpolation=cv2.INTER_NEAREST)
    return (big(paper)+big(ink-paper)*mask[...,None]).clip(0,255).astype('u1')
def renders(frame):
    image=Image.open(src/f'frames{frame//60}'/f'{frame:03d}.png').convert('RGB')
    low,med,hi=[values(image,k) for k in [1,2,3]]
    A=draw(*low,False)
    B=draw(*med,False)
    C=draw(*low,True)
    blocks=lambda arr:arr.reshape(96,10,150,6,3).transpose(0,2,1,3,4)
    blocks(C)[zones==2]=blocks(draw(*med,True))[zones==2]
    blocks(C)[zones==3]=draw(*hi,True)
    return A,B,C
def label(im,x,y,text,size=23,tone='#f8e6c7'):
    ImageDraw.Draw(im).text((x,y),text,font=ImageFont.truetype('C:/Windows/Fonts/seguisb.ttf',size),fill=tone)
def board(w,h,title):
    im=Image.new('RGB',(w,h),'#0b1319')
    label(im,30,18,'KAVOK WORLD     /     LYS     /     ÉTUDE ASCII',17,'#dbb47c')
    label(im,29,48,title,30)
    return im
def resized(a,w):
    return Image.fromarray(cv2.resize(a,(w,w*16//15),interpolation=cv2.INTER_AREA))
names=['A    Actuel','B    Haute définition','C    Adaptatif']
details=['150 × 96','300 × 192','150 × 96 à 450 × 288']
def sheet(a):
    im=board(1560,1002,'Même portrait, trois niveaux de détail')
    for j,pic in enumerate(a):
        x=30+510*j
        label(im,x,108,names[j])
        label(im,x,142,details[j],18,'#a8bdc9')
        im.paste(resized(pic,480),(x,184))
        label(im,x,716,'Détail du regard',17,'#a8bdc9')
        im.paste(Image.fromarray(pic[300:510,210:690]),(x,753))
    im.save(root/'Comparatif-Lys.png')
    im.thumbnail((1080,850));im.save(root/'comparatif-preview.png')
def dialog(a):
    panel=Image.open(base/'anatomie/portrait-H/jeu/lys.png').convert('RGB')
    assert panel.size==(900,410)
    im=board(960,1518,'Dans le cadre de l’herboristerie')
    for j,pic in enumerate(a):
        top=104+463*j
        label(im,30,top,names[j],21)
        label(im,704,top,details[j],17,'#a8bdc9')
        edited=panel.copy()
        edited.paste(resized(pic,300),(23,69))
        im.paste(edited,(30,top+36))
    im.save(root/'Dialogue-Lys.png')
def rows(p):
    # Horizontal banding in three relatively uniform forehead/cheek crops.
    spans=[(434,271,481,303),(337,433,392,459),(533,434,585,459)]
    return round(float(np.mean([abs(np.diff(p[y:b,x:r].astype(float).mean((1,2)))).mean() for x,y,r,b in spans])),3)
if __name__=='__main__':
    abc=renders(0)
    sheet(abc);dialog(abc)
    for key,im in zip('ABC',abc):Image.fromarray(im).save(root/f'Lys-{key}.png')
    metric=dict(zip('ABC',map(rows,abc)))
    print('row differences',metric, 'cells',np.sum(zones**2),flush=True)
    if 'preview' in sys.argv:sys.exit()
    ref=Image.open(base/'lys-dialogue-2d'/'Lys-dialogue-B-C.png').convert('RGB').crop((59,178,359,498))
    identical=np.array_equal(np.array(ref),np.array(resized(abc[0],300)))
    print('A matches previous dialogue:',identical,flush=True)
    frame=board(1560,688,'Lys en conversation')
    for j in range(3):label(frame,30+510*j,103,names[j],23)
    proc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size','1560x688','-framerate','24','-i','pipe:0','-an','-c:v','libx264','-threads','5','-preset','fast','-crf','12','-pix_fmt','yuv420p','-movflags','+faststart',str(root/'Lys-grilles-ASCII.mp4')],stdin=subprocess.PIPE)
    hashes=set()
    for i in range(180):
        pics=renders(i) if i else abc
        for j,p in enumerate(pics):frame.paste(resized(p,480),(30+510*j,148))
        hashes.add(hashlib.sha256(pics[2].tobytes()).hexdigest())
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    assert proc.wait()==0
    result=dict(rows=metric,identicalA=identical,source=proof['source'],glyph=proof['glyph'],grids=[[150,96],[300,192],[450,288]],
        frameCount=180,animatedFrames=len(hashes),adaptiveCells=int((zones**2).sum()),glyphsPrintable=bool((codes>=32).all() and (codes<127).all()),
        eyeLevel=int(zones[38,60]),lipLevel=int(zones[52,76]),tunicLevel=int(zones[91,88]))
    (root/'review.json').write_text(json.dumps(result,indent=2))
    print(result)
