// Domitille draws the best maps in Kavok. She has never once arrived where she was going.
import { stepOf, sight, thing, person, during, read, heard, event } from './kit.mjs';

const step = stepOf('domitille', 'frost.town', `Auprès de Domitille, sur la route ou à Aubegivre.`);

export const DOMITILLE = {
  id: 'domitille', name: `Domitille`, title: `Domitille, cartographe`, trade: `Cartographe, et perdue`, tale: `Un pouce de blanc`, area: 'frost.town', at: [41, 14], level: 22, color: '#5aa8a0',
  text: [`Une jeune femme est entourée de rouleaux. Elle en a sous les bras, dans les bottes, et un derrière l'oreille. Elle tient une boussole, et elle la secoue.`, `"Excusez-moi", dit-elle. "Je suis bien à Mirage-sur-Sel ?" Il neige sur ses cheveux.`],
  ask: `"C'est par là. Je vous accompagne ?"`,
  joined: [`"Vous connaissez le chemin ?" Domitille vous regarde comme on regarde un puits. "Quel dommage", dit-elle. "Enfin, on va essayer quand même."`, `Elle plante une plume dans son chignon, à côté des deux autres. "Je dessine, vous marchez. Si je tourne à droite, tournez à gauche. Cela fait des années que je le sais, et je n'arrive pas à en profiter."`],
  back: [`"Vous m'avez retrouvée !" dit Domitille. "Comment faites-vous ?" Elle note la réponse.`], leave: [`"Je rentre à Aubegivre", dit Domitille. Elle part vers le sud. Elle repasse, vers l'est. Elle vous fait signe.`],
  home: [`Domitille dessine la place d'Aubegivre. Elle y est assise depuis ce matin. Elle s'est placée dans un coin de la carte, avec un petit point et le mot "moi ?".`, `"J'ai fait un raccourci", dit-elle. "Il est très beau. Il dure trois jours."`],
  road: [`"D'après la carte, nous sommes dans un lac", dit Domitille. Elle regarde ses pieds. "C'est la carte qui a raison. D'habitude."`, `Domitille dessine en marchant. Elle dessine l'arbre, puis elle le heurte. "Il est bien placé", dit-elle.`, `"On est passés par ici", dit Domitille. "Ou alors on y passera. Je sens que cela nous concerne."`],
  trait: { gather: 1 }, close: { luck: 0.04 },
  move: { name: `Par ici`, hurry: 1, mana: 0.05, texts: [`"Par ici !" crie Domitille. Ce n'est pas par ici. Mais cela vous fait passer derrière.`, `Domitille déplie une carte entre vous et eux. Le temps qu'ils la lisent, vous avez soufflé.`, `"J'ai trouvé un raccourci", dit Domitille. Pour une fois, c'est vrai.`] },
  boss: [`Domitille dessine une petite croix à l'endroit où le gardien est tombé. "C'est un repère", dit-elle. "Il ne bougera plus."`, `"J'étais du mauvais côté", dit Domitille, toute pâle. "Je croyais que c'était la sortie."`, `Domitille mesure le gardien en pas. Elle en trouve onze, puis neuf. "Cela dépend de la peur", note-t-elle.`],
  fall: [`"Je vous ai ramené par le plus court", dit Domitille. Le soleil a fait deux fois le tour.`, `"J'ai barré cet endroit", dit Domitille. "Non. Je l'ai entouré. On y retournera."`],
  guest: { gift: { elixir: 1 }, text: [`Domitille devait venir dîner mardi. On est jeudi. Elle entre par la fenêtre. "J'ai pris par les jardins", dit-elle.`, `Elle a offert une carte de la maison. Il y a une pièce de plus. "Je l'ai trouvée en cherchant la sortie", dit-elle.`], again: [`Domitille a trouvé la maison du premier coup. Elle en est si troublée qu'elle est ressortie vérifier.`] },

  talks: [
    { title: `La droite et la gauche`, text: [`"Ma mère me disait : la main droite, c'est celle avec laquelle tu écris", dit Domitille. "Alors j'ai appris à écrire des deux."`, `"Je vois tout, vous savez. Chaque caillou, chaque ruisseau. Je les vois si bien que j'oublie de regarder où je vais. On ne peut pas faire les deux. Quelqu'un doit dessiner, et quelqu'un doit arriver."`],
      ask: [{ label: `"À nous deux, on fait quelqu'un."`, said: `Elle rougit. Elle dessine, dans le coin de la page, un bonhomme avec quatre jambes. "Échelle : un", écrit-elle dessous.`, warm: 4 }, { label: `"Et la boussole ?"`, said: `"Elle est cassée depuis le premier jour", dit Domitille. "Elle montre toujours moi. Je n'ai jamais osé la jeter. C'est la seule."`, warm: 3 }] },
    { title: `Le pouce`, text: [`Domitille étale une carte devant le feu. "Regardez", dit-elle. "Là. Et sur celle-ci. Et celle-là. Sur toutes, il y a un blanc. La taille d'un pouce."`, `"On me l'a fait remarquer hier. Un enfant. Il m'a dit : madame, vous avez oublié un bout. Je dessine cette région depuis douze ans. Je ne l'avais jamais vu."`],
      ask: [{ label: `Poser votre pouce dessus.`, said: `Il est juste un peu trop grand. Domitille pose le sien. Il couvre le blanc exactement, au poil près. Elle retire sa main, très vite, comme si le papier était chaud.`, warm: 4 }, { label: `"Il n'y a peut-être rien, là."`, said: `"Il y a toujours quelque chose", dit-elle. "Quand il n'y a rien, je mets de l'herbe. Je fais très bien l'herbe. Là, je n'ai rien mis."`, warm: 3 }] },
    { title: `Les gens dans les cartes`, text: [`"On me demande toujours des routes", dit Domitille. "Personne ne demande qui habite au bout. Alors je les mets, en tout petit. Il faut une loupe."`, `Elle vous prête la sienne. Dans une fenêtre grande comme une puce, à Forgehaute, une femme secoue une nappe. À Port-Lanterne, un chien attend devant une porte.`],
      ask: [{ label: `Chercher Clairval.`, said: `Vous trouvez la place, le puits, la petite maison. Devant la porte, il y a quelqu'un, avec votre manteau. Il lève la main. "Je vous ai mis en train de rentrer", dit Domitille. "Je trouve que cela tient mieux sur une carte."`, warm: 5 }, { label: `"Et vous, où êtes-vous ?"`, said: `Elle prend la loupe. Elle cherche longtemps. "Je suis partout à côté", dit-elle. "C'est moi qui tiens le crayon."`, warm: 3 }] },
    { title: `Le pont`, text: [`"Il y a douze ans", dit Domitille, "j'ai dessiné un pont." Elle a parlé si vite que vous avez failli ne pas l'entendre.`, `"Il n'y en avait pas. Il y en avait un sur la page d'à côté. J'avais posé ma tasse, j'ai retourné la feuille. Monsieur Baudouin est venu chercher sa carte. Il avait six charrettes. Il m'a dit : si je me perds, je saurai à qui m'en prendre. Il riait."`, `Elle range sa plume. "Il n'est jamais venu s'en prendre à moi."`],
      ask: [{ label: `"C'est là, le blanc ?"`, said: `Elle ne répond pas. Elle hoche la tête, une fois, vers la gauche, puis vers la droite, comme si elle ne savait plus de quel côté on dit oui.`, warm: 4 }, { label: `"On peut aller voir."`, said: `"J'ai peur d'y arriver", dit Domitille. Elle a un drôle de rire. "Vous vous rendez compte ? Moi. Peur d'arriver."`, warm: 5 }] },
    { title: `La carte de rien`, text: [`Domitille n'a pas dessiné depuis ce matin. Elle a les deux mains autour de son bol. "J'ai regardé", dit-elle. "Toute la journée. Où on allait. Je vous ai suivi. C'est fou, ce qu'il y a comme ciel."`, `"Je me suis perdue une seule fois. Dans mes pensées. Vous m'avez attendue."`],
      ask: [{ label: `"Vous avez reconnu le chemin ?"`, said: `"Oui", dit-elle, stupéfaite. "Il y a le sapin tordu, puis la borne, puis vous qui dites : attention, la branche. Je pourrais le refaire les yeux fermés." Elle réfléchit. "Non. Mais avec vous, oui."`, warm: 5 }, { label: `Lui tendre une feuille blanche.`, said: `Elle la prend. Elle la plie en bateau, et elle le pose sur le ruisseau. "Il saura bien", dit-elle. Le bateau part dans le mauvais sens. Elle applaudit.`, warm: 5 }] },
  ],

  lands: {
    valombre: `"Clairval", écrit Domitille. "Avec un C." Elle regarde autour d'elle. "Ou est-ce que c'était ailleurs ?"`,
    fen: `"Le bord de l'eau change tous les jours", dit Domitille, désespérée. "Je l'ai dessiné en pointillé. Il pleut. Mes pointillés coulent."`,
    peaks: `"Les montagnes, c'est facile", dit Domitille. "On fait des chapeaux." Elle a dessiné quarante chapeaux.`,
    coast: `Domitille a suivi la côte avec sa plume, et la côte avec ses pieds. L'un des deux est mouillé.`,
    dunes: `"J'avais demandé ce village il y a six mois", dit Domitille. "J'y suis ! J'y suis arrivée !" Elle serre la main d'un chameau.`,
    frost: `"Tout est blanc", dit Domitille avec délice. "La carte est déjà finie."`,
    wild: `"Combien d'arbres ?" Domitille pose sa plume. "Je mets : beaucoup. C'est la première fois de ma carrière."`,
    ash: `Domitille a posé sa carte par terre pour l'étudier. Il y a maintenant un trou à la place de Braisevive.`,
    veil: `"Je n'y vois rien", dit Domitille. "Personne n'y voit rien. Pour une fois, on est à égalité."`,
    moor: `Domitille suit un mouton. Le mouton suit Domitille. Vous les retrouvez au même endroit, une heure après.`,
    gold: `"Un champ, un champ, un champ", dicte Domitille. "Une dame qui agite les bras." C'est son champ. On ressort.`,
    bone: `"Côte", écrit Domitille à côté d'une côte. Elle hésite. "Il va falloir une note de bas de page."`,
    spore: `"Ici, c'est moi qui guide", dit Domitille. Il fait noir, on tourne en rond, et on arrive. Elle n'en revient pas.`,
    rust: `"Les feuilles recouvrent les chemins", dit Domitille. "Elles m'imitent."`,
    reef: `"La mer n'est plus là où je l'avais mise", dit Domitille. "Cette fois, ce n'est pas moi."`,
    hour: `"Enfin quelque chose qui ne bouge pas pendant que je dessine", dit Domitille. Elle baisse la voix. "Pardon", dit-elle au monsieur figé.`,
    quilt: `"Une couture ici, une couture là", dit Domitille. "Ils ont plié le pays par le mauvais côté. Je leur ferais bien un patron."`,
    ink: `Un pâté est tombé sur la carte. Domitille le regarde. Le pâté est au bon endroit : c'est un lac. Elle a l'air inquiète.`,
    feast: `"Échelle : une miette pour une lieue", écrit Domitille.`,
    mimic: `Domitille compare sa carte et le pays. "Ils ont fait la même erreur que moi", murmure-t-elle. "Au même endroit. C'est la plus belle chose qu'on m'ait dite."`,
    lune: `"Les étoiles servaient à se repérer", dit Domitille en les enjambant. "J'ai essayé pendant des années. Elles ne savaient pas non plus."`,
    cache: `"Tu brûles", dit un écriteau. "Merci", dit Domitille, et elle repart vers le froid.`,
    quai: `"Une ligne droite", soupire Domitille devant les rails. "Deux, même. On ne peut pas se perdre." Elle se perd entre les deux.`,
    murmure: `Domitille plie ses cartes sans bruit. C'est très long. On la regarde faire comme on regarde un chat.`,
    rebours: `"Si on marche à reculons, on voit d'où l'on vient", dit Domitille. "Enfin une direction que je connais !"`,
    housse: `"Ils gardent les belles routes pour plus tard", dit Domitille. "Il y a une bâche dessus. J'ai dessiné la bâche."`,
    savoir: `On a dit à Domitille où elle était, avec le nombre de pas. Elle a écouté poliment. "Et vous, où êtes-vous ?" a-t-elle demandé. Ils n'ont pas su.`,
    bravo: `Domitille est arrivée première à une course. Elle cherchait les toilettes.`,
    accord: `"C'est par là ?" demande Domitille en montrant l'est. "Oui", disent-ils. "Et par là ?" "Oui." Elle s'assoit. "Je vais pleurer", dit-elle.`,
    coque: `"Ils ont arrondi les coins de la carte", dit Domitille. "Je n'avais jamais remarqué que cela piquait."`,
    seuil: `"Pas de portes, pas de rues", dit Domitille. Elle a traversé onze maisons. Dans la douzième, elle s'est reconnue : c'était la première.`,
    craie: `Domitille regarde tous ces traits que l'on ne peut pas effacer. Elle cache sa gomme derrière son dos.`,
    franc: `"Je ne sais pas du tout où nous sommes", dit Domitille. Il y a un silence. "Je ne l'ai jamais su", ajoute-t-elle. Elle respire beaucoup mieux.`,
    appel: `"Un pays sans noms", dit Domitille devant sa carte. Elle a mis des points, et à côté de chacun, de très jolis dessins.`,
    isle: `"Une île, on ne peut pas la rater", dit Domitille. Elle regarde l'horizon. "Si. J'en ai raté quatre."`,
    court: `"Tout est à l'envers, ici", dit Domitille. Elle retourne sa carte. "Oh", dit-elle, très bas. "Je sais où nous sommes."`,
  },
  recalls: [
    { key: 'rendre', when: { house: 'rendre' }, text: `"Vos Rendeurs m'ont rapporté une moufle", dit Domitille. "Je ne savais pas que je l'avais perdue. Je croyais que c'était moi."` },
    { key: 'garder', when: { house: 'garder' }, text: `"Chez vos Gardeurs, tout est à sa place, et la place est écrite", dit Domitille. "J'y suis restée une heure. J'ai failli pleurer."` },
    { key: 'souffle', when: { house: 'souffle' }, text: `"Dans le noir, tout le monde tâtonne", dit Domitille à propos des Souffleurs. "Ils vont lentement, les mains devant. C'est ma façon de marcher en plein jour."` },
    { key: 'bete', when: { beast: true }, text: `"Votre bête retrouve toujours le chemin", dit Domitille. Elle prend des notes. "Elle renifle", écrit-elle. Elle essaie.` },
    { key: 'maison', when: { home: true }, text: `"J'ai mis votre maison sur la carte", dit Domitille. "J'ai mis la fumée, aussi. Comme cela, on sait qu'il y a quelqu'un, même quand il n'y a personne."` },
    { key: 'large', when: { tale: 'large' }, text: `"Une rue qui flotte", dit Domitille, songeuse. "J'ai dû la dessiner au crayon. Et puis un jour, à l'encre. J'étais contente, ce jour-là."` },
    { key: 'confins', when: { tale: 'confins' }, text: `"J'ai vu la pièce de Cunégonde", dit Domitille. "Je cherchais la sortie, je suis arrivée sur la scène. On m'a applaudie."` },
    { key: 'fin', when: { over: true }, text: `"Le soleil se lève à l'est", dit Domitille. "Tous les matins, maintenant. Vous vous rendez compte ? C'est une direction, et on me la donne."` },
  ],
  idle: [`Domitille s'arrête, lève un doigt mouillé, et part résolument dans le mauvais sens. Vous la rattrapez par la manche.`, `"Nord", dit Domitille en montrant le sud. "Je m'entraîne."`, `Domitille a trois plumes dans les cheveux. Elle cherche sa plume.`, `"Ce rocher, je l'ai déjà dessiné", dit Domitille. "Bonjour", ajoute-t-elle.`, `Un rouleau tombe de la botte de Domitille. Il se déroule tout seul jusqu'en bas de la côte. "Il connaît le chemin", dit-elle avec envie.`, `"Vous êtes sûr ?" demande Domitille. Vous n'aviez rien dit. "Moi non plus", dit-elle.`, `Domitille compte ses pas. Elle arrive à mille, elle éternue, et elle recommence.`, `"Si je vous perds, je vous dessine un chemin", dit Domitille. "Ne le suivez surtout pas."`],
};

export const DOMITILLE_QUESTS = [
  step(1, `Trois poteaux`, {
    offer: [`"J'ai planté des poteaux, dans ma jeunesse", dit Domitille. "Des poteaux indicateurs. C'était payé au poteau. J'en ai planté beaucoup."`, `"Il y en a trois auxquels je repense la nuit. Un dans la Couronne de givre, un dans la Sylve, un dans les Sables. Je crois que j'ai tenu le plan à l'envers."`, `"Si on les remettait droits ? À nous deux. Vous me direz où est la droite."`],
    reminder: `Redresser les trois poteaux de Domitille : dans la Couronne de givre, dans la Sylve des géants, dans les Sables de verre.`,
    needs: [read('route.domitille.poteau-givre', `Le poteau du givre`), read('route.domitille.poteau-sylve', `Le poteau de la Sylve`), read('route.domitille.poteau-sables', `Le poteau des Sables`)],
    complete: [`"Trois", dit Domitille. Elle les coche. Puis elle regarde sa carte de plus près. Quelque chose l'arrête, au milieu, là où il n'y a rien.`, `"Il n'y avait pas un quatrième poteau ?" demande-t-elle. Elle cherche. Elle frotte le papier avec son pouce. "Non", dit-elle. "Il n'y a rien, ici. C'est blanc."`],
    after: `"Mes trois poteaux sont droits", dit Domitille. "On se plaint déjà. Les gens s'étaient habitués."` }),

  step(2, `La commande Baudouin`, {
    offer: [`Domitille a retourné ses vieux papiers. Elle tient une facture. "Une carte, avec ponts. Pour monsieur Baudouin, marchand. Six charrettes. Payé d'avance."`, `"C'est la seule chose que je n'ai pas réussi à perdre", dit-elle. "Je veux savoir où il est passé. Demandons aux gens. Moi, je n'ose pas : je tiendrai la carte."`],
    reminder: `Demander à Anni (Aubegivre), Éli (Clairière-des-Rires) et Hesse (Braisevive) où est passé Baudouin. Puis le dire à Domitille.`,
    hears: {
      'frost.town.folk0': [`"Six charrettes ?" dit Anni. "Oui. Il chantait. Il a demandé le pont. On lui a dit : quel pont ? Il a ri, il a montré sa carte. Elle était si belle qu'on s'est dit que c'était nous qui nous trompions."`],
      'wild.town.folk0': [`"Grand-père les a vus", dit Éli. "Ils tournaient. Ils sont passés trois fois devant le même arbre. À la troisième, le monsieur a enlevé son chapeau, et il a dit à l'arbre : encore vous !"`],
      'ash.town.folk0': [`"On trouve de leurs clous, par chez nous", dit Hesse. "Des clous neufs, bien droits. On ne perd pas des clous neufs. On les perd quand on est en train de construire."`],
    },
    needs: [heard('domitille.tale2', 'frost.town.folk0', `Ce qu'Anni lui a dit`), heard('domitille.tale2', 'wild.town.folk0', `Ce que raconte Éli`), heard('domitille.tale2', 'ash.town.folk0', `Ce que Hesse ramasse`)],
    prompt: [`Domitille a fermé les yeux. "Dites-moi", dit-elle. "Vite. Qu'est-ce qui lui est arrivé ?"`],
    options: [
      { value: 'fell', label: `Il est tombé là où le pont manquait`, wrong: `"Avec six charrettes, on tombe une fois", dit Domitille, qui tremble. "On ne passe pas trois fois devant un arbre. Regardons encore. Je vous en prie."` },
      { value: 'home', label: `Il est rentré chez lui`, wrong: `"Il m'aurait écrit", dit-elle. "Des choses affreuses. Je les aurais encadrées. Regardons encore."` },
      { value: 'stay', label: `Il s'est perdu, et il a construit quelque chose`, line: [`Domitille ouvre un œil. "Construit ?" Elle ouvre l'autre. "Des clous neufs", répète-t-elle.`, `Elle déplie la grande carte. Elle met le pouce sur le blanc. Elle le laisse là, cette fois. "Alors il y a quelque chose", dit-elle. "Je n'ai pas oublié un vide. J'ai oublié un endroit."`], reward: { gold: 130, xp: 20, item: 'elixir', count: 1 }, after: `"Il a construit", dit Domitille. "Je me demande quoi. Un gibet avec mon nom, peut-être. Il avait de très bons outils."` },
    ],
    complete: [], after: `Domitille regarde le blanc de sa carte. Elle lui a dit bonjour, ce matin.` }),

  step(3, `Suivre l'erreur`, {
    offer: [`"Pour le retrouver, il faut se perdre exactement comme lui", dit Domitille. "J'ai refait la carte. La fausse. C'est très dur, de se tromper exprès."`, `"Elle dit : le pont, puis le puits, puis le coude, puis le chêne. Ce sont des bornes, dans les Hautes brumes. Je les avais peintes moi-même."`, `Elle se mord la lèvre. "Seulement, ce matin-là, je tenais la feuille à l'envers. Donc lui, il les a prises dans l'autre sens. Vous me suivez ? Moi non plus. C'est cela, le principe."`],
    reminder: `Toucher les quatre bornes des Hautes brumes dans l'ordre où Baudouin les a prises : la liste de Domitille, à l'envers.`,
    row: { order: ['route.domitille.borne-chene', 'route.domitille.borne-coude', 'route.domitille.borne-puits', 'route.domitille.borne-pont'],
      wrong: [`La brume se referme. Quand elle se rouvre, vous êtes au bon endroit. "Non !" gémit Domitille. "Pas au bon ! Il faut tout reprendre."`], lit: `"Celle-ci, c'est fait", dit Domitille. Elle l'a marquée d'une croix. Elle s'est trompée de borne, mais l'idée y est.`,
      done: [`La quatrième borne est au bord du vide. Il n'y a pas de pont. Il n'y en a jamais eu. Mais, sur le côté, dans l'herbe, il y a des traces de roues, vieilles de douze ans, qui tournent à gauche.`, `"Il a tourné", souffle Domitille. "Il a vu qu'il n'y avait pas de pont. Il a tourné." Elle s'assoit par terre. Elle rit, elle pleure, et ses plumes tombent.`] },
    needs: [event('row:domitille.tale3', `L'erreur suivie jusqu'au bout`)],
    complete: [`"Les roues vont vers la lande", dit Domitille. "Vers Ventepierre." Elle a refait son chignon. Il est de travers.`, `"Douze ans que je le vois tomber, la nuit", dit-elle. "Il ne tombait pas. Il tournait à gauche. Même moi, j'aurais su."`],
    after: `"À gauche", dit Domitille en marchant. "À gauche, à gauche." Elle va à droite.` }),

  step(4, `Par-Erreur`, {
    offer: [`"Il y a de la fumée", dit Domitille. "Dans les Hautes-Landes. Au milieu de mon pouce." Elle a mis sa robe propre, et une seule botte.`, `"Je vais lui demander pardon. J'ai écrit un discours. Quatre pages. Je l'ai perdu, bien sûr. Venez. Si vous me voyez faire demi-tour, c'est que je me trompe."`],
    reminder: `Accompagner Domitille jusqu'au village sans nom, dans les Hautes-Landes. Puis lui parler.`,
    hears: { 'route.baudouin': [`Un gros homme répare un toit. Il voit Domitille. Il voit la plume dans ses cheveux. Il descend de l'échelle, très lentement.`, `"C'est vous, la carte", dit Baudouin. Domitille essaie de parler. Il en sort un petit bruit de porte.`, `"Mademoiselle", dit-il, "j'allais à la foire vendre des casseroles. J'ai tourné trois semaines. J'étais furieux. J'avais préparé des choses à vous dire, je les répétais aux chevaux. Et puis un soir, on est arrivés ici. Il y avait de l'eau, de l'herbe, et personne. Ma femme a dit : on s'arrête cinq minutes."`, `Derrière lui, il y a onze maisons, un four, des enfants, et une pancarte : "PAR-ERREUR, 64 habitants". "Merci", dit Baudouin. "Cela fait douze ans que je veux vous le dire. On n'a jamais su trouver la sortie."`] },
    needs: [heard('domitille.tale4', 'route.baudouin', `Baudouin, et ce qu'il avait à dire`)],
    prompt: [`On a donné de la soupe à Domitille, et une deuxième botte. Elle revient avec la grande carte. Le blanc est toujours là. Elle a trempé sa plume. Elle ne bouge pas. "Il faut que je le dessine", dit-elle. "Mais si je le dessine, on viendra. Et si je ne le dessine pas, c'est encore comme si je l'avais oublié. Qu'est-ce que je mets ?"`],
    options: [
      { value: 'name', label: `Dessiner Par-Erreur, avec son nom`, line: [`Elle dessine les onze maisons. Elle dessine le four, l'échelle, et Baudouin dessus. Elle écrit le nom, en belles lettres, et elle signe dessous, pour la première fois de sa vie.`, `"On viendra", dit Baudouin. "Tant mieux. J'ai toujours six charrettes de casseroles."`], reward: { gold: 280, xp: 20, item: 'elixir', count: 2 }, after: `"On a vendu quarante casseroles", dit Domitille. "Les gens suivent la carte, et ils arrivent. C'est très troublant. Je n'avais jamais eu de retours."` },
      { value: 'herb', label: `Dessiner de l'herbe, et une fumée`, line: [`Elle dessine de l'herbe. Elle fait très bien l'herbe. Et au milieu, un petit trait gris, tout fin, qui monte. Pas de nom.`, `"Celui qui le verra saura qu'il y a quelqu'un", dit-elle. "Et il faudra qu'il se perde un peu pour arriver. Comme tout le monde." Baudouin trouve cela très bien. Il lui donne une casserole.`], reward: { gold: 280, xp: 20, item: 'elixir', count: 2 }, after: `"Il en est venu deux, le mois dernier", dit Domitille. "Perdus. Ils sont restés. Cela fait soixante-six."` },
      { value: 'thumb', label: `Laisser le blanc, et y poser le pouce`, line: [`Domitille trempe son pouce dans l'encre. Elle le pose sur le blanc. Quand elle l'enlève, il y a une empreinte, avec toutes ses petites lignes. On dirait des collines, des chemins, un champ labouré.`, `"C'est la carte la plus exacte que j'aie jamais faite", dit-elle. Baudouin la fait encadrer. Elle est au-dessus du four, un peu de travers.`], reward: { gold: 280, xp: 20, item: 'elixir', count: 2 }, after: `Domitille regarde son pouce. Il est encore un peu bleu. "J'ai un village", dit-elle. "Je sais toujours où il est. Il est au bout de ma main."` },
    ],
    complete: [], after: `"Par-Erreur", dit Domitille toute seule. Elle essaie de le dire sans sourire.` }),
];

const mark = (key, x, y, name, text) => thing('domitille', 'borne-' + key, 'veil.wild', x, y, name, 'borne', text, { row: 'domitille.tale3', verb: 'Toucher :', ...during('domitille.tale3') });
const settled = { after: { finished: ['domitille.tale3'] } };
export const DOMITILLE_PLACES = [
  sight('domitille', 'poteau-givre', 'frost.wild', 58, 42, `Un poteau indicateur`, 'poteau', [`Le poteau indique "Aubegivre", vers un précipice. Au fond, on voit onze chapeaux. Quelqu'un a ajouté, au couteau : "Non."`, `Domitille arrache la flèche, la tourne, la recloue. Vous la retournez encore une fois. "Voilà", dit-elle. "C'est exactement ce que je voulais faire."`], during('domitille.tale1')),
  sight('domitille', 'poteau-sylve', 'wild.wild', 63, 78, `Un poteau dans un arbre`, 'poteau', [`Le poteau a pris racine. Il a des feuilles, et il a poussé vers le haut. La flèche indique "Clairière-des-Rires", dans le ciel.`, `"Il s'est corrigé tout seul", dit Domitille, la tête en arrière. Elle grimpe quand même, elle tourne la flèche, et elle ne sait plus redescendre.`], during('domitille.tale1')),
  sight('domitille', 'poteau-sables', 'dunes.wild', 14, 28, `Un poteau dans le sable`, 'poteau', [`Le poteau indique "Mirage-sur-Sel" des deux côtés. Au pied, il y a deux chemins, très usés, qui se rejoignent derrière la dune.`, `"Celui-ci était juste", dit Domitille en regardant le plan. "Deux fois." Elle hésite. "Je le laisse. C'est mon meilleur."`], during('domitille.tale1')),
  mark('chene', 17, 47, `La borne au chêne`, [`Une borne, avec un chêne peint dessus. La peinture est de Domitille : on voit les glands. Dans la mousse, une roue de charrette a laissé sa marque.`]),
  mark('coude', 39, 37, `La borne au coude`, [`Une borne, avec un bras plié. Le chemin tourne si fort qu'on se croise presque. Un ruban de charrette est resté accroché.`]),
  mark('puits', 63, 19, `La borne au puits`, [`Une borne, avec un puits. Il n'y a pas de puits. Il y a une casserole, posée là pour recueillir la pluie, et une louche.`]),
  mark('pont', 98, 37, `La borne au pont`, [`Une borne, avec un pont, un très joli pont, trois arches et des canards. Derrière la borne, il y a la brume, et le vide.`]),
  person('baudouin', 'moor.wild', 66, 24, `Baudouin, qui s'est trompé de route`, [`Un gros homme répare un toit, une casserole sur la tête en guise de chapeau.`], { ...settled, recall: [{ when: { chose: { 'domitille.tale4': ['name'] } }, text: [`"On a du monde", dit-il. "Il a fallu une deuxième pancarte : PAR-ERREUR, sortie. On ne sait pas où la mettre."`] }, { when: { chose: { 'domitille.tale4': ['herb'] } }, text: [`"Ceux qui arrivent font tous la même tête", dit-il. "Celle qu'on faisait. On leur dit : asseyez-vous cinq minutes."`] }, { when: { chose: { 'domitille.tale4': ['thumb'] } }, text: [`"Le soir, on regarde le pouce, au-dessus du four", dit-il. "Les enfants cherchent leur maison dedans. Ils la trouvent tous."`] }] }),
  thing('domitille', 'pancarte', 'moor.wild', 69, 24, `Une pancarte`, 'pancarte', [`"PAR-ERREUR, 64 habitants." Le 4 a été repeint souvent. En dessous, une flèche indique la sortie. Elle pointe vers le four.`], settled),
];
export const DOMITILLE_BEASTS = { foes: {}, pages: [] };
