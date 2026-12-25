// What the tale of the stopped city brings besides its errands: an appointment, and a scarf.
export default {
  page: {
    region: 'hour', line: 'Ligne 4 131', name: 'Un rendez-vous',
    found: ['L\'écharpe finit par une poche, tricotée exprès. Dedans, une feuille. L\'encre n\'est pas sèche : il en est resté un peu sur la laine. C\'est la dernière ligne de ce soir-là. En dessous, il n\'y a rien.'],
    text: ['Objet : un rendez-vous, pour cinq heures, au pied de la statue. Jamais servi.', 'Donné par Isidore, qui était en avance, à la fontaine de la place. Il y a vingt ans, au bord du soir.', 'Motif : "Pour être sûr de ne pas le manquer."', 'Coût : un rendez-vous gardé n\'a pas lieu. Deux personnes l\'attendent, à quarante pas l\'une de l\'autre. Aucune n\'est en retard.'],
    margin: {
      five: 'Rendu aux deux parties, sur présentation d\'un reçu. La ligne est enfin sèche. J\'ai pu tourner la page. Derrière, il n\'y a rien non plus. J\'ai regardé deux fois.',
      early: 'Non rendu, à la demande des deux parties. Elles prient qu\'on ne les presse pas. L\'encre reste mouillée. Je souffle dessus de temps en temps, sans insister.',
      now: 'Détruit par le porteur. Remplacé par un autre, qui recommence. Cela ferait une ligne toutes les cinq minutes. J\'ai demandé du papier.',
    },
  },
  item: { id: 'echarpe', name: 'Écharpe d\'Isidore', text: 'Trente-neuf pas de long. Le quarantième, c\'était à l\'autre de le faire.', trait: { patience: 0.15, hp: 0.05 } },
  drawing: { base: 'gold', tint: { '~': 'red', '=': 'blue', '"': 'white' }, raw: String.raw`
  .-~~~~-.
 (=(    )=)
  '-~~~~-'
    |==|
    |~~|
    """"
` },
  rumor: { label: 'Rendez-vous', text: 'Sur la place, deux figés se sont mis à parler. Depuis, on dit bonjour à tous les autres, par prudence. C\'est long, mais cela occupe.' },
  foe: { name: 'Le Lapin', blows: ['Coup de patte arrière', 'Excuse en pleine figure', 'Bond de tout son poids', 'Il se pose sur vous'], voice: 'cry-small' },
};
