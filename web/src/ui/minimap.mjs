// Compact live colored pure-ASCII minimap (0x20..0x7E) and objective compass
// for 3D exploration HUD. Zero external dependencies, read-only over area & entities.

const ROAD_COLORS = new Set(['path', 'cobble', 'paving', 'wood', 'bridge', 'sand', 'stone']);
const WATER_COLORS = new Set(['water', 'waterdeep', 'wetground', 'marshfloor']);
const GRASS_COLORS = new Set(['grass', 'moss', 'forestfloor', 'leaf', 'leafshade']);
const QUEST_TYPES = new Set(['questgiver', 'elder', 'keeper', 'storychoice', 'worldguide', 'farguide', 'giver']);
const DOOR_TYPES = new Set(['door', 'portal', 'rift', 'rift-stairs', 'rift-exit']);
const FIRE_TYPES = new Set(['fire', 'campfire', 'healer', 'innkeeper']);
const LOOT_TYPES = new Set(['chest', 'herb', 'resource', 'crop', 'keepsake', 'leftthing']);
const MAGIC_TYPES = new Set(['runes', 'puzzle', 'lore', 'delve-altar', 'delve-trap', 'delve-echo', 'delve-shrine', 'delve-coffer', 'delve-brazier']);

const ENTITY_PRIORITY = {
  hero: 9,
  quest: 8,
  enemy: 7,
  door: 6,
  fire: 5,
  magic: 4,
  loot: 3,
  npc: 2,
};

function terrainCell(area, x, y) {
  const height = area.blocked?.length || 0;
  const width = area.blocked?.[0]?.length || 0;
  if (x < 0 || y < 0 || x >= width || y >= height) return [' ', 'void'];
  const col = area.colors?.[y]?.[x] || '';
  const tile = area.tiles?.[y]?.[x] || '.';
  if (col === 'lava' || tile === '^') return ['^', 'lava'];
  if (WATER_COLORS.has(col) || tile === '~') return ['~', 'water'];
  if (area.blocked[y][x]) {
    if (tile === 'T' || tile === 'Y' || GRASS_COLORS.has(col)) return ['T', 'tree'];
    return ['#', 'wall'];
  }
  if (ROAD_COLORS.has(col) || tile === ':' || tile === '=') return [tile === '=' ? '=' : ':', 'road'];
  if (GRASS_COLORS.has(col)) return ['.', 'grass'];
  return ['.', 'floor'];
}

function entityMarker(entity, questIds) {
  if (!entity) return null;
  if (questIds && questIds.has(entity.id)) return ['!', 'quest'];
  const t = entity.type;
  if (t === 'enemy') return ['x', 'enemy'];
  if (DOOR_TYPES.has(t)) return [t === 'rift-exit' ? '<' : '>', 'door'];
  if (FIRE_TYPES.has(t)) return ['*', 'fire'];
  if (LOOT_TYPES.has(t)) return [t === 'chest' ? '$' : '+', 'loot'];
  if (MAGIC_TYPES.has(t)) return ['?', 'magic'];
  if (QUEST_TYPES.has(t) || t === 'smith' || t === 'bard' || t === 'market' || t === 'workshop' || t === 'townsfolk' || t === 'delve-peddler') return ['o', 'npc'];
  return null;
}

/**
 * Samples a compact pure-ASCII radar grid centered around (playerX, playerY).
 */
export function buildMinimapData(area, entityList = [], playerX = 0, playerY = 0, { rx = 11, ry = 5, questIds = null } = {}) {
  const height = area?.blocked?.length || 0;
  const width = area?.blocked?.[0]?.length || 0;
  const cols = rx * 2 + 1;
  const rows = ry * 2 + 1;
  if (!width || !height) return { cols, rows, lines: [] };

  const px = Math.max(0, Math.min(width - 1, Math.round(playerX)));
  const py = Math.max(0, Math.min(height - 1, Math.round(playerY)));
  const x0 = Math.max(0, Math.min(Math.max(0, width - cols), px - rx));
  const y0 = Math.max(0, Math.min(Math.max(0, height - rows), py - ry));

  const overlays = new Map();
  const putOverlay = (gx, gy, glyph, kind) => {
    const key = gy * cols + gx;
    const prev = overlays.get(key);
    if (!prev || (ENTITY_PRIORITY[kind] || 0) >= (ENTITY_PRIORITY[prev[1]] || 0)) {
      overlays.set(key, [glyph, kind]);
    }
  };

  for (const e of entityList || []) {
    if (!e || !Number.isFinite(e.x) || !Number.isFinite(e.y)) continue;
    const gx = Math.round(e.x) - x0;
    const gy = Math.round(e.y) - y0;
    if (gx < 0 || gx >= cols || gy < 0 || gy >= rows) continue;
    const mark = entityMarker(e, questIds);
    if (mark) putOverlay(gx, gy, mark[0], mark[1]);
  }
  for (const d of area.doors || []) {
    if (!d || !Number.isFinite(d.x) || !Number.isFinite(d.y)) continue;
    const gx = Math.round(d.x) - x0;
    const gy = Math.round(d.y) - y0;
    if (gx >= 0 && gx < cols && gy >= 0 && gy < rows) putOverlay(gx, gy, '>', 'door');
  }
  putOverlay(Math.max(0, Math.min(cols - 1, px - x0)), Math.max(0, Math.min(rows - 1, py - y0)), '@', 'hero');

  const lines = [];
  for (let row = 0; row < rows; row++) {
    const runs = [];
    let curKind = null, curText = '';
    for (let col = 0; col < cols; col++) {
      const over = overlays.get(row * cols + col);
      const [glyph, kind] = over || terrainCell(area, x0 + col, y0 + row);
      if (kind === curKind) curText += glyph;
      else {
        if (curText) runs.push([curText, curKind]);
        curKind = kind;
        curText = glyph;
      }
    }
    if (curText) runs.push([curText, curKind]);
    lines.push(runs);
  }
  return { cols, rows, lines, x0, y0, px, py };
}

const COMPASS_SECTORS = [
  { dir: 'E',  arrow: '>' },
  { dir: 'SE', arrow: '\\' },
  { dir: 'S',  arrow: 'v' },
  { dir: 'SO', arrow: '/' },
  { dir: 'O',  arrow: '<' },
  { dir: 'NO', arrow: '\\' },
  { dir: 'N',  arrow: '^' },
  { dir: 'NE', arrow: '/' },
];

/**
 * Computes a concise cardinal ASCII compass pointing toward the most relevant
 * target in the current area (quest NPC > delve stairs > portal > campfire).
 */
export function objectiveCompass(area, entityList = [], playerX = 0, playerY = 0, questIds = null) {
  if (!area) return null;
  const list = entityList || [];
  const distTo = e => Math.hypot((e.x || 0) - playerX, (e.y || 0) - playerY);
  const nearest = pred => list.filter(e => e && Number.isFinite(e.x) && Number.isFinite(e.y) && pred(e))
    .sort((a, b) => distTo(a) - distTo(b))[0];

  const target = (questIds?.size ? nearest(e => questIds.has(e.id)) : null)
    || (area.generated ? nearest(e => e.type === 'rift-stairs') : null)
    || nearest(e => e.type === 'questgiver')
    || nearest(e => e.type === 'portal')
    || nearest(e => e.type === 'fire' || e.type === 'campfire');

  if (!target) return null;
  const dx = target.x - playerX;
  const dy = target.y - playerY;
  const dist = Math.round(Math.hypot(dx, dy));
  if (dist <= 2) return { dir: 'ICI', arrow: '*', dist, label: target.name || 'Repère' };
  const angle = Math.atan2(dy, dx);
  const idx = ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8;
  const sector = COMPASS_SECTORS[idx];
  return { dir: sector.dir, arrow: sector.arrow, dist, label: target.name || 'Repère' };
}

export function renderMinimap(h, { area, entities, x, y, questIds = null, collapsed = false }) {
  const compass = objectiveCompass(area, entities, x, y, questIds);
  const head = h('div', { class: 'minimap-head' },
    h('span', { class: 'minimap-title' }, 'CARTE'),
    compass ? h('span', { class: 'minimap-compass', title: `${compass.label} (${compass.dist} pas)` }, `[${compass.arrow}] ${compass.dir} ${compass.dist}`) : null,
    h('button', { type: 'button', class: 'minimap-toggle', 'data-act': 'toggle-minimap', 'aria-expanded': String(!collapsed), 'aria-label': collapsed ? 'Afficher la minicarte' : 'Réduire la minicarte' }, collapsed ? '+' : '−'));

  if (collapsed) return [head];

  const data = buildMinimapData(area, entities, x, y, { questIds });
  return [
    head,
    h('pre', { class: 'minimap-grid', 'aria-hidden': 'true' },
      data.lines.map((runs, idx) => [
        ...runs.map(([text, kind]) => h('span', { class: 'mm-' + kind }, text)),
        idx < data.lines.length - 1 ? '\n' : '',
      ])),
    h('div', { class: 'minimap-legend', 'aria-hidden': 'true' },
      h('span', { class: 'mm-hero' }, '@'), ' vous ',
      h('span', { class: 'mm-quest' }, '!'), ' quête ',
      h('span', { class: 'mm-door' }, '>'), ' accès ',
      h('span', { class: 'mm-enemy' }, 'x'), ' péril'),
  ];
}
