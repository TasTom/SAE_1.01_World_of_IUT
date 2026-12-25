// What "La rue qui flotte" brings besides its errands. No page: nobody gave anything to the Registry here, somebody only asked to have it looked after.
export default {
  errand: 'large.tale10', town: 'coast.town',
  item: { id: 'gond', name: 'Gond de Quinze-Marches', text: 'Il vient de la porte de la mairie. Il ne sert plus : elle ne claque plus. Quand on rentre chez soi, il grince un peu, pour prévenir.', trait: { hp: 0.05, calm: 0.1 } },
  drawing: { base: 'gold', tint: { '|': 'wood', '~': 'blue', 'o': 'steel' }, raw: String.raw`
 |  .---.
 |o(  o  )
 |  '-.-'
 |o===='
 |
~~~~~~~~~
` },
  rumor: { label: 'La rue qui flotte', text: '"J\'ai vu passer une rue", dit quelqu\'un, au comptoir. "En pleine mer. Six portes, et un facteur. Il m\'a demandé si j\'avais une adresse. J\'ai dit : la mer. Il a noté."' },
  foe: { name: 'La Rapporteuse', blows: ['Un soulier gauche, lancé fort', 'Quatorze cuillères d\'un seul coup', 'Toute la hauteur de quinze marches', 'Le quai entier, avec ses bancs'], voice: 'cry-small' },
};
