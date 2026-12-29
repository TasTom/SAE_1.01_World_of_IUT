// Hugues has guarded a gate for twenty years. There has been no wall around it for nineteen.
import { stepOf, sight, thing, person, during, foe, read, heard } from './kit.mjs';

const step = stepOf('hugues', 'crossroads', `Auprès de Hugues, sur la route ou devant sa porte, au Carrefour des Veilleurs.`);

export const HUGUES = {
  id: 'hugues', name: `Hugues`, title: `Hugues, garde de la porte`, trade: `Garde d'une porte sans mur`, tale: `La relève`, area: 'crossroads', at: [51, 15], level: 5, color: '#c8a060',
  text: [`Une porte se dresse au milieu de l'herbe. Il n'y a pas de mur autour. Un homme monte la garde devant, très droit, en armure bien graissée.`, `"Halte", dit-il. "Le mot de passe ?" Il attend un peu. "Je vous rassure, je ne le connais pas non plus."`],
  ask: `"Venez faire une ronde avec moi."`,
  joined: [`"Quitter mon poste ?" Hugues pâlit. Puis il réfléchit. "Mais une ronde, ce n'est pas quitter. Une ronde, c'est garder en marchant."`, `Il ferme la porte à clef, essaie la poignée, fait trois pas, revient essayer la poignée. "Bien", dit-il. "Je suis à vous."`],
  back: [`"Reprise de la ronde", dit Hugues. Il était déjà debout.`], leave: [`"Je rentre tenir la porte", dit Hugues. "On ne sait jamais. C'est même tout ce qu'on sait, dans ce métier."`],
  home: [`Hugues est à son poste. L'herbe autour de la porte a été coupée très court, sauf une pâquerette.`, `"Rien à signaler", dit-il. "Un hérisson. Il avait l'air pressé, je l'ai laissé passer."`],
  road: [`"Rien à signaler", dit Hugues. Il regarde derrière vous. "À part vous. Vous, je le signale."`, `Hugues marche au pas. Quand vous changez de pas, il change aussi, un tout petit peu après, l'air de rien.`, `"Vous avez dormi quatre heures", dit Hugues. "J'ai compté. Ce n'est pas un reproche. C'est un rapport."`],
  trait: { calm: 0.08 }, close: { thorns: 0.04 },
  move: { name: `Derrière moi`, shield: 0.12, texts: [`Hugues se met devant, bouclier levé. "On ne passe pas."`, `"Halte !" crie Hugues. Cela ne les arrête pas. Le bouclier, si.`, `Hugues ferme une porte qui n'existe pas. On jurerait l'entendre claquer.`] },
  boss: [`"Rapport", dit Hugues, essoufflé. "On l'a eu. Fin du rapport." Il a un sourire jusqu'aux oreilles.`, `Hugues ramasse un morceau d'armure qui n'est pas à lui, et le pose bien rangé, au bord.`, `"D'habitude, j'arrive après", dit Hugues. "C'est beaucoup plus bruyant pendant."`],
  fall: [`"Je n'ai pas quitté mon poste", dit Hugues. Il vous a porté jusqu'ici. Il a encore votre sac sur l'épaule.`, `Hugues a monté la garde devant vous toute la nuit. Il dit que c'était la meilleure porte de sa carrière.`],
  guest: { gift: { tonic: 3 }, text: [`Hugues est resté debout sur le seuil un bon moment. On a cru qu'il hésitait. Il regardait comment la porte était montée.`, `"Un mur de chaque côté", dit-il enfin, tout bas. "C'est du luxe."`], again: [`Hugues a mangé deux assiettes de soupe, debout, puis assis. Il a vérifié la poignée en partant.`] },

  talks: [
    { title: `La porte`, text: [`"Vous ne m'avez pas demandé", dit Hugues. "Tout le monde demande. Où est le mur."`, `"Il est tombé la première année. Pas d'un coup. Les gens prenaient une pierre en passant, pour caler une charrette. Je notais les noms. Et puis un matin, il ne restait que la porte. J'ai demandé des ordres. Il n'y avait plus personne à qui demander."`],
      ask: [{ label: `"Pourquoi être resté ?"`, said: `"On m'a dit : restez là jusqu'à la relève." Il réfléchit, honnêtement. "On ne m'a pas dit pourquoi. J'ai pensé que cela viendrait."`, warm: 2 }, { label: `"Elle ferme bien, au moins ?"`, said: `Le visage de Hugues s'éclaire. "Magnifiquement", dit-il. "Venez un jour de vent. C'est elle qui tient, et c'est le vent qui fait le tour."`, warm: 3 }] },
    { title: `Quarante`, text: [`"On était quarante et un", dit Hugues. "La capitaine Bérangère nous comptait tous les soirs. À voix haute. Quand elle disait votre numéro, vous étiez sûr d'exister jusqu'au lendemain."`, `"Moi, j'étais le quarante et un. Elle le disait toujours un peu moins fort, elle arrivait au bout de son souffle."`],
      ask: [{ label: `Compter à voix haute, jusqu'à quarante et un.`, said: `Cela prend un petit moment. À quarante et un, Hugues répond : "Présent." Sa voix se casse au milieu du mot. Il tousse, et il accuse la fumée.`, warm: 4 }, { label: `"Elle est revenue ?"`, said: `"Pas encore", dit Hugues. Il dit cela comme on dit qu'il pleut.`, warm: 1 }] },
    { title: `Le hérisson`, text: [`"En vingt ans, il est passé quatre personnes par la porte", dit Hugues. "Les autres font le tour. Quatre ont frappé."`, `"Il y a eu un enfant, un notaire, une dame qui parlait à sa valise. Et un monsieur très poli, un soir de pluie, avec de l'eau jusqu'aux genoux. Il m'a demandé si je voulais que la nuit dure encore un peu. Je lui ai dit que je n'étais pas autorisé."`],
      ask: [{ label: `"Vous avez dit non à Kovak ?"`, said: `"C'était lui ?" Hugues devient tout blanc, puis tout rouge. "Il avait l'air si déçu. Je lui ai prêté mon parapluie." Il cherche. "Il me l'a rendu, d'ailleurs."`, warm: 3 }, { label: `"Et la dame à la valise ?"`, said: `"Elle est repassée le lendemain, sans la valise", dit Hugues. "Je ne pose pas de questions. C'est moi qu'on paie pour en poser une seule."`, warm: 2 }] },
    { title: `Un métier`, text: [`"Je me demande une chose", dit Hugues. Il se frotte la nuque. "Si on garde une porte et qu'il ne se passe rien, est-ce qu'on l'a bien gardée ? Ou est-ce qu'il ne se serait rien passé quand même ?"`, `"J'ai eu vingt ans pour y penser. J'en suis à : cela dépend des jours."`],
      ask: [{ label: `"Il ne s'est rien passé. C'est la réponse."`, said: `Hugues hoche la tête longtemps. "Rien", répète-t-il, avec une sorte de tendresse. "Sept mille trois cents nuits de rien. Vous avez raison. C'est du beau travail."`, warm: 4 }, { label: `"Le hérisson pense que oui."`, said: `Hugues a un petit rire, qu'il range aussitôt. "Il passe tous les soirs, vous savez. Par la porte. Il pourrait faire le tour."`, warm: 3 }] },
    { title: `Le tour de garde`, text: [`Le feu baisse. Vous vous réveillez. Hugues est assis, pour une fois. Son casque est posé à côté de lui.`, `"J'ai dormi", dit-il. Il a l'air stupéfait. "Une heure. Je me suis dit que vous étiez là." Il regarde ses mains. "C'est cela, la relève, au fond. Quelqu'un qui reste éveillé à votre place."`],
      ask: [{ label: `"Rendormez-vous. C'est mon tour."`, said: `Il vous regarde. Puis il s'allonge, il ferme les yeux, et il se met à ronfler comme une charrette. Vous veillez jusqu'au jour. Il ne se passe rien. C'est du beau travail.`, warm: 5 }, { label: `Mettre une bûche, et ne rien dire.`, said: `La bûche prend. Hugues remet son casque, puis le retire. "On est bien", dit-il. C'est peut-être son rapport le plus court.`, warm: 4 }] },
  ],

  lands: {
    valombre: `"Bonne visibilité", dit Hugues. "Des vaches, à l'ouest. Elles ont l'air en règle."`,
    fen: `"Une porte, ici, il faudrait la mettre à plat", dit Hugues en regardant l'eau.`,
    peaks: `"Des murs partout", souffle Hugues. "Des vrais. Personne ne les a construits, et ils tiennent. C'est vexant."`,
    coast: `Hugues salue le phare. Il salue tout ce qui reste debout la nuit.`,
    dunes: `"On ne peut rien garder, dans le sable", dit Hugues. "J'ai essayé avec une gourde. Elle a coulé dedans."`,
    frost: `"Je garde les pieds au chaud", annonce Hugues. "C'est un début."`,
    wild: `"Qui va là ?" lance Hugues à un arbre. L'arbre craque. "Il a répondu", dit Hugues, impressionné.`,
    ash: `"La terre est tiède", dit Hugues. "Comme une guérite que quelqu'un vient de quitter."`,
    veil: `"Halte", dit Hugues à la brume. L'écho lui répond : "Halte." Ils restent un moment face à face.`,
    moor: `Hugues compte les pierres levées. "Quarante et une", dit-il. Il recompte. Il ne dit rien pendant un bon quart d'heure.`,
    gold: `"C'est beau", dit Hugues devant les blés. "On voit arriver de loin. Enfin, on verrait."`,
    bone: `"Ceux-là ne bougent plus", dit Hugues, tout bas. "Ils ont eu la relève."`,
    spore: `"Je n'aime pas les endroits sans ciel", dit Hugues. "On ne sait pas quand finit la garde."`,
    rust: `Une feuille tombe sur le casque de Hugues. Il ne l'enlève pas. "Une décoration", dit-il.`,
    reef: `"La mer est partie sans prévenir ?" Hugues secoue la tête. "Il fallait laisser quelqu'un pour garder la place."`,
    hour: `"Tout le monde au garde-à-vous", murmure Hugues devant les gens figés. "Je n'ai jamais commandé, et voilà que cela me fait de la peine."`,
    quilt: `"Si la porte est cousue, est-ce qu'elle est fermée ?" demande Hugues. Il y pense encore au village suivant.`,
    ink: `"J'ai un carnet de garde", dit Hugues. "Vingt ans. Il y a écrit : rien. En très belle écriture."`,
    feast: `"Une serrure de cette taille", dit Hugues, "je passerais dedans avec ma lance." Il a l'air tenté.`,
    mimic: `Une porte, au loin, a deux poignées du même côté. Hugues serre les dents. "Ce n'est pas mon secteur", se répète-t-il.`,
    lune: `"J'ai toujours surveillé le sol", dit Hugues. "Si j'avais su que le ciel risquait de tomber."`,
    cache: `"Trente-quatre ans dans la même cachette ?" Hugues siffle entre ses dents. "Quel professionnel."`,
    quai: `"Il a attendu vingt-six ans sur un quai", dit Hugues. Il ajoute, très vite : "C'est différent."`,
    murmure: `Hugues retire ses bottes ferrées et les porte à la main. Il a un trou à la chaussette gauche, et beaucoup de dignité.`,
    rebours: `"Si on recule, est-ce que c'est toujours une ronde ?" Hugues essaie. Il rentre dans un arbre. "Oui", dit-il.`,
    housse: `"Ils gardent leurs chaises", dit Hugues devant les housses. "Mais de quoi ?"`,
    savoir: `"Je sais une chose", dit Hugues. "On ne passe pas." Il regarde les gens passer. "Je savais une chose."`,
    bravo: `On épingle une médaille à Hugues, parce qu'il est arrivé. Il la garde dans sa poche. "Je la mettrai quand j'aurai fini", dit-il.`,
    accord: `"Je propose de fouiller tout le monde", dit Hugues, pour voir. Tout le monde lève les bras. Il est très gêné.`,
    coque: `"Pas un angle, pas une marche", note Hugues. "Un endroit où rien n'arrive. Je croyais que cela me plairait."`,
    seuil: `Hugues regarde toutes ces portes ouvertes. Il en referme une, tout doucement. Quelqu'un dit merci, de l'intérieur.`,
    craie: `"Ils ont tout écrit", dit Hugues. "Même les fautes. Moi, dans le carnet, j'avais mis : rien. Il y avait un hérisson, pourtant."`,
    franc: `"Je m'ennuie à la porte", dit Hugues. Il met la main sur sa bouche. "C'est l'air d'ici", souffle-t-il.`,
    appel: `"Au moins, moi, j'avais un numéro", dit Hugues. Il réfléchit. "Vous, vous dites Hugues. C'est mieux."`,
    isle: `"Une île", dit Hugues. "Un endroit entièrement gardé par de l'eau. J'ai tout à apprendre."`,
    court: `Hugues regarde la Cour et baisse la voix. "Il garde tout, lui", dit-il. "On devrait bien s'entendre. C'est cela qui me fait peur."`,
  },
  recalls: [
    { key: 'rendre', when: { house: 'rendre' }, text: `"Les Rendeurs ?" dit Hugues. "Ils sont passés, une fois, pour me rendre le mur. Une brouette par jour. J'ai dû refuser, je n'avais pas d'ordres."` },
    { key: 'garder', when: { house: 'garder' }, text: `"Vous êtes des Gardeurs !" Hugues se met presque au garde-à-vous. "Collègue", ajoute-t-il, et il en rougit jusqu'au casque.` },
    { key: 'souffle', when: { house: 'souffle' }, text: `"Les Souffleurs éteignent les lampes", dit Hugues. "Je n'ai rien contre. Il faut juste que quelqu'un reste, après."` },
    { key: 'bete', when: { beast: true }, text: `Hugues a fait l'appel, ce matin. Il a compté la bête. "Trois", dit-il. "On est un détachement."` },
    { key: 'maison', when: { finished: [], home: true }, text: `"Votre maison a une porte, des murs, et quelqu'un qui rentre le soir", dit Hugues. "C'est complet. J'ai vérifié."` },
    { key: 'noce', when: { tale: 'noce' }, text: `"Vingt ans à se croiser sans se voir", dit Hugues en repensant aux mariés. "Si seulement il y avait eu un garde."` },
    { key: 'quatre', when: { tale: 'quatre' }, text: `"Ils ont recollé la table, à l'auberge", dit Hugues. "J'y suis passé. On m'a donné un bol. On ne m'a pas demandé le mot de passe."` },
    { key: 'fin', when: { over: true }, text: `"Il paraît que le matin est revenu", dit Hugues. "Je l'ai vu passer. Il n'a pas fait le tour. Il a pris la porte."` },
  ],
  idle: [`Hugues siffle un air de caserne. Il s'arrête toujours à la même note, par discipline.`, `"Si on se perd", dit Hugues, "restez où vous êtes. C'est ma spécialité."`, `Hugues essuie son bouclier avec sa manche, puis sa manche avec son bouclier.`, `"Une fois, j'ai arrêté quelqu'un", dit Hugues. "C'était le nouveau. Il était en avance."`, `Hugues ramasse une pierre, la soupèse, et la met dans sa poche. "Pour le mur", dit-il. "Il faut bien commencer."`, `"Vous marchez devant, je marche derrière", dit Hugues. "Comme cela, on arrive des deux côtés."`, `Un caillou roule. Hugues a déjà la main sur sa lance. Le caillou s'arrête. "Bien", dit Hugues.`, `"À cette heure-ci", dit Hugues, "le hérisson passe." Il a l'air de penser à quelqu'un de sa famille.`],
};

export const HUGUES_QUESTS = [
  step(1, `Une ronde`, {
    offer: [`"Tant qu'à faire une ronde", dit Hugues, "autant la faire bien. Il y avait trois autres postes, le long de la route. Le bois, le marais, la montagne. Je n'ai plus de nouvelles depuis..." Il calcule. "Dix-neuf ans et demi."`, `"Ce n'est pas que je m'inquiète. C'est que le règlement dit : un rapport par jour. Ils me doivent sept mille rapports chacun."`],
    reminder: `Faire la ronde des trois postes avec Hugues : dans la Lisière, dans les Marches noyées, dans les Monts de Fer.`,
    needs: [read('route.hugues.poste-bois', `Le poste du bois`), read('route.hugues.poste-marais', `Le poste du marais`), read('route.hugues.poste-montagne', `Le poste de la montagne`)],
    complete: [`Hugues a les trois mots dans la main. Il les met dans l'ordre, puis dans l'autre ordre. Cela dit toujours la même chose.`, `"Ils ont tous eu la relève", dit-il. "Tous. La même semaine." Il plie les papiers en quatre, très soigneusement. "On a dû m'oublier. Cela arrive. Je suis au bout de la liste."`],
    after: `"Les trois postes sont vides, et propres", dit Hugues. "J'ai signé pour eux."` }),

  step(2, `Quarante hommes, quarante`, {
    offer: [`"La capitaine n'oublie personne", dit Hugues. Il l'a dit trois fois depuis hier. "Si elle n'est pas revenue, c'est qu'elle est empêchée. Il faut la trouver. Pour lui dire que je vais bien."`, `"Une colonne de quarante, cela se remarque. Demandons aux gens qui portent des choses. Ils regardent toujours la route."`],
    reminder: `Demander la route de la colonne à Runa (Forgehaute), Sila (Port-Lanterne) et Tarek (Mirage-sur-Sel). Puis dire à Hugues où est la capitaine.`,
    hears: {
      'peaks.town.folk0': [`"Une colonne ?" dit Runa. "J'étais petite. Une femme les comptait, en marchant. Elle est arrivée à quarante, elle s'est arrêtée au milieu du pont, elle a froncé les sourcils. Et puis il s'est mis à neiger, et tout le monde a couru."`],
      'coast.town.folk0': [`"Ils ont vendu leurs quarante paires de bottes ferrées", dit Sila. "Ici, au port. Ils ont acheté des sandales. On ne prend pas la mer en sandales. On va là où il fait chaud."`],
      'dunes.town.folk0': [`"Je ne connais pas de capitaine", dit Tarek. "Mais il y a une dame, près du puits. Depuis qu'elle est là, on fait la queue par ordre de taille. L'eau n'a jamais été aussi bien élevée."`],
    },
    needs: [heard('hugues.tale2', 'peaks.town.folk0', `Ce que Runa a vu`), heard('hugues.tale2', 'coast.town.folk0', `Ce que Sila a vendu`), heard('hugues.tale2', 'dunes.town.folk0', `Ce que Tarek a remarqué`)],
    prompt: [`"Alors ?" demande Hugues. Il se tient très droit. "Où est-elle ?"`],
    options: [
      { value: 'snow', label: `Sous la neige, au col`, wrong: `"Non", dit Hugues. "Ils ont vendu leurs bottes après. On ne vend pas ses bottes quand on est sous la neige. On les garde." Il a eu très peur. "Réfléchissons encore."` },
      { value: 'sea', label: `En mer, avec ses hommes`, wrong: `"En sandales ?" Hugues secoue la tête. "Elle nous faisait lacer les bottes pour traverser une flaque. Réfléchissons encore."` },
      { value: 'well', label: `À Mirage-sur-Sel, près du puits`, line: [`"Par ordre de taille", répète Hugues. Il s'assoit sur une borne. C'est la première fois que vous le voyez s'asseoir sans permission.`, `"C'est elle. Elle est à trois semaines de marche. Il y a vingt ans qu'elle est à trois semaines de marche."`], reward: { gold: 90, xp: 20, item: 'elixir', count: 1 }, after: `"Près du puits", dit Hugues. "Je pense à ce que je vais lui dire. J'en suis à : bonjour."` },
    ],
    complete: [], after: `"Près du puits", dit Hugues. "Je pense à ce que je vais lui dire. J'en suis à : bonjour."` }),

  step(3, `La Relève`, {
    offer: [`"J'ai fait un drôle de rêve", dit Hugues. "Une armure venait vers la porte. Elle disait : c'est mon tour. J'ouvrais le casque. Il n'y avait personne. Il y avait toutes les nuits où j'ai cru entendre des pas."`, `Un marchand a vu la même chose, dans les Sables de verre, et lui ne dormait pas. "Elle me cherche", dit Hugues. "Je préfère que ce soit moi qui la trouve."`, `"Ne la frappez pas trop fort. Elle a fait la route à pied."`],
    reminder: `Tenir face à La Relève, dans les Sables de verre, jusqu'à ce qu'elle ait fini son tour.`, needs: [{ kind: 'defeated', id: 'hugues.releve', label: `La Relève a fini son tour` }],
    complete: [`Il ne reste qu'un casque vide dans le sable. Hugues le ramasse, souffle dedans pour enlever le sable, et le pose sur sa propre tête, par-dessus l'autre.`, `"Il était en retard", dit-il. "Il n'osait plus arriver. Je connais cela : au bout de dix minutes on court, au bout de vingt ans on se cache."`],
    after: `Hugues a gardé le deuxième casque. Il y fait chauffer la soupe. "Il sert", dit-il. "C'est ce qu'il voulait."` }),

  step(4, `Rompez`, {
    offer: [`Hugues a ciré ses bottes. Il a ciré aussi les vôtres, dans la nuit, sans le dire.`, `"Allons-y", dit-il. "Elle est près du puits. Si je me mets à reculer, vous me poussez. Pas fort. Au milieu du dos."`],
    reminder: `Accompagner Hugues auprès de la capitaine Bérangère, à Mirage-sur-Sel. Puis lui parler.`,
    hears: { 'route.berangere': [`Elle compte les seaux. Elle arrive à quarante. Elle lève les yeux, et elle s'arrête.`, `"Je me suis toujours trompée d'un", dit Bérangère, très lentement. "Au pont, sous la neige. J'ai dit quarante, et cela sonnait faux. Je me suis dit : tu as oublié de te compter toi. Vingt ans, que je me dis cela. Le soir, je compte n'importe quoi, et il en manque un."`, `Elle regarde Hugues. Elle a la bouche qui tremble. "Quarante et un", dit-elle.`, `"Présent", dit Hugues.`] },
    needs: [heard('hugues.tale4', 'route.berangere', `Le quarante et unième`)],
    prompt: [`Ils ont bu de l'eau, debout, puis assis, sans beaucoup parler. Hugues revient vers vous. "Elle demande quels sont mes ordres", dit-il. "Je lui ai dit que c'était à elle de les donner. Elle dit que non, plus maintenant." Il tourne la clef de la porte entre ses doigts. "Vous, vous diriez quoi ?"`],
    options: [
      { value: 'free', label: `"Rompez, Hugues. La garde est finie."`, line: [`Hugues retire son casque. Il a une marque rouge tout autour du front, et des cheveux gris qu'il n'avait jamais vus.`, `Il donne la clef à Bérangère. Elle la met dans le puits. On entend un tout petit bruit, et puis de l'eau. "Et maintenant ?" demande Hugues. "Maintenant", dit-elle, "tu fais ce que tu veux." Il se tourne vers vous. "Alors une ronde", dit-il.`], reward: { gold: 160, xp: 20, item: 'elixir', count: 2 }, after: `"Je ne garde plus rien", dit Hugues. "Je regarde. C'est presque le même geste, et cela fait beaucoup moins mal au dos."` },
      { value: 'open', label: `"Gardez la porte, mais ouverte."`, line: [`Hugues réfléchit si fort que son casque bouge. "Ouverte", dit-il. "Alors les gens entreraient. Et je leur dirais bonjour."`, `Bérangère sort un crayon, corrige quelque chose sur un vieux papier, et le lui tend. Sous "mot de passe", il y a maintenant : "Bonjour." Hugues le plie et le range contre son cœur, côté gauche, sous l'armure.`], reward: { gold: 160, xp: 20, item: 'elixir', count: 2 }, after: `"La porte est ouverte", dit Hugues. "Onze personnes, la semaine dernière. Elles auraient pu faire le tour. Elles ont toutes dit le mot de passe."` },
      { value: 'wall', label: `"Et si on remontait le mur ?"`, line: [`Il y a un silence. Puis Hugues vide ses poches. Il en sort des pierres. Il y en a dix-neuf.`, `"Une par ville", dit-il. "Je ne savais pas pourquoi." Bérangère siffle dans ses doigts. Quarante têtes grises sortent de quarante maisons. "Qui a encore des bottes ?" demande-t-elle. Personne. "Tant pis. On y va en sandales."`], reward: { gold: 160, xp: 20, item: 'elixir', count: 2 }, after: `"Le mur monte", dit Hugues. "Trois rangs. On a fait un trou en bas, à gauche. Pour le hérisson."` },
    ],
    complete: [], after: `Hugues a l'air plus léger. Il a pourtant deux casques.` }),
];

export const HUGUES_PLACES = [
  thing('hugues', 'porte', 'crossroads', 49, 15, `La porte de Hugues`, 'porte', [`Une belle porte de chêne, dans son cadre, au milieu de l'herbe. La poignée brille. Le paillasson est usé d'un seul côté.`, `Un écriteau : "Sonnez." Il n'y a pas de sonnette. Un autre, dessous : "Frappez, alors."`], { wide: 1 }),
  sight('hugues', 'poste-bois', 'forest', 50, 81, `Une guérite`, 'guerite', [`Une guérite, mangée par le lierre. Un papier est épinglé au fond : "Relevé ce matin. J'ai laissé la soupe sur la pierre. Bon courage au suivant."`, `Hugues cherche la soupe du regard. "Il n'y a pas eu de suivant", dit-il. Il arrache un peu de lierre, pour que la porte ferme.`], during('hugues.tale1')),
  sight('hugues', 'poste-marais', 'fen.wild', 23, 20, `Une guérite sur pilotis`, 'guerite', [`La guérite penche. Dedans, une paire de bottes pleines d'eau, et un mot : "Relevé mardi. Les bottes sont restées, elles ne voulaient pas venir."`, `Hugues vide les bottes. Un têtard en sort, l'air contrarié. "Affaire personnelle", note Hugues, et il remet un peu d'eau.`], during('hugues.tale1')),
  sight('hugues', 'poste-montagne', 'peaks.wild', 16, 36, `Une guérite dans la neige`, 'guerite', [`Celle-ci est impeccable. Sur le mur, des bâtons gravés, par paquets de sept. Il y en a trois paquets, puis : "Relevé ! On rentre tous ! La capitaine fait le compte au pont."`, `Hugues passe le doigt sur le mot "tous". Il le suit deux fois, comme s'il apprenait à l'écrire.`], during('hugues.tale1')),
  foe('hugues.releve', 'dunes.wild', 45, 30, `La Relève`, 'hugues.tale3', {
    wait: [`L'armure avance d'un pas. La Relève aura fini son tour`, `La Relève aura fini son tour`, `L'armure salue. Elle a presque fini.`],
    says: [`"C'est mon tour", dit une voix, très loin au fond du casque. "Excusez le retard."`, `"Je me suis trompé au carrefour. Le lendemain, je n'ai pas osé."`, `"Il est encore là ?" demande l'armure. Hugues lève la main. "Oh", dit l'armure. Elle frappe plus fort. C'est la honte, cela tape toujours à côté.`, `"Une nuit de retard, on s'excuse. Mille nuits, qu'est-ce qu'on dit ?"`, `"On dit bonsoir", répond Hugues. Le casque se tourne vers lui. Il y a du vent dedans.`, `"Tout est calme ?" demande l'armure. "Tout est calme", dit Hugues. "Alors je signe", souffle-t-elle. Elle cherche un crayon.`],
    dawn: `L'armure se met au garde-à-vous, à côté de Hugues, exactement à côté, comme on fait à la fin d'une nuit. "Rien à signaler ?" "Rien à signaler", dit Hugues. "Allez dormir." Les pièces se posent dans le sable, l'une après l'autre, sans un bruit.` }),
  person('berangere', 'dunes.town', 19, 13, `Bérangère, au puits`, [`Une grande femme aux cheveux blancs range les seaux par ordre de taille. Elle les compte. Elle fronce les sourcils, et elle recompte.`], { recall: [{ when: { chose: { 'hugues.tale4': ['free'] } }, text: [`"Il m'a écrit", dit-elle. "Une carte. Il y a marqué : rien à signaler. Et dessous, trois pages."`] }, { when: { chose: { 'hugues.tale4': ['open'] } }, text: [`"Je compte jusqu'à quarante et un, maintenant", dit-elle. "Cela tombe juste. Je dors comme un seau."`] }, { when: { chose: { 'hugues.tale4': ['wall'] } }, text: [`"On y retourne au printemps", dit-elle. "Il manque un rang, et quelqu'un a pris une pierre pour caler une charrette. Hugues a noté son nom."`] }] }),
];
export const HUGUES_BEASTS = {
  foes: { 'hugues.releve': { from: 'dunes.foe0', name: `La Relève`, pattern: ['attack', 'gather', 'crush', 'attack', 'bind'], element: 'terre' } },
  pages: [{ id: 'hugues.releve', name: `La Relève`, region: `Les Sables`, kind: 'Creature', text: `L'armure de celui qui devait remplacer Hugues, il y a vingt ans, et qui s'est trompé au carrefour. Plus on est en retard, plus il est difficile d'arriver.`, tactic: `Elle est toujours à votre mesure. Tenez sept tours : elle aura fait le sien. Gardez quand elle prend son élan.`, weak: 'Air' }],
};
