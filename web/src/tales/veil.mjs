// What the tale of the Veil brings outside its region file: docs/REGION_FORMAT.md. No code, no import.
export default {
  page: { region: 'veil', line: 'Ligne 4 124', name: 'Un secret',
    found: ['L\'entonnoir fuyait. On l\'avait doublé d\'une feuille roulée, du beau papier, très épais. Personne ne l\'avait lue : tout en haut, il y a écrit "Confidentiel".'],
    text: ['Objet : un secret, petit, tiède. Se remarque surtout quand il manque.', 'Donné par Elric, gardien de pont, à l\'eau, sous la première travée. Il y a vingt ans, le soir, après la soupe.', 'Motif : "Il est trop lourd pour moi tout seul."', 'Coût : il a oublié ce qu\'il cachait, mais pas son visage. Et le pont n\'a plus répondu. Une petite fille a cru qu\'elle écoutait mal.'],
    margin: { elric: 'Secret rendu à son propriétaire, et toujours secret. C\'est la première fois que je coche les deux cases.', nora: 'Secret remis à l\'intéressée. Ce n\'en est donc plus un. J\'ai voulu rayer la ligne. Elle a demandé si elle pouvait la garder.', all: 'Secret réparti entre quarante personnes. Poids par personne : négligeable. Je fais partie des quarante. Ne le dites pas.' } },
  item: { id: 'entonnoir', name: 'Entonnoir d\'Elric', text: 'Le petit bout porte des marques de dents. Ce qu\'on y dit ressort plus grave, et un peu plus gentil.', trait: { patience: 0.12, kindle: 0.012 } },
  drawing: { base: 'steel', tint: { '~': 'gold', ':': 'white', 'o': 'copper', '"': 'wood' }, raw: String.raw`
 .~~~~~~~.
(_________)o
 \ :     /
  \ :   /
   '-.-'
     "
` },
  rumor: { label: 'Bonsoir', text: 'Le soir, on dit bonne nuit au premier pont, en passant. Il y a toujours quelqu\'un pour répondre.' },
  foe: { name: 'Le Secret trop bien gardé', blows: ['Coup de coude discret', 'Regard qui en dit long', 'Il se retient de tout son poids', 'Il s\'assied sur la question'], voice: 'cry-shade' },
};
