// Small end-to-end checks for real transparency, colors, provenance and safe output.
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const dir=await mkdtemp(join(tmpdir(),'ascii-local-'));
const script=join(dirname(fileURLToPath(import.meta.url)),'convert.mjs');
try {
  const png=join(dir,'source.png');
  const create=spawnSync('python',['-c',
    'from PIL import Image; import sys; i=Image.new("RGBA",(2,2)); i.putdata([(255,0,0,0),(0,0,0,255),(255,0,0,255),(0,0,255,255)]); i.save(sys.argv[1])',png],{encoding:'utf8'});
  assert.equal(create.status,0,create.stderr);
  const run=(out,background)=>spawnSync(process.execPath,[script,'--input',png,'--output',out,'--width','2','--height','2','--background',background],{encoding:'utf8'});
  const alphaOut=join(dir,'alpha'), blackOut=join(dir,'black');
  const a=run(alphaOut,'alpha');assert.equal(a.status,0,a.stderr);
  const frame=JSON.parse(await readFile(join(alphaOut,'manifest.json'),'utf8')).frames[0];
  assert.deepEqual(frame.coverage,[[0,255],[255,255]]);
  assert.equal(frame.lines[0][0],' ');
  assert.equal(frame.colors[1][0],'#ff0000');
  assert.equal(frame.colors[1][1],'#0000ff');
  assert.match(frame.sourceSha256,/^[a-f0-9]{64}$/);
  assert.equal(frame.lines.length,2);
  assert.ok(frame.lines.every(row=>row.length===2 && /^[\x20-\x7e]+$/.test(row)));
  assert.notEqual(run(alphaOut,'alpha').status,0,'Existing outputs must not be overwritten');
  const b=run(blackOut,'black');assert.equal(b.status,0,b.stderr);
  const black=JSON.parse(await readFile(join(blackOut,'manifest.json'),'utf8')).frames[0];
  assert.equal(black.coverage[0][1],0,'Explicit black key must mask black source pixels');
  console.log('PASS: transparent and opaque pixels, RGB, ASCII, hash, black key, output overwrite protection');
} finally { await rm(dir,{recursive:true,force:true}); }
