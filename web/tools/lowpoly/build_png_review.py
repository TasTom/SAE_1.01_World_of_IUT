"""Create a local animated review from the rendered traveler PNG frames."""
import argparse
import hashlib
import json
from pathlib import Path

from PIL import Image


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('folder', type=Path)
    args = parser.parse_args()
    folder = args.folder.resolve()
    report = json.loads((folder / 'report.json').read_text(encoding='utf8'))
    expected = {'down': 0, 'right': 90, 'up': 180, 'left': 270}
    if report['directions'] != expected or report.get('idleStrategy', {}).get('type') != 'balanced-walk':
        raise ValueError('Unexpected direction or idle pose strategy')
    if len(report['outputs']) != 36:
        raise ValueError('Expected 36 source frames')
    for entry in report['outputs']:
        path = folder / 'frames' / entry['file']
        if hashlib.sha256(path.read_bytes()).hexdigest() != entry['sha256']:
            raise ValueError(f'Source hash mismatch: {path}')
        with Image.open(path) as image:
            if image.size != (384, 512):
                raise ValueError(f'Unexpected frame size: {path}')

    page = '''<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Vaeloria - voyageur, essai des PNG</title><style>
body{margin:0;background:#0e1715;color:#e9e1ce;font:16px/1.5 system-ui}main{max-width:1500px;margin:auto;padding:28px}h1{font:32px Georgia;color:#e8c381}p{max-width:1000px}button{padding:10px 14px;background:#273a35;border:1px solid #617c70;color:white;cursor:pointer}button[aria-pressed=true]{background:#907044}.controls{display:flex;gap:8px;flex-wrap:wrap}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:15px}figure{margin:0;background:#1b2925;padding:12px}img{display:block;background:#000;width:100%;height:auto}figcaption{padding:0 0 8px}.note{color:#b7c6b7}a{color:#e8c381}
</style></head><body><main><h1>Le voyageur : revue des poses PNG</h1><p>Modele Quaternius avec capuche et cape, quatre directions, repos et huit images de marche. Les accessoires partagent le pivot et suivent les os. Le repos est une pose equilibree construite a partir de deux phases de marche.</p><div class="controls"><button id="toggle" aria-pressed="true">Mettre la marche en pause</button><button id="step">Image suivante</button><span id="status" role="status"></span></div><p class="note">Images de travail Blender : elles ne sont pas affichees dans le jeu. La conversion en caracteres et le controle de la silhouette en situation restent necessaires. La cape suit le torse sans simulation de tissu.</p><div class="grid">
<figure><figcaption>Face</figcaption><img data-direction="down" alt="Voyageur de face"></figure><figure><figcaption>Droite</figcaption><img data-direction="right" alt="Voyageur de profil droit"></figure><figure><figcaption>Dos</figcaption><img data-direction="up" alt="Voyageur de dos"></figure><figure><figcaption>Gauche</figcaption><img data-direction="left" alt="Voyageur de profil gauche"></figure></div><p><a href="../../../../traveler-review.html">Ancienne comparaison ASCII, directions erronees</a> · <a href="../../../../">Revenir au jeu</a></p></main><script>
let index=1,playing=true;const status=document.querySelector('#status');function draw(){document.querySelectorAll('[data-direction]').forEach(img=>{let name=img.dataset.direction;img.src='frames/'+name+'-'+String(index).padStart(2,'0')+'-'+(index?'walk':'idle')+'.png'});status.textContent=index?'Marche : image '+index+' / 8':'Repos'}
document.querySelector('#toggle').onclick=event=>{playing=!playing;index=playing?1:0;event.currentTarget.setAttribute('aria-pressed',String(playing));event.currentTarget.textContent=playing?'Mettre la marche en pause':'Reprendre la marche';draw()};document.querySelector('#step').onclick=()=>{playing=false;const b=document.querySelector('#toggle');b.setAttribute('aria-pressed','false');b.textContent='Reprendre la marche';index=(index+1)%9;draw()};setInterval(()=>{if(playing){index=index%8+1;draw()}},180);draw();</script></body></html>'''
    (folder / 'review.html').write_text(page, encoding='utf8')
    print(folder / 'review.html')


if __name__ == '__main__':
    main()
