// What the tale of the question in the barrel brings besides its errands.
export default {
  page: { region: 'rust', line: 'Ligne 4 129', name: 'Une question',
    found: ['Le manche du cueilloir est entouré d\'une feuille, bien serrée, nouée avec un brin de paille. On dirait une poignée. C\'est une page du gros livre. Elle sent la pomme.'],
    text: ['Objet : une question. Sept mots et un point d\'interrogation. N\'a jamais servi.', 'Donnée par Léopold, huit ans, à un tonneau de pluie, sur l\'Allée des feuilles. Il y a vingt ans, le soir.', 'Motif : "Je la poserai demain."', 'Coût : la réponse est partie quand même, tous les jours, sans savoir à quoi. Et le donateur n\'a plus rien demandé à personne. Pas même le sel.'],
    margin: { ask: 'Question rendue, et posée, avec vingt ans de retard. Réponse : un signe de tête. J\'ai coché "oui". Il n\'y avait pas de case pour le reste.', turn: 'Question posée par la personne qui devait y répondre. J\'ai retourné le formulaire. Il se lit très bien dans ce sens-là.', keep: 'Question versée au pied d\'un pommier. Réponse : oui. C\'est la seule ligne où la réponse a suffi. J\'ai refermé le dossier sans faire de bruit.' } },
  item: { id: 'cueilloir', name: 'Petit cueilloir de Toinette', text: 'Taillé pour un enfant de huit ans. De profil, on dirait une question. Il attrape ce qui était trop haut.', trait: { opener: 0.1, gold: 0.1 } },
  drawing: { base: 'wood', tint: { o: 'red', '~': 'orange', "'": 'green' }, raw: String.raw`
   .--.
  /    \  '
       / (o)
    .-'
    |
    ~
` },
  rumor: { label: 'tale', text: 'On a enfin su à quoi Toinette répondait. Tout le monde a fait semblant de l\'avoir toujours su. Ursule a pleuré dans les coings, et ils sont meilleurs.' },
  foe: { name: 'La Question', blows: ['Petit "dis"', 'Éclaboussure', 'Seau d\'eau froide', 'Tout le tonneau d\'un coup'], voice: 'cry-slime' },
};
