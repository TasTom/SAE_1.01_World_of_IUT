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
  ['bonsoir', 'mimic.wild', [150, 208], 80, ['mimic.town', 0], 'Bonsoir', 'La chouette de jour', { body: 'owl', tint: '#f0b8a0', glow: '#fff4c8' }, ['attack', 'copy', 'attack', 'heavy'], { kindle: 0.02 }, {
    lost: ['"PERDUE. Une chouette. Elle a les yeux devant, c\'est une réussite."', '"La terre me l\'a faite pour que quelqu\'un reste, le soir. Elle a oublié de lui dire comment elle s\'appelle. Alors elle est partie demander. Il ne faut pas lui dire au revoir en premier."'],
    meet: ['Une chouette rose, haute comme un pigeonnier, est perchée sur une seule patte. L\'arbre est perché sur l\'autre.', 'Elle tourne la tête. Elle la tourne encore. On dirait qu\'elle attend qu\'on la salue.'],
    ways: ['Lui dire au revoir', 'Lui souhaiter le bonsoir', 'Hululer'], right: 1, yes: 'Elle cligne des deux yeux, l\'un après l\'autre. On ne lui avait jamais dit ce mot-là. Elle le garde.',
    calm: ['Elle répète le mot tout bas, pour voir. À chaque fois, elle perd un étage.', 'À la fin elle tient dans une main, et elle a un nom. C\'est le mot. Bonsoir.'],
    home: ['Bonsoir est posée sur la tête d\'Aurevoir. L\'une dit bonsoir, l\'autre dit au revoir. Les gens ne savent plus s\'ils arrivent.', '"Elle reste", dit Aurevoir. Elle le dit à tout le monde. "Elle reste, celle-là."'] }],
  ['copeau', 'mimic.wild', [170, 130], 82, ['mimic.town', 1], 'Copeau', 'L\'âne en bois', { body: 'donkey', tint: '#d0986c', glow: '#ffe0a0' }, ['attack', 'gather', 'crush', 'attack'], { armor: 0.05, hp: 0.03 }, {
    lost: ['"PERDU. Un âne, monté par moi, au rabot. Le quatrième sabot est un pied de chaise."', '"Je l\'avais fait pour la petite. Il a traversé la mer dans ma caisse à outils, plié. Ici, la terre l\'a vu, et il s\'est mis à marcher. Il a peur du marteau. Il aime qu\'on lui gratte le nœud, derrière l\'oreille."'],
    meet: ['Un âne de bois, grand comme une grange, broute une palissade. Ses joints grincent. Il a poussé des branches.', 'Il lève la tête. Il y a encore l\'étiquette de la planche, sur son flanc.'],
    ways: ['Sortir un marteau', 'Lui parler de meubles', 'Lui gratter le nœud, derrière l\'oreille'], right: 2, yes: 'Il ferme les yeux. Une patte se met à taper toute seule. C\'est le pied de chaise.',
    calm: ['Vous grattez. Il tombe de la sciure, puis des branches, puis le reste.', 'Il reste un âne à la taille d\'une enfant de sept ans. Sous le ventre, au crayon : Copeau.'],
    home: ['Copeau est attaché devant l\'atelier, avec une ficelle. Il pourrait partir. Il a déjà mangé la ficelle.', '"Il n\'a pas grandi", dit Maurin. Il lui tourne le dos un moment. "C\'est bien", dit-il. "C\'est bien aussi."'] }],
  ['pareil', 'mimic.wild', [148, 96], 85, ['mimic.hamlet', 1], 'Pareil', 'Le chat très réussi', { body: 'cat', tint: '#8ab8a0', glow: '#ffb0d0' }, ['attack', 'copy', 'sunder', 'copy'], { attack: 0.04, opener: 0.08 }, {
    lost: ['"PERDU. Un chat. On ne voit pas ce qui ne va pas."', '"C\'est le seul que la terre ait réussi du premier coup. Elle en a été si contente qu\'elle l\'a laissé sortir. Depuis, il cherche ce qu\'il a de raté. Il ne faut pas l\'admirer, cela l\'inquiète. Il faut faire comme lui."'],
    meet: ['Un chat vert pâle, long comme une barque, se regarde dans la mare. Il lève une patte. Le reflet aussi. Il est déçu.', 'Il se tourne vers vous. Il lève une patte. Il attend.'],
    ways: ['Lever une patte, vous aussi', 'Lui dire qu\'il est parfait', 'Lui chercher un défaut'], right: 0, yes: 'Vous levez la main. Il lève l\'autre patte. Vous levez l\'autre main. Il a trouvé quelqu\'un de moins réussi que lui, et cela le rassure énormément.',
    calm: ['Il se couche. Vous vous couchez. Il bâille. Vous bâillez. À chaque bâillement, il est plus petit.', 'Quand vous rouvrez les yeux, un chat ordinaire dort contre votre coude. Pareil. Il ronfle. C\'était donc cela.'],
    home: ['Pareil est assis à côté de Monsieur Untel. Ils portent tous les deux un chapeau.', '"On nous demande qui est la copie de l\'autre", dit Monsieur Untel. Il gratte le chat. "On ne répond pas."'] }],
  ['croissant', 'lune.wild', [59, 59], 88, ['lune.hamlet', 2], 'Croissant', 'Le lapin de la lune', { body: 'rabbit', tint: '#e8ecff', glow: '#ffe890' }, ['attack', 'hang', 'attack', 'heavy'], { regen: 0.012 }, {
    lost: ['"PERDU. Le lapin de la lune. Tout le monde l\'a déjà vu, mais de loin."', '"Il habitait dessus. Quand le monsieur l\'a dévissée, il était en train de manger. Il saute très haut, tous les soirs, pour rentrer. C\'est ma faute, un peu. S\'il vous plaît, ne le dites pas à mon frère."'],
    meet: ['Un lapin blanc, haut comme un clocher, prend son élan. Il saute. Il reste en l\'air un long moment. Il retombe, et tout le pré tremble.', 'Il se retourne vers vous. Il a l\'air de demander si, cette fois, c\'était plus près.'],
    ways: ['Lui dire que la lune est par terre', 'Lui tendre une échelle', 'Sauter avec lui'], right: 2, yes: 'Vous sautez. Vous montez de deux pieds. Il regarde vos chaussures avec un immense respect.',
    calm: ['Vous sautez encore. Lui, à chaque fois, monte un peu moins, pour vous attendre.', 'À la fin, vous sautez pareil. Il a la taille d\'un lapin, et la forme de ce qu\'on mange le matin. Croissant.'],
    home: ['Croissant dort dans le tablier de Noémie. De temps en temps, ses pattes sautent.', '"Il a fait un vœu aussi", dit Noémie. "Je ne lui ai pas demandé lequel. Ça ne se fait pas."'] }],
  ['gris', 'lune.wild', [124, 121], 91, ['lune.town', 1], 'Gris', 'Le chat de toutes les nuits', { body: 'cat', tint: '#ff9a50', glow: '#ffe07a' }, ['hang', 'attack', 'sunder', 'attack'], { luck: 0.03 }, {
    lost: ['"PERDU. Un chat gris."', '"La nuit, tous les chats sont gris. C\'est la règle. Seulement, ici, la lumière vient d\'en bas, et on s\'est aperçu qu\'il était orange. Il l\'a appris devant tout le monde. Il est parti. Rappelez-lui que je l\'ai connu gris."'],
    meet: ['Un chat de la taille d\'une diligence essaie d\'éteindre une étoile, avec la patte. Il est orange. Il est extrêmement orange.', 'Il vous voit. Il se met derrière un arbre. L\'arbre lui cache le nez.'],
    ways: ['Souffler votre lanterne', 'Lui dire que l\'orange lui va bien', 'Lui dire qu\'on ne voit rien'], right: 0, yes: 'Vous soufflez. Dans le noir, il y a un soupir, long comme une barque.',
    calm: ['Dans le noir, il est gris. Vous aussi. Cela lui fait beaucoup de bien que vous aussi.', 'Quand vous rallumez, il est petit, orange, et cela lui est à peu près égal. Gris, dites-vous. Il vient.'],
    home: ['Gris dort dans l\'étui de l\'accordéon. Il laisse des poils orange dedans. Personne ne fait de remarque.', '"Je l\'ai connu gris", dit Romain. "Je le connais orange. C\'est le même qui ronfle."'] }],
  ['gruyere', 'lune.wild', [169, 167], 94, ['lune.hamlet', 0], 'Gruyère', 'La souris qui a goûté la lune', { body: 'mouse', tint: '#c8b8e0', glow: '#fff0a0' }, ['attack', 'drain', 'hang', 'attack', 'crush'], { magic: 0.04, luck: 0.02 }, {
    lost: ['"PERDUE. La souris du bord. Elle a une dent cassée, et une grande déception."', '"On lui avait dit que c\'était du fromage. C\'est nous. Pour rire. Elle y a cru dix ans, et puis la lune est tombée à côté du bateau. Elle a mordu dedans. Elle ne nous parle plus. On avait dit cela pour rire."'],
    meet: ['Une souris haute comme une grange est assise devant un bout de lune. Il y a une marque de dents dedans. Il n\'y en a qu\'une.', 'Elle vous regarde venir. Elle a l\'air de quelqu\'un à qui on a déjà raconté beaucoup de choses.'],
    ways: ['Lui jurer que l\'autre moitié en est', 'Lui tendre votre fromage, sans rien dire', 'Rire'], right: 1, yes: 'Elle le renifle. Elle vous regarde. Elle le renifle encore. C\'est du fromage. C\'est vraiment du fromage.',
    calm: ['Elle mange en vous tournant le dos, pour qu\'on ne voie pas son menton.', 'Il ne reste ni fromage, ni grande souris. Il reste une petite, avec une dent cassée. Gruyère, dites-vous. Elle vérifie que vous ne riez pas.'],
    home: ['Gruyère est dans la poche de Clotilde. Tout l\'équipage lui a présenté des excuses, un par un, en casquette.', '"Elle a demandé si l\'horizon aussi, c\'était pour rire", dit Clotilde. Elle ne rit pas. "Je n\'ai pas su répondre."'] }],
  ['motus', 'cache.wild', [30, 60], 96, ['cache.town', 1], 'Motus', 'La souris des placards', { body: 'mouse', tint: '#d8c0a0', glow: '#ffe2a0' }, ['hide', 'attack', 'attack', 'heavy'], { mana: 0.05 }, {
    lost: ['"PERDUE. Une souris. Elle habite dans ma poche, et je n\'ai pas peur d\'elle."', '"C\'est elle qui entre la première, dans les placards. Elle ressort, et elle fait signe que c\'est bon. Personne ne le sait. Je vous serais reconnaissant de ne pas le dire à l\'auberge."'],
    meet: ['Une souris grande comme un chariot est cachée derrière un brin d\'herbe. Elle y croit beaucoup.', 'Elle met une patte devant sa bouche. C\'est à vous qu\'elle dit cela.'],
    ways: ['Crier : "Trouvée !"', 'Mettre une patte devant votre bouche', 'Faire semblant de chercher ailleurs'], right: 2, yes: 'Vous soulevez un caillou. Vous dites : "Tiens, non." Elle tremble de joie, des moustaches à la queue.',
    calm: ['Vous cherchez longtemps, très mal. Elle rit sans bruit, si fort qu\'elle en perd la taille.', 'Quand vous vous retournez, elle est assise sur votre botte. Elle a gagné. Motus, dites-vous. C\'est son nom.'],
    home: ['Motus est dans la poche de poitrine de Gustave. On voit deux oreilles, et parfois un pouce.', '"On a fait la cave de l\'auberge, hier", dit Gustave. "Tous les deux. Enfin, elle."'] }],
  ['trouve', 'cache.wild', [59, 149], 99, ['cache.hamlet', 1], 'Trouvé', 'Le chien de la battue', { body: 'dog', tint: '#b8703c', glow: '#ffd890' }, ['attack', 'hide', 'sunder', 'attack', 'heavy'], { opener: 0.12 }, {
    lost: ['"PERDU. Un chien de recherche. Il ne trouvait rien."', '"Le premier soir, il s\'est assis devant une armoire, et il n\'a plus voulu bouger. On lui a dit : cherche. Il nous a regardés. On a tiré sur la laisse. Cela fait trente-quatre ans que je pense à cette armoire. Je l\'écris, parce que je n\'ose pas le dire."'],
    meet: ['Un chien haut comme une meule de foin est assis, très droit. Il regarde un point. Il ne regarde que ce point.', 'Vous regardez aussi. Il n\'y a qu\'une haie. Il soupire, comme quelqu\'un qui a l\'habitude.'],
    ways: ['Lui lancer un bâton', 'Vous asseoir, et regarder avec lui', 'Lui dire : cherche'], right: 1, yes: 'Il se pousse un peu, pour vous faire de la place. Vous regardez la haie, tous les deux. La haie glousse.',
    calm: ['"Je te crois", dites-vous. Ses oreilles tombent, ses épaules aussi, et une bonne moitié du chien avec.', 'Il reste un vieux chien roux, avec un foulard trop grand. Sur la médaille : Trouvé. C\'était son nom. On avait cru que c\'était un compliment.'],
    home: ['Trouvé est couché sur les pieds de Célestin. Au bout de la corde, il y a de nouveau quelqu\'un.', '"Il avait raison", dit Célestin. "Je le lui répète tous les matins. Il fait celui qui n\'entend pas, pour que je recommence."'] }],
  ['cabane', 'cache.wild', [145, 125], 102, ['cache.hamlet', 2], 'Cabane', 'L\'escargot complet', { body: 'snail', tint: '#c8b088', glow: '#ffd070' }, ['hide', 'crush', 'attack', 'mend', 'attack'], { wall: 1 }, {
    lost: ['"PERDU. Un escargot. C\'est chez moi."', '"On avait fait une maison dessus, avec un torchon. Il y avait de la place pour une personne et demie. Il est parti avec. J\'avais laissé mon goûter dedans."'],
    meet: ['Un escargot haut comme une grange avance dans l\'herbe rousse. Sur sa coquille, il y a une pancarte : "Complet".', 'Ses cornes se tournent vers vous. Il rentre, et il emporte la moitié de la pancarte.'],
    ways: ['Frapper avant d\'entrer', 'Soulever le torchon', 'Demander le prix'], right: 0, yes: 'Toc, toc. À l\'intérieur, on range quelque chose en vitesse. Puis la pancarte se retourne : "Entrez."',
    calm: ['Il y a un tapis, une demi-tartine et une très jolie vue. Il est si content d\'avoir quelqu\'un qu\'il en oublie d\'être grand.', 'Vous ressortez de justesse. Il tient dans la main, un torchon sur le dos. Cabane, dites-vous.'],
    home: ['Cabane fait le tour du coffre à linge. Cela lui prend la journée. Simone l\'attend à l\'arrivée.', '"Lui, au moins, il me trouve toujours", dit-elle. "Il met le temps."'] }],
  ['babiole', 'quai.wild', [57, 38], 104, ['quai.town', 0], 'Babiole', 'La pie du signal', { body: 'magpie', tint: '#2c3448', glow: '#ffe2a0' }, ['attack', 'load', 'attack', 'heavy'], { luck: 0.02, gold: 0.1 }, {
    lost: ['"PERDUE. Une pie. Elle nichait sur le signal de la plaine. On se saluait."', '"Elle m\'a pris la bille de mon sifflet, il y a onze ans. Je l\'ai très bien vue faire. Je ne lui ai pas couru après. Je le mets ici parce que je suis assermenté."'],
    meet: ['Une pie haute comme une guérite est perchée sur rien, au-dessus de l\'herbe. Sous elle, il y a des boutons, des clés, une montre et la moitié d\'une trompette.', 'Elle vous regarde. Elle regarde surtout votre ceinture.'],
    ways: ['Lui offrir un bouton', 'Compter ce qui manque', 'Siffler, pour voir'], right: 0, yes: 'Elle prend le bouton. Elle le pose parmi les autres, elle recule, elle le déplace un peu. C\'est très réussi.',
    calm: ['Elle cherche au fond du tas, longtemps, et vous rend une petite bille de liège. Puis elle est petite, elle aussi.', 'Elle a une plume blanche en trop et un grand sens de la décoration. Babiole, dites-vous.'],
    home: ['Babiole est sur la casquette d\'Edmond, côté galon. Elle le polit.', '"Elle m\'a rendu la bille", dit Edmond. Il la fait rouler dans sa paume. "Elle a dû se dire que c\'était le moment. Elle a toujours vu plus loin que moi."'] }],
  ['marguerite', 'quai.wild', [142, 62], 107, ['quai.hamlet', 2], 'Marguerite', 'Celle qui regarde passer les trains', { body: 'cow', tint: '#f4ece0', glow: '#ffd890' }, ['attack', 'mend', 'attack', 'crush'], { hp: 0.05 }, {
    lost: ['"PERDUE. Une vache. Elle est de quand j\'avais trois ans jusqu\'à quand j\'en ai eu neuf."', '"Elle était à ma fenêtre tous les matins, un peu plus à gauche. Et puis, un jour, je n\'ai plus réussi à la voir, même en me penchant. C\'est la seule personne que j\'ai quittée."'],
    meet: ['Une vache haute comme une église est couchée dans le blé. Elle regarde passer le train. Elle a commencé il y a longtemps.', 'Elle mâche. Vous avez l\'impression d\'être devant, et que cela ne la gêne pas encore.'],
    ways: ['Agiter un mouchoir', 'La pousser un peu', 'Regarder passer le train, à côté d\'elle'], right: 2, yes: 'Vous vous asseyez. Le train passe. Enfin, il est en train. C\'est très beau. Elle vous fait une place contre son flanc.',
    calm: ['Au bout d\'un moment, vous dites : "Il y a une petite, voiture six." Elle arrête de mâcher.', 'Elle se lève, et cela lui prend toute sa taille. Il reste une vache ordinaire, avec une marguerite au coin de la bouche. Voilà.'],
    home: ['Marguerite marche dans le couloir du train, à côté de Zoé. Elle bouche tout. Personne n\'a rien dit.', '"Elle voulait savoir ce que l\'on voit de l\'autre côté", dit Zoé. "On voit une vache, d\'habitude. Elle est un peu déçue."'] }],
  ['omnibus', 'quai.wild', [184, 134], 110, ['quai.hamlet', 1], 'Omnibus', 'La tortue qui double les trains', { body: 'turtle', tint: '#8aa05c', glow: '#ffb060' }, ['load', 'attack', 'sunder', 'gather', 'crush'], { brisk: 1 }, {
    lost: ['"PERDUE. Une tortue. Vitesse : supérieure à la mienne."', '"Elle est partie en même temps que nous, le même matin, du même quai. Elle nous a doublés à neuf heures. Je ne lui en veux pas. Mais elle s\'est retournée."'],
    meet: ['Une tortue large comme une remise descend la voie. Elle a des lunettes de course, et de l\'élan.', 'Elle est très en avance. Elle ne sait plus sur quoi.'],
    ways: ['Lui barrer la route', 'Agiter un drapeau à damier', 'Faire la course'], right: 1, yes: 'Vous agitez votre foulard, faute de mieux. Elle passe la ligne. Elle regarde derrière elle. Elle a gagné !',
    calm: ['Elle ralentit. Cela ne se voit pas tout de suite. À mesure, elle est moins large, moins haute, et beaucoup plus contente.', 'Elle rentre la tête, essoufflée, dans la paume de votre main. Omnibus, dites-vous : elle s\'est arrêtée à toutes les gares.'],
    home: ['Omnibus est sur le tableau de bord, face à la voie. Armand lui a fait un siège.', '"Elle me donne le rythme", dit Armand. "Quand elle ferme les yeux, c\'est que je vais trop vite."'] }],
  ['radar', 'murmure.wild', [186, 122], 113, ['murmure.town', 1], 'Radar', 'La chauve-souris qui se cogne', { body: 'bat', tint: '#6a5a78', glow: '#ffd070' }, ['attack', 'lull', 'venom', 'heavy'], { luck: 0.03 }, {
    lost: ['"PERDUE. Une chauve-souris. Elle habitait sous Bertrande, côté est."', '"Elle voyait avec les oreilles. Quand on a tout éteint, elle s\'est cognée à l\'église, à la mairie, puis à moi. J\'ai essayé de siffler. On m\'a regardé. J\'ai arrêté. C\'est ma faute."'],
    meet: ['Une chauve-souris large comme un drap fonce dans un arbre. Elle s\'excuse. Elle fonce dans le suivant.', 'Elle crie, très haut, et elle écoute. Rien ne revient. Elle a l\'air de quelqu\'un qui parle dans une pièce vide.'],
    ways: ['Agiter une lanterne', 'Claquer des doigts, une fois', 'Lui mettre des lunettes'], right: 1, yes: 'Tac. Elle s\'arrête net, en l\'air. Elle tourne la tête vers votre main. Vous recommencez. Tac. Elle contourne l\'arbre.',
    calm: ['Vous claquez des doigts, de plus en plus doucement, et elle se rapproche. Elle finit par tenir dans le bruit.', 'Elle s\'accroche à votre manche, la tête en bas. Radar, dites-vous. Le nom rebondit. Elle est ravie.'],
    home: ['Radar est pendue à la corde de Télesphore, là où il n\'y a rien. Ils ont l\'air de bien s\'entendre.', '"Je tape du pied, tout doucement, quand elle sort", dit Télesphore. "C\'est interdit. Je le fais en rythme."'] }],
  ['quatrevingt', 'murmure.wild', [100, 74], 116, ['murmure.hamlet', 1], 'Quatre-Vingt', 'Le mouton qui a quitté le compte', { body: 'sheep', tint: '#f8f0e2', glow: '#a8d0ff' }, ['lull', 'attack', 'mend', 'crush'], { hp: 0.05 }, {
    lost: ['"PERDU. Un mouton. Numéro 80. Il sert aux insomnies légères."', '"Je les prescrivais par cent. Depuis qu\'il est parti, mes patients s\'arrêtent à soixante-dix-neuf, ils s\'inquiètent, et ils ne dorment plus. Moi non plus. Je me demande où il est."'],
    meet: ['Un mouton haut comme une grange broute, tout seul, dos tourné à une barrière.', 'Il vous regarde venir. "Si c\'est pour sauter, c\'est non", dit sa figure.'],
    ways: ['Lui montrer la barrière', 'Compter jusqu\'à cent', 'Lui demander son nom'], right: 2, yes: 'On ne le lui avait jamais demandé. Il réfléchit. On l\'a toujours appelé par son rang. Il s\'assied, tout remué.',
    calm: ['Il dit que Quatre-Vingt lui va très bien. Mais comme un prénom. Il tient à la majuscule.', 'Il redevient un mouton de la taille d\'un mouton. Il saute la barrière en repartant. Pour lui.'],
    home: ['Quatre-Vingt est couché aux pieds d\'Alphonse. Il ne saute plus. Il écoute les patients.', '"C\'est beaucoup plus efficace", dit Alphonse. "Ils lui racontent leur journée. Aucun n\'est encore arrivé jusqu\'au soir."'] }],
  ['insomnie', 'murmure.wild', [176, 76], 118, ['murmure.hamlet', 0], 'Insomnie', 'Le loir qui n\'a pas sommeil', { body: 'mouse', tint: '#c89a68', glow: '#ffe8a0' }, ['attack', 'lull', 'attack', 'gather', 'crush'], { regen: 0.006 }, {
    lost: ['"PERDU. Un loir. Il ne dort pas non plus."', '"Il venait s\'asseoir sur le dossier de ma chaise, la nuit. On ne se disait rien. On était deux à écouter. Et puis un soir, je me suis retournée. Je ne sais pas depuis quand il était parti."'],
    meet: ['Un loir gros comme un four est assis, très droit, les yeux grands ouverts. Autour de lui, tout dort, même les pierres.', 'Il a des cernes. Il tapote l\'herbe du bout des doigts.'],
    ways: ['S\'asseoir, et ne pas dormir non plus', 'Lui chanter quelque chose', 'Le secouer'], right: 0, yes: 'Vous vous asseyez. Il ne se passe rien. Vous ne le remplissez pas. Au bout d\'un moment, il soupire, et il s\'appuie sur vous.',
    calm: ['Il rapetisse à mesure qu\'il s\'appuie. Il finit dans votre poche, un œil ouvert, puis la moitié d\'un œil.', 'Insomnie, dites-vous, tout bas. Il répond d\'une oreille. Il ne dort pas : il se repose les yeux.'],
    home: ['Insomnie est sur le dossier de la chaise. Il monte la garde.', 'Il a les deux yeux fermés. Il ronfle. Solange aussi. C\'est exactement le même ronflement.'] }],
  ['mollet', 'rebours.wild', [186, 66], 121, ['rebours.town', 1], 'Mollet', 'Le chien à qui on rend tout', { body: 'dog', tint: '#d8a868', glow: '#ffd070' }, ['attack', 'rewind', 'venom', 'attack', 'heavy'], { after: 0.08 }, {
    lost: ['"PERDU. Un chien. Il mordait la factrice. La factrice, c\'est moi."', '"Depuis qu\'on reprend tout, il me rend ma jambe toutes les nuits. Neuf ans qu\'il n\'a pas une morsure à lui. Il est parti en chercher une qui reste. Je ne savais pas que ça me manquerait."'],
    meet: ['Un chien grand comme une grange attend au milieu du chemin, la gueule ouverte. Il a l\'air d\'avoir oublié quoi faire avec.', 'Il vous regarde les mollets. Puis il soupire. À quoi bon : on les lui reprend.'],
    ways: ['Lui jeter un bâton', 'Lui tendre votre manche, exprès', 'Lui dire "au pied"'], right: 1, yes: 'Il hésite. C\'est la première fois qu\'on le lui propose. Il la prend très doucement entre les dents, et il ne serre pas. Il a peur qu\'on la reprenne.',
    calm: ['Vous le laissez tenir. Longtemps. Rien ne vient la reprendre : le tissu garde la marque.', 'Il rapetisse, la manche toujours dans la gueule. Mollet, dites-vous. Il remue l\'arrière-train : il a une morsure à lui.'],
    home: ['Mollet dort sur le sac de courrier d\'Yvette. La sacoche a des trous en forme de dents.', '"Il mord une lettre sur trois", dit Yvette. "Les destinataires sont ravis. Ils savent que ça, ça leur reste."'] }],
  ['redite', 'rebours.wild', [96, 60], 123, ['rebours.hamlet', 1], 'Redite', 'La poule qui ne pondait qu\'une fois', { body: 'hen', tint: '#d8784c', glow: '#ffe8a0' }, ['attack', 'rewind', 'attack', 'mend', 'heavy'], { gold: 0.1 }, {
    lost: ['"PERDUE. Une poule rousse. Elle reprenait ses oeufs."', '"Elle a pondu le même pendant neuf ans. Tous les soirs, il rentrait, et elle faisait la tête. Un matin, elle est partie pondre ailleurs. Là où ça compte, a-t-elle caqueté."'],
    meet: ['Une poule haute comme un fournil couve quelque chose d\'énorme et de rond. C\'est un seul oeuf. Elle y a mis tout ce qu\'on lui a repris.', 'Elle le regarde, elle vous regarde, elle se rassied.'],
    ways: ['Prendre l\'oeuf', 'Lui demander de le faire cuire', 'Rester, sans toucher à rien'], right: 2, yes: 'Vous vous asseyez à côté. Vous ne touchez pas à son oeuf, vous ne lui en promettez pas un autre. Le soir tombe. L\'oeuf reste. Elle le tâte du bec, trois fois.',
    calm: ['Elle se lève, très lentement, et vérifie qu\'il est toujours là. Il est là. Elle redevient une poule, avec un oeuf de la taille d\'un oeuf.', 'Redite, dites-vous. Elle glousse deux fois, ce qui est sa façon de vous approuver.'],
    home: ['Redite couve un dé à coudre sur le rebord de la fenêtre. Personne ne lui a rien repris.', '"Elle pond le dimanche", dit Marthe. "On le mange à la coque, tout de suite. Elle regarde, très fière. On s\'applique."'] }],
  ['enavant', 'rebours.wild', [172, 140], 126, ['rebours.hamlet', 0], 'En-Avant', 'L\'âne qui ne savait que reculer', { body: 'donkey', tint: '#9a8c96', glow: '#a8d0ff' }, ['heavy', 'rewind', 'attack', 'gather', 'crush'], { armor: 0.04 }, {
    lost: ['"PERDU. Un âne. Il a toujours reculé."', '"Avant, c\'était de l\'entêtement. Maintenant que tout va à reculons, c\'est le seul âne du pays qui avance. Il est parti très loin, très vite, et je crois qu\'il en a le vertige. Je n\'arrive pas à le suivre."'],
    meet: ['Un âne haut comme une maison avance. Il avance sans arrêt, et il n\'a pas l\'air de savoir comment on s\'arrête.', 'Il vous dépasse, revient, vous dépasse. Il n\'a jamais eu à freiner.'],
    ways: ['Lui tirer la queue', 'Marcher à côté de lui, à reculons', 'Lui tendre une carotte'], right: 1, yes: 'Vous vous mettez à sa hauteur, le dos à la route. Il vous regarde faire. Il comprend qu\'on peut aller dans les deux sens, et choisir. Ses sabots ralentissent.',
    calm: ['Il s\'arrête. Il n\'y croit pas lui-même. Il s\'assied sur le chemin et regarde ses pieds, longuement, comme s\'il les rencontrait.', 'Il redevient un âne ordinaire. En-Avant, dites-vous. Il fait un pas vers vous, exprès.'],
    home: ['En-Avant marche à côté de Louis. Ils partent vers la maison, tous les deux.', '"Il me porte la fin du chemin", dit Louis. "Quand il recule, il avance. Je n\'y comprends rien, et j\'y arrive."'] }],
  ['ourlet', 'housse.wild', [60, 132], 129, ['housse.town', 0], 'Ourlet', 'Le chat qui ne se posait nulle part', { body: 'cat', tint: '#d8a080', glow: '#ffd890' }, ['attack', 'drape', 'venom', 'attack', 'heavy'], { brace: 0.08 }, {
    lost: ['"PERDU. Un chat. Il dormait sur les housses, dessus. C\'est interdit."', '"Je l\'ai grondé sept ans de suite. Un matin, il est allé dormir ailleurs, sur quelque chose qui sert. Il me manque beaucoup, ce poil partout."'],
    meet: ['Un chat grand comme un buffet dort au milieu du pré, sur un drap qu\'il a tiré lui-même.', 'Il ouvre un oeil. Il plante ses griffes dans le tissu, exprès, et attend la réaction.'],
    ways: ['Le gronder', 'Lui lisser son drap', 'S\'asseoir à côté, sur le drap, souliers aux pieds'], right: 2, yes: 'Vous vous asseyez en plein sur le drap propre. Il vous regarde longuement : quelqu\'un d\'autre qui abîme des choses. Il vient se coller contre vous.',
    calm: ['Il pétrit le tissu, longtemps, et finit en boule, de la taille d\'un chat.', 'Ourlet, dites-vous. Il bâille et laisse un poil sur votre manche. C\'est un cadeau.'],
    home: ['Ourlet dort sur la robe jaune. Victorine l\'a vu. Elle n\'a rien dit. Elle a pleuré un peu, puis elle a ri.', '"Il y a du poil dessus", dit-elle. "La voilà portée."'] }],
  ['cirage', 'housse.wild', [150, 59], 131, ['housse.hamlet', 0], 'Cirage', 'Le chien qui rayait les souliers', { body: 'dog', tint: '#6a4a56', glow: '#ffd8a0' }, ['attack', 'heavy', 'drape', 'attack', 'sunder'], { finish: 0.06 }, {
    lost: ['"PERDU. Un chien. Il a mâché le soulier gauche. Il a eu le pied droit."', '"Je l\'ai grondé très fort. Depuis, il n\'a plus rien voulu mâcher, et il est parti. Une paire à une chaussure, ça ne sert à rien. Un chien non plus, sans rien à mâcher."'],
    meet: ['Un chien haut comme le toit d\'une grange se tient au bout du chemin, un soulier dans la gueule, qu\'il n\'ose pas mâcher.', 'Il vous regarde, regarde le soulier, vous regarde. Il bave, très doucement.'],
    ways: ['Lui reprendre le soulier', 'Lui dire qu\'il peut', 'Lui cirer les pattes'], right: 1, yes: '"Vas-y", dites-vous. Il attend. "Vraiment." Il referme les mâchoires avec un bruit de cuir heureux.',
    calm: ['Il mâche. Le soulier gémit de joie. A chaque coup de dent il rapetisse, et à la fin il tient dans vos bras.', 'Cirage, dites-vous. Il vous lèche la main avec un goût de graisse.'],
    home: ['Cirage dort dans le panier à souliers. Il en a choisi un. Antonin en a sorti un autre, et il le cire.', '"On en abîmera un par saison", dit Antonin. "Il y en a sept cents : on a le temps."'] }],
  ['demain', 'housse.wild', [196, 120], 133, ['housse.hamlet', 1], 'Demain', 'La tortue qui partait demain', { body: 'turtle', tint: '#8ab46a', glow: '#ffe8b0' }, ['heavy', 'drape', 'attack', 'gather', 'crush'], { patience: 0.08 }, {
    lost: ['"PERDUE. Une tortue. Elle disait qu\'elle partirait demain."', '"Elle le disait tous les soirs. Un matin, elle a dit aujourd\'hui, et depuis on ne la trouve plus. Elle doit avoir très peur."'],
    meet: ['Une tortue large comme une cour est arrêtée en travers du sentier. Elle a tout prévu : sa maison est sous une housse, sur son dos.', 'Elle lève la tête et commence à dire "demain". Puis elle s\'arrête. Elle a oublié ce qui venait après.'],
    ways: ['La pousser', 'Soulever le coin de sa housse', 'Lui demander ce qu\'elle fait aujourd\'hui'], right: 2, yes: 'Elle réfléchit longtemps. "Rien", dit-elle. Puis : "Avec vous." C\'est la première fois qu\'elle dit une chose au présent.',
    calm: ['Elle fait un pas, puis un autre, sans en annoncer aucun. A chaque pas, elle rapetisse.', 'Demain, dites-vous. Elle proteste : "Aujourd\'hui." Vous n\'insistez pas.'],
    home: ['Elle s\'appelle Aujourd\'hui, maintenant, dit Lucie. Elle dort sur le seuil, sans housse.', '"Elle est allée ce matin jusqu\'au puits", dit Lucie. "Un très long voyage. Elle est rentrée tout émue."'] }],
  ['virgule', 'savoir.wild', [60, 44], 137, ['savoir.town', 0], 'Virgule', 'Le chat qui ne finissait rien', { body: 'cat', tint: '#e8a860', glow: '#ffe890' }, ['attack', 'guess', 'venom', 'attack', 'heavy'], { brace: 0.08 }, {
    lost: ['"PERDU. Un chat. Il commence tout et ne finit rien : sa pâtée, sa sieste, ses miaulements."', '"Je lui disais toujours la fin des choses, puisque je la connais. Il m\'a regardé, il a laissé son miaulement en plan, et il est parti. Je suppose qu\'il ne l\'a pas terminé."'],
    meet: ['Un chat grand comme une charrette est au milieu du pré, une patte en l\'air. Il a commencé à se lécher. Il en est là depuis un moment.', 'Il vous voit. Il commence à se hérisser, et s\'arrête à mi-chemin.'],
    ways: ['Lui dire comment cela va finir', 'Commencer une phrase et la laisser en l\'air', 'Finir sa toilette à sa place'], right: 1, yes: 'Vous dites : "Tu sais, l\'autre jour, j\'ai vu..." et vous vous taisez. Il attend. Il n\'a jamais entendu une phrase s\'arrêter chez quelqu\'un d\'autre. Il vient tout contre vous pour savoir.',
    calm: ['Il rapetisse en attendant la suite, et s\'arrête en route, puis reprend.', 'Virgule, dites-vous. Il commence à ronronner. Le reste viendra.'],
    home: ['Virgule est chez Gervais. Il a mangé la moitié de sa pâtée.', '"Il prendra le reste ce soir", dit Gervais. "Je n\'en suis pas sûr. C\'est merveilleux, de ne pas être sûr."'] }],
  ['gribouille', 'savoir.wild', [150, 117], 139, ['savoir.hamlet', 0], 'Gribouille', 'Le chien qui mangeait les étiquettes', { body: 'dog', tint: '#b88858', glow: '#ffe0a0' }, ['attack', 'heavy', 'guess', 'attack', 'sunder'], { finish: 0.08 }, {
    lost: ['"PERDU. Un chien. Il mange les étiquettes. Toutes. Celles des bocaux aussi, avec la colle."', '"Depuis qu\'il est parti, je sais de nouveau ce qu\'il y a dans mes placards. Je n\'aime pas ça du tout."'],
    meet: ['Un chien haut comme une porte mâche quelque chose au pied d\'un poteau. Autour de lui, plus rien n\'a de nom.', 'Il avale, vous regarde, et cherche où est votre étiquette.'],
    ways: ['Lui en coller une sur le museau', 'Lui offrir une étiquette blanche', 'Lui crier son nom très fort'], right: 1, yes: 'Il renifle l\'étiquette blanche. Elle n\'a aucun goût : personne n\'a rien écrit dessus. Il la garde dans sa gueule, sans la mâcher, et vous suit pour savoir ce qu\'elle veut dire.',
    calm: ['Il se couche sur le dos, l\'étiquette sur le ventre, et rapetisse à vue d\'oeil.', 'Gribouille. Il remue la queue avant que vous ayez fini : il a deviné, ou il s\'en moque.'],
    home: ['Gribouille dort devant le placard d\'Ernestine. Les bocaux sont redevenus des surprises.', '"Ce midi, j\'ai cru ouvrir la confiture", dit Ernestine, très fort. "C\'étaient les cornichons. J\'en ai ri une heure."'] }],
  ['peutetre', 'savoir.wild', [196, 56], 141, ['savoir.hamlet', 1], 'Peut-Être', 'La tortue qui ne disait ni oui ni non', { body: 'turtle', tint: '#7aa878', glow: '#e8f0b0' }, ['heavy', 'guess', 'attack', 'gather', 'crush'], { patience: 0.08 }, {
    lost: ['"PERDU. Une tortue. Elle ne répond jamais oui, ni jamais non."', '"Je voulais qu\'elle me dise si elle m\'aimait bien. J\'ai insisté toute une soirée. Le matin, il restait un creux dans la salade. Je ne sais pas si c\'est une réponse."'],
    meet: ['Une tortue large comme une cour hésite au bord de la mare, une patte dans l\'eau, une patte dehors.', 'Elle tourne la tête vers vous. Elle commence un oui, le change en route, et le rentre dans sa carapace.'],
    ways: ['Exiger qu\'elle se décide', 'Frapper trois coups sur sa carapace', 'Lui dire qu\'elle n\'est pas obligée de répondre'], right: 2, yes: 'Elle reste un long moment sans rien dire. Personne ne la presse. Puis elle sort la tête tout entière, ce qui ne s\'était pas vu depuis des mois.',
    calm: ['Elle se pose à côté de vous, de la taille d\'une soupière, puis d\'un bol.', 'Peut-Être, dites-vous. Elle cligne des yeux. Cela veut dire ce que vous voudrez.'],
    home: ['Peut-Être vit dans le jardin de Margot. Margot ne lui demande plus rien.', '"Hier elle est venue sur mes genoux", dit Margot. "D\'elle-même. Je n\'avais rien demandé. Je crois que c\'était ça, la réponse, mais je ne demande pas."'] }],
  ['lanterne', 'bravo.wild', [61, 122], 145, ['bravo.town', 0], 'Lanterne', 'Le chien qui arrivait après tout le monde', { body: 'dog', tint: '#d8a060', glow: '#ffe8a0' }, ['attack', 'concede', 'attack', 'heavy', 'sunder'], { patience: 0.08 }, {
    lost: ['"PERDU. Un chien. Il arrive toujours le dernier, à la soupe, à la porte, partout."', '"Ici, on lui a donné une médaille de premier arrivé. Il est resté devant sans la comprendre, et le soir il n\'était plus là."'],
    meet: ['Un chien grand comme une grange porte à son cou une médaille minuscule. Il marche à reculons pour qu\'on le dépasse.', 'Il vous voit et s\'écarte du chemin, pour vous laisser passer devant.'],
    ways: ['Le féliciter d\'être arrivé premier', 'Partir devant, sans l\'attendre trop', 'Lui retirer sa médaille de force'], right: 1, yes: 'Vous partez devant. Vous ne courez pas. Au bout d\'un moment, derrière vous, un pas, puis un autre, qui ne cherchent pas à vous rattraper. Il est heureux.',
    calm: ['Il rapetisse en trottant, et reste juste derrière votre talon.', 'Lanterne, dites-vous. La dernière de la file. Il remue la queue, un peu après.'],
    home: ['Lanterne est chez Arsène. Il arrive à table quand tout le monde a fini.', '"Je lui garde sa soupe au chaud", dit Arsène. "Ça fait quelqu\'un à attendre."'] }],
  ['tricheuse', 'bravo.wild', [130, 152], 147, ['bravo.hamlet', 0], 'Tricheuse', 'La chèvre qui déplaçait les pions', { body: 'goat', tint: '#c8c0b0', glow: '#ffd890' }, ['attack', 'attack', 'concede', 'heavy', 'venom'], { opener: 0.08 }, {
    lost: ['"PERDU. Une chèvre. Elle déplaçait les pions avec le museau, quand on ne regardait pas."', '"Depuis que tout le monde gagne, elle n\'a plus rien à tricher. Elle s\'ennuyait tant qu\'elle a mangé le plateau et qu\'elle est partie."'],
    meet: ['Une chèvre haute comme un clocher mâche un morceau de plateau, un pion entre les dents. Elle vous regarde par-dessus.', 'Elle avance son propre sabot d\'une case, l\'air de rien.'],
    ways: ['La laisser gagner', 'La surveiller du coin de l\'oeil, ostensiblement', 'Lui reprendre le pion'], right: 1, yes: 'Vous faites semblant de regarder ailleurs, puis pas du tout. Elle se fait prendre. Elle en bêle de bonheur : enfin quelqu\'un à qui on ne la fait pas.',
    calm: ['Elle rétrécit d\'un air innocent, le pion toujours dans la joue.', 'Tricheuse, dites-vous. Elle ne proteste pas. Elle vous rend le pion, moins la peinture.'],
    home: ['Tricheuse vit près de Marcellin. Ils jouent tous les soirs.', '"Elle triche", dit Marcellin, ravi. "Je perds. Je râle. Elle bêle. Je n\'avais pas si bien dormi depuis six ans."'] }],
  ['dodue', 'bravo.wild', [206, 118], 149, ['bravo.hamlet', 1], 'Dodue', 'La poule qui ne pondait que des oeufs ordinaires', { body: 'hen', tint: '#f0e0c0', glow: '#fff0b0' }, ['heavy', 'concede', 'attack', 'gather', 'crush'], { brace: 0.08 }, {
    lost: ['"PERDU. Une poule. Elle pond des oeufs tout à fait ordinaires."', '"Les autres pondent de l\'or, depuis quelque temps. On s\'est un peu moqué de la coquille grise. Gentiment. Elle a compris quand même."'],
    meet: ['Une poule large comme une maison couve quelque chose au pied d\'un piquet. Elle cache son oeuf sous l\'aile.', 'Elle se soulève à peine : dessous, un oeuf gris, ordinaire, énorme.'],
    ways: ['Lui promettre qu\'elle pondra de l\'or', 'Lui demander si on peut avoir cet oeuf-là pour le manger', 'Peindre son oeuf en doré'], right: 1, yes: 'Un oeuf qu\'on mange. Elle n\'y avait plus pensé : ceux d\'or cassent les dents. Elle se lève toute fière, et le pousse vers vous du bout du bec.',
    calm: ['Elle reprend la taille d\'une poule, avec l\'importance d\'une cuisinière.', 'Dodue, dites-vous. Elle glousse, et vérifie que vous avez bien pris l\'oeuf.'],
    home: ['Dodue est chez Fanny. Le matin, un oeuf gris attend dans la paille.', '"Je l\'ai raté, en omelette", dit Fanny. "Complètement raté." Elle en a mangé jusqu\'au bout, en riant.'] }],
  ['rouspete', 'accord.wild', [44, 108], 151, ['accord.town', 0], 'Rouspète', 'L\'oie qui ne trouvait plus à râler', { body: 'goose', tint: '#e8e0d0', glow: '#ffc890' }, ['attack', 'agree', 'attack', 'heavy', 'sunder'], { insist: 0.06 }, {
    lost: ['"PERDU. Une oie. Elle sifflait contre tout : le facteur, la pluie, la soupe."', '"Depuis que tout le monde lui donne raison, elle siffle tout bas, puis plus du tout. Elle est partie chercher quelque chose qui lui résiste."'],
    meet: ['Une oie haute comme un grenier se tient au milieu d\'un pré, le bec ouvert, sans rien dire.', 'Elle siffle à votre vue, par habitude, et s\'arrête, inquiète que vous soyez d\'accord.'],
    ways: ['Siffler avec elle', 'Lui barrer poliment la route', 'Lui dire qu\'elle a tout à fait raison'], right: 1, yes: 'Vous vous plantez devant elle et vous ne bougez pas. Elle vous insulte. Longtemps. Elle n\'a jamais été aussi heureuse, et vous non plus, curieusement.',
    calm: ['Elle rétrécit en rouspétant sur votre façon de vous tenir.', 'Rouspète, dites-vous. Elle n\'aime pas son nom. Elle le garde quand même, pour pouvoir le redire.'],
    home: ['Rouspète vit chez Alphonsine. Elle siffle quand on met le couvert.', '"Elle trouve que je mets trop de sel", dit Alphonsine. "Elle a raison. Non. Elle a tort. Ah, que ça fait du bien."'] }],
  ['tetu', 'accord.wild', [90, 60], 153, ['accord.hamlet', 0], 'Pied-ferme', 'Le bouc qui attendait à la porte', { body: 'goat', tint: '#8a7060', glow: '#ffd090' }, ['gather', 'crush', 'attack', 'agree', 'attack'], { brace: 0.08 }, {
    lost: ['"PERDU. Un bouc. Il n\'entrait pas avant qu\'on le lui ait interdit."', '"Ici, on lui a dit qu\'il pouvait. Il est resté devant la porte jusqu\'au soir, puis il est parti."'],
    meet: ['Un bouc grand comme une meule est planté dans le carrefour, tête basse, devant une porte sans maison.', 'Il vous regarde, puis la porte, puis vous. Il attend visiblement quelque chose.'],
    ways: ['L\'inviter à entrer', 'Lui défendre absolument d\'entrer', 'Ouvrir la porte en grand'], right: 1, yes: 'Vous dites : "Ah non, pas question." Il baisse la tête, ravi, fonce, passe la porte, tourne autour et revient s\'asseoir de l\'autre côté, très satisfait de lui.',
    calm: ['Il rapetisse à mesure que vous lui interdisez des choses.', 'Pied-ferme, dites-vous. Il fait exprès de ne pas répondre.'],
    home: ['Pied-ferme dort devant le comptoir de Thibaut.', '"Je lui défends le tabouret", dit Thibaut. "Il y monte. Je râle. Nous avons de très belles soirées."'] }],
  ['bemol', 'accord.wild', [204, 100], 156, ['accord.hamlet', 1], 'Bémol', 'La chatte qui ne ronronnait pas sur commande', { body: 'cat', tint: '#d8a0a0', glow: '#fff0c0' }, ['attack', 'attack', 'agree', 'gather', 'crush'], { opener: 0.06 }, {
    lost: ['"PERDU. Une chatte. Elle venait quand elle voulait et pas quand on l\'appelait."', '"Depuis qu\'on lui dit que c\'est très bien, elle ne sait plus quoi ne pas faire. On l\'a vue partir vers le Bois."'],
    meet: ['Une chatte grande comme une charrette fait sa toilette au pied d\'un arbre, le dos tourné.', 'Vous l\'appelez. Elle lève une oreille, hésite, et ne vient pas. Cela lui coûte.'],
    ways: ['La caresser sans attendre', 'Faire semblant de ne pas la voir', 'L\'appeler plus fort'], right: 1, yes: 'Vous vous asseyez, le dos tourné. Au bout d\'un moment, quelque chose d\'énorme et de chaud s\'installe contre vous, parce que vous ne le demandiez pas.',
    calm: ['Elle rétrécit en se frottant à votre genou, l\'air de rien.', 'Bémol, dites-vous. Elle ne se retourne pas. Sa queue, si.'],
    home: ['Bémol dort sur le lit de Solenn, ou pas, selon l\'envie.', '"Elle est venue hier", dit Solenn. "Pas avant-hier. J\'ai attendu. C\'était très bien."'] }],
  ['coquillette', 'coque.wild', [46, 62], 159, ['coque.town', 0], 'Coquillette', 'La poule qui couvait un galet', { body: 'hen', tint: '#e8c890', glow: '#ffe8a0' }, ['attack', 'harden', 'attack', 'heavy', 'sunder'], { patience: 0.06 }, {
    lost: ['"PERDU. Une poule. Huit ans qu\'elle couve sans rien voir sortir."', '"Elle a fini par prendre un galet : au moins, lui ne la ferait pas attendre pour rien. Puis elle est partie avec."'],
    meet: ['Une poule haute comme une charrette est assise au milieu d\'un verger, très droite, sur quelque chose de gris et de rond.', 'Elle vous regarde sans bouger. Elle a l\'air d\'avoir chaud depuis longtemps.'],
    ways: ['Lui prendre le galet', 'Couver à côté d\'elle', 'Lui apporter un second galet'], right: 1, yes: 'Vous vous accroupissez près d\'elle et vous couvez aussi, rien, avec application. Au bout d\'une heure elle se lève, regarde le galet, vous regarde, et le pousse du bec vers vous.',
    calm: ['Elle rapetisse en secouant ses plumes, tout ankylosée.', 'Coquillette, dites-vous. Elle répond par un petit bruit de porte mal huilée.'],
    home: ['Coquillette dort dans le chapeau de Basile.', '"Elle y a pondu ce matin", dit Basile. "L\'œuf s\'est cassé. J\'ai pleuré dans mon chapeau. Ne le dites pas à Lucien."'] }],
  ['caboche', 'coque.wild', [64, 140], 162, ['coque.hamlet', 0], 'Caboche', 'La tortue à l\'étroit', { body: 'turtle', tint: '#9ab070', glow: '#fff0b0' }, ['gather', 'crush', 'attack', 'harden', 'attack'], { brace: 0.08 }, {
    lost: ['"PERDU. Une tortue. Elle grandit, mais sa maison ne cède plus nulle part."', '"D\'habitude ses écailles pèlent au printemps. Huit printemps sans rien. Elle est partie se frotter contre quelque chose."'],
    meet: ['Une tortue grande comme un four à pain se frotte contre un rocher, d\'un côté puis de l\'autre, avec une mine exaspérée.', 'Elle ne fait pas attention à vous. Elle a un problème d\'une tout autre urgence.'],
    ways: ['La gratter où elle montre', 'Taper sur la carapace', 'La retourner sur le dos'], right: 0, yes: 'Vous grattez là, non, plus à gauche, là. Elle allonge le cou, ferme les yeux, et quelque chose se détache : une petite écaille, la première en huit ans.',
    calm: ['Elle rapetisse d\'aise, une patte après l\'autre.', 'Caboche, dites-vous. Elle tourne la tête du côté qui la démange encore.'],
    home: ['Caboche habite sous l\'évier de Rosalie.', '"Elle a laissé une écaille dans la soupe", dit Rosalie. "Je l\'ai gardée. C\'est la plus belle chose cassée que j\'aie."'] }],
  ['bosse', 'coque.wild', [187, 71], 165, ['coque.hamlet', 1], 'Bosse', 'Le bélier qui n\'enfonçait plus rien', { body: 'sheep', tint: '#e8e0cc', glow: '#ffd090' }, ['attack', 'attack', 'harden', 'gather', 'crush'], { opener: 0.06 }, {
    lost: ['"PERDU. Un bélier. Son métier était de casser la glace de l\'abreuvoir, chaque matin d\'hiver."', '"Il y va encore. Il prend son élan, il cogne, il rebondit. Au bout de huit hivers il est parti avec une grosse bosse."'],
    meet: ['Un bélier grand comme une charrette à foin recule de vingt pas, charge un tronc matelassé, et rebondit jusqu\'à son point de départ.', 'Il recommence. Puis il vous aperçoit, et baisse la tête avec un reste d\'espoir.'],
    ways: ['Lui tendre une planche', 'Lui présenter un gros édredon', 'Lui gratter la bosse'], right: 1, yes: 'Il charge et s\'enfonce dans l\'édredon jusqu\'aux oreilles. Pour la première fois en huit ans, quelque chose cède devant lui. Il reste là, longtemps, sans bouger.',
    calm: ['Il rapetisse à chaque soupir d\'aise dans les plumes.', 'Bosse, dites-vous. Il a toujours la sienne, et il y tient.'],
    home: ['Bosse dort en travers de la porte de Lucien.', '"Il me pousse quand je sors", dit Lucien. "Fort. Je tombe. Mon père accourt, s\'arrête à la porte, et retourne à sa soupe. C\'est nouveau."'] }],
  ['chatiere', 'seuil.wild', [44, 62], 169, ['seuil.town', 0], 'Chatière', 'La chatte sans porte à gratter', { body: 'cat', tint: '#e8a858', glow: '#c8f0a0' }, ['attack', 'ajar', 'attack', 'heavy', 'sunder'], { patience: 0.06 }, {
    lost: ['"PERDU. Une chatte. Toute sa vie elle a miaulé pour qu\'on lui ouvre, et ressorti aussitôt."', '"Depuis que tout est ouvert, elle n\'a plus rien à demander à personne. Elle boude quelque part."'],
    meet: ['Une chatte rousse grande comme un grenier est assise devant une porte ouverte, et la regarde avec dégoût.', 'Elle tourne la tête vers vous et miaule, une seule fois, comme on pose une question.'],
    ways: ['Lui montrer la porte', 'Refermer la porte devant elle', 'La pousser de l\'autre côté'], right: 1, yes: 'Vous tirez le battant et vous le tenez fermé, de toutes vos forces, contre le vœu lui-même. Elle gratte. Elle miaule. Elle gratte encore, ravie. Vous lâchez, elle n\'entre pas.',
    calm: ['Elle rapetisse en ronronnant si fort que les volets tremblent.', 'Chatière, dites-vous. Elle passe entre vos jambes, dans un sens puis dans l\'autre.'],
    home: ['Chatière dort en travers du comptoir d\'Azélie.', '"Elle miaule devant le placard ouvert", dit Azélie. "Je fais semblant de l\'ouvrir. Elle fait semblant d\'être contente. On s\'entend."'] }],
  ['loquet', 'seuil.wild', [68, 140], 168, ['seuil.hamlet', 0], 'Loquet', 'Le chien qui ne gardait plus rien', { body: 'dog', tint: '#a8784c', glow: '#ffe0a0' }, ['gather', 'crush', 'attack', 'ajar', 'attack'], { brace: 0.08 }, {
    lost: ['"PERDU. Un chien. Son métier était la porte du fond. Il n\'y a plus de porte du fond."', '"Il a gardé le cadre vide six mois, sans dormir. Puis il est parti chercher quelque chose qui ferme."'],
    meet: ['Un chien grand comme une grange est couché en travers d\'un seuil, les yeux rouges de fatigue.', 'Il se lève en vous voyant, parce qu\'il le faut. Il n\'en a plus la force et il le fait quand même.'],
    ways: ['L\'attirer loin du seuil', 'Entrer en force', 'Vous asseoir à sa place'], right: 2, yes: 'Vous vous asseyez en travers du seuil et vous prenez la garde. Il vous regarde longtemps. Puis il pose la tête sur vos genoux, qui ne la contiennent pas, et s\'endort.',
    calm: ['Il rapetisse à chaque ronflement.', 'Loquet, dites-vous. Une oreille se lève, l\'autre continue de dormir.'],
    home: ['Loquet garde le sac de Josselin.', '"Il n\'y a pas de fermoir", dit Josselin. "Alors il pose une patte dessus. C\'est la première chose qui ferme, chez moi, depuis cinq ans."'] }],
  ['clenche', 'seuil.wild', [188, 124], 173, ['seuil.hamlet', 1], 'Clenche', 'La chèvre qui sonnait à l\'entrée', { body: 'goat', tint: '#e8e4d8', glow: '#ffd060' }, ['attack', 'attack', 'ajar', 'gather', 'crush'], { opener: 0.06 }, {
    lost: ['"PERDU. Une chèvre avec une clochette. Elle sonnait quand on poussait la barrière : elle mangeait la corde."', '"Plus personne ne pousse rien. Elle est partie sonner ailleurs."'],
    meet: ['Une chèvre haute comme un clocher secoue sa cloche à chaque porte qu\'elle trouve, et attend. Personne ne sort.', 'Elle recommence à la suivante. Puis elle vous voit, et la cloche hésite.'],
    ways: ['Lui confisquer la cloche', 'Répondre quand elle sonne', 'Sonner plus fort qu\'elle'], right: 1, yes: 'Elle sonne. "Oui ? Qui est là ?" criez-vous. Elle se fige. Elle sonne encore, plus doucement. "Entrez !" Alors elle s\'agenouille, ce qui fait trembler le sol.',
    calm: ['Elle rapetisse sans cesser de sonner, de plus en plus aigu.', 'Clenche, dites-vous. Ding, répond-elle.'],
    home: ['Clenche dort dans le lit de Mariette.', '"Elle sonne quand quelqu\'un approche de mon journal", dit Mariette. "C\'est mieux qu\'un cadenas. Elle mange seulement les pages du début."'] }],
  ['gommette', 'craie.wild', [185, 130], 177, ['craie.town', 0], 'Gommette', 'La chatte qui effaçait avec sa queue', { body: 'cat', tint: '#e8b8c8', glow: '#c8f0ff' }, ['attack', 'brood', 'attack', 'heavy', 'sunder'], { finish: 0.06 }, {
    lost: ['"PERDU. Une chatte rose. Son plaisir était de passer la queue sur les ardoises pour tout brouiller."', '"Plus rien ne se brouille. Elle a essayé trois jours, puis elle est partie vexée."'],
    meet: ['Une chatte rose haute comme une grange balaie de la queue un mur couvert d\'écritures. Rien ne bouge.', 'Elle recommence, plus fort, et se tourne vers vous comme si c\'était votre faute.'],
    ways: ['Effacer le mur avec elle', 'Faire semblant que c\'est effacé', 'Écrire autre chose à côté'], right: 1, yes: 'Vous regardez le mur et vous dites, très étonné : "Oh ! Tout est parti !" Elle vous regarde. Elle regarde le mur, couvert. Elle vous regarde encore, et elle décide de vous croire.',
    calm: ['Elle rapetisse en se léchant la queue, grise de craie.', 'Gommette, dites-vous. Elle passe la queue sur votre botte, qui reste sale, et en est très satisfaite.'],
    home: ['Gommette dort sur les ardoises de la maison de Colombe.', '"Elle passe la queue sur la troisième assiette", dit Colombe. "Comme si ça allait partir. Je crois que c\'est gentil."'] }],
  ['sepia', 'craie.wild', [73, 162], 180, ['craie.hamlet', 0], 'Sépia', 'Le chien qui rapportait toujours le même bâton', { body: 'dog', tint: '#8c6448', glow: '#ffe0b0' }, ['gather', 'crush', 'attack', 'brood', 'attack'], { brace: 0.08 }, {
    lost: ['"PERDU. Un chien brun. Je lance un bâton, il le rapporte. Je l\'ai lancé une fois, il y a quatre ans."', '"Il n\'arrête pas de le rapporter. Il n\'a plus entendu : c\'est bien, pose."'],
    meet: ['Un chien brun grand comme une grange dépose un tronc d\'arbre à vos pieds, et attend, la queue en l\'air.', 'Derrière lui, une allée de troncs rapportés, tous pareils.'],
    ways: ['Lancer le tronc très loin', 'Lui dire que c\'est bien, et qu\'il peut poser', 'Lui lancer autre chose'], right: 1, yes: '"C\'est bien", dites-vous. "C\'est très bien. Tu peux poser." Il reste un moment sans comprendre. Puis il s\'allonge de tout son long, et pousse un soupir qui couche les herbes.',
    calm: ['Il rapetisse en ronflant, le museau sur le tronc.', 'Sépia, dites-vous. Sa queue bat une fois contre le sol.'],
    home: ['Sépia garde le bouquet de Léonie, couché en travers du seuil.', '"Il lui rapporte des branches", dit Léonie. "Je les mets dans le vase. Celles-là fanent. Quel bonheur."'] }],
  ['virgulette', 'craie.wild', [161, 65], 178, ['craie.hamlet', 1], 'Virgulette', 'La chèvre qui mangeait les vieilles affiches', { body: 'goat', tint: '#d8d0b0', glow: '#ffc070' }, ['attack', 'attack', 'brood', 'gather', 'crush'], { opener: 0.06 }, {
    lost: ['"PERDU. Une chèvre. Elle mangeait les affiches périmées, c\'était son métier, pour la propreté de la commune."', '"Les affiches repoussent sous sa dent. Elle en a eu une indigestion de quatre ans."'],
    meet: ['Une chèvre haute comme un clocher mâche une affiche de bal qui repousse à mesure. Elle a les yeux tristes et le ventre énorme.', 'Elle vous voit, et pousse vers vous, du bout du museau, le reste du mur.'],
    ways: ['L\'aider à manger', 'Lui lire les affiches à haute voix', 'Lui retirer l\'affiche de la bouche'], right: 2, yes: 'Vous tirez doucement. Elle résiste, par métier. Puis elle lâche, et vous regarde avec une reconnaissance infinie : quelqu\'un vient de la mettre en congé.',
    calm: ['Elle rapetisse à chaque hoquet, et il en sort des confettis.', 'Virgulette, dites-vous. Elle rote une date de 1er mai, et remue l\'oreille.'],
    home: ['Virgulette dort dans la sacoche de Célestin.', '"Je n\'ose pas lui donner le courrier", dit Célestin. "Elle le regarde beaucoup. Mais elle ne le mange pas. Elle a compris que ça comptait."'] }],
  ['comedie', 'franc.wild', [225, 98], 184, ['franc.town', 1], 'Comédie', 'Le chien qui faisait le mort', { body: 'dog', tint: '#b8a890', glow: '#ffd0a0' }, ['attack', 'candid', 'attack', 'heavy', 'attack'], { regen: 0.006 }, {
    lost: ['"PERDU. Un chien. Il faisait le mort pour avoir des caresses, et il le faisait très bien."', '"Plus personne ne joue la comédie. Il ne sait plus quoi faire de ses quatre pattes."'],
    meet: ['Un chien haut comme une grange se couche sur le flanc, ferme les yeux, et reste là, les côtes battant comme des soufflets.', 'Il ouvre un œil, voit que vous n\'y avez pas cru, et se relève, très abattu.'],
    ways: ['Lui dire qu\'il joue mal', 'Le gratter en lui disant qu\'il respire', 'Appeler au secours'], right: 1, yes: 'Vous vous agenouillez. "Tu respires très fort", dites-vous en grattant, "et tu es très beau, couché." Tout est vrai. Il n\'en demandait pas davantage.',
    calm: ['Il rapetisse sans bouger, toujours sur le flanc.', 'Comédie, dites-vous. La queue frappe deux fois. Il est censé être mort.'],
    home: ['Comédie fait le mort en travers de l\'atelier d\'Armand.', '"Je lui dis qu\'il respire", dit Armand. "Il remue la queue. Avec lui, au moins, cela ne fait de peine à personne."'] }],
  ['fanfare', 'franc.wild', [77, 108], 189, ['franc.hamlet', 0], 'Fanfare', 'La poule qui chantait sans avoir pondu', { body: 'hen', tint: '#e8b070', glow: '#fff0a0' }, ['gather', 'crush', 'attack', 'candid', 'attack'], { thorns: 0.05 }, {
    lost: ['"PERDU. Une poule rousse. Elle chantait très fort après chaque œuf, et aussi sans œuf, pour le plaisir."', '"Elle n\'arrive plus à chanter à vide. Elle est partie chercher quelque chose à annoncer."'],
    meet: ['Une poule rousse haute comme un clocher gonfle la poitrine, ouvre le bec, regarde sous elle, et se tait.', 'Elle recommence. Rien. Elle a l\'air d\'avoir un cri coincé depuis six ans.'],
    ways: ['Lui glisser un œuf dessous', 'Chanter à sa place', 'Lui montrer une chose vraie à annoncer'], right: 2, yes: 'Vous lui montrez le soleil. Elle regarde. Il est bel et bien levé. Elle ouvre le bec et l\'annonce à tout le pays, pendant un quart d\'heure.',
    calm: ['Elle rapetisse en chantant, chaque cri un peu plus petit.', 'Fanfare, dites-vous. Elle annonce que c\'est elle.'],
    home: ['Fanfare annonce chaque matin, chez Perline, que le lait est arrivé.', '"Elle ne le dit que quand il est là", dit Perline. "C\'est reposant."'] }],
  ['cachotte', 'franc.wild', [205, 150], 186, ['franc.hamlet', 1], 'Cachotte', 'La chatte qui volait sans le dire', { body: 'cat', tint: '#5c5470', glow: '#c8ff90' }, ['attack', 'attack', 'candid', 'gather', 'crush'], { brace: 0.08 }, {
    lost: ['"PERDU. Une chatte grise. Elle chipait les saucisses sans que personne le sache, et c\'était tout son art."', '"Maintenant elle miaule avant. Elle s\'est vexée et elle est partie."'],
    meet: ['Une chatte grise haute comme une grange s\'approche d\'un garde-manger à pas de loup, s\'arrête, et annonce à pleine voix ce qu\'elle va faire.', 'Elle vous regarde, furieuse contre sa propre bouche.'],
    ways: ['Tourner le dos', 'Lui offrir la saucisse', 'La gronder'], right: 0, yes: 'Vous tournez le dos. "Je vais prendre la saucisse", dit-elle d\'une voix malheureuse. "J\'ai entendu", répondez-vous, "et je ne regarde pas." Elle la vole enfin dans les règles.',
    calm: ['Elle rapetisse en mâchant, très contente de son forfait.', 'Cachotte, dites-vous. Elle répond qu\'elle a faim. Elle a toujours faim.'],
    home: ['Cachotte vit chez Nestor, derrière la cloche.', '"Elle prévient avant de prendre mon pain", dit Nestor. "Je regarde le plafond. Nous sommes très bien."'] }],
  ['medor', 'appel.wild', [14, 100], 192, ['appel.town', 1], 'Médor', 'Le chien qu\'on ne savait plus rappeler', { body: 'dog', tint: '#c89868', glow: '#ffe0a8' }, ['attack', 'tip', 'attack', 'heavy', 'attack'], { regen: 0.006 }, {
    lost: ['"PERDU. Un chien. Il revenait toujours quand on l\'appelait. C\'est son seul défaut."', '"Depuis onze ans, il attend au bout du pré. Il est devenu très grand à force d\'attendre."'],
    meet: ['Un chien haut comme une grange est assis au bord du chemin, les oreilles dressées, tourné vers le bourg.', 'Il vous regarde, puis le bourg, puis vous. Il n\'a rien entendu depuis très longtemps.'],
    ways: ['Lui crier "Au pied !"', 'Vous asseoir à côté de lui', 'Lui jeter un bâton'], right: 1, yes: 'Vous vous asseyez. Vous ne dites rien du tout. Au bout d\'un moment, il se penche, puis pose la tête sur vos genoux, tant qu\'elle y tient.',
    calm: ['Il rapetisse sans bouger, la tête toujours sur vos genoux.', 'Médor, dites-vous tout bas. La queue balaie le chemin.'],
    home: ['Médor dort sur le paillasson de la lavandière.', '"Je ne peux pas l\'appeler", dit Séraphine. "Je tape sur la gamelle. Il a compris tout de suite."'] }],
  ['noiraude', 'appel.wild', [162, 108], 197, ['appel.hamlet', 0], 'Noiraude', 'La vache qui ne rentrait plus à l\'heure', { body: 'cow', tint: '#6c5c7c', glow: '#ffd0e8' }, ['gather', 'crush', 'attack', 'tip', 'attack'], { thorns: 0.05 }, {
    lost: ['"PERDU. Une vache noire. Elle rentrait à la traite dès qu\'on disait son nom."', '"Maintenant elle reste au pré, et elle beugle pour savoir à quelle heure on est."'],
    meet: ['Une vache noire haute comme un clocher mâche en regardant le soleil, l\'air très inquiet de ne pas savoir l\'heure.', 'Elle vous voit, s\'arrête de mâcher, et attend que vous disiez quelque chose.'],
    ways: ['Imiter une cloche', 'Regarder le soleil avec elle', 'La tirer par la queue'], right: 0, yes: 'Vous faites "dong" de la voix la plus grave que vous avez. Elle redresse la tête, tout de suite, et se met en route vers l\'étable comme si de rien n\'était.',
    calm: ['Elle rapetisse en marchant, au pas de la traite.', 'Noiraude, dites-vous. Elle ne s\'arrête pas : on le lui dit en route.'],
    home: ['Noiraude vit derrière la crémerie de Louison.', '"Je sonne une louche contre le pot", dit Louison. "Elle arrive. C\'est mon premier appel réussi depuis longtemps."'] }],
  ['jacquot', 'appel.wild', [32, 149], 194, ['appel.hamlet', 1], 'Jacquot', 'La pie qui ramassait les prénoms', { body: 'magpie', tint: '#40506c', glow: '#a8ffe0' }, ['attack', 'attack', 'tip', 'gather', 'crush'], { brace: 0.08 }, {
    lost: ['"PERDU. Une pie bavarde. Elle répétait les prénoms de tout le monde, du matin au soir."', '"Quand ils se sont envolés, elle les a suivis. Elle doit en avoir plein son nid."'],
    meet: ['Une pie haute comme une maison est assise sur un tas de papiers blancs, qu\'elle retourne un par un, sans trouver.', 'Elle ouvre le bec pour crier quelque chose et il n\'en sort que "Euh".'],
    ways: ['Lui voler un papier', 'Lui chanter la comptine', 'Lui dire le vôtre à l\'oreille'], right: 2, yes: 'Vous vous penchez et vous lui dites votre prénom, tout bas. Elle le répète, une fois, doucement, puis le garde au chaud. Elle en a un, à présent.',
    calm: ['Elle rapetisse en répétant votre prénom entre ses plumes.', 'Jacquot, dites-vous. Elle penche la tête, comme pour dire : c\'est toi ou c\'est moi ?'],
    home: ['Jacquot vit dans le grenier d\'Hilaire.', '"Elle dit ton prénom dès que tu entres", dit Hilaire. "Ça surprend. Ça fait du bien."'] }],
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
