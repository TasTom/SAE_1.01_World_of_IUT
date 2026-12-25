// "La rue qui flotte": the great quest of the sea. A village that lost its ground carries its front doors on
// a raft, from island to island, and looks for a place to put its street down. Ten steps, seven stops, and one
// beach of the land that has no name yet. Docs: ../../docs/LORE.md, REGION_FORMAT.md ("Une quête de continent").
// Pure data and one place, the beach; its trial is in ordeals/large.mjs.
import { xpToNext } from './progression.mjs';

const event = (name, label) => ({ kind: 'event', event: name, label });
const after = (...done) => ({ finished: done.map(n => 'large.tale' + n) });
const asked = n => ({ asked: 'large.tale' + n });
const heard = (n, who, label) => event(`hear:large.tale${n}:${who}`, label);

export const LARGE_NAME = 'La rue qui flotte';
// The isles belong to no region, so what a step teaches is written here: a part of the level of its isle.
export const LEVELS = { 2: 22, 3: 28, 4: 34, 5: 45, 6: 54, 7: 70, 8: 81, 9: 82, 10: 82 };
const pay = (n, more) => ({ gold: 60 + (LEVELS[n] || 17) * 4, xp: LEVELS[n] ? Math.round(xpToNext(LEVELS[n]) * 0.15) : 20, ...more });
const TONIC = count => ({ item: 'tonic', count }), ELIXIR = count => ({ item: 'elixir', count });
const step = (n, town, giver, name, where, rest) => ({ id: 'large.tale' + n, tale: n, share: 'road', requires: n > 1 ? ['large.tale' + (n - 1)] : [], town, giver: 'large.' + giver, name, where, ...rest });

export const LARGE_QUESTS = [
  step(1, 'coast.town', 'coast.pelagie', `Bateau ou rue`, `Le radeau aux six portes, sur la place de Port-Lanterne, à l'ouest de Marin.`, {
    offer: [`"Pélagie, maire de Quinze-Marches", dit la dame. "Un village de pêche. Son quai avait quinze marches. La mer en montait une par an. Nous sommes partis sur la dernière."`,
      `"On ne pouvait pas emporter les maisons. Chaque famille a pris sa porte. Le soir, chacun passe la sienne, et il est chez lui. Au début, on était quinze. Il reste six portes. Les autres ont trouvé."`,
      `"Le port ne sait pas où nous ranger. Un bateau paie l'ancrage. Une rue paie le balayage. Demandez autour de vous, voulez-vous ? Moi, dès que j'ouvre la bouche, on me tend un formulaire."`],
    reminder: `Le radeau est-il un bateau ou une rue ? Demander à Sila et à Jor, à Port-Lanterne.`,
    hears: {
      'coast.town.folk0': [`"Si cela a des portes, c'est une rue", dit Sila. "J'ai tiré des filets toute ma vie. Je n'ai jamais vu un poisson sonner."`],
      'coast.town.folk1': [`"Cela flotte", dit Jor. "Cela penche, et le vieux monsieur vomit. C'est un bateau. C'est même un bateau plutôt réussi."`],
    },
    needs: [heard(1, 'coast.town.folk0', `Avis de Sila`), heard(1, 'coast.town.folk1', `Avis de Jor`)],
    prompt: [`Pélagie a sorti une planche neuve et un pot de peinture. Elle vous tend le pinceau. "Alors, qu'est-ce qu'on écrit ?"`],
    options: [
      { value: 'luggage', label: `Des bagages`, wrong: `"Des bagages", répète Pélagie. Derrière elle, quelqu'un referme doucement sa porte. On cherche autre chose.` },
      { value: 'street', label: `Une rue. Elle s'appelle la Rue Flottante`, reward: pay(1, TONIC(2)),
        line: [`Vous peignez : RUE FLOTTANTE. Le port vous envoie un balayeur. Il balaie les six seuils, salue, et tombe à l'eau en descendant du trottoir.`, `"Une rue", dit Pélagie. Elle passe la main sur les lettres. Elle se met de la peinture partout. "Cela fait onze ans que je n'habitais plus dans une rue."`],
        after: `"On va vers le sud", dit Pélagie. "Marin nous montre l'Île-Tortue. Il dit qu'elle est très patiente."` },
      { value: 'boat', label: `Un bateau. Il lui faut une corne`, reward: pay(1, TONIC(2)),
        line: [`Jor court chercher une vieille corne de brume. Honoré souffle dedans. Toutes les mouettes de la côte se lèvent, et une dame, à l'autre bout du port, laisse tomber son panier.`, `"Un bateau", dit Pélagie. "Bon. Au moins, un bateau, cela va quelque part."`],
        after: `"On va vers le sud", dit Pélagie. "Marin nous montre l'Île-Tortue. Il dit qu'elle est très patiente."` },
    ] }),

  step(2, 'isle.turtle', 'turtle.albertine', `Du pain sans bruit`, `Le radeau, près du ponton de l'Île-Tortue. Marin y mène depuis Port-Lanterne.`, {
    recall: [{ when: { chose: { 'large.tale1': ['street'] } }, text: `La planche RUE FLOTTANTE est clouée au bord du radeau. Quelqu'un a ajouté, dessous : "Pas de porte sans s'essuyer les pieds."` },
      { when: { chose: { 'large.tale1': ['boat'] } }, text: `La corne pend au mât. On a mis une chaussette dedans, à cause de la tortue.` }],
    offer: [`"Albertine. Je fais le pain", dit la dame aux manches retroussées. "Sur l'eau, c'est dur. La pâte lève d'un côté. On a des miches qui regardent toutes vers l'est."`,
      `"Ici, le sol est tiède. J'ai posé la main dessus, et j'ai pensé : enfin un four. Et puis j'ai lu le panneau. Pas de cri, pas de saut, pas de grand feu."`,
      `"La petite n'a jamais mangé de pain cuit à terre. Elle a neuf ans. Aidez-moi. Mais tout bas."`],
    reminder: `Faire du pain avec Albertine sur l'Île-Tortue, sans réveiller la tortue.`, needs: [],
    brew: [
      { prompt: [`La pâte est froide, et de mauvaise humeur. D'habitude, Albertine la jette dix fois sur la table. On l'entend dans tout le village. Comment la réveiller ici ?`], options: [
        { value: 'slap', label: `La jeter une seule fois, mais bien`, said: `Un seul bruit. Le sol se soulève d'un doigt, et retombe. Tout le monde se regarde.`, wrong: `Au milieu de la cuisson, l'île soupire. La miche roule jusqu'à l'eau. Un crabe la prend sans ralentir. "On recommence", souffle Albertine.` },
        { value: 'hands', label: `La garder dans les mains`, said: `Vous la tenez à deux, comme on tient un oiseau. Elle se réchauffe. Au bout d'un moment, elle bouge toute seule.` },
        { value: 'song', label: `Lui chanter quelque chose`, said: `Honoré chante. La pâte ne lève pas. Elle s'étale.`, wrong: `La miche sort plate, avec un air vexé. "Il chante faux", dit Albertine. "Elle l'a pris pour elle." On recommence.` },
      ] },
      { prompt: [`Il faut de la chaleur, maintenant. Sans grand feu.`], options: [
        { value: 'fire', label: `Un petit feu. Tout petit`, said: `C'est un petit feu. Il a des amis.`, wrong: `L'île lève la tête. On ne savait pas qu'elle avait une tête de ce côté-là. On éteint, on s'excuse. "On recommence", dit Albertine.` },
        { value: 'shell', label: `Une écaille noire, en plein soleil`, said: `L'écaille est brûlante depuis midi. Vous posez la pâte dessus, avec une feuille. L'île s'étire un peu. On dirait qu'on lui gratte le dos.` },
        { value: 'breath', label: `Souffler dessus, tous ensemble`, said: `Six personnes soufflent. Philémon doit s'asseoir.`, wrong: `La pâte est toujours froide. Les gens, eux, sont très rouges. On recommence.` },
      ] },
      { prompt: [`Et comment savoir qu'il est cuit ? Chez elle, Albertine tapait dessus avec les doigts.`], options: [
        { value: 'smell', label: `Attendre que quelqu'un se retourne`, said: `On attend. L'odeur fait le tour de la crique. Josse se retourne. Puis Colline. Puis l'île, tout entière, d'un quart de tour, très lentement.` },
        { value: 'knock', label: `Taper dessus quand même`, said: `"Toc", fait le pain. "Toc", répond quelque chose, sous vos pieds.`, wrong: `L'île croit qu'on frappe. Elle ouvre. Il faut un moment pour récupérer la farine, et Philémon. On recommence.` },
        { value: 'count', label: `Compter jusqu'à mille`, said: `Philémon compte. Il s'arrête à six cents pour corriger quelqu'un.`, wrong: `Le pain est noir. Philémon dit que le compte était juste. On recommence.` },
      ] },
    ],
    complete: [`Colline descend du radeau pour prendre sa part. C'est la première fois qu'elle marche ailleurs que sur l'eau. Le sol monte et descend un peu, comme quelqu'un qui dort. "Ah, celui-là, ça va", dit-elle.`,
      `Elle fait onze pas. Au douzième, elle s'aperçoit que tout le monde la regarde. Elle continue quand même, mais avec du style.`,
      `"Ce n'est pas ici", dit Pélagie, le soir. "C'est une île qui a sa vie. On ne pose pas une rue sur quelqu'un qui dort." Albertine garde un morceau de croûte pour demain. Elle garde toujours un morceau pour demain.`],
    after: `"Honoré veut voir l'Atoll des perles", dit Albertine. "Il paraît que les phrases y restent. Il a des lettres en retard."`, reward: pay(2, ELIXIR(1)) }),

  step(3, 'isle.atoll', 'atoll.honore', `Courrier en souffrance`, `Le radeau, près du ponton de l'Atoll des perles.`, {
    offer: [`"Honoré, facteur", dit l'homme à la sacoche. "Je fais ma tournée tous les matins. Six portes, dix-huit pas. Je mets une heure. J'essaie de ne pas aller trop vite, après il n'y a plus rien."`,
      `"Ici, tout ce qu'on dit sur l'eau finit dans le sable. On m'a montré. Il y a des phrases de chez nous. Des phrases qui ne sont jamais arrivées. Vous comprenez que je ne peux pas laisser cela par terre."`,
      `"Il y en a trois. Creusez, voulez-vous ? Moi, je ne lis pas le courrier des autres. Enfin, jamais tout haut."`],
    reminder: `Déterrer trois phrases perdues, autour du lagon de l'Atoll des perles. Plus on approche, plus c'est chaud.`,
    needs: [['nord', `Phrase du nord`], ['ouest', `Phrase de l'ouest`], ['sud', `Phrase du sud`]].map(([way, label]) => event('read:large.atoll.phrase-' + way, label)),
    prompt: [`Honoré prend les deux premières, et les met dans sa sacoche, à la bonne place. La troisième, il la tient un moment sans rien dire. Il a reconnu la voix.`,
      `"C'est Pélagie", dit-il. "Le dernier soir, sur le quai. Elle a parlé à une flaque. Elle ne l'a raconté à personne." Il baisse le ton. "Et on dirait bien que quelqu'un a répondu oui. Qu'est-ce qu'on en fait ?"`],
    options: [
      { value: 'aloud', label: `La lire à tout le monde, au dîner`, wrong: `Honoré ferme sa sacoche. "Une lettre a une adresse", dit-il. Il attend que vous trouviez mieux.` },
      { value: 'give', label: `La remettre à Pélagie. C'est la sienne`, reward: pay(3, TONIC(3)),
        line: [`Honoré ajuste sa casquette. Il va frapper à la porte bleue, qui est à trois pas. "Courrier", dit-il.`, `Pélagie lit. Elle s'assied sur le seuil. "Je croyais que j'avais parlé toute seule", dit-elle. Plus tard, on la voit compter les portes. Elle les compte deux fois.`],
        after: `"Elle m'a dit merci", dit Honoré. "Puis elle m'a demandé si la glace, au nord, c'était solide. Alors on va voir la glace."` },
      { value: 'leave', label: `La remettre dans le sable`, reward: pay(3, ELIXIR(1)),
        line: [`Vous la reposez où elle était. L'eau vient, et la recouvre. Elle est toujours là, dessous. On l'entend un peu.`, `Honoré ouvre son carnet. Il cherche une case, il n'y en a pas. Il écrit, dans la marge : "Une lettre. Vue. Pas remise." En trente ans, c'est la première. Il passe devant la porte bleue sans lever les yeux.`],
        after: `"On va au nord", dit Honoré. "Pélagie veut voir la glace. Je ne lui ai rien dit. J'ai mal dormi."` },
    ] }),

  step(4, 'isle.ice', 'ice.colline', `Une porte dans le vent`, `Le radeau, près du ponton des Dents de givre.`, {
    offer: [`Une petite fille se tient au milieu de la glace, les bras écartés. Elle a les genoux qui tremblent. "Cela ne bouge pas", dit-elle. "C'est horrible. Comment vous faites ?"`,
      `"Je m'appelle Colline. C'est à cause d'un livre. Il paraît que c'est de la terre qui monte, mais doucement. Philémon dit qu'il m'en montrera une. Il dit cela depuis longtemps."`,
      `"Et ma porte est partie. Le vent s'est mis dedans, et elle a filé sur la glace, toute droite, comme une voile. Je ne peux pas courir, ici. Je tombe. Vous, vous avez des jambes de terre ! S'il vous plaît !"`],
    reminder: `Rattraper la porte de Colline, qui file sur la glace vers l'est, avant qu'elle ne soit trop loin. Trop tard ? Le vent tourne, et elle revient.`,
    race: { steps: 58, label: `Courir après la porte`, text: [`"Vers l'est !" crie Colline. "Un peu au nord ! Elle est violette ! Si elle grince, c'est qu'elle a peur !"`] },
    needs: [event('race:large.tale4', `La porte de Colline rattrapée`)],
    prompt: [`Vous rapportez la porte sur le dos. Il y a deux poignées : une à la bonne hauteur, et une autre, plus bas, que Josse a vissée un jour.`,
      `"C'est la porte de mes parents", dit Colline. "Ils sont tombés malades le même hiver, sur l'eau. J'avais deux ans. Alors, le lundi, je dors chez Josse. Le mardi chez Honoré. J'ai quelqu'un pour tous les soirs. Le dimanche, je dors derrière la mienne."`,
      `"Les autres, le soir, ils sentent leur maison. Moi, je ne sens rien. Je n'y suis jamais allée." Elle essuie la poignée du bas. "Quand on aura trouvé, on n'aura plus de radeau. C'est ça ?"`],
    options: [
      { value: 'forget', label: `Tu oublieras le radeau. Tu es petite`, wrong: `"Je n'oublie rien", dit Colline. Elle vous récite les six derniers jours, repas compris. Vous cherchez autre chose à dire.` },
      { value: 'sea', label: `La mer reste. Et tu auras des voisins des deux côtés`, reward: pay(4, TONIC(3)),
        line: [`Elle réfléchit. "Des deux côtés", dit-elle. "Même le dimanche ?" Vous dites : surtout le dimanche.`, `Elle fait un pas sur la glace. Puis un autre. Elle tombe. "Elle est dure", dit-elle, étonnée. "Mais elle ne s'en va pas."`],
        after: `"Josse a vu des mâts, au loin", dit Colline. "Il dit que c'est une île avec plein de bateaux qui ne servent plus."` },
      { value: 'boat', label: `On te gardera un bateau. Un petit`, reward: pay(4, ELIXIR(1)),
        line: [`"Un vrai ?" demande Colline. Josse, qui est vert, et qui déteste la mer plus que tout, lève la main sans ouvrir les yeux. "Je sais les faire", dit-il.`, `Il commence le soir même, avec trois planches. Il se tourne souvent pour respirer. Il ne s'arrête pas.`],
        after: `"Josse a vu des mâts, au loin", dit Colline. "Il cherche du bois pour mon bateau. Il dit que c'est une île où il y en a trop."` },
    ] }),

  step(5, 'isle.wrecks', 'wrecks.josse', `Le radeau sur la plage`, `Le radeau, près du ponton de l'Île aux épaves.`, {
    recall: [{ when: { chose: { 'large.tale4': ['boat'] } }, text: `Une petite coque est posée sur ses genoux. Elle a la taille d'une baignoire. Il la ponce en regardant ailleurs.` },
      { when: { chose: { 'large.tale4': ['sea'] } }, text: `Colline marche en rond autour de lui. Elle compte ses pas à terre. Elle en est à deux cent six.` }],
    offer: [`"Josse", dit le vieux pêcheur. Il est gris, puis vert, puis gris. "Soixante ans de mer. Soixante ans que je suis malade. Je pensais que cela passerait."`,
      `"Dites. Il y a un radeau échoué, au sud. C'est le nôtre. J'ai reconnu la planche que j'ai changée hier. Ici, les épaves sont en avance, à ce qu'on dit. Allez voir. Moi, je n'ai pas envie de me pencher dessus."`,
      `"Et il y a autre chose. Une vague nous suit, depuis Quinze-Marches. Une grande. Elle a des petites cuillères dedans. Elle est au nord, elle attend. Je ne sais pas ce qu'elle veut. Je lui dois peut-être de l'argent."`],
    reminder: `Regarder l'épave, au sud du camp, puis tenir tête à la Rapporteuse, au nord-ouest, jusqu'à ce qu'elle ait tout dit.`,
    needs: [event('read:large.wrecks.epave', `Épave examinée`), { kind: 'defeated', id: 'large.wrecks.rapporteuse', label: `Rapporteuse écoutée` }],
    prompt: [`La Rapporteuse a posé sur le sable tout ce qu'elle porte depuis onze ans : quatorze cuillères, un soulier gauche, la girouette, les volets de l'école, et la cloche de Quinze-Marches. Rien n'est cassé.`,
      `"Elle voulait juste nous les rendre", dit Josse. "Elle a pris le village, et elle a eu honte." La vague attend, à trois pas, toute plate. Que lui dites-vous ?`],
    options: [
      { value: 'chase', label: `De s'en aller, et de ne plus revenir`, wrong: `Elle recule. Il y a un bruit de vaisselle, tout petit. Josse vous regarde. "On ne parle pas comme cela à quelqu'un qui rapporte", dit-il.` },
      { value: 'all', label: `Merci. On reprend tout`, reward: pay(5, ELIXIR(2)),
        line: [`On charge tout sur le radeau. Il s'enfonce d'une main. La vague se redresse. Elle est bien plus claire, sans les cuillères. On voit à travers.`, `Elle les pousse au large, doucement, comme on pousse une balançoire. Josse n'est presque pas malade. Il en parle toute la soirée.`],
        after: `"On cherche de l'ombre, maintenant", dit Josse. "Un arbre. N'importe lequel. Quelque chose qui tienne au sol."` },
      { value: 'bell', label: `Merci. Garde la cloche, et passe nous voir`, reward: pay(5, TONIC(4)),
        line: [`La vague ne comprend pas tout de suite. Puis elle ramasse la cloche, très vite, au cas où vous changeriez d'avis.`, `Elle s'éloigne. On l'entend longtemps : une note, un silence, une note. "Elle avait besoin d'une excuse pour revenir", dit Josse. "J'ai un frère comme cela."`],
        after: `"On cherche de l'ombre, maintenant", dit Josse. "Un arbre. N'importe lequel. Quelque chose qui tienne au sol."` },
    ] }),

  step(6, 'isle.tree', 'tree.pelagie', `Un endroit très bien`, `Le radeau, près du ponton de l'Île du premier arbre.`, {
    recall: [{ when: { chose: { 'large.tale5': ['all'] } }, text: `Les volets de l'école sont appuyés contre la porte verte. Il n'y a pas d'école. Ils ferment bien quand même.` },
      { when: { chose: { 'large.tale5': ['bell'] } }, text: `Au large, on entend une cloche. Tout le monde fait semblant de ne pas l'attendre.` }],
    offer: [`"De l'eau douce", dit Pélagie. "De l'ombre. Un sol qui ne discute pas. Des gens aimables. J'ai fait une liste de tout ce qu'il nous fallait, et tout y est." Elle retourne la feuille. Le dos est vide.`,
      `"Et personne ne défait ses cordes. Je leur ai demandé pourquoi. Ils disent que c'est très bien. Ils le disent tous de la même voix."`,
      `"Parlez à Philémon et à Honoré, voulez-vous ? À moi, on répond ce qu'on répond à un maire."`],
    reminder: `Pourquoi personne ne s'installe ? Interroger Philémon et Honoré, sur l'Île du premier arbre.`,
    hears: {
      'large.tree.philemon': [`"Quand je passe ma porte, le soir", dit Philémon, "il y a une seconde où je suis chez moi. L'odeur de la craie, la fenêtre à gauche. Une seconde. Puis je suis sur un radeau. Aucun endroit ne sent la craie comme cela. Alors je dis que c'est très bien, et je remonte à bord."`],
      'large.tree.honore': [`"C'est pareil pour tous", dit Honoré. "Sauf pour la petite. Et pour Albertine. Albertine, elle ne passe plus sa porte. Elle dort dehors, contre une racine. Elle a planté sa pelle dans l'herbe. Je le vois bien, moi. Je connais les adresses."`],
    },
    needs: [heard(6, 'large.tree.philemon', `Philémon interrogé`), heard(6, 'large.tree.honore', `Honoré interrogé`)],
    prompt: [`"Albertine", répète Pélagie. Elle regarde la pelle, plantée toute droite dans l'herbe. "Elle ne dira rien. Elle attend qu'on parte, pour voir si elle vient. Elle ne le sait pas elle-même. Qu'est-ce que je fais ?"`],
    options: [
      { value: 'cut', label: `Couper l'arbre. Avec les planches, on bâtit tout ici`, wrong: `Toutes les feuilles s'arrêtent de bouger. Pélagie vous prend le bras. "On va dire que vous n'avez rien dit", murmure-t-elle. "Plus bas. Il écoute encore."` },
      { value: 'together', label: `Dites-lui que vous avez besoin d'elle`, reward: pay(6, ELIXIR(2)),
        line: [`Pélagie y va. On ne l'entend pas. On voit ses mains, qui font une miche dans l'air, puis qui comptent jusqu'à six.`, `Albertine arrache la pelle d'un coup sec. "Onze ans que je me lève à trois heures", dit-elle. "Personne ne me l'avait dit." Elle essuie le manche. "Il fallait le dire, c'est tout."`],
        after: `"Une île qui fume, au nord", dit Pélagie. "Josse dit qu'on y répare les gonds. Les nôtres crient, depuis quelque temps."` },
      { value: 'stay', label: `Laissez-lui sa porte. Elle a trouvé, elle`, reward: pay(6, TONIC(5)),
        line: [`On descend la porte rouge à quatre. On la pose contre l'arbre. Albertine tourne autour. Elle l'ouvre. Derrière, il y a de l'herbe. Elle entre, et elle ne ressort pas tout de suite.`, `Elle donne à Pélagie son paillasson, roulé. "Mettez-le chez vous, quand vous aurez trouvé. Je viendrai m'essuyer les pieds." Sur la liste, Pélagie ne raye pas. Elle écrit : "arrivée".`],
        after: `"Une île qui fume, au nord", dit Pélagie. "Josse dit qu'on y répare les gonds. Les nôtres crient, depuis quelque temps. On est cinq. Je n'arrête pas de compter six."` },
    ] }),

  step(7, 'isle.furnace', 'furnace.philemon', `L'heure où l'on rentre`, `Le radeau, près du ponton du Fourneau.`, {
    offer: [`"Philémon, instituteur. J'enseigne la géographie de Quinze-Marches", dit l'homme au gilet. "Deux rues, un quai, quarante-sept habitants. Colline est très forte. Elle sait où tourner pour aller à la fontaine. Il n'y a plus de fontaine."`,
      `"On a posé les portes à terre, pour graisser les gonds. Et depuis, elles grincent. Toutes seules, l'une après l'autre. Honoré dit qu'elles s'impatientent. Au village, à cette heure-là, on rentrait."`,
      `"Il faudrait les ouvrir dans l'ordre où l'on rentrait. J'ai oublié l'ordre. Moi, un instituteur. Honoré a tout noté dans son carnet de tournée."`],
    reminder: `Quatre portes grincent au sud du camp, au Fourneau. Le carnet d'Honoré dit qui rentrait le premier, et qui rentrait le dernier.`,
    row: { order: ['philemon', 'josse', 'honore', 'pelagie'].map(who => 'large.furnace.porte-' + who),
      wrong: [`La porte claque. Les autres aussi. Ce n'est pas l'heure.`, `Il faut reprendre depuis la première.`],
      lit: `Celle-ci est entrouverte. Quelqu'un est déjà rentré.`,
      done: [`Et d'un coup, derrière les quatre portes, il fait soir. Il y a de la lumière sous les seuils. Cela sent la soupe et la laine mouillée. Une horloge sonne, que personne n'a remontée depuis onze ans.`,
        `Vous mettez l'œil à la serrure. La table est mise. Tout est très propre. Trop. Et une voix demande, derrière la porte, très poliment : "Vous rentrez bientôt ?"`, `Puis c'est de nouveau le Fourneau. Il fait grand jour.`] },
    needs: [event('row:large.tale7', `Les quatre portes ouvertes dans l'ordre`)],
    complete: [`Philémon a tout entendu. Il a de la craie sur les doigts. Il n'y a pas de craie, ici.`, `"Alors c'est cela, la seconde de chaque soir", dit-il. "Quelqu'un garde la maison. Quelqu'un fait le ménage." Il s'assied sur sa valise. "J'ai grondé des enfants pour moins que cela. Rêver en classe. Moi, cela fait onze ans."`,
      `"L'Île maudite", dit Pélagie, derrière vous. Elle est très pâle. "C'est là qu'il habite, n'est-ce pas ? Celui à qui l'on parle dans les flaques."`],
    after: `"On va sur l'Île maudite", dit Philémon. "Pélagie veut y aller elle-même. Elle a mis son écharpe."`, reward: pay(7, ELIXIR(3)) }),

  step(8, 'isle.cursed', 'cursed.pelagie', `Comme il est`, `Le radeau, près du ponton de l'Île maudite. Il faut les six braises pour que Marin y mène.`, {
    recall: [{ when: { chose: { 'large.tale3': ['give'] } }, text: `Elle a une phrase pliée dans la main. Le papier est devenu doux. "C'est moi qui ai demandé", dit-elle. "Je veux être celle qui répond."` },
      { when: { chose: { 'large.tale3': ['leave'] } }, text: `"Honoré ne me regarde plus depuis l'atoll", dit-elle. "Il a trouvé ma phrase, n'est-ce pas ? Il ment avec les pieds. Il fait un détour devant ma porte."` }],
    offer: [`"Le dernier soir", dit Pélagie, "il y avait une flaque sur la quinzième marche. J'ai dit : garde-le-nous comme il est. Juste le temps qu'on trouve. Je l'ai dit comme on ferme une fenêtre."`,
      `"Honoré a vu des fenêtres, dans l'herbe, au nord du camp. Trois. Avec chez nous derrière. Allez-y avant moi, voulez-vous ? Je voudrais savoir si c'est rangé."`],
    reminder: `Regarder par les trois fenêtres, au nord du ponton de l'Île maudite.`,
    needs: [event('read:large.cursed.fenetre-quai', `Fenêtre du quai`), event('read:large.cursed.fenetre-cuisine', `Fenêtre de la cuisine`), event('read:large.cursed.fenetre-ecole', `Fenêtre de l'école`)],
    prompt: [`Pélagie est venue jusqu'à la troisième fenêtre. Elle regarde la rue, les quinze marches, la fontaine qui coule. Elle met longtemps à remarquer ce qui manque. Personne ne traverse.`,
      `"Il n'a rien touché", dit-elle. "Il a tout gardé comme il est. C'est pour cela qu'aucun endroit ne nous va." Dans la vitre, quelqu'un attend, un plumeau à la main. Que lui dit-elle ?`],
    options: [
      { value: 'enter', label: `Merci. On emménage`, wrong: `"Avec plaisir", dit la voix. "Où dois-je mettre la petite ? Elle n'était pas là quand j'ai commencé. Il faudrait qu'elle ne bouge pas." Pélagie recule d'un pas. Vous cherchez autre chose.` },
      { value: 'enough', label: `C'était très bien gardé. Vous pouvez arrêter`, reward: pay(8, ELIXIR(3)),
        line: [`"Vous avez trouvé ?" demande Kovak. "Non", dit Pélagie. "Mais on ne trouvera pas tant que c'est allumé." Un silence. "Je peux finir la vaisselle ?" Elle dit que oui.`,
          `Les fenêtres s'éteignent, l'une après l'autre. Il fait cela avec soin. La dernière est celle de la cuisine. Ce soir-là, chacun passe sa porte. Il n'y a plus rien derrière, que la nuit. Ils restent un moment dehors, tous ensemble. Cela ne leur était pas arrivé depuis longtemps.`],
        after: `"Il y a une côte, à l'est", dit Pélagie. "Sur la carte, il n'y a rien d'écrit. Le radeau est prêt. Montez, c'est votre tour d'être malade."` },
      { value: 'keep', label: `Gardez-le. On viendra le dimanche`, reward: pay(8, TONIC(6)),
        line: [`"Le dimanche", répète Kovak. Il a l'air de chercher un piège, et de ne pas en trouver. "Et les autres jours ?" "Les autres jours, on habite ailleurs", dit Pélagie.`,
          `"On peut faire cela ? Garder, et partir quand même ?" Il note quelque chose. "Personne ne m'avait expliqué." La lumière reste aux fenêtres. Mais ce soir-là, derrière les portes, il n'y a que la nuit, et c'est bien assez.`],
        after: `"Il y a une côte, à l'est", dit Pélagie. "Sur la carte, il n'y a rien d'écrit. Le radeau est prêt. Montez, c'est votre tour d'être malade."` },
    ] }),

  step(9, 'large.greve', 'greve.colline', `Poser une rue`, `La Première plage. Le radeau y mène, depuis le ponton de l'Île maudite.`, {
    recall: [{ when: { chose: { 'large.tale8': ['keep'] } }, text: `Pélagie a déjà demandé combien de temps il fallait pour aller à l'Île maudite, le dimanche. Elle veut être rentrée pour le dîner.` },
      { when: { chose: { 'large.tale8': ['enough'] } }, text: `Pélagie ne quitte plus les autres d'un pas. Elle dit que c'est à cause du vent.` },
      { when: { chose: { 'large.tale6': ['stay'] } }, text: `Le paillasson d'Albertine est roulé sous le bras d'Honoré. Il ne le pose pas. Il dit que c'est du courrier.` }],
    offer: [`"C'est grand", dit Colline. Elle a les deux pieds dans le sable, bien écartés. "Il n'y a personne. Il n'y a même pas de nom. Et là-bas, vous avez vu ? Ça monte. Mais doucement."`,
      `Personne ne parle pendant un moment. Philémon ôte son chapeau. "C'en est une", dit-il. "C'est une colline."`,
      `"Alors on pose la rue ici", dit la petite. "On a dit oui tous en même temps. Et depuis, on se dispute. Chacun veut être à côté, mais pas trop, mais pas là."`],
    reminder: `Poser les six seuils sur la Première plage, pour que chacun soit content de sa place.`,
    trial: { label: `Porter les portes`, text: [`"Il y a neuf emplacements", dit Pélagie. "Trois rangs : la dune, le milieu, l'eau. On porte une porte à la fois. [E] la prend, [E] la pose. On peut changer d'avis. On a l'habitude."`,
      `"Chacun vous dira ce qu'il veut quand vous prendrez sa porte. S'il est content, il allume sa lanterne. Quand les six sont allumées, on ne touche plus à rien."`, `"Et on compte de porte en porte, sans couper en biais", ajoute Honoré. "En biais, ce ne sont pas des voisins. Ce sont des gens d'en face."`] },
    needs: [event('trial:large.tale9', `La rue est posée`)],
    complete: [`La nuit tombe sur six lanternes. Au matin, deux portes ont changé de place. "On a essayé, pour voir", dit Honoré. "Puis on s'est disputés, puis on a remis presque pareil."`,
      `Il n'y a pas de murs, ni de toits. Quand on ouvre, on voit la plage de l'autre côté. Ils ouvrent quand même. Ils s'essuient les pieds. Philémon dit à Colline de fermer, à cause des courants d'air.`,
      `Sur la plage, on démonte le radeau. Josse range les clous dans une boîte, par taille. Il s'arrête. "Je l'ai déjà vu, ce tas de bois", dit-il. Il se met à rire. "Ce n'était pas un naufrage. C'était nous, qui n'en avions plus besoin."`],
    after: `"Il manque la pancarte", dit Colline. "Pélagie est devant depuis ce matin. Elle a le pinceau. Elle ne peint pas."`, reward: pay(9) }),

  step(10, 'large.greve', 'greve.pelagie', `Une pancarte`, `La Première plage, à l'est de l'Île maudite, par le radeau.`, {
    offer: [`Pélagie est devant une planche neuve. Le pinceau a séché. "Quand on arrive quelque part, on écrit le nom", dit-elle. "Pour ceux qui viendront. J'ai écrit cinq noms dans ma tête. Il y en a quatre que je n'ose pas dire."`,
      `"Demandez à la petite. Elle est la seule à être née entre les deux. Et demandez à Josse, tant que vous y êtes. Il n'a pas été malade depuis trois jours. Il ne sait plus de quoi parler."`],
    reminder: `Avant de peindre la pancarte : demander à Colline et à Josse, sur la Première plage.`,
    hears: {
      'large.greve.colline': [`"Philémon m'a tout appris de Quinze-Marches", dit Colline. "Je sais où est la fontaine. Mais quand on me demande d'où je viens, je dis : du radeau. Et ils font une tête triste." Elle hausse les épaules. "Ici, si on me demande où j'habite, je pourrai montrer du doigt."`],
      'large.greve.josse': [`"Quinze-Marches, c'est mon père qui avait taillé la neuvième", dit Josse. "Elle était de travers. On se tordait tous la cheville dessus. Elle me manque, cette marche." Il regarde le sable. "Je peux en tailler une autre. Je peux même la faire de travers."`],
    },
    needs: [heard(10, 'large.greve.colline', `Colline écoutée`), heard(10, 'large.greve.josse', `Josse écouté`)],
    prompt: [`Ils sont tous venus. Ils se tiennent en rang devant la planche, comme pour une photo de classe. Pélagie a mouillé le pinceau. "Vous étiez là au début", dit-elle. "Vous avez tenu le pinceau, la première fois. Qu'est-ce qu'on écrit ?"`],
    options: [
      { value: 'marches', label: `Quinze-Marches`, reward: { gold: 1400, item: 'gond', count: 1 },
        line: [`"Mais il n'y a pas de marches", dit Colline. "On en fera", dit Josse. Il est déjà parti chercher une pierre.`, `Pélagie peint lentement. La dernière lettre dépasse un peu de la planche. Puis elle sort sa liste, comme tous les soirs. Elle compte. Elle arrive au bout. Elle regarde la feuille, et elle la plie, et elle la donne à Colline pour en faire un bateau.`],
        after: `"Josse a posé la première marche", dit Pélagie. "Elle ne mène nulle part. On monte dessus, on regarde la mer, on redescend. Elle est de travers. Tout le monde est ravi."` },
      { value: 'ici', label: `Que Colline choisisse`, reward: { gold: 1400, item: 'gond', count: 1 },
        line: [`Colline prend le pinceau à deux mains. Elle ne réfléchit pas du tout. Elle écrit : ICI.`, `Honoré blêmit. "Et l'adresse ? Je mets quoi, sur les enveloppes ?" "Ici", dit Colline. Il essaie, à mi-voix. "Honoré, facteur, Ici." Il recommence. Il a les yeux qui brillent. "C'est court", dit-il. "On ne peut pas se tromper."`],
        after: `"Un monsieur a débarqué ce matin", dit Pélagie. "Il a lu la pancarte. Il a demandé : ici, c'est où ? On lui a dit : ici. Il est resté dîner."` },
      { value: 'craie', label: `Rien. Laissez une craie à côté`, reward: { gold: 1400, item: 'gond', count: 1 },
        line: [`Philémon pose un morceau de craie sur le bord de la planche. Le premier matin, on lit : "Soupe à midi". Le deuxième : "Colline a fait douze pas en courant". Le troisième, quelqu'un a dessiné une cloche.`, `"Ce n'est pas un nom", dit Pélagie. "Non", dit Philémon. "Mais on sait qui habite là." Le soir, la pluie efface tout. Le matin, ils sont quatre à attendre leur tour devant la craie.`],
        after: `"Aujourd'hui, c'est écrit : Josse a repris du dessert", dit Pélagie. "Demain, je voudrais bien passer la première. J'ai quelque chose à mettre."` },
    ],
    // Said on the evening of the sign, according to what was decided at sea.
    then: [
      { when: { chose: { 'large.tale5': ['bell'] } }, text: `À la nuit, on entend une cloche, au ras de l'eau. La Rapporteuse est venue voir si tout va bien. Elle a apporté un volet, que personne n'avait perdu. On le lui a pris quand même.` },
      { when: { chose: { 'large.tale5': ['all'] } }, text: `On a pendu la cloche à une perche. Honoré l'a sonnée pour essayer. Très loin, sur la mer, une grande vague s'est retournée.` },
      { when: { chose: { 'large.tale4': ['boat'] } }, text: `Josse sort de derrière la dune, en tirant une petite barque violette. Il l'essaie lui-même, pour être sûr. Il va jusqu'à la bouée, et il revient. Il est vert. Il n'a jamais été aussi fier.` },
      { when: { chose: { 'large.tale4': ['sea'] } }, text: `C'est dimanche. Colline est couchée derrière sa porte. Elle frappe un coup à gauche. On répond. Elle frappe un coup à droite. On répond.` },
      { when: { chose: { 'large.tale6': ['together'] } }, text: `Albertine a trouvé une pierre noire, en plein soleil. Elle a coupé la miche en sept. Il y a une part de trop. Elle vous la tend.` },
      { when: { chose: { 'large.tale6': ['stay'] } }, text: `Une barque accoste. C'est Albertine, avec quatre pains sous le bras. Elle s'essuie les pieds sur son paillasson, longtemps, avec beaucoup d'application. Puis elle dit bonjour.` },
      { when: { chose: { 'large.tale1': ['street'] } }, text: `La planche RUE FLOTTANTE est clouée au premier piquet. Quelqu'un a rayé FLOTTANTE. Quelqu'un d'autre l'a remis, au crayon.` },
      { when: { chose: { 'large.tale1': ['boat'] } }, text: `Honoré souffle une dernière fois dans la corne, puis la pose contre sa porte. Elle fera une très bonne sonnette.` },
    ],
    echo: {
      'coast.town.folk0': {
        marches: [`"Ils ont remis des marches", dit Sila. "Sur du sable, sans quai. Je leur ai demandé à quoi cela servait. Ils m'ont dit : à s'asseoir."`],
        ici: [`"J'ai reçu une lettre d'Ici", dit Sila. "Pas de là, d'Ici. Le facteur l'a apportée lui-même. Il a dit que c'était plus sûr."`],
        craie: [`"Leur village s'appelait Tempête mardi, et Gâteau mercredi", dit Sila. "Je ne sais plus où envoyer mes filets."`],
      },
      'large.greve.josse': {
        marches: [`"La neuvième est de travers", dit Josse. "J'ai commencé par celle-là. Les autres, on verra."`],
        ici: [`"Je suis d'Ici", dit Josse. Il le répète souvent. "Avant, quand je disais que j'étais d'ici, il fallait rentrer avant la marée."`],
        craie: [`"Hier, c'est moi qui ai écrit", dit Josse. "J'ai mis : je vais bien. Cela m'a pris la matinée."`],
      },
      'large.greve.colline': {
        marches: [`"Je suis allée voir la fontaine", dit Colline. "Il n'y en a pas encore. Mais j'ai tourné au bon endroit."`],
        ici: [`"C'est moi qui l'ai trouvé, le nom", dit Colline. "Il marche partout. J'ai essayé sur la dune, en haut. C'était encore ici."`],
        craie: [`"Je me lève la première, pour avoir la craie", dit Colline. "Avant, je n'aimais pas les matins. Ils étaient tous au même endroit."`],
      },
      'large.greve.honore': {
        marches: [`"Ma tournée fait deux cents pas", dit Honoré. "Deux cents ! Je suis obligé de m'asseoir en route. C'est merveilleux."`],
        ici: [`"Je mets des lettres dans des enveloppes, juste pour écrire l'adresse", dit Honoré. "Trois lettres. J'ai le temps de les faire belles."`],
        craie: [`"L'adresse change tous les jours", dit Honoré. "C'est épouvantable. Je n'ai jamais aussi bien fait mon métier."`],
      },
    } }),
];

// --- Who is where, and until when ---------------------------------------------------------------
// The raft comes to an isle when the step before is over, and leaves it once the next is taken elsewhere.
const FULL = { pelagie: `Pélagie, maire`, honore: `Honoré, facteur`, albertine: `Albertine, boulangère`, philemon: `Philémon, instituteur`, josse: `Josse, pêcheur`, colline: `Colline` };
const first = who => FULL[who].split(',')[0];
const person = (place, who, x, y, text, more = {}) => ({ id: `large.${place}.${who}`, x, y, type: 'townsfolk', glyph: 'N', name: place === 'greve' ? first(who) : FULL[who], like: 'large-' + who, art: who === 'colline' ? 'bard' : 'hero', ...(who === 'colline' ? { size: 0.74 } : {}), text: [text].flat(), ...more });
const thing = (place, key, x, y, name, look, text, more = {}) => ({ id: `large.${place}.${key}`, x, y, type: 'notice', glyph: '?', name, look: 'large-' + look, text: [text].flat(), ...more });

/** The stops of the raft, in order: { place, area, step }. */
export const ROUTE = [['coast', 'coast.town'], ['turtle', 'isle.turtle'], ['atoll', 'isle.atoll'], ['ice', 'isle.ice'], ['wrecks', 'isle.wrecks'], ['tree', 'isle.tree'], ['furnace', 'isle.furnace'], ['cursed', 'isle.cursed']].map(([place, area], i) => ({ place, area, step: i + 1 }));
const TALK = {
  coast: { radeau: [8, 21, [`Un grand radeau, tiré à sec. Dessus, six portes, debout, côte à côte. Il n'y a pas de murs. Il y a six paillassons.`, `Une porte s'ouvre. Un monsieur sort, ferme à clé, et dit bonjour.`]],
    pelagie: [13, 20, `Une dame en écharpe compte les portes. Elle arrive à six. Elle recommence, au cas où.`], honore: [4, 18, `Honoré glisse une lettre sous une porte. Il en fait le tour, et la ramasse. "Il n'y avait personne", dit-il.`],
    colline: [14, 23, `Une petite fille est assise au bord du radeau, les pieds en l'air. Elle ne descend pas. "C'est du dur, par terre", dit-elle. "On m'a prévenue."`], josse: [5, 24, `Un vieux pêcheur est couché sur le dos, à terre, les bras en croix. Il sourit.`] },
  turtle: { radeau: [12, 39, [`Le radeau est amarré à une écaille. Il monte et descend au rythme de l'île. Les six portes battent un peu, toutes ensemble, comme des ailes.`]],
    albertine: [16, 40, `Albertine a de la farine jusqu'aux coudes. Elle parle à une boule de pâte, sans remuer les lèvres.`], josse: [15, 44, `"Même les îles bougent", dit Josse. Il s'accroche à un caillou. Le caillou respire.`], colline: [19, 37, `Colline a posé un pied à terre. Un seul. Elle attend de voir.`] },
  atoll: { radeau: [18, 45, [`Le radeau est posé sur l'eau claire. On voit son ombre, au fond, avec six portes. Dans l'ombre, l'une d'elles est ouverte.`]],
    honore: [21, 44, `Honoré porte une sacoche vide, bien fermée. "On ne sait jamais", dit-il.`], pelagie: [18, 39, `Pélagie écoute le sable, puis se redresse, l'air gêné. "On dirait que quelqu'un parle de moi", dit-elle.`], colline: [23, 37, `"J'ai dit bonjour à la mer", dit Colline. "Elle me l'a rendu en morceaux."`] },
  ice: { radeau: [9, 50, [`Le radeau est pris dans la glace. Il y a cinq portes et un trou. On a mis une chaise devant le trou, pour que personne n'y tombe.`]],
    colline: [12, 46, `Colline marche comme on marche sur un toit.`], josse: [10, 54, `"La mer est dure", dit Josse. Il tape du talon. Il recommence, avec un plaisir immense. "Dure !"`], honore: [14, 43, `Honoré glisse sur la glace, sa sacoche en avant. "Le courrier passe !" crie-t-il. Il passe, en effet. Il va assez loin.`] },
  wrecks: { radeau: [14, 52, [`Le radeau est amarré loin des autres bateaux. Quelqu'un a tourné les portes vers l'intérieur des terres, pour qu'elles ne voient pas.`]],
    josse: [16, 59, `Josse ne regarde ni la mer ni le sable. Il regarde ses chaussures. Elles lui paraissent sûres.`], pelagie: [12, 58, `Pélagie lit les dates sur les coques. "Jeudi", dit-elle. "Jeudi prochain." Elle remonte son écharpe.`], colline: [20, 53, `"C'est plein de portes, ici aussi", dit Colline. "Mais elles sont rondes, et il y a de l'eau dedans."`] },
  tree: { radeau: [20, 51, [`Le radeau est à l'ombre. Toutes les cordes sont encore nouées. Un oiseau a commencé un nid sur la porte jaune. Honoré a mis un petit écriteau : "Occupé".`]],
    pelagie: [20, 46, `Pélagie tient une liste. Tout y est coché. Elle a l'air très ennuyée.`], philemon: [26, 46, `"C'est très bien", dit Philémon. "Très, très bien." Il regarde le radeau.`], honore: [24, 53, `"C'est très bien", dit Honoré. Il caresse sa sacoche. "Il n'y a rien à redire. J'ai cherché."`],
    colline: [17, 49, `Colline a mis l'oreille contre une racine. "Il raconte quelque chose", dit-elle. "C'est long. Cela commence avant tout le monde."`] },
  furnace: { radeau: [17, 48, [`Le radeau sèche. Il ne reste dessus que la porte violette, et une odeur de graisse à gonds. Les autres sont à terre, au sud.`]],
    philemon: [21, 48, `Philémon écoute, un doigt en l'air. "Celle-là, c'est la mienne", dit-il. "Elle grince en la."`], pelagie: [17, 44, `Pélagie regarde les cheminées. "Les gens d'ici rentrent à la même heure, tous les jours, depuis toujours", dit-elle. "Je ne sais pas si je les plains."`], colline: [24, 47, `"Chez vous aussi, les portes font la tête ?" demande Colline.`] },
  cursed: { pelagie: [12, 44, `Pélagie a mis son écharpe du dimanche. Elle ne compte plus. Elle regarde l'herbe, vers le nord, où il y a de la lumière.`], honore: [15, 48, `"Je n'ai pas de courrier pour ici", dit Honoré. "J'ai vérifié deux fois. J'ai été soulagé deux fois."`],
    colline: [16, 52, `"Il ne pleut jamais, ici", dit Colline. "Rien ne tombe. J'ai lâché un caillou. Il est redescendu tout doucement, comme s'il demandait la permission."`] },
};
// Remembered by people as they go.
const RECALL = {
  'turtle.colline': [{ when: { chose: { 'large.tale1': ['street'] } }, text: `"J'habite dans une rue, maintenant", dit-elle. "C'est écrit."` }, { when: { chose: { 'large.tale1': ['boat'] } }, text: `"J'ai le droit de souffler dans la corne le jour de mon anniversaire", dit-elle. "C'est dans deux cents jours. Tout le monde compte."` }],
  'ice.honore': [{ when: { chose: { 'large.tale3': ['leave'] } }, text: `Il baisse la voix. "J'y pense encore, à la lettre. J'entends la mer la dire."` }, { when: { chose: { 'large.tale3': ['give'] } }, text: `"Pélagie m'a demandé un timbre", dit-il. "Elle n'a pas dit pour qui."` }],
  'wrecks.colline': [{ when: { chose: { 'large.tale4': ['boat'] } }, text: `"Le mien sera violet", ajoute-t-elle. "Josse dit que le violet flotte mieux. Il invente, mais c'est gentil."` }, { when: { chose: { 'large.tale4': ['sea'] } }, text: `Elle fait trois pas sans se tenir. "Deux voisins", dit-elle en regardant Josse et Pélagie. "Je suis en train de choisir."` }],
  'furnace.pelagie': [{ when: { chose: { 'large.tale6': ['stay'] } }, text: `"J'ai mis six assiettes, hier", ajoute-t-elle. "Albertine disait toujours que je ne savais pas compter."` }, { when: { chose: { 'large.tale6': ['together'] } }, text: `"Albertine chante, le matin, maintenant", ajoute-t-elle. "À trois heures. C'est ma faute, je crois."` }],
  'cursed.colline': [{ when: { chose: { 'large.tale6': ['stay'] } }, text: `Elle a un bout de croûte dans la poche. "C'est Albertine", dit-elle. "Elle m'a dit d'en garder toujours pour demain."` }],
};
function camp(place) {
  const { step: n } = ROUTE.find(one => one.place === place), time = { ...(n > 1 ? { after: after(n - 1) } : {}), gone: asked(n + 1) };
  return Object.entries(TALK[place]).map(([key, [x, y, said]]) => (key === 'radeau' ? thing(place, key, x, y, `Le radeau aux portes`, 'radeau', said, { ...time, wide: 1.6 }) : person(place, key, x, y, said, { ...time, ...(RECALL[`${place}.${key}`] ? { recall: RECALL[`${place}.${key}`] } : {}) })));
}
const phrase = (way, x, y, text) => thing('atoll', 'phrase-' + way, x, y, `Une phrase dans le sable`, 'phrase', text, { verb: 'Creuser :', buried: 'large.tale3', after: asked(3) });
const creak = (who, x, y, text) => thing('furnace', 'porte-' + who, x, y, `La porte ${who === 'honore' ? "d'" : 'de '}${first(who)}`, 'grince', text, { verb: 'Ouvrir :', row: 'large.tale7', after: asked(7), gone: asked(8) });
const pane = (key, x, y, name, text) => thing('cursed', 'fenetre-' + key, x, y, name, 'fenetre', text, { verb: 'Regarder :', after: asked(8) });
const TREE_STAY = { chose: { 'large.tale6': ['stay'] } };

const REST = {
  'coast.town': camp('coast'), 'isle.turtle': camp('turtle'),
  'isle.atoll': [...camp('atoll'),
    phrase('nord', 18, 30, [`Vous écartez le sable. C'est une voix de garçon, encore un peu mouillée : "Dis à maman que j'ai pris le pain. Et que j'en ai mangé la moitié. Et que ce n'était pas la petite moitié."`]),
    phrase('ouest', 11, 37, [`Une voix de femme, essoufflée, par-dessus un bruit de rames : "Il reste de la place ! Montez ! On se serrera !"`, `Il y a un blanc. Puis : "On se serrera toujours."`]),
    phrase('sud', 19, 48, [`Celle-ci est posée bien à plat, comme une lettre. "Garde-le-nous comme il est. Juste le temps qu'on trouve."`, `Et une autre voix, très polie, qui n'est à personne : "Bien sûr. Combien de temps est-ce, trouver ?" Après, on n'entend que la mer.`])],
  'isle.ice': [...camp('ice'),
    thing('ice', 'porte', 42, 38, `Une porte qui file`, 'file', [`Elle est à dix pas. Vous tendez la main. Le vent la pousse à vingt. Il faudrait arriver plus vite.`], { race: 'large.tale4', after: { during: 'large.tale4' },
      won: [`Vous l'attrapez par la poignée du bas. Elle tire encore un peu, comme un cerf-volant, puis elle se calme.`, `Vous jetez un œil derrière. Il y a de la glace, et le ciel. Rien d'autre. Aucune odeur. Sur le bois, au crayon, quelqu'un a marqué une taille d'enfant. Une seule. Elle vous arrive au genou.`] })],
  'isle.wrecks': [...camp('wrecks'),
    thing('wrecks', 'epave', 24, 61, `Un radeau échoué`, 'epave', [`C'est bien le leur. Il y a la planche neuve de Josse, qui n'est plus neuve du tout. Il n'y a plus une seule porte dessus.`, `Drôle de naufrage. Les planches sont empilées. Les cordes sont roulées. Et les clous sont rangés dans une boîte, par taille.`], { after: asked(5) }),
    { id: 'large.wrecks.rapporteuse', x: 20, y: 44, type: 'enemy', glyph: 'G', name: `La Rapporteuse niv. 45`, enemy: 'large.rapporteuse', minor: { name: `La Rapporteuse`, level: 45, brute: true, xp: 0, gold: 135 }, after: asked(5), hold: 7,
      wait: [`Une vague se lève, et ne retombe pas. Il y a des cuillères dedans. Elle aura tout dit`, `Elle aura tout dit`, `Elle baisse. Elle a presque fini.`],
      says: [`Elle vous lance un soulier. Le gauche. Elle recule, et elle attend.`, `"Vous n'avez rien perdu ?" demande-t-elle. Elle a une voix de tiroir qu'on ouvre. "Tout le monde a perdu quelque chose."`, `"Quinze-Marches. J'en montais une par an. Je voulais seulement voir ce qu'il y avait en haut."`, `"Il y avait des gens. Ils sont partis en courant. Ils ont oublié leurs cuillères."`, `"Alors je les ai prises, et j'ai suivi. Dès que j'approche, ils rament."`, `Une cloche sonne, quelque part dans son ventre. "Celle-là, je n'ai jamais su la poser sans bruit."`],
      dawn: `Elle s'étale sur le sable, sans éclabousser personne. Une par une, elle pose les cuillères devant vous. Elle les a mises par paires. Il en manque une. Elle s'excuse beaucoup.` }],
  'isle.tree': [...camp('tree'),
    person('tree', 'albertine', 30, 53, `Albertine est assise contre une racine. Elle regarde l'herbe pousser, avec l'air de quelqu'un qui devrait être ailleurs.`, { after: after(5), gone: { finished: ['large.tale6'] } }),
    person('tree', 'albertine', 30, 53, [`"Le matin, je sens le pain des autres, et c'est le mien", dit Albertine. "Il y a un petit monsieur qui vient avec une bourse vide. Je lui en donne deux."`], { after: TREE_STAY, recall: [{ when: after(9), text: `"Ils ont trouvé, eux aussi ? Il faut que j'aille voir mon paillasson", dit-elle. Elle est déjà en train de chercher ses chaussures.` }] }),
    thing('tree', 'porte', 33, 54, `La porte d'Albertine`, 'seule', [`Une porte rouge, debout contre l'arbre. Sur le bois, un mot : "Ouvert depuis trois heures."`], { after: TREE_STAY })],
  'isle.furnace': [...camp('furnace'),
    thing('furnace', 'carnet', 22, 52, `Le carnet d'Honoré`, 'carnet', [`C'est ouvert à la page du soir. L'écriture penche, comme quelqu'un qui marche.`,
      `"Philémon rentre à quatre heures et demie, de la craie aux manches. Puis Josse, avec la marée. Moi, quand la sacoche est vide. Pélagie en dernier : elle attend de voir les autres rentrés. Albertine ? Couchée depuis longtemps."`], { after: asked(7), gone: asked(8) }),
    creak('josse', 17, 54, [`Une porte goudronnée, qui sent le poisson et le savon.`]), creak('pelagie', 21, 57, [`La porte bleue. Il y a une plaque : "Mairie. Frappez fort."`]), creak('philemon', 25, 56, [`La porte verte. La poignée est blanche de craie.`]), creak('honore', 32, 54, [`La porte jaune. Elle a une fente pour les lettres. Il s'écrit donc à lui-même.`])],
  'isle.cursed': [...camp('cursed'),
    thing('cursed', 'radeau', 11, 50, `Le radeau aux portes`, 'radeau', [`Les portes sont fermées. Dessous, on voit de la lumière. Il n'y a rien derrière. Vous faites le tour, pour être sûr.`], { after: after(7), gone: after(8), wide: 1.6 }),
    { id: 'isle.cursed.radeau', x: 11, y: 50, type: 'portal', glyph: '>', name: `La Première plage`, to: 'large.greve', tx: 30, ty: 31, after: after(8) },
    pane('quai', 16, 39, `Une fenêtre sur un quai`, [`Il y a une fenêtre, debout dans l'herbe, sans maison. De l'autre côté, il fait six heures du soir. On voit un quai, et quinze marches, toutes sèches. La neuvième est de travers.`, `Le linge pend. Il ne bouge pas. Aucune des chemises n'a rétréci, ni grandi.`]),
    pane('cuisine', 21, 38, `Une fenêtre de cuisine`, [`La table est mise. Le pain fume. Il fume depuis onze ans. Quelqu'un a repassé la nappe, et l'on voit un plumeau, posé sur une chaise, comme si on l'avait laissé là une minute.`]),
    pane('ecole', 26, 40, `Une fenêtre d'école`, [`Sur le tableau, la date du dernier jour. Dessous, une écriture soignée, toute neuve : "Vous rentrez bientôt ? J'ai ciré les bancs."`, `"Elle a dit : comme il est", dit une voix polie, dans la vitre. C'est Kovak. "Je n'ai rien changé. J'ai seulement remonté l'horloge. J'ai fait tous les lits, puis on m'a parlé d'une petite. Elle n'était pas sur la liste. J'ai cherché où la mettre. Il n'y a pas de place pour elle, dans comme il est."`])],
};
// What fights stands with the creatures of the country, the rest beside its people.
export function layLarge(world) { for (const [id, list] of Object.entries(REST)) { world[id].entities?.push(...list.filter(e => e.type === 'enemy')); (world[id].crew ??= []).push(...list.filter(e => e.type !== 'enemy')); } }

// --- The first beach ---------------------------------------------------------------------------------
// Nine plots in three rows: the dune, the middle, the water. Six doors, and a wish for each.
export const PLOTS = [11, 17, 23].flatMap(y => [20, 30, 40].map(x => [x, y]));
export const DOORS = ['pelagie', 'honore', 'albertine', 'philemon', 'josse', 'colline'];
export const RACK = [15, 21, 26, 34, 39, 45].map(x => [x, 28]);
const row = p => Math.floor(p / 3), col = p => p % 3;
/** From plot to plot, never across a corner. */
export const between = (a, b) => Math.abs(row(a) - row(b)) + Math.abs(col(a) - col(b));
/** What was decided at sea and matters here. */
export const wayOf = (chose = {}) => ({ keep: chose['large.tale8'] === 'keep', boat: chose['large.tale4'] === 'boat', stays: chose['large.tale6'] === 'stay' });
/** Is this one happy? `at`: the plot of each door, -1 for one that is not put down. */
export function happy(who, at, { keep, boat, stays }) {
  const [p, h, a, ph, j, c] = at, mine = at[DOORS.indexOf(who)], beside = at.filter(q => q >= 0 && between(q, mine) === 1).length; if (mine < 0) return false;
  switch (who) {
    case 'pelagie': return keep ? row(p) === 2 : row(p) === 1 && beside >= 2;
    case 'honore': return p >= 0 && [a, ph, j, c].every(q => q >= 0 && between(q, p) < between(h, p));
    case 'albertine': return col(a) === 2;
    case 'philemon': return stays ? a >= 0 && between(ph, a) === 1 : row(ph) < 2 && (a < 0 || between(ph, a) > 1);
    case 'josse': return row(j) === 0;
    default: return boat ? row(c) === 2 : col(c) === 1 && at.includes(c - 1) && at.includes(c + 1);
  }
}
// How the street looks once everybody has slept there. One of the right answers, for each way the story went.
const SEA = { 'large.tale4': ['sea'] }, BOAT = { 'large.tale4': ['boat'] }, ALL = { 'large.tale6': ['together'] }, STAY = { 'large.tale6': ['stay'] }, ENOUGH = { 'large.tale8': ['enough'] }, KEEP = { 'large.tale8': ['keep'] };
export const SETTLED = [['pelagie', 3, ENOUGH], ['pelagie', 6, KEEP], ['honore', 2, {}], ['albertine', 5, {}], ['josse', 0, {}], ['philemon', 4, STAY], ['philemon', 1, { ...ALL, ...ENOUGH }], ['philemon', 1, { ...ALL, ...KEEP, ...BOAT }], ['philemon', 3, { ...ALL, ...KEEP, ...SEA }],
  ['colline', 6, { ...BOAT, ...ENOUGH }], ['colline', 7, { ...BOAT, ...KEEP }], ['colline', 4, { ...SEA, ...ENOUGH, ...ALL }], ['colline', 1, { ...SEA, ...ENOUGH, ...STAY }], ['colline', 1, { ...SEA, ...KEEP }]];

const TRIAL = 'large.tale9', LAID = { told: ['trial:' + TRIAL] }, laid = chose => ({ ...LAID, chose }), signed = way => ({ chose: { 'large.tale10': [way] } });
export const doorName = (who, stays) => (who === 'albertine' && stays ? `Le paillasson d'Albertine` : `La porte ${/^[aho]/.test(who) ? "d'" : 'de '}${first(who)}`);
const HOME = {
  pelagie: [`Pélagie ouvre sa porte, la referme, l'ouvre. "Elle ne claque plus", dit-elle. "Il n'y a plus de vagues pour la pousser."`], honore: [`Honoré prépare sa tournée. Il a une lettre pour chacun. Il les a écrites lui-même, en attendant qu'on lui écrive.`],
  albertine: [`"Trois heures du matin, et le sol ne bouge pas", dit Albertine. "J'ai cru que j'étais en retard."`], philemon: [`"Aujourd'hui, géographie", dit Philémon. "Nous allons apprendre où nous sommes. Personne ne le sait. C'est une très bonne leçon."`],
  josse: [`Josse est assis dos à la mer. "Je l'entends", dit-il. "De loin, elle est même jolie."`], colline: [`"Je suis montée tout en haut", dit Colline. "Et après, je suis redescendue. C'est à cela que ça sert, je crois."`],
};
const WAITING = {
  pelagie: [26, 31, `Pélagie compte les portes, puis les emplacements. "Il y a de la place pour les suivants", dit-elle.`], josse: [11, 12, `Josse est déjà en haut de la plage. Il a marché tout droit, sans se retourner, et il s'est assis.`],
  honore: [50, 13, `Honoré mesure la plage en pas. "Dix, onze. Et on peut encore aller plus loin", dit-il. Il n'en revient pas.`], philemon: [11, 22, `Philémon regarde la hauteur, derrière la dune. Il a remis son chapeau, puis l'a ôté encore. "Je lui en avais promis une", dit-il.`],
};

export function buildShore() {
  const W = 60, H = 42, grid = value => Array.from({ length: H }, () => Array(W).fill(value)), tiles = grid('.'), colors = grid('sand'), blocked = grid(false), flora = [];
  const shore = x => 33 + Math.round(1.3 * Math.sin(x / 4.6) + 0.8 * Math.sin(x / 2.3 + 1)), dune = x => 7 + Math.round(1.2 * Math.sin(x / 5 + 2));
  let key = 1; const plant = (kind, x, y, wide = 1.3) => { blocked[y][x] = true; flora.push({ x: x + 0.5, z: y + 0.5, kind, wide, key: key++, cells: [[x, y]] }); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (y >= shore(x)) { tiles[y][x] = (x + y * 2) % 5 ? '~' : '-'; colors[y][x] = 'water'; blocked[y][x] = true; }
    else if (y < dune(x)) { tiles[y][x] = ','; colors[y][x] = 'grass'; }
    else tiles[y][x] = (x * 7 + y * 3) % 11 ? ' ' : ',';
    if (x < 4 || x > W - 5 || y < 4) blocked[y][x] = true;
  }
  // The end of the raft's way: a few planks, laid on the first evening.
  for (let y = 31; y < 37; y++) for (let x = 29; x < 32; x++) { tiles[y][x] = '='; colors[y][x] = 'wood'; blocked[y][x] = x !== 30; }
  // Up there, a wood nobody has walked in; on each side, rocks.
  for (let x = 2; x < W - 2; x += 3) plant(x % 2 ? 'pine' : 'oak', x, 2 + (x % 4 === 0 ? 1 : 0), 2.4);
  for (let y = 7; y < 32; y += 4) { plant('rock', 4 - (y % 3 === 0 ? 1 : 0), y, 2.1); plant('rock', W - 5, y + 1, 2.1); }
  for (const [kind, x, y] of [['bush', 9, 8], ['bush', 25, 6], ['bush', 36, 6], ['rock', 52, 18], ['bush', 49, 7], ['rock', 8, 17]]) plant(kind, x, y);
  const homes = SETTLED.flatMap(([who, plot, chose]) => {
    const [x, y] = PLOTS[plot], mat = who === 'albertine';
    return [...(mat ? [thing('greve', 'chez-albertine', x, y, `La porte d'Albertine`, 'chez', [`La porte rouge. Dessus, à la craie : "Ouvert depuis trois heures."`], { after: laid(ALL) }), thing('greve', 'chez-albertine', x, y, `Le paillasson d'Albertine`, 'chez', [`Un paillasson, tout seul, bien droit sur le sable. Personne ne marche dessus. On en fait le tour, comme s'il y avait une maison.`], { after: laid(STAY), gone: after(10) }),
        thing('greve', 'chez-albertine', x, y, `Le paillasson d'Albertine`, 'chez', [`Quelqu'un s'est essuyé les pieds dessus, ce matin. Il y a de la farine, et une croûte, pour demain.`], { after: { ...laid(STAY), ...after(10) } })]
      : [thing('greve', 'chez-' + who, x, y, doorName(who), 'chez', [`Une porte, debout sur le sable, avec son paillasson. Vous frappez. "Entrez", dit quelqu'un, de derrière. Vous le voyez très bien.`], { after: laid(chose) })]),
      person('greve', who, x + 2, y + 1, HOME[who], { after: laid(mat ? ALL : chose) })];
  });
  const entities = [
    { id: 'large.greve.out', x: 30, y: 35, type: 'portal', glyph: '<', name: `L'Île maudite`, to: 'isle.cursed', tx: 13, ty: 50 },
    // Once the street has its sign, somebody goes and looks behind the hill.
    { id: 'large.greve.nord', x: 30, y: 6, type: 'portal', glyph: '>', name: 'Derrière la colline (niveaux 79 à 87)', to: 'mimic.town', tx: 2, ty: 14, after: after(10) },
    ...PLOTS.map(([x, y], n) => thing('greve', 'place-' + n, x, y, `Un emplacement`, 'place', [`Un carré de sable bien lissé, avec quatre cailloux aux coins. ${['On entend le vent dans la dune.', 'On est au milieu de la plage.', "On entend l'eau, tout près."][row(n)]}`], { trial: TRIAL, gone: LAID })),
    ...DOORS.flatMap((who, n) => { const [x, y] = RACK[n], said = [`Elle attend, couchée sur le sable. On n'a pas encore commencé.`], put = (stays, more) => thing('greve', 'porte-' + who, x, y, doorName(who, stays), 'porte', said, { trial: TRIAL, gone: LAID, ...more }); return who === 'albertine' ? [put(false, { after: { chose: ALL } }), put(true, { after: { chose: STAY } })] : [put(false)]; }),
    ...Object.entries(WAITING).map(([who, [x, y, said]]) => person('greve', who, x, y, said, { gone: LAID })), person('greve', 'colline', 33, 31, `Colline a les deux pieds dans le sable. Elle regarde vers le nord, là où le sol monte.`, { gone: LAID }),
    person('greve', 'albertine', 50, 23, `Albertine a posé la main sur le sable. "Il est chaud jusqu'au coude", dit-elle. "Je le note."`, { after: { chose: ALL }, gone: LAID }),
    ...homes,
    thing('greve', 'pancarte', 30, 27, `Une planche neuve`, 'pancarte', [`Une planche, clouée à deux piquets. Il n'y a rien d'écrit. Le pinceau a séché dans le pot.`], { after: LAID, gone: after(10) }),
    thing('greve', 'pancarte', 30, 27, `La pancarte`, 'pancarte', [`QUINZE-MARCHES. La dernière lettre dépasse un peu. Dessous, une seule marche, taillée dans une pierre grise. Elle est de travers.`], { after: signed('marches') }), thing('greve', 'pancarte', 30, 27, `La pancarte`, 'pancarte', [`ICI. Les trois lettres montent, comme si elles allaient quelque part.`], { after: signed('ici') }),
    thing('greve', 'pancarte', 30, 27, `La pancarte`, 'pancarte', [`Aujourd'hui, c'est écrit : "Josse a repris du dessert." Un bout de craie est posé sur le bord. Il est à tout le monde.`], { after: signed('craie') }),
    thing('greve', 'planches', 36, 30, `Un tas de planches`, 'epave', [`C'était le radeau. Les planches sont empilées, les cordes sont roulées, et les clous sont rangés dans une boîte, par taille. Vous avez déjà vu ce tas quelque part.`], { after: after(9) }),
    thing('greve', 'cloche', 24, 30, `La cloche de Quinze-Marches`, 'cloche', [`Elle a passé onze ans dans une vague. Elle a gardé un petit goût de sel. On la sonne à midi, et quand quelqu'un arrive.`], { after: { finished: ['large.tale10'], chose: { 'large.tale5': ['all'] } } }),
    thing('greve', 'barque', 46, 31, `Une petite barque violette`, 'barque', [`Elle s'appelle "Dimanche". Josse a peint le nom à l'envers, pour qu'on puisse le lire quand elle est retournée. "On ne sait jamais", dit-il.`], { after: { finished: ['large.tale10'], chose: BOAT } }),
  ];
  // The same thing bears one name under several conditions, so all but the way out stands in `crew`.
  return { id: 'large.greve', name: 'La Première plage', subtitle: 'Au bord de la Terre sans nom', width: W, height: H, large: true, open: true, safe: true, overview: 34, plain: true, theme: 'coast', chapter: 'LA RUE QUI FLOTTE', shore: true, levels: '79 à 82', entry: [30, 31], tiles, colors, blocked, entities: entities.filter(e => e.type === 'portal'), crew: entities.filter(e => e.type !== 'portal'), flora,
    partAt: () => ({ name: 'La Première plage', levels: '79 à 82' }), lightPoints: [[20, 14], [30, 20], [40, 14], [30, 30]].map(([x, y]) => ({ x, y, r: 11, power: 0.5, color: [1.5, 1.15, 0.7] })) };
}

/** The wave, made from the creatures of the isle it waits on. */
export const largeEnemies = ENEMIES => ({ 'large.rapporteuse': { ...ENEMIES['isle.wrecks.foe0'], name: 'La Rapporteuse', pattern: ['attack', 'heavy', 'attack', 'bind', 'attack', 'heavy'], element: 'eau' } });
export const LARGE_BESTIARY = [
  { id: 'large.rapporteuse', name: 'La Rapporteuse', region: "L'Île aux épaves", kind: 'Creature', text: `Une vague qui a pris un village, une marche par an, et qui a eu honte. Elle porte depuis onze ans tout ce qu'on a oublié sur le quai. Elle voudrait le rendre. Dès qu'elle approche, on rame.`, tactic: `Elle lance un objet, puis elle retombe de tout son haut : gardez au deuxième coup et au sixième. Au bout de sept tours, elle a tout dit.`, weak: 'Terre' },
];

/** Between two steps: where one is awaited. Nothing before the first is done, nor once all is over. */
export function largeNext(game) {
  const { accepted, completed } = game.townQuests, quest = LARGE_QUESTS.find(one => !completed.includes(one.id));
  return !quest || quest.tale === 1 || accepted.includes(quest.id) ? null : { name: LARGE_NAME, step: quest.tale, of: LARGE_QUESTS.length, where: quest.where };
}
