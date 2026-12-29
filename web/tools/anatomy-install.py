"""Check staged layers and retain the previous set before updating local assets."""
import sys,shutil,json
from pathlib import Path
root=Path('output/playwright/clairval-continu/anatomie')
assets=Path('web/assets')
copies=[]
for who in ('lys','orren'):
    d=root/'D'/who
    manifest=json.loads((d/(who+'.json')).read_text())
    for kind in ('head','body'):
        entry=manifest[who+'-'+kind]
        assert sum(l['count'] for l in entry['layers'])==entry['vertices']
        assert (d/(entry['file']+'.bin')).stat().st_size==entry['vertices']*(4+6*entry['frames'])
        if kind=='head':assert (d/(who+'-face.bin')).stat().st_size==entry['vertices']*8
    for name in ['head.glb','body.glb',who+'-body.bin',who+'-head.bin',who+'-face.bin',who+'.json']:
        source=d/name
        dest=assets/(who if name.endswith('.glb') else 'models')/name
        assert dest.read_bytes() in [source.read_bytes(),(root/'source'/who/name).read_bytes()],dest
        copies.append((source,dest))
if '--install' in sys.argv:
    for src,dst in copies:shutil.copyfile(src,dst)
for src,dst in copies:assert src.read_bytes()==dst.read_bytes()
print(len(copies),'files verified')
