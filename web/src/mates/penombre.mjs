// Pénombre is a shadow. She is looking for whoever she belongs to.
import { stepOf, sight, person, during, foe, read, heard } from './kit.mjs';

const step = stepOf('penombre', 'lune.town', `Auprès de Pénombre, sur la route ou à Belle-Étoile.`);

export const PENOMBRE = {
  id: 'penombre', name: `Pénombre`, title: `Pénombre, une ombre sans personne`, trade: `Une ombre, sans personne au bout`, tale: `Sans personne au bout`, area: 'lune.town', at: [42, 20], level: 87, color: '#8a7ad0',
  text: [`Il y a une ombre, debout contre un mur. Vous cherchez à qui elle est. Il n'y a personne.`, `"Pardon", dit l'ombre. "Je croyais que vous étiez quelqu'un. Enfin, quelqu'un à moi." Elle penche la tête. "Vous n'avez pas de reflet", remarque-t-elle. "Moi, je n'ai pas de reste."`],
  ask: `"Venez. À deux, on fera presque une personne."`,
  joined: [`Elle se décolle du mur. Cela fait un bruit de papier de soie. Elle est mince comme un soir, avec deux yeux clairs à la place des yeux.`, `"Je marche derrière le matin, et devant l'après-midi", dit Pénombre. "À midi, ne me cherchez pas. Je suis sous vos pieds, et j'ai horreur de cela."`],
  back: [`"Vous êtes parti, et votre ombre est restée polie", dit Pénombre. "Elle vous cherchait. Je lui ai tenu compagnie."`], leave: [`"Je rentre avant qu'il fasse trop jour", dit Pénombre. Elle s'allonge le long d'un mur, et le mur a l'air moins seul.`],
  home: [`Pénombre est étendue sur les pavés, à l'endroit exact où quelqu'un pourrait se tenir debout.`, `"J'essaie des places", dit-elle. "Celle-ci est à un réverbère. Il est gentil, mais il ne va jamais nulle part."`],
  road: [`"Votre ombre boite un peu, le soir", dit Pénombre. "Elle ne se plaint pas. Je vous le dis parce qu'elle ne le dira pas."`, `Pénombre marche sur le sol, sur un muret, sur un arbre, sans changer de pas. "C'est tout droit", explique-t-elle.`, `"Il va pleuvoir", dit Pénombre. "Je deviens floue."`],
  trait: { attack: 0.04 }, close: { hush: 0.08 },
  move: { name: `Par en dessous`, hit: 0.75, bleed: 3, texts: [`Pénombre passe sous leurs pieds, et se relève derrière eux.`, `Leur propre ombre se retourne. Elle a deux yeux clairs.`, `"Pardon", dit Pénombre. Il fait froid, d'un coup, dans leur dos.`] },
  boss: [`L'ombre du gardien est restée par terre. Pénombre s'accroupit et lui montre la sortie. "Elle ne savait pas qu'elle avait le droit", dit-elle.`, `"Il était très grand", dit Pénombre. "Mais il n'avait pas d'épaisseur. Je m'y connais."`, `Pénombre est étendue de tout son long. "Je ne suis pas blessée", dit-elle. "C'est ma forme naturelle."`],
  fall: [`Vous ouvrez les yeux à l'ombre. Il n'y a pas d'arbre. Il y a Pénombre, penchée, qui vous garde du soleil depuis l'aube.`, `"J'ai tenu votre place", dit Pénombre. "Exactement votre forme. Personne n'a vu que vous étiez tombé."`],
  guest: { gift: { elixir: 3 }, text: [`Il y avait une ombre de trop sur le mur, ce soir-là, assise à table, bien droite. On lui a mis un couvert. L'ombre de la cuillère a bougé.`, `"C'est très bon", a dit Pénombre. "J'ai pris l'ombre de la soupe. Il vous en reste."`], again: [`Le chat s'est couché dans un rond d'ombre, au milieu de la pièce, où il n'y avait rien pour en faire. Il ronronnait. L'ombre aussi.`] },

  talks: [
    { title: `La première chose`, text: [`"La première chose dont je me souviens, c'est d'un seuil", dit Pénombre. "J'étais couchée dessus. Il y avait une porte ouverte, derrière moi, avec de la lumière. Et devant, toute la route."`, `"Quelqu'un avait dit quelque chose. Je n'ai pas compris. J'étais une ombre, on ne nous parle pas, d'habitude. Le temps que je me retourne, la porte était fermée."`],
      ask: [{ label: `"Qu'est-ce qu'on vous avait dit ?"`, said: `"Deux ou trois mots. Cela finissait en i", dit-elle. "Parti, peut-être. Ou fini." Elle devient un peu plus pâle. "J'ai pensé que c'était fini."`, warm: 4 }, { label: `"Vous auriez pu frapper."`, said: `Elle lève la main, et la pose sur une pierre. Elle passe à travers. "Je frappe tous les soirs", dit-elle. "Personne n'entend."`, warm: 3 }] },
    { title: `Ce que voient les ombres`, text: [`"On connaît les gens par le bas", dit Pénombre. "Les semelles, l'ourlet, ce qu'ils laissent tomber. On sait quand ils font demi-tour. On sait quand ils restent une heure devant une porte, sans entrer."`, `"Je suis passée sous beaucoup de monde. Ils ont tous peur d'être vus. Aucun n'a jamais regardé par terre."`],
      ask: [{ label: `Regarder par terre.`, said: `Votre ombre est là, à côté de la sienne. Pénombre lui fait un petit signe. La vôtre hésite, puis lève la main. Vous n'aviez pas bougé.`, warm: 5 }, { label: `"Et moi, je fais quoi, devant les portes ?"`, said: `"Vous frappez", dit-elle. "Deux coups. Et vous essuyez vos pieds avant. C'est pour cela que je suis venue."`, warm: 4 }] },
    { title: `Midi`, text: [`"Je n'aime pas midi", dit Pénombre. Il est minuit, elle en parle tout bas quand même. "On rétrécit. On rétrécit jusqu'aux chevilles. Il y a un moment, un tout petit moment, où l'on n'est plus rien."`, `"Les autres s'en moquent, elles ont quelqu'un sur qui se refermer. Moi, à midi, je m'accroche à une pierre."`],
      ask: [{ label: `"Accrochez-vous à moi."`, said: `Elle ne répond pas. Le lendemain, à midi, vous sentez un peu de frais autour des chevilles, comme une main d'enfant. À midi dix, plus rien. "Merci", dit une voix, derrière.`, warm: 5 }, { label: `"Il y a des arbres, à midi."`, said: `"Oui", dit-elle. "Mais à l'ombre d'un arbre, je ne sais plus où je commence. C'est reposant. Il ne faut pas en abuser."`, warm: 3 }] },
    { title: `Les choses que je garde`, text: [`"Je ramasse des histoires", dit Pénombre. "Je ne sais pas pourquoi. Depuis le début. Je vois quelque chose, et je me dis : il faudra que je raconte cela. Et je ne sais pas à qui."`, `Elle compte sur ses doigts, qui sont très longs, à cause du feu. "Le cerf qui jouait au ballon. La dame qui parlait à sa valise. Le train qui avançait d'une main par jour. J'en ai mille deux cents. C'est lourd, pour une ombre."`],
      ask: [{ label: `"Racontez-moi."`, said: `Elle raconte. Le feu descend, vous remettez du bois. Elle fait les personnages sur le mur, en grand, avec les bons chapeaux. Au matin, il en reste mille cent quatre-vingt-dix.`, warm: 5 }, { label: `"C'est peut-être pour cela qu'on vous a envoyée."`, said: `Elle devient toute nette, d'un coup, comme en plein soleil. "Envoyée", répète-t-elle. Elle ne dit plus rien jusqu'au jour. Elle essaie le mot, dans tous les sens.`, warm: 5 }] },
    { title: `L'épaisseur`, text: [`"Regardez", dit Pénombre. Elle met la main devant le feu. Il y a une ombre, sur le mur, derrière. Une ombre à elle.`, `"Je n'en avais pas", dit-elle. "Il faut être quelque chose, pour en avoir une. Il faut arrêter un peu la lumière." Elle bouge les doigts. L'autre bouge aussi, avec un léger retard, comme une petite sœur.`],
      ask: [{ label: `"Il faudra lui apprendre à marcher."`, said: `"Je lui dirai tout", dit Pénombre. "Les flaques, midi, les escaliers. Je lui dirai surtout de se retourner, quand on lui parle." Elle regarde sa petite ombre. Elle est très fière, et un peu inquiète. C'est une tête de parent.`, warm: 5 }, { label: `Mettre votre main à côté.`, said: `Il y a deux mains sur le mur, la vôtre et la sienne. On ne voit pas laquelle est à qui. Vous restez comme cela jusqu'à ce que le bras vous fasse mal. À elle aussi. "C'est donc cela", dit-elle, ravie. "Avoir mal au bras."`, warm: 5 }] },
  ],

  lands: {
    valombre: `"De belles ombres, bien nourries", dit Pénombre en regardant celles des chênes. "Elles font la sieste depuis cent ans."`,
    fen: `"L'eau garde les reflets, pas les ombres", dit Pénombre au bord du marais. "On se croise. On ne se parle pas beaucoup."`,
    peaks: `"L'ombre d'une montagne", dit Pénombre. "Il m'a fallu trois heures pour en faire le tour. Elle m'a dit : bonsoir, petite."`,
    coast: `Le phare tourne. Pénombre s'allonge, disparaît, s'allonge. "On dirait qu'on m'épelle", dit-elle.`,
    dunes: `"Trop de soleil", dit Pénombre. Elle s'est pliée en quatre dans votre poche. "Prévenez-moi quand ce sera le soir."`,
    frost: `"Sur la neige, je suis bleue", dit Pénombre. Elle tourne sur elle-même. "On ne m'avait rien dit."`,
    wild: `"On ne sait plus qui est l'ombre de qui, ici", dit Pénombre sous les géants. "Tout le monde s'est mis d'accord pour dormir."`,
    ash: `"La lumière vient d'en bas", dit Pénombre, gênée. "J'ai la tête à la place des pieds. Ne regardez pas."`,
    veil: `"Dans la brume, plus personne n'a d'ombre", dit Pénombre. "On nous donne un jour de congé."`,
    moor: `Les nuages passent sur la lande. "Ce sont les ombres des grands", dit Pénombre. "Celles-là voyagent. J'aurais aimé."`,
    gold: `Pénombre se couche dans les blés, et les blés ne plient pas. "C'est agréable", dit-elle. "Cela gratte, j'imagine."`,
    bone: `"Ils n'en ont plus", dit Pénombre devant les os. Elle s'étend à côté d'une grande côte, un moment, pour rendre service.`,
    spore: `"Une cave pleine de petites lumières", dit Pénombre. "J'ai onze ombres. Enfin, je suis onze. Il va falloir qu'on s'organise."`,
    rust: `"Chaque feuille a la sienne", dit Pénombre. "Elles tombent ensemble. Elles arrivent en même temps. Personne n'en parle jamais."`,
    reef: `"La mer avait une ombre énorme", dit Pénombre au milieu du sable. "Elle est restée. On marche dedans."`,
    hour: `"Leurs ombres aussi sont arrêtées", dit Pénombre. Elle s'agenouille près de l'une d'elles. "Celle-ci était en train de se retourner."`,
    quilt: `"On m'a proposé de me coudre à quelqu'un", dit Pénombre. "Une dame très gentille, avec un dé. J'ai dit que je préférais demander d'abord."`,
    ink: `"De l'encre", dit Pénombre. Elle y trempe un doigt. "C'est de l'ombre qui raconte quelque chose."`,
    feast: `Pénombre a trouvé une ombre à sa taille, au pied d'une carafe. Il a fallu une heure pour la retrouver dedans.`,
    mimic: `"Celles d'ici ne suivent pas tout à fait", dit Pénombre. "Elles saluent un peu avant. Elles ont hâte."`,
    lune: `"Sous la lune, on est plus douces", dit Pénombre. "Depuis qu'elle est par terre, on est surtout très longues."`,
    cache: `"Je suis très forte à ce jeu", dit Pénombre. "Personne ne m'a jamais trouvée. Je ne sais pas si l'on m'a cherchée."`,
    quai: `"Sur le quai, il y a deux ombres qui se tiennent par la main", dit Pénombre. "Les gens, eux, sont à dix pas l'un de l'autre. Ils devraient regarder par terre."`,
    murmure: `Pénombre ne dit rien. Puis : "Je connais ce seuil." Elle regarde les maisons, une à une. "Non", dit-elle. "Peut-être. Il faisait plus clair."`,
    rebours: `"Le soir vient avant midi", dit Pénombre. "On commence longue, et on finit longue. C'est beaucoup mieux organisé."`,
    housse: `"Sous une housse, il fait noir tout le temps", dit Pénombre. Elle en sort. "Il y a du monde, là-dessous. Ils attendent qu'on les ouvre."`,
    savoir: `"Ils disent que je suis une absence de lumière", raconte Pénombre. "J'ai demandé : une absence de qui ?"`,
    bravo: `On a donné à Pénombre le prix de la meilleure ombre. Celle du monsieur d'à côté a pleuré. Elle le lui a laissé.`,
    accord: `"Elles sont toutes du même côté, ici", dit Pénombre des ombres. "Même celles qui devraient être de l'autre."`,
    coque: `"On les a rembourrées", dit Pénombre. Elle appuie sur l'ombre d'un enfant. L'ombre rebondit.`,
    seuil: `Pénombre s'arrête sur chaque seuil. Elle s'y couche, une seconde, et se relève. "Pas celui-là", dit-elle.`,
    craie: `Quelqu'un a tracé Pénombre à la craie, pendant qu'elle dormait. Elle se relève. L'autre reste. "Bonjour", dit-elle au contour. "Tu as l'air d'avoir quelqu'un."`,
    franc: `"J'ai cru qu'elle m'avait jetée", dit Pénombre. Elle ne savait pas qu'elle allait dire elle. Vous non plus.`,
    appel: `"Elle n'a pas de nom, la mienne", dit Pénombre. "Je ne l'ai jamais appelée. Je la suivais."`,
    isle: `"De l'eau tout autour, et pas un arbre", dit Pénombre. "Je vais me mettre derrière vous. Ne bougez pas trop vite."`,
    court: `"Il est ce qu'on voit dans l'eau, et moi ce qu'on voit par terre", dit Pénombre devant la Cour. "On aurait pu se rencontrer. Il fallait que quelqu'un se penche."`,
  },
  recalls: [
    { key: 'rendre', when: { house: 'rendre' }, text: `"Jacquemine m'a mesurée", dit Pénombre. "Elle m'a dit : je vous rendrai. Elle a demandé à qui. On est restées très embêtées toutes les deux."` },
    { key: 'garder', when: { house: 'garder' }, text: `"Irénée a voulu me mettre une étiquette", dit Pénombre. "Elle a traversé. On l'a posée par terre, à côté. C'était très attentionné."` },
    { key: 'souffle', when: { house: 'souffle' }, text: `"Quand Violaine souffle sa lampe, je suis partout", dit Pénombre. "Elle me dit toujours bonsoir, après. Elle est la seule."` },
    { key: 'bete', when: { beast: true }, text: `"Votre bête me voit", dit Pénombre. "Les bêtes nous voient toutes. Celle-ci s'est couchée à côté de moi, pour ne pas me marcher dessus."` },
    { key: 'maison', when: { home: true }, text: `"Il y a une ombre, dans votre maison, sur le petit lit", dit Pénombre. "Elle est toute petite. Elle dort bien. Je n'ai pas fait de bruit."` },
    { key: 'act', when: { finished: ['act.tale6'] }, text: `"Alban est rentré", dit Pénombre. "Sa lampe faisait une ombre dans la rue, l'autre soir. Il y en avait deux, dans celle-là, une grande, et une sur ses épaules."` },
    { key: 'fete', when: { tale: 'fete' }, text: `"Onze bougies", dit Pénombre en repensant à l'anniversaire. "Quand elle les a soufflées, on était toutes là, d'un coup, tout autour de la table. On a chanté aussi. On ne vous l'a pas dit."` },
    { key: 'fin', when: { over: true }, text: `"Depuis que le matin est revenu, je bouge dans le bon sens", dit Pénombre. "Avant, j'attendais. Je croyais que c'était cela, être une ombre."` },
  ],
  idle: [`Pénombre passe sous une barrière que vous venez d'enjamber.`, `"Il faudra que je raconte cela", dit Pénombre devant un escargot qui traverse.`, `Pénombre s'est assise dans l'ombre de votre chapeau. Il n'est pas plus lourd.`, `"Celle-ci est à louer", dit Pénombre devant l'ombre d'une maison vide.`, `Un corbeau se pose. Son ombre aussi. Pénombre la salue, elle seulement.`, `Le soleil baisse. Pénombre grandit, elle vous dépasse, elle touche les arbres. "C'est mon heure", dit-elle. "J'ai l'air de quelqu'un."`, `Pénombre marche exactement dans vos pas. Elle vous corrige un pied, au passage.`, `"Chut", dit Pénombre. Il n'y avait pas de bruit. "Justement", dit-elle.`],
};

export const PENOMBRE_QUESTS = [
  step(1, `Essayages`, {
    offer: [`"J'ai pensé à une méthode", dit Pénombre. "Je m'allonge au pied de quelqu'un, et je vois si cela tombe bien. Comme pour une robe."`, `"J'en ai repéré trois, sans ombre, ou presque. Un épouvantail, dans le Ciel par terre. Un arbre mort, au pays du Cache-cache. Une valise, sur le Long Au revoir. On ne sait jamais. Je ne suis pas difficile."`],
    reminder: `Accompagner Pénombre à trois essayages : un épouvantail au Ciel par terre, un arbre au Grand Cache-cache, une valise au Long Au revoir.`,
    needs: [read('route.penombre.epouvantail', `L'épouvantail`), read('route.penombre.arbre', `L'arbre mort`), read('route.penombre.valise', `La valise`)],
    complete: [`"L'épouvantail était trop large, l'arbre trop immobile, et la valise trop carrée", dit Pénombre. Elle a une petite voix de fin de journée.`, `"Mais j'ai appris une chose. Chaque fois, je me suis couchée pareil : le dos un peu rond, un bras devant, comme si je tenais une bretelle. C'est un pli que j'ai. Je suis l'ombre de quelqu'un qui portait quelque chose."`],
    after: `Pénombre se tient droite, puis le dos un peu rond. "Je l'ai", dit-elle. "Le pli."` }),

  step(2, `Quelqu'un que la lumière traverse`, {
    offer: [`"Une ombre qui n'a pas de personne, c'est moi", dit Pénombre. "Alors il doit y avoir, quelque part, une personne qui n'a pas d'ombre. Cela se remarque."`, `"Mais les gens ne regardent pas par terre. Il faut demander à ceux qui attendent. Quand on attend, on finit par regarder ses pieds."`],
    reminder: `Interroger Suzanne (Belle-Étoile), Adèle (Tout-Près) et Edmond (Sur-le-Quai). Puis dire à Pénombre qui n'a pas d'ombre.`,
    hears: {
      'lune.town.folk0': [`"Sans ombre ?" dit Suzanne. "J'ai connu une colporteuse. Elle passait tous les ans, avec un sac grand comme une armoire. Elle s'asseyait, elle racontait ce qu'elle avait vu, et on oubliait de lui acheter quelque chose. La dernière fois, elle s'est assise sous la lampe. Et le mur derrière elle est resté blanc."`],
      'cache.town.folk0': [`"Une dame m'a acheté un ruban, enfin non, c'est elle qui m'en a donné un", dit Adèle. "Elle avait mal aux genoux. Elle m'a demandé si je connaissais un village où l'on ne fait pas de bruit. Elle disait : j'ai assez marché. J'ai quelqu'un qui marche pour moi."`],
      'quai.town.folk0': [`"Je l'ai fait monter dans la charrette de Plus-Bas", dit Edmond. "Une vieille dame, avec un grand sac vide. Je lui ai dit : vous n'avez rien oublié ? Elle a regardé par terre, à côté d'elle. Elle a dit : non, non. Je l'ai envoyée devant."`],
    },
    needs: [heard('penombre.tale2', 'lune.town.folk0', `Ce que Suzanne a vu sur le mur`), heard('penombre.tale2', 'cache.town.folk0', `Ce qu'on a dit à Adèle`), heard('penombre.tale2', 'quai.town.folk0', `Ce qu'Edmond a entendu`)],
    prompt: [`Pénombre s'est pliée dans l'angle d'un mur. On ne voit que ses deux yeux. "Alors ?" dit-elle. "Elle est morte ? C'est pour cela ? Ou elle m'a... Dites-le vite. À l'ombre, si possible."`],
    options: [
      { value: 'dead', label: `Elle est morte, et l'ombre est restée`, wrong: `"Elle a pris une charrette", dit Pénombre après un moment. "Les morts ne prennent pas la charrette de Plus-Bas. Il y a un supplément pour les bagages. Cherchons encore."` },
      { value: 'left', label: `Elle s'est débarrassée de son ombre`, wrong: `Pénombre pâlit tellement qu'on voit les briques à travers. "C'est ce que je croyais", dit-elle. "Mais on ne regarde pas à côté de soi, par terre, quand on a jeté quelque chose. Cherchons encore."` },
      { value: 'sent', label: `Elle ne pouvait plus marcher, et elle l'a envoyée devant`, line: [`"Envoyée", dit Pénombre.`, `Elle sort de l'angle. Elle a le dos un peu rond, un bras devant. "Ce n'était pas : fini", dit-elle. "Cela finissait en i. C'était : vas-y." Elle le répète. "Vas-y, toi. Elle m'a dit : vas-y, toi. Et moi, j'ai regardé la porte se fermer, et j'ai cru..."`, `Les ombres ne pleurent pas. Le mur, derrière elle, est tout de même un peu mouillé.`], reward: { gold: 900, xp: 20, item: 'elixir', count: 1 }, after: `"Vas-y, toi", dit Pénombre de temps en temps. Elle ne le dit jamais deux fois de la même façon.` },
    ],
    complete: [], after: `Pénombre marche devant, maintenant, même le matin.` }),

  step(3, `Le Plein Midi`, {
    offer: [`"Plus-Bas est de l'autre côté des Trois Bruits", dit Pénombre. "Mais il y a quelque chose, sur la route. Il est midi, là-bas. Depuis des mois. Un seul endroit, grand comme un champ. Les gens font le tour, ils disent que cela pique les yeux."`, `"Il m'attend. Il a horreur des choses qui restent. Il efface tout ce qui n'a pas de bord."`, `Elle se met derrière vous, puis elle réfléchit, et elle se met à côté. "Je voudrais arriver là-bas en entier", dit-elle.`],
    reminder: `Tenir face au Plein Midi, au Pays à voix basse, jusqu'à ce que le soir tombe.`, needs: [{ kind: 'defeated', id: 'penombre.midi', label: `Le Plein Midi a décliné` }],
    complete: [`Il est quatre heures, dans le champ. C'est une heure très douce. Pénombre est étendue de tout son long dans l'herbe, elle a au moins douze pas.`, `"Il avait peur du soir", dit-elle. "Il pensait qu'après lui, c'était la fin. Je lui ai raconté la suite. Il ne savait pas qu'il y avait des lampes."`],
    after: `"Le Plein Midi passe tous les jours, à présent", dit Pénombre. "Cinq minutes. On se dit bonjour. Je m'accroche à vous, et lui, il se dépêche."` }),

  step(4, `Raconte`, {
    offer: [`"C'est la troisième maison", dit Pénombre. "Je la reconnais par le bas. La marche est creusée à gauche, à cause de la canne."`, `Elle est très petite, il est presque midi, et elle ne fait rien pour s'accrocher. "J'ai mille deux cents histoires", dit-elle. "Je ne sais pas par laquelle commencer. Et si elle dormait ?"`],
    reminder: `Accompagner Pénombre chez Gertrude, à Plus-Bas. Puis revenir vers elle.`,
    hears: { 'route.gertrude': [`Une très vieille dame est assise sur une chaise, devant sa porte. Le soleil est derrière elle. Devant elle, sur le sol, il n'y a rien : l'ombre de la chaise, l'ombre de la canne, et entre les deux, de la lumière.`, `Elle ne lève pas la tête. Elle regarde par terre. "Tu en as mis, du temps", dit Gertrude.`, `Pénombre ne bouge plus. Puis elle s'allonge, tout doucement, à sa place. Cela tombe exactement bien. Le dos un peu rond, un bras devant. On dirait qu'on vient de finir un dessin.`, `"J'avais les genoux en morceaux", dit Gertrude. "Et je n'avais pas vu la lune. Ni les trains. Ni la mer qui part. Je me suis dit : elle a de bonnes jambes, elle, elle n'a jamais mal. Je t'ai dit : vas-y, toi. Et raconte." Elle tapote l'accoudoir. "Je tiens la chaise prête tous les soirs. Alors ?"`] },
    needs: [heard('penombre.tale4', 'route.gertrude', `La troisième maison`)],
    prompt: [`Elle a raconté jusqu'au soir. Gertrude riait, elle tapait de la canne, elle disait : "Un cerf ? Au ballon ?" Maintenant, la lampe est allumée. Pénombre se détache du mur et vient vers vous. "Elle dort", dit-elle. "Il en reste mille cent soixante. Je suis à ma place. C'est très confortable, d'avoir quelqu'un au bout. Et j'entends la route." Elle regarde le seuil. "Qu'est-ce que je fais, de mes pieds ?"`],
    options: [
      { value: 'night', label: `"Le jour sur la route, le soir sur le mur."`, line: [`"Le jour dehors, le soir ici", répète Pénombre. "C'est ce que font toutes les ombres. Je n'aurais jamais pensé à faire comme tout le monde."`, `Gertrude ouvre un œil. "Et ferme la porte", dit-elle. "Tout doucement. Que je sache que tu es sortie." Pénombre passe la main sur la poignée. Elle n'y arrive pas tout à fait. Mais la porte a grincé.`], reward: { gold: 1200, xp: 20, item: 'elixir', count: 3 }, after: `"Elle veut savoir la suite", dit Pénombre. "Tous les soirs. Il va falloir qu'il nous arrive des choses. Vous avez prévu quelque chose, aujourd'hui ?"` },
      { value: 'letters', label: `"Continuez. Et écrivez-lui sur le mur."`, line: [`Le soir suivant, à Plus-Bas, le mur de Gertrude s'est mis à bouger. Un cerf, un ballon, une valise, une vieille dame en train de rire. Il n'y avait personne devant la lampe.`, `"Elle fait les chapeaux de mieux en mieux", dit Gertrude aux voisins. Ils ont apporté leurs chaises. Depuis, il faut arriver tôt pour avoir une place.`], reward: { gold: 1200, xp: 20, item: 'elixir', count: 3 }, after: `"Je fais une séance à neuf heures", dit Pénombre. "Hier, il y avait vous, à la fin. Je vous ai fait un peu plus grand. Ils ont applaudi."` },
      { value: 'carry', label: `"Et si on emmenait Gertrude ?"`, line: [`Il y a une brouette, derrière la maison. Vous y mettez un coussin, une couverture, et Gertrude. Elle proteste, et elle dit : "Plus vite."`, `On est allés jusqu'à la colline. On voyait la gare, la lune par terre, et tout au fond, un bout de mer. Gertrude n'a rien dit pendant une heure. À côté d'elle, dans l'herbe, son ombre lui tenait la main. "Tu avais raison, pour la lune", dit-elle enfin. "Mais tu l'avais faite trop petite."`], reward: { gold: 1200, xp: 20, item: 'elixir', count: 3 }, after: `"Dimanche, elle veut voir le train", dit Pénombre. "Elle a graissé la brouette elle-même. À quatre-vingt-dix ans. J'étais accrochée derrière."` },
    ],
    complete: [], after: `Il y a quelqu'un au bout de Pénombre. On le voit à sa façon de se tenir.` }),
];

export const PENOMBRE_PLACES = [
  sight('penombre', 'epouvantail', 'lune.wild', 87, 95, `Un épouvantail à étoiles`, 'epouvantail', [`Un épouvantail, les bras grands ouverts, pour empêcher les étoiles de se poser sur les salades. Pénombre se couche à ses pieds, les bras grands ouverts.`, `Elle tient une minute. "Il fait cela toute la journée ?" demande-t-elle en se frottant les épaules. "Et personne ne vient dans ses bras. Ce n'est pas moi, c'est trop triste." Elle lui laisse une étoile sur la manche.`], during('penombre.tale1')),
  sight('penombre', 'arbre', 'cache.wild', 23, 21, `Un arbre mort`, 'arbre', [`Un arbre noir, au milieu de la neige sale. Son ombre est partie un hiver, avec les feuilles. Pénombre s'allonge contre le tronc, et pousse des doigts dans toutes les directions.`, `"On a de la visite", dit-elle au bout d'un moment. Un enfant s'est assis contre l'arbre, à l'ombre. Il ne lève pas la tête de son livre. Pénombre ne bouge plus. Elle reste jusqu'à la fin du chapitre.`], during('penombre.tale1')),
  sight('penombre', 'valise', 'quai.wild', 17, 7, `Une valise toute seule`, 'valise', [`Une valise attend, très droite, au milieu de la plaine. Pénombre se met derrière. Elle essaie d'être carrée. Elle a toujours un coude qui dépasse.`, `"Elle attend quelqu'un", chuchote Pénombre. "Je le sens d'ici. Elle est toute tendue." Elle se relève. "Elle n'a pas besoin d'une ombre. Elle a besoin d'une main." Vous la portez jusqu'au quai.`], during('penombre.tale1')),
  foe('penombre.midi', 'murmure.wild', 124, 157, `Le Plein Midi`, 'penombre.tale3', {
    wait: [`Il n'y a plus un seul coin sombre. Le Plein Midi aura décliné`, `Le Plein Midi aura décliné`, `Il y a une ligne grise au pied d'un caillou. Elle s'allonge.`],
    says: [`"Pas de détails", dit Le Plein Midi. Tout devient blanc, et plat. On ne sait plus où finit votre main.`, `"Rien derrière", dit-il. "Rien dessous. Tout doit être devant. C'est plus propre."`, `Pénombre est toute petite, à vos pieds. Elle vous tient la cheville. Elle ne lâche pas.`, `"Qu'est-ce qu'il y a, après moi ?" demande-t-il soudain. Il brûle plus fort, pour ne pas entendre la réponse.`, `"Après, il y a une heure", dit Pénombre. "Puis deux. Les gens sortent les chaises. On voit mieux les visages, quand on ne les voit pas tout à fait."`, `"Et moi ?" dit Le Plein Midi. Il a baissé d'un ton. L'herbe redevient verte. "Toi, tu reviens demain", dit Pénombre. "C'est même toi qu'on attend, pour manger."`],
    dawn: `Une ombre passe sur le champ. Ce n'est qu'un nuage. Le Plein Midi le regarde venir, il se raidit, et puis il ferme les yeux. Il est midi une. Il est midi dix. Les cailloux, les herbes, les gens retrouvent chacun la leur, comme des manteaux qu'on rend à la sortie. Quelque part, on met la table.` }),
  person('gertrude', 'murmure.town', 42, 20, `Gertrude, colporteuse à la retraite`, [`Une très vieille dame est assise devant sa porte, un sac vide à côté d'elle, et regarde par terre.`], { recall: [{ when: { chose: { 'penombre.tale4': ['night'] } }, text: [`"Elle rentre à neuf heures", dit-elle. "Je l'entends : la porte ne fait pas de bruit, et le mur devient intéressant."`] }, { when: { chose: { 'penombre.tale4': ['letters'] } }, text: [`"Restez pour la séance", dit-elle. "Mettez-vous au fond, vous avez un grand chapeau. C'est ce soir le cerf."`] }, { when: { chose: { 'penombre.tale4': ['carry'] } }, text: [`"Vous venez pour la brouette ?" demande-t-elle, pleine d'espoir. Elle a déjà son châle.`] }] }),
];
export const PENOMBRE_BEASTS = {
  foes: { 'penombre.midi': { from: 'murmure.foe0', name: `Le Plein Midi`, pattern: ['attack', 'gather', 'crush', 'attack', 'drain'], element: 'feu' } },
  pages: [{ id: 'penombre.midi', name: `Le Plein Midi`, region: `Le Pays à voix basse`, kind: 'Creature', text: `Un midi qui n'a pas voulu finir. Il efface tout ce qui n'a pas de bord : les ombres, les hésitations, les siestes.`, tactic: `Il est toujours à votre mesure. Tenez sept tours, le soir finit par venir. Gardez quand il prend son élan.`, weak: 'Eau' }],
};
