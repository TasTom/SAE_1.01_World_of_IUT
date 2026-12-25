// "Sifflez le traître": the great quest of the Far Lands. A company has played the same play for twenty
// years, and everybody hisses the man who plays the traitor. Eleven steps, six regions, two carts that
// take turns on the road, and a last page nobody ever performed. Same rules as noces.mjs (REGION_FORMAT.md,
// "Une quête de continent"). Pure data and one place, the theatre; its trial is in ordeals/confins.mjs.
const event = (name, label) => ({ kind: 'event', event: name, label });
const after = (...done) => ({ finished: done.map(n => 'confins.tale' + n) });

export const CONFINS_NAME = 'Sifflez le traître';
const step = (n, town, giver, name, where, rest) => ({ id: 'confins.tale' + n, tale: n, share: 'road', requires: n > 1 ? ['confins.tale' + (n - 1)] : [], town, giver: 'confins.' + giver, name, where, ...rest });
// What everybody says before leaving, so that one knows where the other cart is.
const NEXT = {
  bone: `"Le décor est parti devant, à Blanche-Halte", dit Cunégonde. "Placide l'emmène. Il paraît que le cheval a eu un malheur. Passez le voir, si c'est votre route."`,
  rust: `"Fanchon et Placide sont partis devant, par la Futaie rousse", dit Hilarion. "Elle a trouvé quelque chose dans les feuilles. Elle m'a écrit : ne dis rien à personne. Alors je vous le dis."`,
  olympe: `"Les acteurs jouent à Rousseval, au village", dit Fanchon. "Olympe veut une tempête. Quand elle veut quelque chose, on l'entend d'ici."`,
  hour: `"Il a pris la route de la Ville arrêtée", dit Cunégonde. "Il n'a jamais voulu y jouer. Les charrettes le suivent. Suivez les charrettes."`,
  drap: `Il descend la rue, vers les charrettes. À l'ouest de la maison, dans la petite cour, du linge pend à une corde. Il n'y a pas de vent, dans cette ville. Un drap bouge.`,
};

export const CONFINS_QUESTS = [
  step(1, 'gold.town', 'gold.cunegonde', `Un trou dans la pièce`, `La troupe de Cunégonde, sur la place de Grangeclaire.`, {
    offer: [`"Cunégonde, directrice. Théâtre en tous lieux et par tous les temps." Elle vous serre la main avec les deux siennes. "On joue La Reine et le Traître. Cinq actes. Vingt ans qu'on la joue. Tout le monde la connaît, et tout le monde revient."`,
      `"Depuis trois mois, rien ne va. Il y avait quelqu'un, dans le trou du souffleur. Un soir, il n'y avait plus personne. On lui passait la soupe par la trappe. On n'a jamais regardé dedans. C'est bête, n'est-ce pas ? On ne connaît même pas son nom."`,
      `"Et hier, une chèvre a mangé la couronne. La Reine est entrée avec un seau. Trouvez-m'en une autre, voulez-vous ? Pour payer, j'ai un navet. Il est très beau. On nous l'a lancé hier soir."`],
    reminder: `Échanger le navet contre autre chose, et ainsi de suite, jusqu'à une couronne. Clémence et Basile, à Grangeclaire, et Ferréol, dans les terrasses, cherchent chacun quelque chose.`,
    swap: { start: 'navet', end: 'couronne', things: { navet: `un très beau navet`, tourte: `une tourte au navet`, corde: `une corde d'arpenteur`, couronne: `une couronne de paille` },
      no: `On regarde poliment ce que vous tendez. On cherche où est la plaisanterie.`,
      deals: {
        'gold.town.folk1': { wants: 'navet', gives: 'tourte', ask: `"J'ai de la pâte, et rien à mettre dedans", dit Clémence. "N'importe quoi qui pousse. Je ne suis pas fière."`,
          line: `Clémence tourne le navet vers la lumière. "On le lui a lancé ? Il est à peine cogné. Ils visent avec ce qu'ils ont de meilleur, alors." Elle en fait une tourte. Elle a l'air de réfléchir.` },
        'gold.folk-ferreol': { wants: 'tourte', gives: 'corde', ask: `"Je mesure depuis ce matin", dit Ferréol. "J'en suis à avoir faim. C'est environ midi et quart."`,
          line: `Ferréol coupe la tourte en onze parts égales. Il en cherche une douzième. Pour vous remercier de l'attente, il vous donne une vieille corde. "Elle a rétréci", dit-il. "Tout ce que je mesure avec est trop grand."` },
        'gold.town.folk0': { wants: 'corde', gives: 'couronne', ask: `"Trois ans sans moisson", dit Basile. "Je tresse, pour garder les mains. J'ai fait douze chapeaux et une vache. Il me manque de la corde pour serrer."`,
          line: `Basile serre, coupe, et vous tend une couronne. Elle est en paille, avec des épis tout autour. "C'était un chapeau", dit-il. "Il a eu de l'ambition."` },
      } },
    needs: [event('swap:confins.tale1', `Couronne obtenue de Basile`)],
    prompt: [`Cunégonde tourne la couronne dans ses mains. "De loin, cela ne se voit pas", dit-elle. "De près, la Reine est susceptible. Qu'est-ce qu'on fait ?"`],
    options: [
      { value: 'egg', label: `La dorer au jaune d'œuf`, reward: { gold: 120, xp: 20, item: 'gold.material', count: 2 },
        line: [`Clémence y passe un jaune d'œuf, au pinceau, et la met au four le temps d'une chanson. Elle en sort dorée. Elle sent la brioche.`, `Une poule la regarde passer, et se met à la suivre. "Faites comme si de rien n'était", dit Cunégonde. "Elle va croire qu'elle est engagée."`, NEXT.bone],
        after: `Cunégonde compte les billets, puis les gens, puis les billets. "Il y a une poule de trop", dit-elle.` },
      { value: 'straw', label: `La laisser en paille`, reward: { gold: 120, xp: 20, item: 'tonic', count: 2 },
        line: [`Cunégonde se la pose sur la tête, pour voir. Elle se tient aussitôt plus droite. "C'est curieux", dit-elle. "Cela marche quand même."`, `Basile, de l'autre côté de la place, a tout vu. Il fait semblant d'aiguiser sa faux.`, NEXT.bone],
        after: `Cunégonde compte les billets. De temps en temps, elle touche sa tête, là où il y avait la couronne.` },
    ] }),

  step(2, 'bone.town', 'bone.placide', `Balthazar, deux places`, `Le décor de la troupe, sur la place de Blanche-Halte.`, {
    offer: [`"Placide, machiniste." Il parle lentement, comme on pose une caisse. "Je tire les cordes. Je change le décor. Je fais l'arrière du cheval."`,
      `Il soulève une bâche. Dessous, il y a un cheval. Enfin, il y a eu un cheval. "Balthazar. Toile et crin, deux places. Fanchon fait l'avant. Hier, elle a éternué. L'avant est parti sans moi."`,
      `"Mathurin m'a donné de quoi le remonter. Rien que du tombé tout seul. Aidez-moi. J'ai de grosses mains, et lui, il est délicat."`],
    reminder: `Remonter Balthazar avec Placide, sur la place de Blanche-Halte.`, needs: [],
    brew: [
      { prompt: [`Balthazar est étalé par terre, en deux moitiés. Il a l'air de dormir de deux côtés à la fois. Que lui met-on dans le dos ?`], options: [
        { value: 'straight', label: `Un grand os bien droit`, said: `C'est solide. C'est même très solide.`, wrong: `On le met debout. Il ressemble à une table. Fanchon pose son bol dessus, sans y penser. "On recommence", dit Placide.` },
        { value: 'rib', label: `Une côte, bien courbe`, said: `La toile se tend d'un coup. Balthazar a un dos, et un peu de ventre. "Il a repris", dit Placide, ému.` },
        { value: 'none', label: `Rien, il est assez grand`, said: `La toile retombe. On dirait qu'il a appris une mauvaise nouvelle.`, wrong: `À la première marche, il se plie en trois. Une dame lui apporte de l'eau. "On recommence", dit Placide.` },
      ] },
      { prompt: [`Il faut maintenant que l'avant et l'arrière restent ensemble. C'est là que cela casse, d'habitude.`], options: [
        { value: 'glue', label: `De la colle d'os`, said: `La colle d'ici tient bien. Elle tient aussi Placide.`, wrong: `Il faut une heure pour le sortir de Balthazar. Il y laisse une manche. "On recommence", dit-il, avec un bras plus frais que l'autre.` },
        { value: 'button', label: `Un gros bouton, au milieu`, said: `Un seul bouton, large comme une soucoupe. Si l'un des deux éternue, le bouton saute, et personne ne tombe. "Il faut toujours prévoir que l'autre parte", dit Placide.` },
        { value: 'knot', label: `Un nœud marin, très serré`, said: `C'est un beau nœud. On ne voit pas bien par où il a commencé.`, wrong: `Fanchon part à gauche, Placide à droite. Balthazar devient très long, puis très court. "On recommence", disent-ils, de chaque côté.` },
      ] },
      { prompt: [`Reste la tête. Mathurin a taillé deux yeux, en os poli. Ils se tournent comme on veut. Comment regarde-t-il ?`], options: [
        { value: 'proud', label: `Loin devant, comme à la guerre`, said: `Il est magnifique. Il ne voit pas la marche.`, wrong: `Il ne voit pas non plus le puits. On le repêche. "On recommence", dit Placide. Il égoutte l'avant.` },
        { value: 'shut', label: `Les yeux fermés`, said: `Il a l'air de beaucoup souffrir, ou de beaucoup s'amuser.`, wrong: `Un petit garçon demande s'il est mort. Personne ne sait quoi répondre. "On recommence", dit Placide.` },
        { value: 'side', label: `Un peu de côté, vers les gens`, said: `Il a l'air de se demander si on l'aime bien. On l'aime bien aussitôt.` },
      ] },
    ],
    complete: [`Balthazar fait le tour de la place. Il trotte. À la fin, il salue, l'avant d'abord, l'arrière un peu après. On l'applaudit.`,
      `"Moi, je ne vois jamais la pièce", dit Placide en sortant. "J'écoute. Un coup de sifflet, je change le décor. C'est le métier. C'est pour cela qu'on ne siffle pas, dans un théâtre. On ne sait pas ce qui peut tomber."`,
      `"Les acteurs sont à Lampebasse, sous la terre. Il y en a un qui ne mange pas. Allez voir. Moi, je ne sais pas demander."`],
    after: `Placide brosse Balthazar. Il fait les deux moitiés, la sienne en dernier.`, reward: { gold: 130, xp: 20, item: 'bone.material', count: 2 } }),

  step(3, 'spore.town', 'spore.hilarion', `De la soupe pour un traître`, `Hilarion, avec la troupe, sur la place de Lampebasse.`, {
    offer: [`Un homme est assis à l'écart, une écuelle vide sur les genoux. Il a une barbe noire et pointue. Elle est fausse. Le reste a l'air vrai. "Hilarion. C'est moi qui fais le traître", dit-il. "Ne vous dérangez pas. On ne me serre pas la main."`,
      `"On me siffle tous les soirs depuis vingt ans. Au début, je me lavais la figure après. Maintenant je me lave, et les gens me reconnaissent mieux."`,
      `"Ce soir, on m'a dit qu'il n'y avait plus de soupe. Je la voyais fumer. C'est que j'ai bien joué, non ?" Il regarde son écuelle. "Demandez-leur, vous. Moi, quand je demande, on range les enfants."`],
    reminder: `Pourquoi n'y a-t-il plus de soupe pour Hilarion ? Interroger Colombe et Anicet, à Lampebasse.`,
    hears: {
      'spore.town.folk0': [`"Il a vendu la clef de la ville", dit Colombe. "Devant tout le monde. Avec un petit sourire." Elle secoue son bocal. "Je sais bien que c'est une pièce. Mais j'ai pleuré pour de vrai. Alors j'ai sifflé pour de vrai. C'est équitable."`],
      'spore.town.folk1': [`"À l'acte trois, il s'arrête", dit Anicet. "Il ouvre la bouche, et il écoute. Je sonne le silence depuis longtemps. Je n'en avais jamais entendu un pareil. On dirait qu'il attend que quelqu'un réponde."`, `"C'est là que les gens sifflent. Moi, j'ai pris des notes."`],
    },
    needs: [event('hear:confins.tale3:spore.town.folk0', `Colombe écoutée`), event('hear:confins.tale3:spore.town.folk1', `Anicet écouté`)],
    prompt: [`Hilarion a essuyé son écuelle, au cas où. Elle était propre. La soupe fume toujours, de l'autre côté de la place. Que faites-vous ?`],
    options: [
      { value: 'play', label: `Leur dire que ce n'est que du théâtre`, wrong: `"On le sait bien", répondent-ils tous ensemble. "C'est pour cela qu'on a payé." Et on vous sert une assiette, à vous. Une grande.` },
      { value: 'table', label: `Manger avec lui, au milieu de la place`, reward: { gold: 140, xp: 20, item: 'spore.material', count: 2 },
        line: [`Vous demandez une assiette et deux cuillères, et vous vous asseyez par terre, au beau milieu. Vous soufflez sur la soupe. Lui aussi. On vous regarde. Un enfant approche, très près, et tire sur la barbe. Elle vient. Dessous, il y a un menton tout rond.`,
          `"Oh", dit l'enfant. Il la remet, un peu de travers. Au bout d'un moment, il y a six écuelles autour de vous. Personne ne dit rien. On passe le pain.`, NEXT.rust],
        after: `Hilarion a gardé la barbe de travers. "C'est comme cela qu'il l'a remise", dit-il.` },
      { value: 'coat', label: `Lui prêter votre manteau, et un autre nom`, reward: { gold: 140, xp: 20, item: 'elixir', count: 1 },
        line: [`Dans votre manteau, il s'appelle Monsieur Lundi. On lui sert deux fois de la soupe. On lui raconte ce traître, hier soir, quel monstre. "Il joue bien ?" demande Monsieur Lundi. "Trop bien", répond-on. "On n'en a pas dormi."`,
          `Dehors, il vous rend le manteau, bien plié. "Elle était très bonne", dit-il. "Je ne sais pas trop qui l'a mangée."`, NEXT.rust],
        after: `Hilarion essaie des noms, tout bas. Mardi. Mercredi. "Lundi était le mieux", dit-il.` },
    ] }),

  step(4, 'rust.wild', 'rust.fanchon', `Sous les feuilles`, `Fanchon et le décor, dans la Futaie rousse, au nord-est de l'entrée.`, {
    offer: [`Fanchon a quinze ans, un carnet à souche, et la tête d'un cheval sous le bras. "Je vends les billets, et je fais l'avant. Je suis née dans la malle aux costumes. Je n'ai jamais vu la pièce. Je la vois par la bouche de Balthazar."`,
      `"Le souffleur est passé par ici. Regardez." C'est une page, toute couverte d'une petite écriture serrée. "Il a perdu son texte en marchant. Et puis il est tombé des feuilles dessus. Enfin, des feuilles sur des feuilles."`,
      `"Il en manque trois. Elles sont tièdes, je ne sais pas pourquoi. Comme si on venait de les lâcher. Vous cherchez, et moi je garde le cheval."`],
    reminder: `Trois pages sous les feuilles de la Futaie rousse : une à l'est du camp de Fanchon, vers le nord, et deux loin au sud, à droite et à gauche. Plus on approche, plus c'est chaud.`,
    needs: [event('read:confins.rust.page-un', `Page de l'acte un`), event('read:confins.rust.page-trois', `Page de l'acte trois`), event('read:confins.rust.page-cinq', `Page de l'acte cinq`)],
    prompt: [`Fanchon étale les trois pages sur le dos de Balthazar. Elle suit du doigt. Elle arrive en bas de la dernière, et elle recommence. "Une cuisine ? Il n'y a pas de cuisine, dans la pièce. À la fin, le traître tombe, la Reine pleure, et rideau."`,
      `"Il y a une page après la fin", dit-elle. "Vingt ans qu'on s'arrête trop tôt. À qui est-ce qu'on la donne ?"`],
    options: [
      { value: 'leaves', label: `La remettre sous les feuilles`, wrong: `"Firmin la compterait", dit Fanchon. "Et puis maintenant, je sais qu'elle est là. Je ne pourrais plus marcher sur rien."` },
      { value: 'boss', label: `À Cunégonde. C'est sa troupe`, reward: { gold: 150, xp: 20, item: 'rust.material', count: 2 },
        line: [`Fanchon court jusqu'au village, et revient sans souffle. "Elle l'a lue debout", dit-elle. "Après, elle s'est assise. Elle a demandé : qui a décidé que c'était fini, le premier soir ? On s'est tous regardés."`, `"Elle a dit de ne rien dire à Hilarion. Que cela lui ferait de la peine. Moi, je crois que cela lui en ferait moins que les navets."`, NEXT.olympe],
        after: `Fanchon garde le cheval. Elle regarde la pièce dans sa tête, avec une cuisine en plus.` },
      { value: 'him', label: `À Hilarion. C'est son rôle`, reward: { gold: 150, xp: 20, item: 'elixir', count: 1 },
        line: [`"Il ne voudra pas la lire", dit Fanchon. "Il dit qu'il n'a pas droit aux bonnes nouvelles, à cause du personnage." Elle plie la page en quatre. "Je vais la glisser dans sa poche, à côté de la clef. Il la trouvera en cherchant autre chose. C'est comme cela qu'on trouve."`, NEXT.olympe],
        after: `"C'est fait", souffle Fanchon. "Il n'a rien senti. Il m'a donné une pomme."` },
    ] }),

  step(5, 'rust.town', 'rust.olympe', `Un peu de tonnerre`, `Olympe, avec les acteurs, sur la place de Rousseval.`, {
    recall: [{ when: { chose: { 'confins.tale1': ['egg'] } }, text: `Une poule est assise à ses pieds. Elle regarde la couronne. La Reine fait comme si c'était une dame d'honneur.` },
      { when: { chose: { 'confins.tale1': ['straw'] } }, text: `Elle porte une couronne de paille. Elle la porte si bien qu'on a froid pour elle quand le vent se lève.` }],
    offer: [`Olympe vous tend la main, le dos vers le haut. Au bout d'un moment, vous comprenez qu'il faut l'embrasser. "Nous sommes la Reine", dit-elle. "Depuis vingt ans. Avant, Nous étions blanchisseuse. Nous n'y pensons plus que le lundi."`,
      `"Il Nous faut une tempête, pour l'acte trois. Sans elle, Nous chassons le traître par beau temps. Cela a l'air mesquin."`,
      `"Placide a laissé ses machines autour de la place. Il y a un ordre. Nous ne le connaissons pas. Une reine n'a pas à savoir d'où vient le tonnerre. C'est écrit sur la caisse, là-bas."`],
    reminder: `Quatre machines à tempête, autour de la place de Rousseval. L'ordre est écrit sur la caisse de Placide, près de la troupe.`,
    row: { order: ['confins.rust.vent', 'confins.rust.eclair', 'confins.rust.tole', 'confins.rust.pois'],
      wrong: [`Il pleut avant qu'il y ait des nuages, ou quelque chose comme cela. Firmin lève la tête, et perd le compte de ses feuilles.`, `Il faut reprendre au début de l'orage.`],
      lit: `Celle-ci gronde encore. L'orage attend la suite.`,
      done: [`Les pois tombent sur le tamis. Toute la place rentre la tête dans les épaules. Ursule court couvrir sa marmite. Il ne pleut pas.`, `Puis cela s'arrête. Il y a un silence. C'est là qu'Hilarion doit dire son mot. Il ouvre la bouche. Il écoute. Rien ne vient. Même vous, vous auriez envie de le lui souffler.`] },
    needs: [event('row:confins.tale5', `Tempête levée`)],
    complete: [`"C'était une belle tempête", dit Olympe. "Mais il a encore oublié. Un seul mot. Nous restons là, le bras levé. Vous n'imaginez pas ce que pèse un bras."`,
      `"Avant, une voix le lui donnait. Tout bas, sous Nos pieds. C'était un très joli moment. Nous avions les pieds chauds." Elle regarde autour d'elle, et elle baisse le ton. "Le soir où la voix n'est pas venue, il est resté la bouche ouverte. Il ne regardait pas les gens. Il regardait le trou."`,
      `"Le décor est parti pour la Mer partie. Il y a un théâtre dans la moitié d'un bateau. On Nous dit que c'est humide."`],
    after: `Olympe s'est assise. Elle garde un bras levé. "C'est l'habitude", dit-elle.`, reward: { gold: 160, xp: 20, item: 'tonic', count: 4 } }),

  step(6, 'reef.wild', 'reef.fanchon', `Rideau dans cinq minutes`, `Fanchon et le décor, sur le sable de la Mer partie, au nord-est de l'entrée.`, {
    offer: [`"La barbe !" crie Fanchon, avant que vous soyez arrivé. Elle la tient par le bout, comme un chat. "Ils jouent là-bas, à l'est, dans la moitié d'un bateau. Et la barbe est restée ici, avec nous !"`,
      `"Il ne peut pas entrer sans. Une fois, on a essayé. Ils ont vu qu'il avait un bon visage. Ils ne savaient plus quoi faire. Ils se sont mis à siffler les uns les autres."`,
      `"Le rideau se lève dans cinq minutes. Moi, je cours comme l'avant d'un cheval. Vous, vous avez vos quatre... enfin, vos deux jambes à vous !"`],
    reminder: `Porter la barbe à Hilarion, à l'est du camp de Fanchon, derrière le théâtre du bateau, avant le lever du rideau. Trop tard ? On rejoue demain.`,
    race: { steps: 68, label: `Prendre la barbe, et courir`, text: [`"À l'est, tout droit !" crie Fanchon. "Ne la mettez pas ! Tous ceux qui la mettent se font siffler !"`] },
    needs: [event('race:confins.tale6', `Barbe portée à temps`)],
    complete: [`"Il l'a eue !" dit Fanchon. Puis elle ne dit plus rien. Elle plie et déplie un billet. "Il l'a eue, et il a joué comme jamais. Alors ils ont sifflé comme jamais."`,
      `"Après, les gens sont rentrés chez eux. Les sifflets, non. Ils sont restés dans le bateau. Je les ai entendus toute la nuit. Ils se cherchaient."`,
      `"Ce matin, Hilarion n'était plus là. La barbe était sur ma couverture, bien coiffée. Allez voir Cunégonde, à l'est, près du bateau. Elle tient la caisse à deux mains. Elle ne fait cela que quand elle a peur."`],
    after: `Fanchon a mis la barbe au cheval. "Pour qu'elle garde la forme", dit-elle.`, reward: { gold: 170, xp: 20, item: 'reef.material', count: 2 } }),

  step(7, 'reef.wild', 'reef.cunegonde', `La Bronca`, `Cunégonde, près du théâtre du bateau, à l'est du camp de Fanchon, dans la Mer partie.`, {
    offer: [`"Vous entendez ?" demande Cunégonde. On entend. Cela vient du sud-est. Cela ressemble au vent sous une porte.`,
      `"Vingt ans de sifflets. Il faut bien que cela aille quelque part. Ils nous suivaient, de loin, en désordre. Cette nuit, ils se sont mis ensemble. Le métier a un mot pour cela. On dit : une bronca."`,
      `"Elle ne cherche que lui. Il l'a compris avant nous. Il est parti devant, à pied, pour qu'elle nous laisse tranquilles. C'est bien de lui." Elle serre la caisse. "Retenez-la. Écoutez-la jusqu'au bout, s'il le faut. Personne ne l'a jamais fait. On salue, et on s'en va."`],
    reminder: `La Bronca siffle au sud-est du bateau. La vaincre, ou l'écouter jusqu'à ce qu'elle ait tout dit.`,
    needs: [{ kind: 'defeated', id: 'confins.reef.bronca', label: `Bronca retenue` }],
    prompt: [`Il en est resté un, au creux de votre main. Un tout petit sifflet, très aigu, avec un trou au milieu. Cunégonde l'approche de son oreille, et elle devient blanche.`,
      `"C'est le premier. Le premier soir, à l'acte cinq. Il restait une page. Quelqu'un a sifflé, et le rideau est tombé. On a cru que c'était la fin, parce que les gens rentraient chez eux."`,
      `"Dans un théâtre, un sifflet, c'est un ordre", dit-elle lentement. "On change le décor, on baisse la toile. Placide a obéi. Il a très bien fait. Et nous, on a joué cela pendant vingt ans." Elle vous rend la petite chose. "Qu'est-ce qu'on en fait ?"`],
    options: [
      { value: 'back', label: `Le rendre à celui qui l'a lâché`, wrong: `"Il avait six ans", dit Cunégonde. "Il venait de perdre une dent. Il ne sifflait personne. Il essayait."` },
      { value: 'box', label: `Le ranger dans la boîte à tonnerre`, reward: { gold: 210, xp: 20, item: 'reef.material', count: 3 },
        line: [`Vous le posez entre l'éclair et la pluie. Il tourne un peu en rond, puis il se couche. "Il est dans la pièce depuis le début", dit Cunégonde. "Il a droit à sa place."`, NEXT.hour],
        after: `Cunégonde a posé la caisse. "Vingt ans", dit-elle. "J'ai tout compté, sauf les pages."` },
      { value: 'sea', label: `Le lâcher, du côté de la mer`, reward: { gold: 210, xp: 20, item: 'elixir', count: 2 },
        line: [`Vous ouvrez la main. Il part tout droit, au ras du sable, vers l'endroit où la mer s'en est allée. On l'entend longtemps. À la fin, on dirait quelqu'un qui rentre chez lui en sifflotant.`, NEXT.hour],
        after: `Cunégonde regarde du côté de la mer. "S'il revient", dit-elle, "on saura que c'est la marée."` },
    ] }),

  step(8, 'hour.wild', 'hour.hilarion', `Une vraie clef`, `Hilarion, devant une petite maison, loin au sud de l'entrée de la Ville arrêtée.`, {
    recall: [{ when: { chose: { 'confins.tale3': ['table'] } }, text: `Il n'a pas sa barbe. Il touche son menton, de temps en temps, comme si un enfant allait encore tirer dessus.` },
      { when: { chose: { 'confins.tale3': ['coat'] } }, text: `Il n'a pas sa barbe. "Ici, je n'ai pas de nom", dit-il. "Même pas Lundi."` }],
    offer: [`"Vous m'avez suivi", dit Hilarion. "On ne me suit pas, d'habitude, sans me lancer quelque chose." Il regarde la porte. Il a une clef dans la main. C'est celle qu'il vend tous les soirs, à l'acte un, pour un sac d'or.`,
      `"C'est une vraie. J'habitais ici, avec ma sœur. Le jour où je suis parti, elle avait fait de la soupe, pour la route. J'ai dit que je n'avais pas le temps. Elle m'a appelé traître. C'est la dernière chose qu'elle m'ait dite. Depuis, on me la répète tous les soirs."`,
      `"J'ai pris la charrette de quatre heures neuf. À quatre heures dix, la ville s'est arrêtée. Derrière moi." Il ne bouge pas. "Elle est là-dedans, avec sa louche, la main en l'air. Vingt ans que j'ai la clef, et que je n'ose pas. Regardez, vous. Et demandez au cocher, à l'entrée. Il était sur la rue."`],
    reminder: `Ouvrir la porte de la petite maison, à côté d'Hilarion, et demander à Augustin, le cocher, près de l'entrée de la ville, ce qu'il a vu à quatre heures neuf.`,
    hears: { 'hour.folk-augustin': [`"Quatre heures neuf ? Une charrette de comédiens", dit Augustin. "Un jeune homme à l'arrière, qui faisait exprès de ne pas se retourner. Et une dame qui lui courait après, en châle. Elle criait. J'ai cru que c'était : au voleur. Maintenant que j'y pense, c'était : la clef."`,
      `"Elle est passée devant mes chevaux. Et derrière elle, la rue s'est arrêtée, pavé par pavé. Elle ne s'est pas retournée non plus. C'est de famille."`] },
    needs: [event('read:confins.hour.porte', `Porte ouverte`), event('hear:confins.tale8:hour.folk-augustin', `Augustin écouté`)],
    prompt: [`Vous lui dites les deux bols, et le clou sans châle. Vous lui dites la dame qui courait. Hilarion s'assied sur la marche. "Elle n'y est pas", dit-il. "Elle n'y a jamais été."`,
      `"Il y a un mot, à l'acte trois. Je me tournais toujours un peu vers ici, pour le dire. Je me disais : elle n'entend pas, mais c'est dit." Il regarde la clef. "Et maintenant, qu'est-ce qu'on fait ?"`],
    options: [
      { value: 'taste', label: `Goûter la soupe`, wrong: `Il vous retient par la manche. "Il y a deux bols", dit-il. "Ils sont pris."` },
      { value: 'door', label: `Laisser la clef sur la porte`, reward: { gold: 220, xp: 20, item: 'hour.material', count: 3 },
        line: [`Il met la clef dans la serrure, du côté de la rue. Il tâte sa poche vide, trois fois. "Si elle revient", dit-il, "qu'elle n'ait pas à frapper."`, NEXT.drap],
        after: `"Vingt ans que je la portais à droite", dit Hilarion. "Je penche."` },
      { value: 'keep', label: `Refermer, et garder la clef`, reward: { gold: 220, xp: 20, item: 'elixir', count: 2 },
        line: [`Il referme, deux tours, et la clef retourne dans sa poche. "Ce n'est pas pour l'empêcher d'entrer", dit-il. "C'est pour qu'elle ait quelqu'un à gronder."`, NEXT.drap],
        after: `Hilarion fait sauter la clef dans sa main. "Ce soir, je vais encore la vendre", dit-il. "J'ai un peu honte. D'habitude, non."` },
    ] }),

  step(9, 'hour.wild', 'hour.marceline', `Sous un châle`, `Quelqu'un, derrière un drap, dans la petite cour à l'ouest de la maison d'Hilarion.`, {
    recall: [{ when: { chose: { 'confins.tale8': ['door'] } }, text: `"Il a laissé la clef sur la porte", souffle la voix. "Il laissait toujours tout sur la porte. Je suis entrée. J'ai pris la casserole. J'ai fait un peu de vaisselle, aussi."` },
      { when: { chose: { 'confins.tale8': ['keep'] } }, text: `"Il a refermé", souffle la voix. "Deux tours. Je suis passée par la fenêtre de la cuisine. À mon âge. J'ai la casserole. Il va m'entendre, si j'ose dire."` }],
    offer: [`Un drap pend à une corde. Il a deux souliers. "Ne soulevez pas", dit le drap. C'est moins qu'une voix. Il faut se pencher. "J'ai soufflé vingt ans. Un soir, il a oublié son mot, et rien n'est sorti. Un trou sans voix, c'est un trou. Alors je suis rentrée."`,
      `"J'avais couru après lui, pour la clef. La rue s'est arrêtée dans mon dos. Je suis montée dans la charrette par en dessous. J'ai trouvé une trappe. Je voulais reprendre mon souffle, et le gronder après. Et puis il a oublié un mot, devant tout le monde."`,
      `"Je le lui ai soufflé. Je me suis dit : je lui parlerai demain."`,
      `"Il y a une grande malle, près des charrettes. Menez-moi. Marchez devant, et ne vous retournez pas. Personne ne m'a jamais vue. Je ne sais plus comment on fait. Et pas devant lui. Pas encore."`],
    reminder: `Demander au drap de vous suivre, puis marcher jusqu'à la malle, près des charrettes, à l'entrée de la ville. Ne jamais revenir vers elle. Contourner Hilarion et Fanchon.`,
    lead: { who: 'confins.hour.marceline', to: 'confins.hour.malle', looks: 3, label: `Marcher devant, sans se retourner`,
      text: [`Le drap retombe. Il n'a plus de souliers. Derrière vous, une étoffe frotte le pavé.`, `Marchez vers le nord. Ne revenez pas sur vos pas : ce serait la regarder. Trois regards, et elle rentre. Hilarion et Fanchon attendent près des charrettes. Passez au large.`],
      first: `Elle vous suit. Cela sent le poireau.`, near: `# n'est pas loin. Faites le tour.`,
      whispers: [`"Plus à gauche", souffle quelqu'un, juste avant que vous y pensiez.`, `"Acte un. La Reine entre. Levez le menton." Vous levez le menton.`, `"Est-ce qu'il mange ?" souffle la voix.`, `"Ne vous retournez pas." Vous alliez le faire.`,
        `Elle dit tout bas les répliques des autres. Elle les sait toutes.`, `"Vous marchez bien. Lui, il traîne le pied droit. C'est moi qui lui ai appris à marcher."`, `Un petit bruit de couvercle. "Je n'en ai pas renversé", souffle-t-elle.`, `"J'ai un peu peur", souffle la voix. "Ce n'est écrit nulle part."`],
      caught: { seen: `Vous vous êtes retourné. Il y a un châle, par terre. Il a l'air d'être là depuis toujours.`, lit: `Quelqu'un lève la tête, près des charrettes. "Il y a du linge qui passe", dit-on.` },
      lost: { seen: [`Trois fois. Le châle se redresse, très digne, et repart vers le sud avec sa casserole. On n'a rien vu de son visage. Elle y tient beaucoup.`, `Le drap vous attend, dans la petite cour.`],
        lit: [`"Qui est là ?" demande Hilarion. Personne ne répond. Quand vous regardez, il n'y a plus personne, et une odeur de poireau s'en va vers le sud.`, `Le drap vous attend, dans la petite cour.`],
        lost: [`Vous marchez trop vite. Elle a vingt ans de trou dans les genoux. Elle est rentrée.`, `Le drap vous attend, dans la petite cour.`] },
      done: [`Le couvercle de la malle se lève d'un doigt. Quelque chose passe dans votre dos, très vite, avec un bruit de casserole. Le couvercle redescend.`, `Près du feu, Hilarion a levé la tête. "Cela sent chez moi", dit-il. "C'est la rue", répond Placide.`, `La malle fait un petit bruit. On dirait quelqu'un qui se retient de dire un mot.`] },
    ends: 'confins.hour.placide', needs: [event('lead:confins.tale9', `Souffleuse menée jusqu'à la malle, sans la regarder`)],
    complete: [`Placide regarde ses souliers. "Je n'ai rien vu", dit-il. "C'est le métier."`, `"Il y a un trou dans la malle, pour respirer. Je l'ai percé il y a vingt ans. Le premier hiver, j'ai vu de la buée monter de la trappe. J'ai pris une écuelle de plus. On ne dérange pas quelqu'un qui travaille."`,
      `"Ce soir, on répète au Relais des Confins. Il y a un sentier, tout au bout de la grande allée, au nord. Je vous garde la porte." Il soulève la malle tout seul. Il la porte comme un gâteau.`],
    after: `Placide a mis une couverture sur la malle. "Il fait frais", dit-il à la malle.`, reward: { gold: 230, xp: 20, item: 'hour.material', count: 3 } }),

  step(10, 'confins.scene', 'scene.placide', `Le changement à vue`, `Le théâtre de la troupe. On y entre par un sentier, au nord du Relais des Confins.`, {
    offer: [`"On a lu la page", dit Placide. "Toute la troupe. Il faut une cuisine. Je n'ai pas de cuisine." Il montre trois grandes boîtes peintes, sur roulettes. "J'ai cela. Quatre faces chacune. Un trône, si on le tourne, c'est une barque. Si on le tourne encore, c'est une souche. La quatrième face, je ne l'avais jamais peinte. Je viens de le faire. C'est encore frais."`,
      `"D'habitude, je change le décor à l'oreille. Au sifflet. Le premier soir, on a sifflé avant la fin. J'ai baissé le rideau. C'est le règlement." Il regarde ses mains. "Je l'ai su tout de suite, que c'était trop tôt. Je n'en ai parlé à personne. Cela fait long."`,
      `"Ce soir, moi, je tiens la corde. À deux mains. Poussez, vous."`],
    reminder: `Au théâtre des Confins, pousser les trois boîtes sur leurs marques, acte après acte, jusqu'à la cuisine.`,
    trial: { label: `Monter sur la scène, et pousser`, text: [`"Un décor, cela se pousse", dit Placide. "Cela ne se tire pas. Appuyez dessus en marchant, et il avance d'un pas."`,
      `Les marques sont peintes par terre, chacune de la couleur de sa boîte. Trois changements : le port, la forêt, la cuisine. On ne pousse pas deux boîtes à la fois, ni rien contre une caisse.`, `Si vous êtes coincé, il y a un sifflet, accroché côté jardin, à l'ouest. Un seul coup, et tout revient au début de l'acte. "Moi, je n'y touche plus", dit Placide.`] },
    needs: [event('trial:confins.tale10', `Décor de la dernière page en place`)],
    complete: [`Placide rallume les lampes, une par une. Il y a une cuisine au milieu du théâtre, avec une table, un fourneau, et une porte qui ne mène nulle part.`, `Il s'approche. Il redresse un peu la table. Il la remet comme vous l'aviez mise. "Il ne manque que la soupe", dit-il.`, `"Non", dit la malle.`],
    after: `Placide a lâché la corde. Il regarde ses mains, qui ont gardé la forme.`, reward: { gold: 260, xp: 20 } }),

  step(11, 'confins.scene', 'scene.cunegonde', `La dernière page`, `Le théâtre de la troupe, au nord du Relais des Confins.`, {
    offer: [`"On joue dans une heure", dit Cunégonde. "Avec la fin. La salle va être pleine. Ils ont apporté des navets, par fidélité."`,
      `"La dernière page tient en deux lignes. Le traître rentre chez lui, bien des années après. La Reine lui dit quelque chose, et c'est tout. Seulement, Olympe a lu sa réplique. Elle dit qu'une reine ne peut pas dire cela."`,
      `"Parlez-leur. À lui, à elle. Et regardez dans le trou. Il est de nouveau chaud. Moi, je n'ose pas. J'ai peur d'avoir à dire merci pour vingt ans d'un seul coup."`],
    reminder: `Avant le lever du rideau : parler à Hilarion et à Olympe, et se pencher sur le trou du souffleur, au bord de la scène.`,
    hears: {
      'confins.scene.hilarion': [`"Je n'ai pas de texte", dit Hilarion. "J'entre, et je me tais. C'est le rôle le plus difficile qu'on m'ait donné."`, `"Ce mot, à l'acte trois. Je ne l'ai jamais oublié, vous savez. Je le savais très bien. Mais il y avait cette voix, qui me le donnait. Alors j'attendais."`, `Il regarde le trou, puis il regarde ailleurs. "Je n'ai jamais demandé à qui elle était. On n'ose pas. Des fois que ce ne soit personne."`],
      'confins.scene.olympe': [`"Une reine ne parle pas de soupe", dit Olympe. Elle tient la page du bout des doigts. "Il n'y a pas un seul décret, là-dedans."`, `Elle ôte un gant. Dessous, elle a les mains rouges. "Quand j'étais blanchisseuse", dit-elle, "j'aurais su." Elle s'arrête. Elle a dit : je.`],
    },
    needs: [event('hear:confins.tale11:confins.scene.hilarion', `Hilarion écouté`), event('hear:confins.tale11:confins.scene.olympe', `Olympe écoutée`), event('read:confins.scene.trou', `Trou du souffleur regardé`)],
    prompt: [`Le soir est tombé. On a joué les cinq actes, et on a sifflé, et on s'est levé pour partir. Mais le rideau est resté ouvert. Il y a une cuisine. Les gens se rassoient, un par un.`,
      `Hilarion pousse la porte. Il a des cheveux blancs, qui sont à lui. Il voit la table. Il n'ose pas s'asseoir. Cunégonde vous attrape la manche. "La réplique", souffle-t-elle. "Qui la dit ?"`],
    options: [
      { value: 'queen', label: `Olympe, si on la lui souffle`, reward: { gold: 900, item: 'navet', count: 1 },
        line: [`Olympe ôte sa couronne, et la pose à côté du pain. Elle ouvre la bouche. Elle a tout oublié. Cela ne lui était jamais arrivé.`, `Alors, sous ses pieds, une toute petite voix dit : "Assieds-toi. La soupe refroidit."`,
          `Hilarion n'écoute pas la Reine. Il se met à genoux, sur les planches, devant tout le monde, et il regarde dans le trou. Il y reste longtemps. Dans la salle, quelqu'un pose son navet par terre, tout doucement, pour ne pas faire de bruit.`],
        after: `"On la rejoue ce soir", dit Cunégonde. "J'ai mis un coussin au bord du trou. Pour ses genoux."` },
      { value: 'sister', label: `Celle qui l'a écrite`, reward: { gold: 900, item: 'navet', count: 1 },
        line: [`La trappe se lève. Il en sort un châle, puis une casserole, puis une petite dame aux cheveux gris. Personne ne l'a jamais vue. Elle cligne des yeux. Elle va jusqu'à la table, et elle pose la casserole.`,
          `Elle n'a presque plus de voix. Il y a deux cents personnes, et on entend tout. "Assieds-toi", dit-elle. "La soupe refroidit."`, `Hilarion cherche la chaise avec la main, sans quitter la dame des yeux. Il doit se taire. C'est écrit. Il dit quand même : "Pardon." Et cette fois, personne ne le lui a soufflé.`],
        after: `"Elle s'appelle Marceline", dit Cunégonde. "J'ai préparé un remerciement de quatre pages. Elle m'a demandé si j'avais mangé."` },
      { value: 'curtain', label: `Personne. Il faut baisser le rideau`, reward: { gold: 900, item: 'navet', count: 1 },
        line: [`Placide met deux doigts dans sa bouche. Il siffle, une fois, très juste. Il ne l'avait jamais fait. Le rideau descend sans bruit, entre la cuisine et la salle.`,
          `On n'entend rien. Puis une trappe. Puis quelqu'un dit quelque chose, tout bas. Puis une chaise. Puis deux cuillères.`, `Dans la salle, personne ne siffle. On écoute. Au bout d'un moment, les gens se lèvent, un par un, leurs souliers à la main. Cette fois, ils savent que ce n'est pas la fin.`],
        after: `"Les gens reviennent", dit Cunégonde. "Ils paient pour voir un rideau fermé. Ils disent que c'est le meilleur moment."` },
    ],
    // Said once the show is over, according to what was decided on the road.
    then: [
      { when: { chose: { 'confins.tale1': ['egg'] } }, text: `Une poule traverse la scène, saute sur la couronne, tourne deux fois, et s'assied dedans. "Laissez", dit Olympe. "Elle a plus travaillé que Nous."` },
      { when: { chose: { 'confins.tale1': ['straw'] } }, text: `De près, on voit bien que la couronne est en paille. Personne ne rit. Quelqu'un de Grangeclaire dit à son voisin : "C'est de chez nous", et il se tient plus droit.` },
      { when: { chose: { 'confins.tale3': ['table'] } }, text: `Au premier rang, un enfant de Lampebasse explique la pièce à tout le monde. "La barbe s'enlève", dit-il. "Dessous, il y a quelqu'un."` },
      { when: { chose: { 'confins.tale3': ['coat'] } }, text: `"Mais c'est Monsieur Lundi !" dit une dame de Lampebasse. Elle devient toute pâle. "Je lui ai dit du mal de lui. Il a repris de la soupe."` },
      { when: { chose: { 'confins.tale4': ['boss'] } }, text: `Cunégonde compte la salle. Au milieu, elle s'arrête, et elle ne reprend pas. "Vingt ans", dit-elle. "Et c'était une pièce qui finissait bien."` },
      { when: { chose: { 'confins.tale4': ['him'] } }, text: `Une page dépasse de la poche d'Hilarion. Elle est pliée en quatre, et les plis sont troués. Il l'avait trouvée dans la Futaie, en cherchant sa clef. Il n'avait rien dit. Il attendait de voir si on oserait.` },
      { when: { chose: { 'confins.tale7': ['box'] } }, text: `Dans la boîte à tonnerre, un tout petit sifflet se réveille. Placide pose la main sur le couvercle. "Pas maintenant", dit-il. Il obéit. C'est la première fois qu'on lui explique.` },
      { when: { chose: { 'confins.tale7': ['sea'] } }, text: `Tout au fond, quelqu'un siffle. Tout le monde se retourne, fâché. Il n'y a que le vent. Il vient de la mer, et il connaît l'air.` },
      { when: { chose: { 'confins.tale8': ['door'] } }, text: `Plus tard, on entend : "Tu avais laissé la clef sur la porte." Et puis : "Oui." Et puis : "J'ai rangé tes affaires d'hiver." Il avait vingt-deux ans. Elles ne lui vont sûrement plus.` },
      { when: { chose: { 'confins.tale8': ['keep'] } }, text: `Plus tard, on entend : "Par la fenêtre. À mon âge." Hilarion se fait gronder pendant un quart d'heure. On ne l'avait jamais vu aussi heureux.` },
    ],
    echo: {
      'bone.town.folk0': {
        queen: [`"Ils ont changé la fin", dit Mathurin. "Le traître se met à genoux, et il regarde par terre. On ne comprend rien. J'y suis allé trois fois."`],
        sister: [`"Il y a une nouvelle actrice", dit Mathurin. "Toute petite. Elle n'a qu'une phrase. Depuis, chez moi, on mange à l'heure."`],
        curtain: [`"À la fin, ils ferment le rideau, et ils soupent", dit Mathurin. "On n'a pas le droit de regarder. On paie le même prix. Je trouve cela très juste."`],
      },
      'hour.town.folk0': {
        queen: [`"Une dame m'a demandé de crier pour elle", dit Théophile. "Elle n'a plus de voix. J'ai crié, de tous mes poumons : EST-CE QUE TU AS MIS TON ÉCHARPE ? On a répondu oui. D'assez loin."`],
        sister: [`"Une dame prend des leçons avec moi", dit Théophile. "Elle veut apprendre à parler fort. On a commencé par : coucou. C'est encore petit. Mais c'est à elle."`],
        curtain: [`"On m'a demandé d'annoncer la fin de la pièce", dit Théophile. "J'ai crié : OYEZ, ILS SOUPENT ! Toute la salle m'a fait : chut."`],
      },
      'confins.scene.fanchon': {
        queen: [`"Je l'ai vue !" dit Fanchon. "De face ! Placide a fait le cheval tout seul. À la fin, j'ai voulu siffler, et puis j'ai vu que je pleurais. On ne peut pas faire les deux."`],
        sister: [`"Elle m'a demandé si je voulais apprendre à souffler", dit Fanchon. "J'ai dit que je préférais crier. Elle a dit : tant mieux. Elle me garde le trou, si je change d'avis."`],
        curtain: [`"J'étais derrière", dit Fanchon. "C'est moi qui tenais la lampe. J'ai tout vu, et je ne le raconterai pas. Bon. Il a repris deux fois de la soupe."`],
      },
    } }),
];

// --- Who is where, and until when ---------------------------------------------------------------
// Two carts: the scenery goes first (Placide, Fanchon, the horse), the actors come after. Each one waits
// in its place while the traveller is with the other. `from` and `until` are steps.
const until = (from, to) => ({ ...(from ? { after: after(from) } : {}), ...(to ? { gone: after(to) } : {}) });
const ACTORS = [['gold', 0, 2], ['spore', 2, 4], ['rust', 4, 6], ['reef', 6, 8]], SCENERY = [['bone', 0, 3], ['rust', 3, 5], ['reef', 5, 7], ['hour', 7, 9]];
const FULL = { cunegonde: `Cunégonde, directrice de troupe`, olympe: `Olympe, reine de théâtre`, hilarion: `Hilarion, traître de métier`, placide: `Placide, machiniste`, fanchon: `Fanchon, guichetière`, marceline: `Marceline, souffleuse` };
const person = (place, who, x, y, text, more = {}) => ({ id: `confins.${place}.${who}`, x, y, type: 'townsfolk', glyph: 'N', name: FULL[who], like: who, art: 'hero', text: [text].flat(), ...more });
const thing = (place, key, x, y, name, look, text, more = {}) => ({ id: `confins.${place}.${key}`, x, y, type: 'notice', glyph: '?', name, look: 'confins-' + look, text: [text].flat(), ...more });
const THINGS = { treteau: [`Le petit théâtre`, 'treteau', { wide: 1.6 }], cheval: [`Balthazar, cheval`, 'cheval', { wide: 0.9 }] };

const TALK = {
  actors: {
    gold: { at: { cunegonde: [29, 22], olympe: [25, 24], hilarion: [36, 22], treteau: [32, 24] },
      cunegonde: `Une petite dame en redingote rouge compte des gens qui ne sont pas encore là. Sur l'affiche, derrière elle, on lit : "LA REINE ET LE TRAÎTRE. Sifflets admis."`,
      olympe: `Olympe se tient très droite, un seau à la main. "Nous attendons", dit-elle. Elle ne dit pas quoi. Elle le dit très bien.`,
      hilarion: `Un homme à barbe noire ramasse des navets, un par un, et les essuie. "Il ne faut pas laisser perdre", dit-il. Il vous voit, et il baisse la tête, par habitude.`,
      treteau: [`Une charrette qui s'ouvre sur le côté. Cela fait une scène, un rideau rouge, et cinq marches. Devant, au milieu, il y a un petit trou carré, avec un capot. Il y fait froid.`] },
    spore: { at: { cunegonde: [23, 22], olympe: [33, 24], hilarion: [28, 23], treteau: [22, 25] },
      cunegonde: `"Sous terre, on n'a jamais de pluie", dit Cunégonde. "C'est la première fois que je regrette de ne pas pouvoir accuser la pluie."`,
      olympe: `Olympe fait signe à un champignon de se pousser. Il ne se pousse pas. Elle le regarde jusqu'à ce qu'il ait l'air gêné.`,
      hilarion: `Hilarion souffle sur une écuelle vide. "C'est pour me chauffer les mains", dit-il.`,
      treteau: [`Le rideau est fermé. Sur les marches, quelqu'un a aligné onze navets, du plus petit au plus grand. Le trou du souffleur est vide. On a posé une fleur sur le capot, puis un caillou, à cause du vent.`] },
    rust: { at: { cunegonde: [33, 24], olympe: [29, 22], hilarion: [21, 22], treteau: [31, 25] },
      cunegonde: `Cunégonde balaie les feuilles de la scène. Il en retombe. "C'est la seule salle où l'on nous jette quelque chose de joli", dit-elle.`,
      olympe: `Olympe se tient au milieu de la place, un bras levé, et elle attend le tonnerre.`,
      hilarion: `Hilarion recoud une semelle. Ce n'est pas la sienne. "C'est à un monsieur du troisième rang", dit-il. "Il me l'a lancée. Il a dû rentrer à cloche-pied."`,
      treteau: [`Le rideau rouge a pris des feuilles. On dirait qu'il en a toujours eu. Le trou du souffleur est vide. Quelqu'un a mis une écuelle à côté, à tout hasard. Elle est propre. C'est Placide qui l'a posée.`] },
    reef: { at: { cunegonde: [66, 11], olympe: [70, 10], treteau: [64, 8] },
      cunegonde: `Cunégonde tient la caisse contre elle. Elle n'a pas compté la recette. Cela ne s'est jamais vu.`,
      olympe: `Olympe a mis sa couronne de travers. "Nous l'avons chassé tous les soirs", dit-elle. "Il revenait toujours pour le dîner."`,
      treteau: [`La charrette est ouverte, sous une moitié de bateau. Il n'y a plus personne sur la scène. Au bord du trou du souffleur, il y a une paire de bottines noires, bien cirées. Il est parti en chaussettes, pour ne réveiller personne.`] },
  },
  scenery: {
    bone: { at: { placide: [29, 22], fanchon: [33, 24], cheval: [25, 24] },
      placide: `Un homme très large est assis par terre, à côté d'un cheval en deux morceaux. Il lui parle doucement.`,
      fanchon: `"Un billet ? C'est pour où ?" Fanchon regarde son carnet, puis vous. "Pardon. C'est pour quand ?" Elle a de la paille dans les cheveux.`,
      cheval: [`Un cheval de toile, deux places. Il lui reste du crin sur le cou, et beaucoup de bonne volonté.`] },
    rust: { at: { placide: [25, 40], fanchon: [28, 41], cheval: [21, 41] },
      placide: `Placide écoute la forêt. "Il n'y a pas de sifflet, ici", dit-il. "C'est reposant."`,
      fanchon: `Fanchon marche entre les arbres, les yeux par terre, en levant très haut les pieds.`,
      cheval: [`Balthazar attend sous un arbre rouge. Une feuille s'est posée sur son œil. On la lui enlève. Une autre arrive.`] },
    reef: { at: { placide: [24, 21], fanchon: [20, 20], cheval: [17, 22] },
      placide: `"Une mer sans mer", dit Placide. "Je connais. On en a une, à l'acte deux. Il faut deux hommes pour la rouler."`,
      fanchon: `Fanchon court en rond autour du cheval. "J'ai oublié quelque chose", dit-elle. "Je sais que j'ai oublié quelque chose."`,
      cheval: [`Balthazar regarde le sable, un peu de côté. Il n'a jamais bu. On dirait qu'il y pense.`] },
    hour: { at: { placide: [20, 60], fanchon: [27, 60], cheval: [23, 59] },
      placide: `Placide marche sur la pointe des pieds, à cause des figés. "On dirait la salle, à l'acte trois", dit-il. "Quand il s'arrête."`,
      fanchon: `Fanchon a vendu un billet à un monsieur figé. Elle lui a rendu la monnaie dans la main. "Il viendra peut-être", dit-elle.`,
      cheval: [`Une dame immobile a le bras tendu, tout près du cou de Balthazar. On l'a poussé d'un pas, pour qu'elle puisse le caresser.`] },
  },
};
// Remembered by people as they go: the last word one had with them.
const RECALL = {
  'spore.olympe': [{ when: { chose: { 'confins.tale1': ['egg'] } }, text: `Une poule est assise sur sa traîne. "Elle Nous suit depuis Grangeclaire", dit Olympe. "Nous l'avons nommée comtesse. Il fallait bien l'appeler."` },
    { when: { chose: { 'confins.tale1': ['straw'] } }, text: `"On Nous dit que c'est de la paille", dit-elle. "Nous avons répondu : pas quand Nous la portons."` }],
  'rust.hilarion': [{ when: { chose: { 'confins.tale3': ['table'] } }, text: `Il a une cuillère dans la poche de sa veste. "On m'en a donné une", dit-il. "Pour la prochaine fois. Ils ont dit : la prochaine fois."` },
    { when: { chose: { 'confins.tale3': ['coat'] } }, text: `"J'ai croisé quelqu'un de Lampebasse", dit-il. "Il m'a demandé des nouvelles de Monsieur Lundi. J'ai dit qu'il allait bien. J'étais content pour lui."` }],
  'reef.placide': [{ when: after(5), text: `"C'était une bonne tempête", dit-il. "Je l'ai entendue d'ici. J'ai rentré la tête."` }],
  'reef.olympe': [{ when: { chose: { 'confins.tale4': ['him'] } }, text: `"Il avait un papier, plié en quatre", dit-elle. "Il l'a lu toute la nuit, sous la lampe. Nous avons cru que c'était une facture."` },
    { when: { chose: { 'confins.tale4': ['boss'] } }, text: `"Cunégonde Nous a montré la page", dit-elle. "Il y est question d'une cuisine. Nous avons fait semblant de ne pas savoir ce que c'était."` }],
  'hour.fanchon': [{ when: { chose: { 'confins.tale7': ['box'] } }, text: `"La boîte à tonnerre ronfle, la nuit", ajoute-t-elle. "Un tout petit ronflement. Placide lui a fait un lit."` },
    { when: { chose: { 'confins.tale7': ['sea'] } }, text: `"Cette nuit, il y a eu du vent", ajoute-t-elle. "Un vent d'ici ! Il sifflait la chanson de l'acte deux."` }],
  'hour.placide': [{ when: { asked: 'confins.tale8' }, text: `"Hilarion est parti vers le sud", dit-il. "Il avait la clef dans la main. Il la serrait comme on tient une corde."` }],
};

function camp(cart, [place, from, to]) {
  const { at, ...said } = TALK[cart][place], time = until(from, to);
  return Object.entries(at).map(([key, [x, y]]) => (THINGS[key] ? thing(place, key, x, y, THINGS[key][0], THINGS[key][1], said[key], { ...THINGS[key][2], ...time })
    : person(place, key, x, y, said[key], { ...time, ...(RECALL[`${place}.${key}`] ? { recall: RECALL[`${place}.${key}`] } : {}) })));
}
const actors = place => camp('actors', ACTORS.find(([id]) => id === place)), scenery = place => camp('scenery', SCENERY.find(([id]) => id === place));
const page = (key, x, y, text) => thing('rust', 'page-' + key, x, y, `Une page sous les feuilles`, 'page', text, { verb: 'Écarter les feuilles :', buried: 'confins.tale4', after: { asked: 'confins.tale4' } });
const machine = (key, x, y, name, text) => thing('rust', key, x, y, name, key, text, { verb: 'Faire marcher :', row: 'confins.tale5', after: { asked: 'confins.tale5' }, gone: after(6) });
const foe = (id, place, x, y, name, level, more) => ({ id: `confins.${place}.${id}`, x, y, type: 'enemy', glyph: 'G', name: `${name} niv. ${level}`, enemy: 'confins.' + id, minor: { name, level, brute: true, xp: 0, gold: level * 3 }, ...more });
// Near the carts, once the door has been opened: he sits with the others, and looks up at every noise.
const LED = 'lead:confins.tale9', busy = { asked: 'confins.tale9' };

const REST = {
  'gold.town': actors('gold'), 'bone.town': scenery('bone'), 'spore.town': actors('spore'),
  'rust.wild': [...scenery('rust'),
    page('un', 50, 10, [`Acte un. À côté de chaque réplique du traître, il y a une petite croix, au crayon. C'est là qu'il respire.`, `Dans la marge : "Il ne mange pas assez. En parler à quelqu'un." Et plus bas : "À qui ?"`]),
    page('trois', 33, 82, [`Acte trois, la tempête. Un seul mot est entouré. Autour, le papier est usé comme une marche, à force d'y poser le doigt. Le mot, c'est : "Pardon."`, `Dans la marge : "Il l'oublie tous les soirs. Je le lui souffle tous les soirs. Et il me le répète, très bien, devant tout le monde."`]),
    page('cinq', 67, 74, [`Acte cinq, scène dernière. "Une cuisine. Le traître rentre chez lui. Il est vieux. Il n'ose pas s'asseoir. La Reine n'a plus sa couronne. Elle lui dit :"`, `La suite est sous une tache ronde, de la taille d'un bol.`])],
  'rust.town': [...actors('rust'),
    thing('rust', 'caisse', 25, 20, `La caisse de Placide`, 'caisse', [`C'est écrit au charbon, sur le couvercle, en grosses lettres penchées :`, `"D'abord on l'entend venir. Après on la voit. Après on l'entend pour de bon. Après on est mouillé. P."`], { after: { asked: 'confins.tale5' }, gone: after(6) }),
    machine('vent', 15, 20, `Un tambour de toile`, [`Vous tournez la manivelle. La toile frotte sur les lattes. Cela monte de loin, comme quand on laisse une porte ouverte sur l'hiver.`]),
    machine('eclair', 43, 20, `Un grand miroir de cuivre`, [`Vous le faites basculer. Toute la place devient blanche, le temps de se dire qu'on a laissé du linge dehors.`]),
    machine('tole', 48, 17, `Une plaque de tôle pendue`, [`Vous la secouez par un coin. Le tonnerre roule jusqu'au bout de la rue, et il revient voir s'il n'a rien oublié.`]),
    machine('pois', 37, 20, `Un tamis plein de pois secs`, [`Vous le penchez. Les pois roulent. C'est de la pluie. C'est même exactement de la pluie. On en a froid dans le cou.`])],
  'reef.wild': [...scenery('reef'), ...actors('reef'),
    thing('reef', 'coulisse', 59, 9, `L'envers d'un bateau`, 'coulisse', [`La moitié d'une coque, posée sur le sable. Derrière, on a tendu une toile, avec une fente. On entend des gens s'asseoir, de l'autre côté. Vous êtes en retard d'une barbe.`], { race: 'confins.tale6', after: { asked: 'confins.tale6' }, gone: after(8),
      won: [`Vous passez la barbe par la fente. Une main la prend. Elle tremble un peu. "Merci", dit Hilarion. "Sans elle, ils auraient vu que j'ai le trac."`, `Dans la salle, on siffle déjà. Le rideau n'est pas levé.`] }),
    foe('bronca', 'reef', 72, 21, `La Bronca`, 50, { after: { asked: 'confins.tale7' }, hold: 7,
      wait: [`Cela siffle de partout à la fois. La Bronca aura tout dit`, `La Bronca aura tout dit`, `Elle reprend son souffle. Il ne lui en reste pas beaucoup.`],
      says: [`"Ssss." Cela vient de devant, de derrière, et d'il y a dix ans.`, `"Sors !" crie une voix. "Traître ! On veut la Reine !" On sent qu'elle s'amuse énormément.`, `"C'est lui ! Je l'ai reconnu !" dit un enfant. Il a l'air ravi.`, `Une voix, plus bas que les autres : "Qu'est-ce qu'il joue bien." Personne ne l'avait entendue. On sifflait trop fort.`,
        `"On reviendra demain ?" demande quelqu'un. "Oui ! On apportera des navets !" C'est dit comme on parle d'une fête.`, `Cela siffle moins. "Il a l'air fatigué", dit une vieille dame. "Il devrait manger."`],
      dawn: `À force de l'écouter, on démêle. Il y a les sifflets, et derrière, il y a des gens. Ils se lèvent, ils cherchent leur chapeau, ils rentrent chez eux avec quelque chose à raconter. La Bronca se défait, une voix après l'autre. La dernière applaudit. Elle s'aperçoit qu'elle est toute seule, et elle s'arrête, très gênée.` })],
  'hour.wild': [...scenery('hour'),
    person('hour', 'hilarion', 13, 106, `Hilarion est devant une petite maison. Il lève la main pour frapper. Il se rappelle qu'il a la clef.`, { after: after(7), gone: busy }),
    { ...person('hour', 'hilarion', 23, 65, `Hilarion épluche quelque chose, assis sur une caisse. Il lève la tête à chaque bruit. "J'ai cru que c'était elle", dit-il. "Je crois cela depuis ce matin. C'est agréable."`, { after: busy, gone: after(9), sight: 4 }), id: 'confins.hour.hilarion-feu' },
    thing('hour', 'porte', 17, 105, `Une petite maison`, 'maison', [`La clef tourne. Dedans, il est quatre heures dix. Une casserole fume sur le fourneau. Il y a deux bols sur la table. La soupe est chaude. Elle est chaude depuis vingt ans.`, `Il y a deux chaises, et personne. À côté de la porte, il y a un clou. Il manque un châle.`], { verb: 'Ouvrir :', wide: 1.9, after: after(7) }),
    { ...person('hour', 'marceline', 6, 104, `Le drap ne bouge plus. Il fait très bien le drap.`, { after: after(8), gone: { told: [LED] } }), name: `Quelqu'un derrière un drap`, like: 'marceline-drap' },
    thing('hour', 'linge', 6, 102, `Du linge qui pend`, 'linge', [`Des draps, des torchons, une nappe à carreaux. Ils sèchent depuis vingt ans. Ils doivent être secs. Personne n'ose les rentrer.`], { wide: 1.5, after: after(7) }),
    thing('hour', 'malle', 17, 60, `La malle aux costumes`, 'malle', [`Une très grande malle, peinte en rouge. Il y a un petit trou sur le côté, à hauteur de nez, avec le bord bien poncé.`], { wide: 0.7, after: after(7), gone: after(9) })],
  outlands: [{ id: 'outlands.theatre', x: 31, y: 1, type: 'portal', glyph: '>', name: `Le théâtre des Confins`, to: 'confins.scene', tx: 28, ty: 30, after: after(9) }],
};
// He looks up at every noise, and so does Fanchon while somebody is being led.
REST['hour.wild'].find(e => e.id === 'confins.hour.fanchon').sight = 4;
// What fights, and both ends of the walk in the dark, stand in `entities`; the others beside their people.
const FIXED = new Set(['confins.hour.marceline', 'confins.hour.malle']), fixed = e => e.type === 'enemy' || FIXED.has(e.id);
export function layConfins(world) { for (const [id, list] of Object.entries(REST)) { world[id].entities?.push(...list.filter(fixed)); (world[id].crew ??= []).push(...list.filter(e => !fixed(e))); } }
/** Every road the two carts take, for the tests. */
export const CARTS = { ACTORS, SCENERY };

// --- The theatre ------------------------------------------------------------------------------------
// Eleven cells by seven, a wing on each side, a painted cloth behind and the footlights in front. Cells
// are counted from the far left corner of the stage.
export const STAGE = { left: 23, top: 9, w: 11, h: 7 };
export const CRATES = [[7, 3], [2, 4], [9, 5], [4, 5]];
/** Where the three boxes stand at each act: the palace to begin with, then the port, the forest, the kitchen. */
export const ACTS = [
  { name: `le palais`, at: [[6, 1], [0, 1], [6, 4]], faces: [`Un trône`, `Une statue`, `Un lustre`] },
  { name: `le port`, at: [[7, 2], [1, 1], [3, 4]], faces: [`Une barque`, `Un phare`, `La lune`] },
  { name: `la forêt`, at: [[10, 2], [3, 2], [3, 1]], faces: [`Une souche`, `Un sapin`, `Un hibou`] },
  { name: `la cuisine`, at: [[7, 2], [5, 1], [8, 0]], faces: [`Une table`, `Un fourneau`, `Une porte`] },
];
export const onStage = ([x, y]) => [STAGE.left + x, STAGE.top + y];
/** One of the three painted boxes. `face`: what it shows, an act. */
export const box = (n, face, cell, more = {}) => { const [x, y] = onStage(cell); return { id: 'confins.scene.boite-' + n, x, y, type: 'notice', glyph: '#', name: ACTS[face].faces[n], look: 'confins-boite', box: n, face, wide: 0.5, text: [], ...more }; };
const KITCHEN = [[`Une table peinte sur une boîte, avec un vrai pain. Quelqu'un a apporté deux vraies chaises. Personne ne dit qui.`], [`Le fourneau est peint. La casserole, non. Elle est encore tiède.`], [`Une porte, avec une vraie serrure. Elle ne mène nulle part. On a tous envie de l'ouvrir.`]];
const PALACE = [[`Un trône, vu de face. Sur le côté de la boîte, on voit une barque, et un bout de souche. La quatrième face sent la peinture.`], [`Une statue de quelqu'un d'important. Il lui manque le nez. "Il est à l'acte trois", dit une étiquette.`], [`Un lustre, peint par terre. "Au-dessus, il n'y avait plus de place", dit une étiquette.`]];
const MET = 'trial:confins.tale10', met = { told: [MET] }, ended = (...ways) => ({ chose: { 'confins.tale11': ways } });
// Those of other tales who come to see it, once theirs is told.
const guest = (key, x, y, name, like, tale, text) => ({ id: 'confins.scene.' + key, x, y, type: 'townsfolk', glyph: 'N', name, like, art: 'hero', text: [text].flat(), after: { finished: ['confins.tale10', tale] } });

export function buildStage() {
  const W = 57, H = 35, grid = value => Array.from({ length: H }, () => Array(W).fill(value)), tiles = grid(','), colors = grid('grass'), blocked = grid(false), flora = [];
  let key = 1; const plant = (kind, x, y, wide = 1.3) => { blocked[y][x] = true; flora.push({ x: x + 0.5, z: y + 0.5, kind, wide, key: key++, cells: [[x, y]] }); };
  const { left, top, w, h } = STAGE;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x < 3 || y < 3 || x > W - 4 || y > H - 3) blocked[y][x] = true;
    if (x >= left - 3 && x < left + w + 3 && y >= top && y <= top + h) { tiles[y][x] = '='; colors[y][x] = x >= left && x < left + w ? 'plank' : 'path'; }
    else if (x === 28 && y > top + h && y < H - 2 || y === 18 && x > 13 && x < 43) { tiles[y][x] = ':'; colors[y][x] = 'path'; }
  }
  for (let x = 2; x < W - 2; x += 2) { plant('bush', x, 2, 1.9); if (Math.abs(x - 28) > 2) plant('bush', x, H - 3, 1.9); }
  for (let y = 4; y < H - 3; y += 2) { plant('bush', 2, y, 1.9); plant('bush', W - 3, y, 1.9); }
  for (const [x, y, wide] of [[6, 6, 3], [50, 6, 3], [6, 28, 2.8], [50, 28, 3], [8, 17, 2.6], [48, 18, 2.6]]) plant('oak', x, y, wide);
  for (const [kind, x, y] of [['bush', 14, 5], ['rock', 43, 5], ['bush', 11, 30], ['rock', 45, 30]]) plant(kind, x, y);
  const both = (...what) => thing('scene', ...what), as = (id, who, ...what) => ({ ...person('scene', who, ...what), id: 'confins.scene.' + id }), last = { asked: 'confins.tale11' }, late = { finished: ['confins.tale11'] };
  const entities = [
    { id: 'confins.scene.out', x: 28, y: 32, type: 'portal', glyph: '<', name: 'Relais des Confins', to: 'outlands', tx: 31, ty: 3 },
    // The house: a cloth at the back, lamps in front, a hole in the middle of them, crates, benches.
    both('toile', 28, 8, `La toile de fond`, 'toile', [`Une grande toile peinte. On y a peint un ciel, puis un autre ciel par-dessus. Cela fait un temps variable.`], { wide: 5.5 }),
    both('rampe-ouest', 25, 16, `La rampe`, 'rampe', [`Des lampes, alignées au bord de la scène. Elles éclairent les gens par en dessous. Tout le monde a l'air d'avoir une idée.`], { wide: 2.5 }),
    both('rampe-est', 31, 16, `La rampe`, 'rampe', [`Des lampes, alignées au bord de la scène. L'une d'elles fume. On ne la change pas : elle le fait au bon moment.`], { wide: 2.5 }),
    ...CRATES.map((cell, i) => { const [x, y] = onStage(cell); return both('caisse-' + i, x, y, [`La caisse aux couronnes`, `La caisse à tonnerre`, `La caisse aux barbes`, `La caisse aux navets`][i], 'caisse',
      [[`Trois couronnes, toutes mangées sur les bords. C'est une grande amie des chèvres, cette pièce.`], [`Elle est clouée au sol, par prudence. On entend quelque chose rouler dedans, et s'arrêter quand on écoute.`], [`Vingt barbes noires, bien peignées. Sous la dernière, il y a un petit peigne, et un mot d'une écriture serrée : "Ne pas tirer dessus. Merci."`], [`Des navets, classés par année. Ceux du premier hiver sont enveloppés un par un.`]][i], { wide: 0.5 }); }),
    both('sifflet', 18, 11, `Un sifflet pendu à un clou`, 'sifflet', [`Un sifflet de machiniste, au bout d'un cordon. En dessous, à la craie : "Ne pas toucher. P." Et plus bas : "Jamais. P."`], { trial: 'confins.tale10', verb: 'Souffler :' }),
    ...PALACE.map((text, n) => box(n, 0, ACTS[0].at[n], { id: 'confins.scene.palais-' + n, text, gone: met })), ...KITCHEN.map((text, n) => box(n, 3, ACTS[3].at[n], { id: 'confins.scene.cuisine-' + n, text, after: met })),
    both('trou-froid', 28, 16, `Le trou du souffleur`, 'trou', [`Un trou carré, avec un petit capot en forme de coquille. Dedans, il y a un coussin, très plat, et une écuelle propre.`], { wide: 0.5, gone: last }),
    both('trou', 28, 16, `Le trou du souffleur`, 'trou', [`Il fait noir, et cela sent le poireau. Deux yeux vous regardent. Elle a des cheveux gris, un châle, et une casserole sur les genoux.`, `"Là-bas, elle ne refroidissait pas", souffle-t-elle. "Depuis qu'on a passé la porte de la ville, elle refroidit. Il était temps. Une soupe, c'est fait pour refroidir pendant qu'on appelle."`,
      `"J'ai écrit toute la pièce le premier hiver, pour lui dire une seule phrase, à la fin. Et on a sifflé juste avant." Elle remet le couvercle. "J'ai cru que c'était la réponse."`], { wide: 0.5, lit: true, verb: 'Se pencher :', after: last, gone: late }),
    both('trou-queen', 28, 16, `Le trou du souffleur`, 'trou', [`"Acte un", souffle Marceline. "Levez le menton." Elle a une lampe, maintenant, et un coussin épais. "Il me regarde tout le temps", dit-elle. "Il va finir par oublier son texte."`], { wide: 0.5, lit: true, verb: 'Se pencher :', after: ended('queen') }),
    both('trou-vide', 28, 16, `Le trou du souffleur`, 'trou', [`Le trou est vide. On a laissé le coussin. Une étiquette dit : "Libre. Se renseigner auprès de Marceline. Parler fort, elle ne vous entendrait pas, elle parle."`], { wide: 0.5, after: ended('sister', 'curtain') }),
    both('rideau', 28, 14, `Un rideau fermé`, 'rideau', [`Le rideau est fermé. De l'autre côté, on entend deux cuillères. L'une va vite. L'autre s'arrête souvent, comme si elle regardait la première.`], { wide: 5.5, verb: 'Écouter :', after: ended('curtain') }),
    ...[[21, 22], [35, 22], [21, 25], [35, 25]].map(([x, y], i) => both('banc-' + i, x, y, `Un banc`, 'banc', [[`Quelqu'un a gravé deux initiales, et un navet dans un cœur.`], [`Un banc de bois. Il penche vers la scène. C'est l'usure.`], [`Il y a un coussin oublié, avec un nom brodé. Il est là depuis neuf ans. Le monsieur revient tous les soirs s'asseoir dessus.`], [`Un banc très solide. On peut monter dessus pour siffler, dit une petite pancarte. "On peut aussi s'asseoir", dit une autre, plus récente.`]][i], { wide: 2.4 })),
    both('rang', 28, 28, `Le dernier rang`, 'rang', [`La dernière place du dernier rang. Il n'y a personne. L'herbe est couchée devant, comme si quelqu'un y posait les pieds depuis longtemps.`,
      `Sous le banc, il y a une flaque. Elle a gardé une voix très polie. C'est Kovak. "Je restais toujours, après. Tout le monde s'en allait. Je demandais : et ensuite ? Personne ne savait. Je n'ai rien pris. J'aurais seulement aimé savoir."`], { wide: 1, verb: 'S\'asseoir :', after: { asked: 'confins.tale11' }, gone: late }),
    both('rang-fin', 28, 28, `Le dernier rang`, 'rang', [`La place est vide. Sur le banc, il y a un navet, posé bien au milieu, avec un ruban.`, `Dans la flaque, il ne reste que trois mots, très bas : "Ah. Voilà. Bon." On dirait quelqu'un qui remet son chapeau.`], { wide: 1, verb: 'S\'asseoir :', after: late }),
    // Before the kitchen is up, they wait where they are not in the way.
    person('scene', 'placide', 39, 12, `Placide se tient à côté de la corde du rideau, comme un arbre à côté d'une balançoire. Il incline la tête.`, { recall: [{ when: after(11), text: `"Avant, j'écoutais", dit-il. "L'autre soir, j'ai regardé. C'est une histoire de famille, en fait."` }] }),
    person('scene', 'cunegonde', 24, 19, `Cunégonde accroche l'affiche, trois clous dans la bouche. Elle a barré "Sifflets admis". Elle a écrit à côté : "comme on veut".`, { recall: [{ when: after(11), text: `Une bande de papier neuf est collée sur le titre : "LA REINE, LE TRAÎTRE ET LA SOUPE. Cinq actes et demi."` }] }),
    person('scene', 'hilarion', 16, 14, `Hilarion marche de long en large, en silence. Il répète. "C'est mieux si je n'ai rien à dire", dit-il. "Mais je ne sais pas quoi faire de ma bouche."`, { gone: after(11) }),
    person('scene', 'olympe', 41, 15, `Olympe regarde la page de loin, à bout de bras. Puis elle regarde ses mains.`, { gone: after(11) }),
    as('fanchon-avant', 'fanchon', 32, 19, `"Il reste des places partout", dit Fanchon. "Je vous mets au milieu. Vous me direz ce qu'on voit."`, { gone: after(11) }),
    both('malle', 42, 9, `La malle aux costumes`, 'malle', [`La grande malle rouge. Une couverture est posée dessus, bien bordée.`, `"Chut", dit la malle. "Il répète."`], { wide: 0.7, gone: met }), both('malle-vide', 42, 9, `La malle aux costumes`, 'malle', [`Elle est ouverte. Il reste des robes, une odeur de poireau, et un petit trou pour respirer.`], { wide: 0.7, after: met }),
    both('cheval', 45, 13, `Balthazar, cheval`, 'cheval', [`Balthazar a mis son bouton du dimanche. Il regarde un peu de côté, vers les gens.`], { wide: 0.9 }),
    // Afterwards.
    person('scene', 'fanchon', 32, 19, [`Fanchon a rangé son carnet à souche dans la bouche de Balthazar.`], { after: after(11) }),
    as('olympe-tablier', 'olympe', 26, 11, [`"J'ai repris mon tablier", dit Olympe. "Le lundi seulement. Les autres jours, Nous régnons." Elle a l'air d'avoir trouvé un arrangement.`], { after: ended('queen') }), as('olympe-gants', 'olympe', 41, 15, [`"Elle dit cela mieux que Nous", dit Olympe. "Nous avons décrété que c'était normal."`], { after: ended('sister', 'curtain') }),
    as('hilarion-trou', 'hilarion', 28, 14, [`Hilarion est à genoux au bord de la scène, la tête dans le trou. "Oui", dit-il. "Oui, j'ai mis mon écharpe."`], { after: ended('queen') }),
    as('hilarion-table', 'hilarion', 31, 11, [`Hilarion est à table. Il n'a pas remis la barbe. "On me siffle toujours", dit-il. "Mais ils attendent que j'aie fini mon assiette."`], { after: ended('sister') }),
    person('scene', 'marceline', 29, 11, [`"Asseyez-vous", dit Marceline. Il faut tendre l'oreille, mais on n'a pas l'idée de désobéir. "Vous êtes tout maigre. C'est écrit nulle part que les autres ne mangent pas."`], { after: ended('sister') }),
    guest('ferreol', 19, 20, `Ferréol, arpenteur des terrasses`, 'gold.folk-ferreol', 'gold.tale5', `"La scène fait onze pas", dit Ferréol. "L'affiche en annonce douze. Au théâtre, cela se fait."`),
    guest('gaetan', 37, 20, `Gaétan, apprenti moins maladroit`, 'bone.folk-gaetan', 'bone.tale5', `"C'est moi qui ai planté la moitié des clous de la scène", dit Gaétan. "L'autre moitié tient très bien."`),
    guest('achille', 16, 23, `Achille, passeur`, 'spore.folk-achille', 'spore.tale5', `"On m'a dit qu'il y avait un bateau, à l'acte deux", dit Achille. "Il est peint sur une boîte. C'est le premier que je vois qui ne prenne pas l'eau."`),
    guest('evariste', 40, 24, `Évariste, allumeur de lampes`, 'rust.folk-evariste', 'rust.tale5', `"On m'a confié la rampe", dit Évariste. "Ici, je sais quand allumer. C'est quand les gens se taisent. C'est très bien organisé, un théâtre."`),
    guest('tanguy', 17, 27, `Tanguy, mousse engagé`, 'reef.folk-tanguy', 'reef.tale5', `"Je fais la vague", dit Tanguy. "À l'acte deux. Il faut deux hommes pour la rouler. Onze ans que j'attendais la mer. Ce n'est pas elle, mais c'est moi qui la fais."`),
    guest('octave', 39, 27, `Octave, facteur obstiné`, 'hour.folk-octave', 'hour.tale5', `"J'ai une lettre pour le souffleur", dit Octave. "Vingt ans qu'elle me revient. Pas de nom, pas de signature. Dedans, il y a juste : merci pour le mot de l'acte trois."`),
  ];
  return { id: 'confins.scene', name: 'Le théâtre des Confins', subtitle: 'Cinq actes, et une page', width: W, height: H, large: true, open: true, safe: true, overview: 34, plain: true, theme: 'valombre', chapter: 'SIFFLEZ LE TRAÎTRE', levels: '52 à 55', entry: [28, 30], tiles, colors, blocked, flora,
    // Many of them take each other's place as time goes by: they stand with the crew, like those of the road.
    entities: entities.filter(e => e.type === 'portal'), crew: entities.filter(e => e.type !== 'portal'),
    tone: { grass: [92, 96, 74], path: [196, 164, 118], wood: [156, 108, 70] }, partAt: () => ({ name: 'Le théâtre des Confins', levels: '52 à 55' }), lightPoints: [[25, 15], [31, 15], [28, 10], [20, 19], [36, 19]].map(([x, y]) => ({ x, y, r: 11, power: 0.7, color: [1.6, 1.15, 0.65] })) };
}

/** What was made of twenty years of hisses, from a creature of the sea that left. */
export const confinsEnemies = ENEMIES => ({ 'confins.bronca': { ...ENEMIES['reef.foe0'], name: 'La Bronca', pattern: ['attack', 'gather', 'crush', 'attack', 'bind'], element: 'air' } });
export const CONFINS_BESTIARY = [
  { id: 'confins.bronca', name: 'La Bronca', region: 'La Mer partie', kind: 'Creature', text: `Vingt ans de sifflets, qui ont fini par se trouver. Elle en veut à un homme qui n'existe pas. Celui qui le joue l'a emmenée loin des autres, à pied, en chaussettes.`, tactic: `Elle prend son souffle, puis elle siffle de toutes ses forces : gardez juste après le grand silence. Au bout de sept tours, elle a tout dit.`, weak: 'Terre' },
];

/** Between two steps: where one is awaited. Nothing before the first is done, nor once all is over. */
export function confinsNext(game) {
  const { accepted, completed } = game.townQuests, quest = CONFINS_QUESTS.find(one => !completed.includes(one.id));
  return !quest || quest.tale === 1 || accepted.includes(quest.id) ? null : { name: CONFINS_NAME, step: quest.tale, of: CONFINS_QUESTS.length, where: quest.where };
}
