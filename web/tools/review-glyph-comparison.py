"""Build a visual review and contact sheet from the actual Glyph comparison."""
import html
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

output, source = map(Path, sys.argv[1:3])
data = json.loads((output / 'glyph-frames.json').read_text(encoding='utf8'))
assert len(data['frames']) == 36
for direction in ('down', 'right', 'up', 'left'):
    sheet = json.loads((source / 'website' / f'{direction}-180.json').read_text(encoding='utf8'))
    assert (sheet['width'], sheet['height']) == (180, 120)
    for frame in (f for f in data['frames'] if f['direction'] == direction):
        idx = frame['index']
        x, y = (idx % 3) * 60, (idx // 3) * 40
        frame['website'] = {'lines': [line[x:x+60] for line in sheet['lines'][y:y+40]],
                            'colors': [row[x:x+60] for row in sheet['colors'][y:y+40]]}
        assert all(len(line) == 60 and all(32 <= ord(c) <= 126 for c in line)
                   for lines in [frame['website']['lines'], *frame['variants'].values()] for line in lines)
assert all(len(f['colors']) == 40 and all(len(row) == 60 for row in f['colors']) for f in data['frames'])

# The PNG is a static review artifact; the HTML below includes all four directions and animation.
font = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 13)
small = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 15)
card_w, card_h, cell_w, cell_h = 444, 550, 7, 12
canvas = Image.new('RGB', (card_w * 5, card_h * 2), '#101715')
draw = ImageDraw.Draw(canvas)
labels = [('website', 'Image to ASCII'), ('none', 'Glyph sans trame'),
          ('bayer', 'Glyph Bayer 0.25'), ('floyd-steinberg', 'Glyph Floyd 0.25'),
          ('dense-bright', 'Glyph dense +0.20')]
for row, direction in enumerate(('down', 'right')):
    frame = next(f for f in data['frames'] if f['direction'] == direction and f['index'] == 3)
    for col, (method, label) in enumerate(labels):
        ox, oy = col * card_w, row * card_h
        draw.text((ox+8, oy+6), f'{direction} / marche 3 / {label}', font=small, fill='#eee0ba')
        draw.rectangle((ox+5, oy+30, ox+card_w-6, oy+card_h-6), fill='#000000')
        lines = frame['website']['lines'] if method == 'website' else frame['variants'][method]
        colors = frame['website']['colors'] if method == 'website' else frame['colors']
        for y, line in enumerate(lines):
            for x, ch in enumerate(line):
                if ch != ' ':
                    draw.text((ox+10+x*cell_w, oy+38+y*cell_h), ch, font=font, fill=colors[y][x])
canvas.save(output / 'comparison.png')

embedded = json.dumps(data, ensure_ascii=True).replace('</', '<\\/')
page = '''<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vaeloria - comparaison Glyph</title><link rel="icon" href="data:,"><style>
body{background:#101715;color:#eee4cf;font:16px system-ui;margin:2rem}h1{color:#edc787}p{max-width:75rem;line-height:1.5}
button{background:#273a35;color:#fff;border:1px solid #789489;padding:.6rem;margin:.2rem;cursor:pointer}
button[aria-pressed=true]{background:#967040}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(440px,1fr));gap:1rem}
article{background:#17211e;padding:1rem;overflow:auto}canvas{display:block;background:#000;max-width:100%}
img{height:480px;width:360px;object-fit:contain;background:#000;image-rendering:auto}figcaption{margin-bottom:.4rem}figure{margin:0}
</style><h1>Comparaison des conversions ASCII</h1><p>Memes poses 60 x 40 : export reel Image to ASCII et quatre variantes du code Glyph. Les sources Blender sont des references de production ; aucun candidat ne remplace le voyageur du jeu.</p>
<div id="controls"><button data-direction="down">Face</button><button data-direction="right">Droite</button><button data-direction="up">Dos</button><button data-direction="left">Gauche</button><button id="motion">Marche : active</button></div>
<p id="status" aria-live="polite"></p><div class="grid"><article><figure><figcaption>Source Blender</figcaption><img id="source" alt="Pose source du voyageur"></figure></article>
<article><figure><figcaption>Image to ASCII : export reel Dense</figcaption><canvas width="432" height="480" id="website" aria-label="Image to ASCII"></canvas></figure></article>
<article><figure><figcaption>Glyph : sans trame</figcaption><canvas width="432" height="480" id="none" aria-label="Glyph sans trame"></canvas></figure></article>
<article><figure><figcaption>Glyph : Bayer 8x8, force 0,25</figcaption><canvas width="432" height="480" id="bayer" aria-label="Glyph Bayer"></canvas></figure></article>
<article><figure><figcaption>Glyph : Floyd-Steinberg, force 0,25</figcaption><canvas width="432" height="480" id="floyd-steinberg" aria-label="Glyph Floyd-Steinberg"></canvas></figure></article>
<article><figure><figcaption>Glyph : caracteres denses, luminosite +0,20</figcaption><canvas width="432" height="480" id="dense-bright" aria-label="Glyph dense eclairci"></canvas></figure></article></div>
<p>Glyph utilise sa luminosite lineaire BT.709, les caracteres ASCII standard ou denses et les couleurs RGB echantillonnees. Le reglage dense eclairci transforme aussi le fond noir en caracteres noirs : il faudrait traiter la transparence avant une integration. Nos scripts echantillonnent les images avec Pillow ; ce n'est pas une capture de l'interface Glyph. Les couleurs et caracteres du site sont conserves tels quels. Le cadrage et les reglages different : cette comparaison indique des pistes, pas un classement universel.</p>
<script>const data=DATA;let direction='down',index=1,moving=true;
function render(){let frame=data.frames.find(f=>f.direction===direction&&f.index===index); document.querySelector('#status').textContent=`Direction : ${direction} - pose ${index} / 8`;
document.querySelectorAll('[data-direction]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.direction===direction)));
document.querySelector('#source').src='../real-assets/quaternius/man-outfit-20261031/frames/'+direction+'-'+String(index).padStart(2,'0')+'-'+(index?'walk':'idle')+'.png';
for(const method of ['website','none','bayer','floyd-steinberg','dense-bright']){let lines=method==='website'?frame.website.lines:frame.variants[method],colors=method==='website'?frame.website.colors:frame.colors,canvas=document.getElementById(method),ctx=canvas.getContext('2d');
ctx.clearRect(0,0,canvas.width,canvas.height);ctx.font='12px Consolas, monospace';ctx.textBaseline='top';
lines.forEach((line,y)=>{for(let x=0;x<line.length;x++){if(line[x]===' '||colors[y][x]==='#000000')continue;ctx.fillStyle=colors[y][x];ctx.fillText(line[x],x*7.2,y*12)}})}}
document.querySelectorAll('[data-direction]').forEach(b=>b.onclick=()=>{direction=b.dataset.direction;render()});document.getElementById('motion').onclick=e=>{moving=!moving;index=moving?1:0;e.target.textContent='Marche : '+(moving?'active':'pause');render()};
setInterval(()=>{if(moving){index=index%8+1;render()}},180);render();</script></html>'''.replace('DATA', embedded)
(output / 'index.html').write_text(page, encoding='utf8')
print(f'Review: {output / "index.html"}\nContact sheet: {output / "comparison.png"}\nFrames: {len(data["frames"])}')
