#!/usr/bin/env node
// Offline adapter around unmodified Glyph modules (MIT; see glyph/LICENSE).
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, extname, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pixelBrightness } from './glyph/brightness.ts';
import { DITHER_FUNCTIONS } from './glyph/dither.ts';
import { getCharset, getCharForBrightness } from './glyph/charsets.ts';

const help = `Offline colored ASCII converter (Node 22.18+ + Python/Pillow).
  --input IMAGE | --input-dir DIR   One image or sorted PNG sequence
  --output DIR                     New output directory (required)
  --width N --height N             Grid dimensions (required; keep aspect in mind)
  --background alpha|black         Alpha (default), or explicit black color key
  --black-cutoff N                 0..255; used only with black background (default 4)
  --charset standard|detailed     Glyph printable ASCII sets (default detailed)
  --dither none|bayer             Glyph dithering (default none)
  --dither-strength N             0..1 (default .12)
  --luma-gamma N                  Tone adjustment (default .55)
  --color-gamma N                 Ink brightness adjustment (default .65)
  --directional                   Group files named down-00-idle.png, right-01-walk.png, etc.
  --python PATH                   Python executable (default python)
Produces manifest.json and an animated review.html; never modifies game assets.`;
if (process.argv.includes('--help')) { console.log(help); process.exit(0); }
const args = process.argv.slice(2), parsed = {};
const switches = new Set(['--directional']);
const allowed = new Set(['--input','--input-dir','--output','--width','--height','--background',
  '--black-cutoff','--charset','--dither','--dither-strength','--luma-gamma','--color-gamma','--python',...switches]);
for (let i=0;i<args.length;i++) {
  const key=args[i];
  if (!allowed.has(key) || Object.hasOwn(parsed,key)) throw new Error(`Unknown or duplicate option: ${key}`);
  if (switches.has(key)) { parsed[key]=true; continue; }
  if (!args[i+1] || args[i+1].startsWith('--')) throw new Error(`Missing value for ${key}`);
  parsed[key]=args[++i];
}
if (Boolean(parsed['--input']) === Boolean(parsed['--input-dir']) || !parsed['--output']) throw new Error(help);
const integer = (key, fallback, min, max) => { const n=Number(parsed[key] ?? fallback); if(!Number.isInteger(n)||n<min||n>max)throw new Error(`Invalid ${key}`);return n; };
const number = (key, fallback, min, max) => { const n=Number(parsed[key] ?? fallback); if(!Number.isFinite(n)||n<min||n>max)throw new Error(`Invalid ${key}`);return n; };
const width=integer('--width',0,1,512), height=integer('--height',0,1,512);
const background=parsed['--background'] ?? 'alpha', charset=parsed['--charset'] ?? 'detailed', dither=parsed['--dither'] ?? 'none';
if (!['alpha','black'].includes(background) || !['standard','detailed'].includes(charset) || !['none','bayer'].includes(dither)) throw new Error('Invalid background, charset or dither');
const blackCutoff=integer('--black-cutoff',4,0,255), strength=number('--dither-strength',.12,0,1);
const lumaGamma=number('--luma-gamma',.55,.05,5), colorGamma=number('--color-gamma',.65,.05,5);
let files;
if (parsed['--input']) files=[resolve(parsed['--input'])];
else { const dir=resolve(parsed['--input-dir']); files=(await readdir(dir)).filter(x=>extname(x).toLowerCase()==='.png').sort().map(x=>resolve(dir,x)); }
if (!files.length) throw new Error('No source images found');
const directional=Boolean(parsed['--directional']);
if (directional) {
  const expected=['down','right','up','left'].flatMap(dir=>Array.from({length:9},(_,i)=>`${dir}-${String(i).padStart(2,'0')}-${i?'walk':'idle'}.png`)).sort();
  const actual=files.map(file=>basename(file)).sort();
  if(JSON.stringify(expected)!==JSON.stringify(actual)) throw new Error('Directional mode expects exactly four directions with idle 00 and walk 01..08');
}
const out=resolve(parsed['--output']);
await mkdir(out,{recursive:true});
const existing=await readdir(out);
if(existing.length)throw new Error(`Output directory must be empty: ${out}`);
const sample=spawnSync(parsed['--python']??'python',[resolve(dirname(fileURLToPath(import.meta.url)),'sample.py')],{
  input:JSON.stringify({files,width,height,background,black_cutoff:blackCutoff}), encoding:'utf8', maxBuffer:100*1024*1024, windowsHide:true });
if(sample.error || sample.status!==0) throw new Error(`Sampling failed: ${sample.error?.message ?? sample.stderr}`);
const sources=JSON.parse(sample.stdout);
if (directional && sources.some(s=>JSON.stringify(s.source_size)!==JSON.stringify(sources[0].source_size))) throw new Error('All directional source frames must have identical dimensions');
const ramp=getCharset(charset,'');
if (/[^\x20-\x7e]/.test(ramp)) throw new Error('Non-ASCII character in charset');
const frames=sources.map(src=>{
  const grid=Float32Array.from(src.pixels,([r,g,b])=>pixelBrightness(r,g,b)**lumaGamma);
  const values=DITHER_FUNCTIONS[dither](grid,width,height,strength);
  const lines=[], colors=[], coverage=[];
  for(let y=0;y<height;y++){
    let line=''; const row=[], alpha=[];
    for(let x=0;x<width;x++){
      const i=y*width+x, [r,g,b,a]=src.pixels[i];
      line += a<=8?' ':getCharForBrightness(values[i],ramp);
      row.push('#'+[r,g,b].map(c=>Math.round(255*(c/255)**colorGamma).toString(16).padStart(2,'0')).join(''));
      alpha.push(a);
    }
    lines.push(line);colors.push(row);coverage.push(alpha);
  }
  return {source:src.source,sourceSha256:src.source_sha256,sourceSize:src.source_size,
    name:basename(src.source),width,height,lines,colors,coverage};
});
const manifest={format:'ascii-local-rgb-v1',engine:'Glyph',glyphCommit:'c127b773d8d17890109f156da768ab29898f2127',
  settings:{width,height,background,blackCutoff,charset,dither,ditherStrength:strength,lumaGamma,colorGamma,
    alphaCutoff:8,sampling:'Pillow BOX RGBA',directional}, frames,visualReview:'pending',approvedForGame:false};
const template=await readFile(resolve(dirname(fileURLToPath(import.meta.url)),'review-template.html'),'utf8');
const json=JSON.stringify(manifest).replace(/</g,'\\u003c');
await writeFile(resolve(out,'manifest.json'),JSON.stringify(manifest));
await writeFile(resolve(out,'review.html'),template.replace('/*__ASCII_LOCAL_DATA__*/',json));
console.log(`Converted ${frames.length} frame(s) locally.\n${resolve(out,'manifest.json')}\n${resolve(out,'review.html')}`);
