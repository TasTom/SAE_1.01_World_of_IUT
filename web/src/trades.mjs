// The six trades: two that gather, four that make. Pure data and rules, plus where
// things grow. What happens in the game: trades-play.mjs. Notes: docs/TRADES.md.
import { ALL_REGIONS, REGION_BY_ID } from './campaign-content.mjs';
import { priceAt, regionBand } from './region-balance.mjs';
import { given } from './almanac/calendar.mjs';

export const TRADE_MAX = 100;
export const TRADES = [
  { id: 'cueillette', name: 'Cueillette', who: 'cueilleur', gather: true, verb: 'Cueillir', tint: '#9fd97a', text: 'Ce qui pousse : bois, plantes, mousses. On coupe au-dessus du nœud, et on dit merci.' },
  { id: 'mine', name: 'Mine', who: 'mineur', gather: true, verb: 'Extraire', tint: '#e0a868', text: 'Ce qui dort dans la pierre : minerais, sels, cristaux. On tape à côté, jamais dessus.' },
  { id: 'forge', name: 'Forge', who: 'forgeron', verb: 'Forger', tint: '#ff9a50', text: 'Les armes. Le métal dit quand il est prêt ; il faut seulement se taire à ce moment-là.' },
  { id: 'couture', name: 'Couture', who: 'tailleur', verb: 'Coudre', tint: '#e58aa8', text: 'Les armures. Mesurer deux fois, couper une fois, porter longtemps.' },
  { id: 'bijou', name: 'Bijouterie', who: 'bijoutier', verb: 'Sertir', tint: '#f0d070', text: 'Les anneaux et les talismans des panoplies. C\'est petit, et cela tient tout le reste.' },
  { id: 'alchimie', name: 'Alchimie', who: 'alchimiste', verb: 'Distiller', tint: '#b89af0', text: 'Les élixirs. Goûter est déconseillé, et pourtant c\'est la seule méthode.' },
];
export const TRADE_BY_ID = Object.fromEntries(TRADES.map(trade => [trade.id, trade]));
export const newTrades = () => ({ xp: Object.fromEntries(TRADES.map(trade => [trade.id, 0])), picked: {} });

// From one level to the next: 14 at first, 210 at the end.
export const tradeStep = level => 12 + 2 * level;
const FLOORS = [0]; for (let level = 1; level < TRADE_MAX; level++) FLOORS.push(FLOORS[level - 1] + tradeStep(level));
export const TRADE_XP_MAX = FLOORS[TRADE_MAX - 1];
export const levelFor = xp => FLOORS.findLastIndex(floor => xp >= floor) + 1;
export const tradeLevel = (game, id) => levelFor(game.trades.xp[id]);
export function tradeState(game, id) {
  const xp = game.trades.xp[id], level = levelFor(xp);
  return { level, now: xp - FLOORS[level - 1], next: level === TRADE_MAX ? 0 : tradeStep(level) };
}
// A country teaches a little more than it asks, then one has to go further.
export const AHEAD = 12;
export const topAt = rank => Math.min(TRADE_MAX, needAt(rank) + AHEAD);
// One gesture teaches two levels at most, and never more than its country knows.
export const lessonOf = (xp, amount, rank) => Math.max(0, Math.min(amount, FLOORS[Math.min(topAt(rank), levelFor(xp) + 2) - 1] - xp));

// The level the finest things of a country ask for. Everything else is open to anyone.
export const needAt = rank => Math.min(TRADE_MAX, Math.max(1, rank * 5));
export const WORTH = { common: rank => 10 + 8 * rank, fine: rank => 16 + 13 * rank, order: rank => 22 + 17 * rank, piece: rank => 60 + 50 * rank, elixir: rank => 12 + 9 * rank };
export const pickOf = (level, fine) => (fine ? 1 + Math.floor(level / 40) : 2 + Math.floor(level / 25));
// A trade well known wastes nothing: half a percent of the gold per level.
export const madeFor = (gold, level) => Math.ceil(gold * (1 - level / 200));
export const flasksOf = level => 1 + Math.floor(level / 34);
export const tradeOfKind = kind => ({ weapon: 'forge', armor: 'couture', ring: 'bijou', charm: 'bijou', consumable: 'alchimie' })[kind];

// Each country gives one thing to those who gather and one to those who dig. The first
// is its old material; the second, finer, only comes to a practised hand.
const fine = (trade, grows, name, text) => ({ trade, grows, name, text });
const LANDS = {
  valombre: ['cueillette', 'Touffe argentée', fine('mine', 'Un caillou tiède', 'Pierre de braise', 'Tiède au creux de la main, même en hiver. À Clairval, on en met une dans chaque berceau.')],
  fen: ['cueillette', 'Souche de saule noir', fine('mine', 'Un trou qui fait des bulles', 'Perle de vase', 'Le marais met cent ans à en faire une. Il n\'aime pas qu\'on les compte.')],
  peaks: ['mine', 'Veine de cuivre', fine('cueillette', 'Une fleur dans la suie', 'Edelweiss de suie', 'Noire dehors, blanche dedans. Les mineurs s\'en offrent pour demander pardon.')],
  coast: ['mine', 'Tessons roulés', fine('cueillette', 'Une touffe salée', 'Perce-pierre', 'Elle pousse où la vague arrive juste. Jamais plus haut, jamais plus bas.')],
  dunes: ['mine', 'Sable fondu', fine('cueillette', 'Un figuier de l\'ombre', 'Figue d\'ombre', 'Elle ne mûrit que là où personne ne l\'a vue. Fermez les yeux en la cueillant.')],
  frost: ['mine', 'Aiguilles de givre', fine('cueillette', 'Une clochette sous la neige', 'Perce-neige bleu', 'Le premier du printemps. Chaque année, il croit s\'être trompé de jour.')],
  wild: ['cueillette', 'Écorce tombée', fine('mine', 'Une larme durcie', 'Ambre de géant', 'Un arbre a pleuré là. Il y a une abeille dedans, qui a l\'air d\'aller bien.')],
  ash: ['mine', 'Coulée figée', fine('cueillette', 'Une mousse qui crépite', 'Mousse d\'étincelle', 'Elle brûle depuis toujours et n\'a jamais consommé que sa mauvaise humeur.')],
  veil: ['mine', 'Roche qui résonne', fine('cueillette', 'Un lichen qui fredonne', 'Lichen chanteur', 'Il connaît une seule chanson, et la reprend chaque fois un peu plus juste.')],
  moor: ['mine', 'Banc de tourbe', fine('cueillette', 'Une bruyère sans couleur', 'Bruyère blanche', 'Une pour mille mauves. On la garde sur soi, pour les jours où il faut être celle-là.')],
  gold: ['cueillette', 'Gerbe oubliée', fine('mine', 'Un sillon qui brille', 'Pépite des sillons', 'La charrue l\'a sortie, le laboureur l\'a remise. Il ne semait pas cela.')],
  bone: ['mine', 'Côte fendue', fine('cueillette', 'Une fleur entre deux os', 'Asphodèle', 'Elle ne pousse pas sur les morts. Elle pousse à côté, pour leur faire la conversation.')],
  spore: ['cueillette', 'Rond de chapeaux', fine('mine', 'Une pierre creuse', 'Géode à deux lueurs', 'Bleue d\'un côté, violette de l\'autre. Elle change d\'avis quand on la tourne.')],
  rust: ['cueillette', 'Tas de feuilles', fine('mine', 'Une veine sous les racines', 'Grenat d\'automne', 'Un soir d\'octobre, tombé par terre et resté là. Il est encore chaud.')],
  reef: ['cueillette', 'Bouquet de corail', fine('mine', 'Un coquillage fermé', 'Nacre noire', 'La mer est partie sans elle. Elle garde la marée en mémoire, et elle est à l\'heure.')],
  hour: ['mine', 'Mécanisme démonté', fine('cueillette', 'Un lierre très ponctuel', 'Lierre d\'horloge', 'Il gagne une feuille à chaque heure. Ici, il attend la prochaine depuis longtemps.')],
  quilt: ['cueillette', 'Bobine perdue', fine('mine', 'Quelque chose sous l\'ourlet', 'Bouton de jais', 'Il manque à un manteau, quelque part. Le manteau s\'en est remis.')],
  ink: ['mine', 'Croûte d\'encre', fine('cueillette', 'Un roseau taillé', 'Roseau à plumes', 'Il pousse déjà taillé. Le premier trait est toujours de lui.')],
  feast: ['mine', 'Pan de salière', fine('cueillette', 'Trois fils rouges', 'Safran de nappe', 'Un brin suffit pour une marmite de géant. Les cuisiniers en rêvent la nuit.')],
  mimic: ['mine', 'Talus d\'argile', fine('cueillette', 'Un trèfle qui en fait trop', 'Trèfle à cinq feuilles', 'On lui avait dit que quatre portait bonheur. Elle a voulu bien faire.')],
  lune: ['mine', 'Pointe cassée', fine('cueillette', 'Une fleur qui regarde en bas', 'Tournelune', 'Elle suivait la lune, toutes les nuits. Depuis qu\'elle est par terre, elle a un torticolis et elle est heureuse.')],
  cache: ['mine', 'Trou à billes', fine('cueillette', 'Une clochette qui se tait', 'Muguet de cachette', 'Il fleurit derrière les meubles. On le trouve à l\'odeur, et on fait semblant de ne pas l\'avoir vu.')],
  quai: ['cueillette', 'Coquelicots entre deux traverses', fine('mine', 'Un éclat sous le charbon', 'Escarbille bleue', 'Elle a sauté du foyer un matin, à huit heures onze. Elle attend la minute suivante pour s\'éteindre.')],
  murmure: ['cueillette', 'Tilleul en chaussettes', fine('mine', 'Une pierre qui absorbe les pas', 'Silence taillé', 'On le tient à la lumière et l\'on cesse de parler. À l\'intérieur, il neige très lentement.')],
  housse: ['cueillette', 'Naphtaline sous un coussin', fine('mine', 'Un bouton sous une latte', 'Bouton de nacre', 'Tombé d\'une chemise que l\'on n\'a jamais mise. Il attend encore sa boutonnière.')],
  savoir: ['cueillette', 'Une étiquette sous un caillou', fine('mine', 'Un point sous une pierre', 'Point de bronze', 'Il a été fondu pour la fin d\'une phrase que personne n\'a dite. Il pèse plus lourd qu\'il n\'en a l\'air.')],
  bravo: ['cueillette', 'Une cocarde prise dans les ronces', fine('mine', 'Un pion dans la terre', 'Pion de laiton', 'Le seul pion qu\'on ait oublié en chemin. Il n\'est pas arrivé : on peut encore jouer avec.')],
  accord: ['cueillette', 'Une ortie têtue', fine('mine', 'Une pierre de mauvaise foi', 'Caillou contrariant', 'Posé sur une table penchée, il roule vers le haut. Les enfants du pays le trouvent admirable.')],
  coque: ['cueillette', 'Un cerneau tombé d\'une fente', fine('mine', 'Une pierre avec une veine blanche', 'Caillou veiné', 'Une ligne claire en fait le tour. Un tailleur dirait qu\'il n\'attend qu\'un petit coup au bon endroit. Personne ne veut le donner.')],
  seuil: ['mine', 'Un gond rouillé dans l\'herbe', fine('cueillette', 'Une clématite sur un montant', 'Clématite de porche', 'Elle s\'enroulait autour d\'une porte qui fermait. Elle continue autour d\'une porte qui ne ferme plus, et ne voit pas la différence.')],
  craie: ['cueillette', 'Un bouquet qui n\'a pas fané', fine('mine', 'Une veine d\'ardoise neuve', 'Ardoise jamais écrite', 'Tirée de sous la colline. Personne n\'a encore rien dit dessus, et cela se sent.')],
  franc: ['cueillette', 'Une brassée de marguerites effeuillées', fine('mine', 'Une veine de quartz clair', 'Quartz sans défaut', 'Rien à cacher : on voit la main au travers. Les bijoutiers du pays le montent tel quel, et le précisent.')],
  appel: ['cueillette', 'Un brin de myosotis', fine('mine', 'Une pierre gravée à moitié', 'Caillou à prénom', 'On devine un début de lettre. Les graveurs du pays la laissent comme ça, au cas où.')],
  rebours: ['mine', 'Croûte de sel revenue', fine('cueillette', 'Un épi qui remonte en graine', 'Blé d\'avant-hier', 'Il a déjà été moissonné, moulu, pétri et mangé. Il est revenu. On n\'ose pas recommencer tout de suite.')],
};
export const COUNTRIES = [{ id: 'valombre', name: 'Valombre', town: 'Clairval', rank: 0, wild: 'forest', material: 'moonleaf' },
  ...ALL_REGIONS.map(r => ({ id: r.id, name: r.name, town: r.town, rank: r.rank, wild: r.id + '.wild', material: r.id + '.material' }))]
  .map(land => { const [trade, grows, best] = LANDS[land.id]; return { ...land, trade, grows, fine: { ...best, id: land.id + '.fine' }, need: needAt(land.rank) }; });
export const COUNTRY_BY_ID = Object.fromEntries(COUNTRIES.map(land => [land.id, land]));
export const FINE_ITEMS = Object.fromEntries(COUNTRIES.map(land => [land.fine.id, { name: land.fine.name, kind: 'material', art: [], description: land.fine.text }]));

// --- What the workshops ask for, and what they know how to make --------------------
export const MAKERS = TRADES.filter(trade => !trade.gather);
export const ORDER_COST = 3;
const ORDERS = { forge: 'des clous, des gonds, une lame à redresser', couture: 'douze ourlets et une manche', bijou: 'un fermoir, et la chaîne qui va avec', alchimie: 'du sirop pour la toux de tout le monde' };
export const orderText = trade => ORDERS[trade];
// Never worth what the same materials cost at the market: an order is work, not trade.
export const orderPay = (game, land) => Math.round(priceAt(12, Math.min(game.player.level, land.rank ? regionBand(land.rank).to : 10)) * 0.5);

// One jewel of each country's set can be made where it comes from.
const JEWELS = { fen: 'etain', peaks: 'battant', coast: 'medaille', dunes: 'verrier', frost: 'bourgeon', wild: 'alveole', ash: 'parjure', veil: 'souffleur', moor: 'bouillotte', gold: 'gerbe', bone: 'osselet', spore: 'filtre',
  rust: 'feuille', reef: 'coquillage', hour: 'remontoir', quilt: 'de', ink: 'buvard', feast: 'rond', mimic: 'empreinte', lune: 'planete', cache: 'tringle', quai: 'rondelle', murmure: 'sansbille', rebours: 'alliancepate', housse: 'ecrin', savoir: 'loupe', bravo: 'dernier', accord: 'entetement', coque: 'felure', seuil: 'trousseau', craie: 'trombone', franc: 'promesse', appel: 'chevaliere' };
export const PIECES = Object.fromEntries(Object.entries(JEWELS).map(([region, item]) => [item, { item, trade: 'bijou', region, need: needAt(REGION_BY_ID[region].rank), rank: REGION_BY_ID[region].rank,
  cost: { [region + '.material']: 5, [region + '.fine']: 3 }, gold: 60 + 45 * REGION_BY_ID[region].rank }]));
// A round of elixirs from the finest plant or stone of the country.
export const BATCH = 2;
export const batchOf = land => ({ trade: 'alchimie', need: land.need, rank: land.rank, cost: { [land.material]: 2, [land.fine.id]: 1 }, gold: 0 });
// The best a workshop can do: one step beyond what it sells, for a master's hand.
export const MASTER_FINE = 2;

// --- The four masterpieces -----------------------------------------------------------
export const MASTER_NEED = 90, MASTER_GOLD = 6000, MASTER_RANK = 20;
const master = (item, trade, region, lands) => ({ item, trade, region, need: MASTER_NEED, rank: 18, master: true, gold: MASTER_GOLD, cost: Object.fromEntries(lands.map(id => [id + '.fine', 3])) });
export const MASTERPIECES = [
  master('oeuvre.lame', 'forge', 'peaks', ['valombre', 'peaks', 'gold', 'rust', 'quai', 'hour', 'savoir', 'bravo', 'accord']),
  master('oeuvre.habit', 'couture', 'quilt', ['quilt', 'coast', 'moor', 'bone', 'ink', 'mimic', 'rebours', 'seuil', 'craie', 'franc', 'appel']),
  master('oeuvre.anneau', 'bijou', 'veil', ['fen', 'wild', 'cache', 'veil', 'reef', 'dunes', 'housse']),
  master('oeuvre.fiole', 'alchimie', 'spore', ['frost', 'spore', 'feast', 'ash', 'lune', 'murmure', 'coque']),
];
export const MASTER_ARMS = [
  { id: 'oeuvre.lame', kind: 'weapon', name: 'La Lame sans signature', text: 'Vous avez cherché où signer. Ce n\'était plus la peine.', trait: { opener: 0.2, attack: 0.05 } },
  { id: 'oeuvre.habit', kind: 'armor', name: 'L\'Habit du tour de Kavok', text: 'Une pièce de chaque pays, et pas une couture qui dépasse.', trait: { armor: 0.06, calm: 0.08 } },
];
for (const one of MASTERPIECES) PIECES[one.item] = one;
export const madeAt = region => Object.values(PIECES).filter(piece => piece.region === region);
export const lacking = (game, piece) => Object.entries(piece.cost).filter(([item, count]) => (game.bag[item] || 0) < count);

// --- Where things grow ----------------------------------------------------------------
export const COMMON_SPOTS = 8, FINE_SPOTS = 6;
// The hero's own steps are the clock: what was gathered is back after a long walk.
export const REGROWTH = 1500;
export const CROPS = {};
export const isResting = (game, id) => Object.hasOwn(game.trades.picked, id) && game.steps - game.trades.picked[id] < REGROWTH / (given(game, 'grow') || 1);
const BARE = new Set(['path', 'wood', 'slate']);
const chance = seed => { let n = seed; return () => { n = Math.imul(n ^ n >>> 15, 2246822519) + 0x9e3779b9 | 0; const t = Math.imul(n ^ n >>> 13, 3266489917); return ((t ^ t >>> 16) >>> 0) / 4294967296; }; };

// Everything else already stands: these take the free ground that is left, far apart,
// always where one can walk from an entrance.
export function sowCrops(world) {
  for (const land of COUNTRIES) {
    const area = world[land.wild], { width, height } = area, open = (x, y) => area.blocked[y]?.[x] === false;
    const everyone = [...area.entities, ...(area.doors || []), ...(area.folk || []), ...(area.crew || [])];
    const known = new Uint8Array(width * height), queue = [];
    const visit = (x, y) => { if (open(x, y) && !known[y * width + x]) { known[y * width + x] = 1; queue.push([x, y]); } };
    for (const e of area.entities) if (e.type === 'portal') { visit(e.x, e.y); for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) visit(e.x + i, e.y + j); }
    for (let i = 0; i < queue.length; i++) { const [x, y] = queue[i]; visit(x + 1, y); visit(x - 1, y); visit(x, y + 1); visit(x, y - 1); }
    const roll = chance(7919 * (land.rank + 3)), pool = queue.filter(([x, y]) => !BARE.has(area.colors[y][x]) && open(x + 1, y) && open(x - 1, y) && open(x, y + 1) && open(x, y - 1)
      && !everyone.some(e => Math.abs(e.x - x) < 4 && Math.abs(e.y - y) < 4)).map(cell => ({ cell, at: roll() })).sort((a, b) => a.at - b.at).map(entry => entry.cell);
    const total = COMMON_SPOTS + FINE_SPOTS, taken = [];
    // The farther apart the better, as far as the country allows.
    for (let gap = Math.sqrt(width * height / total); taken.length < total && gap > 6; gap *= 0.85) for (const cell of pool) {
      if (taken.length === total) break;
      if (taken.every(other => Math.hypot(other[0] - cell[0], other[1] - cell[1]) >= gap)) taken.push(cell);
    }
    if (taken.length < total) throw new Error('Pas assez de place pour la récolte : ' + area.id);
    taken.map(cell => ({ cell, at: roll() })).sort((a, b) => a.at - b.at).forEach(({ cell: [x, y] }, i) => {
      const best = i >= COMMON_SPOTS, id = `recolte.${land.id}.${i + 1}`;
      const crop = CROPS[id] = { id, x, y, type: 'crop', glyph: '!', name: best ? land.fine.grows : land.grows, land: land.id, fine: best, item: best ? land.fine.id : land.material, trade: best ? land.fine.trade : land.trade, need: best ? land.need : 1 };
      (area.crew ??= []).push(crop);
    });
  }
}

export function validateTrades(raw = newTrades(), steps, requireValue) {
  const whole = (value, max) => Number.isInteger(value) && value >= 0 && value <= max, plain = value => !!value && typeof value === 'object' && !Array.isArray(value);
  requireValue(plain(raw) && plain(raw.xp) && plain(raw.picked) && Object.keys(raw.xp).every(id => TRADE_BY_ID[id]) && TRADES.every(({ id }) => whole(raw.xp[id], TRADE_XP_MAX))
    && Object.entries(raw.picked).every(([id, at]) => Object.hasOwn(CROPS, id) && whole(at, steps)), 'Métiers invalides.');
  // What has grown back since needs no memory.
  return { xp: { ...newTrades().xp, ...raw.xp }, picked: Object.fromEntries(Object.entries(raw.picked).filter(([, at]) => steps - at < REGROWTH)) };
}
