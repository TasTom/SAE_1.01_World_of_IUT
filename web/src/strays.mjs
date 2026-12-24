// The lost beasts. Kovak took their names at the houses that kept them, and what is
// forgotten grows. Each waits in a dull stretch of a region; a notice in town, written by
// somebody who no longer knows of whom, says how it liked to be met. Calmed, it is small
// again and goes home, where it may be asked to come along: one companion at a time.
// Rules of the talks: strays-play.mjs. Bodies: gfx/pets.mjs.
import { sizeFoe, tierAt } from './region-balance.mjs';
import { xpToNext } from './progression.mjs';

// key, place, spot, level, [town, who], name, name before, look, pattern, trait, words.
// words: lost (two lines of notice), meet (two lines), ways (three gestures, `right` is the
// good one), yes (how it takes it), calm (two lines), home (lines said beside its owner).
const LIST = [
  ['biscotte', 'forest', [70, 58], 4, ['village', 1], 'Biscotte', 'La chatte du pré', { body: 'cat', tint: '#c87838', glow: '#c8ff90' }, ['attack', 'attack', 'heavy'], { opener: 0.12 }, {
    lost: ['"PERDU. Rousse. Grande comme ça." La main a hésité sur le "ça".', '"Griffe un seul fauteuil, le mien. Ne vient jamais quand on l\'appelle. Vient toujours quand on fait autre chose."'],
    meet: ['Une chatte rousse, haute comme une charrette de foin, dort en rond dans l\'herbe. Un œil s\'ouvre.', 'Elle a oublié chez qui elle habite. Elle est vexée, et elle a grandi.'],
    ways: ['L\'appeler très fort', 'Regarder ailleurs en sifflotant', 'Courir vers elle'], right: 1, yes: 'Elle avance d\'un pas, outrée qu\'on ne la regarde pas. Le cœur n\'y est plus tout à fait.',
    calm: ['Elle s\'assied, et elle rétrécit. Elle se lèche une patte comme si toute l\'affaire avait été son idée.', 'Biscotte. Cela vous vient d\'un coup, avec une odeur de petit déjeuner. Elle s\'appelle Biscotte.'],
    home: ['Biscotte occupe le fauteuil de Gaspard. Gaspard occupe une caisse, à côté.', '"Elle était là avant moi", dit-il. Il a l\'air de quelqu\'un à qui on a rendu ses griffures.'] }],
  ['flaque', 'fen.wild', [125, 35], 12, ['fen.town', 1], 'Monsieur Flaque', 'La grenouille du palais', { body: 'frog', tint: '#5f9a4a', glow: '#ffe070' }, ['gather', 'crush', 'attack', 'attack'], { pure: 1 }, {
    lost: ['"PERDU. Vert. Petit. Chante faux, et le sait."', '"Je mets deux couverts le soir. Je ne sais plus pour qui. On ne commence jamais avant que l\'autre ait chanté, ça, je m\'en souviens."'],
    meet: ['Ce que vous preniez pour une colline mouillée vient de cligner des yeux.', 'La grenouille gonfle la gorge. Rien n\'en sort. Elle a l\'air d\'avoir perdu l\'air.'],
    ways: ['Chanter le premier, et faux', 'Lui tendre une mouche', 'Attendre sans bouger'], right: 0, yes: 'Elle vous écoute jusqu\'au bout, puis elle corrige, très bas, votre dernière note.',
    calm: ['Elle chante enfin. C\'est épouvantable. Toute la tourbe se tait, par politesse.', 'À chaque fausse note elle rapetisse. À la dernière, il reste une rainette digne, en gilet de peau : Monsieur Flaque.'],
    home: ['Monsieur Flaque est assis sur l\'épaule de Tove, une serviette au cou.', '"On mange à huit heures", dit Tove. "Après le concert. Apportez du coton."'] }],
  ['carillon', 'peaks.wild', [126, 38], 15, ['peaks.town', 1], 'Carillon', 'Le grand bouc', { body: 'goat', tint: '#b8a894', glow: '#ffc060' }, ['gather', 'crush', 'sunder', 'attack'], { firm: 1 }, {
    lost: ['"PERDU. Cornu. Sonne quand il marche."', '"Il a mangé mon tablier, mon règlement et ma lettre de démission. On se saluait front contre front. J\'ai une bosse et je ne sais pas d\'où elle vient."'],
    meet: ['Un bouc grand comme une forge gratte la pierre. À son cou pend une cloche qui ne sonne plus.', 'Il baisse la tête. On ne sait pas si c\'est un bonjour.'],
    ways: ['Lever les mains', 'Lui offrir votre manteau', 'Baisser le front, vous aussi'], right: 2, yes: 'Vos deux fronts se touchent. Cela fait un bruit de porte. Il a l\'air ému, et vous aussi, surtout du crâne.',
    calm: ['La cloche se remet à sonner. Un coup, deux coups : à chaque fois, il perd un pied de haut.', 'Au douzième, il vous arrive au genou. Carillon, bouc de sonneur, à l\'heure depuis toujours.'],
    home: ['Carillon mâche un coin du règlement neuf. Ivo le lui tient, pour que ce soit plus commode.', '"C\'est lui, le sonneur", dit Ivo. "Moi, je suis l\'apprenti."'] }],
  ['amirale', 'coast.wild', [69, 65], 18, ['coast.town', 1], 'Amirale', 'L\'oie des cales', { body: 'goose', tint: '#e8e6dc', glow: '#ff9a40' }, ['attack', 'attack', 'sunder', 'heavy'], { thorns: 0.12 }, {
    lost: ['"PERDUE. Blanche. Gradée."', '"Elle passait l\'équipage en revue tous les matins. Celui qui se tenait mal était pincé. Je me tiens droit, maintenant, et je ne sais plus pour qui."'],
    meet: ['Une oie blanche, haute comme un mât, marche de long en large devant une épave. Elle inspecte.', 'Elle s\'arrête devant vous. Elle regarde vos chaussures.'],
    ways: ['Se mettre au garde-à-vous', 'Lui lancer du pain', 'Agiter les bras'], right: 0, yes: 'Elle passe derrière vous, revient, et hoche le bec. Votre col est de travers, mais elle a vu pire.',
    calm: ['Elle replie ses ailes, l\'une après l\'autre, comme on plie un drapeau. À chaque pli, elle est plus petite.', 'Il reste une oie ordinaire, avec un regard qui ne l\'est pas. L\'Amirale. Repos.'],
    home: ['L\'Amirale passe le quai en revue. Jor a ciré ses bottes, puis celles des autres.', '"Le port n\'a jamais été aussi propre", souffle-t-il sans bouger les lèvres.'] }],
  ['pressee', 'dunes.wild', [92, 98], 21, ['dunes.town', 0], 'Pressée', 'La tortue des citernes', { body: 'turtle', tint: '#a88a4c', glow: '#90f0e0' }, ['gather', 'attack', 'gather', 'crush'], { armor: 0.07 }, {
    lost: ['"PERDUE. Ronde. Partie chercher de l\'eau."', '"Elle est partie il y a longtemps. Elle n\'est peut-être pas perdue, c\'est peut-être seulement elle. On marchait ensemble. À son pas. Pas au mien."'],
    meet: ['Une dune avance. Très peu. Sous la dune il y a une tortue, et sur son dos un seau, vide.', 'Elle tourne la tête vers vous. Cela prend un moment.'],
    ways: ['La pousser', 'Lui montrer un raccourci', 'Marcher à côté d\'elle, lentement'], right: 2, yes: 'Vous faites quatre pas ensemble. Il faut le temps d\'une soupe. Elle a l\'air de trouver que vous exagérez un peu l\'allure.',
    calm: ['Elle rentre la tête. Quand elle la ressort, la dune est tombée, et elle tient dans une bassine.', 'Dans le seau, il y a de l\'eau. Vous jureriez que non. Elle s\'appelle Pressée. C\'était de l\'humour.'],
    home: ['Pressée est rentrée. Tarek a bu l\'eau du seau, debout, sans un mot.', '"Onze ans", dit-il enfin. "Elle est encore fraîche."'] }],
  ['tricot', 'frost.wild', [50, 82], 24, ['frost.town', 0], 'Tricot', 'Le chien des champs blancs', { model: 'wolf', tint: '#e8f0ff', glow: '#a0e0ff' }, ['attack', 'heavy', 'attack', 'mend'], { calm: 0.12 }, {
    lost: ['"PERDU. Blanc sur blanc, ce qui n\'aide pas."', '"Il gardait les brebis en les comptant, et il s\'endormait à six. Il ne vient pas si on crie. Il vient si on a froid."'],
    meet: ['Un chien de berger haut comme une congère tourne autour d\'un troupeau qui n\'est plus là.', 'Il compte, du museau : un, deux, trois. Il recommence.'],
    ways: ['Siffler', 'Grelotter bien fort', 'Compter plus vite que lui'], right: 1, yes: 'Il s\'arrête à quatre. Il vient se coucher contre vos jambes, comme un mur tiède, et ne sait plus très bien pourquoi il grognait.',
    calm: ['"Six", pense-t-il, et il s\'endort. On voit bien que c\'est cela qu\'il pense.', 'En dormant il redevient un chien. Quelqu\'un lui avait mis un chandail, avec un nom brodé : Tricot.'],
    home: ['Tricot garde les brebis d\'Anni. Il y en a quatre. Il ne s\'endort plus jamais.', '"Je vais en prendre deux de plus", dit Anni. "Il a l\'air fatigué."'] }],
  ['calin', 'wild.wild', [97, 107], 27, ['wild.town', 0], 'Câlin', 'Le hérisson aux ronces', { body: 'hedgehog', tint: '#8a6a44', glow: '#b8ff80' }, ['attack', 'venom', 'sunder', 'attack'], { thorns: 0.15 }, {
    lost: ['"PERDU. Il pique mais il le fait pas exprès."', '"Je sais plus son nom. Pour le porter faut mettre les deux mains dessous et surtout PAS avoir peur. C\'est tout. Merci."'],
    meet: ['Un buisson d\'épines aussi gros qu\'une maison respire. Au milieu, il y a deux yeux très doux.', 'Chaque fois qu\'il fait un pas vers quelqu\'un, le quelqu\'un s\'en va. Il fait un pas vers vous.'],
    ways: ['Tendre les deux mains, paumes ouvertes', 'Reculer poliment', 'Couper quelques épines'], right: 0, yes: 'Il pose le museau dans vos mains. Vous saignez un peu. Il est tellement content que vous ne dites rien.',
    calm: ['Il couche ses épines, une rangée après l\'autre, comme on borde un lit.', 'Il tient dans vos deux mains. Câlin. Ce n\'était pas une plaisanterie : c\'était un projet.'],
    home: ['Câlin dort dans le chapeau d\'Éli. Le chapeau est sur la tête d\'Éli.', '"Ça gratte un peu", dit Éli, avec l\'air de porter une couronne.'] }],
  ['allumette', 'ash.wild', [22, 70], 30, ['ash.town', 0], 'Allumette', 'La poule de braise', { body: 'hen', tint: '#c8502c', glow: '#ffb040' }, ['attack', 'drain', 'heavy'], { burn: 0.25 }, {
    lost: ['"PERDUE. Rouge. Chaude au toucher."', '"Elle couvait mes scories. Une seule a éclos, c\'était une clochette. Il ne faut pas toucher à ce qu\'elle couve. Il faut lui en apporter."'],
    meet: ['Une poule rouge couve un volcan. Un petit. Mais elle, elle est énorme.', 'Elle vous regarde approcher et gonfle ses plumes. Il en tombe des étincelles.'],
    ways: ['Regarder sous elle', 'Lui apporter un caillou tiède', 'Lui parler de bouillon'], right: 1, yes: 'Elle le retourne du bec, l\'examine, le glisse sous elle. Vous êtes désormais de la famille, à titre d\'essai.',
    calm: ['Le caillou éclot. C\'est une étincelle. Elle fait un tour sur elle-même, et s\'en va vivre sa vie.', 'La poule soupire, secoue ses plumes, et tient dans un panier. Allumette. Attention au panier.'],
    home: ['Allumette couve la cheminée de Hesse. La cheminée n\'a jamais si bien tiré.', '"Elle m\'a fait trois clochettes et un œuf", dit Hesse. "L\'œuf était dur."'] }],
  ['chut', 'veil.wild', [78, 84], 33, ['veil.town', 0], 'Chut', 'Le hibou des archives', { body: 'owl', tint: '#8a76a8', glow: '#ffd870' }, ['attack', 'erase', 'drain', 'heavy'], { kindle: 0.012 }, {
    lost: ['"Perdu. Je l\'écris petit, il n\'aime pas les majuscules."', '"Le soir, il se posait près de moi et nous n\'écoutions rien, ensemble. C\'était très bien. On ne lui parle pas. On ne lui parle surtout pas de lui."'],
    meet: ['Un hibou plus haut que les rayonnages vous fixe. Il lève une aile devant son bec.', 'Une page tourne quelque part. Il lui jette un regard terrible.'],
    ways: ['Se présenter', 'Lui lire un poème', 'Ne rien dire du tout'], right: 2, yes: 'Le silence dure. Il est de très bonne qualité. Le hibou en ferme un œil, celui du côté de la méfiance.',
    calm: ['Il hulule une fois. Une seule. On sent qu\'il l\'avait sur le cœur.', 'Puis il se pose sur votre bras, petit, tiède, et vous comprenez que son nom, c\'était ce qu\'on lui disait toujours : Chut.'],
    home: ['Chut est posé près de Nora. Ils n\'écoutent rien, tous les deux.', 'Nora vous sourit et met un doigt sur sa bouche. C\'est à la fois un merci, un nom et une consigne.'] }],
  ['baron', 'moor.wild', [73, 63], 36, ['moor.town', 0], 'Baron', 'L\'âne des fosses', { body: 'donkey', tint: '#8a8478', glow: '#c8ff90' }, ['attack', 'gather', 'crush', 'mend'], { patience: 0.2 }, {
    lost: ['"PERDU. Gris. Refuse."', '"Refuse d\'avancer, de reculer, de boire et de ne pas boire. Il ne cède qu\'à une chose : qu\'on lui interdise."'],
    meet: ['Un âne grand comme une butte est assis au milieu de la lande. La lande fait le tour.', 'Il est tombé un jour dans une fosse, et il a refusé d\'y rester. Depuis, il refuse en grand.'],
    ways: ['Lui interdire de bouger', 'Le tirer par l\'oreille', 'Lui promettre une carotte'], right: 0, yes: 'Il se lève aussitôt, scandalisé. Puis il comprend, trop tard, et vous regarde avec un début d\'estime.',
    calm: ['"Je vous défends de rentrer chez vous", dites-vous, à bout de souffle.', 'Il part devant. En chemin, il redevient un âne, sans céder sur le principe. Un baron, dit la plaque du licol. Baron.'],
    home: ['Baron porte le foin de Senn. On a cloué sur la porte : "Défense de porter le foin."', '"Il a lu l\'écriteau avant moi", dit Senn.'] }],
  ['dimanche', 'gold.wild', [35, 55], 39, ['gold.town', 1], 'Dimanche', 'Le cochon des champs hauts', { body: 'pig', tint: '#e0a090', glow: '#ffe080' }, ['attack', 'drain', 'mend', 'heavy'], { gold: 0.15 }, {
    lost: ['"PERDU. Rose. Très poli."', '"On ne devait pas s\'attacher. On lui a donné le nom du jour où on devait le manger, et puis on ne l\'a pas mangé, et les semaines ont passé. Il aime qu\'on le remercie."'],
    meet: ['Un cochon rose dort dans un champ. Le champ est plus petit que lui.', 'Autour, les blés sont couchés en rond. Il a fait attention à ne pas écraser les coquelicots.'],
    ways: ['Sortir un couteau et du pain', 'Lui dire merci', 'Lui chatouiller le ventre'], right: 1, yes: 'Il rougit, ce qui se voit peu. Il s\'excuse de ce qui va suivre, à sa manière, avec le groin.',
    calm: ['Il se roule dans le blé, trois tours. Au premier il était une colline, au troisième il est un cochon.', 'Il porte au cou un ruban de fête. Dimanche. Il a attendu le bon, et c\'est aujourd\'hui.'],
    home: ['Dimanche est couché devant le four de Clémence. Il dit bonjour à chaque pain.', '"C\'est sept fois par semaine dimanche, depuis", dit Clémence. "Je n\'arrive plus à me fâcher."'] }],
  ['dernier', 'bone.wild', [103, 97], 42, ['bone.town', 1], 'Petit-Dernier', 'Le dragon trop jeune', { model: 'dragon', tint: '#8ab098', glow: '#ffa050' }, ['attack', 'venom', 'gather', 'crush'], { attack: 0.05, magic: 0.03 }, {
    lost: ['"PERDU. À moins que ce soit nous."', '"Je veille ces os toutes les nuits. Quelqu\'un veillait avec moi. Il avait peur du noir, je crois. Je laissais la lampe."'],
    meet: ['Il a les ailes de travers et la queue trop longue. C\'est un dragon. Il en reste un, et c\'est un enfant.', 'Il est couché dans les côtes de sa mère. Il est devenu grand tout seul, d\'un coup, pour faire comme elle.'],
    ways: ['Lui dire que les dragons n\'existent plus', 'Rugir', 'Monter la flamme de votre lanterne'], right: 2, yes: 'Il regarde la lumière. Il en oublie d\'être grand pendant une bonne minute.',
    calm: ['Il crache un peu de fumée, s\'étouffe, et vous regarde pour voir si vous avez vu.', 'Il rapetisse jusqu\'à la taille de son âge. Au bout de la fratrie, il y avait lui : Petit-Dernier.'],
    home: ['Petit-Dernier dort sous la lampe d\'Odile. La lampe est éteinte : c\'est lui qui éclaire.', '"Il ronfle des étincelles", dit Odile. "Je n\'ai plus peur du noir, moi non plus. Je ne l\'avais dit à personne."'] }],
  ['express', 'spore.wild', [55, 105], 45, ['spore.town', 1], 'Express', 'L\'escargot de la descente', { body: 'snail', tint: '#7ab0a8', glow: '#90ffe8' }, ['gather', 'attack', 'mend', 'crush'], { regen: 0.008 }, {
    lost: ['"PERDU. Escargot de la poste. En tournée."', '"Il avait encore une lettre à livrer. Il ne s\'arrête pour personne, sauf si on lui dit qu\'il est en avance."'],
    meet: ['Une coquille haute comme un beffroi glisse entre les champignons. Il y a une fente dedans, et "LETTRES" au-dessus.', 'Il ne vous voit pas. Il est en retard. Il est en retard depuis trois rois.'],
    ways: ['Lui dire qu\'il est en avance', 'Lui demander l\'heure', 'Le prendre de vitesse'], right: 0, yes: 'Il s\'arrête. Vous ne le voyez pas tout de suite. Ses cornes montent : personne ne lui avait jamais dit cela.',
    calm: ['Il ouvre sa coquille et vous tend la lettre. Elle dit : "Rentre quand tu veux. On t\'attend."', 'Elle est adressée à : Express, facteur. Il la relit. Quand il a fini, il est tout petit, et il n\'est plus en retard.'],
    home: ['Express a rendu sa sacoche. Anicet l\'a accrochée au mur, bien en vue.', '"Il a mis onze jours à traverser la place", dit Anicet, très fier. "Il se relâche."'] }],
  ['feuille', 'rust.wild', [84, 106], 48, ['rust.town', 1], 'Feuille', 'La biche rousse', { body: 'stag', tint: '#c86a34', glow: '#ffd070' }, ['attack', 'heavy', 'drain', 'attack'], { after: 0.08 }, {
    lost: ['"PERDUE. Rousse, sauf l\'hiver."', '"Elle venait manger les pommes tombées, jamais les autres. Il ne faut pas lui en cueillir. Il faut avoir l\'air de les avoir laissées tomber."'],
    meet: ['Un arbre tourne la tête vers vous. Ce n\'est pas un arbre. Elle a des feuilles plein les bois.', 'Elle attend que quelque chose tombe. Ici, rien ne tombe plus : l\'automne s\'est arrêté juste avant.'],
    ways: ['Lui cueillir une pomme', 'Laisser tomber quelque chose, comme par mégarde', 'Secouer un pommier'], right: 1, yes: 'Elle regarde la pomme. Elle vous regarde. Vous regardez le ciel. C\'est très bien joué de votre part.',
    calm: ['Une feuille se détache de ses bois. Puis toutes. Elle s\'ébroue dans le bruit que cela fait.', 'Dessous, il y a une bête fine et tremblante, de la taille d\'une chaise. La dernière feuille ne tombe pas. C\'est son nom.'],
    home: ['Feuille dort sous la table à confitures. Les pommes roulent toutes seules du bon côté.', '"Je suis d\'une maladresse", dit Ursule, et elle en laisse tomber une autre.'] }],
  ['bulle', 'reef.wild', [90, 14], 51, ['reef.town', 0], 'Bulle', 'La carpe sans eau', { body: 'fish', tint: '#d87848', glow: '#a0f0ff', hover: 0.35 }, ['attack', 'drain', 'attack', 'erase'], { magic: 0.05 }, {
    lost: ['"PERDUE. Dorée. Je l\'avais relâchée."', '"Trois fois je l\'ai pêchée, trois fois je l\'ai remise. À la fin on se faisait juste un signe. La mer est partie. Elle, je ne sais pas."'],
    meet: ['Une carpe nage dans l\'air, au-dessus du quai. Personne ne lui a dit, pour la mer.', 'Elle ouvre la bouche, la ferme. Elle est devenue énorme, à force d\'attendre la marée.'],
    ways: ['Lui annoncer la nouvelle', 'Lancer une ligne', 'Lui faire un petit signe de la main'], right: 2, yes: 'Elle remue une nageoire. C\'est un signe. Elle le fait comme on sort un vieux mot d\'un tiroir.',
    calm: ['Elle fait une bulle. La bulle monte, et il y a toute la mer dedans, avec un bateau.', 'Quand elle éclate, la carpe est de la taille d\'une carpe. Bulle. Elle nage autour de votre tête. Il va falloir s\'y faire.'],
    home: ['Bulle tourne autour d\'Yvon. Yvon pêche, sans hameçon, à la ligne d\'horizon.', '"Je lui ai expliqué, pour la mer", dit-il. "Elle a dit : bon. On attend à deux, c\'est plus court."'] }],
  ['minute', 'hour.wild', [115, 91], 54, ['hour.town', 1], 'Minute', 'La souris des rouages', { body: 'mouse', tint: '#b89058', glow: '#ffd070' }, ['attack', 'attack', 'bind', 'heavy'], { thrift: 0.15 }, {
    lost: ['"PERDUE. En laiton. Se remonte."', '"Il y a une clé pendue à mon cou, et rien à remonter avec. Trois tours, je crois. Pas quatre. Il s\'est passé quelque chose, avec quatre."'],
    meet: ['Une souris de laiton, grande comme un kiosque, court en rond dans la rue figée. Son ressort est à fond.', 'Quelqu\'un a tourné la clé quatre fois. Elle ne peut plus s\'arrêter.'],
    ways: ['Tourner la clé encore une fois', 'Détendre le ressort d\'un cran', 'Lui barrer la route'], right: 1, yes: 'Clac. Elle ralentit. Elle vous regarde en trottinant sur place, avec une reconnaissance très régulière.',
    calm: ['Le ressort chante en se vidant. Elle rapetisse d\'un cran à chaque tour, jusqu\'à tenir dans une poche de gilet.', 'Sur le ventre, on lit : "Minute. Ne pas égarer." On l\'avait égarée.'],
    home: ['Minute précède Lucette de réverbère en réverbère. Elle arrive toujours soixante secondes avant.', '"Trois tours", dit Lucette. "J\'ai jeté le quatrième."'] }],
  ['bobine', 'quilt.wild', [83, 29], 58, ['quilt.town', 1], 'Bobine', 'Le chat de laine', { body: 'cat', tint: '#c06a80', glow: '#fff0b0' }, ['bind', 'attack', 'bind', 'heavy'], { hp: 0.05 }, {
    lost: ['"PERDU. Tricoté main. Point mousse, sauf l\'oreille."', '"Un bout de laine dépasse. Il ne faut JAMAIS tirer dessus. On le lui rentre, tout doucement, et il est content."'],
    meet: ['Un chat de laine rose, gros comme une grange, joue avec une pelote. La pelote, c\'est lui.', 'Il s\'est accroché quelque part, il s\'est défait, il s\'est retricoté tout seul. Il a mis trop de mailles.'],
    ways: ['Tirer sur le fil qui dépasse', 'Lui lancer une autre pelote', 'Rentrer le bout de laine qui dépasse'], right: 2, yes: 'Il ronronne. On dirait une machine à coudre dans la pièce d\'à côté. Il se laisse faire, une maille.',
    calm: ['Vous défaites un rang, il en défait deux. À la fin il y a un chat, et assez de laine pour tout le village.', 'Sur l\'étiquette, à l\'envers, au point de croix : Bobine.'],
    home: ['Bobine dort sur la planche de Colombe. Elle repasse autour.', '"Il est tiède, il est plat, je le garde", dit-elle. "Vous voulez une écharpe ? J\'en ai quatre-vingts."'] }],
  ['doudou', 'quilt.wild', [146, 46], 60, ['quilt.hamlet', 2], 'Doudou', 'L\'ours recousu', { body: 'bear', tint: '#a8824e', glow: '#ffd0a0' }, ['attack', 'gather', 'crush', 'mend'], { brace: 0.2, calm: 0.08 }, {
    lost: ['"PERDU. Pas à moi. À une amie qui a dix ans et demi. Donc pas à moi."', '"Il a un œil neuf. Il ne sert à rien. On le serre et c\'est tout. Si on lui parle il répond pas, c\'est pour ça qu\'on lui parle."'],
    meet: ['Un ours en peluche haut de deux étages est assis au bord de l\'ourlet. Il regarde le chemin.', 'Il a grandi pour qu\'on le voie de loin. Personne n\'est venu. Il a grandi encore.'],
    ways: ['Lui dire un secret', 'Le recoudre', 'Lui expliquer qu\'on finit par grandir'], right: 0, yes: 'Il ne répond pas. Vous vous sentez mieux. C\'est donc à cela qu\'il sert.',
    calm: ['Vous le serrez. Il n\'y a rien d\'autre à faire. Il perd un étage, puis l\'autre, dans vos bras.', 'Une étiquette dit "laver à froid". Dessous, au crayon de couleur : Doudou. Évidemment.'],
    home: ['Doudou est assis à côté d\'Apolline, qui ne le regarde pas du tout.', '"C\'est pour mon amie", dit-elle. Elle a un bras autour de lui, de l\'autre côté, là où ça ne se voit pas.'] }],
  ['chiffon', 'quilt.wild', [212, 70], 62, ['quilt.hamlet', 1], 'Chiffon', 'Le lapin à l\'envers', { body: 'rabbit', tint: '#8a94c0', glow: '#ffb0c8' }, ['attack', 'attack', 'sunder', 'bind'], { finish: 0.15 }, {
    lost: ['"PERDU. Lapin réversible. Bleu dehors, à fleurs dedans."', '"Le jour où il a eu peur, il s\'est retourné. Il est resté du mauvais côté. Je retourne les vestes, pas les peurs. Il faudrait avoir l\'air plus effrayé que lui."'],
    meet: ['Un lapin immense tremble dans les ourlets, coutures dehors. Chaque tremblement fait tomber des boutons.', 'Il a peur de vous. Il a peur du vent. Il est devenu grand pour qu\'on ait peur aussi.'],
    ways: ['Le rassurer d\'une voix ferme', 'Vous cacher derrière lui', 'Taper dans vos mains'], right: 1, yes: 'Il se retourne, étonné. C\'est la première fois qu\'on se cache derrière lui. Il bombe un peu la doublure.',
    calm: ['Vous attrapez une oreille, il attrape l\'autre, et hop : le voilà à l\'endroit.', 'Il est bleu. Il a la taille d\'un lapin et un regard de lapin qui a vu des choses. Chiffon. À fleurs, dedans, pour ceux qui savent.'],
    home: ['Chiffon dort dans une manche, chez Lazare. On ne sait pas laquelle.', '"Il se retourne encore la nuit", dit Lazare. "Mais du bon côté."'] }],
  ['pate', 'ink.wild', [146, 204], 65, ['ink.town', 1], 'Pâté', 'La grande tache', { body: 'blot', tint: '#2c2a58', glow: '#a8c0ff' }, ['erase', 'attack', 'drain', 'heavy'], { dry: 1 }, {
    lost: ['"PERDU. Tache. De compagnie."', '"Elle est tombée de mon encrier sur une lettre très triste, juste sur le mot triste. Je l\'ai gardée. Surtout, pas de buvard. Elle aime qu\'on lui trouve une forme."'],
    meet: ['Une mare d\'encre se lève et vous regarde. Elle n\'a pas encore décidé de quoi elle a la forme.', 'Elle essaie la montagne, l\'éléphant, la fin du monde. Elle grandit pour qu\'on devine.'],
    ways: ['Sortir un buvard', 'Attendre qu\'elle sèche', 'Dire : "Un canard ?"'], right: 2, yes: 'La tache frémit de bonheur. Un canard ! Elle ajoute un bec. Elle ne savait pas qu\'elle pouvait être un canard.',
    calm: ['Elle devient un nuage, un chapeau, une grand-mère de profil. Puis elle se calme, et devient une tache.', 'Petite, ronde, heureuse. Un pâté, dirait un maître d\'école. Pâté, dit-elle, en une seule bulle.'],
    home: ['Pâté est posé sur la balance d\'Eusébie, entre deux virgules.', '"Aujourd\'hui, il fait un point d\'exclamation", dit Eusébie. "Hier il a fait mon fils. C\'était très ressemblant."'] }],
  ['parenthese', 'ink.wild', [10, 140], 67, ['ink.town', 0], 'Parenthèse', 'Le livre qui aboie', { body: 'book', tint: '#5a7a4a', glow: '#ffe0a0' }, ['attack', 'sunder', 'erase', 'heavy'], { attack: 0.03, magic: 0.03 }, {
    lost: ['"PERDU. Livre de garde. Relié chien, ou l\'inverse."', '"Il m\'accompagnait dans ma tournée. Il mordait les adresses fausses. Pour qu\'il s\'assoie, il faut l\'ouvrir au milieu et lire la suite."'],
    meet: ['Un livre plus grand qu\'une porte cochère claque des pages en vous voyant. Il montre la tranche.', 'Quelqu\'un l\'a fermé au milieu d\'une phrase. Il y pense depuis.'],
    ways: ['Lire la suite à voix haute', 'Le ranger par ordre alphabétique', 'Lui corner une page'], right: 0, yes: '"... et il rentra chez lui (par le chemin le plus long)." Il remue le signet.',
    calm: ['Vous lisez jusqu\'au point. Au point, il se couche à vos pieds. Il fait la taille d\'un livre de poche.', 'Il s\'appelle Parenthèse (on le savait un peu).'],
    home: ['Parenthèse suit Fulgence de porte en porte. Il ne mord plus que les factures.', '"Il retrouve les adresses", dit Fulgence. "Il les lit sur les gens."'] }],
  ['asterisque', 'ink.wild', [117, 75], 69, ['ink.hamlet', 2], 'Astérisque', 'Le ver des bibliothèques', { body: 'worm', tint: '#c8a878', glow: '#ff9ac0' }, ['drain', 'attack', 'mend', 'gather', 'crush'], { bleed: 0.25 }, {
    lost: ['"PERDU", dit l\'affiche en parlant d\'elle-même. "Un ver, qui avait mangé tous les livres sauf un."', '"Hector le lui racontait, ce livre, pour qu\'il n\'ait pas à le manger. Il s\'arrêtait toujours au même endroit : juste avant la fin."'],
    meet: ['Un ver colossal lève la tête d\'une pile de romans. Il a de l\'encre au menton.', 'Il cherche une histoire qu\'il ne connaît pas. Il a tout mangé, et il a encore faim, mais pas de papier.'],
    ways: ['Lui offrir un dictionnaire', 'Commencer une histoire, et s\'arrêter avant la fin', 'Lui dire que lire abîme les yeux'], right: 1, yes: 'Il attend. Vous n\'ajoutez rien. Il se rapproche. On ne mord pas quelqu\'un qui connaît la fin.',
    calm: ['"Et après ?" demande-t-il. C\'est son premier mot depuis longtemps, et il lui en coûte trois mètres.', 'Vous lui racontez la fin tout bas. Il n\'est pas plus long qu\'un signet. Une petite étoile renvoie en bas de page : Astérisque.'],
    home: ['Astérisque est enroulé sur l\'épaule d\'Hector, et lui souffle ses phrases.', '"\'Hector n\'était plus seul\'", dit Hector. "C\'est lui qui l\'a trouvée, celle-là."'] }],
  ['brioche', 'feast.wild', [175, 17], 74, ['feast.town', 0], 'Brioche', 'Le chien doré', { model: 'wolf', tint: '#e8a850', glow: '#fff0a0' }, ['attack', 'attack', 'gather', 'crush'], { flask: 0.12 }, {
    lost: ['"PERDU. Doré, moelleux, monte la garde."', '"On guettait la cuillère ensemble, lui en bas, moi en haut. Il lève quand il a chaud. On ne le presse pas. Il faut attendre, au chaud, sans ouvrir la porte."'],
    meet: ['Un chien doré, gonflé comme une voile, ronfle au soleil. Il lève encore. Il sent le beurre.', 'On l\'a oublié près d\'un four. Il n\'a pas arrêté depuis.'],
    ways: ['Appuyer dessus', 'Attendre à côté de lui, sans un geste', 'Le tremper dans quelque chose'], right: 1, yes: 'Il retombe un peu, de lui-même, avec un soupir qui sent la vanille.',
    calm: ['Il se secoue. Il neige du sucre. Quand le sucre est retombé, c\'est un chien.', 'Il a encore l\'empreinte d\'un moule dans le dos, avec un nom dedans : Brioche.'],
    home: ['Brioche monte la garde au pied de la tour de Melchior. Il monte bien.', '"Personne ne vient plus voler la cuillère", dit Melchior. "Ils viennent sentir le chien."'] }],
  ['truffe', 'feast.wild', [68, 18], 77, ['feast.hamlet', 1], 'Truffe', 'La truie du surtout', { body: 'pig', tint: '#5a4650', glow: '#d8b0ff' }, ['attack', 'sunder', 'mend', 'heavy'], { gather: 1, gold: 0.08 }, {
    lost: ['"PERDUE. Noire. Le meilleur nez de la table."', '"Nous goûtions la rosée ensemble. Elle avait raison une fois sur une. Il ne faut pas lui donner à manger. Il faut lui demander son avis."'],
    meet: ['Une truie noire retourne la nappe comme un champ. Elle cherche quelque chose qui n\'a pas d\'odeur.', 'C\'est elle-même. Elle s\'est perdue de nez.'],
    ways: ['Lui donner à manger', 'Lui cacher quelque chose', 'Lui tendre votre gourde et demander : "Alors ?"'], right: 2, yes: 'Elle hume. Elle réfléchit. Fond de cuir, un peu de pluie, beaucoup de route. Elle vous regarde avec intérêt.',
    calm: ['Elle éternue, et l\'éternuement emporte tout ce qu\'elle avait en trop.', 'Elle est petite, noire et sans prix. Truffe. Elle vient de se retrouver, au pied d\'un chêne de sucre, où elle était depuis le début.'],
    home: ['Truffe hume la rosée que Césaire lui présente sur une soucoupe.', '"Elle dit : mardi, côté nord", traduit-il. Il pleure un peu. "Elle a raison."'] }],
  ['meringue', 'feast.wild', [40, 134], 78, ['feast.hamlet', 2], 'Meringue', 'La poule montée en neige', { body: 'hen', tint: '#fff0e4', glow: '#ff90a8' }, ['attack', 'mend', 'attack', 'heavy'], { hp: 0.04, regen: 0.005 }, {
    lost: ['"PERDUE. Elle est blanche et elle est à Pom."', '"Si on crie elle retombe. Alors faut CHUCHOTER. J\'ai écrit chuchoter en gros mais faut le lire petit."'],
    meet: ['Une poule blanche, haute comme un gâteau de noces, vous tourne le dos. Elle est en neige. Elle tremble au moindre bruit.', 'Quelqu\'un a crié, un jour, et elle s\'est enfuie. Elle monte, depuis. Elle n\'ose plus redescendre.'],
    ways: ['Chuchoter', 'Applaudir', 'Crier "À table !"'], right: 0, yes: 'Elle tend le cou pour entendre. Vous chuchotez n\'importe quoi. Elle est d\'accord avec tout.',
    calm: ['Elle redescend tout doucement, blanc par blanc, sans retomber.', 'Il reste une petite poule croquante dehors et tendre dedans. Meringue, chuchotez-vous. Elle chuchote : cot.'],
    home: ['Meringue est dans les bras de Pom, qui ne crie plus jamais. Il chuchote très fort.', '"ELLE M\'A RECONNU", chuchote Pom. Les vitres tremblent.'] }],
];

const spare = level => Math.max(1, Math.round(tierAt(level)));
export const STRAYS = LIST.map(([key, area, at, level, [town, owner], name, before, look, pattern, trait, words]) => ({ key, id: 'bete.' + key, area, at, level, town, owner, name, before, look, pattern, trait, ...words, xp: Math.round(xpToNext(level) * 0.22) }));
export const STRAY_OF = Object.fromEntries(STRAYS.map(one => [one.id, one]));
export const SHY = 0.25; // Share of its strength it forgets when it is met the way it likes.
export const newStrays = () => ({ home: [], friend: null });
export const isStray = id => Object.hasOwn(STRAY_OF, id);
export const friendOf = game => STRAY_OF[game.strays?.friend] || null;
export const strayTraits = game => (friendOf(game) ? [friendOf(game).trait] : []);
// The beast in the wild and its notice stay until it is calmed; then it is at home, or on the road.
export function strayPresent(e, game) {
  const back = !!game.strays?.home.includes(e.stray);
  return e.type === 'straypet' ? back && game.strays.friend !== e.stray : !back;
}

export function strayEnemies() {
  return Object.fromEntries(STRAYS.map(one => { const tier = spare(one.level); return [one.id, {
    name: one.before, page: 'bete', ...sizeFoe(one.level, tier, one.level < 10 ? 7 : 15, one.level < 10 ? 0.13 : 0.15, tier), armor: tier, ward: tier, xp: one.xp, gold: 0, art: 'wolf', label: 'V', pattern: one.pattern }]; }));
}

// Puts each beast in its country, and its notice and its basket beside whoever kept it.
export function looseStrays(world) {
  const solid = (area, x, y) => area.blocked[y]?.[x] !== false;
  const everyone = area => [...area.entities, ...(area.doors || []), ...(area.folk || []), ...(area.crew || [])];
  for (const one of STRAYS) {
    const fail = why => { throw new Error(`Bête ${one.name} : ${why}`); }, wild = world[one.area], town = world[one.town], [x, y] = one.at;
    if ([-1, 0, 1].some(j => [-1, 0, 1].some(i => solid(wild, x + i, y + j))) || everyone(wild).some(e => Math.hypot(e.x - x, e.y - y) < 4)) fail('la place n\'est pas libre.');
    (wild.crew ??= []).push({ id: one.id, x, y, type: 'stray', stray: one.id, glyph: 'V', name: one.before });
    const owner = (town.folk || [])[one.owner]; if (!owner) fail('personne ne l\'attend.');
    const beside = (from, low, high) => {
      const spots = [];
      for (let j = -3; j <= 3; j++) for (let i = -high; i <= high; i++) {
        const [px, py] = [from.x + i, from.y + j], d = Math.hypot(i, j);
        if (d < low || d > high || [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => solid(town, px + a, py + b)) || everyone(town).some(e => Math.hypot(e.x - px, e.y - py) < 2)) continue;
        spots.push([px, py, d + Math.abs(j) * 0.4 - (j > 0 ? 0.3 : 0)]);
      }
      return spots.sort((a, b) => a[2] - b[2])[0] || fail('pas de place près de ' + owner.name + '.');
    };
    const [px, py] = beside(owner, 2, 6); (town.crew ??= []).push({ id: 'panier.' + one.key, x: px, y: py, type: 'straypet', stray: one.id, glyph: 'v', name: one.name });
    const [nx, ny] = beside(owner, 2, 7); town.crew.push({ id: 'avis.' + one.key, x: nx, y: ny, type: 'straynotice', stray: one.id, glyph: '|', name: 'Avis de recherche', last: wild.partAt?.(x, y)?.name || wild.name });
  }
}

export function validateStrays(raw = newStrays(), requireValue) {
  requireValue(raw && Array.isArray(raw.home) && new Set(raw.home).size === raw.home.length && raw.home.every(isStray) && (raw.friend === null || raw.home.includes(raw.friend)), 'Bêtes perdues invalides.');
  return { home: [...raw.home], friend: raw.friend };
}
