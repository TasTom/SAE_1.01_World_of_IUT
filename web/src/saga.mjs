// The great story, over the head of every region: Kovak, the one who keeps.
// Texts and the moments they come. In-game text is plain ASCII, without accents.
// The rules of the world, in one line: a fire that is kept goes out, a fire that
// is given makes two. See docs/LORE.md.
import { REGIONS, FAR_REGIONS, EPILOGUE_REGIONS } from './campaign-content.mjs';

export const newSaga = () => ({ seen: [], pacts: [], ending: null });

const done = (game, region) => game.campaign.completed.includes(region.id + '.main');
export const firesLit = game => REGIONS.filter(region => done(game, region)).length;
export const farFires = game => FAR_REGIONS.filter(region => done(game, region)).length;
const moor = game => done(game, EPILOGUE_REGIONS[0]);
const slain = (game, id) => game.defeated.includes(id);

// --- What each keeper signed ---------------------------------------------------
// [creature, who, what they wanted to keep, what it cost].
const PACT_LIST = [
  ['sentinel', 'Le Gardien de Cendre', 'Que la dernière braise ne s\'éteigne pas pendant son tour de garde.', 'Il a été relevé il y a un siècle. Personne n\'a pu entrer le lui dire.'],
  ['fen.keep.foe', 'Le Roi des vannes', 'Que l\'eau ne touche plus jamais le berceau de sa fille.', 'Il a gardé l\'eau. Toute l\'eau. Le berceau a flotté le premier.'],
  ['peaks.keep.foe', 'Le Colosse sourd', 'Ne plus entendre les noms de ceux qu\'il avait enfermés.', 'Kovak lui a gardé ses oreilles. Elles sont sur une étagère, et elles entendent tout.'],
  ['coast.keep.foe', 'L\'Amiral sans retour', 'Rentrer au port avec tout son équipage, même s\'il fallait attendre un peu.', 'Ils attendent un peu.'],
  ['dunes.keep.foe', 'Le Prince aux sept reflets', 'Son visage de vingt ans.', 'Il l\'a encore, dans sept miroirs. Dans le huitième, il y avait l\'homme.'],
  ['frost.keep.foe', 'La Reine immobile', 'Un jardin, le matin où sa sœur y avait ri.', 'Le matin est intact. Le rire n\'a pas tenu au froid.'],
  ['wild.keep.foe', 'Le Cerf sans mémoire', 'Les souvenirs de ceux que personne ne pleurait.', 'Il y en avait tant que le sien est tombé. Kovak l\'a ramassé.'],
  ['ash.keep.foe', 'Le Fondeur de serments', 'Qu\'une promesse, une seule, ne soit jamais rompue.', 'Il ne sait plus laquelle. Dans le doute, il les tient toutes.'],
  ['veil.keep.foe', 'Le Bibliothécaire aveugle', 'Ne plus jamais lire la page où sa femme meurt.', 'Kovak a pris la page. Puis, pour être sûr, les yeux.'],
  ['last-king', 'Le Dernier Roi', 'Qu\'aucune histoire de son royaume ne se perde.', 'Il fut le premier à signer. Il n\'a pas lu. Kovak a gardé la plume.'],
  ['moor.keep.foe', 'Le Berger de pierre', 'Que le troupeau ne se perde pas, cette nuit-là.', 'Aucune bête ne s\'est perdue. Aucune n\'a plus bougé.'],
  ['gold.keep.foe', 'Le Régisseur des greniers', 'Ne plus jamais avoir faim.', 'Il n\'a plus jamais eu faim. De rien. Pas même d\'une chanson.'],
  ['bone.keep.foe', 'La Dragonne qui rêve', 'Rêver encore une fois de ceux qui étaient partis.', 'Kovak garde le réveil. Il est dans une boîte, avec les autres réveils.'],
  ['spore.keep.foe', 'La Reine du mycélium', 'Une petite lumière, pour une nuit de fièvre.', 'La nuit dure encore. Personne ne lui a dit qu\'elle était guérie.'],
  ['rust.keep.foe', 'Le Grand Cerf roux', 'Une dernière feuille, pour les vieux du village.', 'Les vieux sont partis quand même. Il ne l\'a pas vu : il regardait la feuille.'],
  ['reef.keep.foe', 'Le Crabe-chapelle', 'Ne plus avoir peur, la nuit, dans le noir de l\'eau.', 'Kovak a gardé la peur. L\'eau est venue avec.'],
  ['hour.keep.foe', 'Le Maire de quatre heures', 'Une minute de plus avant le départ de la diligence.', 'Vingt ans. Kovak trouve que c\'est une très bonne affaire pour une minute.'],
  ['quilt.keep.foe', 'Le Grand Patron', 'Servir. Une fois.', 'Kovak l\'a déplié, l\'a trouvé parfait, et l\'a accroché au mur. Personne ne marche sur un mur.'],
  ['ink.keep.foe', 'Le Grand Correcteur', 'Que l\'histoire ne finisse pas.', 'Kovak garde la dernière page. Il dit qu\'elle est très belle.'],
  ['feast.keep.foe', 'Le Dernier Convive', 'Qu\'ils reviennent.', 'Celui qui avait frappé à la porte, ce jour-là, c\'était Kovak.'],
  ['mimic.keep.foe', 'La terre qui n\'avait vu personne', 'Être prête, le jour où quelqu\'un reviendrait.', 'Kovak avait dit "À bientôt", par politesse. Ce n\'était pas un pacte. Elle l\'a tenu quand même.'],
  ['lune.keep.foe', 'Désiré, qui a la lune', 'Décrocher la lune, comme il l\'avait dit.', 'Kovak a prêté le tournevis. Il n\'a pas demandé pour quoi faire. Il s\'en veut un peu : la question était bonne.'],
  ['cache.keep.foe', 'Marceau, très bien caché', 'Savoir si quelqu\'un le chercherait.', 'Tous les soirs, dans la glace de l\'armoire, Kovak a demandé s\'il voulait sortir. "Encore un peu." Il n\'a pas insisté. Il dit qu\'il aurait dû.'],
  ['quai.keep.foe', 'Edmond, chef de gare', 'Cinq minutes.', 'Kovak les a données, toutes les cinq minutes, pendant vingt-six ans. Il dit que c\'est l\'homme le plus raisonnable qu\'il ait connu. Il ne le dit pas gaiement.'],
  ['murmure.keep.foe', 'Marius, crieur public', 'Toute la nuit.', 'Kovak a demandé, au matin, si l\'on pouvait ouvrir les volets. Tout un pays lui a fait chut. Il a bien vu que l\'on tenait à cette nuit. Il l\'a gardée.'],
  ['housse.keep.foe', 'Victorine, couturière', 'Un jour assez beau.', 'Kovak en a gardé un de côté. Tous les matins, il le lui propose. Elle répond qu\'il y aura mieux. Il a fini par le dire lui aussi, et il n\'aime pas l\'entendre.'],
  ['savoir.keep.foe', 'Gervais, cordonnier', 'Savoir répondre.', 'Kovak connaissait la réponse aux oiseaux. Il voulait seulement entendre quelqu\'un dire : je ne sais pas.'],
  ['bravo.keep.foe', 'Arsène, facteur à la retraite', 'Qu\'elle gagne.', 'Kovak a joué contre lui-même, cette nuit-là. Il a gagné. Il n\'a pas trouvé cela drôle.'],
  ['accord.keep.foe', 'Alphonsine, qui voulait le dernier mot', 'Qu\'il soit d\'accord avec moi.', 'Kovak a posé la question très poliment. Il y a longtemps que personne ne lui a dit non. Il se demande ce que cela fait.'],
  ['coque.keep.foe', 'Basile, qui tremblait pour son fils', 'Que plus rien ne se casse chez nous.', 'Kovak avait demandé ce que voulait dire "chez nous". Le père a montré la fenêtre. Kovak a pris la fenêtre très au sérieux.'],
  ['seuil.keep.foe', 'Romane, qui avait dit pas cette année', 'Qu\'aucune porte ne reste fermée chez moi.', 'Kovak avait demandé jusqu\'où allait "chez moi". Elle a regardé la route par où sa fille était partie. Kovak a regardé aussi, très loin.'],
  ['craie.keep.foe', 'Colombe, qui voulait qu\'il n\'oublie plus', 'Que plus rien ne s\'efface.', 'Kovak avait demandé : rien ? Elle a répondu : rien du tout. Il a regardé longtemps le mot posé sur la table, puis la jeune fille, et il a dit d\'accord à voix très basse.'],
  ['appel.keep.foe', 'Violette, qu\'on n\'avait jamais appelée', 'Que rien ne vienne jamais l\'appeler.', 'Kovak avait demandé : rien ? Elle a répondu : rien, ni personne. Il a pensé qu\'un jour on voudrait l\'appeler à table, et il n\'a pas su comment le dire. Elle vit, et plus rien n\'a de nom, onze ans, jusqu\'à la terre où elle est née.'],
  ['franc.keep.foe', 'Clémence, à qui l\'on avait dit dimanche', 'Que plus personne ne me mente.', 'Kovak avait demandé : personne ? Elle a répondu : personne, plus jamais. Il a pensé à tous ceux qui mentent par tendresse, et il n\'a pas osé le lui dire : il n\'avait plus le droit non plus.'],
  ['rebours.keep.foe', 'Gaston, boulanger', 'Reprenez tout.', 'Kovak a demandé deux fois quel mot. Il n\'aime pas le travail à peu près. On lui a dit "tout" : il a pris beaucoup de soin à tout.'],
];
export const PACTS = PACT_LIST.map(([foe, who, wanted, price], i) => ({ id: 'pact-' + (i + 1), foe, who, wanted, price }));
export const pactsFound = game => PACTS.filter(pact => slain(game, pact.foe));

// --- The chronicles --------------------------------------------------------------
export const CHRONICLES = [
  { id: 'fire', name: 'Le premier feu', hint: 'Mira la raconte à qui l\'écoute.', when: g => g.flags.metMira, text: [
    'Avant les royaumes, il y avait un seul feu, au milieu d\'une nuit qui ne finissait nulle part. Personne ne l\'avait allumé. On s\'est assis autour, c\'est tout.',
    'Au matin, car il y eut un matin, quelqu\'un prit une branche et la donna à quelqu\'un d\'autre. Ce fut le premier cadeau. Le feu ne diminua pas. On trouva cela étrange, puis on bâtit un monde dessus.',
    'Ce monde, on l\'appela Kavok. Dans la vieille langue, cela veut dire : "tiens, c\'est pour toi".'] },
  { id: 'keepers', name: 'Les Veilleurs', hint: 'Rallumez le feu de Clairval.', when: g => g.flags.ending, text: [
    'Ils étaient sept à porter les premières branches. On les appela les Veilleurs, bien qu\'ils aient surtout beaucoup marché.',
    'Leur règle tenait en deux phrases, et ils la trouvaient déjà longue : un feu qu\'on garde s\'éteint, un feu qu\'on donne en fait deux.',
    'Six d\'entre eux sont allés au bout des routes, puis au bout des mers. Le septième est resté à Clairval, près du puits. Il avait un enfant malade.'] },
  { id: 'well', name: 'Le puits de Clairval', hint: 'Rallumez trois feux régionaux.', when: g => firesLit(g) >= 3, text: [
    'Le puits de Clairval est plus vieux que le village. Son eau est si calme qu\'on s\'y voit mieux que chez soi.',
    'Les anciens interdisaient d\'y parler. Non que l\'eau répondît. Mais elle retenait.',
    'On y a repêché, au fil des ans, onze seaux, une alliance, et un prénom.'] },
  { id: 'night', name: '"Garde-moi celle-là"', hint: 'Rallumez six feux régionaux.', when: g => firesLit(g) >= 6, text: [
    'La dernière nuit de l\'enfant fut une bonne nuit. Il n\'avait plus mal. Il a ri. Il a demandé si on pouvait recommencer demain.',
    'Le septième Veilleur est sorti prendre de l\'eau. Il savait, pour demain. Il s\'est penché sur le puits, il a vu son propre visage, et il lui a dit : "Garde-moi celle-là."',
    'Le reflet a fait ce qu\'on lui demandait. C\'est tout ce qu\'un reflet sait faire. Il a gardé la nuit. Et comme personne ne lui a jamais dit "ça suffit", il a continué.'] },
  { id: 'name', name: 'Le nom à l\'envers', hint: 'Entrez dans la Citadelle, et finissez-en avec son roi.', when: g => slain(g, 'last-king'), text: [
    'Dans l\'eau, tout se lit à l\'envers. Le monde s\'appelle Kavok. Celui qui le regarde d\'en dessous s\'appelle Kovak.',
    'Si le nom du monde veut dire "tiens, c\'est pour toi", le sien veut dire "rends-le-moi".',
    'Ce n\'est pas un démon. C\'est le mot que les gens ont trouvé quand il est sorti du puits, parce qu\'ils n\'en avaient pas de plus triste.'] },
  { id: 'break', name: 'Le Bris', hint: 'Atteignez le neuvième feu, celui qui change de place.', when: moor, text: [
    'Un miroir ne porte qu\'une image à la fois. Kovak a voulu tout garder : la mer un mardi, l\'automne, un dîner, quatre heures dix.',
    'Un soir le miroir fut plein. Il ne s\'est pas brisé dans un grand bruit. Il a fait "tic".',
    'Chaque royaume est tombé de son côté, avec sa nuit à lui. On dit "les royaumes brisés". C\'est exact, à ceci près : ce ne sont pas les royaumes qui ont cassé.'] },
  { id: 'isles', name: 'Ceux qui ont dit non', hint: 'Posez le pied sur une île.', when: g => g.visited.some(id => /^isle\./.test(id) && id !== 'isle.cursed'), text: [
    'Les six autres Veilleurs ont compris avant tout le monde. Ils ont coupé leurs amarres, et leurs terres avec : une tortue, un anneau de sable, un arbre, un cimetière de bateaux, un volcan, trois montagnes de glace.',
    'Une île bouge. Son reflet n\'a pas le temps de prendre. C\'est la seule raison pour laquelle il existe encore des îles.',
    'Chacun y a laissé sa branche allumée, avec ce mot : "pour celui qui passera l\'orage".'] },
  { id: 'signers', name: 'Les signataires', hint: 'Trouvez dix pactes.', when: g => pactsFound(g).length >= 10, text: [
    'Il n\'a jamais forcé personne. C\'est ce qui le rend difficile à haïr.',
    'Il attend, au fond d\'un seau, dans une vitre, dans l\'œil d\'un cheval. Il attend l\'instant où quelqu\'un pense : "encore un peu". Alors il dit oui.',
    'Vous avez combattu des monstres. Relisez leurs pactes. Il n\'y a pas un seul monstre dans la liste.'] },
  { id: 'collection', name: 'La collection', hint: 'Rallumez cinq feux des Confins.', when: g => farFires(g) >= 5, text: [
    'Sur l\'Île maudite, sous l\'orage, il y a une maison. Dans la maison, des salles. Dans chaque salle, une chose que quelqu\'un ne voulait pas perdre, éclairée très doucement, avec une étiquette.',
    'Il connaît le nom de chaque donateur. Il époussette lui-même.',
    'Il ne comprend pas pourquoi personne ne vient visiter.'] },
  { id: 'door', name: 'Qui a frappé à la porte', hint: 'Allez jusqu\'au bout de la Table des Géants.', when: g => slain(g, 'feast.keep.foe'), text: [
    'Les géants étaient les derniers à savoir donner sans compter. Leur table nourrissait trois pays.',
    'Kovak a frappé. Ils ont ouvert. Il a dit, très poliment : "Je voudrais que ce repas ne finisse jamais." Ils se sont regardés. Ils ont ri. Puis ils ont vu qu\'il ne riait pas, et ils ont eu pitié de lui, et c\'est ainsi qu\'il les a eus.',
    'Ils sont tous dans la même salle, à présent. Le repas ne finit jamais. Ils n\'ont plus faim depuis huit cents ans.'] },
  { id: 'morning', name: 'Le matin en trop', hint: 'Traversez la moitié de la Cour de Kovak.', when: g => slain(g, 'court.h12.boss'), text: [
    'Quand on garde une nuit, il faut bien faire quelque chose du matin qui devait suivre. Kovak n\'y avait pas pensé. Il l\'a trouvé un jour devant sa porte, debout, patient, un peu perdu.',
    'Il ne pouvait pas le garder : un matin gardé n\'en est plus un. Il ne pouvait pas le laisser entrer. Alors, pour la seule fois de sa vie, il a laissé partir quelque chose.',
    'Le matin a marché. Il a pris une route, puis un corps, puis un manteau. Il est arrivé à Clairval un soir, sans bien savoir d\'où il venait. Le feu crépitait encore.'] },
  { id: 'you', name: 'Ce que vous êtes', hint: 'Il faudra le demander à Kovak.', when: g => slain(g, 'kovak'), text: [
    'Vous n\'avez pas de reflet. Vous l\'aviez remarqué, au puits, le premier soir. Vous avez cru que c\'était la fatigue.',
    'Vous n\'avez pas de souvenir d\'enfance non plus. Personne ne vous l\'a demandé. C\'est courtois, les gens de Kavok.',
    'Vous êtes le matin que l\'on a fait attendre. Partout où vous passez, une nuit finit. Ce n\'était pas du courage, ou pas seulement : c\'est votre métier.'] },
];
export const chroniclesKnown = game => CHRONICLES.filter(page => page.when(game));

// --- Kovak in person ---------------------------------------------------------------
// A scene comes once, in a place without danger, when its moment is reached. `safe:
// false` lets it come anywhere. An offer adds two answers; signing gives a trait
// at once, and will be paid at the end.
const offer = (id, sign, refuse, yes, no) => [{ label: sign, action: 'saga', scene: id, answer: 1, text: yes }, { label: refuse, action: 'saga', scene: id, answer: 0, text: no }];

export const SCENES = [
  { id: 'reflection', title: 'Le puits de Clairval', when: g => g.flags.ending && g.area === 'village', text: [
    'Vous passez près du puits. Par habitude, vous vous penchez.',
    'Le ciel est là, à l\'envers, avec toutes ses étoiles. La poulie aussi. La corde aussi.',
    'Vous, non.',
    'Vous restez un moment. Ce doit être la fatigue. Au fond, très bas, quelque chose a l\'air aussi surpris que vous.'] },
  { id: 'first-word', title: 'Une voix dans une flaque', when: g => firesLit(g) >= 1, text: [
    'Il n\'a pas plu, et pourtant il y a une flaque, exactement à vos pieds.',
    '"Tu l\'as rallumé. Tu l\'avais, dans ta main, et tu l\'as donné." La voix est douce. Elle a l\'air de prendre des notes.',
    '"Je ne suis pas fâché. Je me demande seulement ce que tu gardes, toi."',
    'La flaque se referme. Le sol est sec.'] },
  { id: 'offer-life', title: 'Une vitre, le soir', when: g => firesLit(g) >= 4, offer: 'life', text: [
    'Dans la vitre d\'une maison éteinte, un homme vous regarde. Il porte un manteau comme le vôtre. Il est très soigné.',
    '"Quatre feux. Tu dois être au bout de tes forces. Je peux te garder ça, si tu veux. La fatigue. Les coups. Je les mettrais de côté."',
    '"Tu n\'aurais rien à faire. Juste à me laisser quelque chose, plus tard. Presque rien."',
    'Il pose sur le rebord une feuille et une plume. La plume est très vieille. Elle a appartenu à un roi.'],
    choices: offer('offer-life', 'Signer : +8 % de vie, une dette', 'Reposer la plume',
      ['L\'encre est froide. Vous respirez mieux aussitôt, et c\'est bien ce qui vous inquiète.', '"Merci", dit-il. Il a l\'air sincère. Vie maximale +8 %.'],
      ['Vous reposez la plume. Il hoche la tête, sans insister.', '"Bien sûr. Je repasserai. J\'ai tout mon temps : je l\'ai gardé."']) },
  { id: 'eight', title: 'Huit fumées', when: g => firesLit(g) >= 8, text: [
    'Huit fumées montent, huit colonnes toutes droites. De loin, on dirait les barreaux de quelque chose. De près, on dirait des cheminées.',
    'La flaque est revenue. "J\'avais huit nuits", dit la voix. "Elles étaient à leur place. Chacune avec son étiquette."',
    '"Il m\'en reste une ici, la première qu\'on m\'ait donnée sans me connaître. Va la voir, à la Citadelle. Mais ne la réveille pas. S\'il te plaît."',
    'C\'est le "s\'il te plaît" qui vous suit toute la soirée.'] },
  { id: 'named', title: 'L\'homme sans pas', when: g => slain(g, 'last-king') && g.campaign.finale, text: [
    'Il est assis sur la dernière marche, au soleil, et il n\'a pas d\'ombre.',
    '"On m\'appelle Kovak. Lis-le dans une cuillère, tu comprendras. Je suis ce qui reste du côté de l\'eau quand quelqu\'un se penche et demande encore un peu."',
    '"Tu crois que je leur ai pris leurs vies. Je n\'ai rien pris. Ils m\'ont tout confié. Le jardin, le visage, la page. J\'en prends grand soin."',
    '"Toi, tu passes derrière, et tu ouvres les fenêtres. Tu ne te demandes jamais s\'ils avaient froid ?"',
    'Quand vous relevez la tête, la marche est vide. La pierre, à cet endroit, est restée fraîche.'] },
  { id: 'beyond', title: 'Une carte qui se dessine', when: g => g.area === 'outlands', text: [
    'Tiphaine a étalé une carte sur le comptoir du Relais. Elle est blanche, et mouillée dans un coin.',
    'Dans le coin mouillé, une ligne se trace toute seule : une île, au milieu de la mer, sous un orage.',
    '"Celle-là, je ne la vends pas", dit Tiphaine. "Il y a un passeur, à Port-Lanterne, qui mène à six îles. Il dit qu\'on ne passe pas l\'orage sans leurs six feux. Il dit aussi qu\'il ne boit plus. Faites le tri."'] },
  { id: 'offer-hand', title: 'Le miroir du colporteur', when: g => farFires(g) >= 3, offer: 'hand', text: [
    'Un colporteur vend des miroirs au bord du chemin. Il n\'y a personne derrière l\'étal. Dans le plus grand, Kovak ajuste son col.',
    '"Trois de plus. Tu sais ce que tu leur rends, au juste ? La faim. Le réveil. Le noir. Ils te remercient, je sais. Les gens sont polis."',
    '"Ton bras est lourd. Je pourrais garder tes doutes. On frappe beaucoup mieux sans."',
    'La plume est posée en travers du cadre.'],
    choices: offer('offer-hand', 'Signer : +6 % d\'attaque et de magie, une dette', 'Retourner le miroir',
      ['Vous signez. Quelque chose de petit et de têtu se tait dans votre tête.', '"Là. C\'est plus calme, non ?" Attaque et magie +6 %.'],
      ['Vous retournez le miroir contre le bois. Derrière, quelqu\'un a gravé : "Bien fait."']) },
  { id: 'halfway', title: 'Quelqu\'un à table', when: g => farFires(g) >= 6, text: [
    'À l\'auberge, on a mis un couvert de trop, en face du vôtre. L\'assiette est vide. La cuillère vous regarde.',
    '"Je vais te raconter une chose", dit la cuillère. "Un soir, un homme m\'a demandé de garder une nuit. Une seule. Il pleurait dans le seau. J\'ai dit oui parce que c\'est tout ce que je sais dire."',
    '"Il est rentré. L\'enfant riait encore. Il riait pareil le lendemain. Et le jour d\'après. Au bout d\'un an, l\'homme a cogné à la porte pour qu\'on le laisse sortir."',
    '"Je n\'ai pas compris. J\'avais fait exactement ce qu\'il voulait."'] },
  { id: 'offer-road', title: 'Le dernier contrat', when: g => farFires(g) >= 8, offer: 'road', text: [
    'Cette fois, il est venu à pied. Il a de la boue aux chaussures, et il ne sait visiblement pas quoi en faire.',
    '"Tu vas venir chez moi. Je le sais, j\'ai gardé un peu de demain. Alors une dernière fois. Pose-les, tes fioles, tes noms, tes visages. Je les garderai sans rien abîmer."',
    '"Il y a une salle prête. Il y fait toujours tôt. Tu verrais, on y est bien."',
    'Il tend la plume. Sa main tremble un peu, et cela, vous ne vous y attendiez pas.'],
    choices: offer('offer-road', 'Signer : fioles +20 %, une dette', 'Lui rendre sa plume',
      ['Vous signez. Il plie la feuille en quatre, avec un soin infini.', '"À bientôt, alors." Vos fioles soignent 20 % de plus.'],
      ['Vous lui refermez les doigts sur la plume. Il la regarde comme si elle pesait soudain très lourd.', '"Personne ne me l\'avait jamais rendue."']) },
  { id: 'storm', title: 'Six feux dans une lanterne', when: g => embers(g) >= 6, text: [
    'Les six braises des Veilleurs tiennent dans une seule lanterne. Ensemble, elles ne font pas plus de lumière. Elles font moins de nuit.',
    'Au large, l\'orage s\'est tu un instant, comme quelqu\'un qui tend l\'oreille.',
    'Le passeur de Port-Lanterne peut maintenant vous mener à l\'Île maudite. Le seuil y est au niveau 79. Ce qui attend derrière, bien au-delà.'] },
  { id: 'shore', title: 'Le seuil', safe: false, when: g => g.area === 'isle.cursed', text: [
    'La barque racle le fond. Le passeur ne descend pas. "Je vous attends. Enfin. Je vous attends un peu."',
    'L\'orage tourne autour de l\'île sans y entrer. Ici, il ne pleut pas. Ici, rien ne tombe.',
    'Au bout du chemin, une maison très grande, très propre, avec toutes ses lampes allumées. Un écriteau : "ENTREZ. NE TOUCHEZ À RIEN."'] },
  { id: 'court-6', title: 'Des pas dans la galerie', safe: false, when: g => slain(g, 'court.h6.boss'), text: [
    '"Tu as cassé la sixième vitrine." Il n\'est pas en colère. Il compte les éclats, à genoux, et les range par taille.',
    '"Sais-tu ce qu\'ils font, quand tu les réveilles ? Ils pleurent. Je les entends d\'ici. Ils pleurent, et puis ils demandent quel jour on est."',
    '"Quel jour on est", répète-t-il, comme s\'il goûtait le mot.'] },
  { id: 'court-12', title: 'Le cadre sans tableau', safe: false, when: g => slain(g, 'court.h12.boss'), text: [
    'Un cadre vide, au mur, donne sur une pièce que vous n\'avez pas encore atteinte : un lit d\'enfant, une veilleuse, un dessin épinglé, un feu, sept bonshommes, un soleil.',
    '"C\'est la première", dit Kovak derrière vous. "Je l\'ai mise tout au bout. Je n\'y entre pas. J\'ai peur qu\'elle s\'use."',
    'Le lit est vide. Il est vide depuis très longtemps. Vous comprenez qu\'il ne le sait pas.'] },
  { id: 'court-18', title: 'Une question', safe: false, when: g => slain(g, 'court.h18.boss'), text: [
    '"Quand tu rends une chose", demande-t-il derrière une vitre, "est-ce qu\'elle est encore à toi ?"',
    'Vous dites que non.',
    '"Et cela ne te fait rien ?" Vous dites que si. Il attend la suite. Il n\'y a pas de suite. Il s\'en va en y pensant.'] },
  { id: 'court-24', title: 'Derrière la dernière vitrine', safe: false, when: g => slain(g, 'court.h24.boss'), text: [
    'Il n\'y a plus de salle. Il y a un puits, au milieu d\'une place, sous des étoiles à l\'envers. C\'est Clairval, vu d\'en dessous.',
    'Sept braseros l\'entourent. Ils n\'ont jamais servi. Quelqu\'un les a pourtant astiqués tous les jours.',
    '"Tu peux les allumer", dit Kovak. "Tous les sept. Je serai plus faible. Je préfère que tu le saches."'] },
  // After the act of the Registry: the two words were said by the one who owed them.
  { id: 'two-words', title: 'Une petite lumière', when: g => g.saga.ending === 'give' && g.townQuests.completed.includes('act.tale6') && g.area === 'village', text: [
    'Au fond du puits, la petite lumière a changé de place. Elle est montée d\'un cran, pour mieux entendre.',
    '"Il l\'a dit ?" demande Kovak. Vous dites que oui. "En entier ?" En entier.',
    'Il ne répond pas tout de suite. "Il a une plus belle voix que moi", dit-il. "Je ne m\'en souvenais plus."'] },
  { id: 'grimace', title: 'Quelqu\'un dans le puits', safe: true, when: g => g.saga.ending === 'break' && g.townQuests.completed.includes('act.tale6') && g.area === 'village', text: [
    'Alban est penché sur le puits. Il a les mains sur la margelle, et les manches sèches.',
    'Dans l\'eau, un vieil homme le regarde. Il lève un sourcil. L\'autre aussi. Ils se recoiffent, chacun de son côté.',
    '"Il a vieilli", dit Alban. Il a l\'air content pour lui.'] },
];
export const SCENE_BY_ID = Object.fromEntries(SCENES.map(scene => [scene.id, scene]));

// The brands of the six keepers, one per isle.
export const EMBERS = ['turtle', 'atoll', 'ice', 'wrecks', 'tree', 'furnace'].map(id => 'isle.' + id + '.ember');
export const embers = game => EMBERS.filter(id => game.bag[id] > 0).length;

export const sceneNow = (game, safe) => SCENES.find(scene => !game.saga.seen.includes(scene.id) && (safe || scene.safe === false) && scene.when(game)) || null;

// What was signed: a gift now, and a debt that makes Kovak stronger at the end.
export const PACT_GIFTS = { life: { hp: 0.08 }, hand: { attack: 0.06, magic: 0.06 }, road: { flask: 0.2 } };
export const pactGifts = game => (game.saga?.pacts || []).map(id => PACT_GIFTS[id]);
export const DEBT = 0.1;

// --- The end ---------------------------------------------------------------------
export const ENDINGS = [
  { id: 'give', label: 'Lui donner la dernière braise', title: 'Tiens, c\'est pour toi', text: [
    'Vous ouvrez la lanterne. Il reste une braise. Vous la posez dans sa main, et vous refermez ses doigts dessus.',
    '"Qu\'est-ce que j\'en fais ?" demande-t-il. "Ce que tu veux", dites-vous. "Elle est à toi. Tu peux même la donner."',
    'Il la regarde longtemps. Puis il se penche au-dessus du puits, du mauvais côté, le nôtre. En haut, très loin, quelqu\'un tire de l\'eau. Kovak tend le bras.',
    'À Clairval, ce soir-là, une veilleuse remonte un seau, et trouve dedans un feu qui ne s\'éteint pas.'] },
  { id: 'break', label: 'Dire enfin : "ça suffit"', title: 'Ça suffit', text: [
    'Vous vous penchez sur le puits, et vous dites les deux mots que personne n\'avait jamais dits.',
    '"Oh", fait Kovak. Ses épaules descendent. On ne s\'était pas rendu compte qu\'il les portait si haut. "Je peux arrêter ?"',
    'Il se couche à la surface, comme un reflet, et il devient ce qu\'il était : un peu de ciel dans un peu d\'eau.',
    'À Clairval, le lendemain, un enfant se penche sur le puits, et se fait une grimace. L\'eau la lui rend.'] },
];
