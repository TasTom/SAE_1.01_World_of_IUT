import { ENEMIES } from './world.mjs';
import { ILLUSTRATIONS } from './illustrations.mjs';
import { convertedMapFrame } from './converted-map-art.mjs';

const organicSprite=(rows,palette)=>{
  const width=Math.max(...rows.map(row=>row.length));
  return {width,height:rows.length,anchor:{x:Math.floor(width/2),y:rows.length-1},rows:rows.map(row=>row.padEnd(width)),palette};
};
export const ENEMY_SPRITES = {
  sentinel: convertedMapFrame(ILLUSTRATIONS['cinder-guardian'].map),
  wolf: organicSprite([
    '         /\\',
    '   /\\ .-||-. /\\',
    '  /::\\/:::::\\/::\\',
    '  |::|::/|\\::|::|',
    '  |::|::|||::|::|',
    '   \\::\\::: /::/',
    '    /\\/\\_/\\/\\',
    '   /::|o   o|::\\',
    '   \\_/|  ^  |\\_/',
    '      \\ \\_/ /',
    '       \\___/',
  ],{'/':12,'\\':12,'|':11,'.':23,'-':12,':':23,'o':21,'^':22,'_':12}),
  shade: organicSprite([
    '      .---.',
    '    .\':::::`.',
    '   /:::___:::\\',
    '   |::/o o\\::|',
    '   |::| . |::|',
    '    \\:\\_/:/',
    '  .-\':::::`-.',
    ' /:/|:::::|\\:\\',
    ' \\:\\|:::::|/:/',
    '  `:/:::::\\:\'',
    '   /:/|:|\\:\\',
    '  .\'  |:|  `.',
    '      `:\'',
  ],{'.':28,"'":28,'`':28,'-':28,':':11,'/':28,'\\':28,'|':28,'o':26,'_':22}),
  beast: {
    width: 13, height: 7, anchor: { x: 6, y: 6 },
    palette: { B: 26, E: 21, F: 22 },
    rows: [
      '  B       B  ',
      '  BB     BB  ',
      '  BEB   BEB  ',
      '   BBBBBBB   ',
      '   BFBBBFB   ',
      '    BBBBB    ',
      '   BB   BB   ',
    ],
  },
  wraith: {
    width: 9, height: 12, anchor: { x: 4, y: 11 },
    palette: { H: 22, E: 26 },
    rows: [
      '  HHHHH  ',
      '  HHHHH  ',
      '  HEHEH  ',
      '  HHHHH  ',
      '   HHH   ',
      '  HHHHH  ',
      ' H H H H ',
      ' H H H H ',
      ' H H H H ',
      '   H H   ',
      '  H   H  ',
      '  H   H  ',
    ],
  },
  behemoth: {
    width: 15, height: 11, anchor: { x: 7, y: 10 },
    palette: { H: 12, B: 9, E: 21, R: 29 },
    rows: [
      '    HHHHHHH    ',
      '  HHHHHHHHHHH  ',
      ' HHEHHHHHHHEHH ',
      ' HHHHHHHHHHHHH ',
      ' HHHBBBBBBBHHH ',
      ' HHBBBRBRBBHHH ',
      ' HBBBBBBBBBBBH ',
      ' HH B B B B HH ',
      ' H  B B B B  H ',
      '    B     B    ',
      '   BB     BB   ',
    ],
  },
};
export function enemyIsBoss(entity){return !!(entity?.boss||ENEMIES[entity?.enemy]?.boss);}
export function enemyCreatureFor(entity) {
  const target = entity || {};
  const id = String(target.enemy || '').toLowerCase();
  const name = String(target.name || '').toLowerCase();
  if (id === 'wolf' || name.includes('loup')) return 'wolf';
  if (id === 'shade' || name.includes('ombre') || name.includes('spectre') || name.includes('chauve')) return 'bat';
  if (id === 'sentinel' || name.includes('gardien de cendre') || name.includes('squelette')) return 'skeleton';
  if (id === 'last-king' || name.includes('dernier roi') || name.includes('dragon')) return 'dragon';
  return null;
}
export function enemySpriteFor(entity) {
  const target = entity || {};
  const id = String(target.enemy || '');
  if(id==='sentinel')return 'sentinel';
  if (enemyIsBoss(target) || /(^|\.)boss$|last-king/.test(id)) return 'behemoth';
  if(id==='wolf')return 'wolf';
  if(id==='shade')return 'shade';
  if (/(^|_)shade$|\.foe1$|delve[13]$/.test(id)) return 'wraith';
  return 'beast';
}

// Per-creature material grids (Ansenjeo: dragon scales, necromancer
// skeletons, chainmail). Each creature family owns its glyph alphabet so
// silhouettes read by structure, not just colour.
export const CREATURE_GRIDS = {
  dragon: '#@%8',      // scales
  skeleton: '|:=-',    // bone / bark-like verticals
  wolf: '/\\|',        // fur strokes
  shade: '.:;*o',      // wispy mass
  beast: '#@%8',       // hide scales
  wraith: '.:;*o',
  behemoth: '#@%8',
  sentinel: '#@%8',
};
export function gridForCreature(entity) {
  const key = enemySpriteFor(entity);
  return CREATURE_GRIDS[key] || '#@%8';
}
