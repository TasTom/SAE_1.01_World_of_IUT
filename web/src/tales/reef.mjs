// What the tale of the dry quay brings besides its errands: its page, the cork belt, a rumour, the Fish.
export default {
  page: { region: 'reef', line: 'Ligne 4 130', name: 'Un mensonge',
    found: ['Entre deux plaques de liège, une feuille pliée en long. Elle a pris l\'eau, puis le sel, puis onze ans de soleil. Les lettres ont tenu bon. Le papier vient du même gros livre.'],
    text: ['Objet : un mensonge, en trois mots. Très bien entretenu.', 'Donné par Malo, maître-nageur, à la mer, depuis la dernière marche du quai. Il y a vingt ans, le soir.', 'Motif : "Pour ne plus avoir à mentir."', 'Coût : plus personne ne ment, sur ce quai. Le lendemain matin, une enfant y a posé une question.'],
    margin: { thread: 'Mensonge rendu au menteur, qui a signé sans lire. En sortant, j\'ai levé le pied. Je ne saurais dire pourquoi.', truth: 'Mensonge non repris. Il reste en dépôt, dans un coquillage fermé. La vérité est partie à sa place. Elle n\'était inscrite nulle part.', hold: 'Mensonge devenu vrai. Je ne peux plus le ranger à "mensonge". Il n\'y avait pas de rubrique "promesse". J\'en ouvre une.' } },
  item: { id: 'liege', name: 'Ceinture de Katell', text: 'Taille six ans, en liège. Elle ne ferme plus sur personne, mais elle flotte toujours.', trait: { calm: 0.1, eau: 0.08 } },
  drawing: { base: 'orange', tint: { '~': 'blue', '=': 'blue', o: 'gold', ':': 'copper' }, raw: String.raw`
 ~~~~~~~~~~
.--..--..--.
|: || :||: |
| :||: || :|
'--''--''--'
 ====[o]===
` },
  rumor: { label: 'L\'ancre de la bouée', text: 'L\'ancre de la bouée est libre. Katell n\'est plus au bout. Goulven a ouvert la bouteille qu\'il gardait pour le retour de la mer. Il en a servi la moitié. L\'autre attend.' },
  foe: { name: 'Le Poisson grand comme ça', blows: ['Coup de nageoire', 'Gifle de la queue', 'Plongeon à plat ventre', 'Vague grande comme ça'], voice: 'cry-slime' },
};
