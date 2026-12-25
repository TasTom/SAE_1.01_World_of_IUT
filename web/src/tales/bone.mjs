// What the tale of this region brings besides its errands: a leash the dog used to hold himself.
export default {
  page: { region: 'bone', line: 'Ligne 4 127', name: 'Un chagrin',
    found: ['Dans la poignée de la laisse, roulée serré, il y a une feuille. Elle a pris la forme d\'une main. C\'est une page du même gros livre.'],
    text: ['Objet : un chagrin. 11 kilos 400. État : neuf.', 'Donné par Éloi, guide, à un bassin de dragon plein d\'eau de pluie. Il y a vingt ans, le soir.', 'Motif : "Je le reprendrai dimanche. Demain, j\'ai du monde."', 'Coût : il sait tout de lui, au gramme près. Il ne sait plus pourquoi il l\'a pesé.'],
    margin: { whole: 'Chagrin rendu. Le donateur l\'a serré contre lui avant que je sorte le reçu. J\'ai signé à sa place. J\'ai rangé la chaise.', walk: 'Chagrin conservé, à la demande de tout le monde. Je lui ai mis une couverture, ce n\'est pas prévu. Je laisse la chaise, pour le cas où.', share: 'Chagrin sorti en douze parts. J\'en ai reçu quatre cents grammes. Je ne connaissais même pas ce chien. La chaise a servi : je me suis assis.' } },
  item: { id: 'laisse', name: 'Laisse de Tibia', text: 'C\'est le chien qui la tenait. On rentre toujours un peu plus tard que prévu.', trait: { after: 0.06, calm: 0.08 } },
  drawing: { base: 'red', tint: { o: 'gold', J: 'steel', '=': 'orange' }, raw: String.raw`
   .===.
  //   \\_
  \\__ //\\
   '==='  \\
      _   //
     J_o==/
` },
  rumor: { label: 'La visite d\'Éloi', text: 'La visite d\'Éloi est complète jusqu\'au printemps. Les gens viennent pour quarante dragons, et ils repartent en parlant d\'un chien.' },
  foe: { name: 'Le Gros Chagrin', blows: ['Reniflement', 'Hoquet', 'Grosse larme', 'Tout qui revient d\'un coup'], voice: 'cry-slime' },
};
