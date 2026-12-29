// Deeds: long goals read from what the save already knows. A deed reached is kept
// for good and gives renown; renown gives titles, and a title a small lasting trait.
import { TRADES, TRADE_MAX, MASTERPIECES, tradeLevel } from './trades.mjs';
import { LOST_THINGS } from './reserve.mjs';
import { REGIONS, FAR_REGIONS, ALL_REGIONS } from './campaign-content.mjs';
import { ZONE_REGIONS } from './regions/index.mjs';
import { lairsOf, lairId } from './lair-builder.mjs';
import { ALL_ERRANDS } from './town-quests.mjs';
import { ITEMS } from './world.mjs';
import { TRINKETS } from './gear.mjs';
import { SETS, heldOf } from './sets.mjs';
import { knownTechniques, TECHNIQUES } from './techniques.mjs';
import { BESTIARY, defeatedEnemies } from './bestiary.mjs';
import { PACTS, pactsFound, CHRONICLES, chroniclesKnown, embers, firesLit, farFires } from './saga.mjs';
import { ISLES_PLAYED } from './isles/index.mjs';
import { HALLS } from './court.mjs';
import { WONDERS } from './wonders.mjs';
import { STRAYS } from './strays.mjs';
import { treePoints, AFFINITY_MAX } from './paths.mjs';
import { ELEMENT_IDS } from './elements.mjs';
import { EVENINGS, eveningsBack } from './evenings.mjs';
import { GUESTS, ROAD_FIRES } from './table.mjs';
import { PIECES, SOUVENIRS, souvenirsHome } from './home.mjs';
import { HOUSE_IDS } from './orders/orders.mjs';
import { rankOf, townsOf, TOWN_IDS } from './orders/rules.mjs';
import { MATE_IDS, MATE_QUESTS } from './mates/mates.mjs';
import { rankWith, TRUST } from './mates/rules.mjs';

const slain = (game, ids) => ids.filter(id => game.defeated.includes(id)).length;
const LAIR_BOSSES = ZONE_REGIONS.flatMap(lairsOf).map(place => lairId(place) + '.boss');
const LAIR_ERRANDS = ALL_ERRANDS.filter(quest => quest.lair);
const PRIZES = ZONE_REGIONS.flatMap(lairsOf).map(place => lairId(place) + '.prize');
const ISLE_BOSSES = ISLES_PLAYED.filter(isle => isle.boss).map(isle => 'isle.' + isle.id + '.boss');
const HALL_BOSSES = HALLS.map((_, i) => 'court.h' + (i + 1) + '.boss');
const WILDS = ALL_REGIONS.map(region => region.id + '.wild');
const held = (game, ids) => ids.filter(id => game.bag[id] > 0).length;

// One line per family: [group, what is counted, goal by goal: [count, name, words]].
const FAMILIES = [
  ['La route', g => g.player.level, [[10, 'Bonnes chaussures', 'Atteindre le niveau 10.', 5], [25, 'Jambes de facteur', 'Atteindre le niveau 25.', 10], [50, 'Le demi-siècle', 'Atteindre le niveau 50.', 20], [100, 'Trois chiffres', 'Atteindre le niveau 100.', 40], [200, 'Il n\'y a plus de numéro après', 'Atteindre le niveau 200.', 100]]],
  ['La route', g => WILDS.filter(id => g.visited.includes(id)).length, [[3, 'Curieux', 'Marcher dans trois régions.', 5], [9, 'Plus loin que le facteur', 'Marcher dans neuf régions.', 15], [WILDS.length, 'La carte, en entier', 'Marcher dans toutes les régions.', 40]]],
  ['La route', g => g.steps, [[2000, 'Semelles neuves', 'Faire deux mille pas.', 5], [20000, 'Semelles d\'occasion', 'Faire vingt mille pas.', 15], [100000, 'Pieds nus', 'Faire cent mille pas.', 40]]],
  ['Les feux', firesLit, [[1, 'Une allumette', 'Rallumer un feu régional.', 5], [4, 'La moitié du ciel', 'Rallumer quatre feux régionaux.', 10], [REGIONS.length, 'Huit fumées', 'Rallumer les huit feux.', 25]]],
  ['Les feux', farFires, [[3, 'Hors des cartes', 'Rallumer trois feux des Confins.', 15], [FAR_REGIONS.length, 'Les Confins ont un nom', 'Rallumer tous les feux des Confins.', 50]]],
  ['Les gens', g => g.townQuests.completed.length, [[5, 'Serviable', 'Rendre cinq services.', 5], [20, 'On vous garde une chaise', 'Rendre vingt services.', 15], [45, 'On vous garde la chambre', 'Rendre quarante-cinq services.', 30], [ALL_ERRANDS.length, 'Personne n\'attend plus', 'Rendre tous les services du monde.', 60]]],
  ['Les gens', g => LAIR_ERRANDS.filter(quest => g.townQuests.completed.includes(quest.id)).length, [[5, 'Parole tenue', 'Tenir cinq promesses de donjon.', 15], [LAIR_ERRANDS.length, 'Toutes les paroles tenues', 'Tenir toutes les promesses de donjon.', 40]]],
  ['Les profondeurs', g => slain(g, LAIR_BOSSES), [[1, 'Premier sous-sol', 'Vaincre le gardien d\'un donjon.', 5], [8, 'Descendeur', 'Vaincre huit gardiens de donjon.', 20], [LAIR_BOSSES.length, 'Le monde par en dessous', 'Vaincre tous les gardiens de donjon.', 50]]],
  ['Les profondeurs', g => g.campaign.expedition.completed, [[1, 'Aller et retour', 'Terminer une expédition.', 5], [10, 'Habitué du noir', 'Terminer dix expéditions.', 15], [50, 'Le noir vous salue', 'Terminer cinquante expéditions.', 40]]],
  ['Les combats', g => g.defeated.length, [[50, 'Bras fatigué', 'Remporter cinquante combats.', 5], [250, 'Bras solide', 'Remporter deux cent cinquante combats.', 20], [600, 'Quel bras ?', 'Remporter six cents combats.', 45]]],
  ['Les combats', g => g.bounties.total, [[3, 'Un tableau vide', 'Remplir trois contrats d\'auberge.', 5], [15, 'Homme ou femme de confiance', 'Remplir quinze contrats.', 15], [60, 'L\'aubergiste vous tutoie', 'Remplir soixante contrats.', 40]]],
  ['Les collections', g => [...defeatedEnemies(g)].filter(id => BESTIARY[id]).length, [[20, 'Carnet de croquis', 'Consigner vingt créatures.', 5], [80, 'Naturaliste', 'Consigner quatre-vingts créatures.', 25], [Object.keys(BESTIARY).length, 'Il n\'y a plus de monstres', 'Consigner toutes les créatures.', 80]]],
  ['Les collections', g => held(g, Object.keys(TRINKETS)), [[5, 'Doigts chargés', 'Trouver cinq bijoux.', 5], [20, 'Tiroir à bijoux', 'Trouver vingt bijoux.', 20], [Object.keys(TRINKETS).length, 'Plus de doigts que de mains', 'Trouver tous les bijoux.', 60]]],
  ['Les collections', g => held(g, PRIZES), [[4, 'Râtelier', 'Rapporter quatre armes ou armures de donjon.', 10], [PRIZES.length, 'Musée', 'Rapporter toutes les pièces de donjon.', 40]]],
  ['Les collections', g => knownTechniques(g).length, [[8, 'Des tours dans la manche', 'Connaître huit techniques.', 10], [20, 'Manche très large', 'Connaître vingt techniques.', 25], [TECHNIQUES.length, 'Plus rien dans la manche', 'Connaître toutes les techniques.', 60]]],
  ['Kovak', g => pactsFound(g).length, [[3, 'Petits caractères', 'Retrouver trois pactes.', 5], [10, 'Notaire', 'Retrouver dix pactes.', 20], [PACTS.length, 'Fin de bail', 'Retrouver tous les pactes.', 50]]],
  ['Kovak', g => chroniclesKnown(g).length, [[4, 'Au coin du feu', 'Connaître quatre chroniques.', 5], [CHRONICLES.length, 'Toute l\'histoire', 'Connaître toutes les chroniques.', 50]]],
  ['Kovak', embers, [[1, 'Pied marin', 'Recevoir la braise d\'un Veilleur.', 10], [6, 'Six feux dans une lanterne', 'Réunir les braises des six îles.', 40]]],
  ['Kovak', g => slain(g, ISLE_BOSSES), [[ISLE_BOSSES.length, 'Rien ne tient les îles', 'Vaincre les gardiens des six îles.', 30]]],
  ['Kovak', g => slain(g, HALL_BOSSES), [[1, 'Ne touchez à rien', 'Ouvrir la première vitrine.', 15], [12, 'Visite guidée', 'Traverser la moitié de la Cour.', 40], [HALL_BOSSES.length, 'Musée fermé', 'Traverser les vingt-quatre salles.', 80]]],
  ['Kovak', g => slain(g, ['kovak']), [[1, 'Le matin', 'Vaincre Kovak.', 100]]],
  ['Kovak', g => (g.saga.ending && !g.saga.pacts.length ? 1 : 0), [[1, 'Sans dette', 'Finir l\'histoire sans qu\'aucun pacte ne vous lie.', 60]]],
  ['La bourse', g => g.player.gold, [[1000, 'Poche lourde', 'Posséder mille pièces d\'or.', 5], [10000, 'Il faut une charrette', 'Posséder dix mille pièces d\'or.', 25]]],
  ['La bourse', g => Object.keys(g.tempers).length, [[1, 'Deux fois au feu', 'Faire retremper une arme rare.', 10]]],
  // New families go last: a deed is known by the place of its line.
  ['La Réserve', g => g.reserve.best, [[1, 'Au bout de la corde', 'Vider un rayon de la Réserve.', 10], [20, 'Magasinier', 'Vider le vingtième rayon.', 30], [35, 'Plus bas que tout', 'Vider le trente-cinquième rayon, niveau 200.', 50], [55, 'Il n\'y a plus d\'étagères', 'Vider le dernier rayon, niveau 300.', 90]]],
  ['La Réserve', g => g.reserve.found.length, [[5, 'Objets trouvés', 'Rendre cinq objets perdus.', 10], [20, 'Bonnes nouvelles', 'Rendre vingt objets perdus.', 25], [LOST_THINGS.length, 'Rien ne manque', 'Rendre les quarante objets.', 60]]],
  ['Chez soi', g => g.home.done.length, [[1, 'De la fumée', 'Rallumer la cheminée de la petite maison.', 5], [5, 'Pendaison de crémaillère', 'Remettre en état cinq choses chez vous.', 15], [PIECES.length, 'Les volets ouverts', 'Remettre toute la maison en état.', 45]]],
  ['Chez soi', g => souvenirsHome(g).length, [[4, 'La première étagère', 'Rapporter quatre souvenirs chez vous.', 10], [12, 'La poussière à faire', 'Rapporter douze souvenirs chez vous.', 20], [SOUVENIRS.length, 'Plus une place vide', 'Rapporter les vingt-quatre souvenirs.', 50]]],
  ['Chez soi', g => g.home.seen.length, [[3, 'Un couvert de plus', 'Recevoir trois visiteurs.', 10], [10, 'Table ouverte', 'Recevoir dix visiteurs.', 30]]],
  ['Les merveilles', g => g.wonders.length, [[3, 'Le nez en l\'air', 'Voir trois merveilles.', 5], [15, 'Un détour de plus', 'Voir quinze merveilles.', 20], [WONDERS.length, 'Rien n\'est trop loin', 'Voir toutes les merveilles de Kavok.', 40]]],
  ['Les feux', g => g.table.fires.length, [[1, 'Un feu au bord de la route', 'Allumer un brasero, au Carrefour des Veilleurs.', 5], [8, 'On voit clair, ici', 'Allumer huit feux des routes.', 20], [ROAD_FIRES.length, 'Toutes les routes ont chaud', 'Allumer tous les feux des routes.', 50]]],
  ['La grande table', g => g.table.guests.length, [[1, 'Un couvert qui sert', 'Faire se lever quelqu\'un, à la Cour de Kovak.', 15], [12, 'Une demi-tablée', 'Ramener douze personnes à la grande table.', 40], [GUESTS.length, 'Le compte y est', 'Remplir les vingt-quatre places.', 90]]],
  ['Les bêtes perdues', g => g.strays.home.length, [[1, 'Un poil sur la veste', 'Rappeler son nom à une bête perdue.', 10], [8, 'Ça miaule derrière vous', 'Ramener huit bêtes perdues.', 25], [STRAYS.length, 'Plus un avis au mur', 'Ramener toutes les bêtes perdues de Kavok.', 60]]],
  ['Le soir d\'avant', g => eveningsBack(g).length, [[1, 'Ce qui était resté', 'Rapporter une chose que Kovak n\'a pas prise.', 15], [12, 'Une malle pleine de riens', 'Rapporter douze choses du soir d\'avant.', 40], [EVENINGS.length, 'Il suffisait de regarder', 'Rapporter les vingt-quatre choses que Kovak n\'a pas prises.', 80]]],
  ['La voie', g => Object.values(g.path?.ranks || {}).reduce((a, b) => a + b, 0), [[5, 'Un métier qui rentre', 'Placer cinq points dans l\'arbre de sa voie.', 5], [18, 'Le bon outil', 'Placer dix-huit points dans l\'arbre de sa voie.', 15], [treePoints(200), 'Rien à ajouter', 'Placer tous les points de l\'arbre.', 50]]],
  ['La voie', g => Math.max(0, ...ELEMENT_IDS.map(id => g.path?.points[id] || 0)), [[30, 'De la famille', 'Porter une affinité à trente.', 10], [AFFINITY_MAX, 'Fait de la même matière', 'Porter une affinité à cent.', 40]]],
  ['Les panoplies', g => SETS.filter(set => heldOf(set, g.bag).length === set.pieces.length).length, [[1, 'Assorti', 'Réunir une panoplie complète.', 10], [8, 'Une garde-robe', 'Réunir huit panoplies complètes.', 30], [SETS.length, 'Rien ne dépasse', 'Réunir toutes les panoplies de Kavok.', 70]]],
  ['Les métiers', g => Math.max(...TRADES.map(trade => tradeLevel(g, trade.id))), [[10, 'Un tablier à soi', 'Atteindre le niveau 10 dans un métier.', 10], [50, 'Du métier', 'Atteindre le niveau 50 dans un métier.', 20], [TRADE_MAX, 'Plus personne à qui demander', 'Atteindre le niveau 100 dans un métier.', 40]]],
  ['Les métiers', g => MASTERPIECES.filter(piece => g.bag[piece.item]).length, [[1, 'Chef-d\'œuvre', 'Achever un chef-d\'œuvre.', 30], [4, 'Les Mains du pays', 'Achever les quatre chefs-d\'œuvre.', 60]]],
  ['L\'almanach', g => g.almanac.pages.length, [[7, 'Une semaine à soi', 'Garder sept pages de l\'almanach.', 10], [30, 'Trente fois merci', 'Garder trente pages de l\'almanach.', 20], [180, 'La moitié du livre', 'Garder cent quatre-vingts pages de l\'almanach.', 40], [366, 'Aucun jour pour lui', 'Garder toutes les pages, même le 29 février.', 90]]],
  ['L\'almanach', g => Object.keys(g.almanac.ends).length, [[1, 'On vous attendait', 'Finir une fête de saison.', 15], [4, 'De toutes les fêtes', 'Finir les quatre fêtes de l\'année.', 45]]],
  ['Les compagnons', g => g.mates.met.length, [[1, 'On sera deux', 'Faire route avec un compagnon.', 5], [MATE_IDS.length, 'Du monde sur la route', 'Avoir fait route avec les six compagnons.', 25]]],
  ['Les compagnons', g => MATE_IDS.filter(id => rankWith(g, id) >= TRUST.length).length, [[1, 'De la famille', 'Atteindre la plus grande confiance avec un compagnon.', 20], [MATE_IDS.length, 'Il faudra une plus grande table', 'Atteindre la plus grande confiance avec les six.', 50]]],
  ['Les compagnons', g => MATE_IDS.filter(id => g.townQuests.completed.includes(MATE_QUESTS[id].at(-1).id)).length, [[1, 'Jusqu\'au bout avec quelqu\'un', 'Finir l\'histoire d\'un compagnon.', 20], [MATE_IDS.length, 'Six histoires qui ne sont pas la vôtre', 'Finir l\'histoire des six compagnons.', 60]]],
  ['Les confréries', g => g.orders.id ? Math.max(...HOUSE_IDS.map(id => rankOf(g, id))) : 0, [[2, 'Quelqu\'un de la maison', 'Atteindre le rang 2 d\'une confrérie.', 10], [5, 'Habillé pour l\'occasion', 'Atteindre le rang 5 d\'une confrérie.', 25], [10, 'On vous écrit à cette adresse', 'Atteindre le rang 10 d\'une confrérie.', 60]]],
  ['Les confréries', g => g.orders.kept, [[5, 'Une semaine de service', 'Remplir cinq missions de confrérie.', 10], [40, 'On compte sur vous', 'Remplir quarante missions de confrérie.', 30]]],
  ['Les confréries', g => (g.orders.id ? townsOf(g, g.orders.id) : 0), [[17, 'Le vent a tourné', 'Avoir dix-sept villages sous sa bannière.', 20], [TOWN_IDS.length + 1, 'Une seule couleur', 'Avoir tous les villages de Kavok sous sa bannière.', 70]]],
  ['Les confréries', g => g.orders.been.length, [[3, 'Trois clefs dans la poche', 'Avoir habité les trois maisons de l\'Auberge des Quatre.', 30]]],
];
export const DEEDS = FAMILIES.flatMap(([group, count, goals], family) => goals.map(([goal, name, text, renown], i) => ({ id: `d${family + 1}-${i + 1}`, group, name, text, goal, renown, count })));
export const DEED_IDS = new Set(DEEDS.map(deed => deed.id));

export const TITLES = [
  { at: 0, name: 'Quelqu\'un de passage' },
  { at: 30, name: 'Porteur de braise', trait: { gold: 0.05 } },
  { at: 90, name: 'Ami des auberges', trait: { flask: 0.06 } },
  { at: 180, name: 'Allume-feu', trait: { hp: 0.03 } },
  { at: 320, name: 'Arpenteur des Confins', trait: { attack: 0.03, magic: 0.03 } },
  { at: 500, name: 'Celui qui ouvre les fenêtres', trait: { armor: 0.04 } },
  { at: 750, name: 'Huitième Veilleur', trait: { hp: 0.04, kindle: 0.01 } },
  { at: 1100, name: 'Le Matin', trait: { attack: 0.04, magic: 0.04, flask: 0.06 } },
];
const RENOWN = Object.fromEntries(DEEDS.map(deed => [deed.id, deed.renown]));
export const renown = game => (game.deeds || []).reduce((sum, id) => sum + RENOWN[id], 0);
export const titleOf = game => TITLES.findLast(title => renown(game) >= title.at);
export const nextTitle = game => TITLES.find(title => title.at > renown(game)) || null;
export const titleTraits = game => { const known = renown(game); return TITLES.filter(title => title.trait && known >= title.at).map(title => title.trait); };
export const deedProgress = (game, deed) => Math.min(deed.goal, deed.count(game));

// Marks what has just been reached. Returns the new deeds, and the new title if any.
export function claimDeeds(game) {
  const before = titleOf(game), fresh = DEEDS.filter(deed => !game.deeds.includes(deed.id) && deed.count(game) >= deed.goal);
  game.deeds.push(...fresh.map(deed => deed.id));
  const title = titleOf(game);
  return { fresh, title: title === before ? null : title };
}
