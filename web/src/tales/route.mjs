// What the six companions of the road leave at the end of their tales (src/mates). No page: the Registry had nothing of theirs.
export default [
  {
    errand: 'hugues.tale4', town: 'peaks.town',
    item: { id: 'motdepasse', name: 'Le mot de passe', text: 'Un petit papier plié en huit. Hugues l\'a retrouvé dans sa doublure. Dedans, il y a écrit : "Entrez."', trait: { calm: 0.08, armor: 0.04 } },
    drawing: { base: 'white', tint: { '~': 'gold', '#': 'red' }, raw: String.raw`
   ._____.
  /|~~~~~|\
 / | ~~~ | \
 \ |_____| /
  \|  #  |/
   '-----'
` },
    rumor: { label: 'Une porte sans mur', text: '"Il y a une porte, au Carrefour", dit quelqu\'un. "J\'ai fait le tour. Puis j\'ai frappé quand même. Le monsieur était si content que je suis rentré deux fois."' },
    foe: { name: 'La Relève', blows: ['Au pas, droit dessus', 'La hallebarde, à l\'heure juste', 'Une nuit blanche', 'Toute la garde, d\'un seul pas'], voice: 'cry-metal' },
  },
  {
    errand: 'balbine.tale4', town: 'fen.town',
    item: { id: 'demibrique', name: 'La demi-brique de Balbine', text: 'Elle vient du four de la rue du Four. Balbine l\'a coupée en deux avec un fil. Elle est toujours un peu tiède.', trait: { hp: 0.07, after: 0.04 } },
    drawing: { base: 'red', tint: { '~': 'gold', '=': 'white' }, raw: String.raw`
     ~ ~
    ~ ~ ~
   .------.
  /======/|
 |______| /
 |______|/
` },
    rumor: { label: 'Le pain est arrivé', text: '"Une vieille dame a mis la table sur la place", dit quelqu\'un. "Elle m\'a dit : vous êtes en retard. Je ne la connaissais pas. J\'ai dit pardon, et je me suis assis."' },
  },
  {
    errand: 'domitille.tale4', town: 'frost.town',
    item: { id: 'poucedeblanc', name: 'Un pouce de blanc', text: 'Un coin de carte où il n\'y a rien de dessiné. Domitille a écrit dessous : "Exprès."', trait: { luck: 0.02, gather: 1, gold: 0.05 } },
    drawing: { base: 'wood', tint: { '~': 'blue', '*': 'red' }, raw: String.raw`
  .--------.
  |~~  /\  |
  | ~~/  \ |
  |*..    ||
  |  ..    \
  '-----.__/
` },
    rumor: { label: 'La carte fausse', text: '"J\'ai suivi la nouvelle carte", dit quelqu\'un. "Je me suis perdu dans le blanc, comme elle avait marqué. J\'ai trouvé un très joli endroit. Je ne dirai pas où. Il n\'est pas dessus."' },
  },
  {
    errand: 'lancelin.tale4', town: 'gold.town',
    item: { id: 'autregant', name: 'L\'autre gant', text: 'Un gant de la main gauche, en chevreau rouge. Lancelin jure qu\'il ne l\'a pas pris. On vous l\'a donné. Il n\'en revient pas.', trait: { opener: 0.1, attack: 0.04 } },
    drawing: { base: 'red', tint: { '=': 'gold', 'o': 'white' }, raw: String.raw`
    _ _ _
   | | | |_
   | | | | |
  _|     | |
  \_     o/
    |====|
` },
    rumor: { label: 'Des gants par la fenêtre', text: '"On est entré chez moi cette nuit", dit une dame. "On m\'a laissé un gant. Le bon. Et on a refermé la fenêtre, qui ne fermait plus depuis des années."' },
    foe: { name: 'Le Dépareillé', blows: ['Une gifle de la main gauche', 'Une gifle de la main gauche, encore', 'Tous les gants à la fois', 'La main droite'], voice: 'cry-small' },
  },
  {
    errand: 'godefroy.tale4', town: 'quilt.town',
    item: { id: 'nezdebois', name: 'Le nez de rechange', text: 'Un petit nez de bois, peint en rouge. Petit-Jean le prête. "On ne sait jamais", dit-il. "Le vôtre a l\'air fragile."', trait: { magic: 0.05, luck: 0.02 } },
    drawing: { base: 'red', tint: { 'o': 'white', '|': 'wood', '-': 'wood' }, raw: String.raw`
     .--.
    / o  \
   (      )
    \    /
     '--'
      ||
` },
    rumor: { label: 'Deux voix', text: '"Le grand a parlé", dit quelqu\'un. "Au milieu du numéro. Il a dit : non. La marionnette a eu un trou de mémoire. On a applaudi un quart d\'heure."' },
    foe: { name: 'Le Trac', blows: ['Un trou de mémoire', 'La gorge sèche', 'Mille yeux dans le noir', 'Le rideau, sans prévenir'], voice: 'cry-shade' },
  },
  {
    errand: 'penombre.tale4', town: 'lune.town',
    item: { id: 'ombrepapier', name: 'Une ombre en papier', text: 'Un cerf découpé dans du papier noir. Devant une lampe, il joue au ballon. Pénombre l\'a fait un peu trop grand, exprès.', trait: { attack: 0.05, finish: 0.1 } },
    drawing: { base: 'violet', tint: { 'o': 'gold', 'Y': 'white' }, raw: String.raw`
   \Y/ \Y/
     \_/
    / o|___
    \_|    \
      |_  _|
  o   |_||_|
` },
    rumor: { label: 'La séance de neuf heures', text: '"À Plus-Bas, il y a un mur qui raconte", dit quelqu\'un. "On apporte sa chaise. Personne n\'est devant la lampe. Une vieille dame corrige les chapeaux."' },
    foe: { name: 'Le Plein Midi', blows: ['Une lumière sans bord', 'Plus un coin d\'ombre', 'Douze coups, tous ensemble', 'Le blanc'], voice: 'cry-fire' },
  },
];
