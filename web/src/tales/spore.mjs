// Une peur bleue: what the tale of les Lueurs profondes brings besides its errands.
export default {
  page: { region: 'spore', line: 'Ligne 4 128', name: 'Une peur bleue',
    found: ['La miette était roulée dans un cornet de papier. Le cornet, c\'est la page. Les lettres tremblent un peu. On les lit mieux en marchant.'],
    text: ['Objet : une peur du noir. Petite. Prévoir de la place.', 'Donnée par Prudence, jardinière, à une goutte d\'eau, sous la montagne. Il y a vingt ans, le soir.', 'Motif : "Juste pour ce soir."', 'Coût : elle n\'est jamais revenue la chercher. Pour revenir, il aurait fallu avoir peur de l\'avoir perdue.'],
    margin: {
      back: 'Peur rendue à la donatrice, qui l\'a mise aussitôt. Elle m\'a demandé si ma lampe tiendrait jusqu\'au bout. Je n\'y avais jamais pensé. Depuis, j\'y pense.',
      hand: 'Peur sortie du Registre, sans être rendue. Profession déclarée : garde-fou. J\'ai dû créer la case.',
      crumbs: 'Peur distribuée en cent douze parts. J\'ai eu la mienne. Je travaille désormais avec la lampe allumée. C\'est pour mieux relire.',
    } },
  item: { id: 'miette', name: 'La Miette de peur', text: 'Elle tremble juste avant vous. On prend l\'habitude de l\'écouter.', trait: { calm: 0.08, brace: 0.12 } },
  drawing: { base: 'bone', tint: { '*': 'ice', o: 'blue', '~': 'grey' }, raw: String.raw`
   . *o* .
  \-*ooo*-/
   \ ~~~ /
    \ ~ /
     \~/
      v
` },
  rumor: { label: 'Peur', text: 'On a enfin mis quelque chose autour du trou, dans les jardins. Vingt ans qu\'on disait "attention", et que personne n\'y faisait attention.' },
  foe: { name: 'La Peur bleue', blows: ['Cri aigu', 'Elle s\'agrippe', 'Énorme sursaut', 'Elle touche le plafond, et retombe'], voice: 'cry-shade' },
};
