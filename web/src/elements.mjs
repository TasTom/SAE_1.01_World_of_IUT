// Four elements in a ring. Each one gives way to the next, and shrugs off its own kind:
// water puts out fire, fire eats the air, air wears the earth down, earth drinks water.
export const ELEMENTS = {
  feu: { name: 'Feu', of: 'de feu', beatenBy: 'eau', glyph: '^', ink: 'fire' },
  eau: { name: 'Eau', of: 'd\'eau', beatenBy: 'terre', glyph: '~', ink: 'water' },
  terre: { name: 'Terre', of: 'de terre', beatenBy: 'air', glyph: '#', ink: 'earth' },
  air: { name: 'Air', of: 'd\'air', beatenBy: 'feu', glyph: '*', ink: 'air' },
};
export const ELEMENT_IDS = Object.keys(ELEMENTS);
export const WEAK = 1.3, RESIST = 0.75;
// How much of a blow of element `one` a creature of element `other` takes.
export const againstElement = (one, other) => (!one || !other ? 1 : one === other ? RESIST : ELEMENTS[other].beatenBy === one ? WEAK : 1);

// --- What each creature is made of ------------------------------------------------
const LAND = { valombre: 'terre', fen: 'eau', peaks: 'terre', coast: 'eau', dunes: 'feu', frost: 'eau', wild: 'terre', ash: 'feu', veil: 'air', moor: 'air', gold: 'terre', bone: 'terre', spore: 'terre', rust: 'air', reef: 'eau', hour: 'air', quilt: 'air', ink: 'eau', feast: 'feu',
  turtle: 'terre', atoll: 'eau', ice: 'eau', wrecks: 'eau', tree: 'terre', furnace: 'feu', cursed: 'air' };
// A few are not of their country. The first word that fits decides.
const KIND = [
  [/givre|glace|neige|hiver|noy|crabe|carpe|grenouille|marin|matelot|sangsue|huître|perle|citernes|lagon|vannes|éclus|amiral|proue|quartier-maître|tortue|escargot|plongeur|tache/i, 'eau'],
  [/scorie|salamandre|braise|fusion|cendre|feu|fondeur|fournaise|souffleur|théière|flan|desséché|geôlier|couteau|soleil|dragon/i, 'feu'],
  [/corbeau|vautour|moustique|mite|plume|ombre|écho|éclat|mirage|minute|hibou|poule|oie|reflet|souvenir|copiste|index|papillon|spectre|errant/i, 'air'],
  [/pierre|roche|écorce|ronce|souche|cerf|biche|golem|colosse|pétrifié|taupe|araignée|os |fossoyeur|sanglier|cochon|truie|âne|bolet|charançon|épouvantail|martel|loup|chien/i, 'terre'],
];
export const RING = ['feu', 'air', 'terre', 'eau'];
const cache = new Map();
/** The element of a creature: by its name first, by its country otherwise. */
export function natureOf(id, enemy) {
  if (enemy?.element) return enemy.element;
  if (id === 'kovak') return null; // He borrows each in turn: see engine.mjs.
  if (cache.has(id)) return cache.get(id);
  const name = (enemy?.name || '').replace(/ niv\..*$/, ''), kind = KIND.find(([word]) => word.test(name))?.[1], land = Object.keys(LAND).find(key => id.split('.').includes(key));
  const found = kind || LAND[land] || 'terre';
  cache.set(id, found); return found;
}

// --- What the traveller holds and wears -------------------------------------------
// family decides the gesture of a plain blow (see gfx/outfits.mjs), and its words.
const arm = (family, element = null) => ({ family, element });
export const ARM_OF = {
  rustblade: arm('sword'), ironblade: arm('sword'), cinderblade: arm('sword', 'feu'),
  'fen.weapon': arm('sword', 'eau'), 'peaks.weapon': arm('hammer', 'terre'), 'peaks.lair.prize': arm('hammer', 'air'), 'coast.weapon': arm('sword', 'eau'),
  'dunes.weapon': arm('scythe', 'feu'), 'dunes.lair.prize': arm('sword', 'air'), 'frost.weapon': arm('spear', 'eau'), 'wild.weapon': arm('bow', 'terre'), 'wild.lair.prize': arm('staff', 'terre'),
  'ash.weapon': arm('sword', 'feu'), 'veil.weapon': arm('sword', 'air'), 'veil.lair.prize': arm('sword'), 'moor.weapon': arm('scythe', 'air'), 'gold.weapon': arm('flail', 'terre'), 'gold.lair.prize': arm('flail', 'terre'),
  'bone.weapon': arm('spear', 'terre'), 'spore.weapon': arm('sickle', 'terre'), 'spore.lair.prize': arm('staff', 'eau'), 'rust.weapon': arm('axe', 'air'), 'rust.lair.prize': arm('umbrella', 'air'),
  'reef.weapon': arm('spear', 'eau'), 'hour.weapon': arm('spear', 'air'), 'hour.lair.prize': arm('spear', 'feu'), 'quilt.weapon': arm('shears', 'air'), 'quilt.lair2.prize': arm('spear'),
  'ink.weapon': arm('quill', 'eau'), 'ink.lair.prize': arm('hammer', 'terre'), 'feast.weapon': arm('fork', 'feu'), 'feast.lair2.prize': arm('shovel', 'feu'), 'court.blade': arm('sword'), 'court.shear': arm('shears', 'air'), 'oeuvre.lame': arm('sword'),
};
// How a plain blow is told: the name of the action, what the traveller does.
export const FAMILIES = {
  sword: { act: 'Tailler', told: 'Vous taillez', clip: 'slash' }, hammer: { act: 'Écraser', told: 'Votre marteau s\'abat', clip: 'smash' }, flail: { act: 'Battre', told: 'Le fléau tourne et retombe', clip: 'smash' },
  scythe: { act: 'Faucher', told: 'Vous fauchez large', clip: 'slash' }, spear: { act: 'Percer', told: 'Vous frappez de la pointe', clip: 'thrust' }, staff: { act: 'Bâtonner', told: 'Le bâton tombe', clip: 'smash' },
  bow: { act: 'Décocher', told: 'La flèche part', clip: 'shoot' }, shears: { act: 'Cisailler', told: 'Les lames se referment', clip: 'thrust' }, sickle: { act: 'Moissonner', told: 'La serpe accroche et tire', clip: 'slash' },
  axe: { act: 'Fendre', told: 'Vous fendez', clip: 'smash' }, umbrella: { act: 'Parapluie', told: 'Le parapluie claque', clip: 'thrust' }, quill: { act: 'Raturer', told: 'La plume barre l\'adversaire d\'un trait', clip: 'slash' },
  fork: { act: 'Piquer', told: 'La fourchette de siège se plante', clip: 'thrust' }, shovel: { act: 'Servir', told: 'Vous servez une part, bien à plat', clip: 'smash' },
};
export const familyOf = id => FAMILIES[ARM_OF[id]?.family] || FAMILIES.sword;
// An armour made for a country softens the blows of that country.
export const GARB = 0.1;
export const garbOf = id => { const [land] = id.split('.'); return id.includes('.') ? LAND[land] || null : null; };

// The other techniques are fire when they burn, and follow the arm when they cut.
const OWN = { ressac: 'eau', fond: 'eau', gel: 'eau', reflet: 'eau', spores: 'terre', semis: 'feu', minute: 'air', secondson: 'air', voile: 'air', saisons: 'air', averse: 'terre', cloche: 'air' };
export function elementOfTechnique(t, weapon) { return t.element !== undefined ? t.element : OWN[t.id] || (t.blade ? ARM_OF[weapon]?.element || null : t.ember || t.plant ? 'feu' : null); }
