// "Les deux noces": the first great quest of a continent, the Old Lands. Two halves of one wedding have
// been walking towards each other for twenty years, and never met. Eleven steps, nine regions, and people
// who travel, and remember. Docs: ../../docs/GRAND_PLAN.md, LORE.md, REGION_FORMAT.md ("Une quête de continent").
// Pure data and one place, the meadow in the middle; its trial is in ordeals/noce.mjs.
const event = (name, label) => ({ kind: 'event', event: name, label });
const after = (...done) => ({ finished: done.map(n => 'noce.tale' + n) });

export const NOCE_NAME = 'Les deux noces';
const step = (n, town, giver, name, where, rest) => ({ id: 'noce.tale' + n, tale: n, share: 'road', requires: n > 1 ? ['noce.tale' + (n - 1)] : [], town, giver: 'noce.' + giver, name, where, ...rest });

export const NOCE_QUESTS = [
  step(1, 'fen.town', 'fen.blandine', `Une noce sur un radeau`, `La noce de Blandine, sur la place de Pont-Saule.`, {
    offer: [`"Blandine, de Port-Lanterne", dit la mariée. "Je me marie. Chez nous, on ne va pas chercher son fiancé. Il part de chez lui, on part de chez soi, et là où l'on se croise, on s'épouse. C'est plus juste."`,
      `"On est partis un matin de mai. Cela fait vingt ans." Elle le dit comme on parle de la pluie. "On était quatorze. On est quatre, et il y a le gâteau. Les autres se sont mariés en route."`,
      `"Demain, on passe la rivière sur le radeau de Marin. Il ne porte pas grand-chose. Vous avez l'air de quelqu'un qui sait ranger."`],
    reminder: `Aider Blandine à charger le radeau, sur la place de Pont-Saule.`, needs: [],
    brew: [
      { prompt: [`Le radeau est posé sur la place, pour la répétition. Il penche déjà. Que montez-vous en premier ?`], options: [
        { value: 'cake', label: `Le gâteau, tout devant`, said: `Le radeau pique du nez. L'étage du bas regarde ses chaussures.`, wrong: `Au premier pas, tout glisse. On rattrape le gâteau, la mariée, puis le radeau. "On recommence", dit Capucine. Elle a l'habitude.` },
        { value: 'father', label: `Le père de la mariée, au milieu`, said: `Séraphin s'assied au milieu, les mains sur les genoux. Le radeau s'arrête de bouger. "Je sais faire cela", dit-il. "Je suis très bon pour ne pas avancer."` },
        { value: 'fiddle', label: `Le violon, pour donner la cadence`, said: `Amédée monte et joue. C'est joli. Le radeau tourne sur lui-même.`, wrong: `À la fin du morceau, le radeau a fait trois tours et regarde vers la montagne. "On recommence", dit Capucine.` },
      ] },
      { prompt: [`Reste le gâteau. Cinq étages, une brouette, vingt ans d'âge.`], options: [
        { value: 'knees', label: `Sur les genoux du père`, said: `Séraphin le prend dans ses bras, tout entier. On ne voit plus que ses oreilles. "Il est plus léger qu'elle", dit-il. "Je l'ai portée pour passer cette rivière, une fois. Elle avait trois ans."` },
        { value: 'slices', label: `Étage par étage`, said: `Capucine compte les étages. Elle en trouve cinq. Puis quatre.`, wrong: `Quelqu'un a de la crème sur la moustache. Amédée n'a pas de moustache, d'habitude. "On recommence", dit Capucine.` },
        { value: 'behind', label: `Derrière, au bout d'une corde`, said: `Le gâteau suit très bien, sur les pavés.`, wrong: `"Et sur l'eau ?" demande Blandine. Tout le monde regarde le gâteau. Personne ne répond. "On recommence", dit Capucine.` },
      ] },
      { prompt: [`Et la traîne. Elle fait deux fois le tour de la place. Capucine la tient, et vous demande des yeux où la mettre.`], options: [
        { value: 'float', label: `Dans l'eau, à la suite`, said: `Elle s'étalerait comme une nappe. Les nénuphars se pousseraient.`, wrong: `"Elle boit", dit Blandine. "Au dernier gué, elle pesait comme une vache. On a dû s'excuser auprès de la vache." On recommence.` },
        { value: 'sail', label: `En l'air. Cela fera une voile`, said: `Capucine la hisse sur une perche. Le vent la trouve aussitôt. Le radeau avance d'un pas, sur les pavés, tout seul.` },
        { value: 'fold', label: `Pliée, sous le banc`, said: `Capucine plie. Vous pliez. La nuit tombe.`, wrong: `Au matin, il en reste autant. "On ne l'a jamais vue pliée", dit Blandine. On recommence.` },
      ] },
    ],
    complete: [`Tout tient. On répète une fois, à sec, au milieu de la place. Les gens applaudissent. "Demain, on fait pareil, avec de l'eau", dit Blandine.`,
      `"Si vous passez par les Monts de Fer, regardez bien. Il s'appelle Aurélien. Il a une jeune barbe, et il sent le mouton. Enfin, il y a vingt ans."`,
      `Capucine vous glisse une enveloppe. "Pour ceux d'en face. Il y aura bien quelqu'un pour répondre." Dessus, elle a écrit : "Où êtes-vous ?"`],
    after: `"L'eau, puis la côte", dit Blandine. "C'est papa qui a la carte."`, reward: { gold: 60, xp: 20, item: 'tonic', count: 2 } }),

  step(2, 'peaks.town', 'peaks.aurelien', `Un doigt de trop`, `La noce d'Aurélien, sur la place de Forgehaute, dans les Monts de Fer.`, {
    offer: [`"Aurélien, de Ventepierre." Il a une grande barbe, avec du gris dedans, et une fleur sèche à la boutonnière. "Vous l'avez vue ? Comment est-elle ? Non, ne dites rien. C'est à moi de voir."`,
      `"Seulement, il y a cela." Il montre l'anneau, puis son doigt. L'anneau s'arrête à la première phalange. "Il allait. À Pâques, il allait encore. Quelle Pâques, je ne sais plus."`,
      `"Ici, on travaille le cuivre. Demandez ce qu'on peut faire, voulez-vous ? Moi, si je demande, on me félicite."`],
    reminder: `L'anneau d'Aurélien est trop petit. Demander conseil à Runa et à Ivo, à Forgehaute.`,
    hears: {
      'peaks.town.folk0': [`"Un anneau ? Donnez." Runa le tourne vers le jour. "On peut l'ouvrir. On verra toujours où. Un métal qui a cédé une fois, cela se voit, et cela tient mieux."`],
      'peaks.town.folk1': [`"Il ne faut pas y toucher", dit Ivo. "Une cloche trop petite, on ne l'agrandit pas. On lui trouve une corde. Moi, je l'attacherais à une ficelle, et j'attendrais."`],
    },
    needs: [event('hear:noce.tale2:peaks.town.folk0', `Conseil de Runa`), event('hear:noce.tale2:peaks.town.folk1', `Conseil d'Ivo`)],
    prompt: [`Aurélien écoute les deux avis. Il pousse encore un peu l'anneau, au cas où. Que lui dites-vous ?`],
    options: [
      { value: 'finger', label: `C'est le doigt qui est trop grand`, wrong: `Il regarde son doigt, puis vous, puis Eustache, qui a un couteau à pain à la main. "Je l'ai depuis longtemps, ce doigt", dit Aurélien.` },
      { value: 'open', label: `L'ouvrir, et laisser voir l'endroit`, reward: { gold: 70, xp: 20, item: 'peaks.material', count: 2 },
        line: [`Runa ouvre l'anneau d'un coup sec, et y met trois gouttes de cuivre rouge. Cela fait un petit trait, comme une ride.`, `Il passe. Aurélien ferme la main, et l'ouvre, et la referme. "Il a fallu lui faire de la place", dit-il.`,
          `Joachim, qui porte les plats, lit l'enveloppe de Capucine en marchant, et rentre dans une fontaine. Il vous rend la réponse, encore mouillée : "Nous sommes en face."`],
        after: `"On descend vers le désert", dit Aurélien. "On a vu une trace blanche, par là. Eustache dit que c'est la route."` },
      { value: 'string', label: `Une ficelle, autour du cou, en attendant`, reward: { gold: 70, xp: 20, item: 'tonic', count: 2 },
        line: [`Ivo coupe un bout de sa corde de cloche. Aurélien passe l'anneau à son cou, sous la chemise. Il a un frisson, à cause du froid.`, `"Comme cela, je saurai où il est", dit-il. "Les vingt ans, je ne sais pas trop où je les ai mis."`,
          `Joachim, qui porte les plats, lit l'enveloppe de Capucine en marchant, et rentre dans une fontaine. Il vous rend la réponse, encore mouillée : "Nous sommes en face."`],
        after: `"On descend vers le désert", dit Aurélien. "On a vu une trace blanche, par là. Eustache dit que c'est la route."` },
    ] }),

  step(3, 'coast.wild', 'coast.blandine', `Réponse souhaitée avant dimanche`, `La noce de Blandine, sur la grève, à la sortie de Port-Lanterne.`, {
    recall: [{ when: { chose: { 'noce.tale2': ['open'] } }, text: `Vous parlez de l'anneau qu'on a ouvert. Blandine regarde le sien. "Moi, il est devenu trop grand", dit-elle. "J'ai mis du coton."` },
      { when: { chose: { 'noce.tale2': ['string'] } }, text: `Vous parlez de la ficelle. "Autour du cou ?" Blandine rit. "Il perdait déjà ses clés."` }],
    offer: [`"Une barbe grise", répète Blandine. Elle essaie d'imaginer. Cela prend du temps.`,
      `"C'est d'ici que je suis partie. J'avais invité tout le monde. Quarante cartes, avec une réponse à renvoyer. Personne n'a répondu. Pas un. Je me suis dit : c'est qu'ils sont fâchés."`,
      `"Maman les avait mises à la mer, dans des bouteilles. Ici, c'est la poste. Si elles sont revenues, elles sont dans le sable. Je préfère ne pas creuser moi-même."`],
    reminder: `Retrouver les réponses dans le sable des Grèves du retour : trois bouteilles. Plus on approche, plus c'est chaud.`,
    needs: ['nord', 'est', 'sud'].map(way => event('read:noce.coast.bouteille-' + way, `Bouteille ${way === 'est' ? "de l'est" : 'du ' + way} ouverte`)),
    prompt: [`Vous posez les trois bouteilles devant elle. Quarante réponses. Quarante fois oui, et trois personnes demandent s'il y aura du poisson.`, `Blandine les lit toutes. "Ils ont attendu", dit-elle. "Ils se sont habillés, et ils ont attendu." Que faites-vous des réponses ?`],
    options: [
      { value: 'again', label: `Écrire à tous : c'est encore d'accord`, reward: { gold: 80, xp: 20, item: 'coast.material', count: 2 },
        line: [`Elle écrit toute la nuit. Trente-deux cartes. Pour huit d'entre elles, elle demande à Capucine d'aller les poser au cimetière, avec un caillou dessus, à cause du vent.`, `"C'est encore d'accord", dit chaque carte. "La date suit."`, `Dans la marge de la lettre pour en face, Capucine a dessiné un gâteau, et un trait, et un tout petit bonhomme de l'autre côté du trait.`],
        after: `"Papa dit qu'il faut remonter vers la neige", dit Blandine. "Il dit que c'est tout droit."` },
      { value: 'keep', label: `Les mettre dans la malle, avec la robe d'hiver`, reward: { gold: 80, xp: 20, item: 'tonic', count: 3 },
        line: [`Elle les range une par une, bien à plat. Sur la quarante et unième, il n'y a pas de nom. "Maman", dit Blandine. "Elle s'était invitée elle-même. Elle avait peur que j'oublie."`, `Elle ferme la malle, et reste assise dessus un moment.`, `Dans la marge de la lettre pour en face, Capucine a dessiné un gâteau, et un trait, et un tout petit bonhomme de l'autre côté du trait.`],
        after: `"Papa dit qu'il faut remonter vers la neige", dit Blandine. "Il dit que c'est tout droit."` },
    ] }),

  step(4, 'dunes.wild', 'dunes.aurelien', `La noce d'en face`, `La noce d'Aurélien, dans les dunes, au sud de la Route des miroirs.`, {
    recall: [{ when: { chose: { 'noce.tale3': ['again'] } }, text: `"Trente-deux", dit Aurélien. "Et huit avec un caillou." Il ôte son chapeau, et il le garde à la main un bon moment.` }],
    offer: [`"Taisez-vous", dit Aurélien. "Là-bas. Au pied de la grande dune, quand l'air tremble."`,
      `Vous regardez. Il y a une table, des gens debout, du blanc. Quelqu'un lève un verre. Cela se tord un peu, comme derrière une vitre mouillée.`,
      `"C'est elle. C'est notre noce, et elle est à soixante-dix pas. Cela ne dure jamais. J'ai de mauvais genoux. Vous, courez ! Dites-lui de ne pas bouger !"`],
    reminder: `Courir jusqu'à la noce qui tremble au loin, au nord-est, avant qu'elle ne s'efface. Trop tard ? Elle revient toujours.`,
    race: { steps: 70, label: `Courir vers la noce d'en face`, text: [`"Au nord-est !" crie Aurélien. "Au pied de la dune ! Dites-lui que j'arrive ! Dites-lui que c'est moi, le gros !"`] },
    needs: [event('race:noce.tale4', `La noce d'en face rejointe`)],
    prompt: [`Vous racontez : la table, les verres, et cette vieille dame assise à la place d'honneur, qui tapait sur la table avec sa cuillère. Aurélien ne dit plus rien. Eustache regarde la chaise.`,
      `C'est la chaise de Mémé Eudoxie. Elle est morte le troisième hiver. Depuis, ils portent la chaise. Personne n'a jamais dit pourquoi. "Vous l'avez vue assise", dit Aurélien. "Alors, qu'est-ce qu'on fait de celle-ci ?"`],
    options: [
      { value: 'burn', label: `En faire du feu, la nuit sera froide`, wrong: `Eustache pose la main sur le dossier. "Il fera moins froid que cela", dit-il. On n'en parle plus.` },
      { value: 'carry', label: `Continuer à la porter`, reward: { gold: 90, xp: 20, item: 'dunes.material', count: 2 },
        line: [`"Bon", dit Eustache. Il la remet sur son dos, d'un coup d'épaule qu'il connaît bien. "Elle pesait plus lourd quand il y avait Mémé."`, `Il s'est fait un creux dans la veste, à la forme du dossier.`],
        after: `"On suit la trace blanche", dit Aurélien. "Elle entre dans la forêt. On la perd, on la retrouve. On n'a jamais été si près."` },
      { value: 'sit', label: `S'asseoir dessus, chacun son tour`, reward: { gold: 90, xp: 20, item: 'tonic', count: 3 },
        line: [`Silence. Puis Aurélien s'assied, tout au bord. La chaise craque. "Tiens-toi droit", dit-il, avec la voix de quelqu'un d'autre. Eustache rit si fort qu'il faut l'asseoir à son tour.`, `Dix-sept ans qu'ils la portaient debout.`],
        after: `"On suit la trace blanche", dit Aurélien. "Elle entre dans la forêt. On la perd, on la retrouve. On n'a jamais été si près."` },
    ] }),

  step(5, 'frost.town', 'frost.capucine', `Ne pas lécher le gâteau`, `La noce de Blandine, à Aubegivre, dans la Couronne de givre.`, {
    offer: [`"Chut, elle dort", dit Capucine. Elle a la traîne sur l'épaule, comme un porteur d'eau. "Je suis la demoiselle d'honneur. J'avais six ans. On m'avait dit : tu tiens le bout, et tu souris. J'ai vingt-six ans. Je tiens toujours le bout."`,
      `"Il y a une bête qui suit le gâteau depuis trois cols. Une grande, toute blanche. Elle ne mord pas. Elle lèche. Il restait cinq étages, il en reste trois et demi."`,
      `"On ne lui veut pas de mal. Mais si elle le finit, je ne sais pas ce qu'on aura pour dire que c'est une noce."`],
    reminder: `La Gourmande attend à l'est d'Aubegivre, dans les Champs du silence. Tenir jusqu'à ce qu'elle se lasse suffit.`,
    needs: [{ kind: 'defeated', id: 'noce.frost.gourmande', label: `Gâteau défendu` }],
    prompt: [`La bête est repartie, avec une rose en sucre dans la gueule. Capucine s'assied par terre. Sur son épaule, il y a une marque rouge, de la largeur de la traîne.`,
      `"À dix ans, je la portais à deux mains. À quinze, sur la tête. Elle pousse. Je ne l'ai jamais dit. Tous les matins, il y en a un peu plus." Elle regarde le bout de tissu. Que faites-vous ?`],
    options: [
      { value: 'cut', label: `Couper la traîne`, wrong: `Capucine ouvre ses ciseaux de brodeuse. Elle coupe. Le lendemain matin, il y a deux bouts, et les deux ont poussé. Elle les recoud. "J'ai essayé à douze ans", dit-elle.` },
      { value: 'rest', label: `La poser par terre, une soirée`, reward: { gold: 100, xp: 20, item: 'frost.material', count: 2 },
        line: [`Elle la pose. Elle regarde ses mains, qui ne savent pas quoi faire. Puis elle court jusqu'au bout de la rue, aller et retour, sans raison, les bras écartés.`, `Elle revient essoufflée. "C'est donc cela, marcher", dit-elle.`, `Le soir, elle ajoute une ligne en bas de la lettre pour en face. Elle la relit quatre fois. Elle ne vous dit pas ce que c'est.`],
        after: `"On va vers la cendre, maintenant", dit Capucine. "Papa Séraphin dit que c'est un raccourci. Il dit toujours cela."` },
      { value: 'hold', label: `Prendre l'autre bout, et porter avec elle`, reward: { gold: 100, xp: 20, item: 'elixir', count: 1 },
        line: [`Vous prenez la moitié. C'est lourd comme un enfant qui dort. Vous faites le tour d'Aubegivre à deux, sans rien dire.`, `"Personne n'avait jamais demandé", dit Capucine, au bout d'un moment. "Ce n'est pas un reproche. Ils pensaient que je jouais."`, `Le soir, elle ajoute une ligne en bas de la lettre pour en face. Elle la relit quatre fois. Elle ne vous dit pas ce que c'est.`],
        after: `"On va vers la cendre, maintenant", dit Capucine. "Papa Séraphin dit que c'est un raccourci. Il dit toujours cela."` },
    ] }),

  step(6, 'wild.wild', 'wild.joachim', `La deuxième moitié`, `La noce d'Aurélien, dans la Sylve des géants, au nord-est de l'entrée.`, {
    offer: [`Joachim prend l'enveloppe à deux mains. C'est lui qui porte les plats. Il avait huit ans, il en a vingt-huit. Il lit tout, puis la marge, puis encore la marge. Ses oreilles deviennent rouges.`,
      `"Elle dit que leur violon ne connaît que la première moitié de la marche. C'est normal. Chaque famille en a une moitié. Il faut se croiser pour l'entendre en entier."`,
      `"La nôtre, c'était Mémé qui la savait. Elle l'a accrochée dans les arbres, ici, le deuxième été, pour ne pas la perdre. Quatre clochettes. Il faut les prendre dans l'ordre. L'ordre est écrit sur l'écorce, à côté de la grande."`],
    reminder: `Quatre clochettes pendent autour du camp d'Aurélien. L'écorce écrite par Mémé Eudoxie donne l'ordre.`,
    row: { order: ['noce.wild.cloche-petite', 'noce.wild.cloche-felee', 'noce.wild.cloche-grande', 'noce.wild.cloche-muette'],
      wrong: [`Les notes se cognent. Quelque part, dans les feuilles, une petite toux agacée. On dirait quelqu'un qui tape sur une table avec une cuillère.`, `Il faut reprendre depuis la première.`],
      lit: `Celle-ci tinte encore. Elle attend la suite.`,
      done: [`La quatrième ne sonne pas. Mais là où elle ne sonne pas, il y a juste la place pour quelqu'un d'autre. C'est là que la première moitié commence.`, `Derrière vous, Joachim siffle les trois notes, et laisse le trou. Il a compris. Il a l'air d'avoir très envie de courir quelque part.`] },
    needs: [event('row:noce.tale6', `Deuxième moitié de la marche retrouvée`)],
    complete: [`Joachim écrit la musique au dos d'un menu. Dans la marge, il ajoute quelque chose, le raye, l'écrit à nouveau, et vous demande si cela se voit.`, `"Je ne l'ai jamais vue", dit-il. "Je sais qu'elle chante faux, qu'elle n'aime pas le persil, et qu'elle a mal à une épaule. La gauche. C'est beaucoup, non ?"`],
    after: `"On monte vers les brumes", dit Joachim. "La trace blanche y va. Eustache dit que nous sommes juste derrière. Il dit que c'est bon signe."`, reward: { gold: 110, xp: 20, item: 'wild.material', count: 3 } }),

  step(7, 'ash.town', 'ash.blandine', `Encore un virage`, `La noce de Blandine, à Braisevive, dans les Terres de scories.`, {
    recall: [{ when: { chose: { 'noce.tale5': ['rest'] } }, text: `Derrière elle, Capucine a posé la traîne sur un banc. Elle s'étire. Blandine la regarde faire, un peu étonnée.` },
      { when: { chose: { 'noce.tale5': ['hold'] } }, text: `Blandine tient un coin de la traîne elle-même. "Capucine m'a dit que cela pesait", dit-elle. "Je ne me retourne jamais. J'aurais dû."` }],
    offer: [`Blandine a posé une carte par terre, et un caillou à chaque étape. Cela fait un rond. Cela en fait sept.`,
      `"On est déjà passés ici. J'ai reconnu le chien. Il est mort, c'est son petit-fils, mais il a la même oreille. Quelqu'un nous fait tourner."`,
      `"Je ne demande pas pour gronder. Je demande pour savoir. Interrogez les autres, et regardez la borne, à l'entrée de la ville. Moi, on me répondra que je suis fatiguée."`],
    reminder: `Qui fait tourner la noce en rond ? Interroger Capucine et Amédée, puis regarder la borne, près de la porte ouest de Braisevive.`,
    hears: {
      'noce.ash.capucine': [`"À chaque croisement, on s'arrête", dit Capucine. "On déplie la carte. Quelqu'un dit : encore un virage, et on y est. Je regarde mes pieds, moi. Je ne regarde que le tissu."`],
      'noce.ash.amedee': [`"Je marche devant, je joue, je tourne où l'on me dit", répond Amédée. "On me le dit gentiment. Une main sur l'épaule. Une grande main."`],
    },
    needs: [event('hear:noce.tale7:noce.ash.capucine', `Capucine interrogée`), event('hear:noce.tale7:noce.ash.amedee', `Amédée interrogé`), event('read:noce.ash.borne', `Borne examinée`)],
    prompt: [`Vous savez. Séraphin aussi sait que vous savez : il est venu se mettre à côté de vous, le chapeau dans les mains, et il ne dit rien.`, `"Alors ?" demande Blandine.`],
    options: [
      { value: 'wind', label: `C'est le vent. Il tourne les panneaux`, wrong: `"Le vent", répète Blandine. Elle regarde la fumée, qui monte toute droite. "Vous êtes gentil. Dites-moi quand vous aurez trouvé."` },
      { value: 'tell', label: `C'est votre père`, reward: { gold: 120, xp: 20, item: 'ash.material', count: 2 },
        line: [`Blandine se tourne vers lui. Il est très grand, et il essaie de l'être moins. "Au premier virage, tu m'as pris le bras", dit-il. "Je me suis dit : encore un. Un seul."`, `"Papa. Cela fait vingt ans." "Oui", dit Séraphin. "Cela a passé très vite."`, `Elle ne crie pas. Elle lui reprend la carte. Elle lui laisse le bras.`],
        after: `"C'est moi qui lis la carte, maintenant", dit Blandine. "On va aux Landes. J'ai pris au plus droit. J'ai un peu peur."` },
      { value: 'self', label: `Il a quelque chose à vous dire, lui`, reward: { gold: 120, xp: 20, item: 'elixir', count: 1 },
        line: [`Séraphin tourne son chapeau, un tour entier. "Le jour où tu arrives", dit-il, "je rentre tout seul. J'ai regardé la maison, avant de partir. Il y avait ta tasse." Il s'arrête. "J'ai pris le chemin le plus long. Et puis l'autre plus long."`, `Blandine met longtemps à répondre. "Tu aurais pu le dire. On aurait fait le tour, de toute façon."`, `C'est lui qui lui tend la carte.`],
        after: `"C'est moi qui lis la carte, maintenant", dit Blandine. "On va aux Landes. J'ai pris au plus droit. J'ai un peu peur."` },
      { value: 'keep', label: `Je n'ai rien trouvé`, reward: { gold: 120, xp: 20, item: 'tonic', count: 4 },
        line: [`"Rien", répète Blandine. Elle ramasse ses cailloux, un par un. Elle a un drôle de sourire. "Tant pis. J'essaierai de lire la carte moi-même."`, `Séraphin attend qu'elle soit loin. Il vous serre la main, longtemps, avec sa grande main. "Encore un", dit-il tout bas. "Après, promis."`],
        after: `"C'est moi qui lis la carte, maintenant", dit Blandine. "On va aux Landes. Papa dit qu'il connaît. Je sais bien qu'il connaît."` },
    ] }),

  step(8, 'veil.wild', 'veil.aurelien', `Pas tout de suite`, `La noce d'Aurélien, au bord du Pont des voix, dans les Hautes brumes.`, {
    recall: [{ when: { chose: { 'noce.tale4': ['sit'] } }, text: `Eustache est assis sur la chaise de Mémé, les jambes croisées. Il se lève quand on le regarde. Puis il se rassied.` },
      { when: { chose: { 'noce.tale4': ['carry'] } }, text: `Eustache n'a pas posé la chaise. Il dort debout, avec.` }],
    offer: [`"C'est ici que j'ai dormi, le premier soir", dit Aurélien. "J'avais vingt-trois ans. J'ai parlé tout haut, je crois. On m'avait dit que l'eau écoute."`,
      `"Les échos gardent les voix. J'ai peur de ce que j'ai dit. Il y en a un près de l'entrée du pont, à l'ouest. Et il y en a un autre, dans la bibliothèque sans toit, au nord-est. Celui-là, on me dit que c'est une voix de fille."`,
      `"Allez-y, vous. Vous me direz si je suis un sale type."`],
    reminder: `Deux échos du premier soir : l'un à l'ouest, près de l'entrée du Pont des voix, l'autre au nord-est, dans la Bibliothèque sans toit.`,
    needs: [event('read:noce.veil.echo-lui', `Premier écho entendu`), event('read:noce.veil.echo-elle', `Second écho entendu`)],
    prompt: [`Aurélien vous voit revenir. Il s'est coiffé. "Alors", dit-il. "Qu'est-ce que j'ai demandé ?"`],
    options: [
      { value: 'wind', label: `On n'entendait que le vent`, wrong: `"Vous mentez très mal", dit Aurélien, plutôt content. "C'est une qualité. Allez, dites."` },
      { value: 'both', label: `La même chose qu'elle, le même soir`, reward: { gold: 140, xp: 20, item: 'veil.material', count: 2 },
        line: [`Il s'assied dans l'herbe, d'un coup, comme on tombe. "Elle aussi ?" Il compte sur ses doigts. "Alors personne n'a attendu personne. On traînait. Tous les deux. Chacun de notre côté."`, `Il se met à rire. Eustache aussi. Cela dure. À la fin, on ne sait plus très bien si c'est encore du rire.`, `"Vingt ans", dit Aurélien en s'essuyant les yeux. "Et c'est la première chose qu'on ait faite ensemble."`],
        after: `"Aux Landes", dit Aurélien. "Tout droit. Cette fois, je ne suis plus la trace. Je vais devant."` },
      { value: 'his', label: `Vous avez demandé un peu de temps, vous`, reward: { gold: 140, xp: 20, item: 'elixir', count: 1 },
        line: [`Il hoche la tête. Il le savait. "Je me suis dit : une nuit. Une nuit de plus, à être celui qui y va." Il regarde la trace blanche, dans la brume. "Et elle, elle marche depuis vingt ans à cause de moi."`, `"Et la voix de fille ?" demande-t-il. Vous dites que c'est à elle de le raconter. Il réfléchit. "Bon", dit-il. "Alors il faut vraiment que j'y arrive."`],
        after: `"Aux Landes", dit Aurélien. "Tout droit. Cette fois, je ne suis plus la trace. J'ai des excuses à présenter."` },
    ] }),

  step(9, 'moor.wild', 'moor.capucine', `Dix-neuf lieues de dentelle`, `La noce de Blandine, dans les Hautes-Landes, au sud du Chemin des pierres levées.`, {
    offer: [`Capucine n'a plus rien sur l'épaule. Elle a l'air d'avoir perdu un bras. "Elle est partie", dit-elle. "Cette nuit. Toute seule."`,
      `"Blandine tenait la carte. On allait droit. Ce matin, la traîne s'était enroulée autour des pierres, autour du chariot, autour de nous. J'ai compris. Ce n'est pas une route blanche, que suivent ceux d'en face. C'est elle. Elle passe derrière nous, partout, depuis vingt ans. Ils nous suivent en croyant nous chercher."`,
      `"Elle est à l'est d'ici, toute debout. Elle ne veut pas qu'on arrive. Je la connais mieux que personne. Soyez ferme, et ne tirez pas dessus. Elle a horreur qu'on tire dessus."`],
    reminder: `La Traîne s'est dressée à l'est du camp de Blandine, dans les Landes. Lui tenir tête jusqu'à ce qu'elle se laisse plier.`,
    needs: [{ kind: 'defeated', id: 'noce.moor.traine', label: `Traîne pliée` }],
    complete: [`Vous revenez avec un petit carré de tissu, plié en seize. Il tient dans la main. Dix-neuf lieues, et cela tient dans la main.`, `Capucine le recoud à la robe, juste ce qu'il faut : un mètre. Elle prend le bout, par habitude. Il ne pèse rien. Elle le lâche.`,
      `"Blandine a trouvé l'endroit, sur la carte", dit-elle. "Au milieu de tout, à côté du Carrefour des Veilleurs, il y a un pré. On a fait sept fois le tour du monde sans jamais y mettre les pieds."`],
    after: `"Le Pré du milieu", dit Capucine. "Par l'échalier, à l'est du Carrefour. Joachim écrit que leur carte dit pareil."`, reward: { gold: 200, xp: 20, item: 'elixir', count: 2 } }),

  step(10, 'noce.pre', 'pre.capucine', `Où l'on se croise`, `Le Pré du milieu. On y entre par un échalier, à l'est du Carrefour des Veilleurs.`, {
    offer: [`"Regardez-les", dit Capucine. Dans le pré, il y a un grand chemin en rond, et deux noces dessus. Elles vont dans le même sens, à douze pas l'une de l'autre.`,
      `"Il voit du blanc, devant lui, alors il se dépêche. Elle entend courir, derrière elle, alors elle se dépêche : elle croit qu'elle est en retard. Il la suit. Il la suit depuis vingt ans."`,
      `"Ils prennent les chemins que disent les panneaux. Et les panneaux disent la même chose à tout le monde. C'est bien le problème. Vous, vous êtes au milieu."`],
    reminder: `Au Pré du milieu, tourner les panneaux pour que les deux noces arrivent face à face.`,
    trial: { label: `Aller se mettre au milieu`, text: [`"Ils avancent quand vous avancez", dit Capucine. "Un pas pour vous, un pas pour eux. Personne ne veut avoir l'air pressé."`,
      `Les deux noces tournent dans le même sens. Quatre panneaux se tiennent au milieu du pré, un à chaque croisement. [E] les fait tourner.`, `Laissez passer l'une. Changez le panneau. Laissez venir l'autre. Il faut qu'elles se retrouvent nez à nez : la suivre ne suffit pas.`] },
    needs: [event('trial:noce.tale10', `Les deux noces face à face`)],
    complete: [`Capucine a tout vu depuis l'échalier. Elle a gardé la main devant la bouche.`, `"Ils se sont dit quoi ?" demande-t-elle. Vous n'avez pas bien entendu. Vous croyez que c'était : "Bonjour." Et puis : "Bonjour."`, `Un garçon au tablier plein de farine traverse le pré tout droit, sans regarder les panneaux. "C'est la gauche, l'épaule ?" demande-t-il. "Oui", dit Capucine.`],
    after: `Capucine et Joachim se parlent, l'un en face de l'autre. Ils ont vingt-six lettres d'avance. Ils ne savent plus du tout quoi dire.`, reward: { gold: 200, xp: 20 } }),

  step(11, 'noce.pre', 'pre.blandine', `Une noce`, `Le Pré du milieu, à l'est du Carrefour des Veilleurs.`, {
    offer: [`"Il est gros", dit Blandine, tout bas. "Il a une barbe. Il m'a dit bonjour, et j'ai reconnu bonjour." Elle a les yeux très brillants. "Tout est prêt. Tout est prêt depuis vingt ans. Et maintenant je ne sais plus ce que je veux."`,
      `"Je ne suis pas celle qu'il attendait. Il attendait une fille de vingt et un ans. Moi aussi, d'ailleurs."`,
      `"Allez le voir. Allez voir papa. Et il y a une flaque, là-bas, au bord du chemin. Elle parle. Je n'ai pas osé."`],
    reminder: `Avant de décider : parler à Aurélien, à Séraphin, et écouter la flaque, au bord du Pré du milieu.`,
    hears: {
      'noce.pre.aurelien': [`"J'avais préparé un discours", dit Aurélien. "Il commençait par : enfin. Je me suis aperçu que ce n'était pas vrai. J'ai eu une vie, sur cette route. J'ai eu Mémé, et Eustache, et le petit. Je n'ai pas attendu. J'allais vers quelqu'un."`, `"C'est bien, d'aller vers quelqu'un. Je ne sais pas ce qu'on fait après."`],
      'noce.pre.seraphin': [`"Je n'ai plus de carte", dit Séraphin. Il regarde ses mains. "Alors, c'est ici. C'est joli. J'aurais dû y passer plus tôt." Puis : "Non. Je n'aurais pas dû."`],
    },
    needs: [event('hear:noce.tale11:noce.pre.aurelien', `Aurélien écouté`), event('hear:noce.tale11:noce.pre.seraphin', `Séraphin écouté`), event('read:noce.pre.flaque', `Flaque écoutée`)],
    prompt: [`Ils sont debout de chaque côté de l'arche, à trois pas. C'est encore trois pas. Tout le monde s'est tu. Amédée a levé son archet.`, `Blandine vous regarde. "Vous nous connaissez mieux que nous. Vous nous avez vus tous les deux. Qu'est-ce qu'on fait ?"`],
    options: [
      { value: 'marry', label: `Vous épouser. C'est ici qu'on se croise`, reward: { gold: 600, item: 'noeud', count: 1 },
        line: [`"Oui", dit Blandine. "Oui", dit Aurélien, avant qu'on lui demande. Ils font chacun un pas et demi.`, `Amédée joue la première moitié. Joachim siffle la deuxième. Là où elles se touchent, il y a une note que personne n'avait jamais entendue. Quelqu'un, on ne sait pas qui, tape sur la table avec une cuillère.`, `"On n'a pas eu vingt ans ensemble", dit Blandine. "On les a eus en même temps."`],
        after: `"On rentre dimanche", dit Blandine. "Par le plus court. Papa a demandé s'il pouvait choisir la route. J'ai dit : un virage. Un seul."` },
      { value: 'walk', label: `Rien. Marcher un peu, du même côté`, reward: { gold: 600, item: 'noeud', count: 1 },
        line: [`Blandine regarde Aurélien. Il a l'air si soulagé qu'elle éclate de rire. "On se connaît depuis dix minutes", dit-elle. "Oui", dit-il. "On pourrait commencer par là."`, `Il lui tend le bras. Ils partent sur le chemin en rond, côte à côte, sans se presser. Derrière eux, on coupe le gâteau. Il est dur comme une marche d'escalier. Tout le monde en reprend.`, `"On ne se marie pas ?" demande Eustache. "Pas tout de suite", répondent-ils, tous les deux, en même temps.`],
        after: `"On a fait trois tours", dit Blandine. "Dans le bon sens. Il m'a parlé de ses moutons. Il y en a un qui s'appelle comme moi. Il est très gêné."` },
      { value: 'lend', label: `La noce est prête. Prêtez-la à Capucine`, reward: { gold: 600, item: 'noeud', count: 1 },
        line: [`Un silence. Capucine devient de la couleur du chemin. Joachim renverse un plat, puis l'autre. "On ne s'est jamais vus", dit-elle. "Non", dit-il. "J'ai tout gardé. Les vingt-six."`, `Blandine défait sa couronne, et la pose sur l'autre tête. "Tu l'as portée plus longtemps que moi", dit-elle. Personne ne tient la traîne. Elle est trop courte pour cela.`, `Blandine et Aurélien vont s'asseoir au bout de la table, l'un à côté de l'autre. "C'est la première fois que je suis assise à cette noce", dit-elle. Ils regardent. Ils ont l'air très bien.`],
        after: `"Elle est partie en courant", dit Blandine. "Les deux bras libres. J'ai gardé la moitié du gâteau. Aurélien dit qu'on trouvera bien une occasion."` },
    ],
    // Said when the feast begins, according to what was decided on the road.
    then: [
      { when: { chose: { 'noce.tale2': ['open'], 'noce.tale11': ['marry'] } }, text: `L'anneau passe. On voit le petit trait rouge, là où Runa l'a ouvert. Celui de Blandine tient avec du coton. Ils regardent les deux, et ils ne disent rien.` },
      { when: { chose: { 'noce.tale2': ['string'], 'noce.tale11': ['marry'] } }, text: `Aurélien tire la ficelle de son col, et l'anneau vient au bout. Il le donne. Il garde la ficelle.` },
      { when: { chose: { 'noce.tale4': ['carry'] } }, text: `Eustache pose la chaise de Mémé à la place d'honneur. Il se redresse. Il est plus grand qu'on ne croyait.` },
      { when: { chose: { 'noce.tale4': ['sit'] } }, text: `On se bat un peu pour la chaise de Mémé. Chacun a droit à une chanson. À la fin, elle a un pied qui boite, et tout le monde trouve que c'est ressemblant.` },
      { when: { chose: { 'noce.tale3': ['again'] } }, text: `Vers le soir, on entend des voix, du côté de l'échalier. Ce sont des gens de Port-Lanterne, en habits d'il y a vingt ans, qui ferment mal. Ils ont reçu la carte. Ils demandent s'il y aura du poisson.` },
      { when: { chose: { 'noce.tale3': ['keep'] } }, text: `Blandine a ouvert la malle. Il y a une carte devant chaque assiette vide, et sur la première on lit : Maman.` },
      { when: { chose: { 'noce.tale7': ['keep'] } }, text: `"Je le savais, papa", dit Blandine en passant, sans s'arrêter. "Depuis le troisième tour." Séraphin ouvre la bouche. "Tu étais si content quand tu disais : encore un", dit-elle.` },
    ],
    echo: {
      'coast.town.folk0': {
        marry: [`"La petite Blandine s'est mariée", dit Sila. "Il lui a fallu vingt ans pour faire le tour. J'ai recompté mes filets. Pour une fois, il y en avait un de plus."`],
        walk: [`"Ils passent sur la grève, le soir", dit Sila. "Ils marchent. On leur demande la date. Ils disent : pas tout de suite. Et ils ont l'air de bien s'amuser."`],
        lend: [`"C'est la demoiselle d'honneur qui s'est mariée", dit Sila. "Avec la noce d'une autre. J'ai dit que cela ne se faisait pas. J'ai dansé jusqu'à trois heures."`],
      },
      'moor.town.folk0': {
        marry: [`"Aurélien est rentré avec sa femme", dit Senn. "Le troupeau l'a reconnu. Pas moi. Le troupeau, tout de suite."`],
        walk: [`"Aurélien et sa... et Blandine", dit Senn. "Ils remontent la butte, ils la redescendent. Je leur ai demandé où ils allaient. Ils ont dit : nulle part. C'est nouveau, chez eux."`],
        lend: [`"Le petit Joachim a ouvert une boulangerie", dit Senn. "Sa femme porte les sacs de farine sous le bras, comme si de rien n'était. Elle dit que c'est léger."`],
      },
      'noce.pre.seraphin': {
        marry: [`"Je rentre avec eux", dit Séraphin. "Ils ont une chambre. Elle y avait mis ma tasse. Avant de partir. Il y a vingt ans." Il cherche son mouchoir.`],
        walk: [`"Ils tournent en rond", dit Séraphin, "et ce n'est même pas moi." Il a l'air fier.`],
        lend: [`"Elle est assise à table", dit Séraphin. "Elle m'a gardé la place d'à côté." Il ne bouge plus. Il a l'air très occupé à ne pas bouger.`],
      },
    } }),
];

// --- Who is where, and until when ---------------------------------------------------------------
// They leave a town while the traveller is busy with the other half: `from` and `until` are steps.
const until = (from, to) => ({ ...(from ? { after: after(from) } : {}), ...(to ? { gone: to === 10 ? { asked: 'noce.tale10' } : after(to) } : {}) });
const BRIDE = [['fen', 0, 2], ['coast', 2, 4], ['frost', 4, 6], ['ash', 6, 8], ['moor', 8, 10]], GROOM = [['peaks', 0, 3], ['dunes', 3, 5], ['wild', 5, 7], ['veil', 7, 9]];
const FULL = { blandine: `Blandine, mariée`, seraphin: `Séraphin, père de la mariée`, capucine: `Capucine, demoiselle d'honneur`, amedee: `Amédée, violoneux`, aurelien: `Aurélien, marié`, eustache: `Eustache, garçon d'honneur`, joachim: `Joachim, porteur de plats` };
const person = (place, who, x, y, text, more = {}) => ({ id: `noce.${place}.${who}`, x, y, type: 'townsfolk', glyph: 'N', name: place === 'pre' && ['blandine', 'aurelien'].includes(who) ? FULL[who].split(',')[0] : FULL[who], like: who, art: 'hero', text: [text].flat(), ...more });
const thing = (place, key, x, y, name, look, text, more = {}) => ({ id: `noce.${place}.${key}`, x, y, type: 'notice', glyph: '?', name, look: 'noce-' + look, text: [text].flat(), ...more });

const TALK = {
  fen: { at: { blandine: [28, 22], seraphin: [24, 23], capucine: [32, 22], amedee: [20, 22], gateau: [24, 21] },
    blandine: `Une mariée est debout au milieu de la place, très droite, un bouquet sec à la main. Sa traîne fait le tour du puits, et repart. Elle regarde la route, dans les deux sens.`,
    seraphin: `"Belle journée pour marcher", dit Séraphin. C'est un homme immense, avec une carte. Il la replie quand on s'approche.`, capucine: `Capucine tient le bout de la traîne. Elle le tient sans y penser, comme on tient une rampe.`,
    amedee: `Amédée joue une marche, très gaie. Elle s'arrête au milieu. Il recommence. "Je ne connais que la première moitié", dit-il. "La deuxième, c'est l'autre famille qui l'a."`,
    gateau: [`Une pièce montée, sur une brouette. Cinq étages. Elle a vingt ans. Elle est dure comme du plâtre, et elle sent encore la vanille.`, `Tout en haut, il y a deux petits mariés en sucre. Ils se tournent le dos. On a dû les remettre à l'envers, un jour de cahot.`] },
  peaks: { at: { aurelien: [28, 22], eustache: [24, 23], joachim: [32, 22], chaise: [22, 21] },
    aurelien: `Un marié attend sur la place, avec une grande barbe et une fleur sèche. "Vous n'auriez pas croisé une noce ?" demande-t-il. "L'autre moitié de celle-ci."`,
    eustache: `Eustache est le garçon d'honneur. Il porte une chaise sur le dos. "Ce n'est rien", dit-il avant qu'on demande.`, joachim: `Joachim porte deux plats couverts, un sur chaque bras. "Il ne faut pas les ouvrir", dit-il. "Cela fait longtemps."`,
    chaise: [`Une chaise de cuisine, en paille, posée bien droite à côté du chariot. Personne ne s'assied dessus. Personne ne passe devant sans la contourner.`] },
  coast: { at: { blandine: [14, 38], seraphin: [10, 38], capucine: [20, 37], amedee: [12, 43], gateau: [7, 42] },
    blandine: `Blandine s'est arrêtée au bord des vagues. Elle est née à trois cents pas d'ici. Elle regarde la mer comme on regarde une porte.`,
    seraphin: `"La maison ? Non, on n'y passe pas", dit Séraphin. "Cela ferait un détour." Il rougit.`, capucine: `La marée essaie de prendre la traîne. Capucine tire. Elles ont l'air de jouer à cela depuis longtemps.`,
    amedee: `Amédée joue pour les mouettes. Elles attendent la fin. Il n'y en a pas.`,
    gateau: [`Cinq étages. Un crabe habite au rez-de-chaussée. On lui a mis un petit rideau.`] },
  dunes: { at: { aurelien: [22, 86], eustache: [18, 85], joachim: [26, 84], chaise: [18, 82] },
    aurelien: `Aurélien se tient sur la pointe des pieds, une main au-dessus des yeux. Il a de la poussière jusque dans la fleur.`,
    eustache: `Eustache a planté la chaise dans le sable, face à la dune. Il s'est assis par terre, à côté.`, joachim: `"Vous avez du courrier ?" demande Joachim. Il a posé la question sans renverser un seul plat. "Non, comme cela. Pour savoir."`,
    chaise: [`La chaise de Mémé Eudoxie. Le sable a fait un petit tas sur l'assise. On dirait qu'il attend qu'on lui serve la soupe.`] },
  frost: { at: { blandine: [28, 24], seraphin: [24, 23], capucine: [32, 22], amedee: [20, 22], gateau: [24, 21] },
    blandine: `Blandine dort debout, contre un mur, le bouquet dans les bras. Elle bouge les pieds.`,
    seraphin: `"On n'est pas pressés", dit Séraphin en soufflant dans ses mains. "Avec la neige, il vaut mieux faire le tour. Le grand."`, capucine: `Capucine a déblayé la neige avec le bout de la traîne. C'est la première fois qu'elle sert à quelque chose, dit-elle.`,
    amedee: `Les cordes d'Amédée ont gelé. Il joue quand même. On entend la marche se casser en petits morceaux.`,
    gateau: [`Il reste trois étages et demi. On voit des traces de langue, très régulières. Elles font le tour. C'est du travail soigné.`] },
  wild: { at: { aurelien: [20, 77], eustache: [16, 78], joachim: [23, 75], chaise: [20, 80] },
    aurelien: `Aurélien montre un fil blanc, pris dans les ronces. "Elle est passée là", dit-il. "Il y a deux jours. Peut-être trois." Il remet le fil où il l'a trouvé.`,
    eustache: `"On est juste derrière", dit Eustache. "On est juste derrière depuis longtemps. C'est encourageant."`, joachim: `Joachim s'est assis pour écrire. Il a les deux plats sur les genoux, et la feuille par-dessus.`,
    chaise: [`Quelqu'un a noué un ruban au dossier de la chaise. Il est propre. On le change donc.`] },
  ash: { at: { blandine: [28, 22], seraphin: [24, 23], capucine: [32, 22], amedee: [20, 22], gateau: [24, 21] },
    blandine: `Blandine a de la cendre sur le voile. Elle ne la secoue plus. Elle regarde Séraphin, qui regarde ailleurs.`,
    seraphin: `"Encore un virage, et on y est", dit Séraphin. Il pose la main sur l'épaule d'Amédée, gentiment. C'est une très grande main.`, capucine: `La traîne est grise, maintenant. Capucine l'a retournée. L'autre côté est gris aussi.`,
    amedee: `Amédée joue la première moitié, et laisse un silence. Il écoute. "On ne sait jamais", dit-il.`,
    gateau: [`Trois étages et demi, sous une fine couche de cendre. De loin, on dirait du chocolat. Un enfant a essayé. On voit sa dent.`] },
  veil: { at: { aurelien: [38, 85], eustache: [34, 86], joachim: [36, 81], chaise: [30, 86] },
    aurelien: `Aurélien parle tout bas, à cause des échos. "Je ne voudrais pas laisser traîner quelque chose", dit-il.`,
    eustache: `Eustache tient la main devant sa bouche. Un écho lui répète, depuis une heure, une plaisanterie qui n'était pas bonne.`, joachim: `Joachim a découvert qu'on entend, ici, les gens d'il y a longtemps. Il écoute s'il y a une petite fille qui chante faux.`,
    chaise: [`Dans la brume, on jurerait que quelqu'un est assis. On s'approche. Non. Mais le coussin est creux.`] },
  moor: { at: { blandine: [27, 82], seraphin: [22, 81], capucine: [32, 80], amedee: [20, 85], gateau: [26, 78] },
    blandine: `Blandine a sa carte ouverte à l'envers, à l'endroit, puis de nouveau à l'envers. "Il y a un endroit où l'on n'est jamais passés", dit-elle. "Juste au milieu. Comment ai-je fait pour ne pas le voir ?"`,
    seraphin: `Séraphin marche derrière, maintenant. Il regarde les épaules de sa fille. "Elle lit bien la carte", dit-il. "Je ne savais pas qu'elle savait."`, capucine: `Capucine remue l'épaule gauche. Elle la remue encore. Elle n'y croit pas.`,
    amedee: `Amédée a la musique de Joachim entre les dents. Il joue les deux moitiés, séparément. "Je ne les mets pas ensemble", dit-il. "Ce n'est pas à moi."`,
    gateau: [`Trois étages. Les deux petits mariés en sucre sont de profil, à présent. Personne n'y a touché.`] },
};
// Remembered by people as they go: the last word one had with them.
const RECALL = {
  'coast.capucine': [{ when: { asked: 'noce.tale2' }, text: `"Nous sommes en face", lit Capucine, en suivant du doigt. L'encre a coulé. "Il écrit comme s'il avait les mains pleines", dit-elle.` }],
  'dunes.joachim': [{ when: after(3), text: `Il regarde longtemps le petit bonhomme, de l'autre côté du trait. "Il a deux plats", dit-il. "Comment sait-elle que j'ai deux plats ?"` }],
  'dunes.aurelien': [{ when: { chose: { 'noce.tale2': ['string'] } }, text: `Il touche sa chemise, là où pend l'anneau. Il vérifie dix fois par heure.` }, { when: { chose: { 'noce.tale2': ['open'] } }, text: `Il fait tourner l'anneau autour de son doigt. Il s'arrête toujours sur le petit trait rouge.` }],
  'frost.blandine': [{ when: { chose: { 'noce.tale3': ['again'] } }, text: `Elle marmonne des noms, en dormant. Trente-deux. À la fin, elle ajoute : "Et du poisson."` }, { when: { chose: { 'noce.tale3': ['keep'] } }, text: `Elle a dans la main une carte sans nom. Elle ne la lâche pas en dormant.` }],
  'wild.eustache': [{ when: { chose: { 'noce.tale4': ['carry'] } }, text: `Il porte toujours la chaise. "J'ai essayé de la poser", dit-il. "Je tombe en avant."` }, { when: { chose: { 'noce.tale4': ['sit'] } }, text: `"C'est mon tour jusqu'à midi", dit-il en montrant la chaise. Ils ont fait un tableau.` }],
  'ash.capucine': [{ when: { chose: { 'noce.tale5': ['rest'] } }, text: `Elle vous montre ses souliers. Elle a couru, ce matin, jusqu'à la porte de la ville. "Pour voir", dit-elle.` }, { when: { chose: { 'noce.tale5': ['hold'] } }, text: `"Blandine a pris un coin", dit-elle. "Je ne lui avais rien demandé. C'est vous ?"` }],
  'moor.seraphin': [{ when: { chose: { 'noce.tale7': ['keep'] } }, text: `Il vous fait un tout petit signe de tête, comme on se salue entre voleurs.` }, { when: { chose: { 'noce.tale7': ['self', 'tell'] } }, text: `"Elle me tient toujours le bras", dit-il. "Je croyais qu'elle ne voudrait plus."` }],
  'moor.blandine': [{ when: { chose: { 'noce.tale8': ['both', 'his'] } }, text: `"Il a eu peur ?" demande-t-elle, d'un air dégagé. "De moi ?" Elle a l'air ravie. "Moi aussi. Ne le lui dites pas. Enfin, si."` }],
  'veil.joachim': [{ when: { chose: { 'noce.tale5': ['rest', 'hold'] } }, text: `"Elle écrit que l'épaule va mieux", dit-il. "Elle écrit que c'est grâce à vous. Merci." Il vous donne le meilleur des deux plats. Il est vide, mais c'est le meilleur.` }],
};

const half = (list, place) => list.find(([id]) => id === place);
function camp([place, from, to]) {
  const { at, ...said } = TALK[place], time = until(from, to);
  return Object.entries(at).map(([key, [x, y]]) => (key === 'gateau' ? thing(place, key, x, y, `La pièce montée`, 'gateau', said[key], time) : key === 'chaise' ? thing(place, key, x, y, `La chaise de Mémé Eudoxie`, 'chaise', said[key], time)
    : person(place, key, x, y, said[key], { ...time, ...(RECALL[`${place}.${key}`] ? { recall: RECALL[`${place}.${key}`] } : {}) })));
}
const bell = (key, x, y, name, tint, text) => thing('wild', 'cloche-' + key, x, y, name, 'cloche', text, { verb: 'Faire tinter :', row: 'noce.tale6', tint, after: { asked: 'noce.tale6' } });
const bottle = (key, x, y, text) => thing('coast', 'bouteille-' + key, x, y, `Une bouteille dans le sable`, 'bouteille', text, { verb: 'Creuser :', buried: 'noce.tale3', after: { asked: 'noce.tale3' } });
const foe = (id, place, x, y, name, level, more) => ({ id: `noce.${place}.${id}`, x, y, type: 'enemy', glyph: 'G', name: `${name} niv. ${level}`, enemy: 'noce.' + id, minor: { name, level, brute: true, xp: 0, gold: level * 3 }, ...more });

const REST = {
  'fen.town': camp(half(BRIDE, 'fen')), 'peaks.town': camp(half(GROOM, 'peaks')),
  'coast.wild': [...camp(half(BRIDE, 'coast')),
    bottle('nord', 26, 12, [`La cire est intacte. Dedans, onze petites cartes roulées serré. "Oui." "Oui, avec joie." "Oui, si le bateau rentre."`, `La dernière dit : "Oui. Y aura-t-il du poisson ?"`]),
    bottle('est', 51, 40, [`Celle-ci a voyagé. Il y a des coquillages dessus, et une adresse en trois langues. Quinze réponses. "Nous serons sur le quai dès le matin, en habit."`, `Au dos, quelqu'un a ajouté plus tard, au crayon : "Nous y retournerons demain."`]),
    bottle('sud', 40, 59, [`La plus petite. Quinze cartes. Il y en a une sans nom, d'une écriture très appliquée : "Je viendrai aussi. Je suis ta mère, mais je préfère prévenir."`])],
  'dunes.wild': [...camp(half(GROOM, 'dunes')),
    thing('dunes', 'mirage', 50, 50, `La noce qui tremble`, 'mirage', [`Il n'y a que du sable, et un air qui ne tient pas en place. Il faudrait arriver plus vite.`], { race: 'noce.tale4', after: { during: 'noce.tale4' },
      won: [`Vous y êtes. La table est là, et les verres, et vingt invités très élégants, qui sont transparents. "Restez", dit une vieille dame assise au bout. Elle tape sur la table avec sa cuillère. "Dites-leur de manger. Ils ne mangent pas assez."`, `Vous tendez la main. Il n'y a plus que du sable. Dessus, une trace blanche, large comme un drap, passe et s'en va vers le nord. Vous la touchez : c'est de la dentelle.`] })],
  'frost.town': camp(half(BRIDE, 'frost')),
  'frost.wild': [foe('gourmande', 'frost', 40, 53, `La Gourmande`, 24, { after: { asked: 'noce.tale5' }, hold: 5,
    wait: [`Elle se lèche les babines. La Gourmande sera rassasiée`, `La Gourmande sera rassasiée`, `Elle regarde le gâteau. Elle soupire.`],
    says: [`Elle ne grogne pas. Elle renifle. Cela sent la vanille jusqu'ici.`, `Elle tourne autour de vous, et donne un coup de langue à votre manche, au cas où.`, `Son ventre fait un bruit de charrette.`, `Elle s'assied. Elle vous regarde comme on regarde quelqu'un qui tient l'assiette.`],
    dawn: `Vous lui lancez une rose en sucre. Elle l'attrape au vol, la pose dans la neige, et la garde. Elle ne la mange pas. Elle n'avait jamais rien eu à elle.` })],
  'wild.wild': [...camp(half(GROOM, 'wild')),
    thing('wild', 'ecorce', 27, 81, `L'écorce de Mémé Eudoxie`, 'ecorce', [`C'est gravé à la pointe du couteau, d'une main qui n'avait pas de temps à perdre.`, `"D'abord la petite, pour appeler les enfants. Puis la fêlée, elle fait ce qu'elle peut. Puis la grande, pour les sourds. Et la muette pour finir. Il faut laisser la place à l'autre famille. E."`], { after: { asked: 'noce.tale6' } }),
    bell('petite', 14, 81, `La petite clochette`, [1, 0.86, 0.4], [`Une note claire, toute seule. On a envie de se laver les mains et de passer à table.`]), bell('felee', 12, 77, `La clochette fêlée`, [0.9, 0.55, 0.35], [`Elle fait "clac", puis, un peu après, "ting". Elle fait ce qu'elle peut.`]),
    bell('grande', 27, 77, `La grande clochette`, [1, 0.72, 0.3], [`Le son descend dans les racines, et revient par les pieds.`]), bell('muette', 20, 83, `La clochette muette`, [0.7, 0.8, 0.95], [`Elle bouge, et il n'en sort rien. Il manque le battant. Quelqu'un l'a ôté, avec soin.`])],
  'ash.town': [...camp(half(BRIDE, 'ash')), thing('ash', 'borne', 5, 17, `Une borne usée`, 'borne', [`Une borne de pierre. Quelqu'un y a fait une encoche au couteau, à hauteur de main. Une main haute. Il y en a sept.`, `Sous la septième, tout petit : "Encore un, et on y est. S."`], { after: { asked: 'noce.tale7' } })],
  'veil.wild': [...camp(half(GROOM, 'veil')),
    thing('veil', 'echo-lui', 9, 42, `Un écho resté là`, 'echo', [`Une voix de garçon, essoufflée d'avoir trop marché le premier jour. "Un vieux monsieur m'a dit que l'eau écoute. Alors voilà. Je la vois demain. Je suis content. Je suis très content."`, `Un silence. "Est-ce que ce serait possible... pas tout de suite ? Juste une nuit. On ne va qu'une fois vers quelqu'un."`], { verb: 'Écouter :', after: { asked: 'noce.tale8' } }),
    thing('veil', 'echo-elle', 63, 25, `Un écho dans un livre`, 'echo', [`Une voix de fille, tout bas, pour ne pas réveiller son père. "J'ai hâte. Mais ce soir, c'est le soir d'avant. Il n'y en a qu'un. Demain je serai mariée, et ce soir je vais me marier. Je préfère ce soir."`, `"Est-ce que cela peut durer un peu ?" Et une autre voix, très polie, qui n'est à personne : "Vous aussi ? Oui. Bien sûr."`], { verb: 'Écouter :', after: { asked: 'noce.tale8' } })],
  'moor.wild': [...camp(half(BRIDE, 'moor')), foe('traine', 'moor', 45, 82, `La Traîne`, 37, { after: { asked: 'noce.tale9' }, hold: 8,
    wait: [`Elle tourne autour de vous, blanche, sans fin. La Traîne sera pliée`, `La Traîne sera pliée`, `Elle n'a presque plus de plis.`],
    says: [`Elle se dresse. Il n'y a personne dedans.`, `"On marche bien, comme cela", dit la Traîne. Elle a une voix de tissu qu'on froisse.`, `"Un peu plus loin. Il fait beau. Ils ne se sont jamais disputés, vous savez. Pas une fois."`, `"Vous voulez qu'ils arrivent. Et après ?"`, `"Après, on danse. Et puis on range."`, `"Moi, après la noce, on me plie. On me met dans une malle, avec de la lavande. Pour toujours."`, `Elle s'arrête. Elle regarde vos mains. "Vous le feriez doucement ?"`],
    dawn: `Elle se laisse tomber, d'un coup, sur toute la lande. Alors vous prenez un coin, et vous pliez. Bord à bord, puis encore bord à bord. Cela prend jusqu'au soir. Elle ne bouge plus. Au dernier pli, elle dit : "C'était une belle promenade."` })],
  crossroads: [{ id: 'crossroads.echalier', x: 61, y: 14, type: 'portal', glyph: '>', name: `Le Pré du milieu`, to: 'noce.pre', tx: 28, ty: 29, after: after(9) }],
};
// What fights stands with the creatures of the country, the rest beside its people.
export function layNoce(world) { for (const [id, list] of Object.entries(REST)) { world[id].entities?.push(...list.filter(e => e.type === 'enemy')); (world[id].crew ??= []).push(...list.filter(e => e.type !== 'enemy')); } }
/** Every road the two halves take, for the tests. */
export const ROUTES = { BRIDE, GROOM };

// --- The meadow in the middle ----------------------------------------------------------------------
// A road that goes round, two more that cut across it, and a sign where they meet. A sign stands in
// the middle, beside its crossing. Directions: 0 north, 1 east, 2 south, 3 west.
export const TURN = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const ROUND = { left: 15, right: 41, top: 9, bottom: 23 }, ACROSS = [24, 32];
const { left, right, top, bottom } = ROUND;
export const onRoad = (x, y) => x >= left && x <= right && y >= top && y <= bottom && (x === left || x === right || y === top || y === bottom || ACROSS.includes(x));
export const SIGNS = [
  { id: 'noce.pre.panneau-nw', at: [24, 9], stand: [26, 11], ways: [1, 2, 3], first: 1 }, { id: 'noce.pre.panneau-ne', at: [32, 9], stand: [30, 11], ways: [1, 2, 3], first: 1 },
  { id: 'noce.pre.panneau-se', at: [32, 23], stand: [30, 21], ways: [3, 0, 1], first: 3 }, { id: 'noce.pre.panneau-sw', at: [24, 23], stand: [26, 21], ways: [3, 0, 1], first: 3 },
];
const MET = 'trial:noce.tale10', met = { told: [MET] }, ended = (...ways) => ({ chose: { 'noce.tale11': ways } });
// Those of other tales who come to the feast, once theirs is told.
const guest = (key, x, y, name, like, tale, text) => ({ id: 'noce.pre.' + key, x, y, type: 'townsfolk', glyph: 'N', name, like, art: 'hero', text: [text].flat(), after: { finished: ['noce.tale10', tale] } });

export function buildMeadow() {
  const W = 57, H = 33, grid = value => Array.from({ length: H }, () => Array(W).fill(value)), tiles = grid(','), colors = grid('grass'), blocked = grid(false), flora = [];
  let key = 1; const plant = (kind, x, y, wide = 1.3) => { blocked[y][x] = true; flora.push({ x: x + 0.5, z: y + 0.5, kind, wide, key: key++, cells: [[x, y]] }); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < 3 || y < 3 || x > W - 4 || y > H - 3) blocked[y][x] = true;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (onRoad(x, y) || x === 28 && y > bottom && y < H - 2) { tiles[y][x] = ':'; colors[y][x] = 'path'; }
  // A hedge all round, thick, with oaks in the corners: from outside nobody ever saw there was a meadow.
  for (let x = 2; x < W - 2; x += 2) { plant('bush', x, 2, 1.9); if (Math.abs(x - 28) > 2) plant('bush', x, H - 3, 1.9); }
  for (let y = 4; y < H - 3; y += 2) { plant('bush', 2, y, 1.9); plant('bush', W - 3, y, 1.9); }
  for (const [x, y, wide] of [[6, 6, 3], [50, 6, 3], [6, 26, 2.8], [50, 27, 3], [9, 15, 2.6], [47, 16, 2.6]]) plant('oak', x, y, wide);
  for (const [kind, x, y] of [['bush', 19, 5], ['rock', 37, 5], ['bush', 12, 28], ['rock', 45, 28], ['bush', 44, 11]]) plant(kind, x, y);
  const entities = [
    { id: 'noce.pre.out', x: 28, y: 30, type: 'portal', glyph: '<', name: 'Carrefour des Veilleurs', to: 'crossroads', tx: 59, ty: 14 },
    person('pre', 'capucine', 25, 28, `Capucine est montée sur l'échalier, pour mieux voir. "Je ne tiens plus rien", dit-elle. "Je ne sais pas où mettre mes bras."`, { gone: { finished: ['noce.tale10'] } }),
    ...SIGNS.map(({ id, stand: [x, y] }) => thing('pre', id.split('.')[2], x, y, `Un panneau`, 'panneau', [`Un panneau de bois, sur un pivot bien graissé. Il indique une direction. Il a l'air sûr de lui.`], { trial: 'noce.tale10', verb: 'Tourner :', gone: met })),
    // Once they have met.
    thing('pre', 'arche', 28, 12, `L'arche`, 'arche', [`Deux perches, une corde, des fleurs de haie. On a dû la monter en dix minutes. Elle tient. Les choses montées en dix minutes tiennent très bien, parfois.`], { after: met }),
    person('pre', 'blandine', 27, 14, [`Blandine est debout sous l'arche. La carte est pliée dans sa ceinture. Elle n'en a plus besoin. Elle y pense encore.`], { after: met, gone: ended('walk', 'lend') }),
    person('pre', 'blandine', 18, 15, [`Blandine marche. Personne ne la suit. Quelqu'un est à côté.`], { after: ended('walk') }), person('pre', 'blandine', 30, 19, [`Blandine est assise. Elle a ôté ses souliers sous la table.`], { after: ended('lend') }),
    person('pre', 'aurelien', 29, 14, [`Aurélien a boutonné sa veste. Elle tire un peu. Il respire par petites fois.`], { after: met, gone: ended('walk', 'lend') }),
    person('pre', 'aurelien', 18, 17, [`"On ne va nulle part", dit Aurélien. "C'est formidable. J'avais oublié qu'on pouvait."`], { after: ended('walk') }), person('pre', 'aurelien', 32, 19, [`"Le petit s'est marié", dit Aurélien. "Je lui ai appris à nouer ses lacets. C'était avant-hier."`], { after: ended('lend') }),
    person('pre', 'seraphin', 21, 13, [`Séraphin est assis sur une souche. Même assis, il est grand.`], { after: met }),
    person('pre', 'amedee', 35, 12, [`Amédée a fini par la jouer en entier. Il la joue encore. Il ne s'en remet pas.`], { after: after(11) }), person('pre', 'amedee', 35, 12, [`Amédée a levé son archet. Il attend. "Dites oui, dites non", souffle-t-il, "mais j'ai une crampe."`], { after: met, gone: after(11) }),
    person('pre', 'eustache', 23, 19, [`Eustache a encore la chaise sur le dos. Il cherche des yeux où est la place d'honneur. "Cela dépend de ce qu'ils décident", dit-il.`], { after: met, gone: after(11) }),
    person('pre', 'eustache', 23, 19, [`"On l'a posée", dit Eustache en montrant la chaise. Il regarde sa main vide. "Je crois que je vais m'asseoir par terre, à côté. Par habitude."`], { after: after(11) }),
    { ...person('pre', 'cap-fete', 36, 16, [`"Il n'aime pas le persil non plus", vous dit Capucine à l'oreille. C'est manifestement très grave.`], { after: after(10), gone: ended('lend') }), name: FULL.capucine, like: 'capucine' },
    { ...person('pre', 'joa-fete', 38, 16, [`Joachim a posé ses plats. Il les a ouverts. Il n'y avait rien dedans depuis des années. "Je ne voulais pas inquiéter", dit-il.`], { after: after(10), gone: ended('lend') }), name: FULL.joachim, like: 'joachim' },
    { ...person('pre', 'cap-mariee', 27, 14, [`Capucine porte la couronne de travers. Elle a les deux bras libres. Elle s'en sert.`], { after: ended('lend') }), name: `Capucine`, like: 'capucine-mariee' },
    { ...person('pre', 'joa-marie', 29, 14, [`"J'avais préparé des choses à dire", dit Joachim. "Elles sont dans les lettres. Elle les sait par cœur. C'est embêtant."`], { after: ended('lend') }), name: `Joachim`, like: 'joachim' },
    thing('pre', 'table', 28, 20, `La table de la noce`, 'table', [`Une nappe, deux familles, des assiettes qui ne vont pas ensemble. On n'a plus que onze fourchettes. Les gens se les passent, et cela fait des conversations.`], { after: met, wide: 2.4 }),
    thing('pre', 'gateau', 34, 20, `La pièce montée`, 'gateau', [`Trois étages. En haut, les deux petits mariés en sucre se regardent. Personne n'y a touché, on vous l'assure.`], { after: met }),
    thing('pre', 'chaise', 22, 21, `La chaise de Mémé Eudoxie`, 'chaise', [`On l'a mise à la place d'honneur, un peu de côté, pour qu'elle voie tout le monde. Il y a une cuillère posée dessus.`], { after: after(11) }),
    thing('pre', 'flaque', 10, 20, `Une flaque qui parle`, 'flaque', [`Quelqu'un s'est penché ici, il y a longtemps, et l'eau a gardé sa voix. Une voix très polie. C'est Kovak.`, `"Ils ont demandé tous les deux, le même soir, sans se le dire. Pas tout de suite. J'ai trouvé cela très beau. J'ai cru que c'était cela, un mariage."`, `Un temps. "Je peux leur rendre, s'ils veulent. Mais ils ne m'ont rien donné. Ils m'ont seulement demandé d'attendre. Personne ne me demande jamais d'attendre."`], { verb: 'Écouter :', after: { asked: 'noce.tale11' } }),
    guest('lazare', 20, 25, `Lazare, vieux fondeur`, 'peaks.folk-lazare', 'peaks.tale5', [`Lazare a apporté une clochette, grosse comme une noix. "Je n'ai rien gravé dessus", dit-il. "Qu'ils décident. On a le temps."`]),
    guest('nolwenn', 31, 25, `Nolwenn Morvan, soupière`, 'coast.folk-nolwenn', 'coast.tale5', [`"J'ai fait de la soupe pour quarante", dit Nolwenn. "On m'a dit onze. J'ai compris quarante."`]),
    guest('selim', 36, 25, `Selim, marchand d'ombre`, 'dunes.folk-selim', 'dunes.tale5', [`"J'avais dit que je viendrais avant la nuit", dit Selim. Il montre le ciel, tout fier. "Regardez."`]),
    guest('solveig', 12, 12, `Solveig, éleveuse de rennes`, 'frost.folk-solveig', 'frost.tale5', [`"On est venus dans le même traîneau, mon frère et moi", dit Solveig. "Il est parti voir le gâteau. Nous nous parlons. Un peu trop, même."`]),
    guest('lilou', 40, 26, `Lilou`, 'wild.folk-lilou', 'wild.tale5', [`"J'ai compté jusqu'à cent pour les laisser arriver", dit Lilou. "Ils sont nuls. Il fallait vingt ans, eux."`]),
  ];
  return { id: 'noce.pre', name: 'Le Pré du milieu', subtitle: 'Où l\'on se croise', width: W, height: H, large: true, open: true, safe: true, overview: 34, plain: true, theme: 'valombre', chapter: 'LES DEUX NOCES', noce: true, levels: '34 à 37', entry: [28, 28], tiles, colors, blocked, entities: entities.filter(e => e.type !== 'townsfolk'), crew: entities.filter(e => e.type === 'townsfolk'), flora,
    partAt: () => ({ name: 'Le Pré du milieu', levels: '34 à 37' }), lightPoints: [[28, 12], [28, 20], [20, 16], [36, 16]].map(([x, y]) => ({ x, y, r: 12, power: 0.6, color: [1.5, 1.2, 0.75] })) };
}

/** The two creatures, made from those of their country. */
export const noceEnemies = ENEMIES => ({
  'noce.gourmande': { ...ENEMIES['frost.foe0'], name: 'La Gourmande', pattern: ['attack', 'attack', 'heavy'], element: 'eau' },
  'noce.traine': { ...ENEMIES['moor.foe0'], name: 'La Traîne', pattern: ['attack', 'bind', 'attack', 'heavy', 'bind'], element: 'air' },
});
export const NOCE_BESTIARY = [
  { id: 'noce.gourmande', name: 'La Gourmande', region: 'La Couronne de givre', kind: 'Creature', text: `Elle a suivi une odeur de vanille par-dessus trois cols. Elle ne veut de mal à personne. Elle veut une part.`, tactic: `Deux coups de langue, puis elle s'appuie de tout son poids : gardez au troisième. Au bout de cinq tours, elle s'assied.`, weak: 'Feu' },
  { id: 'noce.traine', name: 'La Traîne', region: 'Les Hautes-Landes', kind: 'Creature', text: `Un mètre de dentelle, au départ. Vingt ans plus tard, dix-neuf lieues. Elle ne voulait pas que la promenade finisse. Après la noce, on plie la traîne.`, tactic: `Elle vous enroule, puis elle serre. Gardez après chaque nœud. Au bout de huit tours, elle se laisse plier.`, weak: 'Feu' },
];

/** Between two steps: where one is awaited. Nothing before the first is done, nor once all is over. */
export function noceNext(game) {
  const { accepted, completed } = game.townQuests, quest = NOCE_QUESTS.find(one => !completed.includes(one.id));
  return !quest || quest.tale === 1 || accepted.includes(quest.id) ? null : { name: NOCE_NAME, step: quest.tale, of: NOCE_QUESTS.length, where: quest.where };
}
