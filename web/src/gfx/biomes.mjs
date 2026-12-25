// Colours and vegetation per kind of place. Values are surface colours (sRGB,
// 0-255); the light of the hour is applied on top of them.
import { ISLES_PLAYED } from '../isles/index.mjs';
import { FAR_REGIONS } from '../regions/index.mjs';

const MEADOW = {
  grass: [72, 116, 60], moss: [64, 102, 66], path: [156, 120, 80], paving: [136, 116, 98], rock: [112, 114, 122],
  water: [28, 62, 102], sand: [176, 150, 106], soil: [96, 80, 58], wood: [138, 98, 60], snow: [204, 216, 236],
  lava: [240, 106, 32], wheat: [186, 148, 62], bone: [206, 198, 178], glow: [90, 220, 200], crystal: [128, 114, 196], metal: [156, 112, 72], wall: [128, 126, 134],
  cloth1: [150, 84, 92], cloth2: [92, 118, 150], cloth3: [120, 142, 92], cloth4: [188, 158, 104], thread: [226, 210, 176], seam: [84, 60, 58], page: [206, 198, 176], script: [66, 64, 92], linen: [214, 208, 200], china: [226, 228, 236],
  trees: ['oak', 'oak', 'birch', 'ancient'], far: ['oak', 'pine', 'birch', 'oak', 'bush'],
  scatter: [['tuft', 0.045], ['flowers', 0.028], ['bush', 0.006], ['rock', 0.006]],
  leaf: null, air: 'fireflies', mist: 0.2,
};

const BIOMES = {
  meadow: MEADOW,
  darkwood: {
    grass: [46, 94, 62], moss: [40, 82, 60], path: [112, 90, 68], soil: [70, 62, 46], water: [20, 46, 66],
    trees: ['oak', 'ancient', 'oak', 'dead'], far: ['oak', 'pine', 'ancient', 'oak'],
    scatter: [['tuft', 0.06], ['mushrooms', 0.022], ['stump', 0.008], ['bush', 0.016], ['rock', 0.008]],
    air: 'fireflies', mist: 0.42,
  },
  abbey: {
    grass: [62, 82, 68], paving: [112, 108, 126], rock: [98, 96, 112], wall: [118, 112, 134], path: [130, 112, 108],
    trees: ['dead', 'dead', 'oak'], far: ['dead', 'pine', 'rock', 'dead'],
    scatter: [['rubble', 0.012], ['tuft', 0.01]], air: 'dust', mist: 0.35,
  },
  marsh: {
    grass: [78, 100, 54], moss: [66, 92, 58], soil: [84, 76, 48], path: [128, 104, 70], water: [34, 68, 54],
    trees: ['willow', 'willow', 'dead'], far: ['willow', 'willow', 'dead', 'bush'],
    scatter: [['tuft', 0.075], ['mushrooms', 0.012], ['stump', 0.008], ['bush', 0.01]], air: 'fireflies', mist: 0.55,
  },
  mountain: {
    grass: [98, 102, 82], rock: [138, 122, 112], wall: [146, 126, 112], paving: [134, 112, 96], path: [134, 102, 74],
    trees: ['pine', 'pine', 'rock'], far: ['rock', 'pine', 'rock', 'pine'],
    scatter: [['rock', 0.025], ['tuft', 0.02]], air: 'dust', mist: 0.25,
  },
  coast: {
    grass: [78, 116, 86], sand: [186, 164, 118], water: [22, 72, 116], path: [160, 134, 94],
    trees: ['oak', 'pine'], far: ['pine', 'rock', 'bush', 'oak'],
    scatter: [['tuft', 0.035], ['rock', 0.014], ['flowers', 0.006]], air: 'dust', mist: 0.22,
  },
  desert: {
    grass: [150, 128, 72], sand: [184, 142, 86], path: [160, 118, 78], paving: [176, 140, 100], rock: [178, 128, 86],
    wall: [190, 146, 100], water: [30, 92, 110],
    trees: ['dead'], far: ['rock', 'dead', 'rock', 'rock'],
    scatter: [['rock', 0.012], ['tuft', 0.008]], air: 'dust', mist: 0.12,
  },
  snow: {
    grass: [126, 148, 166], snow: [176, 190, 216], path: [128, 136, 156], paving: [124, 134, 160], rock: [142, 156, 182],
    wall: [160, 176, 204], water: [52, 94, 138], soil: [128, 136, 150],
    trees: ['pine', 'pine', 'dead'], far: ['pine', 'pine', 'rock', 'pine'],
    scatter: [['rock', 0.012], ['tuft', 0.014], ['dead', 0.002]], air: 'snow', mist: 0.35, leaf: [150, 180, 190],
  },
  wild: {
    grass: [52, 128, 58], moss: [54, 112, 66], soil: [86, 74, 46],
    trees: ['ancient', 'ancient', 'oak'], far: ['ancient', 'oak', 'oak', 'pine'],
    scatter: [['tuft', 0.07], ['flowers', 0.02], ['mushrooms', 0.014], ['bush', 0.018]], air: 'spores', mist: 0.3,
  },
  volcanic: {
    grass: [88, 70, 60], soil: [72, 58, 58], rock: [96, 74, 74], wall: [104, 80, 80], paving: [110, 88, 86],
    path: [128, 90, 70], water: [60, 36, 40],
    trees: ['dead'], far: ['rock', 'dead', 'rock'],
    scatter: [['rock', 0.02], ['rubble', 0.012]], air: 'ash', mist: 0.28,
  },
  crystal: {
    grass: [86, 86, 138], moss: [78, 92, 130], rock: [112, 100, 156], wall: [128, 116, 176], paving: [106, 96, 144],
    path: [146, 126, 156], water: [40, 48, 110],
    trees: ['crystal', 'pine'], far: ['crystal', 'rock', 'pine', 'rock'],
    scatter: [['tuft', 0.022], ['crystal', 0.012], ['rock', 0.008]], air: 'spores', mist: 0.45,
  },
  moor: {
    grass: [118, 108, 68], moss: [104, 100, 72], path: [126, 104, 78], soil: [92, 78, 58], rock: [124, 120, 116],
    trees: ['dead', 'pine', 'bush'], far: ['rock', 'bush', 'dead', 'bush'],
    scatter: [['tuft', 0.075], ['rock', 0.014], ['bush', 0.018], ['flowers', 0.012]], air: 'dust', mist: 0.4,
  },
};

const REGION_THEMES = { marsh: 'marsh', mountain: 'mountain', coast: 'coast', desert: 'desert', snow: 'snow', forest: 'wild', volcanic: 'volcanic', crystal: 'crystal', moor: 'moor' };

// A region file may bring a biome of its own, under the name of its theme.
for (const { story, look } of FAR_REGIONS) { BIOMES[story.theme] = look.biome; REGION_THEMES[story.theme] = story.theme; }
for (const isle of ISLES_PLAYED) BIOMES['isle-' + isle.id] = isle.look.biome;
const SUNLESS = new Set([...FAR_REGIONS.filter(region => region.look.sunless).map(region => region.story.theme), ...ISLES_PLAYED.filter(isle => isle.look.sunless).map(isle => 'isle-' + isle.id)]);
// Where the sky itself came down, the stars light everything from below.
const STARLIT = new Set(FAR_REGIONS.filter(region => region.look.sunless === 'stars').map(region => region.story.theme));
// A place under the earth: no sun or moon, whatever the hour.
export const isSunless = name => (STARLIT.has(name) ? 'stars' : SUNLESS.has(name));

export function biomeName(area, regionTheme) {
  if (regionTheme) return REGION_THEMES[regionTheme] || 'meadow';
  if (area.interiorTheme) return REGION_THEMES[area.interiorTheme] || 'meadow';
  // A hall of the Court keeps the colours of the land it was taken from.
  if (area.theme) return area.theme === 'citadel' ? 'abbey' : REGION_THEMES[area.theme] || 'meadow';
  if (area.biome) return area.biome;
  if (area.id === 'forest') return 'darkwood';
  if (area.id === 'abbey' || area.id === 'citadel') return 'abbey';
  return 'meadow';
}

export const biome = name => ({ ...MEADOW, ...(BIOMES[name] || MEADOW) });

const HOUR = {
  night: {
    sunDir: [-0.55, 0.66, 0.5], sun: [0.78, 0.9, 1.18], sky: [0.42, 0.5, 0.72], bounce: [0.22, 0.22, 0.3],
    void: [0.012, 0.018, 0.026], mist: [0.3, 0.38, 0.48],
  },
  day: {
    sunDir: [-0.55, 0.7, 0.45], sun: [1.1, 0.98, 0.78], sky: [0.7, 0.74, 0.84], bounce: [0.46, 0.42, 0.4],
    void: [0.03, 0.04, 0.04], mist: [0.66, 0.68, 0.66],
  },
};

export function environment(night, indoor = false, cave = false) {
  const base = HOUR[night ? 'night' : 'day'];
  const length = Math.hypot(...base.sunDir);
  const env = { ...base, sunDir: base.sunDir.map(c => c / length) };
  if (indoor) return { ...env, sun: [0.4, 0.37, 0.4], sky: [0.9, 0.82, 0.8], bounce: [0.55, 0.47, 0.42], void: [0.008, 0.008, 0.012] };
  if (cave === 'stars') return { ...env, sun: [0.74, 0.78, 1.02], sky: [0.86, 0.9, 1.16], bounce: [0.62, 0.58, 0.72], void: [0.012, 0.014, 0.03], mist: [0.42, 0.44, 0.66] };
  if (cave) return { ...env, sun: [0.28, 0.34, 0.46], sky: [0.46, 0.5, 0.62], bounce: [0.28, 0.27, 0.32], void: [0.006, 0.008, 0.012] };
  return env;
}
