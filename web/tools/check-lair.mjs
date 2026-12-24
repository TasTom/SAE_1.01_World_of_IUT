// Checks one dungeon file and draws it: node tools/check-lair.mjs fen
import { buildLair, lairFaults, lairLevels, lairsOf } from '../src/lair-builder.mjs';
import { ZONE_REGIONS } from '../src/regions/index.mjs';

const [, name, second] = /^([a-z]+?)(2?)$/.exec(process.argv[2] || '') || [], found = ZONE_REGIONS.find(entry => entry.story.id === name && entry.lair), region = found && lairsOf(found)[second ? 1 : 0];
if (!region) { console.error('Usage : node tools/check-lair.mjs <nom du fichier de src/lairs, sans .mjs>'); process.exit(2); }
try {
  const area = buildLair(region), { from, to } = lairLevels(region.story.rank, region.lair), count = type => area.entities.filter(e => e.type === type).length;
  console.log(`${area.name} : ${area.width} x ${area.height}, niveaux ${from} a ${to}`);
  console.log(`${count('enemy')} ennemis, ${count('chest')} coffres, ${count('camp')} feux, ${count('device')} mecanismes, ${count('gate')} cases de barriere`);
  if (!process.argv.includes('--court')) for (let y = 0; y < area.height; y++) {
    let line = '';
    for (let x = 0; x < area.width; x++) {
      const e = area.entities.find(item => item.x === x && item.y === y), color = area.colors[y][x];
      line += e ? (e.type === 'gate' ? '=' : e.glyph) : color === 'water' ? '~' : color === 'lava' ? '%' : color === 'stone' ? '#' : area.blocked[y][x] ? 'I' : color === 'path' ? '.' : ' ';
    }
    console.log(line);
  }
  const faults = lairFaults(area);
  if (faults.length) throw new Error(faults.join('\n'));
  console.log('OK');
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
