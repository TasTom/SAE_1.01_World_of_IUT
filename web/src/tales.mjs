// Moments told over the world itself: the first evening, and the first morning.
// Each page is a place, a light, and a few lines. Nothing here changes the game.
import { DEEDS, renown, titleOf } from './deeds.mjs';

const PROLOGUE = [
  { area: 'crossroads', x: 31, y: 14, text: [
    'Vous marchez depuis la tombée de la nuit. La nuit, elle, est tombée depuis bien plus longtemps.',
    'Si quelqu\'un vous demandait d\'où vous venez, vous seriez bien en peine de répondre. Personne ne demande.'] },
  { area: 'frost.town', x: 31, y: 13, alone: true, text: [
    'Autrefois, chaque vallée de Kavok avait son feu. On se les donnait de main en main, comme on donne du pain.',
    'Puis tout s\'est brisé en un seul soir. Chaque royaume est tombé de son côté, avec sa propre nuit. On appelle cela le Bris, faute de savoir ce que c\'était.'] },
  { area: 'village', x: 30, y: 19, text: [
    'Il reste un feu, à Clairval. Il est petit. Quelqu\'un le garde.',
    'On vous a fait une place. On vous a donné de la soupe. On ne vous a pas demandé votre nom.'] },
  { area: 'village', x: 29, y: 18, text: [
    'Vous avez soif. Vous vous penchez sur le puits. L\'eau est si calme qu\'on y voit la corde, la poulie, la lune.',
    'Vous cherchez votre visage. Il n\'y a personne.',
    'La fatigue, sans doute.'] },
];

const MORNING = {
  give: 'Au fond du puits, il y a maintenant une petite lumière. Les enfants lui disent bonjour. Certains jours, elle répond.',
  break: 'Au fond du puits, il n\'y a plus que de l\'eau. Les enfants s\'y penchent pour se faire des grimaces. Elle les rend toutes.',
};
const ending = game => [
  { area: 'village', x: 30, y: 19, day: true, text: [
    'Le matin est arrivé à Clairval un peu en retard. Il avait beaucoup de route.',
    'Mira a laissé le feu allumé quand même. Par habitude, et parce qu\'il y avait de la soupe dessus.'] },
  { area: 'fen.town', x: 31, y: 13, day: true, alone: true, text: [
    'À Pont-Saule, l\'eau a baissé d\'un doigt. C\'est peu. On a planté un bâton pour vérifier, et on est revenu trois fois dans la journée regarder le bâton.'] },
  { area: 'feast.town', x: 31, y: 13, day: true, alone: true, text: [
    'À Soupière, les géants se sont levés de table. L\'un d\'eux a dit : "Bon."',
    'Ils ont fait la vaisselle jusqu\'à midi. C\'était la première fois qu\'il y avait un midi.'] },
  { area: 'village', x: 29, y: 18, day: true, text: [
    MORNING[game.saga.ending] || MORNING.give,
    'Vous vous penchez à votre tour. Vous cherchez votre visage.',
    'Il n\'y a toujours personne. Mais derrière, dans l\'eau, le ciel est clair, et vous savez maintenant à qui il ressemble.'] },
  { area: 'crossroads', x: 31, y: 14, day: true, tally: true, text: [
    'Quelque part, il fait encore nuit chez quelqu\'un. Vous remettez votre manteau.'] },
];

const PRELUDE = [
  { area: 'prelude', x: 5, y: 14, day: true, text: [
    'Avant de descendre vers la vallée de Valombre, le chemin passe par une haute clairière balayée par le vent.',
    'Un vieux gardien y entretient une lanterne, pour que personne n\'entre dans la nuit sans avoir repris son souffle.'] },
  { area: 'prelude', x: 53, y: 14, day: true, alone: true, text: [
    'Cinq petits arrêts avant Clairval : marcher, cueillir, se défendre, ouvrir une grille, puis saluer le gardien du seuil.',
    'Si vous connaissez déjà la route, un raccourci vous attend dès le premier pas.'] },
];

export function taleOf(id, game) {
  return id === 'prelude' ? PRELUDE : id === 'prologue' ? PROLOGUE : id === 'ending' && game.saga.ending ? ending(game) : null;
}
// What the road adds up to, for the last page.
export function tally(game) {
  return [
    ['Niveau', game.player.level], ['On vous appelle', titleOf(game).name],
    ['Adversaires vaincus', game.defeated.length], ['Lieux visités', game.visited.length],
    ['Quêtes accomplies', game.campaign.completed.length + game.townQuests.completed.length],
    ['Exploits', `${game.deeds.length} sur ${DEEDS.length}`], ['Renom', renown(game)],
  ];
}
