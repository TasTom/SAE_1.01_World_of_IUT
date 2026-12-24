// The Reserve, under the well of Clairval: where Kovak puts what no longer fits
// in his halls. Expeditions of any strength, without end, each with a rule of its
// own, and forty lost things to bring back to somebody. Texts are plain ASCII.
// This file knows nothing of the world tables: see docs/PROGRESSION.md.
import { ALL_REGIONS, REGION_BY_ID } from './campaign-content.mjs';
import { sizeFoe, tierAt } from './region-balance.mjs';
import { xpToNext, MAX_LEVEL } from './progression.mjs';

export const FIRST_SHELF = 30, SHELF_LEVELS = 5, SHELVES = 55;
export const newReserve = () => ({ best: 0, found: [] });
export const shelfLevel = shelf => FIRST_SHELF + (shelf - 1) * SHELF_LEVELS;
export const reserveOpen = game => game.campaign.finale;
// Any shelf made for the traveller's level is open, and the one after the best.
export const deepest = game => Math.min(SHELVES, Math.max(game.reserve.best + 1, Math.floor((game.player.level - FIRST_SHELF) / SHELF_LEVELS) + 1));

// The rule of a descent: what it does to the creatures, and what it pays.
export const RULES = [
  { id: 'plain', name: 'Rayon bien rangé', text: 'Tout est à sa place. Même ce qui mord.' },
  { id: 'glass', name: 'Rayon fragile', text: 'Créatures moins solides, mais bien plus coupantes. Porter à deux mains.', hp: 0.7, bite: 1.35 },
  { id: 'heavy', name: 'Rayon lourd', text: 'Créatures très solides, plus lentes à faire mal. Prévoir du temps.', hp: 1.45, bite: 0.8, xp: 1.15 },
  { id: 'gold', name: 'Rayon des bourses oubliées', text: 'Double or. Personne n\'est jamais revenu réclamer.', gold: 2, hp: 1.1 },
  { id: 'thread', name: 'Rayon mercerie', text: 'Ici, tout coud. Vos techniques aussi, si vous les laissez traîner.', pattern: ['attack', 'bind', 'attack', 'heavy'], xp: 1.15 },
  { id: 'ink', name: 'Rayon papeterie', text: 'Ici, tout rature. Vos protections ne tiendront pas longtemps.', pattern: ['attack', 'erase', 'attack', 'heavy'], xp: 1.15 },
  { id: 'thirst', name: 'Rayon des verres vides', text: 'Les créatures boivent votre braise.', pattern: ['drain', 'attack', 'drain', 'heavy'], xp: 1.1 },
  { id: 'school', name: 'Rayon des cahiers', text: 'On y apprend davantage. On y prend aussi davantage de coups.', bite: 1.2, xp: 1.35 },
];
const mix = seed => { let h = Math.imul(seed ^ (seed >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return (h ^ (h >>> 16)) >>> 0; };
export const ruleOf = expedition => RULES[mix(expedition.seed) % RULES.length];

// What the next descent to a shelf will be. Known before leaving: the same until it is taken.
export function nextDescent(game, shelf) {
  const run = game.campaign.expedition.run + 1, seed = (Math.imul(run, 2654435761) + shelf * 7919 + 77) >>> 0;
  const known = ALL_REGIONS.filter(region => game.visited.includes(region.id + '.wild')), places = known.length ? known : [ALL_REGIONS[0]];
  return { region: places[mix(seed + 5) % places.length].id, seed, run, deep: shelf };
}
export const porterPrice = shelf => 100 + shelfLevel(shelf) * 25;

const span = level => xpToNext(Math.min(MAX_LEVEL - 1, level));
const FOE = 0.02, KEEPER = 0.07, WAY_OUT = 0.2;
// Turns a guardian of the generated floors into one of the Reserve.
export function shelved(expedition, depth, index) {
  const region = REGION_BY_ID[expedition.region], rule = ruleOf(expedition), keeper = depth === 3 && index === 5;
  const level = shelfLevel(expedition.deep) + (keeper ? 3 : depth - 1), tier = Math.round(tierAt(level)), kind = (index + depth) % 2;
  const size = sizeFoe(level, tier, (keeper ? 14 : 6.5) * (rule.hp || 1), (keeper ? 0.15 : 0.11) * (rule.bite || 1), tier);
  const pay = 1 + (rule.gold || 1) * (keeper ? level * 3 : level * 0.35);
  return { enemy: region.id + (keeper ? '.boss' : '.foe' + kind), name: 'Oublie : ' + (keeper ? region.boss : region.foes[kind]),
    minor: { level, sized: { ...size, armor: tier, ward: tier, ...(rule.pattern && !keeper ? { pattern: rule.pattern } : {}), ...(keeper ? { rage: { attack: Math.round(tier / 4), pattern: ['gather', 'crush', 'attack', 'heavy'] } } : {}) },
      name: 'Oublie : ' + (keeper ? region.boss : region.foes[kind]), xp: Math.round(span(level) * (keeper ? KEEPER : FOE) * (rule.xp || 1)), gold: Math.round(pay) } };
}
export const wayOut = expedition => ({ xp: Math.round(span(shelfLevel(expedition.deep)) * WAY_OUT * (ruleOf(expedition).xp || 1)), gold: Math.round(shelfLevel(expedition.deep) * 5 * (ruleOf(expedition).gold || 1)) });

// --- What people lost ------------------------------------------------------------
// [the thing, whose it was, what happened when it came home].
const LOST = [
  ['Une moufle gauche', 'Perrin, qui a maintenant trente ans', 'Elle ne lui va plus. Il la porte quand même, sur le pouce.'],
  ['Le mot de la fin', 'un conteur du Carrefour', 'Il l\'a lu, il a hoché la tête, et il a recommencé l\'histoire depuis le début.'],
  ['Trois notes de musique', 'la fanfare de Pont-Saule', 'La marche nuptiale est redevenue une marche nuptiale. Deux couples ont dû se remarier.'],
  ['Une clef sans serrure', 'une serrurière retraitée', '"Ah, te voilà", a-t-elle dit. Elle n\'a pas expliqué.'],
  ['L\'odeur d\'une cuisine', 'quatre frères fâchés', 'Ils se sont retrouvés devant la même porte, à midi, avec quatre raisons différentes.'],
  ['Le nom d\'un chien', 'un berger de Ventepierre', 'Il est sorti le crier dans la lande. Quelque chose a aboyé.'],
  ['Un parapluie retourné', 'le vent', 'On l\'a posé sur la colline. Le lendemain, il n\'y était plus. Il faisait très beau.'],
  ['La dernière pièce d\'un jeu de patience', 'une dame de Port-Lanterne', 'C\'était un morceau de ciel. Elle a dit que ça se voyait, qu\'il manquait du ciel.'],
  ['Un ticket de consigne', 'personne de connu', 'Le guichet a rendu une malle. Dans la malle, un ticket de consigne.'],
  ['Une dent de lait', 'une petite souris', 'Elle a payé. Avec les intérêts, cela faisait beaucoup.'],
  ['Le silence d\'une bibliothèque', 'les rayons de Haut-Voilé', 'Les livres ont soupiré. Très bas.'],
  ['Une recette tachée', 'l\'auberge de Clairval', 'La tache était l\'ingrédient principal.'],
  ['Un rire dans une boîte', 'une veuve qui n\'ouvrait plus ses volets', 'Elle a refermé la boîte, puis elle a ouvert les volets.'],
  ['Le deuxième lacet', 'un marathonien', 'Il a fini sa course. Il était parti depuis onze ans. On l\'a applaudi.'],
  ['Une lettre jamais postée', 'quelqu\'un qui n\'attendait plus', '"Oui", a-t-elle répondu, tout haut, dans la rue, à une question vieille de quarante ans.'],
  ['Une ombre d\'enfant', 'un notaire', 'Elle ne tient pas en place. Il la suit. On dit qu\'il saute dans les flaques.'],
  ['Le mode d\'emploi du sommeil', 'le veilleur de nuit de Fer-Cendre', 'Il en était à la page deux quand on l\'a retrouvé ronflant.'],
  ['Une bougie d\'anniversaire', 'des jumeaux', 'Ils ont soufflé chacun un côté.'],
  ['Le point sur un i', 'le registre de Pont-Saule', 'Le maire s\'appelle donc bien Quirin. Il est très soulagé.'],
  ['Un bouton de manteau', 'le Miroitier', '"Je ne travaille pas pour lui", a-t-il répété, en le recousant.'],
  ['Une marelle', 'une rue pavée', 'Elle s\'est déroulée toute seule, de la terre jusqu\'au ciel. Le facteur a perdu une heure.'],
  ['Le bruit de la mer', 'un coquillage déserteur', 'Il l\'a repris sans un mot. Maintenant il en fait trop.'],
  ['Une place assise', 'une grand-mère', 'Elle s\'est assise. "Bon", a-t-elle dit. "Racontez."'],
  ['Le courage d\'un mardi', 'un apprenti forgeron', 'Il a enfin demandé. Elle a dit : "Pas trop tôt."'],
  ['Une étoile décrochée', 'le ciel, en haut à gauche', 'Il a fallu une échelle, trois amis et beaucoup de ficelle.'],
  ['Un reste de soupe', 'le père d\'une famille nombreuse', 'Elle était encore tiède. Il a pleuré dedans. Elle était meilleure.'],
  ['La moitié d\'une dispute', 'un vieux couple', 'Ils ont pu la terminer. C\'est lui qui avait tort. Ils sont ravis.'],
  ['Une carte postale vide', 'une île', 'Elle a écrit au dos : "Tout va bien. Je bouge."'],
  ['Le sommeil d\'un lac', 'le lac gelé', 'La glace a craqué une seule fois, comme on s\'étire.'],
  ['Une paire d\'ailes de papier', 'un moineau très ambitieux', 'Il n\'en avait pas besoin. Il a dit merci quand même.'],
  ['Un calendrier sans dimanche', 'un village qui travaillait trop', 'On a recollé les dimanches. Le premier a duré trois jours.'],
  ['La chaleur d\'un banc', 'deux amoureux', 'Ils ont quatre-vingts ans. Ils ont gardé la même place.'],
  ['Une promesse à moitié tenue', 'celui qui l\'avait faite', 'Il a tenu l\'autre moitié. C\'était la plus lourde.'],
  ['Le nom d\'une couleur', 'un peintre de l\'Automne arrêté', 'Il refuse de le dire. Il la montre.'],
  ['Un tour de manège', 'un cheval de bois', 'Il l\'a fait lui-même, au galop, une fois tout le monde couché.'],
  ['Une cicatrice', 'un vieux soldat', '"Celle-là, je l\'aimais bien", a-t-il dit. "C\'est la fois où je suis rentré."'],
  ['L\'heure exacte', 'la ville de quatre heures dix', 'Il était quatre heures onze. Tout le monde a mis un manteau.'],
  ['Un secret', 'la petite sœur de quelqu\'un', 'Vous ne l\'avez pas lu. Elle vous a regardé longtemps pour en être sûre.'],
  ['Une moufle droite', 'Perrin, toujours lui', 'Il a mis les deux. Il est sorti. Il ne neigeait pas. Il a attendu.'],
  ['Le dessin d\'un soleil', 'un homme au fond d\'un puits', 'Vous l\'avez laissé sur la margelle, la nuit. Au matin, le seau était remonté, vide et propre.'],
];
export const LOST_THINGS = LOST.map(([name, owner, home], i) => ({ id: 'perdu-' + (i + 1), name, owner, home }));
export const LOST_IDS = new Set(LOST_THINGS.map(thing => thing.id));
// People remember who brought their things back.
export const GIFTS = [
  { at: 10, text: 'Les gens vous glissent des herbes sèches dans la poche', trait: { flask: 0.08 } },
  { at: 20, text: 'On vous garde toujours une assiette', trait: { hp: 0.05 } },
  { at: 30, text: 'Un forgeron et une sorcière se disputent vos lames', trait: { attack: 0.04, magic: 0.04 } },
  { at: 40, text: 'Quelqu\'un, quelque part, laisse une lampe allumée pour vous', trait: { regen: 0.01, kindle: 0.01 } },
];
export const reserveGifts = game => GIFTS.filter(gift => (game.reserve?.found.length || 0) >= gift.at).map(gift => gift.trait);
// Things found at the end of a descent; [] once all are home.
export function findLost(game, seed, count) {
  const fresh = [];
  for (let i = 0; i < count; i++) {
    const left = LOST_THINGS.filter(thing => !game.reserve.found.includes(thing.id));
    if (!left.length) break;
    const thing = left[mix(seed + i * 31) % left.length];
    game.reserve.found.push(thing.id); fresh.push(thing);
  }
  return fresh;
}
export function validateReserve(raw = newReserve(), requireValue) {
  requireValue(raw !== null && typeof raw === 'object' && Number.isSafeInteger(raw.best) && raw.best >= 0 && raw.best <= SHELVES && Array.isArray(raw.found)
    && new Set(raw.found).size === raw.found.length && raw.found.every(id => LOST_IDS.has(id)), 'Réserve invalide.');
  return { best: raw.best, found: [...raw.found] };
}
