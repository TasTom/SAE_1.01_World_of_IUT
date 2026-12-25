// What "Sifflez le traître" brings besides its errands. No page: nobody gave anything away, somebody only stayed to the end.
export default {
  errand: 'confins.tale11', town: 'gold.town',
  item: { id: 'navet', name: 'Le dernier navet', text: 'On ne l\'a pas lancé. On l\'a posé au bord de la scène, tout doucement, avec un ruban.', trait: { opener: 0.18, brace: 0.15 } },
  drawing: { base: 'white', tint: { '#': 'violet', '"': 'green', '~': 'red' }, raw: String.raw`
   \"|"/
   .\|/.
  /#####\
 (~~~~~~~)
  \     /
   '-.-'
` },
  rumor: { label: 'Le dernier acte', text: '"Vingt ans que je siffle ce traître", dit quelqu\'un, à l\'auberge. "Hier, ils ont joué la fin. J\'avais un navet dans la main. Je l\'ai gardé. J\'en ai fait de la soupe, et j\'ai mis deux bols."' },
  foe: { name: 'La Bronca', blows: ['Un sifflet, juste dans l\'oreille', 'Elle prend son souffle', 'Vingt ans, tous à la fois', 'Un navet, bien visé'], voice: 'cry-small' },
};
