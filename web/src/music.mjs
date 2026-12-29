// What the world plays, as plain data: no sound here, only which piece and which notes when.
// The pieces are played by an orchestra (tools/music); the notes below stand in until one is loaded.
// audio.mjs turns it into sound; the tests read it as it is.
//
// One tune runs through everything. Kavok, "tiens, c'est pour toi", climbs and
// opens; in the Court it is played backwards, as Kovak heard it.
export const MOTIF = [0, 4, 3, 5, 7];
export const BACKWARDS = [...MOTIF].reverse();

const SCALES = {
  minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11], major: [0, 2, 4, 5, 7, 9, 11], hollow: [0, 2, 3, 7, 8, 11, 12],
};
// root: a midi note. beat: seconds. bells: how often the tune speaks. bed: the air of the place.
const mood = (root, scale, beat, chords, bells, bed, more = {}) => ({ root, scale: SCALES[scale], beat, chords, bells, bed, pad: 1, bass: 0.7, drum: 0, wave: 'triangle', ...more });
const LANDS = {
  meadow: mood(50, 'dorian', 0.82, [0, 3, 6, 4], 0.42, 'night'), darkwood: mood(45, 'minor', 0.95, [0, 5, 3, 0], 0.26, 'night'), abbey: mood(43, 'phrygian', 1.05, [0, 1, 0, 5], 0.22, 'cave'),
  marsh: mood(46, 'minor', 1, [0, 5, 3, 1], 0.24, 'rain'), mountain: mood(48, 'dorian', 0.9, [0, 6, 3, 0], 0.3, 'wind'), coast: mood(50, 'dorian', 0.88, [0, 4, 3, 6], 0.36, 'sea'),
  desert: mood(47, 'phrygian', 0.8, [0, 1, 0, 6], 0.4, 'wind'), snow: mood(52, 'lydian', 1.1, [0, 4, 1, 0], 0.28, 'wind', { wave: 'sine' }), wild: mood(45, 'minor', 0.86, [0, 6, 5, 6], 0.3, 'night'),
  volcanic: mood(41, 'phrygian', 0.78, [0, 1, 4, 0], 0.24, 'fire', { drum: 0.4 }), crystal: mood(53, 'lydian', 1, [0, 1, 4, 0], 0.46, 'cave', { wave: 'sine' }), moor: mood(47, 'dorian', 0.95, [0, 3, 0, 6], 0.28, 'wind'),
  harvest: mood(52, 'major', 0.72, [0, 3, 4, 0], 0.5, 'wind'), ossuary: mood(43, 'minor', 1.1, [0, 5, 0, 3], 0.18, 'wind'), fungal: mood(49, 'lydian', 0.92, [0, 1, 5, 4], 0.44, 'cave', { wave: 'sine' }),
  autumn: mood(50, 'minor', 0.9, [0, 5, 2, 6], 0.38, 'wind'), reef: mood(51, 'lydian', 1, [0, 4, 5, 1], 0.4, 'sea', { wave: 'sine' }), city: mood(48, 'minor', 0.62, [0, 3, 4, 0], 0.52, 'clock'),
  quilt: mood(53, 'major', 0.74, [0, 5, 3, 4], 0.5, 'none'), ink: mood(47, 'hollow', 0.86, [0, 3, 5, 4], 0.36, 'none'), feast: mood(50, 'major', 0.66, [0, 4, 5, 3], 0.5, 'fire'),
  mimic: mood(51, 'lydian', 0.92, [0, 4, 1, 5], 0.44, 'wind'),
  rebours: mood(43, 'major', 0.96, [0, 3, 5, 4], 0.34, 'fire'),
  housse: mood(53, 'major', 0.43, [0, 4, 1, 4], 0.56, 'none'),
  savoir: mood(55, 'major', 0.5, [0, 5, 3, 4], 0.52, 'none'),
  bravo: mood(62, 'major', 0.46, [0, 3, 4, 0], 0.6, 'none'),
  accord: mood(58, 'major', 0.4, [0, 4, 0, 4], 0.55, 'none'),
  coque: mood(55, 'major', 0.45, [0, 3, 4, 3], 0.5, 'none'),
  seuil: mood(50, 'major', 0.44, [0, 4, 3, 4], 0.55, 'none'),
  craie: mood(48, 'major', 0.6, [0, 5, 3, 4], 0.55, 'none'),
  franc: mood(53, 'major', 0.66, [0, 3, 4, 0], 0.55, 'none'),
  appel: mood(55, 'major', 0.7, [0, 5, 3, 4], 0.5, 'none'),
  murmure: mood(48, 'major', 1.12, [0, 5, 3, 4], 0.3, 'night', { wave: 'sine' }),
  quai: mood(50, 'major', 0.86, [0, 4, 5, 3], 0.4, 'wind'),
  cache: mood(48, 'major', 0.8, [0, 5, 3, 4], 0.46, 'wind'),
  lune: mood(46, 'lydian', 1.02, [0, 3, 1, 4], 0.4, 'night', { wave: 'sine' }),
  'isle-turtle': mood(48, 'lydian', 1.15, [0, 1, 0, 4], 0.32, 'sea'), 'isle-atoll': mood(53, 'major', 0.96, [0, 5, 3, 4], 0.42, 'sea', { wave: 'sine' }), 'isle-ice': mood(50, 'lydian', 1.2, [0, 4, 0, 1], 0.22, 'wind', { wave: 'sine' }),
  'isle-wrecks': mood(45, 'minor', 0.98, [0, 3, 5, 0], 0.26, 'sea'), 'isle-tree': mood(47, 'dorian', 1.05, [0, 3, 6, 0], 0.38, 'night'), 'isle-furnace': mood(41, 'minor', 0.68, [0, 0, 5, 4], 0.26, 'fire', { drum: 0.5 }),
};
const COURT = mood(46, 'hollow', 0.94, [0, 5, 3, 4], 0.4, 'cave', { tune: BACKWARDS, wave: 'sine' });
const TITLE = mood(50, 'dorian', 0.9, [0, 3, 6, 4], 0.6, 'fire');

// The piece of each land. A great region has its own; an island borrows the one it resembles.
const PIECE_OF = {
  meadow: 'road', darkwood: 'wild', abbey: 'wild', marsh: 'marsh', mountain: 'heights', coast: 'coast', desert: 'desert', snow: 'snow', wild: 'sylve', volcanic: 'cinders', crystal: 'mists', moor: 'moor',
  harvest: 'harvest', ossuary: 'bones', fungal: 'glow', autumn: 'autumn', reef: 'reef', city: 'clock', quilt: 'odd', ink: 'ink', feast: 'feast', mimic: 'nearly', lune: 'ball', cache: 'counting', quai: 'platform', murmure: 'whisper', rebours: 'backwards', housse: 'someday', savoir: 'asking', bravo: 'rematch', accord: 'contrary', coque: 'unbroken', seuil: 'threshold', craie: 'chalk', franc: 'franc', appel: 'appel',
  'isle-turtle': 'coast', 'isle-atoll': 'coast', 'isle-ice': 'snow', 'isle-wrecks': 'reef', 'isle-tree': 'sylve', 'isle-furnace': 'cinders',
};
// The same land when steel is drawn. Valombre, its neighbours and the Court keep the common battle.
const FIGHT_OF = { heights: 'fight-summits', odd: 'fight-scissors', road: 'battle', wild: 'battle' };
const fightOf = biome => { const land = PIECE_OF[biome] || 'road'; return FIGHT_OF[land] || 'fight-' + land; };
// Refuges, caves and keepers are met in every land: four pieces of each, shared out by what the land is like.
const shared = table => Object.fromEntries(Object.entries(table).flatMap(([piece, lands]) => lands.split(' ').map(biome => [biome, piece])));
const REFUGE_OF = shared({
  hearth: 'darkwood mountain autumn city lune quai mimic cache coque', market: 'coast desert harvest feast reef bravo quilt accord seuil isle-turtle isle-atoll', evening: 'abbey snow moor ossuary crystal murmure ink marsh appel craie franc isle-ice isle-wrecks',
});
const CAVE_OF = shared({
  crypt: 'abbey ossuary snow moor marsh appel murmure autumn franc isle-ice', works: 'mountain volcanic city feast harvest quai accord bravo housse coque isle-furnace', hollow: 'crystal fungal reef quilt ink mimic lune rebours savoir cache seuil isle-atoll',
});
const KEEPER_OF = shared({
  giant: 'mountain wild volcanic feast marsh coast harvest coque accord craie isle-turtle isle-tree isle-furnace', spell: 'abbey crystal fungal ink ossuary murmure savoir rebours franc snow lune appel isle-ice', toccata: 'desert autumn city quilt mimic cache quai housse bravo seuil reef isle-atoll',
});
// The four feasts of the year, on the square of Clairval.
const FEAST_PIECE = { hiver: 'feast-winter', printemps: 'feast-spring', ete: 'feast-summer', automne: 'feast-autumn' };
// Each house of the inn has its tune; in the room in the middle they go together (tools/music/orders.py).
const HOUSE_PIECE = { rendre: 'house-give', garder: 'house-keep', souffle: 'house-rest', quatre: 'house-four' };
export function pieceOf({ biome = 'meadow', court = false, title = false, feast = null, house = null, safe = false, cave = false, fight = false, boss = false, kovak = false } = {}) {
  if (title) return 'title';
  if (fight) return kovak ? 'kovak' : boss ? (!court && KEEPER_OF[biome]) || 'boss' : court || biome === 'isle-cursed' ? 'battle' : fightOf(biome);
  if (court || biome === 'isle-cursed') return 'court';
  if (safe && HOUSE_PIECE[house]) return HOUSE_PIECE[house];
  if (safe && FEAST_PIECE[feast]) return FEAST_PIECE[feast];
  if (safe) return REFUGE_OF[biome] || 'village';
  return cave ? CAVE_OF[biome] || 'depths' : PIECE_OF[biome] || 'road';
}

/** The mood of a moment: where one stands, and whether something wants a fight. `ahead`: the piece to have ready. */
export const moodOf = (place = {}) => ({ ...moodIn(place), piece: pieceOf(place), ahead: place.fight || place.title || place.safe ? null : pieceOf({ ...place, fight: true }) });
function moodIn({ biome = 'meadow', court = false, title = false, feast = null, house = null, safe = false, cave = false, fight = false, boss = false, kovak = false } = {}) {
  const land = title ? TITLE : court || biome === 'isle-cursed' ? COURT : LANDS[biome] || LANDS.meadow;
  if (fight) return { ...land, key: 'fight:' + (kovak ? 'kovak' : biome + court + boss), root: land.root - (boss ? 5 : 2), beat: kovak ? 0.42 : boss ? 0.46 : 0.5, bells: boss ? 0.62 : 0.4, drum: boss ? 1 : 0.8, bass: 1, pad: 0.7, bed: 'none', tune: kovak ? BACKWARDS : land.tune };
  const key = title ? 'title' : (court ? 'court' : biome) + (safe ? ':safe' + (house || feast || '') : '') + (cave ? ':cave' : '');
  return { ...land, key, ...(safe ? { beat: land.beat * 1.05, bells: Math.min(0.7, land.bells + 0.12), bed: land.bed === 'night' ? 'fire' : land.bed } : {}), ...(cave ? { bed: 'cave', bells: land.bells * 0.7, root: land.root - 3 } : {}) };
}

const roll = (...of) => { let h = 2166136261; for (const v of of) { h = Math.imul(h ^ (v + 77), 16777619); h ^= h >>> 13; } return ((Math.imul(h, 1274126177) ^ h) >>> 0) / 4294967296; };
/** The midi note of a degree of the scale; degrees go past the octave both ways. */
export const noteAt = ({ root, scale }, degree) => root + 12 * Math.floor(degree / 7) + scale[((degree % 7) + 7) % 7];

/** One bar of four beats: [{ at, long, note, voice, gain }], `at` and `long` in beats. */
export function barOf(mood, bar) {
  const chord = mood.chords[bar % mood.chords.length], notes = [], phrase = Math.floor(bar / 4);
  for (const step of [0, 2, 4]) notes.push({ at: 0, long: 4.4, note: noteAt(mood, chord + step), voice: 'pad', gain: 0.5 * mood.pad });
  notes.push({ at: 0, long: 3.4, note: noteAt(mood, chord) - 12, voice: 'bass', gain: 0.6 * mood.bass });
  if (mood.drum) for (let beat = 0; beat < 4; beat++) {
    notes.push({ at: beat, long: 0.3, note: 36, voice: 'drum', gain: mood.drum * (beat % 2 ? 0.45 : 0.9) });
    if (mood.drum > 0.6 && roll(bar, beat, 5) < 0.45) notes.push({ at: beat + 0.5, long: 0.2, note: 36, voice: 'drum', gain: mood.drum * 0.3 });
    if (mood.drum > 0.6) notes.push({ at: beat + 0.5, long: 0.4, note: noteAt(mood, chord) - 12, voice: 'bass', gain: 0.4 });
  }
  // Every other phrase says the tune; between two, the bells answer as they like.
  const tune = mood.tune || MOTIF;
  if (phrase % 2 === 0 && bar % 4 < 2) tune.slice(bar % 4 ? 3 : 0, bar % 4 ? 5 : 3).forEach((degree, i) => notes.push({ at: i * (bar % 4 ? 2 : 1.25), long: 2.4, note: noteAt(mood, degree) + 12, voice: 'bell', gain: 0.5 }));
  else for (let half = 0; half < 8; half++) if (roll(bar, half, mood.root) < mood.bells * (half % 2 ? 0.45 : 1)) notes.push({ at: half / 2, long: 1.8, note: noteAt(mood, chord + [0, 2, 4, 6, 7, 9][Math.floor(roll(bar, half, 9) * 6)]) + 12, voice: 'bell', gain: 0.22 + roll(bar, half, 3) * 0.16 });
  return notes;
}
export const MOODS = Object.keys(LANDS);
