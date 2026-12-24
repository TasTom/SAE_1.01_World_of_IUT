// The six ways of a traveller: what each one does in a fight, its tree, its rhythm.
// A way is chosen freely, and may be left. Pure data and small helpers; the engine
// plays the spells with the same rules as the techniques (see techniques.mjs).
import { ELEMENT_IDS } from './elements.mjs';

// Tree: three branches of five steps. Odd steps are spells, even ones are gifts.
export const STEP_LEVEL = [1, 3, 8, 20, 45], STEP_RANKS = [5, 5, 5, 5, 3];
export const SPELL_GROWTH = 0.07; // stronger by this share at each rank past the first
const s = (name, text, data, fx = 'bolt', clip = 'cast') => ({ kind: 'spell', name, text, data, fx, clip });
const d = (name, text, trait) => ({ kind: 'gift', name, text, trait });

const PATH_LIST = [
  { id: 'braisier', name: 'Braisier', plural: 'Braisiers', elements: ['feu', 'air'], cast: true, hard: 1, tint: '#ff8a3a',
    tag: 'Le feu qui monte', text: 'Une flamme en appelle une autre. Fragile, mais plus le combat dure, plus il fait chaud.',
    trait: { magic: 0.06, hp: -0.06 }, spark: { name: 'Flammèche', text: 'Une flammèche file droit' },
    gauge: { name: 'Chaleur', max: 5, text: 'Chaque sort de feu fait monter la Chaleur : +5 % de dégâts par point. À 5, le coup suivant déborde (x1,4) et tout retombe.' },
    branches: [
      { name: 'Foyer', element: 'feu', nodes: [
        s('Tison', 'Une braise lancée à la main. Elle colle : 3 tours de brûlure.', { ember: 1.12, burn: 4, share: 0.05, rest: 1 }),
        d('Souffle chaud', 'Vos sorts de feu frappent plus fort.', { feu: 0.03 }),
        s('Gerbe', 'La flamme retombe en pluie. Bien plus forte si la cible brûle déjà.', { wide: 0.5, ember: 1.05, ifBurn: 1.5, share: 0.09, rest: 3 }, 'rain'),
        d('Cendres tenaces', 'Vos brûlures mordent davantage.', { burn: 0.14 }),
        s('Brasier d\'aube', 'Tout ce que vous avez de chaleur, d\'un coup. Consomme la Chaleur : +30 % par point.', { wide: 0.7, ember: 1.3, spend: 0.3, burn: 6, share: 0.16, rest: 6 }, 'burst', 'call')] },
      { name: 'Tirage', element: 'air', nodes: [
        s('Appel d\'air', 'Vous aspirez l\'air autour de lui. Il vous en reste un peu de braise.', { ember: 1, mana: 0.07, share: 0, rest: 2 }, 'gust'),
        d('Poumons de forge', 'Plus de braise en réserve.', { mana: 0.04 }),
        s('Écran de fumée', 'Le coup annoncé passe à côté. Le vôtre, ensuite, part de nulle part.', { veil: true, aim: 1.5, share: 0.08, rest: 6 }, 'smoke'),
        d('Bon tirage', 'Vos techniques coûtent moins de braise.', { thrift: 0.04 }),
        s('Tornade de braises', 'Elle tourne, elle revient, et chaque mal qu\'il subit la nourrit.', { wide: 0.6, ember: 1, perWoe: 0.35, echo: 0.5, share: 0.14, rest: 5 }, 'gust', 'call')] },
      { name: 'Cendre', element: null, nodes: [
        s('Manteau de cendre', 'Une couche de cendre encaisse à votre place, jusqu\'à un sixième de votre vie.', { shield: 0.17, share: 0.08, rest: 6 }, 'shield', 'call'),
        d('Peau tannée', 'Plus de vie.', { hp: 0.035 }),
        s('Braise bue', 'Une flamme qui revient par la bouche : la moitié des dégâts vous soigne.', { ember: 0.9, drinks: 0.5, element: 'feu', share: 0.1, rest: 4 }, 'drain'),
        d('Feu couvert', 'Un peu de vie revient à chaque tour.', { regen: 0.004 }),
        s('Oiseau de poche', 'Un petit oiseau de feu sort de votre veste. Il vous soigne, et vos coups montent de moitié.', { heal: 0.25, might: 5, share: 0.12, rest: 11 }, 'heal', 'call')] }] },
  { id: 'passeur', name: 'Passeur', plural: 'Passeurs', elements: ['eau', 'terre'], cast: true, hard: 1, tint: '#4ab0e8',
    tag: 'L\'eau qui porte', text: 'Il tient, il soigne, il attend que la marée tourne. Le plus sûr pour un premier voyage.',
    trait: { mana: 0.08, soin: 0.1 }, spark: { name: 'Éclaboussure', text: 'Une gifle d\'eau froide' },
    gauge: { name: 'Marée', max: 3, tide: true, text: 'Trois tours de marée montante (soins +40 %), trois de marée descendante (dégâts +20 %), et cela recommence.' },
    branches: [
      { name: 'Courant', element: 'eau', nodes: [
        s('Vague', 'Une vague courte, qui va où vous la poussez.', { wide: 0.35, ember: 1.2, share: 0.05, rest: 1 }, 'wave'),
        d('Eau vive', 'Vos sorts d\'eau frappent plus fort.', { eau: 0.03 }),
        s('Contre-courant', 'La vague frappe, puis repasse : la cible est touchée encore au tour suivant.', { ember: 0.95, echo: 0.8, share: 0.1, rest: 4 }, 'wave'),
        d('Source claire', 'Un peu de braise revient à chaque tour.', { kindle: 0.005 }),
        s('Grande marée', 'Dépense TOUTE votre braise. Plus il y en a, plus la mer est haute.', { wide: 0.7, ember: 1, all: 2.5, share: 0.1, rest: 6 }, 'wave', 'call')] },
      { name: 'Vase', element: 'terre', nodes: [
        s('Vase', 'De la vase jusqu\'aux genoux. Ses coups perdent un tiers de leur force.', { wide: 0.4, ember: 0.9, weaken: 4, share: 0.07, rest: 4 }, 'mud'),
        d('Fond du lit', 'Vos sorts de terre frappent plus fort.', { terre: 0.03 }),
        s('Enlisement', 'Il ne peut plus prendre d\'élan : ses coups lourds ne sont plus que des coups.', { ember: 1, chill: 5, share: 0.1, rest: 5 }, 'mud'),
        d('Eaux troubles', 'Plus de dégâts pour chaque mal que subit la cible.', { woe: 0.025 }),
        s('Banc de sable', 'Il s\'échoue. Il perd son tour, et tout ce qu\'il subit le rend plus lourd.', { ember: 1, perWoe: 0.35, stun: true, share: 0.16, rest: 8 }, 'spikes', 'call')] },
      { name: 'Gué', element: null, nodes: [
        s('Eau claire', 'Rend un cinquième de votre vie, chasse le poison et rafistole l\'armure.', { heal: 0.2, cleanse: true, share: 0.08, rest: 4 }, 'heal', 'call'),
        d('Mains fraîches', 'Vos soins soignent davantage.', { soin: 0.07 }),
        s('Source', 'Pendant 5 tours, un peu de vie vous revient à chaque tour.', { balm: 6, share: 0.1, rest: 7 }, 'heal', 'call'),
        d('Pied sûr', 'Plus de vie.', { hp: 0.035 }),
        s('Traversée', 'Vous passez de l\'autre côté du coup : gros soin, et tout ce qui vient est réduit de moitié pendant 3 tours.', { heal: 0.32, wall: 4, share: 0.16, rest: 12 }, 'shield', 'call')] }] },
  { id: 'carrier', name: 'Carrier', plural: 'Carriers', elements: ['terre', 'feu'], cast: false, hard: 1, tint: '#c89860',
    tag: 'La pierre qui rend les coups', text: 'Il encaisse, il compte, il rend. Lent à s\'énerver ; personne ne souhaite voir la suite.',
    trait: { hp: 0.1, armor: 0.1, attack: -0.04 }, spark: { name: 'Jet de pierre', text: 'Une pierre, bien lancée' },
    gauge: { name: 'Assise', max: 5, text: 'Chaque coup reçu ou gardé donne un point d\'Assise : -4 % de dégâts subis par point. Vos plus gros sorts la dépensent.' },
    branches: [
      { name: 'Roche', element: 'terre', nodes: [
        s('Coup de pic', 'Un coup sec, juste dans la fissure. Interrompt une régénération et frappe alors bien plus fort.', { blade: 1.2, breaks: 1.5, share: 0.05, rest: 1 }, 'spikes', 'smash'),
        d('Main de carrier', 'Vos sorts de terre frappent plus fort.', { terre: 0.03 }),
        s('Éboulement', 'Tout ce que vous avez encaissé retombe. Consomme l\'Assise : +22 % par point.', { wide: 0.5, blade: 1, spend: 0.22, share: 0.09, rest: 3 }, 'spikes', 'smash'),
        d('Pierre de taille', 'Plus de défense.', { armor: 0.035 }),
        s('Montagne', 'Le sol se lève. Il perd son tour, et probablement ses chaussures.', { wide: 0.5, blade: 1.5, stun: true, share: 0.16, rest: 8 }, 'spikes', 'smash')] },
      { name: 'Four', element: 'feu', nodes: [
        s('Marteau rouge', 'L\'arme sort du four. La cible brûle 3 tours.', { blade: 1.1, burn: 4, share: 0.06, rest: 2 }, 'slash', 'smash'),
        d('Four à chaux', 'Vos sorts de feu frappent plus fort.', { feu: 0.03 }),
        s('Coulée', 'La pierre fondue suit les fentes. Bien plus forte si la cible brûle déjà.', { wide: 0.4, blade: 1.1, ifBurn: 1.5, share: 0.1, rest: 4 }, 'burst', 'smash'),
        d('Arêtes vives', 'Une part des coups reçus est renvoyée.', { thorns: 0.05 }),
        s('Four ouvert', 'On ouvre la porte, et on se met derrière. Plus fort pour chaque mal qu\'il subit.', { wide: 0.6, blade: 1.2, perWoe: 0.35, burn: 6, share: 0.15, rest: 6 }, 'burst', 'call')] },
      { name: 'Assise', element: null, nodes: [
        s('Dos rond', 'Vous encaissez un quart du coup, et vous le rendez.', { guard: 0.25, riposte: 1.3, share: 0.05, rest: 3 }, 'shield', 'guard'),
        d('Charpente', 'Plus de vie.', { hp: 0.04 }),
        s('Mur sec', 'Pendant 4 tours, les coups reçus sont réduits de moitié.', { wall: 5, share: 0.1, rest: 7 }, 'shield', 'guard'),
        d('Ne pas broncher', 'Les coups lourds font moins mal.', { calm: 0.035 }),
        s('Indéracinable', 'Une peau de pierre encaisse jusqu\'à un tiers de votre vie, et vous reprenez votre souffle.', { shield: 0.33, mana: 0.15, share: 0.1, rest: 11 }, 'shield', 'call')] }] },
  { id: 'courlis', name: 'Courlis', plural: 'Courlis', elements: ['air', 'eau'], cast: false, hard: 2, tint: '#b8f0e0',
    tag: 'Jamais deux fois le même pas', text: 'Rapide, précis, impossible à suivre. Il gagne tant qu\'il ne se répète pas.',
    trait: { attack: 0.05, hp: -0.04 }, spark: { name: 'Rafale', text: 'Une rafale courte et sèche' },
    gauge: { name: 'Cadence', max: 5, text: 'Jouer autre chose qu\'au tour précédent donne un point de Cadence : +4 % de dégâts par point. Se répéter la remet à zéro.' },
    branches: [
      { name: 'Vent', element: 'air', nodes: [
        s('Pointe vive', 'Deux piqûres avant qu\'il ait fini de lever le bras.', { past: true, blade: 1.18, hits: 2, share: 0.05, rest: 1 }, 'slash', 'thrust'),
        d('Plume au vent', 'Vos sorts d\'air frappent plus fort.', { air: 0.03 }),
        s('Contretemps', 'Vous frappez dans le silence entre deux gestes. Plus fort pour chaque mal qu\'il subit.', { past: true, blade: 1, perWoe: 0.35, hits: 3, share: 0.09, rest: 3 }, 'gust', 'slash'),
        d('Premier envol', 'Votre premier coup porte davantage.', { opener: 0.07 }),
        s('Mille plumes', 'On ne compte plus. Consomme la Cadence : +30 % par point.', { wide: 0.5, blade: 1.1, spend: 0.3, hits: 6, share: 0.15, rest: 6 }, 'gust', 'slash')] },
      { name: 'Embrun', element: 'eau', nodes: [
        s('Taille d\'embrun', 'Une coupure fine et salée. Elle saigne 4 tours.', { blade: 1, bleed: 5, share: 0.06, rest: 3 }, 'slash', 'slash'),
        d('Sel des marées', 'Vos sorts d\'eau frappent plus fort.', { eau: 0.03 }),
        s('Reflux', 'Vous frappez en reculant. Un peu de braise vous suit.', { blade: 1, mana: 0.1, guard: 0.6, share: 0, rest: 4 }, 'wave', 'slash'),
        d('Coupures nettes', 'Vos plaies saignent davantage.', { bleed: 0.14 }),
        s('Fil de givre', 'La lame gèle en route. Ses coups lourds ne sont plus que des coups pendant 4 tours.', { blade: 1.45, chill: 5, share: 0.13, rest: 6 }, 'slash', 'thrust')] },
      { name: 'Esquive', element: null, nodes: [
        s('Pas de côté', 'Le coup annoncé passe à côté, avec tout ce qu\'il apporte.', { veil: true, share: 0.08, rest: 4 }, 'smoke', 'guard'),
        d('Coup de grâce', 'Plus de dégâts quand la cible est presque à terre.', { finish: 0.06 }),
        s('Œil clair', 'Votre prochain coup est doublé, et vous lisez ses deux intentions suivantes.', { aim: 2.1, sight: 3, share: 0.04, rest: 4 }, 'aura', 'call'),
        d('Poignet souple', 'Plus d\'attaque.', { attack: 0.02 }),
        s('Tourbillon', 'Vous n\'êtes plus là. Puis vous êtes derrière : le coup suivant est presque triple.', { veil: true, aim: 2.6, share: 0.12, rest: 9 }, 'gust', 'call')] }] },
  { id: 'ronceur', name: 'Ronceur', plural: 'Ronceurs', elements: ['terre', 'feu'], cast: false, hard: 3, tint: '#d04858',
    tag: 'La plaie qui rend fort', text: 'Il paie en vie ce que les autres paient en braise. Au bord du gouffre, il est terrible.',
    trait: { leech: 0.02, armor: -0.06 }, spark: { name: 'Épine', text: 'Une épine part de votre paume' },
    gauge: { name: 'Soif', max: 5, thirst: true, text: 'Moins il vous reste de vie, plus la Soif monte : +6 % de dégâts par point.' },
    branches: [
      { name: 'Épine', element: 'terre', nodes: [
        s('Ronce', 'Un coup qui accroche. La plaie saigne 4 tours.', { blade: 1.1, bleed: 5, share: 0.05, rest: 2 }, 'spikes', 'slash'),
        d('Jardin mal tenu', 'Vos sorts de terre frappent plus fort.', { terre: 0.03 }),
        s('Arracher', 'Vous tirez sur la ronce : chaque tour de saignement restant devient des dégâts.', { blade: 1, needs: 'bleed', spends: 0.35, share: 0.08, rest: 3 }, 'slash', 'slash'),
        d('Barbelures', 'Une part des coups reçus est renvoyée.', { thorns: 0.06 }),
        s('Roncier', 'Il en pousse partout. Plus fort pour chaque mal qu\'il subit, et cela saigne.', { wide: 0.6, blade: 1.1, perWoe: 0.4, bleed: 6, share: 0.14, rest: 5 }, 'spikes', 'call')] },
      { name: 'Fièvre', element: 'feu', nodes: [
        s('Sang chaud', 'Vous donnez un peu de vie. Lui en perd beaucoup plus.', { blade: 1.45, pays: 0.04, share: 0, rest: 1 }, 'slash', 'slash'),
        d('Température', 'Vos sorts de feu frappent plus fort.', { feu: 0.03 }),
        s('Coup de fièvre', 'Vous payez en vie : vos dégâts montent de moitié pendant 4 tours.', { might: 5, pays: 0.07, share: 0.03, rest: 7 }, 'aura', 'call'),
        d('Gorge sèche', 'Une part des dégâts vous revient en vie.', { leech: 0.008 }),
        s('Dernier carré', 'Plus votre vie est basse, plus le coup est fort.', { blade: 1.2, despair: 1.9, share: 0.12, rest: 5 }, 'burst', 'smash')] },
      { name: 'Sève', element: null, nodes: [
        s('Sangsue', 'Plus de la moitié des dégâts vous revient en vie.', { blade: 0.85, drinks: 0.6, element: 'terre', share: 0.08, rest: 4 }, 'drain', 'slash'),
        d('Sève lente', 'Un peu de vie revient à chaque tour.', { regen: 0.004 }),
        s('Écorce', 'Une écorce encaisse à votre place, jusqu\'à un cinquième de votre vie.', { shield: 0.2, share: 0.08, rest: 6 }, 'shield', 'guard'),
        d('Racines', 'Plus de vie.', { hp: 0.035 }),
        s('Repousse', 'On vous croyait coupé. Rend plus d\'un tiers de votre vie et chasse le poison.', { heal: 0.38, cleanse: true, share: 0.12, rest: 11 }, 'heal', 'call')] }] },
  { id: 'horloger', name: 'Horloger', plural: 'Horlogers', elements: ['air', 'eau'], cast: true, hard: 3, tint: '#c8a8ff',
    tag: 'Ce qui arrive au bon moment', text: 'Il pose, il attend, et tout sonne en même temps. Pour qui aime prévoir trois tours d\'avance.',
    trait: { mana: 0.06, kindle: 0.005 }, spark: { name: 'Déclic', text: 'Quelque chose se déclenche derrière lui' },
    gauge: { name: 'Aiguille', max: 4, clock: true, text: 'Tous les quatre tours, midi sonne : ce tour-là, vos sorts ne coûtent rien et frappent un quart plus fort.' },
    branches: [
      { name: 'Ressort', element: 'air', nodes: [
        s('Tic', 'Un ressort qui se détend, exactement là où il est.', { ember: 1.2, share: 0.05, rest: 1 }),
        d('Mécanique fine', 'Vos sorts d\'air frappent plus fort.', { air: 0.03 }),
        s('Retardement', 'Rien ne se passe. Trois tours plus tard, si.', { wide: 0.6, plant: 2.6, delay: 3, share: 0.1, rest: 4 }, 'seed'),
        d('Patience', 'Plus de dégâts juste après une garde.', { patience: 0.06 }),
        s('Douze coups', 'Faible au premier tour, terrible au quatrième. Puis l\'heure recommence.', { wide: 0.5, ember: 1, season: [0.9, 1.3, 1.8, 2.8], share: 0.12, rest: 3 }, 'burst', 'call')] },
      { name: 'Clepsydre', element: 'eau', nodes: [
        s('Goutte à goutte', 'Une goutte maintenant, une autre plus tard.', { ember: 0.95, echo: 0.6, share: 0.06, rest: 2 }, 'wave'),
        d('Eau comptée', 'Vos sorts d\'eau frappent plus fort.', { eau: 0.03 }),
        s('Seconde gelée', 'Ses coups lourds gèlent, et les autres faiblissent.', { wide: 0.4, ember: 0.9, chill: 4, weaken: 4, share: 0.1, rest: 6 }, 'spikes'),
        d('Rien ne se perd', 'Vos techniques coûtent moins de braise.', { thrift: 0.04 }),
        s('Minute volée', 'Il perd son tour. Vous, vous en gagnez un peu de braise.', { wide: 0.3, ember: 0.8, stun: true, mana: 0.15, share: 0.06, rest: 9 }, 'aura', 'call')] },
      { name: 'Remontoir', element: null, nodes: [
        s('Avance', 'Vous gardez à moitié. La technique suivante ne coûte rien et n\'a pas besoin de repos.', { guard: 0.5, free: true, share: 0.06, rest: 5 }, 'aura', 'guard'),
        d('Grand ressort', 'Plus de braise en réserve.', { mana: 0.04 }),
        s('Retour en arrière', 'Le dernier coup reçu n\'a presque pas eu lieu.', { patch: 0.95, heal: 0.06, guard: 0.7, share: 0.08, rest: 4 }, 'heal', 'call'),
        d('Boîtier solide', 'Plus de vie.', { hp: 0.035 }),
        s('Minuit', 'Toutes vos techniques sont prêtes, et vos dégâts montent de moitié pendant 3 tours.', { refresh: true, might: 4, share: 0.08, rest: 14 }, 'aura', 'call')] }] },
];

export const PATHS = PATH_LIST.map(path => ({ ...path, branches: path.branches.map((branch, b) => ({ ...branch, nodes: branch.nodes.map((node, step) => {
  const id = `${path.id}.${'abc'[b]}${step + 1}`, element = node.data?.element ?? branch.element;
  return { ...node, id, path: path.id, branch: b, step, level: STEP_LEVEL[step], ranks: STEP_RANKS[step], element,
    ...(node.kind === 'spell' ? { spell: { ...node.data, id, name: node.name, text: node.text, element, fx: node.fx, clip: node.clip, school: node.data.blade ? 'blade' : node.data.ember || node.data.plant ? 'ember' : 'guard', learn: { node: id } } } : {}) };
}) })) }));
export const PATH_BY_ID = Object.fromEntries(PATHS.map(path => [path.id, path]));
export const NODES = PATHS.flatMap(path => path.branches.flatMap(branch => branch.nodes));
export const NODE_BY_ID = Object.fromEntries(NODES.map(node => [node.id, node]));
export const SPELLS = NODES.filter(node => node.spell).map(node => node.spell);

// --- Points -----------------------------------------------------------------------
// One point of the tree at each level up to ten, then every fifth. One of affinity at
// every level: an element, or the body.
export const treePoints = level => Math.min(level, 10) + Math.floor(Math.max(0, level - 10) / 5);
export const giftPoints = level => level - 1;
export const AFFINITIES = [...ELEMENT_IDS, 'corps'];
export const AFFINITY_MAX = 100, PER_POINT = 0.003, HELD_PER_POINT = 0.0015, BODY_PER_POINT = 0.0025;
export const newPath = id => ({ id, ranks: {}, points: Object.fromEntries(AFFINITIES.map(a => [a, 0])) });
export const pathOf = game => (game.path ? PATH_BY_ID[game.path.id] : null);
const total = table => Object.values(table).reduce((a, b) => a + b, 0);
export const treeLeft = game => (game.path ? treePoints(game.player.level) - total(game.path.ranks) : 0);
export const giftsLeft = game => (game.path ? giftPoints(game.player.level) - total(game.path.points) : 0);
export const rankIn = (game, node) => game.path?.ranks[node] || 0;
// Why a node cannot be raised now; '' when it can.
export function closedNode(game, node) {
  if (game.path?.id !== node.path) return 'autre voie';
  if (rankIn(game, node.id) >= node.ranks) return 'complet';
  if (game.player.level < node.level) return 'niveau ' + node.level;
  if (node.step && !rankIn(game, `${node.path}.${'abc'[node.branch]}${node.step}`)) return 'étape d\'avant';
  return treeLeft(game) < 1 ? 'aucun point' : '';
}
export function raiseNode(game, id) {
  const node = NODE_BY_ID[id];
  if (!node || closedNode(game, node)) return false;
  game.path.ranks[id] = rankIn(game, id) + 1; return true;
}
export function raiseAffinity(game, id, count = 1) {
  if (!game.path || !AFFINITIES.includes(id)) return false;
  const given = Math.min(count, giftsLeft(game), AFFINITY_MAX - game.path.points[id]);
  if (given < 1) return false;
  game.path.points[id] += given; return true;
}
export const forgetPrice = game => (game.player.level < 10 ? 0 : game.player.level * 12);

/** Everything the way gives without being asked: its nature, its gifts, the body. */
export function pathTraits(game) {
  const path = pathOf(game); if (!path) return [];
  const { ranks, points } = game.path;
  return [path.trait, ...path.branches.flatMap(b => b.nodes).filter(n => n.trait && ranks[n.id]).map(n => Object.fromEntries(Object.entries(n.trait).map(([k, v]) => [k, v * ranks[n.id]]))),
    { hp: points.corps * BODY_PER_POINT, ...Object.fromEntries(ELEMENT_IDS.map(e => [e, points[e] * PER_POINT])) }];
}
export const heldBy = (game, element) => (game.path && element ? game.path.points[element] * HELD_PER_POINT : 0);

// A reasonable use of the points, for whoever would rather walk than count.
export function advise(game) {
  const path = pathOf(game); if (!path) return 0;
  const order = [[0, 0, 1], [2, 0, 1], [1, 0, 1], [0, 1, 2], [0, 2, 3], [2, 1, 2], [2, 2, 1], [0, 0, 3], [0, 3, 2], [0, 4, 3], [2, 3, 2], [2, 4, 1], [1, 1, 2], [1, 2, 2], [0, 0, 5], [0, 2, 5], [0, 1, 5], [1, 3, 1], [1, 4, 2], [0, 3, 5], [2, 1, 5], [2, 4, 3], [2, 2, 5], [2, 3, 5], [2, 0, 5], [1, 4, 3], [1, 0, 5], [1, 2, 5], [1, 1, 5], [1, 3, 5]];
  let spent = 0;
  for (let found = true; found;) { found = false; for (const [b, step, upTo] of order) { const node = path.branches[b].nodes[step]; if (rankIn(game, node.id) < upTo && raiseNode(game, node.id)) { spent++; found = true; break; } } }
  const [main, second] = path.elements;
  // Two points for the main element, one for the body; the second element afterwards.
  while (giftsLeft(game) > 0) { const { points } = game.path; const to = points[main] < AFFINITY_MAX && points[main] <= points.corps * 2 ? main : points.corps < AFFINITY_MAX && points.corps <= points[main] ? 'corps' : points[main] < AFFINITY_MAX ? main : points[second] < AFFINITY_MAX ? second : points.corps < AFFINITY_MAX ? 'corps' : AFFINITIES.find(a => points[a] < AFFINITY_MAX); if (!to || !raiseAffinity(game, to)) break; spent++; }
  return spent;
}
