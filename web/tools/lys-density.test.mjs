import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const root='output/playwright/clairval-continu/lys-density/';
const m=JSON.parse(readFileSync(root+'review.json'));
assert.equal(m.frameCount,180);
assert.equal(m.glyphsPrintable,true);
assert.deepEqual(m.grids,[[150,96],[300,192],[450,288]]);
assert.equal(m.identicalA,true);
assert.equal(m.animatedFrames,180);
assert.ok(m.adaptiveCells>150*96&&m.adaptiveCells<300*192);
assert.equal(m.eyeLevel,3);
assert.equal(m.lipLevel,3);
assert.equal(m.tunicLevel,1);
assert.ok(m.rows.C<m.rows.A);
for(const id of ['A','B','C']){
  const png=readFileSync(root+'Lys-'+id+'.png');
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[900,960]);
}
console.log('Comparatif de Lys : mêmes poses, niveaux de détail et grilles contrôlés.');
