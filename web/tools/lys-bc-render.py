"""Read ONLY ASCII manifests for the portrait. Use existing UI as mockup frame."""
import sys,runpy,json,hashlib,subprocess,cv2
import numpy as np
from PIL import Image,ImageFont,ImageDraw
cfg=runpy.run_path('web/tools/lys-bc.py')
revised='revised' in sys.argv
if revised:
    cfg['root']=cfg['base']/'lys-dialogue-2d'
    cfg['source']=cfg['root']/'Lys-anime.png'
base,root,out,run=[cfg[k] for k in ['base','root','out','run']]
def hashbytes(b):return hashlib.sha256(b).hexdigest()
def label(im,xy,txt,sz,color='#f7e5c5',font='seguisb'):
    ImageDraw.Draw(im).text(xy,txt,font=ImageFont.truetype('C:/Windows/Fonts/'+font+'.ttf',sz),fill=color)
def glyph(i):
    im=Image.new('L',(18,30))
    d=ImageDraw.Draw(im)
    font=ImageFont.truetype('C:/Windows/Fonts/consolab.ttf',32)
    d.text((9,13),chr(i),font=font,fill=255,anchor='mm',stroke_width=1)
    return np.array(im.resize((6,10),Image.Resampling.LANCZOS))
table=np.stack([glyph(i) for i in range(128)])
y,x=np.mgrid[0:96,0:150].astype('f')
texture=np.exp(-((x-75)/56)**2-((y-42)/52)**2)
back=np.array([2,6,10],'f')+texture[...,None]*np.array([15,32,37],'f')
def ascii_frame(f):
    codes=np.frombuffer(''.join(f['lines']).encode('ascii'),dtype='u1').reshape(96,150)
    glyphs=table[codes].transpose(0,2,1,3).reshape(960,900).astype('f')/255
    color=np.frombuffer(bytes.fromhex(''.join(''.join(row) for row in f['colors']).replace('#','')),dtype='u1').reshape(96,150,3).astype('f')
    alpha=np.array(f['coverage'],'f')/255.
    alpha*=np.minimum(1,color.max(2)/18)
    paper=back*(1-alpha[...,None])+color*alpha[...,None]*.68
    ink=np.clip(color*1.28+2,0,255)
    rgb=paper+(ink-paper)*alpha[...,None]
    big=lambda a:cv2.resize(a,(900,960),interpolation=cv2.INTER_NEAREST)
    pix=big(paper)+big(rgb-paper)*glyphs[...,None]
    return np.clip(pix,0,255).astype('u1')
def scale(arr,w):
    return Image.fromarray(cv2.resize(arr,(w,w*16//15),interpolation=cv2.INTER_AREA))
frames=[]
for i in range(3):
    manifest=json.loads((out/f'glyph{i}'/'manifest.json').read_text())
    frames+=manifest['frames']
assert len(frames)==180
still=ascii_frame(frames[0])
if 'preview' in sys.argv:
    for i in [0,48,85]:
        scale(ascii_frame(frames[i]),450).save(out/f'check-{i}.png')
    sys.exit()
def layout():
    im=Image.new('RGB',(1296,814),'#0c131a')
    label(im,(36,20),'KAVOK WORLD    /    CLAIRVAL                                      LYS    /    L’HERBORISTERIE',17,'#ccab76')
    for x,key,title in [(36,'B','Illustration fixe'),(660,'C','Illustration animée')]:
        label(im,(x,54),key,27,'#fac367')
        label(im,(x+38,54),title,27)
        ImageDraw.Draw(im).rectangle((x-1,105,x+600,746),outline='#6b573b')
    label(im,(36,765),'Même illustration FLUX.3 Klein   /   Même grille de 150 × 96 caractères ASCII   /   Essai hors jeu',19,'#afbdc3','segoeui')
    return im
canvas=layout()
canvas.paste(scale(still,600),(36,106))
film=root/'Lys-B-C.mp4'
encoder=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size','1296x814','-framerate','24','-i','pipe:0','-an','-c:v','libx264','-threads','5','-preset','fast','-crf','12','-pix_fmt','yuv420p','-movflags','+faststart',str(film)],stdin=subprocess.PIPE)
left=set();right=set()
for i,f in enumerate(frames):
    c=ascii_frame(f)
    canvas.paste(scale(c,600),(660,106))
    left.add(hashbytes(canvas.crop((36,106,636,746)).tobytes()))
    right.add(hashbytes(canvas.crop((660,106,1260,746)).tobytes()))
    if i==0:same=left==right
    encoder.stdin.write(canvas.tobytes())
    if i==85:canvas.save(root/'Lys-B-C.png')
encoder.stdin.close()
assert encoder.wait()==0
dialogue=Image.open(base/'anatomie/portrait-H/jeu/lys.png').convert('RGB')
assert dialogue.size==(900,410)
review=Image.new('RGB',(972,1085),'#0c131a')
label(review,(36,19),'KAVOK WORLD    /    CLAIRVAL     •     ESSAI DE DIALOGUE',17,'#ccab76')
for at,n,heading in [(61,0,'B    Portrait fixe'),(558,85,'C    Portrait animé, pendant la réplique')]:
    label(review,(36,at),heading,24)
    im=dialogue.copy()
    im.paste(scale(ascii_frame(frames[n]),300),(23,69))
    review.paste(im,(36,at+48))
label(review,(36,1036),'Maquette sur une capture du jeu. Seul le portrait est remplacé.',18,'#afbdc3','segoeui')
review.save(root/'Lys-dialogue-B-C.png')
sheet=Image.new('RGB',(1512,662),'#0c131a')
label(sheet,(28,19),'LYS    /    ÉTUDE DU MOUVEMENT',18,'#ccab76')
for j,(n,caption) in enumerate([(0,'B   Repos'),(85,'C   Parole'),(47,'C   Mi-clignement'),(48,'C   Yeux fermés')]):
    x=28+j*366
    label(sheet,(x,65),caption,21)
    im=ascii_frame(frames[n])
    sheet.paste(scale(im,360),(x,109))
    sheet.paste(Image.fromarray(im[427:559,270:630]),(x,504))
sheet.save(root/'Lys-regard-B-C.png')
proof=dict(run=run,count=len(frames),staticHashes=len(left),movingHashes=len(right),sameOpening=same,
    blinks=int(sum(max(cfg['pulse'](i/24,1.89,2,2.16),cfg['pulse'](i/24,5.60,5.708,5.88))>.98 for i in range(180))),
    speech=cfg['track']['end'],source=hashbytes(cfg['source'].read_bytes()),settings=manifest['settings'],glyph=manifest['glyphCommit'])
(root/'proof.json').write_text(json.dumps(proof,indent=2))
print(proof)
