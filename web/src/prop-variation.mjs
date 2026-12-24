// Deterministic presentation variants keep repeated low-poly decorations from
// reading as identical stamps. They never alter placement, collision or save
// data and therefore remain safe for the historical maps.
const NATURAL_PROPS = new Set([
  'tree1', 'bush2', 'rock1',
  'grass-tuft', 'flower-cluster', 'mushroom-cluster', 'old-stump',
  'pine-tree', 'willow-tree', 'ancient-tree', 'dead-tree',
]);
// Complete houses must stay exactly on their blocked 3x3 footprint, so they
// keep their scale and anchor and only receive the biome tint.
const HOUSE_PROPS = new Set(['cottage', 'townhouse']);

const BIOME_STYLES = Object.freeze({
  valombre: { tint: null, amount: 0, saturation: 0, lightness: 0 },
  marsh: { tint: '#4f7561', amount: .1, saturation: .025, lightness: -.005 },
  peaks: { tint: '#8b908a', amount: .055, saturation: -.045, lightness: .005 },
  coast: { tint: '#71858a', amount: .075, saturation: -.02, lightness: .015 },
  desert: { tint: '#d0ad63', amount: .11, saturation: -.025, lightness: .035 },
  snow: { tint: '#cfe5ee', amount: .15, saturation: -.12, lightness: .055 },
  forest: { tint: '#3f714b', amount: .075, saturation: .035, lightness: -.015 },
  volcanic: { tint: '#6c3029', amount: .15, saturation: -.04, lightness: -.045 },
  crystal: { tint: '#8877aa', amount: .1, saturation: .015, lightness: .015 },
  moor: { tint: '#8b8a5e', amount: .085, saturation: -.05, lightness: .01 },
  citadel: { tint: '#82684a', amount: .075, saturation: -.025, lightness: 0 },
  dungeon: { tint: '#56636b', amount: .07, saturation: -.035, lightness: -.015 },
});

export const PROP_BIOMES = Object.freeze(Object.keys(BIOME_STYLES));
const REGION_BIOMES = Object.freeze({
  fen: 'marsh',
  peaks: 'peaks',
  coast: 'coast',
  dunes: 'desert',
  frost: 'snow',
  wild: 'forest',
  ash: 'volcanic',
  veil: 'crystal',
  moor: 'moor',
});

export function propBiomeFor(areaId) {
  if (areaId === 'village' || areaId === 'forest' || areaId === 'abbey') return 'valombre';
  if (areaId === 'crossroads' || areaId === 'citadel') return 'citadel';
  if (/^rift-/.test(areaId)) return 'dungeon';
  const region = String(areaId).split('.')[0];
  return REGION_BIOMES[region] ?? 'valombre';
}

export function stablePropHash(value) {
  let hash = 2166136261;
  for (const character of String(value)) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// Small, quantised differences are enough to break repetition while still
// letting the renderer reuse a bounded number of prepared prop canvases.
export function propVariation(placement) {
  const hash = stablePropHash(placement?.id ?? 'prop');
  const biome = propBiomeFor(placement?.area ?? 'village');
  const house = HOUSE_PROPS.has(placement?.asset);
  const mirror = !house && NATURAL_PROPS.has(placement?.asset) && (hash & 1) === 1;
  const scale = house ? 1 : [.98, 1, 1.02, .96, 1.04][hash % 5];
  const offsetTiles = house ? 0 : ((hash >>> 3) % 7 - 3) * .025;
  const hue = house ? 0 : ((hash >>> 6) % 7 - 3) * 1.15;
  const saturation = house ? 0 : ((hash >>> 9) % 5 - 2) * .012;
  const lightness = house ? 0 : ((hash >>> 12) % 5 - 2) * .009;
  return {
    biome,
    mirror,
    scale,
    offsetTiles,
    hue,
    saturation,
    lightness,
    key: `${biome}:${mirror ? 'm' : 'n'}:${hue.toFixed(2)}:${saturation.toFixed(3)}:${lightness.toFixed(3)}`,
  };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function parseHex(color) {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
  if (!match) throw new Error(`Couleur de décor invalide : ${color}`);
  return match.slice(1).map(channel => parseInt(channel, 16));
}

function rgbToHsl([red, green, blue]) {
  const r = red / 255, g = green / 255, b = blue / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const delta = max - min;
  let hue = 0;
  if (delta !== 0) {
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
  }
  hue = (hue * 60 + 360) % 360;
  const lightness = (max + min) / 2;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
  return [hue, saturation, lightness];
}

function hslToRgb([hue, saturation, lightness]) {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const sector = ((hue % 360) + 360) % 360 / 60;
  const secondary = chroma * (1 - Math.abs(sector % 2 - 1));
  let rgb = [0, 0, 0];
  if (sector < 1) rgb = [chroma, secondary, 0];
  else if (sector < 2) rgb = [secondary, chroma, 0];
  else if (sector < 3) rgb = [0, chroma, secondary];
  else if (sector < 4) rgb = [0, secondary, chroma];
  else if (sector < 5) rgb = [secondary, 0, chroma];
  else rgb = [chroma, 0, secondary];
  const match = lightness - chroma / 2;
  return rgb.map(channel => Math.round(clamp(channel + match, 0, 1) * 255));
}

function mixChannels(source, target, amount) {
  return source.map((channel, index) => Math.round(channel + (target[index] - channel) * amount));
}

function toHex(channels) {
  return `#${channels.map(channel => clamp(Math.round(channel), 0, 255).toString(16).padStart(2, '0')).join('')}`;
}

export function propDisplayColors(colors, variation) {
  if (!Array.isArray(colors) || colors.length === 0) throw new Error('Palette de décor vide');
  const style = BIOME_STYLES[variation?.biome] ?? BIOME_STYLES.valombre;
  const tint = style.tint ? parseHex(style.tint) : null;
  return colors.map(color => {
    let [hue, saturation, lightness] = rgbToHsl(parseHex(color));
    hue = (hue + (variation?.hue ?? 0) + 360) % 360;
    saturation = clamp(saturation + style.saturation + (variation?.saturation ?? 0), 0, 1);
    lightness = clamp(lightness + style.lightness + (variation?.lightness ?? 0), .035, .965);
    const rgb = hslToRgb([hue, saturation, lightness]);
    return toHex(tint ? mixChannels(rgb, tint, style.amount) : rgb);
  });
}

function opaqueBounds(frame) {
  if (frame._opaqueBounds) return frame._opaqueBounds;
  let left = frame.width, top = frame.height, right = -1, bottom = -1;
  for (let y = 0; y < frame.height; y++) {
    for (let x = 0; x < frame.width; x++) {
      const index = y * frame.width + x;
      if (frame.glyphs[index] === 32 || (frame.coverage && frame.coverage[index] <= 8)) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  frame._opaqueBounds = right < left ? null : { left, top, right, bottom };
  return frame._opaqueBounds;
}

// Large props fade only when the hero's feet are behind their opaque
// silhouette. This keeps the avatar readable without changing depth order.
// `anchor` is the rendered prop anchor in character coordinates; placements
// themselves stay in logical tiles. Houses opt in explicitly because their
// three-tile height is shorter than the historical 16-character threshold.
export function propOcclusionAlpha(prop, frame, scale, hero, anchor = prop) {
  const bounds = opaqueBounds(frame);
  if (!bounds || !hero) return 1;
  const width = (bounds.right - bounds.left + 1) * scale;
  const height = (bounds.bottom - bounds.top + 1) * scale;
  if (!prop.occluder && (width < 18 || height < 16)) return 1;
  const left = anchor.x - frame.anchor.x * scale + bounds.left * scale;
  const right = anchor.x - frame.anchor.x * scale + (bounds.right + 1) * scale;
  const top = anchor.y - frame.anchor.y * scale + bounds.top * scale;
  const bottom = anchor.y - frame.anchor.y * scale + (bounds.bottom + 1) * scale;
  const behind = hero.y < anchor.y - .5 && hero.y >= top && hero.y <= bottom;
  const inside = hero.x >= left && hero.x <= right;
  return behind && inside ? .56 : 1;
}
