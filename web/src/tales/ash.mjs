// L'homme qui disait oui: what the tale of Les Terres de scories brings outside its region.
export default {
  page: { region: 'ash', line: 'Ligne 4 123', name: 'Un non',
    found: ['Le verrou coince un peu. Derrière le pêne, il y a une feuille pliée, réglée comme un livre de comptes. Elle sent la carotte.'],
    text: ['Objet : un non. Petit, noir, en parfait état. Refuse d\'être rangé.', 'Donné par Anselme, forgeron, à un baquet de trempe. Il y a vingt ans, le soir.', 'Motif : "Pour ne plus faire de peine."', 'Coût : des oui, pour tout le monde, du même modèle. Une personne attendait le sien. Elle n\'a jamais su s\'il était vrai. Lui non plus.'],
    margin: { him: 'Non rendu à son propriétaire. Je lui ai demandé de signer un reçu. Il a dit non. C\'est le plus beau reçu du Registre.', door: 'Non monté en serrure. J\'ai voulu vérifier qu\'elle marchait, un soir de pluie. Elle marche.', maud: 'Non confié à une tierce personne. J\'ai demandé si c\'était bien réglementaire. Elle a dit non. Je n\'ai pas insisté.' } },
  item: { id: 'verrou', name: 'Verrou de poche', text: 'Il ferme de l\'intérieur. C\'est toute la différence.', trait: { calm: 0.1, thorns: 0.1 } },
  drawing: { base: 'steel', tint: { '=': 'amber', '[': 'gold', ']': 'gold', o: 'copper' }, raw: String.raw`
  .-------.
  |o     o|
 =====[]===
  |o     o|
  '-------'
` },
  rumor: { label: 'Non', text: 'À Braisevive, quelqu\'un a dit non, lundi. Tout le monde est allé voir. C\'était très bien fait, avec une raison.' },
  foe: { name: 'La Bonne Volonté', blows: ['Coup de main', 'Petit service', 'Grande accolade', 'Tout ce qu\'elle a promis, d\'un coup'], voice: 'cry-metal' },
};
