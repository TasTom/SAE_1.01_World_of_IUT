import { REGIONS, EPILOGUE_REGIONS, FAR_REGIONS, THIRD_REGIONS, ALL_REGIONS, REGION_BY_ID, QUESTS, RECIPES } from './campaign-content.mjs';
import { benchChoice, practice } from './trades-play.mjs';
import { flasksOf, madeFor, tradeLevel, tradeOfKind } from './trades.mjs';
import { WORLD, ITEMS, areaFor, expeditionFloor } from './world.mjs';
import { recordTownEvent, TOWN_QUEST_BY_ID, CHAPTERS, questOpen, townQuestStatus } from './town-quests.mjs';
import { soldIn, leftIn } from './gear.mjs';
import { SET_OF } from './sets.mjs';
import { xpShare, regionBand, priceAt } from './region-balance.mjs';
import { de } from './words.mjs';

export function completedRegions(game) { return REGIONS.filter(r => game.campaign.completed.includes(r.id + '.main')); }
export function questStatus(game, quest) {
  const r = REGION_BY_ID[quest.region];
  const requirements = quest.kind === 'main' ? [
    [r.relic, !!game.bag[r.id + '.relic']],
    ['Résoudre le mystère ' + de(r.places[1]), game.campaign.discoveries.includes(r.id + '.puzzle')],
    ['Vaincre ' + r.boss, game.defeated.includes(r.id + '.keep.foe')],
    // A story in chapters ends with its keeper, once they are all told.
    ...(CHAPTERS[r.id] ? [['Aller au bout du récit : ' + CHAPTERS[r.id].at(-1).name, game.townQuests.completed.includes(CHAPTERS[r.id].at(-1).id)]] : []),
  ] : quest.kind === 'supplies' ? [[r.material + ' : ' + (game.bag[r.id + '.material'] || 0) + '/3', (game.bag[r.id + '.material'] || 0) >= 3]] : [
    ['Première mémoire / ' + r.places[1], game.campaign.discoveries.includes(r.id + '.lore1')],
    ['Seconde mémoire / ' + r.places[2], game.campaign.discoveries.includes(r.id + '.lore2')],
  ];
  return { requirements, ready: requirements.every(([, ok]) => ok), accepted: game.campaign.accepted.includes(quest.id), completed: game.campaign.completed.includes(quest.id) };
}

const done = (game, r) => game.campaign.completed.includes(r.id + '.main');
// What is left to do once a region of the land without a name has its answer.
const AFTER = {
  mimic: { title: 'Elle a appris à dire bonjour', text: 'À l\'est, passé le dernier pli, la nuit a commencé. {town} garde des quêtes et des profondeurs.' },
  lune: { title: 'La lune est mieux, vue d\'en bas', text: 'Derrière la Piste, un sentier descend vers des centaines de lanternes. Il fait jour, et on cherche quelqu\'un. {town} garde des quêtes et des profondeurs.' },
  cache: { title: 'On l\'a trouvé', text: 'Derrière la dernière haie, à l\'est, un train respire. Il est à quai depuis vingt-six ans. {town} garde des quêtes et des profondeurs.' },
  quai: { title: 'Le coup de sifflet', text: 'Au bout de la voie, à l\'est, le mécanicien coupe la vapeur. Il y a un écriteau : "Chut." {town} garde des quêtes et des profondeurs.' },
  rebours: { title: 'Pardon', text: 'À l\'ouest, passé la forge, des draps blancs sèchent depuis sept ans. {town} garde des quêtes et des profondeurs.' },
  housse: { title: 'Ce soir', text: 'Plus loin, la brume tient encore le reste du pays. {town} garde des quêtes et des profondeurs.' },
  savoir: { title: 'Je ne sais pas', text: 'Plus loin, la brume tient encore le reste du pays. {town} garde des quêtes et des profondeurs.' },
  bravo: { title: 'Perdu !', text: 'Plus loin, la brume tient encore le reste du pays. {town} garde des quêtes et des profondeurs.' },
  accord: { title: 'Pas d\'accord !', text: 'Plus loin, la brume tient encore le reste du pays. {town} garde des quêtes et des profondeurs.' },
  coque: { title: 'Crac', text: 'Plus loin, la brume tient encore le reste du pays. {town} garde des quêtes et des profondeurs.' },
  seuil: { title: 'On frappe', text: 'Plus loin, la brume tient encore le reste du pays. {town} garde des quêtes et des profondeurs.' },
  craie: { title: 'Une page propre', text: 'Plus loin, la brume tient encore le reste du pays. {town} garde des quêtes et des profondeurs.' },
  franc: { title: 'Ça va aller', text: 'Plus loin, la brume tient encore le reste du pays. {town} garde des quêtes et des profondeurs.' },
  appel: { title: 'Appeler à table', text: 'La brume est levée partout. {town} garde des quêtes et des profondeurs, et tout le pays répond maintenant quand on l\'appelle.' },
  murmure: { title: 'Il fait jour', text: 'À l\'est de la Chambre, un chemin repart. Il a l\'air de rentrer chez lui. {town} garde des quêtes et des profondeurs.' },
};
// What the story of a region asks next, told to a traveller who stands in it.
function regionObjective(game, r, chapter) {
  const told = CHAPTERS[r.id]?.find(quest => !game.townQuests.completed.includes(quest.id));
  if (told && questOpen(game, told) && game.campaign.accepted.includes(r.id + '.main')) {
    const step = townQuestStatus(game, told), [id, place] = told.giver.split('.');
    const where = place === 'town' ? r.town : place === 'hamlet' ? WORLD[id + '.hamlet'].name : r.name;
    const giver = (WORLD[told.town].folk || WORLD[told.town].entities).find(e => e.id === told.giver) || WORLD[told.town].entities.find(e => e.id === told.giver);
    return { chapter: r.name.toUpperCase() + ' / CHAPITRE ' + told.chapter + ' SUR ' + CHAPTERS[r.id].length, title: told.name,
      text: !step.accepted ? 'Parler à ' + giver.name + ', ' + where + '.' : step.ready ? 'Retourner voir ' + giver.name + ', ' + where + '.' : told.reminder };
  }
  const q = QUESTS[r.id + '.main'], state = questStatus(game, q);
  return { chapter: r.name.toUpperCase() + ' / ' + chapter,
    title: state.completed ? r.town + ' respire' : q.name,
    text: state.completed ? 'Des quêtes restent à découvrir. Atlas [M] pour choisir une autre région.' :
      !state.accepted ? 'Parler à ' + r.keeper + ' dans ' + r.town + '.' :
        state.ready ? 'Retourner voir ' + r.keeper + ' et remettre la quête.' : state.requirements.find(([, ok]) => !ok)[0] };
}
export function campaignObjective(game) {
  // Beyond the eight fires, the region underfoot speaks first.
  const here = REGION_BY_ID[areaFor(game).region];
  if (here && !done(game, here) && !REGIONS.includes(here)) return regionObjective(game, here, THIRD_REGIONS.includes(here) ? 'LA TERRE SANS NOM' : 'AU-DELÀ DES HUIT FEUX');
  if (THIRD_REGIONS.includes(here)) return { chapter: 'LA TERRE SANS NOM', ...(AFTER[here.id] || AFTER.mimic), text: (AFTER[here.id] || AFTER.mimic).text.replace('{town}', here.town) };
  if (FAR_REGIONS.includes(here) || game.area === 'outlands') {
    const next = FAR_REGIONS.find(r => !done(game, r));
    return { chapter: 'LES CONFINS / ' + FAR_REGIONS.filter(r => done(game, r)).length + '/' + FAR_REGIONS.length, title: next ? 'Les cartes blanches' : 'Les Confins ont un nom',
      text: next ? 'Au Relais des Confins, prendre la route : ' + next.name + ', niveaux ' + regionBand(next.rank).from + ' à ' + regionBand(next.rank).to + '.' : 'Les feux des Confins brûlent. Des quêtes et des profondeurs restent ouvertes.' };
  }
  const far = FAR_REGIONS.find(r => !done(game, r));
  if (game.campaign.finale && far && done(game, EPILOGUE_REGIONS[0])) return { chapter: 'LE MONDE APRÈS L\'AUBE', title: 'Les cartes blanches',
    text: 'La passe des Confins est ouverte, au sud de Ventepierre. Au bout : ' + far.name + ', niveaux ' + regionBand(far.rank).from + ' à ' + regionBand(far.rank).to + '.' };
  if (game.campaign.finale) return { chapter: 'LE MONDE APRÈS L\'AUBE', title: 'Les routes restent ouvertes', text: 'Au puits de Clairval, Tine cherche quelqu\'un pour descendre dans la Réserve. Il reste aussi des quêtes.' };
  const count = completedRegions(game).length;
  if (count === REGIONS.length) {
    const open = EPILOGUE_REGIONS.find(r => !game.campaign.completed.includes(r.id + '.main'));
    return { chapter: 'L\'ACTE DU DERNIER ROI', title: 'Les huit feux réunis',
      text: (game.flags.ending ? 'Rejoindre la Citadelle au nord du Carrefour des Veilleurs.' : 'Rallumer aussi le feu de Clairval avec Mira, puis rejoindre la Citadelle.')
        + (open ? ' Une neuvième route attend au sud du Carrefour : ' + open.name + '.' : '') };
  }
  const r = REGION_BY_ID[areaFor(game).region];
  if (r) {
    return regionObjective(game, r, 'FEUX ' + count + '/' + REGIONS.length);
  }
  return { chapter: 'LES HUIT FEUX / ' + count + '/' + REGIONS.length, title: 'Les routes de Kavok', text: 'Au nord de Clairval, le Carrefour mène à huit régions. Atlas [M] pour suivre vos découvertes.' };
}

// The hand that knows how spends less.
const craftGold = (game, recipe) => madeFor(recipe.gold, tradeLevel(game, tradeOfKind(ITEMS[recipe.output].kind)));
export function campaignInteract(game, e, api) {
  const { open, log, add, travel } = api;
  const r = REGION_BY_ID[e.region];
  if (e.type === 'questgiver') {
    const quests = Object.values(QUESTS).filter(q => q.region === r.id);
    open(game, 'dialog', r.keeper, [r.intro, r.relief,
      ...(Object.hasOwn(game.campaign.choices, r.id) ? [r.aftermath[game.campaign.choices[r.id]]] : []),
      ...quests.map(q => { const s = questStatus(game, q); return (s.completed ? '[x] ' : s.ready && s.accepted ? '[À REMETTRE] ' : '[ ] ') + q.name; }),
    ], r.keeperArt || 'elder', quests.filter(q => !game.campaign.completed.includes(q.id)).map(q => {
      const s = questStatus(game, q);
      return { label: (s.accepted ? s.ready ? 'Remettre : ' : 'Objectifs : ' : 'Accepter : ') + q.name, action: s.accepted ? 'quest-claim' : 'quest-accept', quest: q.id };
    }));
  } else if (e.type === 'workshop') {
    open(game, 'shop', 'Atelier ' + de(r.town), ['Artisanat local. Les matériaux se trouvent dans la région et les profondeurs.', 'Ressource : ' + r.material + '. Ouvrir [I] pour équiper un objet fabriqué.'], 'smith',
      [...Object.values(RECIPES).filter(recipe => recipe.region === r.id).map(recipe => ({ label: ITEMS[recipe.output].name + ' / ' + recipe.cost + ' ressources / ' + craftGold(game, recipe) + ' or', action: 'craft', recipe: recipe.id })), ...api.temperings(game, r.id, r.rank), benchChoice(r.id)]);
  } else if (e.type === 'market') {
    open(game, 'shop', 'Le marché ' + de(r.town), [r.relief, 'Les achats rejoignent votre inventaire.'], 'healer', [
      ...['elixir', r.id + '.weapon', r.id + '.armor'].map(item => ({ label: ITEMS[item].name + ' / ' + (ITEMS[item].kind === 'consumable' ? priceAt(ITEMS[item].price, game.player.level) : ITEMS[item].price) + ' or', action: 'buy', item })),
      ...(soldIn(r.id) && !game.bag[soldIn(r.id).id] ? [{ label: soldIn(r.id).name + ' / ' + ITEMS[soldIn(r.id).id].price + ' or', action: 'buy', item: soldIn(r.id).id }] : []),
      { label: r.material + ' / ' + priceAt(12, game.player.level) + ' or', action: 'buy-material', region: r.id },
    ]);
  } else if (e.type === 'resource') {
    add(game, e.item, e.amount); game.looted.push(e.id); log(game, '+' + e.amount + ' ' + ITEMS[e.item].name + '.');
  } else if (e.type === 'lore') {
    if (!game.campaign.discoveries.includes(e.id)) game.campaign.discoveries.push(e.id);
    open(game, 'dialog', e.name, [r.lore[e.page], r.clue, 'Cette découverte est conservée dans le codex de l\'atlas.'], 'elder');
  } else if (e.type === 'puzzle') {
    const solved = game.campaign.discoveries.includes(e.id);
    open(game, 'dialog', r.places[1], solved ? ['Le mystère est résolu. Le passage vers ' + r.places[3] + ' est ouvert.'] : [r.clue, r.question], 'fire',
      solved ? [] : r.options.map((label, answer) => ({ label, action: 'region-puzzle', region: r.id, answer })));
  } else if (e.type === 'storychoice') {
    const made = Object.hasOwn(game.campaign.choices, r.id);
    open(game, 'dialog', r.stranger, made ? [r.aftermath[game.campaign.choices[r.id]]] : [r.dilemma, 'Votre décision sera conservée et modifiera les récits du village.'], 'healer',
      made ? [] : r.choices.map((label, answer) => ({ label, action: 'story-choice', region: r.id, answer })));
  } else if (e.type === 'rift') {
    const left = leftIn(r.id);
    open(game, 'dialog', 'Les profondeurs de ' + r.town, [
      'Trois étages générés, reliés par des couloirs. Chaque expédition possède une graine reproductible.',
      'Éliminez les cinq gardiens d\'un étage pour descendre. La sortie du premier hall permet toujours de revenir.',
      'Chaque étage garde aussi un lieu écrit : autel, marchand errant, dalle ancienne ou gravure. Le marchand reste tant que l\'expédition dure.',
      'Une nouvelle expédition remplace le donjon précédent, ses coffres et ses adversaires. Votre progression générale reste conservée.',
      ...(left ? [game.bag[left.id] ? 'Ce qui dormait tout au fond est dans votre sac : ' + left.name + '.' : 'On raconte que quelque chose dort tout au fond : ' + left.name + ', de la panoplie « ' + SET_OF[left.id].name + ' ».'] : []),
      'Niveaux conseillés : ' + regionBand(r.rank).from + ' à ' + regionBand(r.rank).to + '. Expéditions terminées : ' + game.campaign.expedition.completed + '.',
    ], 'fire', [{ label: 'Commencer une nouvelle expédition', action: 'start-delve', region: r.id }]);
  } else if (e.type === 'rift-exit') {
    travel(game, game.campaign.expedition.region + '.town', 31, 6);
  } else if (e.type === 'rift-stairs') {
    const required = [1, 2, 3, 4, 5].map(i => 'rift-' + e.depth + '.enemy' + i);
    if (!required.every(id => game.campaign.expedition.defeated.includes(id))) { log(game, 'Les gardiens de cet étage maintiennent le passage fermé.'); return false; }
    if (e.depth < 3) {
      const next = expeditionFloor(game.campaign.expedition, e.depth + 1);
      travel(game, next.id, next.spawn.x, next.spawn.y);
    } else {
      const expedition = game.campaign.expedition;
      const first = !expedition.rewarded;
      if (first) {
        expedition.rewarded = true; expedition.completed++;
        game.player.gold += 20 + REGION_BY_ID[expedition.region].rank * 10;
        api.gainXp(game, xpShare(REGION_BY_ID[expedition.region].rank, 'delve'));
        add(game, 'elixir', 1); log(game, 'Expédition terminée. +1 élixir, expérience et prime.');
        const delveEvent = 'rift:' + expedition.region;
        if (game.townQuests?.accepted.some(id => TOWN_QUEST_BY_ID[id]?.needs.some(need => need.event === delveEvent))) {
          recordTownEvent(game, delveEvent);
        }
      }
      const found = first ? api.depthsFind(game) : null;
      travel(game, expedition.region + '.town', 31, 6);
      if (found) open(game, 'dialog', 'Une trouvaille des profondeurs', found, 'fire');
    }
  } else if (e.type === 'worldguide') {
    open(game, 'dialog', 'Le conseil des routes', ['Le feu de Clairval n\'était que le premier.',
      'Huit régions gardent chacune une histoire inachevée. Retrouvez leurs reliques, leurs mémoires et leurs habitants.',
      'Feux retrouvés : ' + completedRegions(game).length + '/' + REGIONS.length + '. Le chemin de la Citadelle s\'ouvrira quand ils seront tous réunis.',
      ...(completedRegions(game).length >= REGIONS.length ? ['La pierre du sud s\'est réchauffée. Une neuvième route mène aux Hautes-Landes, par-delà les huit feux.'] : []),
      'Les routes sont ouvertes, mais chacune à son niveau : commencez par les Marches noyées. L\'atlas [M] les indique.'], 'elder');
  } else if (e.type === 'farguide') {
    open(game, 'dialog', e.name, ['Tiphaine pose trois bols sur le comptoir, bien qu\'il n\'y ait que vous.',
      '"Ici finissent les cartes. Après, ce sont des histoires de voyageurs, et la moitié sont vraies."',
      ...FAR_REGIONS.map(r => r.name + ' : niveaux ' + regionBand(r.rank).from + ' à ' + regionBand(r.rank).to + (done(game, r) ? ', feu rallumé.' : '.')),
      '"Revenez me dire laquelle était vraie."'], 'elder');
  } else if (e.type === 'worldending') {
    if (!game.defeated.includes('last-king')) { log(game, 'Le Dernier Roi retient encore le foyer.'); return false; }
    open(game, 'dialog', 'Le foyer des histoires', game.campaign.finale ? ['La nouvelle aube vous appartient. Les routes et les profondeurs restent accessibles.'] : [
      'Le roi voulait conserver toutes les histoires dans une seule nuit immobile.',
      'Vous portez maintenant les mémoires de huit régions. Comment leur rendre le feu ?',
    ], 'fire', game.campaign.finale ? [] : [
      { label: 'Confier un feu à chaque communauté', action: 'world-ending', answer: 0 },
      { label: 'Garder un foyer commun, ouvert à tous', action: 'world-ending', answer: 1 },
    ]);
  } else return null;
  return true;
}

export function campaignChoose(game, option, api) {
  const { open, log, add, gainXp, travel } = api;
  if (['quest-accept', 'quest-claim'].includes(option.action)) {
    const q = QUESTS[option.quest], status = questStatus(game, q);
    if (status.completed) return false;
    if (option.action === 'quest-accept') {
      if (!status.accepted) game.campaign.accepted.push(q.id);
      game.ui.text = [q.name, ...status.requirements.map(([label, ok]) => (ok ? '[x] ' : '[ ] ') + label), 'Retournez voir le gardien de la région pour remettre la quête.'];
      game.ui.choices = [];
      log(game, 'Quête acceptée : ' + q.name + '.');
    } else if (!status.ready || !status.accepted) {
      game.ui.text = [q.name, ...status.requirements.map(([label, ok]) => (ok ? '[x] ' : '[ ] ') + label)];
      return false;
    } else {
      if (q.kind === 'supplies') game.bag[q.region + '.material'] -= 3;
      game.campaign.completed.push(q.id); game.player.gold += q.gold;
      const learned = gainXp(game, q.xp);
      if (q.kind === 'main') add(game, 'elixir', 1);
      game.ui.text = ['Quête accomplie : ' + q.name, '+' + q.gold + ' or / +' + learned + ' expérience.', REGION_BY_ID[q.region].relief];
      game.ui.choices = []; log(game, 'Quête accomplie : ' + q.name + '.');
    }
  } else if (option.action === 'craft') {
    const recipe = RECIPES[option.recipe], item = ITEMS[recipe.output], mat = recipe.region + '.material';
    if (item.kind !== 'consumable' && game.bag[recipe.output]) { game.ui.text = ['Vous possédez déjà cet équipement.']; return false; }
    if ((game.bag[mat] || 0) < recipe.cost || game.player.gold < craftGold(game, recipe)) { game.ui.text = ['Matériaux ou or insuffisants. Explorez la région ou ses profondeurs.']; return false; }
    game.player.gold -= craftGold(game, recipe); game.bag[mat] -= recipe.cost;
    const trade = tradeOfKind(item.kind), { rank } = REGION_BY_ID[recipe.region], count = item.kind === 'consumable' ? flasksOf(tradeLevel(game, trade)) : recipe.count;
    add(game, recipe.output, count); const told = practice(game, trade, item.kind === 'consumable' ? 'elixir' : 'piece', rank, log);
    game.ui.text = ['Objet fabriqué : ' + item.name + (count > 1 ? ' ×' + count : '') + '. Ouvrir [I] pour équiper un objet.', ...(told ? [told] : [])]; log(game, 'Artisanat : ' + item.name + '.');
  } else if (option.action === 'buy-material') {
    const price = priceAt(12, game.player.level);
    if (game.player.gold < price) { game.ui.text = ['Il vous manque de l\'or.']; return false; }
    game.player.gold -= price; add(game, option.region + '.material'); game.ui.text = ['Ressource ajoutée à votre sac.'];
  } else if (option.action === 'region-puzzle') {
    const r = REGION_BY_ID[option.region];
    if (option.answer !== r.answer) { game.ui.text = ['Le mécanisme reste immobile.', r.clue]; return false; }
    if (!game.campaign.discoveries.includes(r.id + '.puzzle')) { game.campaign.discoveries.push(r.id + '.puzzle'); gainXp(game, 15 + r.rank * 5); }
    // In a one-file zone the solved mystery lifts the sluice at once.
    for (const gate of WORLD[r.id + '.wild'].entities) {
      if (gate.type === 'gate' && gate.discovery === r.id + '.puzzle' && !game.looted.includes(gate.id)) game.looted.push(gate.id);
    }
    game.ui.text = ['Le passage vers ' + r.places[3] + ' est ouvert.']; game.ui.choices = [];
    log(game, 'Mystère résolu : ' + r.places[1] + '.');
  } else if (option.action === 'story-choice') {
    const r = REGION_BY_ID[option.region];
    if (Object.hasOwn(game.campaign.choices, r.id)) return false;
    game.campaign.choices[r.id] = option.answer;
    game.ui.text = [r.aftermath[option.answer]]; game.ui.choices = []; gainXp(game, 20, true);
    log(game, 'Votre décision change le récit de ' + r.town + '.');
  } else if (option.action === 'start-delve') {
    const previous = game.campaign.expedition, run = previous.run + 1;
    const seed = (Math.imul(run, 2654435761) + ALL_REGIONS.findIndex(r => r.id === option.region) * 104729) >>> 0;
    game.campaign.expedition = { region: option.region, seed, run, completed: previous.completed, rewarded: false, defeated: [], looted: [] };
    const area = expeditionFloor(game.campaign.expedition, 1);
    game.ui = null; travel(game, area.id, area.spawn.x, area.spawn.y);
    log(game, 'Nouvelle expédition / graine ' + seed + '.');
  } else if (option.action === 'world-ending') {
    if (game.campaign.finale || !game.defeated.includes('last-king')) return false;
    game.campaign.finale = true; game.campaign.choices.finale = option.answer;
    gainXp(game, 250, true); game.player.gold += 150;
    open(game, 'dialog', 'Une aube pour Kavok', [
      option.answer ? 'Un foyer commun accueille ceux qui cherchent une histoire et un abri.' : 'Huit feux brillent dans huit régions. Aucune nuit ne les possédera tous.',
      'Vous avez réuni les feux. Les habitants se souviennent de vos décisions.',
      'Les quêtes secondaires, l\'artisanat et les expéditions restent jouables après cette conclusion.',
      'Au puits de Clairval, une petite femme vient d\'ouvrir un comptoir. Objets perdus, dit la pancarte.',
    ], 'fire'); log(game, 'Les huit histoires ont retrouvé une aube.');
  } else return null;
  return true;
}

export function fastTravel(game, areaId) {
  if (game.ui || !areaFor(game)?.safe || !WORLD[areaId]?.safe || WORLD[areaId].interior || !game.visited.includes(areaId)) return false;
  game.area = areaId;
  Object.assign(game, areaId === 'village' ? { x: 30, y: 19 } : areaId === 'crossroads' ? { x: 31, y: 14 } : WORLD[areaId].arrive ? { x: WORLD[areaId].arrive[0], y: WORLD[areaId].arrive[1] } : { x: 30, y: 19 });
  game.log.push('Voyage vers ' + WORLD[areaId].name + '.'); game.log = game.log.slice(-12);
  return true;
}
