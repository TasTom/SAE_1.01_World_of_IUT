import { HOUSE_PLACEMENTS, PROP_PLACEMENTS } from './playable-props.mjs';

// Published decorations and complete houses. Houses cover already blocked 3x3
// footprints, so adding them here never changes collision, entities or saves.
export const ALL_PLACEMENTS = Object.freeze([...PROP_PLACEMENTS, ...HOUSE_PLACEMENTS]);

// Procedural decoration (Ansenjeo "Fixing the map" / procedural locations):
// deterministic scatter of rocks, tufts and rubble on open ground, seeded by
// area id so it never changes collisions or saves. Destructible props are
// marked with `breakable: true` — they are volumes, not repeated tile motifs.
export const PROCEDURAL_PROPS = Object.freeze([
  { asset: 'rock1', breakable: true },
  { asset: 'grass-tuft', breakable: false },
  { asset: 'rubble-pile', breakable: true },
  { asset: 'bush2', breakable: false },
]);
export function proceduralPropsFor(areaId, area, count = 12) {
  if (!area?.blocked) return [];
  const out = [];
  let seed = 0;
  for (const ch of String(areaId)) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < count; i++) {
    const x = Math.floor(rand() * 65), y = Math.floor(rand() * 27);
    if (area.blocked[y]?.[x]) continue;
    const pick = PROCEDURAL_PROPS[Math.floor(rand() * PROCEDURAL_PROPS.length)];
    out.push({ id: `proc-${areaId}-${i}`, asset: pick.asset, area: areaId, x: x + 0.5, y: y + 0.5, facing: 'down', breakable: pick.breakable });
  }
  return out;
}

// Placement rules are resolved against the current, unlooted entity list. This
// keeps a chest visible only while its existing interaction still exists.
export function propPlacementsFor(areaId, entities = []) {
  const byId = new Map(entities.map(entity => [entity.id, entity]));
  const result = [];
  for (const placement of ALL_PLACEMENTS) {
    if (placement.area !== '*' && placement.area !== areaId) continue;
    if (!placement.entityType) {
      result.push({ ...placement });
      continue;
    }
    const matches = placement.area === '*'
      ? entities.filter(entity => entity.type === placement.entityType)
      : [];
    for (const entity of matches) {
      if (!byId.has(entity.id)) continue;
      result.push({
        id: `${placement.id}-${entity.id}`,
        asset: placement.asset,
        area: areaId,
        x: entity.x + (placement.dx ?? 0.5),
        y: entity.y + (placement.dy ?? 0.5),
        facing: placement.facing,
        scale: placement.scale,
        entityType: placement.entityType,
        entityId: entity.id,
      });
    }
  }
  return result.sort((a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id));
}
