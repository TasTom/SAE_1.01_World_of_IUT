import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ITEMS, ENEMIES, ALL_REGIONS } from '../src/world.mjs';
import { ZONE_REGIONS } from '../src/regions/index.mjs';
import { buildLair, lairFaults, lairEnemies, lairsOf } from '../src/lair-builder.mjs';
import { regionBand, isGreat } from '../src/region-balance.mjs';
import { QUESTS } from '../src/campaign-content.mjs';
import { createGame, closeDialog, interact, choose, nearby, entities, objective, combatAction, combatEnemy, stats } from '../src/engine.mjs';
import { encode, decode } from '../src/save.mjs';
import { BESTIARY } from '../src/bestiary.mjs';
import { DEVICE_SKINS, GATE_LOOKS } from '../src/gfx/actors.mjs';
import { BUILT, WEARABLE } from '../src/gfx/beasts.mjs';

// A great region has two dungeons: 'quilt' and 'quilt2'.
const ALL_LAIRS = ZONE_REGIONS.flatMap(lairsOf), nameOf = ({ story, lair }) => story.id + (lair.part ? '2' : '');
const lairs = ALL_LAIRS.map(nameOf), home = id => id.replace('2', ''), part = id => (id.endsWith('2') ? 'lair2' : 'lair');
const regionOf = id => ALL_LAIRS.find(region => nameOf(region) === id);
const lairOf = id => WORLD[home(id) + '.' + part(id)];

function enter(id) {
  const game = createGame(); closeDialog(game);
  game.player.level = regionBand(regionOf(id).story.rank).to;
  const wild = home(id) + '.wild', door = WORLD[wild].entities.find(e => e.id === wild + '.' + part(id));
  Object.assign(game, { area: wild, x: door.x, y: door.y + 1 });
  game.visited.push(game.area);
  game.player.hp = stats(game).maxHp;
  interact(game);
  assert.equal(game.area, lairOf(id).id, 'The door of ' + id + ' leads inside');
  return game;
}
// Where the traveller can walk right now, by the rules of the game.
function reach(game) {
  const area = WORLD[game.area], stand = new Set(entities(game).map(e => e.x + ',' + e.y));
  const start = [Math.round(game.x), Math.round(game.y)], seen = new Set([start.join()]), queue = [start];
  for (let i = 0; i < queue.length; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const x = queue[i][0] + dx, y = queue[i][1] + dy, key = x + ',' + y;
    if (seen.has(key) || area.blocked[y]?.[x] !== false || stand.has(key)) continue;
    seen.add(key); queue.push([x, y]);
  }
  return seen;
}
const reachable = (game, e, cells = reach(game)) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [e.x + dx, e.y + dy]).filter(cell => cells.has(cell.join()));
function use(game, local, answer) {
  const id = game.area + '.' + local, e = entities(game).find(item => item.id === id || item.group === id);
  assert.ok(e, id + ' is there');
  const cell = reachable(game, e).find(([x, y]) => nearby({ ...game, x, y })[0].id === e.id);
  assert.ok(cell, id + ' can be reached on foot');
  [game.x, game.y] = cell;
  interact(game);
  if (game.ui?.kind === 'combat') {
    while (game.ui?.kind === 'combat') { game.ui.hp = 1; combatAction(game, 'attack'); }
    assert.ok(game.defeated.includes(e.id), id + ' is beaten');
  }
  if (answer !== undefined) choose(game, answer);
  const text = game.ui?.text; closeDialog(game);
  return text;
}
const blocked = (game, local) => {
  const id = game.area + '.' + local, e = WORLD[game.area].entities.find(item => item.id === id);
  return !reachable(game, e).length;
};

// The way through each dungeon, as a player would do it.
const SOLUTIONS = {
  fen: ['eau-nord', 'sceau-nord', 'eau-nord', 'eau', 'warden', 'sceau-est', 'eau-est', 'oeufs', 'eau-est', 'boss'],
  peaks: ['petite', 'sourde', 'fendue', 'warden', 'grande', 'soufflet', 'boss'],
  coast: ['lanterne-5', 'lanterne-1', 'warden', 'coffre-maitre', 'cabine', 'lanterne-3', 'ancre', 'lanterne-2', 'lanterne-4', 'boss'],
  dunes: ['m-vrai', 'm-cernes', 'lentille-1', 'm-rides', 'lentille-2', 'm-mains', 'lentille-3', 'm-atelier', 'm-jeune', 'tain', 'm-boudoir', 'boss'],
  frost: ['graine-1', 'feu-1', 'verre-1', 'graine-2', 'feu-2', 'graine-3', 'feu-3', 'graine-4', 'feu-4', 'boss'],
  wild: ['nid', ['noeud-1', 1], 'haches', ['noeud-2', 0], 'hibou', ['noeud-3', 2], 'boss'],
  ash: ['warden', 'chaine-1', 'chaine-2', 'registre', 'chaine-3', 'boss'],
  veil: ['page-1', 'page-2', 'page-3', 'page-4', 'encrier', ['pupitre', 1], 'boss'],
  moor: ['foyer-a', 'epees', 'foyer-b', 'coffre-offrandes', 'warden', 'foyer-c', 'boss'],
  gold: ['sac-2', 'sac-8', 'warden', 'carnet', 'sac-4', 'boss'],
  bone: ['chute-1', 'souffle-2', 'warden', 'coffre-nid', 'tendon', 'nuque', 'boss'],
  rust: ['hiver', 'ete-2', 'souvenir-1', 'hiver-2', 'ete', 'warden', 'automne-2', 'souvenir-2', 'ete-3', 'printemps', 'souvenir-3', 'automne', 'souvenir-4', 'boss'],
  reef: ['b-jardin', 'b-ancres', 'foe-5', 'b-retour', 'b-nacre-1', 'b-filets', 'foe-8', 'b-echos', 'warden', 'lampe', 'b-bas', 'b-nacre-2', 'murmure', 'roulement', 'cri', 'boss'],
  hour: ['sept', 'quart', 'midi-2', 'poids', 'coffre-cle', 'chute', 'pile', 'warden', 'remontoir', 'balancier', 'quatre', 'onze', 'boss'],
  quilt: ['rouge', 'bleu-ouest', 'bouton-nacre', 'coffre-cle', 'bleu-ouest', 'rouge', 'bleu', 'bouton-corne', 'cadenas', 'bouton-fer', 'rouge', 'boss'],
  quilt2: ['poche-gants', 'epingle', 'warden', 'ourlet', 'poche-retour', 'taille', 'poche-gants', 'coeur', 'poche-retour', 'col', 'poche-gants', 'boss'],
  ink: ['k-1', 'manivelle', 'a', 'manivelle', 'manivelle-sud', 'v', 'manivelle-sud', 'manivelle', 'manivelle-nord', 'o', 'manivelle-nord', 'manivelle', 'k-2', 'warden', 'boss'],
  ink2: ['bleue', 'mot-bleu', 'rouge', 'doree', 'bulle-est', 'bleue-bas', 'warden', 'mot-pale', 'rouge-bas', 'mot-rouge', ['pupitre', 1], 'boss'],
  feast: ['cloche-lait', 'monte-laiterie', 'cloche-eau', 'coffre-vaisselle', 'monte-souillarde', 'four', 'grille', 'monte-boulange', 'cloche-epices', 'monte-cellier', 'warden', 'boss'],
  feast2: ['entree', 'fourchette', 'plat', 'cuillere', 'entree', 'couteau', 'plat', 'dessert', 'miettes-cristaux', 'petite', 'warden', 'boss'],
  mimic: ['heurtoir', 'jour', 'paillasson', 'placard-cuisine', 'patere', 'coffre-oreiller', 'placard-chambre', 'jour', 'placard', 'placard-buanderie', 'chaise', 'fenetre', 'placard-grenier', 'warden', 'boss'],
  mimic2: ['soleil', 'carton-lune', 'lune', 'bulle-lunes', 'carton-pomme', 'pluie', 'bulle-pommes', ['carton-chien', 2], 'eponge', 'warden', 'boss'],
  lune: ['an3', 'barreau9', 'an17', 'trou-potager', ['barreau24', 2], 'coffre-matelas', 'an33', 'trou-lit', 'cadenas', 'barreau33', 'grelot', 'warden', 'boss'],
  cache: ['chausson', 'interrupteur', 'doudou', 'coffre-chaussette', 'manche-tiroir', 'histoire', 'manche-retour', 'latte', 'warden', 'boss'],
  cache2: ['malle-lavande', ['velo', 2], 'retour-noel', 'malle-cedre', 'piano', 'retour-bougie', 'malle-lavande', 'tabouret', 'retour-noel', 'malle-cedre', 'pain', 'coffre-grands', 'retour-bougie', 'malle-lavande', 'maman', 'de', 'prix', 'retour-noel', 'warden', 'boss'],
  murmure: [['chaussons', 1], 'burette', 'chat', 'canard', 'ane', 'coffre-vache', 'grille', 'tonnerre', 'boite', 'warden', 'boss'],
  murmure2: ['mouton', 'barriere', 'encore', 'balancoire', 'jacinthe', 'appel', 'fort', 'rideau', 'bonnenuit', 'veilleuse', 'warden', 'boss'],
  rebours: ['sonnette', 'manivelle', 'farine', 'eau', 'feu', 'warden', 'coffre-ble', 'grille', 'pelle', 'boss'],
  rebours2: ['prefere', 'trois', 'ecoutes', 'sel1', 'warden', 'sel', 'bolgaston', 'sucre', 'bollouis', 'boss'],
  housse: ['fraise', 'cerise', 'mirabelle', 'coffre-vaisselle', 'armoire-linge', 'drapouest', 'drapsud', 'drapnord', 'drapbout', 'cadeau4', 'warden', 'ciseaux', 'boss'],
  housse2: ['cartonzelie', 'chaisezelie', 'cartonfernand', 'chaisefernand', 'cartoncure', 'chaisecure', 'pasgauche', 'pasdroit', 'pasarriere', 'pastour', 'warden', ['orchestre', 2], 'boss'],
  savoir: ['fichemerle', 'tiroirvole', 'ficheradis', 'tiroirpousse', 'ficheaverse', 'tiroirmouille', 'coffre-clef', 'armoire-presses', 'pressecasseroles', 'pressemarches', 'dico4', 'warden', 'bobine', 'boss'],
  savoir2: ['casserole', 'chaussette', 'chat', 'lentilleoiseaux', 'lentillemargot', 'warden', ['porte-devinette', 2], 'couvercle', 'boss'],
  bravo: ['tableaub', 'tableaue', 'dossardtrois', 'dossarddeux', 'dossardun', 'coupetrois', 'coffre-clef', 'porte-bureau', 'warden', 'chrono', 'boss'],
  bravo2: ['dessixtrois', 'casevingtsix', 'descinqquatre', 'casecinqtrois', 'oieneuf', 'oiedixhuit', 'oievingtsept', 'oietrentesix', ['puits', 1], 'coffre-clef', 'warden', 'porte-nid', 'grain', 'boss'],
  accord: ['bancun', 'banctrois', 'banccinq', 'contre', 'hesite', 'pour', 'objun', 'objdeux', 'objtrois', 'coffre-clef', 'porte-bureau', 'warden', 'boss'],
  accord2: [['etiquetteun', 0], ['etiquettedeux', 2], 'bocaltrois', 'echo', 'coffre-clef', 'warden', 'porte-fond', 'boss'],
  coque: ['paille', 'nidun', 'coffre-clef', 'porte-cellier', 'brique', 'niddeux', 'edredon', 'nidtrois', ['devineun', 1], ['devinedeux', 2], 'oeuftrois', 'billet', 'warden', 'boss'],
  coque2: ['vanneun', 'vannetrois', 'inspirer', 'retenir', 'lacher', ['bouteilleun', 0], ['bouteilledeux', 1], 'warden', 'sanglot', 'coffre-clef', 'porte-fond', 'boss'],
  seuil: ['volet-nord', 'volet-sud', ['frappeun', 1], 'coffre-clef', 'porte-cellier', ['frappedeux', 2], 'drap', 'nappe', 'robe', 'porttrois', 'billet', 'warden', 'boss'],
  seuil2: ['couvercle-bois', 'bocal-prunes', 'couvercle-rond', 'bocal-sel', 'couvercle-toile', 'bocal-miel', 'toc-doux', 'toc-attendre', 'toc-encore', ['reponse-un', 0], ['reponse-deux', 1], 'warden', 'mots', 'coffre-clef', 'porte-fond', 'boss'],
  craie: ['ardgauche', 'arddroite', ['epongeun', 1], 'coffre-clef', 'porte-vestiaire', ['epongedeux', 2], 'ligneun', 'lignedeux', 'lignetrois', 'cahiertrois', 'cahier', 'warden', 'boss'],
  craie2: ['source', 'tachevin', 'cendre', 'tacheboue', 'vinaigre', 'tacheencre', 'battre', 'rincer', 'tordre', 'vannehaute', 'vannebasse', 'warden', 'mot', 'coffre-clef', 'porte-bassin', 'boss'],
  franc: ['rideaugauche', 'rideaudroite', ['judasun', 1], 'coffre-clef', 'porte-buanderie', ['judasdeux', 0], 'verretrois', 'warden', 'boss'],
  franc2: ['sucre', 'pilulesoupe', 'miel', 'pilulemine', 'anis', 'pilulechagrin', 'coffre-clef', 'remuer', 'enrober', 'secher', 'tamisgauche', 'tamisdroite', 'warden', 'porte-cuve', 'boss'],
  appel: ['voletgauche', 'voletmilieu', 'coffre-clef', 'porte-cachets', 'dater', 'tamponner', 'signer', 'registretrois', 'warden', 'boss'],
  appel2: [['questionun', 1], ['questiondeux', 1], ['questiontrois', 1], 'coffre-clef', 'cordegauche', 'cordemilieu', 'cordedroite', 'abatsud', 'abatest', 'warden', 'porte-sommet', 'boss'],
  quai: [['formulaire', 1], 'ticket', 'valise-12', 'valise-7', 'coffre-t', 'grille', 'etiquette', 'sangle', 'warden', 'boss'],
  quai2: ['levier-gauche', 'draisine', ['lettre', 1], 'retour-banderoles', 'levier-gauche', 'levier-droit', 'draisine', 'partition', 'eau', 'retour-fleurs', 'levier-gauche', 'draisine', 'signal', 'retour-poste', 'levier-gauche', 'levier-droit', 'draisine', 'warden', 'retour-fanfares', 'boss'],
  lune2: [['tri-enfant', 2], 'tube-enfants', ['tri-amour', 1], 'tube-amour', 'pause', 'coffre-trousseau', 'pause', 'tout-bas', ['tri-bas', 1], 'corbeille', 'tube-bas', 'warden', 'boss'],
  spore: ['bleu', 'source-1', 'bleu', 'violet', 'bleu-lits', 'source-2', 'bleu-lits', 'bleu', 'violet-bain', 'source-3', 'violet-bain', 'boss'],
};

test('every region has its dungeon, no two alike', () => {
  assert.equal(new Set(lairs.map(home)).size, ALL_REGIONS.length);
  assert.equal(lairs.length, 51);
  const kinds = new Set();
  for (const id of lairs) {
    const area = lairOf(id), { lair } = regionOf(id);
    assert.ok(area.dungeon && area.large && !area.safe, id);
    assert.ok(new Set(lair.rooms.map(room => room.name)).size >= 5, id + ': rooms');
    kinds.add(JSON.stringify([...new Set((lair.devices || []).map(d => d.kind || 'once')), ...new Set(lair.gates.map(g => (g.when ? Object.keys(g.when).join() : 'key') + g.skin)), (lair.passages || []).map(p => p.skin || 'mirror')[0]]));
  }
  assert.equal(kinds.size, lairs.length, 'Each dungeon mixes its mechanisms in its own way');
  for (const pick of [l => l.name, l => l.boss.name, l => l.warden.name, l => l.prize.name]) assert.equal(new Set(ALL_LAIRS.map(r => pick(r.lair))).size, 51);
});

test('nothing is out of reach, and no order of play can leave the traveller stuck', () => {
  for (const id of lairs) assert.deepEqual(lairFaults(lairOf(id)), [], id);
});

test('the check does see a dungeon that can trap the traveller', () => {
  const fen = regionOf('fen');
  const trapped = { ...fen, lair: { ...fen.lair, devices: fen.lair.devices.filter(d => d.id !== 'eau-est') } };
  assert.notDeepEqual(lairFaults(buildLair(trapped)), []);
  const open = { ...fen, lair: { ...fen.lair, gates: fen.lair.gates.filter(g => g.id !== 'dalle') } };
  assert.match(lairFaults(buildLair(open)).join(), /sans rien ouvrir/);
});

for (const id of lairs) test('the dungeon of ' + id + ' can be played from its door to the way out', () => {
  let game = enter(id);
  const area = lairOf(id), texts = new Set([objective(game).text]);
  assert.ok(!entities(game).some(e => e.id === area.id + '.exit'), 'The way out waits for the keeper to fall');
  assert.ok(blocked(game, 'boss'), 'The keeper cannot be reached at once');
  for (const step of SOLUTIONS[id]) {
    const [local, answer] = [step].flat();
    // Saved and loaded at every step: nothing of the puzzle may be lost.
    use(game, local, answer);
    game = decode(encode(game)).game;
    // A word in one's hands is told after it, and is not a step.
    texts.add(objective(game).text.replace(/ (Vous portez|Se défait bientôt|Ici, vous allez) .*$/, ''));
  }
  assert.ok(game.defeated.includes(area.id + '.boss'));
  assert.equal(game.bag[area.id + '.prize'], 1);
  assert.equal(texts.size, area.steps.length + 1, 'Every objective is shown in turn: ' + [...texts].join(' / '));
  use(game, 'exit');
  assert.equal(game.area, home(id) + '.wild');
});

test('bells rung out of order fall silent', () => {
  const game = enter('peaks');
  use(game, 'petite'); assert.match(use(game, 'fendue').join(), /reprendre la journée/);
  assert.equal(game.looted.filter(id => /petite|fendue/.test(id)).length, 0);
});

test('a wrong answer opens nothing and can be tried again', () => {
  const game = enter('wild');
  use(game, 'noeud-1', 0); assert.ok(blocked(game, 'noeud-2'));
  use(game, 'noeud-1', 1); assert.ok(!blocked(game, 'noeud-2'));
});

test('one fire for three hearths, one total for each granary door', () => {
  const barrow = enter('moor');
  use(barrow, 'foyer-a'); use(barrow, 'foyer-b');
  assert.deepEqual(barrow.looted, ['moor.lair.foyer-b']);
  const silo = enter('gold');
  use(silo, 'sac-1'); use(silo, 'sac-4'); assert.ok(!blocked(silo, 'silo'));
  use(silo, 'sac-2'); assert.ok(blocked(silo, 'silo'), 'Seven sacks are not five');
});

test('what troubles a keeper makes it weaker, and stays optional', () => {
  for (const id of lairs) {
    const area = lairOf(id), boss = area.entities.find(e => e.id === area.id + '.boss'), helps = area.entities.filter(e => e.weakens);
    assert.ok(helps.length >= 1 && helps.length <= 2, id);
    const face = looted => { const game = enter(id); Object.assign(game, { x: boss.x - 1, y: boss.y, looted }); interact(game); return combatEnemy(game); };
    const calm = face([]), troubled = face(helps.map(e => e.id));
    assert.ok(troubled.hp < calm.hp && troubled.attack < calm.attack && troubled.hp > calm.hp * 0.7, id);
    assert.ok(calm.boss && calm.rage.pattern.length >= 3, id);
  }
});

test('a prize is worth the next forge, and a dungeon does not flood the purse', () => {
  for (const { story, lair } of ALL_LAIRS) {
    const prize = ITEMS[story.id + '.' + (lair.part || 'lair') + '.prize'], own = ITEMS[story.id + '.' + lair.prize.slot], next = ALL_REGIONS.find(r => r.rank === story.rank + 1);
    assert.equal(prize.kind, lair.prize.slot);
    assert.ok(prize.power > own.power, story.id);
    // In a great region the first dungeon stands halfway, the second is worth the next forge.
    const ahead = next && ITEMS[next.id + '.' + lair.prize.slot].power, first = !lair.part && ZONE_REGIONS.find(r => r.story === story).lair2;
    if (next) assert.ok(first ? prize.power < ahead : prize.power === ahead, story.id + ': ' + prize.power + ' / ' + ahead);
    const inside = lairOf(nameOf({ story, lair })).entities;
    const gold = inside.reduce((sum, e) => sum + (e.gold || 0) + (e.minor?.gold || 0), 0) + Object.values(lairEnemies({ story, lair })).reduce((sum, e) => sum + e.gold, 0);
    const quests = ['main', 'memory', 'supplies'].reduce((sum, kind) => sum + QUESTS[story.id + '.' + kind].gold, 0);
    assert.ok(gold < quests * 1.4, story.id + ': ' + gold + ' / ' + quests);
  }
});

test('texts, looks and bestiary are complete', () => {
  const ascii = value => (typeof value === 'string' ? assert.match(value, /^[ -~À-ÿŒœ]+$/) : value && typeof value === 'object' && Object.values(value).forEach(ascii));
  for (const { story, lair } of ALL_LAIRS) {
    ascii(lair);
    for (const part of ['warden', 'boss']) {
      const key = story.id + '.' + (lair.part || 'lair') + '.' + part, { look } = lair[part];
      assert.ok(ENEMIES[key] && BESTIARY[key].text && BESTIARY[key].tactic, key);
      assert.ok(look.tall && (look.body ? BUILT.includes(look.body) : look.human || look.model), key);
      for (const worn of look.wears || []) assert.ok(WEARABLE.includes(worn), key + ': ' + worn);
      assert.ok([...lair[part].pattern, ...(lair[part].rage || [])].every(move => ['attack', 'heavy', 'drain', 'mend', 'venom', 'sunder', ...(isGreat(story.rank) ? ['bind', 'erase', 'gather', 'crush', 'copy', 'hang', 'hide', 'load', 'lull', 'rewind', 'drape', 'guess', 'concede', 'agree', 'harden', 'ajar', 'brood', 'candid', 'tip'] : [])].includes(move)), key);
    }
    for (const device of lair.devices) assert.ok(DEVICE_SKINS.includes(device.skin) && (device.text || device.kind === 'riddle'), device.id);
    for (const gate of lair.gates) assert.ok(GATE_LOOKS.includes(gate.skin || 'bars') && gate.text.length, gate.id);
  }
});

test('a save made where a door now stands comes back beside it', () => {
  const door = WORLD['fen.wild'].entities.find(e => e.id === 'fen.wild.lair');
  const game = createGame(); closeDialog(game); game.area = 'fen.wild'; game.visited.push('fen.wild'); game.x = door.x; game.y = door.y + 2;
  const old = JSON.parse(encode(game)); old.state.atlas = 7; old.state.y = door.y - 1;
  let sum = 2166136261; const { checksum: _gone, ...payload } = old, text = JSON.stringify(payload);
  for (let i = 0; i < text.length; i++) sum = Math.imul(sum ^ text.charCodeAt(i), 16777619);
  const back = decode(JSON.stringify({ ...payload, checksum: (sum >>> 0).toString(16).padStart(8, '0') })).game;
  assert.deepEqual([back.x, back.y], [door.x, door.y + 2]);
});
