// What the act of the Registry brings besides its errands: the first page of the book, and a pair of socks.
export default {
  errand: 'act.tale6', town: 'village',
  page: {
    region: 'act', line: 'Ligne 1', name: 'Une nuit',
    found: ['La première page du Registre. Le papier est si vieux qu\'il est redevenu doux. En bas, l\'encre est toute neuve.'],
    text: ['Objet : une nuit. État : comme neuve.', 'Donnée par Alban, à son reflet, au puits de Clairval. Le premier soir.', 'Motif : "Il a demandé si on pouvait recommencer."', 'Coût : resté en blanc pendant huit cents ans. Rempli depuis, de la même main. Elle ne tremble plus.'],
    margin: {
      end: 'Nuit terminée. Elle a duré jusqu\'au matin, comme les autres. J\'ai fermé le livre. Il n\'a pas protesté. Moi non plus.',
      give: 'Nuit donnée à tout un village. Je n\'ai pas su répartir : tout le monde l\'a eue en entier. Le règlement ne sait pas faire cela. J\'ai fermé le règlement.',
      walk: 'Nuit sortie prendre l\'air. Rentre tous les soirs. J\'ai demandé si je devais la compter comme rendue. On m\'a rapporté un coquillage. Je l\'ai mis sur la case.',
    },
  },
  item: { id: 'chaussettes', name: 'Les deux chaussettes', text: 'Reprisées toutes les deux. Alban vous les a mises dans la main. "Elles ont assez attendu."', trait: { regen: 0.01, after: 0.06 } },
  drawing: { base: 'white', tint: { '=': 'red', '#': 'gold', '~': 'blue' }, raw: String.raw`
 .==.  .==.
 |  |  |  |
 |~~|  |~~|
 |  \_ |  \_
 '#__) '##_)
` },
  rumor: { label: 'Trois cents pas', text: 'Un vieil homme habite la petite rue, depuis peu. Il connaît toutes les pierres du puits par leur numéro. Quand on lui demande sa route, il répond : "Elle est là."' },
  foe: { name: 'Le Registre', blows: ['Page tournée, d\'un coup sec', 'Marque-page autour des poignets', 'Il vous raye', 'Tout le poids de quatre mille lignes'], voice: 'cry-small' },
};
