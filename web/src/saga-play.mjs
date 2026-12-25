// What the great story does in the game: the ferryman, the mirror maker of the
// Court, the last talk with Kovak, the contract board. Same contract as
// campaign.mjs: null means "not mine".
import { WORLD } from './world.mjs';
import { ISLES_PLAYED, ISLE_ERRANDS } from './isles/index.mjs';
import { HALLS, hallId, hallLevels, hallRank } from './court.mjs';
import { embers, EMBERS, SCENE_BY_ID, sceneNow, ENDINGS, DEBT } from './saga.mjs';
import { boardOpen, refreshBoard, bountyLines, payBounty, progressOf, countOf } from './bounties.mjs';

export const HOME_PORT = 'coast.town';
const PACT_NAMES = { life: 'le pacte de la fatigue', hand: 'le pacte du doute', road: 'le dernier contrat' };
const hallsSeen = game => HALLS.map((_, i) => i + 1).filter(n => game.visited.includes(hallId(n)));

function ferry(game, e, { open }) {
  const here = WORLD[game.area], known = embers(game);
  const isles = ISLES_PLAYED.filter(isle => isle.id !== here.isle && (isle.id !== 'cursed' || known === EMBERS.length));
  const text = here.isle === 'cursed' ? ['Marin est resté dans la barque, le col relevé. "On rentre ?" demande-t-il, trop vite.', '"Moi, je peux attendre. Mais la barque, elle a peur."']
    : here.isle ? ['Marin vide la barque avec une casserole. "Fini de visiter ? Prenez votre temps. Enfin. La marée, elle, prend le sien."']
      : ['Un homme sec, très long, est assis sur une bitte d\'amarrage, avec un chapeau qui a vu des choses.', '"Marin, passeur. Six îles, pas une de plus. Elles bougent, mais je les connais. Le prix, c\'est de ne pas parler pendant la traversée."',
        known === EMBERS.length ? '"Vos six braises... Alors c\'est vrai. Je peux passer l\'orage, avec ça. Je peux. Je n\'ai pas dit que je voulais."'
          : '"La septième ? Sous l\'orage ? Rapportez les six braises des Veilleurs, et on en reparle. Vous en avez ' + known + '."'];
  open(game, 'dialog', 'Marin / Passeur', text, 'orren', [
    ...(here.isle ? [{ label: 'Rentrer à Port-Lanterne', action: 'sail', to: HOME_PORT }] : []),
    ...isles.map(isle => ({ label: isle.name + ' / niveaux ' + WORLD['isle.' + isle.id].levels + (game.bag['isle.' + isle.id + '.ember'] ? ' / braise trouvée' : ''), action: 'sail', to: 'isle.' + isle.id })),
  ]);
  return true;
}

function smith(game, e, { open, temperings }) {
  const hall = WORLD[game.area].court, seen = hallsSeen(game);
  open(game, 'shop', 'Le Miroitier', [
    'Un petit homme polit un cadre vide. On voit la salle à travers, un peu mieux rangée.',
    '"Je ne travaille pas pour lui. Je travaille chez lui. C\'est différent, on me l\'a expliqué longuement."',
    'Il retrempe ce que vous portez, avec des éclats de miroir. Ses cadres mènent aussi d\'une salle à l\'autre.',
    ...(hall >= 12 && game.saga.pacts.length ? ['"Et si vous avez signé quelque chose... l\'encre part au vinaigre. Le cadeau aussi, forcément."'] : []),
  ], 'smith', [
    ...temperings(game, 'court', hallRank(hall)),
    ...(hall >= 12 ? game.saga.pacts.map(id => ({ label: 'Dissoudre ' + PACT_NAMES[id], action: 'dissolve', pact: id })) : []),
    { label: 'Par un cadre : le perron de l\'île', action: 'frame', to: 0 },
    ...seen.filter(n => n !== hall).slice(-4).map(n => ({ label: 'Par un cadre : salle ' + n + ', ' + HALLS[n - 1].name, action: 'frame', to: n })),
  ]);
  return true;
}

export function boardOptions(game) { return boardOpen(game) ? [{ label: 'Voir le tableau des contrats', action: 'board' }] : []; }
function showBoard(game) {
  const { bounties } = game;
  if (!bounties.offers.length || bounties.offers.every(offer => offer.state === 'done')) refreshBoard(game);
  const offers = bounties.offers.map((offer, slot) => ({ offer, slot, ...bountyLines(game, slot) }));
  Object.assign(game.ui, { kind: 'dialog', title: 'Le tableau des contrats', text: [`Tableau ${bounties.board}. Trois avis punaisés de travers. Contrats remplis : ${bounties.total}.`,
    ...offers.flatMap(({ offer, title, text, ask, pay, progress }) => [`${offer.state === 'done' ? '[x]' : offer.state === 'taken' ? '[' + progress + ']' : '[ ]'} ${title}. ${text}`, `"${ask}" ${pay}.`]),
    'Un contrat est payé sur-le-champ. Le tableau complet donne une prime, puis change.'],
  choices: offers.flatMap(({ offer, slot, title }) => (offer.state === 'open' ? [{ label: 'Prendre : ' + title, action: 'bounty', slot }]
    : offer.state === 'taken' && offer.kind === 'supply' && progressOf(game, slot) >= countOf('supply') ? [{ label: 'Livrer : ' + title, action: 'bounty-supply', slot }] : [])) });
}

export function sagaInteract(game, e, api) {
  if (e.type === 'ferry') return ferry(game, e, api);
  if (e.type === 'mirrorsmith') return smith(game, e, api);
  if (e.id === 'isle.cursed.court') {
    const seen = hallsSeen(game).at(-1) || 1;
    if (seen === 1) return api.travel(game, hallId(1), ...WORLD[hallId(1)].entry);
    api.open(game, 'dialog', e.name, ['La porte s\'ouvre avant que vous frappiez. Dans le vestibule, un cadre vide donne sur une autre salle.', '"Reprenez où vous en étiez", dit une étiquette. "On a tout laissé en place."'], 'fire', [
      { label: 'Reprendre à la salle ' + seen + ' : ' + HALLS[seen - 1].name, action: 'frame', to: seen }, { label: 'Entrer par la première salle', action: 'frame', to: 1 }]);
    return true;
  }
  if (e.id === 'kovak') {
    const lit = WORLD['court.well'].entities.filter(d => d.weakens && game.looted.includes(d.id)).length, debts = game.saga.pacts.length;
    api.open(game, 'dialog', 'Kovak / Celui qui garde', [
      'Il est debout près du puits, les mains derrière le dos, comme quelqu\'un qui reçoit.',
      '"Je t\'ai laissé partir une fois. C\'est la seule chose que j\'aie jamais laissée partir. J\'y pense tous les jours."',
      lit === 7 ? '"Sept feux. C\'est très laid, toute cette lumière. Il y a de la poussière partout. Je n\'avais jamais vu la poussière."' : lit ? `Il plisse les yeux vers les braseros allumés : ${lit} sur 7.` : 'Autour de la place, sept braseros éteints. Il suit votre regard, et il attend.',
      debts ? `Il sort de sa poche ${debts === 1 ? 'une feuille pliée' : debts + ' feuilles pliées'} en quatre. "Tu me dois quelque chose", dit-il, un peu gêné. Chaque dette le rend plus fort de ${Math.round(DEBT * 100)} %.` : '"Tu ne me dois rien", dit-il. "C\'est très embêtant. Je ne sais pas parler à quelqu\'un qui ne me doit rien."',
      '"Si je te rends tout, il me restera quoi ?"',
    ], 'kovak', [{ label: '"Le matin." (combattre)', action: 'face-kovak' }, { label: 'Reculer d\'un pas', action: 'leave' }]);
    return true;
  }
  return null;
}

// The moments where he is only a voice, or an absence: the page shows nobody.
const UNSEEN = new Set(['reflection', 'first-word', 'eight', 'beyond', 'storm', 'shore', 'two-words', 'grimace']);

// A moment of the story whose time has come: called by the interface between two
// actions, never in the middle of a talk.
export function whisper(game, open, safe) {
  if (game.ui) return false;
  if (game.defeated.includes('kovak') && !game.saga.ending) {
    open(game, 'dialog', 'Il reste une braise', ['Kovak est assis sur la margelle. Il a l\'air petit. Il a l\'air d\'avoir votre âge, quel que soit votre âge.', 'Derrière lui, vingt-quatre fenêtres claquent, l\'une après l\'autre. Les choses rentrent chez elles.',
      '"Et maintenant ?" demande-t-il. "Je n\'ai jamais fait maintenant."'], 'kovak', ENDINGS.map(ending => ({ label: ending.label, action: 'ending', ending: ending.id })));
    return true;
  }
  const scene = sceneNow(game, safe);
  if (!scene) return false;
  game.saga.seen.push(scene.id);
  open(game, 'dialog', scene.title, scene.text, UNSEEN.has(scene.id) ? 'elder' : 'kovak', scene.choices || []);
  return true;
}

export function sagaChoose(game, option, { open, log, add, gainXp, travel, fight }) {
  switch (option.action) {
    case 'leave': game.ui = null; return true;
    case 'sail': {
      const area = WORLD[option.to];
      if (!area || (option.to === 'isle.cursed' && embers(game) < EMBERS.length)) return false;
      const [x, y] = area.arrive && area.isle ? area.arrive : FERRY_STEP;
      return travel(game, option.to, x, y);
    }
    case 'frame': {
      if (option.to && !game.visited.includes(hallId(option.to)) && option.to !== 1) return false;
      return option.to ? travel(game, hallId(option.to), ...WORLD[hallId(option.to)].entry) : travel(game, 'isle.cursed', 56, 25);
    }
    case 'dissolve':
      if (!game.saga.pacts.includes(option.pact)) return false;
      game.saga.pacts = game.saga.pacts.filter(id => id !== option.pact);
      game.ui.text = ['L\'encre se décolle et reste un moment en l\'air, en forme de votre nom, à l\'envers. Puis elle tombe.', 'Le cadeau est parti avec la dette. Vous vous sentez plus lourd, et plus tranquille.'];
      game.ui.choices = game.ui.choices.filter(choice => choice !== option);
      log(game, 'Vous dissolvez ' + PACT_NAMES[option.pact] + '.');
      return 'settle';
    case 'saga': {
      const scene = SCENE_BY_ID[option.scene];
      if (!scene?.offer || game.saga.pacts.includes(scene.offer)) return false;
      if (option.answer === 1) { game.saga.pacts.push(scene.offer); log(game, 'Vous avez signé ' + PACT_NAMES[scene.offer] + '. Une dette, plus tard.'); } else log(game, 'Vous n\'avez pas signé.');
      game.ui.text = option.text; game.ui.choices = [];
      return true;
    }
    case 'board': showBoard(game); return true;
    case 'bounty': {
      const offer = game.bounties.offers[option.slot];
      if (offer?.state !== 'open') return false;
      offer.state = 'taken'; offer.slain = []; offer.from = game.campaign.expedition.completed;
      log(game, 'Contrat pris : ' + bountyLines(game, option.slot).title + '.');
      showBoard(game); return true;
    }
    case 'bounty-supply': {
      const offer = game.bounties.offers[option.slot];
      if (offer?.state !== 'taken' || offer.kind !== 'supply' || progressOf(game, option.slot) < countOf('supply')) return false;
      payBounty(game, option.slot, { add, gainXp, log });
      if (game.bounties.offers.every(o => o.state === 'done')) { game.ui.text = ['L\'aubergiste décroche les trois avis et vous sert quelque chose de chaud.', 'Tableau complet : la prime a rejoint votre sac.']; game.ui.choices = [{ label: 'Voir le nouveau tableau', action: 'board' }]; } else showBoard(game);
      return true;
    }
    case 'face-kovak': { const foe = WORLD['court.well'].entities.find(e => e.id === 'kovak'); game.ui = null; fight(game, foe); return true; }
    case 'ending': {
      const ending = ENDINGS.find(item => item.id === option.ending);
      if (!ending || game.saga.ending || !game.defeated.includes('kovak')) return false;
      game.saga.ending = ending.id;
      add(game, 'court.dawn'); log(game, 'Kavok a retrouvé son matin.');
      open(game, 'dialog', ending.title, [...ending.text, 'Dans votre poche, quelque chose de tiède : le premier matin. Il est à vous. Vous pouvez même le donner.'], 'fire');
      return true;
    }
    default: return null;
  }
}
// Where the boat sets down in Port-Lanterne: beside the ferryman.
const FERRY_STEP = [20, 20];

// What to do next on an isle or in front of the house.
export function sagaObjective(game, area) {
  if (area.isle === 'cursed') return { chapter: 'L\'ÎLE MAUDITE', title: 'La maison bien tenue', text: 'La porte de la Cour est au bout du chemin, au nord. Salles visitées : ' + hallsSeen(game).length + '/' + HALLS.length + '.' };
  if (area.isle) {
    const quest = ISLE_ERRANDS.find(q => q.town === area.id && q.reward.item === area.id + '.ember'), { accepted, completed } = game.townQuests;
    const giver = area.entities.find(e => e.id === quest.giver).name;
    return { chapter: 'LES ÎLES / BRAISES ' + embers(game) + '/' + EMBERS.length, title: completed.includes(quest.id) ? area.name : quest.name,
      text: completed.includes(quest.id) ? 'La braise de l\'île est dans votre lanterne. Marin attend à la barque.' : accepted.includes(quest.id) ? quest.reminder : 'Parler à ' + giver + ', près du débarcadère.' };
  }
  if (area.court) return { chapter: area.chapter, title: area.name };
  // After the Confins, the sea is what is left.
  return null;
}
export const kovakWay = game => (embers(game) < EMBERS.length ? 'Marin, passeur de Port-Lanterne, mène aux six îles des Veilleurs. Braises : ' + embers(game) + '/' + EMBERS.length + '.'
  : !game.defeated.includes('kovak') ? 'Marin peut passer l\'orage. L\'Île maudite, niveau ' + hallLevels(1).from + ' et plus.' : 'Kovak a posé ce qu\'il gardait. Les routes restent ouvertes.');
