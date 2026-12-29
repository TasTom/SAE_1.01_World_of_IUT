// One written errand per town, given by a street resident. Each quest uses a
// different proof of work so the nine towns do not repeat the same shape:
// pick herbs, carry a letter, own a forged tool, keep a night watch, walk to a
// place, defeat a beast, make a choice, come back from the depths, read a page.
// The state is additive in saves; older saves load with no quest taken.
import { ISLE_ERRANDS } from './isles/index.mjs';
import { VALOMBRE_QUESTS } from './valombre-quests.mjs';
import { ZONE_REGIONS } from './regions/index.mjs';
import { lairId, lairLevels, lairQuest, lairsOf } from './lair-builder.mjs';
import { ACT_NAME, ACT_QUESTS } from './act.mjs';
import { NOCE_NAME, NOCE_QUESTS } from './noces.mjs';
import { LARGE_NAME, LARGE_QUESTS } from './large.mjs';
import { CONFINS_NAME, CONFINS_QUESTS } from './confins.mjs';
import { RENDRE_QUESTS } from './orders/tales-rendre.mjs';
import { GARDER_QUESTS } from './orders/tales-garder.mjs';
import { SOUFFLE_QUESTS } from './orders/tales-souffle.mjs';
import { QUATRE_NAME, QUATRE_QUESTS } from './orders/tales-quatre.mjs';
import { orderOpen } from './orders/rules.mjs';
import { MATE_QUESTS, MATE_TALES } from './mates/mates.mjs';
import { mateOpen, setEnds } from './mates/rules.mjs';
import { FETE_NAME, FETE_QUESTS } from './fete.mjs';

export const TOWN_QUESTS = [
  {
    id: 'village.oven', town: 'village', giver: 'village.folk0',
    name: 'Le levain de la veillée',
    offer: [
      'Aveline essuie ses mains sur son tablier avant de parler.',
      'Le four de la place ne tient plus sa chaleur depuis que la braise dort. Le pain cuit au feu de bois durcit avant midi.',
      'Deux feuilles de lune, broyées dans la pâte, gardent une fournée tiède jusqu\'au matin. Il m\'en faut avant la nuit.',
    ],
    reminder: 'Deux feuilles de lune : les bois de Roncenoire en portent, près des racines.',
    complete: [
      'Aveline enfourne la pâte avec les feuilles. La place sent la farine chaude avant même que le pain soit cuit.',
      'Elle vous tend une miche et une fiole : "Pour la route. Et merci pour la place."',
    ],
    after: 'Une fournée refroidit sur le rebord. Aveline vous fait signe de la tête, les mains dans la farine.',
    needs: [{ kind: 'item', item: 'moonleaf', count: 2, take: true, label: 'Deux feuilles de lune cueillies' }],
    reward: { gold: 14, xp: 20, item: 'tonic', count: 1 },
  },
  {
    id: 'fen.letter', town: 'fen.town', giver: 'fen.town.folk0', deliverTo: 'coast.town.folk0',
    name: 'La lettre de Pont-Saule',
    offer: [
      'Marin retourne une enveloppe entre ses doigts, sans l\'ouvrir.',
      'Sila, sur les grèves de Port-Lanterne, attend des nouvelles de son frère. La mer a rendu son nom, et je ne sais pas écrire ce qu\'il faut.',
      'Portez-lui cette lettre. Je garde la barque.',
    ],
    reminder: 'La lettre est pour Sila, à Port-Lanterne. Les grèves sont au bout de la route est.',
    delivery: [
      'Sila lit la lettre deux fois, puis la plie contre son filet.',
      '"Dites à Marin que le nom est rentré. Qu\'il cesse de compter les barques."',
    ],
    complete: [
      'Marin écoute, puis range son bout de corde.',
      '"Le nom est rentré." Il répète la phrase comme on pose une pierre.',
      'Il vous donne une bourse et retourne à sa barque, plus léger.',
    ],
    after: 'Marin tire sa barque sur les rondins, un geste après l\'autre. Il siffle, maintenant.',
    needs: [{ kind: 'event', event: 'deliver:fen.letter', label: 'Lettre remise à Sila / Port-Lanterne' }],
    reward: { gold: 22, xp: 26 },
  },
  {
    id: 'peaks.order', town: 'peaks.town', giver: 'peaks.town.folk0',
    name: 'La commande de Forgehaute',
    offer: [
      'Runa pose ses seaux de cuivre et s\'essuie le front.',
      'La nouvelle cloche attend son marteau. Un marteau de fonte ordinaire la fendrait au premier coup.',
      'Faites forger le Marteau des sonneurs à l\'atelier. Montrez-le-moi avant de le porter plus haut.',
    ],
    reminder: 'Le Marteau des sonneurs se forge à l\'atelier de Forgehaute : quatre minerais de cuivre et de l\'or.',
    complete: [
      'Runa pèse le marteau, le fait tourner, puis frappe une enclume une seule fois.',
      '"Celui-là sonne juste." Elle vous rend l\'outil et remplit votre sac de minerai.',
    ],
    after: 'Runa porte ses seaux vers la forge. Le marteau chante contre son dos.',
    needs: [{ kind: 'item', item: 'peaks.weapon', count: 1, label: 'Marteau des sonneurs forgé' }],
    reward: { gold: 30, xp: 40, item: 'peaks.material', count: 2 },
  },
  {
    id: 'coast.vigil', town: 'coast.town', giver: 'coast.town.folk0',
    name: 'La veillée du quai',
    offer: [
      'Sila range ses filets sans se lever.',
      'Les bateaux rentrent au bruit du feu, pas à celui des cloches. Une nuit sans veilleur et le quai se vide.',
      'Asseyez-vous au feu de Port-Lanterne et laissez la nuit passer. Je saurai que quelqu\'un a veillé.',
    ],
    reminder: 'Il faut dormir au feu de Port-Lanterne, pas ailleurs. Le camp se trouve près de la place.',
    complete: [
      'Sila regarde la braise du quai, encore rouge.',
      '"La lumière a tenu." Elle vous confie deux fioles pour la prochaine veillée.',
    ],
    after: 'Une lanterne de plus brille sur le quai. Sila la laisse allumée le jour.',
    needs: [{ kind: 'event', event: 'camp:coast.town', label: 'Nuit passée au feu de Port-Lanterne' }],
    reward: { gold: 18, xp: 30, item: 'tonic', count: 2 },
  },
  {
    id: 'dunes.well', town: 'dunes.town', giver: 'dunes.town.folk0',
    name: 'Le puits qui ne bouge pas',
    offer: [
      'Tarek pose sa jarre à l\'ombre et s\'essuie le front.',
      'Les dunes bougent, les puits jamais. Celui des premiers sables donne encore, mais personne ne va voir.',
      'Marchez jusqu\'aux premiers sables et regardez ce qui pousse auprès. Revenez me le dire.',
    ],
    reminder: 'La sortie est à l\'est de Mirage-sur-Sel. Les premiers sables portent le vieux puits.',
    complete: [
      'Tarek écoute votre description sans interrompre, puis trace un trait sur sa carte.',
      '"Alors le puits tient encore." Il vous donne de l\'eau et un éclat de verre solaire.',
    ],
    after: 'Tarek ajoute une marque à sa carte. Le trait part vers l\'est, droit comme un mur.',
    needs: [{ kind: 'visited', area: 'dunes.wild', label: 'Premiers sables atteints' }],
    reward: { gold: 24, xp: 32, item: 'elixir', count: 1 },
  },
  {
    id: 'frost.flock', town: 'frost.town', giver: 'frost.town.folk0',
    name: 'Le troupeau rentre',
    offer: [
      'Anni ramène ses bêtes avant que la lumière ne devienne grise.',
      'Deux brebis manquent. Les traces partent vers les premiers givres, et quelque chose y a goûté.',
      'Rendez le chemin sûr. Je ne peux pas laisser le troupeau sans bergère.',
    ],
    reminder: 'La bête erre dans les premiers givres, à l\'est d\'Aubegivre. Une seule suffira à effrayer le reste.',
    complete: [
      'Anni compte ses bêtes deux fois, puis souffle longuement.',
      '"Le troupeau rentrera ce soir." Elle détache un paquet de laine et de cristal de givre.',
    ],
    after: 'Le troupeau reste au plus près de la bergerie. Anni vous salue de loin, sans lâcher son bâton.',
    needs: [{ kind: 'defeated', id: 'frost.wild.foe', label: 'Bête des premiers givres vaincue' }],
    reward: { gold: 26, xp: 36, item: 'frost.material', count: 2 },
  },
  {
    id: 'wild.name', town: 'wild.town', giver: 'wild.town.folk0',
    name: 'Le nom qu\'on ne rend pas',
    offer: [
      'Éli sort de la fougère avec un morceau d\'ambre plein de sable.',
      'Il y a un nom gravé dedans. Un nom que la forêt avait oublié.',
      'Si je le lui rends, elle le reprendra. Si je le garde, il restera avec moi. Vous feriez quoi ?',
    ],
    prompt: 'Éli attend, l\'ambre dans la paume.',
    options: [
      { value: 'forest', label: 'Rendre le nom à la forêt',
        line: 'Éli pose l\'ambre contre une racine. La branche frissonne, puis se tait. "Elle l\'a repris. C\'est bien."',
        reward: { gold: 20, xp: 30, item: 'tonic', count: 3 } },
      { value: 'keep', label: 'Garder le nom dans votre sac',
        line: 'Éli referme votre main sur l\'ambre. "Alors il est à vous. Ne le dites à personne."',
        reward: { gold: 45, xp: 30 } },
    ],
    complete: [],
    after: 'Éli disparaît dans les fougères et ressort trois pas plus loin, l\'air de rien.',
    needs: [],
    reward: { gold: 0, xp: 0 },
  },
  {
    id: 'ash.delve', town: 'ash.town', giver: 'ash.town.folk1',
    name: 'L\'ombre intacte',
    offer: [
      'Hesse remue un bac de scories avec une pelle qui a fondu deux fois.',
      'La cendre garde la forme de ce qui la traverse. Ceux qui descendent sous Braisevive reviennent parfois sans ombre.',
      'Descendez et remontez. Je veux voir votre ombre intacte.',
    ],
    reminder: 'Une expédition dans les profondeurs de Braisevive : trois étages, cinq gardiens par étage.',
    complete: [
      'Hesse regarde votre ombre sur la cendre, puis hoche la tête.',
      '"Elle est entière." Elle vous donne une poignée de scories tièdes et de l\'or.',
    ],
    after: 'Hesse note quelque chose au dos de sa pelle. Votre nom, peut-être.',
    needs: [{ kind: 'event', event: 'rift:ash', label: 'Expédition de Braisevive terminée' }],
    reward: { gold: 40, xp: 55, item: 'ash.material', count: 2 },
  },
  {
    id: 'veil.echo', town: 'veil.town', giver: 'veil.town.folk1',
    name: 'L\'écho de la première page',
    offer: [
      'Nora penche l\'oreille vers une plaque et note ce qu\'elle entend.',
      'La première page du chant répond encore dans les ruines. Les échos la rendent une seconde trop tard, mais elle est là.',
      'Lisez-la pour moi. Je veux savoir si ma voix lui ressemble.',
    ],
    reminder: 'La première mémoire des Hautes brumes se lit dans le sanctuaire, au nord-est de Belvédère-des-Échos.',
    complete: [
      'Nora écrit votre voix, puis la relit à voix basse, deux fois.',
      '"Elle est plus basse que la mienne." Elle sourit et range son carnet.',
    ],
    after: 'Nora écoute les plaques. De temps en temps, elle répète une phrase et attend la réponse.',
    needs: [{ kind: 'discovery', id: 'veil.lore1', label: 'Première mémoire des Hautes brumes lue' }],
    reward: { gold: 28, xp: 42, item: 'veil.material', count: 2 },
  },
  {
    id: 'moor.circle', town: 'moor.town', giver: 'moor.town.folk0',
    name: 'La pierre qui ne tient pas en place',
    offer: [
      'Senn tourne autour de son bâton comme autour d\'une pierre qu\'il chercherait encore.',
      'Le Cercle des vents a bougé depuis la dernière lune. Les anciens disent que la pierre revient si quelqu\'un la salue.',
      'Montez jusqu\'au cercle et saluez-la. Je saurai si elle écoute.',
    ],
    reminder: 'Le Cercle des vents se trouve au nord-est de Ventepierre, après les pierres levées. Cherchez la pierre qui revient.',
    complete: [
      'Senn ferme les yeux et incline la tête, comme s\'il comptait les souffles entre les pierres.',
      '"Elle a répondu." Il vous donne une motte de tourbe tiède et un peu d\'or.',
    ],
    after: 'Senn regarde le cercle depuis la route. De temps en temps, il incline la tête.',
    needs: [{ kind: 'event', event: 'read:moor.circle-stone', label: 'Pierre du Cercle des vents saluée' }],
    reward: { gold: 45, xp: 60, item: 'moor.material', count: 2 },
  },
];

// Town errands and those of the large zone share one set of rules and one save.
export const ALL_ERRANDS = [...TOWN_QUESTS, ...VALOMBRE_QUESTS, ...ZONE_REGIONS.flatMap(region => region.errands || []), ...ZONE_REGIONS.flatMap(lairsOf).map(lairQuest), ...ISLE_ERRANDS, ...ACT_QUESTS, ...NOCE_QUESTS, ...LARGE_QUESTS, ...CONFINS_QUESTS, ...FETE_QUESTS, ...RENDRE_QUESTS, ...GARDER_QUESTS, ...SOUFFLE_QUESTS, ...QUATRE_QUESTS, ...Object.values(MATE_QUESTS).flat()];
// The story of a great region, in order: { region: [quest, ...] }.
export const CHAPTERS = Object.fromEntries(ZONE_REGIONS.map(({ story, errands }) => [story.id, (errands || []).filter(quest => quest.chapter)]).filter(([, told]) => told.length));
// The tale of a region: optional, told in steps, with witnesses, wrong answers and a choice that stays.
// { region: { name, steps: [quest, ...] } }. The region file names it (`tale`), its errands carry `tale: 1, 2...`.
// Two belong to no region: the act of the Registry, after the end (act.mjs), and the great quest of the Old
// Lands (noces.mjs). `road`: it crosses a whole continent, and has no page in the Registry.
export const TALES = { ...Object.fromEntries(ZONE_REGIONS.filter(region => region.tale).map(({ story, tale, errands }) => [story.id, { name: tale, steps: errands.filter(quest => quest.tale) }])), act: { name: ACT_NAME, steps: ACT_QUESTS }, fete: { name: FETE_NAME, steps: FETE_QUESTS, road: true }, rendre: { name: 'Rendu à domicile', steps: RENDRE_QUESTS, road: true }, garder: { name: 'L\'inventaire du soir', steps: GARDER_QUESTS, road: true }, souffle: { name: 'La lampe de la fenêtre', steps: SOUFFLE_QUESTS, road: true }, quatre: { name: QUATRE_NAME, steps: QUATRE_QUESTS, road: true }, ...MATE_TALES, noce: { name: NOCE_NAME, steps: NOCE_QUESTS, road: true }, large: { name: LARGE_NAME, steps: LARGE_QUESTS, road: true }, confins: { name: CONFINS_NAME, steps: CONFINS_QUESTS, road: true } };
setEnds(TALES);
export function taleLine(quest) {
  const tale = quest.tale && TALES[quest.id.split('.')[0]];
  return tale ? `${tale.name}, ${quest.tale} sur ${tale.steps.length} : ${quest.name}` : null;
}
// What a finished tale leaves in the mouth of the others, according to what was decided.
export const echoOf = (game, person) => Object.values(TALES).flatMap(({ steps }) => {
  const last = steps.at(-1); return game.townQuests.completed.includes(last.id) ? last.echo?.[person]?.[game.townQuests.choices[last.id]] || [] : [];
});
export const afterOf = (game, quest) => quest.options?.find(option => option.value === game.townQuests.choices[quest.id])?.after || quest.after;
// Something that cannot wait: so many steps from the moment it is picked up. One at a time.
export const raceLeft = (game, quest) => {
  const race = game.townQuests?.race; if (!quest?.race || race?.quest !== quest.id || game.steps < race.from) return 0;
  return Math.max(0, quest.race.steps - (game.steps - race.from));
};
// Things to light one after the other: how many are, in the right order.
export const rowLit = (game, quest) => (game.townQuests?.events.includes('row:' + quest.id) ? quest.row.order.length : game.townQuests?.row?.quest === quest.id ? game.townQuests.row.lit : 0);
// One thing against another, until the last: what is in hand, and whose turn it is to want it.
export const heldFor = (game, quest) => (game.townQuests?.events.includes('swap:' + quest.id) ? quest.swap.end : game.townQuests?.swap?.quest === quest.id ? game.townQuests.swap.held : quest.swap.start);
export function dealOf(game, quest, person) {
  const deal = quest.swap?.deals[person]; if (!deal || !game.townQuests.accepted.includes(quest.id) || game.townQuests.completed.includes(quest.id)) return null;
  const chain = [quest.swap.start]; while (chain.at(-1) !== quest.swap.end) chain.push(Object.values(quest.swap.deals).find(one => one.wants === chain.at(-1)).gives);
  return chain.indexOf(heldFor(game, quest)) <= chain.indexOf(deal.wants) ? deal : null;
}
// Said when a request leads into a dungeon.
export const LAIR_ADVICE = Object.fromEntries(ZONE_REGIONS.flatMap(lairsOf).map(region => {
  const { story, lair } = region, { from, to } = lairLevels(story.rank, lair);
  return [lairId(region), lair.name + ' : donjon conseillé aux niveaux ' + from + ' à ' + to + '.'];
}));
export const TOWN_QUEST_BY_ID = Object.fromEntries(ALL_ERRANDS.map(quest => [quest.id, quest]));
export const TOWN_QUEST_BY_GIVER = Object.fromEntries(TOWN_QUESTS.map(quest => [quest.giver, quest]));

export function newTownQuests() {
  return { accepted: [], completed: [], events: [], choices: {} };
}

// Some requests wait for others: `requires` lists them.
// `over`: only once the great story has ended.
export const questOpen = (game, quest) => (!quest.over || !!game.saga?.ending) && orderOpen(game, quest) && mateOpen(game, quest) && (quest.requires || []).every(id => game.townQuests?.completed.includes(id));

// The errand a resident is holding: the first one not done yet, else the last.
export function townQuestFor(giverId, game) {
  // Some begin with one and end with another (`ends`), once everything is done.
  const held = ALL_ERRANDS.filter(quest => (quest.ends && game && townQuestStatus(game, quest).ready ? quest.ends : quest.giver) === giverId && (!game || questOpen(game, quest)));
  if (!held.length) return null;
  const open = held.filter(quest => !game?.townQuests?.completed.includes(quest.id));
  // A tale under way comes before what the same person has to ask besides.
  return open.find(quest => game && quest.tale && quest.requires) || open[0] || held.at(-1);
}

export function recordTownEvent(game, event) {
  const state = game.townQuests;
  if (!state || !TOWN_EVENTS.has(event) || state.events.includes(event)) return false;
  state.events.push(event);
  return true;
}

export function townQuestStatus(game, quest) {
  const state = game.townQuests || newTownQuests();
  const requirements = quest.needs.map(need => [
    need.event === 'swap:' + quest.id ? `${need.label} (en main : ${quest.swap.things[heldFor(game, quest)]})` : need.event === 'race:' + quest.id && raceLeft(game, quest) ? `${need.label} (${quest.race.stops ? `étape ${game.townQuests.race.at + 1}/${quest.race.stops.length}, ` : ''}encore ${raceLeft(game, quest)} pas)` : need.event === 'row:' + quest.id ? `${need.label} (${rowLit(game, quest)}/${quest.row.order.length})` : need.ids ? `${need.label} (${need.ids.filter(id => (need.kind === 'slain' ? game.defeated : game.looted).includes(id)).length}/${need.count || need.ids.length})` : need.label,
    requirementMet(game, state, need),
  ]);
  return {
    requirements,
    ready: requirements.every(([, ok]) => ok),
    accepted: state.accepted.includes(quest.id),
    completed: state.completed.includes(quest.id),
    chosen: Object.hasOwn(state.choices, quest.id) ? state.choices[quest.id] : null,
  };
}

function requirementMet(game, state, need) {
  if (need.kind === 'item') return (game.bag[need.item] || 0) >= need.count;
  if (need.kind === 'visited') return game.visited.includes(need.area);
  if (need.kind === 'discovery') return game.campaign.discoveries.includes(need.id);
  if (need.kind === 'defeated') return game.defeated.includes(need.id);
  if (need.kind === 'slain') return need.ids.filter(id => game.defeated.includes(id)).length >= (need.count || need.ids.length);
  if (need.kind === 'looted') return (need.ids || [need.id]).every(id => game.looted.includes(id));
  if (need.kind === 'event') return state.events.includes(need.event);
  return false;
}

// All values a save may legitimately carry, used by validation.
export const TOWN_EVENTS = new Set([
  ...TOWN_QUESTS.filter(quest => quest.deliverTo).map(quest => 'deliver:' + quest.id),
  ...ALL_ERRANDS.flatMap(quest => quest.needs.filter(need => need.kind === 'event').map(need => need.event)),
]);

export const TOWN_CHOICES = Object.fromEntries(ALL_ERRANDS
  .filter(quest => quest.options)
  .map(quest => [quest.id, new Set(quest.options.map(option => option.value))]));
