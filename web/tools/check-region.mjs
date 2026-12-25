// Checks one region file and draws it: node tools/check-region.mjs fen
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { buildZone } from '../src/zone-builder.mjs';
import { buildLair, lairsOf } from '../src/lair-builder.mjs';
import { buildHamlet } from '../src/hamlet-builder.mjs';

const name = process.argv[2];
if (!name) { console.error('Usage : node tools/check-region.mjs <nom du fichier de src/regions, sans .mjs>'); process.exit(2); }
try {
  const { default: region } = await import(pathToFileURL(resolve(import.meta.dirname, '../src/regions', name + '.mjs')));
  const area = buildZone(region);
  const known = new Set(area.entities.map(e => e.id));
  // A region that brings its own village: its residents may hold an errand too.
  (region.town?.folk || []).forEach((_, i) => known.add(region.story.id + '.town.folk' + i));
  (region.hamlet?.folk || []).forEach((_, i) => known.add(region.story.id + '.hamlet.folk' + i));
  // What the errands name inside the two dungeons of a great region.
  for (const part of lairsOf(region)) if (part.lair) for (const e of buildLair(part).entities) known.add(e.id);
  if (region.hamlet) buildHamlet(region);
  for (const errand of region.errands || []) {
    if (!known.has(errand.giver) && !errand.giver.startsWith(errand.town + '.')) throw new Error('Quete ' + errand.id + ' : le donneur ' + errand.giver + ' n existe pas.');
    for (const need of errand.needs) {
      const ids = need.kind === 'slain' ? need.ids : need.kind === 'looted' ? need.ids || [need.id] : need.kind === 'defeated' ? [need.id] : need.kind === 'event' && need.event.startsWith('read:') ? [need.event.slice(5)] : [];
      for (const id of ids) if (!known.has(id)) throw new Error('Quete ' + errand.id + ' : ' + id + ' n existe pas.');
    }
  }
  const count = type => area.entities.filter(e => e.type === type).length;
  console.log(area.name + ' : ' + area.width + ' x ' + area.height + ', niveaux ' + area.levels);
  console.log(count('enemy') + ' ennemis, ' + count('chest') + ' coffres, ' + count('camp') + ' feux, ' + count('townsfolk') + ' habitants, ' + (region.errands || []).length + ' quetes, ' + area.flora.length + ' arbres et rochers');
  // One character for two cells each way. ~ water, = bridge, . way, # wall, o trees.
  for (let y = 0; y < area.height; y += 2) {
    let line = '';
    for (let x = 0; x < area.width; x += 2) {
      const e = area.entities.find(item => item.x >> 1 === x >> 1 && item.y >> 1 === y >> 1);
      const color = area.colors[y][x];
      line += e ? e.glyph : color === 'water' ? '~' : color === 'lava' ? '%' : color === 'ice' ? '`' : area.tiles[y][x] === 'I' ? 'I' : color === 'wood' ? '=' : color === 'path' ? '.' : color === 'wheat' ? '"' : color === 'stone' ? '#' : area.blocked[y][x] ? 'o' : ' ';
    }
    console.log(line);
  }
  console.log('OK');
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
