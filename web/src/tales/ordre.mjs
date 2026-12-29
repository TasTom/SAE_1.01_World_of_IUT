// What the four tales of the inn bring besides their errands (src/orders). No page: nobody there gave anything to the Registry.
export default [
  {
    errand: 'rendre.tale6', town: 'fen.town',
    item: { id: 'semelle', name: 'La semelle de Jacquemine', text: 'Usée jusqu\'à la lumière. Elle a fait trois fois le tour de quelqu\'un sans le trouver. Elle connaît tous les chemins sauf un.', trait: { gold: 0.12, after: 0.03 } },
    drawing: { base: 'wood', tint: { 'o': 'gold', '~': 'blue' }, raw: String.raw`
    .---.
   /  o  \
   \ o o /
    )   (
   ( o o )
   '-~~~-'
` },
    rumor: { label: 'Rendu à domicile', text: '"On a sonné chez moi", dit quelqu\'un. "C\'était mon gant. Celui que j\'ai perdu l\'année de mes noces. J\'ai demandé combien je devais. On m\'a dit : bonjour."' },
    foe: { name: 'La Réclamation', blows: ['Une page entière, dans la figure', 'Le tampon, bien au milieu', 'Un numéro de dossier', 'Tout le registre, d\'un coup'], voice: 'cry-paper' },
  },
  {
    errand: 'garder.tale6', town: 'peaks.town',
    item: { id: 'etiquette', name: 'L\'étiquette à votre nom', text: 'Il y a votre nom, et une ligne vide pour écrire où vous allez. Philibert l\'a nouée lui-même. Deux nœuds.', trait: { armor: 0.05, flask: 0.1 } },
    drawing: { base: 'white', tint: { '~': 'gold', 'o': 'red', '=': 'steel' }, raw: String.raw`
   ~~.
  .---o---.
  | ===== |
  | ===   |
  | _____ |
  '-------'
` },
    rumor: { label: 'L\'inventaire du soir', text: '"J\'ai redemandé l\'odeur de mon école", dit un monsieur. "Il l\'avait. Entre craie et mouillé. J\'ai pleuré dans le bocal. Il a mis une seconde étiquette."' },
    foe: { name: 'Le Capharnaüm', blows: ['Une armoire, porte ouverte', 'Une pluie de cuillères', 'Le tiroir du bas, dans les tibias', 'Tout ce qui était rangé debout'], voice: 'cry-giant' },
  },
  {
    errand: 'souffle.tale6', town: 'coast.town',
    item: { id: 'meche', name: 'La mèche de la lampe', text: 'Un petit bout de coton noir, dans une boîte à pilules. Elle a été coupée vingt ans trop tôt. Elle ne vous en veut pas.', trait: { magic: 0.05, calm: 0.06 } },
    drawing: { base: 'violet', tint: { '(': 'gold', ')': 'gold', '|': 'white' }, raw: String.raw`
     (
    ( )
     )
   .-|-.
  (  |  )
   '---'
` },
    rumor: { label: 'La lampe de la fenêtre', text: '"On a soufflé la bougie de mon chien", dit quelqu\'un. "Trois mots. Cela faisait neuf ans que je n\'osais plus changer de tapis. Je l\'ai gardé, finalement. Le tapis."' },
    foe: { name: 'La Veilleuse', blows: ['Une chaleur trop près', 'Elle monte la flamme', 'Quarante ans sans dormir', 'Toute la lumière, d\'un seul coup'], voice: 'cry-shade' },
  },
  {
    errand: 'quatre.tale3', town: 'dunes.town',
    item: { id: 'bol', name: 'Le cinquième bol', text: 'Il est un peu ébréché, et il est à vous. Quand on le tient à deux mains, il est tiède. Même vide.', trait: { hp: 0.06, after: 0.03, luck: 0.02 } },
    drawing: { base: 'blue', tint: { '~': 'gold', '(': 'white', ')': 'white', '5': 'gold' }, raw: String.raw`
     ) ) )
    ( ( (
   _~~~~~~~_
   \       /
    \  5  /
     '---'
` },
    rumor: { label: 'Quatre bols', text: '"L\'auberge du Carrefour a rouvert sa cuisine", dit quelqu\'un. "On m\'a servi sans me demander mon nom. Puis on m\'a demandé mon nom, pour le bol. J\'y retourne demain."' },
  },
];
