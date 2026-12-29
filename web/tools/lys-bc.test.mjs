// Offline art review. Never write to web/assets.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir='output/playwright/clairval-continu/lys-bc/';
const summary=JSON.parse(readFileSync((process.argv.includes('revised')?'output/playwright/clairval-continu/lys-dialogue-2d/':dir)+'proof.json'));
assert.equal(summary.count,180);
assert.equal(summary.staticHashes,1);
assert.ok(summary.movingHashes>135);
assert.equal(summary.sameOpening,true);
assert.equal(summary.blinks,2);
assert.ok(summary.speech>5&&summary.speech<6);
for(let i=0;i<3;i++){
  const m=JSON.parse(readFileSync(dir+summary.run+'/glyph'+i+'/manifest.json'));
  assert.equal(m.frames.length,60);
  for(const f of m.frames){
    assert.equal(f.lines.length,96);
    assert.ok(f.lines.every(line=>/^[ -~]{150}$/.test(line)));
  }
}
console.log('B/C: grille, durée, immobilité de B, première image, parole et deux clignements vérifiés.');
