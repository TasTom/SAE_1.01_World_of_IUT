// What each beast found again does when it is sent forward. It costs no turn: the beast
// goes, comes back, and needs a few turns to be proud of itself.
// hit: share of the best plain blow of the traveller. Same words as the techniques.
const REST = 4;
const LIST = {
  biscotte: ['Coup de griffe distrait', 'Biscotte griffe en regardant ailleurs.', { hit: 0.55, bleed: 3 }],
  flaque: ['Fausse note', 'Monsieur Flaque chante. Tout le monde en face perd de sa force.', { weaken: 2, wide: 1 }],
  carillon: ['Front contre front', 'Carillon salue, à sa façon. On entend la cloche.', { hit: 0.6, chill: 2 }],
  amirale: ['Charge en cacardant', 'L\'Amirale traverse les rangs, ailes ouvertes.', { hit: 0.35, wide: 1 }],
  pressee: ['Elle arrive', 'Pressée se met devant. Cela prend un moment, mais elle y est.', { shield: 0.12 }],
  tricot: ['Mordre le tricot', 'Tricot attrape une manche, et ne lâche plus.', { hit: 0.5, weaken: 2 }],
  calin: ['Gros câlin', 'Câlin serre très fort. Il est couvert de piquants.', { hit: 0.55, bleed: 3 }],
  allumette: ['Battement d\'ailes', 'Allumette bat des ailes. Des étincelles partent partout.', { hit: 0.25, burn: 3, wide: 1 }],
  chut: ['Regard fixe', 'Chut regarde. On se tait, et la braise revient.', { mana: 0.12 }],
  baron: ['Deux sabots', 'Baron recule d\'un pas. C\'était pour prendre de l\'élan.', { hit: 0.75 }],
  dimanche: ['Bousculade', 'Dimanche passe au milieu, à la recherche de quelque chose à manger.', { hit: 0.4, wide: 0.8 }],
  dernier: ['Petite flamme', 'Petit-Dernier souffle. Il est aussi surpris que vous.', { hit: 0.5, burn: 4 }],
  express: ['Bave d\'arrivée', 'Express a laissé une trace. Quelqu\'un marche dedans.', { hit: 0.3, chill: 3, wide: 0.6 }],
  feuille: ['Souffle tiède', 'Feuille souffle sur vos plaies. Cela sent la mousse.', { heal: 0.1 }],
  bulle: ['Grosse bulle', 'Bulle vous met dans une bulle. Elle tient presque.', { shield: 0.13 }],
  minute: ['Une minute', 'Minute remonte sa montre. Vos techniques reviennent un tour plus tôt.', { hurry: 1 }],
  bobine: ['Point de suture', 'Bobine recoud, vite, avec les dents.', { heal: 0.1 }],
  doudou: ['S\'asseoir', 'Doudou s\'assied. Quelqu\'un était là.', { hit: 0.7, weaken: 2 }],
  chiffon: ['Dans les jambes', 'Chiffon passe entre toutes les jambes, deux fois.', { hit: 0.4, wide: 0.8 }],
  pate: ['Tache d\'encre', 'Pâté s\'étale. En face, on ne voit plus très bien où frapper.', { weaken: 3 }],
  parenthese: ['Se refermer', 'Parenthèse se referme sur un doigt.', { hit: 0.75 }],
  asterisque: ['Note de bas de page', 'Astérisque mord à la cheville, tout en bas.', { hit: 0.5, bleed: 4 }],
  brioche: ['Coup de langue', 'Brioche vous débarbouille. Vous vous sentez mieux, et collant.', { heal: 0.11 }],
  truffe: ['Fouille', 'Truffe retourne le sol, et ceux qui sont dessus.', { hit: 0.45, wide: 0.8 }],
  meringue: ['Œuf frais', 'Meringue pond. Dans un combat. Vous gobez l\'œuf.', { heal: 0.07, mana: 0.07 }],
};
export const BEAST_MOVES = Object.fromEntries(Object.entries(LIST).map(([id, [name, text, data]]) => ['bete.' + id, { name, text, rest: REST, ...data }]));
