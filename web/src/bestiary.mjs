import { ISLES_PLAYED } from './isles/index.mjs';
import { HALLS, COURT_BESTIARY } from './court.mjs';
import { ALL_ENTITIES, ENEMIES, ALL_REGIONS, WORLD } from './world.mjs';
import { strikeName } from './attacks.mjs';
import { FAR_REGIONS, ZONE_REGIONS } from './regions/index.mjs';
import { lairId, lairsOf } from './lair-builder.mjs';
import { natureOf } from './elements.mjs';
import { ACT_BESTIARY } from './act.mjs';
import { PRELUDE_BESTIARY } from './prelude.mjs';
import { NOCE_BESTIARY } from './noces.mjs';
import { LARGE_BESTIARY } from './large.mjs';
import { FETE_BESTIARY } from './fete.mjs';
import { CONFINS_BESTIARY } from './confins.mjs';
import { ORDER_BESTIARY } from './orders/bestiary.mjs';
import { MATE_BESTIARY } from './mates/mates.mjs';

// A read-only codex for the combat encounters. Fixed kills are permanent through
// game.defeated; delve kills are marked for the current expedition without a save change.
const PROLOGUE = {
  wolf: {
    kind: 'Bete', text: 'Une bête maigre qui teste les voyageurs à la lisière de Roncenoire.',
    tactic: 'Elle alterne attaque et coup lourd ; gardez votre Garde pour les coups lourds.', weak: 'Feu',
  },
  shade: {
    kind: 'Creature', text: 'Une silhouette sans visage qui se nourrit des nuits sans feu.',
    tactic: 'Son drain vide l\'aura ; gardez deux points pour une étincelle décisive.', weak: 'Lame',
  },
  watcher: {
    kind: 'Creature',
    text: 'Un moine reste à son poste longtemps après sa mort, et ne reconnaît plus personne.',
    tactic: 'Il brise la garde avant de frapper lourdement ; soignez-vous entre les deux.',
    weak: 'Feu',
  },
  sentinel: {
    kind: 'Boss', text: 'L\'armure vide qui garde la dernière braise sous l\'abbaye de Cendre.',
    tactic: 'Ses coups lourds brisent la pierre ; gardez et soignez avant la seconde phase.', weak: 'Feu',
  },
  'last-king': {
    kind: 'Boss final', text: 'Le souverain qui a brisé les royaumes et porte les serments des huit régions.',
    tactic: 'Il alterne drain, coup lourd et soin ; gardez de l\'aura pour les soins d\'urgence.', weak: 'Les huit feux',
  },
};

const FOES = {
  fen: [
    ['Sangsue de tourbe', 'Un corps annelé et une bouche circulaire qui pompe la chaleur des vivants.', 'Son venin revient chaque tour ; une fiole le dissipe.', 'Feu'],
    ['Noyé des digues', 'Un gardien noyé qui tire sa force des eaux montantes.', 'Son drain absorbe l\'aura ; gardez pour la reconstituer.', 'Lame'],
  ],
  peaks: [
    ['Araignée des filons', 'Une araignée de cuivre qui tisse dans les galeries chaudes.', 'Elle brise la garde ; ne comptez pas seulement sur l\'armure.', 'Feu'],
    ['Mineur pétrifié', 'Un mineur dont le serment a coulé dans le métal.', 'Son drain vide l\'aura ; frappez avant qu\'il ne se referme.', 'Lame'],
  ],
  coast: [
    ['Crabe des épaves', 'Une carapace de verre et de coquillages qui garde les cales.', 'Son venin s\'accroche ; un soin le dissipe.', 'Feu'],
    ['Marin sans visage', 'Un matelot qui revient chaque aube sans jamais descendre à terre.', 'Il draine l\'aura ; gardez pour ne pas rester à sec.', 'Lame'],
  ],
  dunes: [
    ['Scorpion de verre', 'Un scorpion dont le dard réfracte la lumière du faux soleil.', 'Son venin punit les longs combats ; terminez vite.', 'Lame'],
    ['Garde du mirage', 'Un garde de sel qui protège les reflets du palais.', 'Il brise la garde ; esquivez les coups lourds.', 'Feu'],
  ],
  frost: [
    ['Loup de givre', 'Un loup pâle dont le souffle gèle les pierres.', 'Il brise la garde ; gardez l\'aura pour l\'étincelle.', 'Feu'],
    ['Chevalier sous glace', 'Un chevalier prisonnier d\'une armure de glace.', 'Ses coups lourds sont lents ; gardez au bon moment.', 'Feu'],
  ],
  wild: [
    ['Ronce affamée', 'Une ronce qui a appris à mordre et à suivre le sang.', 'Son venin use les voyageurs ; un soin le dissipe.', 'Feu'],
    ['Gardien d\'écorce', 'Un tronc vivant qui défend les noms gravés dans l\'ambre.', 'Il frappe fort ; gardez et ripostez entre deux coups.', 'Lame'],
  ],
  ash: [
    ['Salamandre de scories', 'Une salamandre qui nage dans les coulées de basalte.', 'Son venin brûle ; gardez de la vie pour la fin du combat.', 'Lame'],
    ['Armure en fusion', 'Un serment coulé dans une armure encore rouge.', 'Elle brise la garde ; frappez quand elle se refroidit.', 'Feu'],
  ],
  veil: [
    ['Éclat vivant', 'Un fragment de cristal qui répète les voix des lecteurs.', 'Son drain vide l\'aura ; écoutez le rythme de ses échos.', 'Lame'],
    ['Copiste sans ombre', 'Un copiste qui recopie les souvenirs sans jamais les vivre.', 'Il alterne drain et brise-garde ; gardez votre armure.', 'Feu'],
  ],
  moor: [
    ['Chien de bruyère', 'Un chien maigre qui court devant le vent et disparaît dans les herbes hautes.', 'Il mord puis recule ; gardez l\'aura pour le surprendre au retour.', 'Feu'],
    ['Ombre des fosses', 'Une forme basse qui se lève des tourbières quand le feu s\'éloigne.', 'Son drain refroidit l\'aura ; restez près des pierres claires.', 'Lame'],
  ],
};

const BOSSES = {
  fen: ['Le Roi des vannes', 'Un roi momifié qui ferme encore les vannes de son palais noyé.', 'Il empoisonne puis rassemble les eaux ; gardez avant le coup lourd.', 'Feu'],
  peaks: ['Le Colosse sourd', 'Une machine de pierre et de bronze construite pour creuser, puis pour sceller.', 'Ses coups lourds écrasent ; gardez et visez le résonateur.', 'Feu'],
  coast: ['L\'Amiral sans retour', 'Le capitaine qui refuse de quitter son navire et retient tout son équipage.', 'Il alterne brise-garde, poison et drain ; gardez de l\'aura.', 'Feu'],
  dunes: ['Le Prince aux sept reflets', 'Un prince qui collectionne les reflets pour ne jamais voir son âge.', 'Ses miroirs brisent la garde ; frappez quand un reflet vacille.', 'Lumiere'],
  frost: ['La Reine immobile', 'La reine qui a arrêté les saisons pour conserver son jardin.', 'Elle gèle l\'armure et les soins ; gardez la chaleur pour la fin.', 'Chaleur'],
  wild: ['Le Cerf sans mémoire', 'Un cerf qui a porté tant de souvenirs qu\'il a oublié le sien.', 'Il charge en coup lourd ; gardez puis frappez ses flancs.', 'Feu'],
  ash: ['Le Fondeur de serments', 'Le forgeron qui coule les serments brisés dans le métal vivant.', 'Il brise la garde et embrase le sol ; gardez avant le creuset.', 'Eau'],
  veil: ['Le Bibliothécaire aveugle', 'Le gardien qui a interdit la douleur, puis l\'amour, puis toute histoire.', 'Il draine et se soigne ; gardez l\'aura pour l\'étincelle.', 'Lumiere'],
  moor: ['Le Berger de pierre', 'Un veilleur de pierre qui rassemble les feux errants pour les empêcher de bouger.', 'Il frappe lentement mais brise la garde ; gardez pour le contourner.', 'Vent'],
};

const DELVE = [
  ['Guetteur', 'Une sentinelle de la première salle, encore attachée à son poste.', 'Il teste votre garde avec un venin ou un coup lourd.', 'Feu'],
  ['Errant', 'Une ombre qui erre entre les salles et connaît tous les raccourcis.', 'Il draine l\'aura ; gardez pour ne pas rester sans sortie.', 'Lame'],
  ['Geôlier', 'Le gardien du dernier palier, qui compte les prisonniers et les clefs.', 'Ses coups lourds ouvrent la garde ; soignez avant la dernière salle.', 'Feu'],
];

for (const { story, bestiary } of FAR_REGIONS) {
  FOES[story.id] = bestiary.foes.map((lines, i) => [story.foes[i], ...lines]);
  BOSSES[story.id] = [story.boss, ...bestiary.boss];
}

const LAIRS = Object.fromEntries(ZONE_REGIONS.map(region => [region.story.id, lairsOf(region)]));

export const BESTIARY = (() => {
  const entries = [];
  for (const [id, lore] of Object.entries(PROLOGUE)) {
    entries.push({ id, name: ENEMIES[id].name, region: 'Valombre', ...lore });
  }
  for (const region of ALL_REGIONS) {
    for (let index = 0; index < region.foes.length; index++) {
      const id = region.id + '.foe' + index;
      const [name, text, tactic, weak] = FOES[region.id][index];
      entries.push({ id, name, region: region.name, kind: 'Creature', text, tactic, weak });
    }
    // Those a tale brings, and that exist nowhere else.
    for (const { name, own } of ZONE_REGIONS.find(one => one.story.id === region.id)?.zone.duels || []) if (own) { const [text, tactic, weak] = own.bestiary; entries.push({ id: region.id + '.' + own.key, name, region: region.name, kind: 'Creature', text, tactic, weak }); }
    const [name, text, tactic, weak] = BOSSES[region.id];
    entries.push({ id: region.id + '.boss', name, region: region.name, kind: 'Boss', text, tactic, weak });
    for (const place of LAIRS[region.id]) for (const [part, label] of [['warden', 'Donjon'], ['boss', 'Boss de donjon']]) {
      const { name, bestiary: [text, tactic, weak] } = place.lair[part];
      entries.push({ id: lairId(place) + '.' + part, name, region: region.name, kind: label, text, tactic, weak });
    }
    for (let depth = 1; depth <= 3; depth++) {
      const [kind, text, tactic, weak] = DELVE[depth - 1];
      entries.push({
        id: region.id + '.delve' + depth, name: kind + ' des profondeurs / ' + region.town,
        region: region.name, kind: 'Expedition', text: region.name + ' : ' + text, tactic, weak,
      });
    }
  }
  for (const isle of ISLES_PLAYED) {
    const page = (id, name, kind, [text, tactic, weak]) => entries.push({ id: `isle.${isle.id}.${id}`, name, region: isle.name, kind, text, tactic, weak });
    isle.foes.forEach((foe, i) => page('foe' + i, foe.name, 'Creature', foe.bestiary));
    if (isle.boss) page('boss', isle.boss.name, 'Boss', isle.boss.bestiary);
  }
  const page = (id, name, kind, [text, tactic, weak]) => entries.push({ id, name, region: 'La Cour de Kovak', kind, text, tactic, weak });
  page('court.foe', 'Les reflets', 'Creature', COURT_BESTIARY.foe); page('court.warden', 'Le Conservateur', 'Gardien', COURT_BESTIARY.warden);
  HALLS.forEach((hall, i) => page(`court.h${i + 1}.boss`, hall.boss, 'Boss', [hall.words + ' ' + COURT_BESTIARY.boss[0], COURT_BESTIARY.boss[1], COURT_BESTIARY.boss[2]]));
  page('kovak', 'Kovak', 'Boss', COURT_BESTIARY.kovak);
  entries.push(...PRELUDE_BESTIARY, ACT_BESTIARY, ...NOCE_BESTIARY, ...LARGE_BESTIARY, ...CONFINS_BESTIARY, ...FETE_BESTIARY, ...ORDER_BESTIARY, ...MATE_BESTIARY);
  entries.push({ id: 'bete', name: 'Les bêtes perdues', region: 'Un peu partout', kind: 'Creature', text: 'Kovak a pris leur nom à la maison. Ce que l\'on oublie grandit, et n\'en est pas plus heureux.',
    tactic: 'Chacune a sa manière, et chacune a un avis de recherche en ville. Il dit comment elle aime qu\'on l\'aborde.', weak: 'Son nom' });
  return Object.fromEntries(entries.map(entry => [entry.id, entry]));
})();
/** What a page of the codex is made of; null for those who are never twice the same. */
export const natureOfPage = id => (ENEMIES[id] ? natureOf(id, ENEMIES[id]) : null);
// Creatures that share one page, such as every reflection of the Court.
export const pageOf = type => ENEMIES[type]?.page || type;

/** The creature whose portrait stands on a page, for the pages shared by many. */
export const faceOf = id => (ENEMIES[id] ? id : Object.keys(ENEMIES).find(type => ENEMIES[type].page === id));
// Where each one lives, to be drawn at home.
const homes = new Map(); for (const [area, { entities }] of Object.entries(WORLD)) for (const { enemy } of entities || []) if (enemy && !homes.has(enemy)) homes.set(enemy, area);
export function homeOf(id) {
  const [land] = id.split('.'), wild = land + '.wild';
  return id.includes('.delve') ? wild : homes.get(faceOf(id)) || (WORLD[wild] ? wild : 'forest');
}
/** Which chapter to open for somebody standing there. */
export function chapterAt(area) {
  const near = Object.values(BESTIARY), land = area.replace(/^in-/, '').split(/[.-]/);
  const found = near.find(entry => homeOf(entry.id) === area) || near.find(entry => entry.id.startsWith(land[0] === 'isle' || land[0] === 'court' ? land.slice(0, 2).join('.') + '.' : land[0] + '.'));
  return (found || near[0]).region;
}
/** The names of its blows, each once: [name, plan]. */
export function blowsOf(id) {
  const face = faceOf(id), enemy = ENEMIES[face], nature = natureOf(face, enemy), told = new Map();
  for (const [turn, plan] of (enemy.pattern || ['attack', 'heavy']).entries()) { const name = strikeName(face, enemy, plan, nature, turn + 1); if (!told.has(name)) told.set(name, plan); }
  return [...told];
}

const fixedEnemyTypes = new Map(ALL_ENTITIES.filter(entity => entity.type === 'enemy').map(entity => [entity.id, entity.enemy]));

export function defeatedEnemies(game) {
  const defeated = new Set();
  for (const id of game.defeated) {
    const type = fixedEnemyTypes.get(id);
    if (type) defeated.add(pageOf(type));
  }
  if (game.strays?.home.length) defeated.add('bete');
  const region = game.campaign.expedition.region;
  if (!game.campaign.expedition.deep) for (const id of game.campaign.expedition.defeated) {
    const match = /^rift-(\d)\.enemy/.exec(id);
    if (match) defeated.add(region + '.delve' + match[1]);
  }
  return defeated;
}

export function bestiaryGroups(game) {
  const defeated = defeatedEnemies(game);
  const groups = new Map();
  for (const entry of Object.values(BESTIARY)) {
    if (!groups.has(entry.region)) groups.set(entry.region, []);
    groups.get(entry.region).push({ ...entry, defeated: defeated.has(entry.id) });
  }
  return groups;
}
