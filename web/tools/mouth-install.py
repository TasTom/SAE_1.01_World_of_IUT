"""Install only the requested dialogue heads, retaining D bodies and checking the prior version."""
from pathlib import Path
import json,shutil,sys
root=Path('output/playwright/clairval-continu/anatomie')
assets=Path('web/assets')
ops=[]
edition='H' if '--orbit' in sys.argv else 'G' if '--gaze' in sys.argv else 'F' if '--portrait' in sys.argv else 'E'
for who in ('lys','orren'):
    old=root/'D'/who
    speech=root/'mouth'/'E'/who
    stage=root/('portrait-'+edition)/who if edition!='E' else speech
    previous=root/'portrait-F'/who if edition=='G' else speech if edition=='F' else old
    if edition=='H':previous=root/'portrait-G'/who
    manifest=json.loads((stage/(who+'.json')).read_text())
    head=manifest[who+'-head']
    assert manifest[who+'-body']==json.loads((old/(who+'.json')).read_text())[who+'-body']
    assert head['oralGeometry'] and head['frames']==1
    if edition in ('F','G','H'):
        assert head['sculpted']
        assert {'Ear.L','Ear.R','Nose','Teeth.Upper','Teeth.Lower'}<={l['name'] for l in head['layers']}
    if edition=='H':
        assert head['closedOrbits']
        assert {'Socket.L','Socket.R','Canthus.L','Canthus.R'}<={l['name'] for l in head['layers']}
    if edition in ('G','H'):
        assert head['eyeRig']
        assert {'Iris.L','Iris.R','Pupil.L','Pupil.R','Lashes.L','Lashes.R'}<={l['name'] for l in head['layers']}
    assert sum(l['count'] for l in head['layers'])==head['vertices']
    assert (stage/(who+'-head.bin')).stat().st_size==10*head['vertices']
    assert (stage/(who+'-face.bin')).stat().st_size==8*head['vertices']
    for file in ['body.glb',who+'-body.bin','head.glb',who+'-head.bin',who+'-face.bin',who+'.json']:
        dest=assets/(who if file.endswith('.glb') else 'models')/file
        if file in ('body.glb',who+'-body.bin'):
            assert dest.read_bytes()==(old/file).read_bytes(),dest
            continue
        src=stage/file
        assert dest.read_bytes() in [src.read_bytes(),(previous/file).read_bytes()],dest
        ops.append((src,dest))
if '--install' in sys.argv:
    for src,dest in ops:shutil.copyfile(src,dest)
for src,dest in ops:assert src.read_bytes()==dest.read_bytes()
print(len(ops),edition,'assets verified, D bodies unchanged')
