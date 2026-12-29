// The sets: objects that belong together. Worn together, two, three then all of them
// give more and more; the whole set changes a rule of the fight. Nothing is saved:
// everything is read from what is worn. Traits and their wording: gear.mjs.
// Balance notes: docs/SETS.md.
import { TRAITS, traitLines } from './gear.mjs';

const set = (id, region, name, text, pieces, ...steps) => ({ id, region, name, text, pieces, steps });

// `steps`: what two pieces give, then what a third adds, then the fourth.
export const SETS = [
  set('valombre', null, 'La Veillée de Clairval', 'Ce que l\'on se passe de main en main, un soir où il ne faut pas dormir.',
    ['cinderblade', 'mail', 'ronce', 'plume'], { hp: 0.06 }, { burn: 0.3 }, { spark: 1 }),
  set('fen', 'fen', 'La Garde des écluses', 'On ne vide pas un marais. On lui tient compagnie, avec de quoi boire.',
    ['fen.weapon', 'fen.lair.prize', 'etain', 'oeuf'], { flask: 0.15 }, { hp: 0.06 }, { gourd: 1 }),
  set('peaks', 'peaks', 'Les Sonneurs', 'Le premier coup est pour celui qui l\'a mérité. Les autres l\'entendent.',
    ['peaks.lair.prize', 'peaks.armor', 'fondeur', 'battant'], { armor: 0.1 }, { attack: 0.06 }, { sweep: 0.3 }),
  set('coast', 'coast', 'Le Dernier Quart', 'De minuit à quatre heures. La brume est la seule à tenir parole.',
    ['coast.weapon', 'coast.lair.prize', 'cachet', 'medaille'], { armor: 0.1 }, { calm: 0.1 }, { mist: 1 }),
  set('dunes', 'dunes', 'Les Miroitiers', 'Ils ne se retournaient jamais. Ils savaient déjà.',
    ['dunes.lair.prize', 'dunes.armor', 'verrier', 'boucle'], { opener: 0.15 }, { finish: 0.12 }, { ripple: 0.3 }),
  set('frost', 'frost', 'La Première Pousse', 'Il lui a fallu trois hivers pour se décider. Elle est très en avance.',
    ['frost.weapon', 'frost.lair.prize', 'bourgeon', 'grelot'], { hp: 0.06 }, { regen: 0.01 }, { frozen: 3 }),
  set('wild', 'wild', 'Le Premier Arbre', 'Les bêtes ne viennent pas quand on les appelle. Elles viennent quand on est assis dessous.',
    ['wild.lair.prize', 'wild.armor', 'alveole', 'miel'], { hp: 0.05 }, { magic: 0.06 }, { kennel: 2, bond: 0.3 }),
  set('ash', 'ash', 'Les Promesses rompues', 'Chacune tenait très bien, à l\'époque.',
    ['ash.weapon', 'ash.lair.prize', 'chaine', 'parjure'], { patience: 0.15 }, { burn: 0.3 }, { crowd: 0.1 }),
  set('veil', 'veil', 'Les Relecteurs', 'La première phrase est toujours offerte. C\'est la suite que l\'on paie.',
    ['veil.lair.prize', 'veil.armor', 'souffleur', 'marquepage'], { bleed: 0.25 }, { magic: 0.05, attack: 0.05 }, { gift: 1 }),
  set('moor', 'moor', 'Le Lever du roi frileux', 'Quarante personnes pour un édredon. Il n\'a jamais été aussi bien gardé.',
    ['moor.weapon', 'moor.lair.prize', 'ecuyer', 'bouillotte'], { armor: 0.1 }, { hp: 0.06 }, { bulwark: 0.12 }),
  set('gold', 'gold', 'Les Derniers Moissonneurs', 'Quand on a pris l\'élan, autant finir le rang.',
    ['gold.lair.prize', 'gold.armor', 'gerbe', 'poids'], { gold: 0.15 }, { woe: 0.04 }, { flow: 1 }),
  set('bone', 'bone', 'Les Os du dragon', 'Il en reste assez pour faire peur. Il en a toujours eu trop.',
    ['bone.weapon', 'bone.lair.prize', 'dent', 'osselet'], { hp: 0.06 }, { attack: 0.05 }, { topple: 0.4 }),
  set('spore', 'spore', 'Les Deux Lueurs', 'Ce qui pousse chez l\'un finit toujours chez le voisin.',
    ['spore.lair.prize', 'spore.armor', 'mousse', 'filtre'], { kindle: 0.015 }, { woe: 0.04 }, { spread: 1 }),
  set('rust', 'rust', 'La Cinquième Saison', 'Elle dure un jour. On passe les quatre autres à l\'attendre.',
    ['rust.lair.prize', 'rust.armor', 'feuille', 'graine'], { after: 0.08 }, { regen: 0.01 }, { fifth: 0.8 }),
  set('reef', 'reef', 'Ceux de la mer partie', 'Ils ont gardé le geste large. Elle reviendra, il faudra bien la saluer.',
    ['reef.weapon', 'reef.lair.prize', 'perle', 'coquillage'], { mana: 0.08 }, { magic: 0.06 }, { far: 0.5 }),
  set('hour', 'hour', 'L\'Heure juste', 'On n\'attend pas : on laisse travailler les aiguilles.',
    ['hour.lair.prize', 'hour.armor', 'remontoir', 'montre'], { thrift: 0.1 }, { patience: 0.15 }, { wind: 1 }),
  set('quilt', 'quilt', 'Le Point de reprise', 'Rien n\'est jamais trop recousu.',
    ['quilt.lair2.prize', 'quilt.lair.prize', 'de', 'bouton'], { hp: 0.05 }, { bleed: 0.25 }, { hem: 0.2 }),
  set('ink', 'ink', 'La Reliure pleine peau', 'Entre deux lignes, il y a toujours la place de passer.',
    ['ink.lair.prize', 'ink.lair2.prize', 'signet', 'buvard'], { thrift: 0.1 }, { attack: 0.05, magic: 0.05 }, { slip: 1 }),
  set('feast', 'feast', 'Le Couvert des géants', 'On ne se lève pas de table entre deux plats.',
    ['feast.lair2.prize', 'feast.lair.prize', 'rond', 'saliere'], { hp: 0.05 }, { opener: 0.12 }, { relish: 0.08 }),
  set('mimic', 'mimic', 'Le Pareil au même', 'On refait ce que l\'on a aimé. C\'est comme cela que l\'on apprend.',
    ['mimic.lair.prize', 'mimic.lair2.prize', 'empreinte', 'noyau'], { hp: 0.05 }, { attack: 0.05, magic: 0.05 }, { refrain: 0.25 }),
  set('lune', 'lune', 'La Belle Étoile', 'Il suffit d\'en regarder une, et de ne pas lui demander grand-chose.',
    ['lune.lair.prize', 'lune.lair2.prize', 'planete', 'clou'], { hp: 0.05 }, { attack: 0.05, magic: 0.05 }, { wish: 0.8 }),
  set('cache', 'cache', 'Le Champion de cache-cache', 'Bien se cacher, c\'est facile. Le difficile, c\'est de choisir qui vous trouvera.',
    ['cache.lair2.prize', 'cache.lair.prize', 'tringle', 'calot'], { armor: 0.06 }, { patience: 0.15 }, { den: 5 }),
  set('quai', 'quai', 'Les Habitués du quai', 'Ils connaissent l\'horaire par cœur. C\'est le train qui ne le connaît pas.',
    ['quai.lair.prize', 'quai.lair2.prize', 'rondelle', 'billet'], { hp: 0.06 }, { calm: 0.1 }, { late: 0.35 }),
  set('murmure', 'murmure', 'À pas de loup', 'Quatre pièces, et pas un bruit entre elles. Même les coutures se parlent par signes.',
    ['murmure.lair.prize', 'murmure.lair2.prize', 'sansbille', 'sachet'], { hp: 0.06 }, { opener: 0.12 }, { hush: 0.2 }),
  set('rebours', 'rebours', 'La Brioche du dimanche', 'Quatre pièces, deux pincées. On ne sait plus laquelle est la bonne, et l\'on s\'en moque.',
    ['rebours.lair.prize', 'rebours.lair2.prize', 'alliancepate', 'timbre'], { hp: 0.06 }, { patience: 0.12 }, { retake: 0.5 }),
  set('housse', 'housse', 'Les Habits du dimanche', 'Quatre pièces gardées longtemps. Elles se portent mieux qu\'on ne croyait, pourvu qu\'on les porte.',
    ['housse.lair.prize', 'housse.lair2.prize', 'ecrin', 'boutonniere'], { hp: 0.06 }, { patience: 0.12 }, { mint: 0.25 }),
  set('savoir', 'savoir', 'Le Cahier des questions', 'Quatre pièces de qui ne sait pas encore. On les porte bien quand on n\'est jamais tout à fait là où l\'on est attendu.',
    ['savoir.lair.prize', 'savoir.lair2.prize', 'loupe', 'bille'], { hp: 0.06 }, { opener: 0.12 }, { varied: 0.2 }),
  set('bravo', 'bravo', 'La Boîte de petits chevaux', 'Quatre pièces d\'une boîte que l\'on n\'ouvrait plus. On les porte bien quand on n\'a pas peur d\'arriver deuxième.',
    ['bravo.lair.prize', 'bravo.lair2.prize', 'dernier', 'pionbois'], { hp: 0.06 }, { patience: 0.12 }, { lead: 0.2 }),
  set('accord', 'accord', 'La Table du soir', 'Ce qui restait d\'une dispute de quarante et un ans. Cela se porte en s\'obstinant.',
    ['accord.lair.prize', 'accord.lair2.prize', 'entetement', 'petitnon'], { hp: 0.06 }, { thorns: 0.08 }, { insist: 0.2 }),
  set('coque', 'coque', 'La Première Fêlure', 'Ce qui a cédé en premier, et ce qu\'on en a fait. Cela se porte en sachant que c\'est fragile.',
    ['coque.lair.prize', 'coque.lair2.prize', 'felure', 'dentdelait'], { hp: 0.06 }, { patience: 0.12 }, { crack: 0.03 }),
  set('seuil', 'seuil', 'La Porte qui ferme', 'Ce qu\'il faut pour fermer quelque chose à nouveau, doucement, sans que personne le prenne pour soi.',
    ['seuil.lair.prize', 'seuil.lair2.prize', 'trousseau', 'heurtoir'], { hp: 0.06 }, { kindle: 0.03 }, { brim: 0.2 }),
  set('craie', 'craie', 'La Page qui tourne', 'Ce qu\'il faut pour se souvenir sans avoir mal tout le temps. Cela s\'apprend, une fois après l\'autre.',
    ['craie.lair.prize', 'craie.lair2.prize', 'trombone', 'savonnette'], { hp: 0.06 }, { patience: 0.12 }, { learnt: 0.05 }),
  set('franc', 'franc', 'Le Franc-Parler', 'Ce qu\'il faut pour entendre une chose dure sans baisser les yeux. On voit venir, et on répond.',
    ['franc.lair.prize', 'franc.lair2.prize', 'promesse', 'dragee'], { hp: 0.06 }, { opener: 0.2 }, { forewarned: 0.25 }),
  set('appel', 'appel', 'Les Noms retrouvés', 'De quoi garder ses mots quand ils se sauvent. On ne perd plus le fil au milieu du combat.',
    ['appel.lair.prize', 'appel.lair2.prize', 'chevaliere', 'hochet'], { hp: 0.06 }, { luck: 0.08 }, { aloud: 1 }),
  set('visite', null, 'Le Visiteur attendu', 'On vous débarrasse ? On vous sert ? Prenez le temps, il n\'y a que cela ici.',
    ['court.blade', 'court.coat', 'the', 'etiquette'], { hp: 0.05 }, { attack: 0.05, magic: 0.05 }, { respite: 0.06 }),
  set('minuit', null, 'Le Dernier Coup de minuit', 'Il n\'y en a jamais eu treize. Quelqu\'un s\'arrange.',
    ['court.shear', 'court.mail', 'vide', 'epoussette'], { armor: 0.08 }, { finish: 0.12 }, { reap: 0.1 }),
  // Two of rings and charm only: they leave the arm and the armour to another set.
  set('veilleurs', null, 'Les Bijoux des Veilleurs', 'Trois îles, trois feux, et personne pour les voir ensemble.',
    ['gland', 'scorie', 'boussole'], { magic: 0.04, attack: 0.04 }, { ramp: 0.04 }),
  set('dessous', null, 'Ceux d\'en dessous', 'Plus on leur prend, plus ils tiennent à vous.',
    ['affame', 'jumeau', 'bougie'], { hp: 0.05 }, { spite: 0.3 }),
  set('oeuvre', null, 'Les Mains du pays', 'Quatre métiers, vingt-six pays, et personne pour dire comment vous avez fait.',
    ['oeuvre.lame', 'oeuvre.habit', 'oeuvre.anneau', 'oeuvre.fiole'], { hp: 0.06 }, { attack: 0.05, magic: 0.05 }, { brew: 1 }),
];
export const SET_BY_ID = Object.fromEntries(SETS.map(s => [s.id, s]));
/** The set an object belongs to, if any: each object belongs to one at most. */
export const SET_OF = Object.fromEntries(SETS.flatMap(s => s.pieces.map(id => [id, s])));
for (const s of SETS) for (const step of s.steps) for (const key of Object.keys(step)) if (!TRAITS[key]) throw new Error(`Effet inconnu : ${key} (${s.id})`);

/** The sets begun by what is worn: [{ set, count, whole }], the fullest first. */
export function setsWorn(ids) {
  const counts = new Map();
  for (const id of ids) if (SET_OF[id]) counts.set(SET_OF[id], (counts.get(SET_OF[id]) || 0) + 1);
  return [...counts].map(([s, count]) => ({ set: s, count, whole: count === s.pieces.length })).sort((a, b) => b.count - a.count);
}
/** What they give, as traits to be added up with the others. */
export const setTraits = ids => setsWorn(ids).flatMap(({ set: s, count }) => s.steps.slice(0, count - 1));
export const wholeSet = ids => setsWorn(ids).find(one => one.whole)?.set || null;
/** The steps of a set, told: [{ at: 2, lines: [...] }, ...] */
export const stepLines = s => s.steps.map((step, i) => ({ at: i + 2, lines: traitLines(step) }));
export const heldOf = (s, bag) => s.pieces.filter(id => bag[id] > 0);
