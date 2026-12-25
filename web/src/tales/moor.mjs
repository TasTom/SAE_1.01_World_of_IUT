// What the tale of the moor brings besides its errands: the page of a goodbye, a kettle, a rumour.
export default {
  page: {
    region: 'moor', line: 'Ligne 4 125', name: 'Un au revoir',
    found: ['Roulée au fond du bec, une feuille encore tiède. Elle a dû boucher un peu le passage. L\'écriture y monte en spirale, sans avoir bavé.'],
    text: ['Objet : un au revoir, modèle courant, pour trois semaines.', 'Donné par Enora, douze ans, à une bouilloire. Il y a vingt ans, le soir, en faisant semblant de dormir.', 'Motif : "Si on ne se le dit pas, elle n\'est pas partie."', 'Coût : elle n\'est pas partie. Elle n\'a donc jamais pu revenir.'],
    margin: {
      say: 'Au revoir rendu, et prononcé deux fois, dont une par une adulte. Retour prévu dans vingt et un jours. J\'ouvre une colonne "Retours". Il a fallu tracer les lignes.',
      keep: 'Au revoir refusé par les deux parties. Il dort sous un bol. Il m\'a semblé qu\'il était bien. Je n\'ai pas insisté.',
      both: 'Au revoir rendu à toute une lande, qui l\'a fait suivre. Signatures : quarante, plus un aboiement. L\'aboiement est très lisible.',
    },
  },
  item: { id: 'bouilloire', name: 'Bouilloire d\'Azénor', text: 'Elle siffle, maintenant. Mais seulement quand quelqu\'un s\'en va.', trait: { calm: 0.1, regen: 0.008 } },
  drawing: { base: 'copper', tint: { '~': 'white', '=': 'wood', o: 'gold', '-': 'amber' }, raw: String.raw`
    .==.  ~
  __|oo|__ ~
 /        \/
| -------- |
|          |
 \________/
` },
  rumor: { label: 'Bouilloire', text: 'On a entendu siffler une bouilloire d\'un bout à l\'autre de la lande. Depuis, quand quelqu\'un s\'en va, on se lève pour le lui dire. Même à cinq heures. Surtout à cinq heures.' },
  foe: { name: 'La Bouilloire qui se retient', blows: ['Goutte brûlante', 'Coup de bec', 'Le couvercle claque', 'Vingt ans de vapeur'], voice: 'cry-fire' },
};
