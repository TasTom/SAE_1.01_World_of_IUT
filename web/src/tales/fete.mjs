// What "Onze bougies de retard" brings besides its errands. No page: nobody gave anything to the Registry here.
export default {
  errand: 'fete.tale17', town: 'appel.town',
  item: { id: 'douzieme', name: 'La douzième bougie', text: 'Elle est neuve, elle ne s\'allume pas encore. C\'est pour l\'an prochain, a dit Violette. Quand on la tient, on se sent attendu.', trait: { hp: 0.06, calm: 0.08 } },
  drawing: { base: 'gold', tint: { '(': 'gold', ')': 'gold', '|': 'white', '~': 'steel' }, raw: String.raw`
     )
    (.)
    | |
    | |
    | |
  ~~~~~~~
` },
  rumor: { label: 'Onze bougies de retard', text: '"J\'ai été invité à un anniversaire", dit quelqu\'un, au comptoir. "Par une petite qui a dit mon nom comme si c\'était un cadeau. Depuis, je me le redis tout seul."' },
  foe: { name: 'L\'Empêchement', blows: ['Une valise en plein genou', 'Une bonne raison, lancée de près', 'Trois excuses à la suite', 'Le calendrier entier, d\'un seul coup'], voice: 'cry-man' },
};
