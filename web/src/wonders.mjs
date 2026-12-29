// The wonders: large things that stand in one place only, with a line or two about
// them. Seen once, each stays in the Renom panel and teaches a little.
// `at` raises the thing there (its trees make room); `over` draws it upon a solid the
// old maps already had, whose shape saves depend on; `by` only names a thing that stands.
import { REGION_BY_ID } from './campaign-content.mjs';
import { ISLES_PLAYED } from './isles/index.mjs';
import { regionBand } from './region-balance.mjs';
import { xpToNext } from './progression.mjs';

// The square of the nine old villages, where two empty stalls stood.
const SQUARE = { over: [42, 20, 13, 3], stand: [48, 23], x: 48.5, z: 22 };
const LIST = [
  // --- Valombre
  ['mill', 'forest', 'Le moulin de Bertin', { model: 'mill', blocks: [4, 3], wide: 3.4, tall: 6, at: [34, 50] }, 'Dans les prés, en sortant de Clairval.', [
    'Les ailes sont attachées avec une corde à linge. La corde est neuve : Bertin la change à chaque printemps.',
    'Sur la porte, à la craie : "De retour quand on pourra rentrer."'], 1],
  ['crane', 'forest', 'La grue des carriers', { model: 'crane', blocks: [8, 3], wide: 8.5, tall: 6.5, at: [100, 9] }, 'Dans les Collines Grises, près de l\'ancienne carrière.', [
    'Un homme marchait dans la roue, et la pierre montait. On dit qu\'il a fait ainsi le tour du pays sans quitter la colline.',
    'Le dernier bloc pend encore au bout de la corde. Il attend qu\'on lui dise où aller.'], 4],
  ['hollowtree', 'forest', 'Le chêne à la porte', { model: 'hollowtree', blocks: [4, 3], wide: 6.5, tall: 7, at: [108, 60] }, 'Dans Roncenoire, pas loin du feu des chasseurs.', [
    'Trois familles de bûcherons y ont vécu, l\'une après l\'autre. Aucune n\'a jamais coupé de bois à moins de cent pas.',
    'La lumière est allumée. Vous frappez. Personne ne répond, mais on baisse la voix.'], 3],
  ['stilthut', 'forest', 'La cabane aux anguilles', { model: 'stilthut', blocks: [5, 3], wide: 6, tall: 5.6, at: [94, 107] }, 'Dans le marais des Roseaux, au bord du chemin de planches.', [
    'Les anguilles sèchent sous le plancher. Les pilotis portent des entailles : une par crue, avec le nom de celui qui a eu les pieds mouillés.',
    'La plus haute dit "tout le monde".'], 4],
  ['belltower', 'forest', 'Le clocher couché', { model: 'belltower', blocks: [7, 4], wide: 8, tall: 7, at: [176, 64] }, 'Sur le Parvis de Cendre, au milieu des arbres morts.', [
    'Le clocher s\'est ouvert en deux la nuit où le feu de l\'abbaye a baissé. La cloche est tombée sans se fendre.',
    'Elle sonne encore quand il pleut fort. À Clairval, on dit alors qu\'il faut rentrer le linge.'], 6],
  // --- The eight fires, and the ninth
  ['waterwheel', 'fen.wild', 'La roue des vannes', { model: 'waterwheel', blocks: [7, 3], wide: 8, tall: 6.5, at: [69, 71] }, 'Près des Vannes anciennes.', [
    'Quatre hommes la tournaient pour ouvrir les digues. Il en fallait un cinquième pour les convaincre.',
    'Elle a tourné une dernière fois à l\'envers, sur ordre du roi. Les quatre hommes ont gravé leur nom sur l\'essieu, pour qu\'on sache à qui en vouloir.']],
  ['drowned', 'fen.wild', 'Le roi jusqu\'aux épaules', { model: 'statue', show: 'sunk', blocks: [4, 2], wide: 5, tall: 5.4, at: [88, 19] }, 'Dans le Jardin englouti.', [
    'On l\'avait sculpté les bras ouverts, pour accueillir. Avec l\'eau, on dirait qu\'il appelle.',
    'Un héron dort sur sa couronne. C\'est le seul sujet qui lui reste.']],
  ['granary', 'fen.wild', 'Le grenier du roi', { model: 'granary', blocks: [5, 4], wide: 6, tall: 7, at: [30, 40] }, 'Le long de la Chaussée des roseaux.', [
    'Il est plein. Il l\'était déjà l\'hiver où les villages sont venus frapper.',
    'Le grain a germé dans le noir et pousse la porte, un peu plus chaque année. La chaîne ne tiendra plus très longtemps.']],
  ['floodpost', 'fen.town', 'L\'échelle des crues', { model: 'floodpost', wide: 5, tall: 6, ...SQUARE }, 'Sur la place du village.', [
    'Chaque planche porte une année et une hauteur d\'eau. Les enfants se mesurent à côté.',
    'Tout en haut, quelqu\'un a écrit : "Là, on déménage."']],
  ['greatbell', 'peaks.wild', 'La cloche sans prénom', { model: 'greatbell', blocks: [6, 4], wide: 7, tall: 6, at: [92, 25] }, 'Du côté de la Cloche fendue.', [
    'Elle porte un nom, comme toutes les cloches d\'ici. La fente passe juste au milieu, et l\'on ne sait plus si c\'était Jean ou Jeanne.',
    'On la sonne une fois l\'an, pour les deux. Elle fait "toc".']],
  ['headframe', 'peaks.wild', 'Le puits sans fond', { model: 'headframe', blocks: [6, 4], wide: 7, tall: 7.5, at: [88, 76] }, 'Dans les Galeries de cuivre.', [
    'On a déroulé toute la corde, puis celle du village voisin, puis les draps.',
    'Quelque chose a tiré trois coups, poliment. On a tout remonté, et l\'on n\'en a plus parlé.']],
  ['giantanvil', 'peaks.wild', 'L\'enclume du géant', { model: 'giantanvil', blocks: [8, 3], wide: 9, tall: 5.4, at: [28, 82] }, 'Au Col des enclumes, évidemment.', [
    'Les forgerons du col y montent à douze pour battre une seule lame, une fois dans leur vie.',
    'Le marteau, personne ne l\'a jamais soulevé. On vient tout de même essayer le dimanche, en famille.']],
  ['wagons', 'peaks.wild', 'Le dernier convoi', { model: 'wagons', blocks: [10, 2], wide: 10.5, tall: 3.2, at: [120, 95] }, 'Au bout des Galeries de cuivre.', [
    'Trois wagons de cuivre, prêts à partir. Le quatrième est descendu seul, une nuit, et on l\'entend encore rouler.',
    'Une ardoise pend au crochet : "Attendre le signal."']],
  ['stonehand', 'peaks.town', 'La main sous la place', { model: 'stonehand', wide: 7, tall: 5, ...SQUARE }, 'Sur la place du village.', [
    'Elle est sortie de terre un matin, entre deux étals, la paume en l\'air. Personne n\'a voulu creuser pour voir la suite.',
    'Les marchands y posent leurs invendus. Au matin il n\'y a plus rien, et le pavé est balayé.']],
  ['figurehead', 'coast.wild', 'La dame de proue', { model: 'figurehead', blocks: [7, 3], wide: 8, tall: 6.2, at: [42, 45] }, 'Sur les Grèves du retour.', [
    'Elle a été taillée pour voir la terre la première. Elle l\'a vue. Le navire, lui, n\'a pas eu le temps.',
    'Quelqu\'un remet de l\'huile dans sa lanterne. Il y a des traces de pas qui viennent de l\'eau, et aucune qui y retourne.']],
  ['lanternarch', 'coast.town', 'L\'arche des familles', { model: 'lanternarch', wide: 10, tall: 6.2, ...SQUARE }, 'Sur la place du port.', [
    'Une lanterne par famille, allumée tant que quelqu\'un est en mer.',
    'Une seule est éteinte. Tout le monde sait laquelle, et personne ne la décroche.']],
  ['sundial', 'dunes.wild', 'Le cadran de midi', { model: 'sundial', blocks: [8, 5], wide: 8.4, tall: 5.6, at: [39, 58] }, 'Au bord de la Route des miroirs.', [
    'Son ombre tombe toujours sur midi. Les caravanes y déjeunent donc à n\'importe quelle heure, la conscience tranquille.',
    'Au dos, une main a gravé : "Moi aussi, je suis en retard."']],
  ['waterjar', 'dunes.town', 'La jarre des arrivants', { model: 'waterjar', wide: 6.5, tall: 6.5, ...SQUARE }, 'Sur la place du village.', [
    'Chacun y verse un gobelet en arrivant, et en boit un en partant. Elle n\'a jamais été ni pleine ni vide.',
    'L\'échelle est là pour les enfants, qui veulent toujours vérifier.']],
  ['iceflower', 'frost.wild', 'La dernière fleur', { model: 'iceflower', blocks: [6, 4], wide: 7, tall: 5.4, at: [75, 36] }, 'Près du Jardin sous la glace.', [
    'Elle s\'est ouverte le jour où la reine arrêta les saisons. La glace est arrivée avant l\'abeille.',
    'En collant l\'oreille, on entend tomber une goutte. Il faut attendre longtemps la suivante. Mais il y en a une.']],
  ['snowfolk', 'frost.town', 'La famille du coin', { model: 'snowfolk', wide: 9, tall: 4.6, ...SQUARE }, 'Sur la place du village.', [
    'Un père, une mère et deux petits. Personne ne se souvient de les avoir faits.',
    'Après chaque tempête, on leur rapporte leurs chapeaux. Une fois, ce sont eux qui ont rapporté les nôtres.']],
  ['nametree', 'wild.wild', 'L\'arbre aux noms prêtés', { model: 'nametree', blocks: [5, 4], wide: 7.5, tall: 8, at: [77, 52] }, 'Du côté de l\'Arbre des noms.', [
    'On n\'y accroche pas son propre nom. On accroche celui de quelqu\'un qu\'on ne veut pas oublier.',
    'Une plaque est restée vierge. C\'est pourtant la plus usée, à force d\'être touchée.']],
  ['treehouse', 'wild.town', 'La cabane d\'en haut', { model: 'treehouse', wide: 7.5, tall: 7.6, ...SQUARE }, 'Sur la place du village.', [
    'Bâtie par des enfants, sans plan et sans clou. Les charpentiers du village viennent l\'étudier en cachette.',
    'Un seul règlement, peint sur la porte : "Les grands demandent."']],
  ['padlock', 'ash.wild', 'Le cadenas de la montagne', { model: 'padlock', blocks: [6, 3], wide: 7.5, tall: 6, at: [29, 36] }, 'Sur le Chemin du basalte.', [
    'Les maîtres serruriers l\'ont forgé pour fermer le volcan. Il ferme très bien. C\'est le volcan qui est passé à côté.',
    'La clef pèse quatre cents livres. On l\'a rangée si soigneusement qu\'on la cherche encore.']],
  ['crucible', 'ash.town', 'Le creuset commun', { model: 'crucible', wide: 7.5, tall: 6, ...SQUARE }, 'Sur la place du village.', [
    'On y jette ce qui a fait du mal : des menottes, des clefs, une alliance.',
    'On en coule des poêles à frire. Elles n\'attachent pas.']],
  ['openbook', 'veil.wild', 'Le livre ouvert au vent', { model: 'openbook', blocks: [7, 3], wide: 8, tall: 6, at: [80, 40] }, 'Dans la Bibliothèque sans toit.', [
    'Il est resté ouvert au milieu d\'une phrase. La page de droite est à moitié blanche, et le vent n\'ose pas la tourner.',
    'Votre nom y est écrit, tout en bas, au crayon. Suivi d\'un point d\'interrogation.']],
  ['armillary', 'veil.town', 'La sphère des étoiles absentes', { model: 'armillary', wide: 7.5, tall: 7, ...SQUARE }, 'Sur la place du village.', [
    'Les anneaux montrent le ciel tel qu\'il devrait être. Il y manque trois étoiles, et la machine les cherche en grinçant.',
    'La petite lumière du milieu n\'est pas le soleil. On a demandé.']],
  ['windharp', 'moor.wild', 'La harpe du vent', { model: 'windharp', blocks: [8, 2], wide: 8, tall: 7, at: [39, 42] }, 'Le long du Chemin des pierres levées.', [
    'Le vent en joue, et les bergers l\'accordent avec des cailloux. Il manque une corde.',
    'À la place de la note absente, toute la lande se tait un instant. C\'est le meilleur moment du morceau.']],
  ['hearthwagon', 'moor.town', 'Le foyer qui roule', { model: 'hearthwagon', wide: 8.5, tall: 5.4, ...SQUARE }, 'Sur la place du village.', [
    'Le feu voyage sur des roues, et le village le suit. On n\'a jamais su lequel des deux décide.',
    'Un banc est attaché derrière, pour ceux qui montent en route.']],
  // --- Between the lands
  ['kings', 'citadel', 'Les quatre rois d\'avant', { model: 'statue', wide: 5, tall: 6.5, show: ['sword', 'key', 'bowl', 'mirror'], boxes: [[8, 5, 6, 4], [20, 5, 6, 4], [36, 5, 6, 4], [49, 5, 6, 4]], stand: [31, 9] }, 'Dans la grande salle de la Citadelle.', [
    'Le premier tient une épée, le deuxième une clef, le troisième une coupe. Le quatrième se regarde.',
    'Les quatre socles portent la même phrase : "Encore un peu."']],
  ['signpile', 'outlands', 'Le poteau des partants', { model: 'signpile', blocks: [3, 2], wide: 6.5, tall: 7, at: [47, 5] }, 'Au Relais des Confins.', [
    'Chacun cloue ici le nom de l\'endroit où il va. "Plus loin." "Chez ma sœur." "On verra."',
    'La flèche du haut indique Clairval. Quelqu\'un y a ajouté, d\'une autre écriture : "quand tu veux".']],
  // --- The Outlands
  ['stillmill', 'gold.wild', 'Le moulin à vent compté', { by: 'mill', near: [115, 15] }, 'Au Moulin sans vent.', [
    'Ici, le vent est compté comme le reste : tant de souffles par jour, inscrits au registre.',
    'Le meunier a mis un courant d\'air de côté, dans un bocal, pour l\'hiver. Il jure qu\'on l\'entend.']],
  ['ballskull', 'bone.wild', 'Le crâne du bal', { by: 'stoneA', near: [70, 31] }, 'Au Crâne ouvert.', [
    'Le crâne est si grand qu\'on y a donné un bal, autrefois, entre les dents du bas.',
    'Il souriait déjà. Les musiciens ont préféré croire que c\'était pour eux.']],
  ['oldcap', 'spore.wild', 'Celui qui n\'a jamais baissé', { by: 'glowcap', near: [52, 14] }, 'Dans la Descente bleue.', [
    'On vient s\'asseoir dessous avec ses soucis et de quoi manger.',
    'Il éclaire un peu plus fort quand on lui raconte quelque chose. Il préfère les histoires de chiens.']],
  ['lasttree', 'rust.wild', 'Le dernier arbre', { by: 'dead2', near: [162, 21] }, 'Dans la clairière qui porte son nom.', [
    'Il ne lui reste qu\'une feuille, et elle n\'est pas sur lui.',
    'Des gens du village ont noué des rubans à ses branches basses, pour qu\'il ne se sente pas nu.']],
  ['tuesday', 'reef.wild', 'L\'ancre du mardi', { by: 'anchor', near: [34, 37] }, 'Du côté du Quai sans eau.', [
    'Elle a tenu bon. C\'est la mer qui a lâché.',
    'Au bout de la chaîne, un écriteau à l\'attention de l\'intéressée : "On laisse ouvert."']],
  ['dial', 'hour.wild', 'Le cadran de la place', { by: 'clocktower', near: [105, 54] }, 'Au milieu de la Place du cadran.', [
    'Quatre heures dix. Les pigeons arrêtés au-dessus ont l\'air de trouver cela normal.',
    'En collant l\'oreille au mur, on entend le tic. On attend le tac. On attend encore.']],
  ['twoneedles', 'quilt.wild', 'La grande aiguille', { by: 'needle', near: [118, 72] }, 'Sur la Grande Couture.', [
    'Elle tient ensemble les deux moitiés du pays. Les jours de vent, tout le monde retient son souffle et regarde le fil.',
    'Une petite main a brodé au pied : "Ne pas tirer."']],
  ['doubt', 'ink.wild', 'La plume qui hésite', { by: 'quill', near: [80, 126] }, 'À l\'entrée des Grandes Lettres.', [
    'Elle trace un mot, l\'efface, le retrace. Il lui manque toujours la même lettre.',
    'On a laissé des propositions tout autour, sur de petits papiers. Aucune ne lui plaît.']],
  ['birthday', 'feast.wild', 'La bougie des mille ans', { by: 'candle', near: [142, 62] }, 'Entre le Surtout et les Assiettes creuses.', [
    'Elle était là pour un anniversaire. Personne ne se rappelle l\'âge, et il serait délicat de demander.',
    'La cire a coulé sur trois maisons. On y a percé des fenêtres.']],
  ['daisymill', 'mimic.wild', 'Le moulin-marguerite', { by: 'petalmill', near: [86, 72] }, 'Au milieu du Presque-Pareil, près de la grande route.', [
    'La terre avait vu un moulin, et elle avait vu une marguerite. Le même jour. Il fait une farine très légère, et un peu de miel.',
    'Quelqu\'un a arraché un pétale, pour jouer. Il est tombé sur "un peu".']],
  ['orrery', 'lune.wild', 'Le manège des planètes', { by: 'orrery', near: [176, 112] }, 'Sous le Plafond effondré, au bord de la route.', [
    'De grosses boules tournaient autour d\'une petite lampe, tout là-haut. Elles continuent, un peu penchées. Il y en a une qui grince.',
    'Une pancarte, à hauteur d\'enfant : "Un tour, un an." Un petit garçon fait la queue. Il voudrait avoir douze ans pour ce soir.']],
  ['tallbed', 'cache.wild', 'Le lit du bout du couloir', { by: 'bigbed', near: [108, 36] }, 'Au nord, derrière la grande haie.', [
    'Il faut un escabeau pour y monter. Le couloir a disparu. Le lit est resté au bout.',
    'Quelqu\'un regarde dessous tous les matins, à genoux. Quelqu\'un d\'autre regarde dessus tous les soirs, de dessous. Ils ne se sont jamais dit bonjour.']],
  ['bigclock', 'quai.wild', 'La grande horloge du quai', { by: 'stationclock', near: [23, 82] }, 'Sur le grand quai, sous les marquises.', [
    'L\'aiguille fait cinq petits bonds, puis elle revient. Elle a poli un creux dans le cadran, à force. Elle a l\'air de s\'excuser.',
    'Dans le verre, on voit le quai, derrière soi. Il y a un monsieur très grand, très poli, qui regarde sa montre. On se retourne. Il n\'y a que le quai.']],
  ['bigmobile', 'murmure.wild', 'Le grand mobile', { by: 'cribmobile', near: [128, 57] }, 'Dans les Dormeuses, près de la grande croisée.', [
    'Une lune, un bateau, un mouton. Ils tournent, sans vent, au-dessus de personne. On se couche dans l\'herbe, pour voir. Il y a déjà la maire, et deux bergers.',
    'Juste avant de fermer les yeux, on remarque un détail : il manque un fil. Ce qui pend au bout tient tout de même. Il ne voulait pas déranger.']],
  ['remontante', 'rebours.wild', 'La cascade qui remonte', { by: 'upfall', near: [104, 95] }, 'Dans la Rive d\'en face, près du pont.', [
    'L\'eau monte, sans se presser. En haut, elle rentre dans sa source avec un bruit de bouchon. Ce qui était tombé remonte aussi : des feuilles, un sabot, une vieille excuse.',
    'On met la main dessous. On la retire sèche. La cascade a repris ses gouttes, et vous laisse un peu de calme à la place.']],
  ['unplayed', 'housse.wild', 'Le bal qui n\'a pas eu lieu', { by: 'bandstand', near: [150, 30] }, 'Au nord du pays, près du grand kiosque.', [
    'Sur le kiosque, les instruments sont rangés sous leurs housses, et les lampions attendent, roulés, dans une caisse. Personne n\'est là.',
    'On s\'assied. Au bout d\'un long moment, on entend quatre notes. Puis rien. Puis, très bas, quelqu\'un qui fredonne la suite.']],
  ['stillblank', 'savoir.wild', 'La page blanche', { by: 'bigslate', near: [150, 146] }, 'Au sud du pays, près d\'un grand tableau noir.', [
    'Derrière le grand tableau, une page est restée dans l\'herbe. Les deux côtés sont blancs. Aucune étiquette, ni dessus ni dessous.',
    'Vous restez un moment à ne pas savoir ce qu\'il y aura dessus. C\'est la chose la plus reposante du pays.']],
  ['halfhop', 'bravo.wild', 'La marelle inachevée', { by: 'bigdie', near: [96, 160] }, 'Au sud du pays, près d\'un grand dé.', [
    'Une marelle à la craie, dans la terre battue. Elle s\'arrête à la case cinq. Le ciel n\'a jamais été tracé.',
    'Un caillou est resté sur la trois. Quelqu\'un comptait revenir, ou avait le droit de rater.']],
  ['twochairs', 'accord.wild', 'Les deux chaises', { by: 'souptable', near: [66, 130] }, 'Au sud du pays, près d\'une table mise.', ['Deux chaises de paille, face à face, au milieu d\'un pré. Les pieds ont creusé la terre à la même place pendant des années.', 'Entre elles, l\'herbe est plus haute. Personne ne s\'y assied depuis longtemps, et personne n\'a osé les rapprocher.']],
  ['firsttree', 'coque.wild', 'Le noyer emmailloté', { by: 'paddedtree', near: [31, 79] }, 'Dans les vergers, sous un arbre bandé comme un malade.', ['Un matelas ficelé autour du tronc, à hauteur d\'enfant qui tombe. Des bottes de paille au pied, renouvelées tous les automnes.', 'Tout en haut, une branche porte encore la trace de deux petites mains, et la mousse a poussé autour sans la recouvrir.']],
  ['alonedoor', 'seuil.wild', 'La porte au milieu du pré', { by: 'lonedoor', near: [72, 95] }, 'Dans les prés, seule dans son cadre, sans un mur à dix lieues.', ['Elle est peinte en bleu, et repeinte de frais. Le paillasson est usé d\'un seul côté.', 'Sur le montant, des traits au couteau avec des dates : une petite fille mesurée chaque année, jusqu\'à la hauteur d\'une femme.']],
  ['fourwinters', 'craie.wild', 'Le bonhomme de quatre hivers', { by: 'oldsnowman', near: [66, 148] }, 'Aux Champs de neige ancienne, gris d\'un côté, et toujours debout.', ['Ses lunettes sont propres. Quelqu\'un les essuie, et la buée de ce matin-là reste dans un coin.', 'Dans la neige de son ventre, au doigt, des lettres d\'enfant : PAPA. Elles datent d\'un hiver où il savait qui les avait écrites.']],
  ['coveredglass', 'franc.wild', 'La psyché sous un drap', { by: 'veiledmirror', near: [66, 27] }, 'Aux Jardins à découvert, au bord du chemin du banc.', ['Un grand miroir sur pieds, couvert d\'un drap de lit. Le drap est lavé et repassé : quelqu\'un vient le changer.', 'Épinglé dessus, un papier d\'une grosse écriture de menuisier : "Pas aujourd\'hui." La date est effacée, et il y en a plusieurs dessous.']],
  ['lampcradle', 'appel.wild', 'Le berceau sous la lampe', { by: 'emptycradle', near: [173, 27] }, 'Aux Prés à Personne, au bout du chemin de la fenêtre.', ['Un petit berceau sous une lampe tempête que quelqu\'un garde allumée. La mèche est taillée de frais.', 'La paille du fond est tassée en forme de rien du tout. Au pied, une herbe haute, que personne n\'a voulu couper.']],
  // --- The isles
  ['turtleeye', 'isle.turtle', 'L\'œil de l\'île', { by: 'eye', near: [98, 38] }, 'Tout au bout, du côté de la tête.', [
    'Il s\'ouvre une fois par génération, regarde qui est là, et se rendort.',
    'Aujourd\'hui, c\'est vous. Il a cligné. C\'est bon signe, paraît-il.']],
  ['confidant', 'isle.atoll', 'L\'huître confidente', { by: 'oyster', near: [41, 16] }, 'Au nord de la lagune.', [
    'On lui dit un secret, elle le polit. Sept ans plus tard, c\'est une perle.',
    'Les noires sont de vieux secrets. Les plus grosses sont des excuses.']],
  ['slowball', 'isle.ice', 'Le navire dans la dent', { by: 'iceberg', near: [34, 33] }, 'Sous l\'une des plus hautes dents.', [
    'Un navire entier dort dans la glace, toutes lampes allumées.',
    'À bord, on danse. On danse très lentement.']],
  ['elevennames', 'isle.wrecks', 'La coque aux onze noms', { by: 'hull', near: [31, 48] }, 'Pas loin du débarcadère.', [
    'Elle a coulé onze fois, sous onze noms. La douzième, elle a compris, et elle s\'est échouée toute seule.',
    'Les noms sont peints l\'un sur l\'autre. Le dernier est "Bon, ça va".']],
  ['firstbranch', 'isle.tree', 'La branche manquante', { by: 'greattree', near: [57, 36] }, 'Au pied du premier arbre.', [
    'Le premier feu a été donné avec une branche, et la branche venait d\'ici. La marque est encore là, à hauteur d\'homme.',
    'L\'écorce a repoussé tout autour, sans la recouvrir. Elle a la forme d\'une main tendue.']],
  ['snorer', 'isle.furnace', 'La cheminée qui ronfle', { by: 'smokestack', near: [64, 20] }, 'Au nord de l\'île.', [
    'Les forgerons lui disent bonsoir en partant.',
    'Elle répond par un rond de fumée. Deux, si la journée a été longue.']],
  ['litwindows', 'isle.cursed', 'Les fenêtres allumées', { by: 'manor', near: [57, 16] }, 'Devant la grande maison.', [
    'Vous comptez les fenêtres. Il y en a une de plus que tout à l\'heure.',
    'Derrière la dernière, quelqu\'un a mis la table pour deux.']],
];

const isleOf = area => ISLES_PLAYED.find(isle => 'isle.' + isle.id === area);
const landOf = area => (area === 'forest' ? 'Valombre' : area === 'citadel' ? 'La Citadelle' : area === 'outlands' ? 'Le Relais des Confins' : isleOf(area)?.name || REGION_BY_ID[area.split('.')[0]].name);
const levelOf = area => (area === 'citadel' ? regionBand(8).to : area === 'outlands' ? regionBand(9).to : isleOf(area)?.level || regionBand(REGION_BY_ID[area.split('.')[0]].rank).from + 1);
export const WONDERS = LIST.map(([key, area, name, shape, hint, text, level]) => ({ id: 'merveille.' + key, area, land: landOf(area), name, shape, hint, text, xp: Math.max(4, Math.round(xpToNext(level || levelOf(area)) * 0.12)) }));
export const WONDER_BY_ID = Object.fromEntries(WONDERS.map(wonder => [wonder.id, wonder]));
export const WONDER_IDS = new Set(Object.keys(WONDER_BY_ID));

// Puts the wonders of one place in it. People, quests and ways stay where they are.
export function raiseWonders(area) {
  for (const [index, wonder] of WONDERS.filter(entry => entry.area === area.id).entries()) {
    const { shape } = wonder, fail = why => { throw new Error(`Merveille ${wonder.name} (${area.id}) : ${why}`); };
    const { model, show, wide, tall } = shape, key = 9100 + index * 13;
    const box = ([x, y, w, h]) => Array.from({ length: w * h }, (_, i) => [x + i % w, y + Math.floor(i / w)]);
    const solid = ([x, y]) => area.blocked[y]?.[x] !== false;
    const everyone = () => [...area.entities, ...(area.doors || []), ...(area.folk || []), ...(area.crew || [])];
    let stand = shape.stand;
    if (shape.at) {
      const [w, h] = shape.blocks, [cx, cy] = shape.at, left = cx - (w >> 1), top = cy - (h >> 1), cells = box([left, top, w, h]), room = new Set(box([left - 1, top - 1, w + 2, h + 3]).map(String));
      // The trees in the way are felled whole, so none is left without its shadow.
      area.flora = (area.flora || []).filter(plant => {
        if (plant.model || plant.tall || !plant.cells.some(cell => room.has(String(cell)))) return true;
        for (const [x, y] of plant.cells) { area.blocked[y][x] = false; area.tiles[y][x] = '.'; area.colors[y][x] = (plant.kind === 'rock' ? area.colors[y + 2]?.[x] : null) || 'grass'; }
        return false;
      });
      const ground = area.colors[top + h]?.[cx] || 'grass';
      for (const cell of box([left - 1, top - 1, w + 2, h + 3])) if (['leaf', 'slate'].includes(area.colors[cell[1]][cell[0]]) && !solid(cell)) area.colors[cell[1]][cell[0]] = ground;
      if (cells.some(cell => solid(cell) || area.colors[cell[1]][cell[0]] === 'path')) fail('la place n\'est pas libre.');
      if (everyone().some(e => e.x >= left - 1 && e.x <= left + w && e.y >= top - 1 && e.y <= top + h + 1)) fail('quelqu\'un se tient là.');
      for (const [x, y] of cells) { area.blocked[y][x] = true; area.tiles[y][x] = 'I'; }
      area.flora.push({ x: left + w / 2, z: top + h / 2, kind: 'monument', model, show, wide, tall, key, cells });
      stand = [cx, top + h];
    } else if (shape.over) {
      const cells = box(shape.over).filter(solid);
      if (!cells.length) fail('rien à recouvrir.');
      (area.flora ??= []).push({ x: shape.x, z: shape.z, kind: 'monument', model, wide, tall, key, cells });
    } else if (shape.boxes) {
      area.flora ??= [];
      shape.boxes.forEach((of, i) => area.flora.push({ x: of[0] + of[2] / 2, z: of[1] + of[3] / 2, kind: 'monument', model, show: show[i], wide, tall, key: key + i, cells: box(of).filter(solid) }));
    } else {
      const far = plant => Math.hypot(plant.x - shape.near[0], plant.z - shape.near[1]);
      const plant = (area.flora || []).filter(entry => entry.model === shape.by).sort((a, b) => far(a) - far(b))[0];
      if (!plant || far(plant) > 4) fail('il n\'y a rien à regarder.');
      const low = Math.max(...plant.cells.map(cell => cell[1])) + 1, middle = Math.round(plant.x);
      stand = [0, 1, 2, 3].flatMap(down => [0, 1, -1, 2, -2, 3, -3].map(side => [middle + side, low + down])).find(cell => !solid(cell) && !everyone().some(e => Math.abs(e.x - cell[0]) < 3 && Math.abs(e.y - cell[1]) < 3));
      if (!stand) fail('on ne peut pas s\'en approcher.');
    }
    if (solid(stand)) fail('on ne peut pas s\'en approcher.');
    (area.crew ??= []).push({ id: wonder.id, x: stand[0], y: stand[1], type: 'wonder', glyph: '?', name: wonder.name });
  }
  return area;
}
