// What a traveller wears besides a weapon and an armour: two rings and a charm.
// Each find has a trait, and some arms have one too (the prizes of the dungeons,
// `trait` in src/lairs/*.mjs). Pure data and wording; the engine applies them.
// Traits and balance notes: docs/EQUIPMENT.md.
import { tierOf } from './region-balance.mjs';
import { TALE_PIECES } from './tales/index.mjs';
export const RINGS_MAX = 2;
export const NEW_WORN = () => ({ rings: [], charm: null });

const find = (slot, name, text, trait, from) => ({ kind: slot, name, text, trait, from, art: [], description: text });

// from   chest: entity id | market: region id, price from its rank | depths: end of an expedition
//        delve: region id, end of an expedition in the depths of that region
//        errand: the last step of the tale of a region
//        craft: region id, a masterpiece made at its workshop (trades.mjs)
export const TRINKETS = {
  ronce: find('ring', 'Anneau de ronce', 'Il pique surtout les autres.', { thorns: 0.2 }, { chest: 'valombre-chest-quarry' }),
  plume: find('charm', 'Plume du copiste', 'Elle écrit encore, les nuits sans lune.', { kindle: 0.04 }, { chest: 'abbey-chest-library' }),

  oeuf: find('charm', 'Œuf de pierre', 'Il ne craquera pas. Vous non plus.', { hp: 0.12 }, { chest: 'fen.lair.coffre-oeufs' }),
  fondeur: find('ring', 'Bague du fondeur', 'Elle ne refroidit jamais tout à fait.', { burn: 0.5 }, { chest: 'peaks.lair.coffre-suif' }),
  cachet: find('ring', 'Cachet de cire', 'On ne le brise qu\'une fois.', { opener: 0.6 }, { chest: 'coast.lair.coffre-ferme' }),
  boucle: find('charm', 'Boucle orpheline', 'L\'autre est restée dans le miroir. Elle attend la fin.', { finish: 0.3 }, { chest: 'dunes.lair.coffre-boudoir' }),
  grelot: find('charm', 'Grelot du traîneau', 'Il tinte juste avant les mauvaises choses.', { calm: 0.25 }, { chest: 'frost.lair.coffre-hiver' }),
  miel: find('charm', 'Goutte de miel dur', 'Elle ne fond pas. On la suce quand on a peur.', { regen: 0.02 }, { chest: 'wild.lair.coffre-ruche' }),
  chaine: find('ring', 'Maillon de cellule', 'Un prisonnier l\'a usé à force d\'attendre.', { patience: 0.45 }, { chest: 'ash.lair.coffre-cellule' }),
  marquepage: find('charm', 'Marque-page tranchant', 'Il garde la page, et parfois un doigt.', { bleed: 0.6 }, { chest: 'veil.lair.coffre-reserve' }),
  ecuyer: find('ring', 'Anneau d\'écuyer', 'Gravé à l\'intérieur : "Tiens-toi droit."', { armor: 0.25 }, { chest: 'moor.lair.coffre-epees' }),
  poids: find('charm', 'Poids menteur', 'Il pèse toujours un peu plus qu\'il ne dit.', { attack: 0.12, gold: 0.15 }, { chest: 'gold.lair.coffre-peseur' }),
  dent: find('ring', 'Dent de lait du dragon', 'Elle est plus longue que votre main. C\'était la petite.', { attack: 0.16, hp: -0.08 }, { chest: 'bone.lair.coffre-moelle' }),
  mousse: find('ring', 'Bague de mousse', 'Elle pousse vers ce qui va mal.', { woe: 0.12 }, { chest: 'spore.lair.coffre-violet' }),
  graine: find('charm', 'Graine de l\'année prochaine', 'Elle a déjà décidé que vous seriez là pour la voir.', { mercy: 1 }, { chest: 'rust.lair.coffre-serre' }),
  perle: find('ring', 'Perle boudeuse', 'Elle s\'illumine quand on ne la regarde pas.', { magic: 0.12 }, { chest: 'reef.lair.coffre-jardin' }),
  montre: find('charm', 'Montre du gardien', 'Elle avance. C\'est voulu.', { brisk: 1 }, { chest: 'hour.lair.coffre-balancier' }),
  de: find('ring', 'Dé à coudre', 'Trop grand pour un doigt, trop petit pour un casque.', { loose: 1, armor: 0.08 }, { chest: 'quilt.lair.coffre-mercerie' }),
  bouton: find('charm', 'Bouton de la première robe', 'Il ferme encore. On ne sait plus quoi.', { regen: 0.015, hp: 0.1 }, { chest: 'quilt.lair2.coffre-malle' }),
  buvard: find('charm', 'Buvard de poche', 'Il a bu trois romans et un procès.', { dry: 1, magic: 0.08 }, { chest: 'ink.lair.coffre-pupitre' }),
  signet: find('ring', 'Anneau de reliure', 'Il tient ensemble ce qui voudrait finir.', { finish: 0.35, attack: 0.05 }, { chest: 'ink.lair2.coffre-relieur' }),
  saliere: find('charm', 'Pincée de sel noir', 'Jetée par-dessus l\'épaule, elle revient toujours dans la poche.', { woe: 0.1, opener: 0.3 }, { chest: 'feast.lair.coffre-epices' }),
  rond: find('ring', 'Rond de serviette', 'Au nom de quelqu\'un qui n\'est jamais venu dîner.', { brace: 0.4, hp: 0.06 }, { chest: 'feast.lair2.coffre-argenterie' }),
  empreinte: find('ring', 'Bague à votre doigt', 'Elle était à votre taille avant que vous n\'arriviez. Elle était même déjà un peu usée.', { opener: 0.25, attack: 0.06 }, { chest: 'mimic.lair.coffre-boutons' }),
  noyau: find('charm', 'Noyau carré', 'Il donne un arbre à angles droits. C\'est très commode, pour les cabanes.', { hp: 0.1, regen: 0.01 }, { chest: 'mimic.lair2.coffre-noyaux' }),

  planete: find('ring', 'Anneau de planète', 'C\'est le plus petit. Les autres ne passaient pas la porte.', { luck: 0.05, magic: 0.06 }, { chest: 'lune.lair2.coffre-objets' }),
  clou: find('charm', 'Clou de ciel', 'Il tenait une étoile. Il est content de tenir encore à quelque chose.', { opener: 0.2, luck: 0.04 }, { chest: 'lune.lair.coffre-clous' }),

  tringle: find('ring', 'Anneau de rideau', 'On l\'a passé au doigt pour jouer. Il ne s\'enlève plus, et ce n\'est pas grave.', { patience: 0.2, armor: 0.05 }, { chest: 'cache.lair.coffre-plinthe' }),
  calot: find('charm', 'Le gros calot', 'La plus belle bille de la cour. On la prête. On ne l\'échange pas.', { luck: 0.04, finish: 0.18 }, { chest: 'cache.lair2.coffre-bougies' }),

  rondelle: find('ring', 'Rondelle de rail', 'Une pièce de monnaie, posée sur la voie par un enfant. Le train a mis trois semaines à passer dessus.', { brace: 0.25, hp: 0.06 }, { chest: 'quai.lair.coffre-m' }),
  billet: find('charm', 'Un billet aller', 'Poinçonné une fois. Au dos, un numéro de place. La place est prise.', { patience: 0.2, luck: 0.04 }, { chest: 'quai.lair2.coffre-signaux' }),

  sansbille: find('ring', 'Grelot sans bille', 'On l\'a vidé pour qu\'il se taise. Il se secoue encore, par habitude, et il a l\'air de rire.', { firm: 1, opener: 0.12 }, { chest: 'murmure.lair.coffre-rires' }),
  sachet: find('charm', 'Sachet de sable fin', 'Cent grammes, non périmé. Jetez-en une pincée sur ce qui vous tient éveillé.', { finish: 0.15, kindle: 0.02 }, { chest: 'murmure.lair2.coffre-sable' }),

  ecrin: find('ring', 'Bague dans son écrin', 'Offerte pour une grande occasion. Elle n\'en a pas vu une seule. Elle brille comme au premier matin.', { patience: 0.2, opener: 0.08 }, { chest: 'housse.lair.coffre-habits' }),
  boutonniere: find('charm', 'Épingle de boutonnière', 'Une fleur en soie, jamais fanée, piquée d\'une épingle jamais piquée. Elle porte bonheur à qui la met aujourd\'hui.', { luck: 0.04, hp: 0.06 }, { chest: 'housse.lair2.coffre-cadeaux' }),
  loupe: find('ring', 'Anneau loupe', 'Il grossit tout, sauf ce qu\'on sait déjà. On se surprend à regarder sa propre main pendant une heure.', { opener: 0.18, patience: 0.1 }, { chest: 'savoir.lair.coffre-archives' }),
  bille: find('charm', 'Bille à énigme', 'Il y a quelque chose dedans. On ne voit pas quoi. C\'est la seule du pays.', { luck: 0.04, opener: 0.1 }, { chest: 'savoir.lair2.coffre-globes' }),
  dernier: find('ring', 'Anneau du dernier', 'Gravé d\'un seul mot : dernier. On l\'a offert autrefois avec beaucoup de tendresse.', { patience: 0.16, hp: 0.05 }, { chest: 'bravo.lair.coffre-lots' }),
  pionbois: find('charm', 'Pion de rechange', 'Au fond de chaque boîte, il y en a un de plus. Pour celui qu\'on a perdu sous le buffet.', { luck: 0.04, patience: 0.1 }, { chest: 'bravo.lair2.coffre-jetons' }),
  entetement: find('ring', 'Anneau de mauvaise foi', 'Passé au doigt, il refuse d\'en sortir. On a essayé le savon. Il a dit non.', { brace: 0.14, hp: 0.05 }, { chest: 'accord.lair.coffre-pieces' }),
  petitnon: find('charm', 'Petit non en bocal', 'Il tape contre le verre quand on est sur le point de dire oui pour avoir la paix.', { luck: 0.04, patience: 0.12 }, { chest: 'accord.lair2.coffre-flacons' }),
  felure: find('ring', 'Alliance fêlée', 'Une fêlure fine comme un cheveu. Celui qui la portait disait que c\'était sa plus belle chose.', { opener: 0.16, hp: 0.05 }, { chest: 'coque.lair.coffre-briques' }),
  dentdelait: find('charm', 'Dent de lait', 'Tombée toute seule, pendant huit ans de choses qui ne tombaient pas. On la garde comme un trésor.', { patience: 0.12, luck: 0.04 }, { chest: 'coque.lair2.coffre-fioles' }),
  trousseau: find('ring', 'Anneau du trousseau', 'Toutes les clés d\'une maison qui n\'a plus de serrure. Celui qui le porte a du mal à les jeter.', { opener: 0.16, attack: 0.04 }, { chest: 'seuil.lair.coffre-verrous' }),
  heurtoir: find('charm', 'Heurtoir de poche', 'On le frappe dans sa paume avant d\'entrer quelque part. C\'est ridicule, et les gens sont contents.', { patience: 0.12, luck: 0.04 }, { chest: 'seuil.lair2.coffre-fioles' }),
  trombone: find('ring', 'Bague-trombone', 'Un trombone tordu en bague par un élève, il y a quatre ans. Il n\'a pas repris sa forme.', { patience: 0.14, hp: 0.05 }, { chest: 'craie.lair.coffre-eponges' }),
  savonnette: find('charm', 'Savon jamais fini', 'Le même savon depuis quatre ans. Il ne s\'use pas, ce qui n\'est pas une qualité pour un savon.', { finish: 0.08, pure: 1 }, { chest: 'craie.lair2.coffre-savons' }),
  promesse: find('ring', 'Bague de parole', 'Un anneau tout simple. Celui qui le donne ne peut plus dire que ce n\'est rien.', { opener: 0.14, hp: 0.05 }, { chest: 'franc.lair.coffre-lessive' }),
  chevaliere: find('ring', 'Chevalière vierge', 'Aucune initiale dessus, pas encore. On y gravera ce qu\'on voudra, plus tard.', { luck: 0.08, hp: 0.05 }, { chest: 'appel.lair.coffre-etiquettes' }),
  hochet: find('charm', 'Hochet d\'argent', 'Il ne sonne pas : il attend. Tenu dans la main, il vous aide à retrouver vos mots.', { regen: 0.015, firm: 1 }, { chest: 'appel.lair2.coffre-cierges' }),
  dragee: find('charm', 'Dragée de consolation', 'Sucrée dehors, amande dedans. Elle ne promet rien, et elle aide quand même.', { regen: 0.015, pure: 1 }, { chest: 'franc.lair2.coffre-dragees' }),
  alliancepate: find('ring', 'Alliance de pâte durcie', 'Roulée entre deux doigts, à trois heures du matin, en attendant que l\'eau chauffe. Elle sent encore le beurre.', { patience: 0.2, regen: 0.008 }, { chest: 'rebours.lair.coffre-nappes' }),
  timbre: find('charm', 'Timbre de retour', '"Retour à l\'envoyeur". On le colle sur soi. Cela fait réfléchir les gens.', { thorns: 0.1, brace: 0.15 }, { chest: 'rebours.lair2.coffre-lit' }),

  reluire: find('charm', 'Chiffon à reluire', 'Celui d\'Antonin. Il a fait luire sept cents paires de souliers. Il lustre aussi ce qu\'on a de meilleur.', { finish: 0.12, patience: 0.12 }, { market: 'housse' }),
  craieecole: find('charm', 'Craie d\'institutrice', 'Adélaïde en avait gardé une boîte neuve. Elle écrit très bien les questions, et très mal les réponses.', { finish: 0.1, opener: 0.14 }, { market: 'savoir' }),
  bonpoint: find('charm', 'Bon point', 'Un petit carton à l\'étoile rouge. Florimond n\'en a plus donné depuis six ans : il n\'y avait plus de raison.', { finish: 0.12, opener: 0.12 }, { market: 'bravo' }),
  grossel: find('charm', 'Grain de gros sel', 'De la salière de la foire. Aglaé en donne à qui trouve sa soupe fade, et pleure de joie.', { finish: 0.12, thorns: 0.06 }, { market: 'accord' }),
  boutonnoix: find('charm', 'Bouton en coque de noix', 'La dernière noix ouverte avant le vœu, sciée en boutons. Mauricette en vend un par personne.', { finish: 0.1, thorns: 0.08 }, { market: 'coque' }),
  caleporte: find('charm', 'Cale-porte', 'Un coin de bois. Depuis cinq ans, il n\'a rien tenu : tout tient ouvert sans lui.', { finish: 0.1, thorns: 0.08 }, { market: 'seuil' }),
  poche: find('charm', 'Miroir de poche', 'On s\'y voit tel qu\'on est. Mieux vaut le savoir avant les autres.', { luck: 0.05, opener: 0.08 }, { market: 'franc' }),
  medaillon: find('charm', 'Médaillon à remplir', 'Deux places pour un portrait et pas de nom. On y met ce qu\'on veut.', { luck: 0.05, opener: 0.08 }, { market: 'appel' }),
  craiebleue: find('charm', 'Craie bleue', 'Elle écrit bleu sur tout, y compris sur ce qui était déjà écrit.', { opener: 0.1, luck: 0.04 }, { market: 'craie' }),
  etain: find('ring', 'Anneau d\'étain', 'Gravé dessus : "Buvez d\'abord, plaignez-vous après."', { flask: 0.25 }, { market: 'fen' }),
  mineur: find('ring', 'Bague de mineur', 'Elle tire légèrement vers le bas, du côté où il y a quelque chose.', { gather: 1 }, { market: 'peaks' }),
  medaille: find('charm', 'Médaille de Saint-Personne', 'Il protège tous ceux dont personne ne s\'occupe.', { wall: 2 }, { market: 'coast' }),
  mitaine: find('charm', 'Mitaine porte-bonheur', 'Une seule. L\'autre porte malheur, on l\'a brûlée.', { firm: 1, armor: 0.1 }, { market: 'frost' }),
  usurier: find('ring', 'Sceau de l\'usurier', 'Les bourses s\'ouvrent en le voyant. De peur, surtout.', { gold: 0.3 }, { market: 'ash' }),
  epi: find('charm', 'Épi tressé', 'On le partage après l\'effort. Il repousse.', { after: 0.2 }, { market: 'gold' }),
  filtre: find('charm', 'Filtre de toile', 'Sent la lavande et le vieux drap.', { pure: 1, hp: 0.06 }, { market: 'spore' }),
  pecheur: find('ring', 'Bague de pêcheur', 'Celui qui la portait ne gaspillait ni fil, ni mots.', { thrift: 0.35 }, { market: 'reef' }),
  epingle: find('charm', 'Épingle de nourrice', 'Elle s\'ouvre au bon moment. Rarement pour vous.', { bleed: 0.5, thorns: 0.15 }, { market: 'quilt' }),
  plumier: find('charm', 'Plumier de voyage', 'Une plume, un canif, un reste de courage.', { kindle: 0.03, thrift: 0.2 }, { market: 'ink' }),
  bavoir: find('charm', 'Bavoir de cérémonie', 'Brodé : "Je ne partage pas."', { leech: 0.06, flask: 0.2 }, { market: 'feast' }),
  sifflet: find('charm', 'Sifflet sans trou', 'On souffle : rien. Tous les chiens du pays arrivent.', { magic: 0.08, thrift: 0.15 }, { market: 'mimic' }),

  carnet: find('charm', 'Carnet de bal', 'Toutes les danses sont prises. Sauf la deuxième.', { luck: 0.06, regen: 0.01 }, { market: 'lune' }),
  lampe: find('charm', 'Lampe de poche', 'On l\'allume sous la couverture. Personne ne voit rien. Tout le monde le sait.', { mana: 0.08, patience: 0.15 }, { market: 'cache' }),
  thermos: find('charm', 'Thermos de quai', 'Du café, pour deux. On en laisse toujours un fond, au cas où.', { flask: 0.2, regen: 0.01 }, { market: 'quai' }),
  pelote: find('charm', 'Pelote de poche', 'Rouge. Le bout de laine sort par un trou de la doublure. On ne se perd plus, et l\'on tricote en marchant.', { armor: 0.06, after: 0.1 }, { market: 'murmure' }),
  pincee: find('charm', 'Pincée en cornet', 'Du sel ou du sucre. Gaston refuse de le dire, et Louis donne la réponse inverse.', { flask: 0.15, after: 0.08 }, { market: 'rebours' }),

  nageoire: find('charm', 'Écaille de sommeil', 'Tombée toute seule. La tortue en a d\'autres.', { hp: 0.08, regen: 0.01 }, { chest: 'isle.turtle.chest-shell' }),
  secret: find('ring', 'Anneau de confidence', 'Il connaît quelqu\'un qui connaît votre secret.', { magic: 0.08, opener: 0.2 }, { chest: 'isle.atoll.chest-reef' }),
  glacon: find('charm', 'Glaçon têtu', 'Il ne fond pas. C\'est devenu une question d\'honneur.', { calm: 0.2, armor: 0.08 }, { chest: 'isle.ice.chest-sled' }),
  boussole: find('charm', 'Boussole d\'avant-hier', 'Elle montre où l\'on aurait dû aller.', { brisk: 1, thrift: 0.1 }, { chest: 'isle.wrecks.chest-hold' }),
  gland: find('ring', 'Bague de gland', 'En la plantant, on aurait une bague plus grande.', { regen: 0.02, magic: 0.06 }, { chest: 'isle.tree.chest-root' }),
  scorie: find('ring', 'Anneau de scorie', 'Raté à la première coulée. Il en est fier.', { burn: 0.5, attack: 0.06 }, { chest: 'isle.furnace.chest-slag' }),
  parapluie: find('charm', 'Poignée de parapluie', 'Le reste est encore chez Kovak. Il ne pleut pas, chez lui.', { firm: 1, pure: 1 }, { chest: 'isle.cursed.chest-umbrella' }),
  etiquette: find('charm', 'Étiquette sans nom', 'Elle vous va très bien.', { woe: 0.12, magic: 0.08 }, { chest: 'court.h3.coffre-2' }),
  the: find('ring', 'Anse de tasse', 'Le thé était bon. La tasse aussi, avant.', { flask: 0.3, hp: 0.06 }, { chest: 'court.h9.coffre-2' }),
  epoussette: find('charm', 'Plume du Conservateur', 'Trois mille ans de poussière. Elle fait éternuer les reflets.', { dry: 1, loose: 1 }, { chest: 'court.h15.coffre-2' }),
  chaussette: find('charm', 'Chaussette de Lou', 'Une seule. Elle est toute petite. Elle est chaude.', { mercy: 1, hp: 0.1 }, { chest: 'court.h24.coffre-2' }),

  vide: find('ring', 'Anneau du vide', 'Il n\'a pas d\'intérieur. Vous avez pourtant mis le doigt.', { magic: 0.18, mana: -0.15 }, { depths: true }),
  affame: find('ring', 'Bague de l\'affamé', 'Elle serre un peu plus chaque jour.', { leech: 0.1, hp: -0.1 }, { depths: true }),
  gauche: find('charm', 'La main gauche', 'Sèche, polie, très sûre d\'elle.', { attack: 0.2, armor: -0.25 }, { depths: true }),
  oeil: find('charm', 'Œil sans paupière', 'Il voit le début et la fin. Le milieu l\'ennuie.', { opener: 0.35, finish: 0.2 }, { depths: true }),
  jumeau: find('ring', 'Anneau jumeau', 'Quelque part, quelqu\'un porte l\'autre et sent tout.', { thorns: 0.4 }, { depths: true }),
  // The two masterpieces of a jeweller and of an alchemist.
  'oeuvre.anneau': find('ring', 'L\'Anneau des six pays', 'Six pierres qui ne se connaissaient pas. Elles s\'entendent très bien.', { attack: 0.05, magic: 0.05, armor: 0.04 }, { craft: 'veil' }),
  'oeuvre.fiole': find('charm', 'La Fiole sans fond', 'Elle l\'est vraiment. Ne la penchez pas trop.', { flask: 0.25, kindle: 0.01 }, { craft: 'spore' }),
  treizieme: find('charm', 'La Treizième lampe', 'Elle éclaire à hauteur d\'enfant. On voit mieux les cailloux.', { kindle: 0.02, regen: 0.008 }, { errand: 'peaks.tale5' }),
  louche: find('charm', 'Louche des Morvan', 'Elle sert toujours un peu plus que la part.', { flask: 0.15, after: 0.08 }, { errand: 'coast.tale5' }),
  ombrelle: find('charm', 'Ombrelle de Selim', 'Un rond d\'ombre à soi. On peut y inviter quelqu\'un, en se serrant.', { calm: 0.12, wall: 1 }, { errand: 'dunes.tale5' }),
  moufles: find('charm', 'Moufles de Maren', 'Une pour chacun, et un cordon trop court pour se fâcher.', { patience: 0.15, regen: 0.01 }, { errand: 'frost.tale5' }),
  sabots: find('charm', 'Sabots de Lilou', 'Pointure huit ans. On y entend encore compter, très loin, jusqu\'à cent.', { opener: 0.15, after: 0.06 }, { errand: 'wild.tale5' }),
  bougie: find('charm', 'Bougie noire', 'Elle éclaire ce qui saigne et ce qui brûle.', { burn: 0.4, bleed: 0.4, hp: -0.06 }, { depths: true }),
  passeur: find('ring', 'Bague du passeur', 'Il ne demandait jamais son dû deux fois.', { kindle: 0.05, after: 0.1 }, { depths: true }),
  craie: find('charm', 'Cœur de craie', 'Il bat lentement, et laisse un peu de blanc sur les doigts.', { hp: 0.22, attack: -0.06, magic: -0.06 }, { depths: true }),
  // Left at the heart of the depths of a region: the piece its set was missing.
  battant: find('charm', 'Battant de poche', 'Le reste de la cloche est resté là-haut.', { attack: 0.08, calm: 0.1 }, { delve: 'peaks' }),
  verrier: find('ring', 'Bague du verrier', 'Soufflée un jour de grand vent. Elle en a gardé la forme.', { opener: 0.35 }, { delve: 'dunes' }),
  bourgeon: find('ring', 'Anneau-bourgeon', 'Il attend. Il a déjà attendu plus longtemps.', { regen: 0.015 }, { delve: 'frost' }),
  alveole: find('ring', 'Alvéole vide', 'Six côtés, aucune abeille. Elles savent où vous êtes.', { after: 0.1, hp: 0.05 }, { delve: 'wild' }),
  parjure: find('charm', 'Promesse pliée', 'On n\'a jamais réussi à la déplier.', { patience: 0.3, armor: 0.08 }, { delve: 'ash' }),
  souffleur: find('ring', 'Bague du souffleur', 'Elle connaît votre texte mieux que vous.', { thrift: 0.25 }, { delve: 'veil' }),
  bouillotte: find('charm', 'Bouillotte royale', 'Encore tiède. Le roi, lui, ne l\'est plus.', { hp: 0.1, calm: 0.1 }, { delve: 'moor' }),
  gerbe: find('ring', 'Lien de gerbe', 'Un brin de paille noué trois fois. Personne n\'a jamais su le défaire.', { attack: 0.08, gold: 0.1 }, { delve: 'gold' }),
  osselet: find('charm', 'Osselet', 'Il retombe toujours du même côté. Reste à savoir lequel.', { brace: 0.25, finish: 0.15 }, { delve: 'bone' }),
  feuille: find('ring', 'Feuille enroulée', 'Rousse toute l\'année. C\'est sa façon de ne pas partir.', { hp: 0.06, finish: 0.2 }, { delve: 'rust' }),
  coquillage: find('charm', 'Coquillage sourd', 'On l\'approche de l\'oreille, et c\'est lui qui écoute.', { mana: 0.15, kindle: 0.02 }, { delve: 'reef' }),
  remontoir: find('ring', 'Remontoir', 'Un quart de tour chaque matin. À gauche, surtout pas.', { thrift: 0.2, patience: 0.15 }, { delve: 'hour' }),
};
for (const { page, item, errand } of TALE_PIECES) TRINKETS[item.id] = find('charm', item.name, item.text, item.trait, { errand: errand || page.region + '.tale5' });
for (const [id, t] of Object.entries(TRINKETS)) t.id = id;
export const inChest = Object.fromEntries(Object.values(TRINKETS).filter(t => t.from.chest).map(t => [t.from.chest, t.id]));
export const soldIn = region => Object.values(TRINKETS).find(t => t.from.market === region) || null;
export const leftIn = region => Object.values(TRINKETS).find(t => t.from.delve === region) || null;
export const DEPTHS = Object.values(TRINKETS).filter(t => t.from.depths).map(t => t.id);

// Every trait and how it is told. A trait not listed here does not exist.
const percent = value => `${value > 0 ? '+' : '-'}${Math.round(Math.abs(value) * 100)} %`;
export const TRAITS = {
  hp: v => `${percent(v)} de vie`, mana: v => `${percent(v)} d'aura`, armor: v => `${percent(v)} de défense`,
  attack: v => `${percent(v)} d'attaque`, magic: v => `${percent(v)} de magie`,
  opener: v => `Premier coup du combat ${percent(v)}`, finish: v => `Coups ${percent(v)} contre un adversaire presque à terre`,
  patience: v => `Le coup qui suit une garde ${percent(v)}`, woe: v => `Coups ${percent(v)} pour chaque mal que subit la cible`,
  burn: v => `Brûlures ${percent(v)}`, bleed: v => `Saignements ${percent(v)}`,
  leech: v => `Rend ${Math.round(v * 100)} % des dégâts de vos coups en vie`, thorns: v => `Renvoie ${Math.round(v * 100)} % des coups reçus`,
  calm: v => `Coups lourds reçus ${percent(-v)}`, wall: v => `${v > 1 ? `Les ${v} premiers tours` : 'Le premier tour'}, coups reçus réduits de moitié`,
  regen: v => `Rend ${Math.round(v * 100)} % de la vie à chaque tour`, kindle: v => `Rend ${Math.round(v * 100)} % de l'aura à chaque tour`,
  after: v => `Rend ${Math.round(v * 100)} % de la vie après une victoire`, flask: v => `Fioles ${percent(v)}`,
  thrift: v => `Techniques : coût ${percent(-v)}`, brisk: v => `Techniques : repos -${v} tour`,
  mercy: () => 'Une fois par combat, un coup mortel vous laisse 1 PV', pure: () => 'Le poison ne prend pas', firm: () => 'L\'armure ne peut pas être brisée',
  loose: () => 'Vos techniques ne peuvent pas être cousues', dry: () => 'Rien ne peut raturer vos protections', aloud: () => 'Aucun mot ne vous reste sur le bout de la langue', brace: v => `Écrasements reçus ${percent(-v)}`,
  feu: v => `Feu ${percent(v)}`, eau: v => `Eau ${percent(v)}`, terre: v => `Terre ${percent(v)}`, air: v => `Air ${percent(v)}`, soin: v => `Soins ${percent(v)}`,
  // What a whole set changes: src/sets.mjs.
  spark: () => 'Votre étincelle ne coûte plus d\'aura', gourd: v => `${v} fiole de plus par combat`, sweep: v => `Vos coups d'arme touchent aussi les voisins, à ${Math.round(v * 100)} %`,
  den: v => `Tous les ${v === 5 ? 'cinq' : v} tours, vous êtes bien caché : aucun coup ne vous atteint`,
  lead: v => `Tant qu'il vous reste, en proportion, plus de vie qu'à votre adversaire : coups ${percent(v)}`,
  crack: v => `Fêlure : chaque coup qui porte retire en plus ${percent(v).replace('+', '')} de ce qu'il reste à l'adversaire`,
  forewarned: v => `Quand l'adversaire annonce un coup lourd, un élan ou un écrasement : vos coups ${percent(v)}`,
  learnt: v => `Chaque garde vous reste : coups reçus ${percent(-v)} jusqu'à la fin du combat, quatre fois au plus`,
  brim: v => `Tant que votre aura est aux trois quarts au moins : coups ${percent(v)}`,
  insist: v => `Le même genre de geste qu'au tour d'avant (coup simple, technique, pause) : coups ${percent(v)}`,
  varied: v => `Un autre genre de geste qu'au tour d'avant (coup simple, technique, pause) : coups ${percent(v)}`,
  mint: v => `Tant qu'aucun coup ne vous a touché, vos coups ${percent(v)}`,
  retake: v => `En garde, vous reprenez ${Math.round(v * 100)} % de ce que le tour d'avant vous a pris`,
  hush: v => `Après un tour sans technique, les coups reçus ${percent(-v)} : personne ne vous a entendu`,
  late: v => `${Math.round(v * 100)} % de chaque coup reçu arrivent un tour plus tard, et une garde, ce tour-là, les renvoie d'où ils viennent`,
  mist: () => 'Au premier tour, aucun coup ne vous atteint', ripple: v => `Vos coups simples reviennent au tour suivant, à ${Math.round(v * 100)} %`,
  frozen: v => `${v > 1 ? `Les ${v} premiers tours` : 'Le premier tour'}, aucun coup lourd ne peut partir`, kennel: v => `Votre compagnon revient ${v} tours plus tôt`, bond: v => `Coups de votre compagnon ${percent(v)}`,
  crowd: v => `Coups ${percent(v)} par adversaire debout au-delà du premier`, gift: () => 'La première technique de chaque combat est gratuite et revient aussitôt',
  bulwark: v => `Chaque combat commence à l'abri : ${Math.round(v * 100)} % de votre vie sont encaissés`, flow: () => 'Ce qu\'un coup mortel a de trop passe à l\'adversaire suivant',
  topple: v => `Un élan se brise avec ${Math.round(v * 100)} % de dégâts en moins`, spread: () => 'Les brûlures, plaies et spores que vous donnez gagnent tout le groupe',
  fifth: v => `Tous les cinq tours, vos coups ${percent(v)}`, far: v => `Vos coups de groupe frappent les voisins ${Math.round(v * 100)} % plus fort`,
  wind: v => `Garder fait avancer vos techniques de ${v} tour`, hem: v => `Un soin de trop devient un abri, jusqu'à ${Math.round(v * 100)} % de votre vie`,
  slip: () => 'Aucun garde du corps ne vous arrête', relish: v => `Chaque adversaire abattu vous rend ${Math.round(v * 100)} % de vie et d'aura`,
  respite: v => `Garder rend aussi ${Math.round(v * 100)} % de la vie`, reap: v => `Un adversaire que vos coups laissent sous ${Math.round(v * 100)} % de sa vie tombe`,
  ramp: v => `Vos coups ${percent(v)} à chaque tour qui passe, jusqu'à ${percent(v * 5)}`, spite: v => `Plus il vous manque de vie, plus vos coups sont forts, jusqu'à ${percent(v)}`,
  brew: () => 'Boire une fiole ne prend plus de tour',
  wish: v => `Tous les quatre tours, une étoile tombe en face (${Math.round(v * 100)} % d'un coup simple)`,
  luck: v => `Coups critiques : ${percent(v)} de chances`,
  refrain: v => `Un coup simple, juste après une technique, en reprend ${Math.round(v * 100)} %`,
  gold: v => `${percent(v)} d'or au combat`, gather: v => `+${v} matériau par adversaire qui en laisse`,
};
export const traitLines = trait => Object.entries(trait || {}).map(([key, value]) => TRAITS[key](value));

// A workshop can bring a rare arm up to what it forges itself.
export const forgedPower = (kind, rank) => (kind === 'weapon' ? 7 + tierOf(rank) * 3 : 2 + tierOf(rank) * 2);
export const TEMPER_COST = 4;
