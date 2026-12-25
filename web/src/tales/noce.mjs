// What "Les deux noces" brings besides its errands. No page: these two gave nothing to the Registry, they only asked.
export default {
  errand: 'noce.tale11', town: 'moor.town',
  item: { id: 'noeud', name: 'Nœud de noce', text: 'Un bout de la Traîne, noué par Capucine. Dix-neuf lieues tiennent dans la boucle de gauche.', trait: { hp: 0.05, gold: 0.1 } },
  drawing: { base: 'white', tint: { '#': 'gold', '*': 'red' }, raw: String.raw`
  .-.  .-.
 (  \ /  )
  '-(##)-'
   / /\ \
  / /  \ \
  '*    *'
` },
  rumor: { label: 'Les deux noces', text: '"Vingt ans pour traverser un pré", dit quelqu\'un, à l\'auberge. "Ma grand-mère disait qu\'on ne va qu\'une fois vers quelqu\'un. Elle a mis onze ans. Le voisin habitait en face."' },
  foe: { name: 'La Traîne', blows: ['Un pan de dentelle, en travers', 'Un nœud, joliment fait', 'Un tour de plus', 'Dix-neuf lieues d\'un seul coup'], voice: 'cry-small' },
};
