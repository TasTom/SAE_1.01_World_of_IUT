// What "Le mot qui commence par mer" leaves behind: a page, a sickle, a rumour, the manners of a mule.
export default {
  page: { region: 'gold', line: 'Ligne 4 126', name: 'Un merci',
    found: ['Autour du manche de la faucille, une feuille enroulée quatre fois. Elle était là pour que cela ne glisse pas. La sueur a passé, l\'encre a tenu.'],
    text: ['Objet : un merci. Onze perches sur quatre. Ne passe pas les portes.', 'Donné par Ferréol, arpenteur, à un abreuvoir à chevaux. Il y a vingt ans, le soir.', 'Motif : "Je le dirai mieux plus tard."', 'Coût : sept mille nuits de clous, de soupe et de chaussettes, pour savoir ce qui n\'allait pas. Tout allait bien. Il manquait cinq lettres.'],
    margin: { whole: 'Merci rendu d\'une seule pièce. La destinataire a signé, puis elle s\'est assise. J\'ai ajouté la chaise à l\'inventaire.', change: 'Merci fractionné. J\'ai ouvert 7 300 lignes, j\'en suis à la douzième. Le donateur m\'a remercié pour l\'encre. J\'ai dû ouvrir une ligne.', field: 'Merci distribué à la commune. Le donateur a payé en nature, de nuit, avec une faux d\'emprunt. Reçu : "Il fait beau." Vérification faite, il pleuvait.' } },
  item: { id: 'faucille', name: 'Faucille d\'une nuit', text: 'Elle a coupé un champ entier avant l\'aube. Pas trop court.', trait: { gather: 1, finish: 0.12 } },
  drawing: { base: 'steel', tint: { '#': 'wood', '=': 'white' }, raw: String.raw`
    .--._
   /  _  \
  |  / \  |
  |  |  '-'
   \ \_
    '==##
` },
  rumor: { label: 'Le mot en entier', text: '"Merci", dit quelqu\'un, sur la place. "De rien", répond quelqu\'un d\'autre. Très loin, dans les champs, un mulet proteste.' },
  foe: { name: 'Brave, mulet reconnaissant', blows: ['Coup de langue', 'Salut du front, en pleine poitrine', 'Accolade à quatre sabots', 'Toute sa gratitude, au galop'], voice: 'cry-beast' },
};
