// Godefroy is a ventriloquist. Petit-Jean, his puppet, does all the talking. Godefroy has not said a word in eleven years.
import { stepOf, sight, thing, person, during, foe, read, heard } from './kit.mjs';

const step = stepOf('godefroy', 'quilt.town', `Auprès de Godefroy et Petit-Jean, sur la route ou à Ourlebourg.`);

export const GODEFROY = {
  id: 'godefroy', name: `Godefroy`, title: `Godefroy et Petit-Jean`, trade: `Ventriloque, et sa marionnette`, tale: `Le dernier mot`, area: 'quilt.town', at: [42, 20], level: 55, color: '#d86a4a',
  text: [`Un grand monsieur triste est assis sur une malle. Sur son genou, une marionnette de bois, en gilet rouge, vous regarde de travers.`, `"Tu as vu sa tête ?" dit la marionnette au monsieur. Puis, à vous : "Petit-Jean, artiste. Lui, c'est Godefroy. Il porte la malle. Ne lui parlez pas, il ne répond pas. Onze ans que j'essaie."`],
  ask: `"Vous cherchez un public ?"`,
  joined: [`"Un public !" dit Petit-Jean. "Il a dit public ! Godefroy, la malle !" Godefroy a déjà la malle sur l'épaule. Il vous serre la main. La sienne est chaude, et un peu inquiète.`, `"Règlement", dit Petit-Jean. "On rit quand c'est drôle. Quand ce n'est pas drôle, on rit aussi, il est sensible."`],
  back: [`"Il a pleuré tout le temps", dit Petit-Jean. Godefroy secoue la tête. "Bon. J'ai pleuré tout le temps. Et je suis en bois, cela fait des traces."`], leave: [`"On vous laisse entre gens qui ne savent pas chanter", dit Petit-Jean. Godefroy soulève son chapeau, puis celui de Petit-Jean.`],
  home: [`Petit-Jean fait son numéro devant deux pigeons et une vieille dame. "Un pigeon s'en va", commente-t-il. "La critique est partagée."`, `Godefroy ne bouge pas les lèvres. On regarde bien. Vraiment pas du tout.`],
  road: [`"Il a faim", dit Petit-Jean. Godefroy hausse les épaules. "Il dit que non. Il ment. On a le même ventre, à peu de chose près."`, `Petit-Jean raconte votre dernier combat à une borne. Dans sa version, c'est lui qui a gagné. Godefroy vous montre du doigt, derrière, en s'excusant.`, `"On répète", dit Petit-Jean. "Lui le silence, moi le reste."`],
  trait: { magic: 0.04 }, close: { varied: 0.05 },
  move: { name: `Un mot de Petit-Jean`, weaken: 2, wide: 1, texts: [`"C'est votre vraie figure, ou vous essayez de nous faire peur ?" dit Petit-Jean. En face, on perd un peu contenance.`, `Petit-Jean imite leur cri. En mieux. Ils n'osent plus.`, `"Mesdames, messieurs, et vous là-bas, le gros", dit Petit-Jean. Godefroy lève les yeux au ciel. Ils sont vexés, tous.`] },
  boss: [`"J'ai adoucé la salle", dit Petit-Jean. "Adouci", corrige-t-il ensuite, tout bas. Godefroy l'essuie avec son mouchoir.`, `Petit-Jean salue. Godefroy salue. Le gardien, par terre, a l'air d'avoir passé une bonne soirée.`, `"Il a tremblé", dit Petit-Jean en parlant de Godefroy. "Moi aussi, mais c'est normal, c'est sa main."`],
  fall: [`"Bide complet", dit Petit-Jean quand vous ouvrez les yeux. Godefroy vous tient la tête. Il a l'air d'avoir voulu dire quelque chose toute la nuit.`, `"Vous avez dit des choses en dormant", dit Petit-Jean. "On ne répétera pas. Enfin, lui, il ne répétera pas."`],
  guest: { gift: { elixir: 2 }, text: [`Petit-Jean a parlé pendant tout le dîner. Il a trouvé la soupe honnête, les rideaux courts, et le chat médiocre.`, `Godefroy a lavé les bols. En partant, il a posé sur la table un mot plié : "C'était très bon. G." L'écriture est toute petite.`], again: [`Godefroy est venu sans Petit-Jean. "Il dort", disait un mot. Vous êtes restés sans parler, devant le feu. C'était une très bonne conversation.`] },

  talks: [
    { title: `Qui parle`, text: [`"On me demande si c'est lui qui parle, ou moi", dit Petit-Jean. "Je réponds : regardez sa bouche." On regarde la bouche de Godefroy. Elle est fermée. Elle est même un peu serrée.`, `"Voilà", dit Petit-Jean. "Il n'y est pour rien. C'est ce qu'il préfère : n'y être pour rien."`],
      ask: [{ label: `Poser la question à Godefroy.`, said: `Godefroy réfléchit. Il montre Petit-Jean. Il se montre, lui. Puis il lève les deux mains, vides, comme quelqu'un qui ne sait plus où il a rangé quelque chose.`, warm: 4 }, { label: `"Vous parlez très bien, Petit-Jean."`, said: `"Vous entendez ?" dit Petit-Jean. "Du goût !" Sous le chapeau, Godefroy est devenu rose jusqu'aux oreilles.`, warm: 3 }] },
    { title: `La petite`, text: [`"On avait une petite", dit Petit-Jean. Il parle moins fort que d'habitude. "Émeline. Le soir, c'est moi qui racontais les histoires. Lui, il me tenait. Elle disait : bonne nuit, Petit-Jean. Et moi, je disais : bonne nuit, ma puce."`, `Godefroy regarde le feu. "Elle ne lui disait pas bonne nuit, à lui", dit Petit-Jean. "Elle croyait qu'il dormait déjà."`],
      ask: [{ label: `"Il aurait pu le dire."`, said: `"Il avait peur que ce soit moins bien", dit Petit-Jean. "J'ai une très belle voix, vous comprenez. C'est difficile de passer après." Godefroy caresse les cheveux de laine de la marionnette.`, warm: 4 }, { label: `Tendre un mouchoir. À n'importe lequel des deux.`, said: `C'est Petit-Jean qui le prend. C'est Godefroy qui se mouche.`, warm: 4 }] },
    { title: `Le jour du départ`, text: [`"Elle avait dix-neuf ans", dit Petit-Jean. "La charrette était devant. Elle a dit : au revoir, papa. Elle l'a regardé, lui. Pas moi. Lui."`, `"Il a ouvert la bouche. J'ai vu qu'il allait être mauvais. Alors j'ai sauté. J'ai dit : et surtout, n'oublie pas de nous écrire, on ne sait pas lire ! Elle a ri. Elle est montée. Elle a ri jusqu'au tournant."`, `La marionnette baisse la tête. "C'était une très bonne réplique", dit-elle.`],
      ask: [{ label: `"Il n'a plus parlé depuis ?"`, said: `"Il m'en veut", dit Petit-Jean. Godefroy fait non de la tête, vite, plusieurs fois. Il serre le petit corps de bois contre lui. "Ah", dit Petit-Jean. "Il s'en veut. C'est la même main, on confond."`, warm: 5 }, { label: `"Et elle a écrit ?"`, said: `"Toutes les semaines", dit Petit-Jean. "La malle en est pleine. Elle commence toujours par : cher Petit-Jean, embrasse papa." Godefroy ferme la malle à clef, très doucement.`, warm: 4 }] },
    { title: `Sans les mains`, text: [`Petit-Jean est couché dans la malle, les yeux fermés. Godefroy est assis à côté de vous. Il a les deux mains libres, et il ne sait pas quoi en faire.`, `Il ouvre la bouche. Il la referme. On entend le feu, et une chouette. Il essaie encore. Il en sort un tout petit bruit, un peu rouillé, comme une grille au printemps : "Fff."`],
      ask: [{ label: `"Feu ?"`, said: `Il hoche la tête, si fort que son chapeau tombe. Il montre le feu. Il montre sa bouche. Il pleure et il rit, sans un son. Dans la malle, quelqu'un fait semblant de ronfler.`, warm: 5 }, { label: `Attendre. Il a le temps.`, said: `Il en faut beaucoup, du temps. À la fin, il ne vient rien d'autre. Mais il a posé sa main sur votre épaule, et c'était une phrase entière.`, warm: 5 }] },
    { title: `Un secret de bois`, text: [`Godefroy dort. Petit-Jean est resté sur ses genoux, la tête penchée. Vous allez le ranger. "Pssst", fait-il. Il a les yeux ouverts. Les lèvres de Godefroy ne bougent pas. Il ronfle.`, `"Je vais vous dire une chose", souffle Petit-Jean. "Je suis fatigué. Je parle pour deux depuis trente ans. S'il s'y mettait, je pourrais enfin l'écouter."`],
      ask: [{ label: `"C'est vous, ou c'est lui ?"`, said: `"Regardez sa bouche", dit Petit-Jean. Vous regardez. Quand vous vous retournez, la marionnette a les yeux fermés. Vous ne saurez jamais. Le matin, Godefroy trouve que vous avez mal dormi.`, warm: 5 }, { label: `"Dormez. Je garde le micro."`, said: `"Le quoi ?" dit Petit-Jean. "Laissez. C'est gentil." Il pose sa tête de bois contre le gilet de Godefroy, là où cela bat. "Il est plus bavard, de l'intérieur", dit-il.`, warm: 5 }] },
  ],

  lands: {
    valombre: `"Une abbaye qui brûle, un marais, un puits hanté", dit Petit-Jean. "Bienvenue au pays. Ils ont pensé à une balançoire, pour les enfants ?"`,
    fen: `"Je suis en bois", rappelle Petit-Jean au bord de l'eau. "C'est lui qui coule. Je le dis pour l'ordre des opérations."`,
    peaks: `"Une montagne qui répète", dit Petit-Jean. "Enfin un public qui retient les paroles."`,
    coast: `Petit-Jean salue une figure de proue. "Une collègue", dit-il. "Elle a eu un plus grand rôle."`,
    dunes: `"Il y a du sable dans ma mâchoire", dit Petit-Jean. "Je crrraque." Godefroy la démonte, la souffle, et la remet à l'envers.`,
    frost: `"Il claque des dents, on dirait des castagnettes", dit Petit-Jean de Godefroy. "Ne vous arrêtez pas, j'ai une danse."`,
    wild: `"Je connais du monde, ici", dit Petit-Jean en regardant les arbres. "Mon grand-père était un poirier."`,
    ash: `"Loin du feu", dit Petit-Jean. "Loin du feu, loin du feu. Je ne plaisante plus du tout."`,
    veil: `"Qui parle ?" demande la brume. "Regardez sa bouche", répond Petit-Jean.`,
    moor: `Le vent emporte le chapeau de Petit-Jean. Godefroy court une demi-lieue pour le rattraper. "Il n'a jamais couru comme cela pour le sien", dit Petit-Jean.`,
    gold: `"Un épouvantail", dit Petit-Jean. "Il se tient mal, il n'a pas de texte, et il fait salle comble de corbeaux."`,
    bone: `"Voilà ce que je deviendrais si j'étais comme vous", dit Petit-Jean devant les os. "Je préfère les vers. À bois."`,
    spore: `"Dans le noir, on ne voit plus qui bouge les lèvres", dit Petit-Jean. Godefroy sourit. On l'entend.`,
    rust: `"Mes cousins perdent leurs cheveux", dit Petit-Jean sous les arbres. "C'est de famille."`,
    reef: `"La mer est sortie sans dire au revoir", dit Petit-Jean. Il ne trouve rien à ajouter. C'est rare.`,
    hour: `"Regardez comme ils se tiennent", dit Petit-Jean devant les gens figés. "Personne ne les tient, pourtant. Il faut que quelqu'un vienne, et mette la main."`,
    quilt: `"Mon gilet vient d'ici", dit Petit-Jean. "Celui de Godefroy aussi. Le mien a été fait avec les chutes. Il est mieux."`,
    ink: `"On pourrait écrire son texte", dit Petit-Jean. Godefroy prend une plume, il s'applique, il écrit un mot, et il met la main dessus.`,
    feast: `"Des gens de cette taille", dit Petit-Jean, "c'est lui qui tiendrait sur leurs genoux." Il laisse Godefroy y penser.`,
    mimic: `"Une marionnette qui me ressemble", dit Petit-Jean. "Et un Godefroy qui parle, derrière. Vous avez entendu ? Il a dit bonjour." Godefroy est tout pâle.`,
    lune: `"On a joué devant la lune, une fois", dit Petit-Jean. "Elle s'est couchée au deuxième acte."`,
    cache: `"Il est très fort à ce jeu", dit Petit-Jean de Godefroy. "Cela fait onze ans qu'il est caché derrière moi."`,
    quai: `Godefroy s'arrête devant le train. Il regarde quelqu'un faire signe, à une fenêtre. "On ne prend pas celui-là", dit Petit-Jean, très vite. "On l'a déjà raté."`,
    murmure: `Petit-Jean chuchote. Il ne sait pas faire. On l'emballe dans un manteau. Le manteau continue de dire du mal des gens.`,
    rebours: `"Siup ertnev", dit Petit-Jean. "C'est mon numéro à l'envers. C'est le ventre et puis le reste."`,
    housse: `"Il garde un mot pour plus tard", dit Petit-Jean. "Un seul. Il est sous une housse. Il a peur de l'abîmer."`,
    savoir: `"Ils m'ont expliqué comment je marchais", dit Petit-Jean. "Il y a une main dedans. Une main ! Godefroy, tu le savais ?"`,
    bravo: `On applaudit Petit-Jean avant qu'il ait commencé. Il s'arrête. "Ah non", dit-il. "Pas comme cela. C'est comme manger la cuillère."`,
    accord: `"Vous êtes un mauvais public", dit Petit-Jean. "Oui", dit le public. "Et je suis nul." "Oui." Godefroy l'emmène.`,
    coque: `On a enveloppé la tête de Petit-Jean dans du molleton. "Mmmh", dit-il. "Mmmh mmh !" Godefroy traduit, par gestes. Il en enlève un peu.`,
    seuil: `"Pas de rideau", dit Petit-Jean. "Pas de coulisses. On entre, on sort, on ne sait jamais quand cela commence. Un cauchemar d'artiste."`,
    craie: `"Tout ce qu'on dit reste sur les murs, ici", lit Petit-Jean. Il se tait. Godefroy ramasse une craie, la pèse, et la repose.`,
    franc: `"Je suis en bois", dit Petit-Jean. "Il n'y a personne dedans." Il y a un silence affreux. Godefroy lui prend la main. "Bon", dit Petit-Jean. "Il y a quelqu'un à côté."`,
    appel: `"Ma puce", dit Petit-Jean. "On ne dit jamais les vrais noms, quand on a peur. On dit : ma puce."`,
    isle: `"Une île déserte", dit Petit-Jean. "Le public sera restreint, mais captif."`,
    court: `"Toutes ces voix qu'il a gardées", dit Petit-Jean en regardant la Cour. "Et pas une à lui. Pauvre vieux. Je connais quelqu'un comme cela."`,
  },
  recalls: [
    { key: 'rendre', when: { house: 'rendre' }, text: `"Les Rendeurs ont proposé de lui rendre sa voix", dit Petit-Jean. "Il a dit non. Enfin, il a secoué la tête. Enfin, c'est tout le problème."` },
    { key: 'garder', when: { house: 'garder' }, text: `"Philibert a des silences en bocal, dans votre maison", dit Petit-Jean. "Godefroy a tout de suite vu lesquels étaient de bonne qualité."` },
    { key: 'souffle', when: { house: 'souffle' }, text: `"Moi, je souffle les répliques", dit Petit-Jean. "Vos Souffleurs, ils soufflent les lampes. On n'est pas du même syndicat, mais on se salue."` },
    { key: 'bete', when: { beast: true }, text: `"Votre bête ne parle pas non plus", dit Petit-Jean. "Regardez-les, tous les deux, avec Godefroy. Ils ont l'air de se comprendre. C'est vexant."` },
    { key: 'maison', when: { home: true }, text: `"Une jolie petite scène", dit Petit-Jean de votre maison. "Une porte côté cour, une cheminée côté jardin. Il manque le public. Ah, il y a le chat."` },
    { key: 'confins', when: { tale: 'confins' }, text: `"La fin de la pièce, chez Cunégonde", dit Petit-Jean. "Quelqu'un dit : assieds-toi, la soupe refroidit. Six mots. Il les a répétés toute la nuit, sur ses doigts."` },
    { key: 'fete', when: { tale: 'fete' }, text: `"On a chanté pour la petite Violette", dit Petit-Jean. "Tout le monde. Et lui, à la dernière note, il a bougé les lèvres. J'ai tout senti."` },
    { key: 'fin', when: { over: true }, text: `"Alors Kovak a dit : ça suffit", dit Petit-Jean. "Deux mots, après tout ce temps. Tu vois, Godefroy, il y a des gens qui y arrivent."` },
  ],
  idle: [`Petit-Jean et Godefroy se disputent. On n'entend qu'un des deux. Il est en train de perdre.`, `"Il chante faux, de l'intérieur", dit Petit-Jean. "Je le sens dans mes pieds."`, `Petit-Jean dit bonjour à tout le monde. Godefroy, derrière, lève son chapeau, une seconde trop tard.`, `"Tu as oublié de respirer", dit Petit-Jean à Godefroy. Godefroy respire.`, `Godefroy ramasse un petit morceau de bois, le regarde, et le compare au bras de Petit-Jean. "N'y pense même pas", dit Petit-Jean.`, `"Quatre-vingt-onze pas depuis la dernière blague", dit Petit-Jean. "On s'enlise."`, `Petit-Jean s'est endormi au milieu d'une phrase. Godefroy marche plus doucement. Il attend de savoir la fin.`, `"Il vous aime bien", dit Petit-Jean. "Il ne le dira pas. Je vous le dis, moi. Et ne le remerciez pas, il ferait tomber la malle."`],
};

export const GODEFROY_QUESTS = [
  step(1, `Trois lettres pas parties`, {
    offer: [`"Il a répondu", dit Petit-Jean. "À la petite. Il a écrit trois lettres, en onze ans. Il les a mises à la poste." Godefroy regarde ailleurs. "Sans adresse. Exprès. Pour qu'elles se perdent."`, `"Il paraît que rien ne se perd, dans ce pays. Elles sont restées dans les boîtes. Je veux savoir ce qu'il a dit. Moi, il ne me l'a pas montré ! À moi !"`],
    reminder: `Ouvrir trois boîtes aux lettres avec Godefroy : au Pays Cousu, au Delta d'Encre, à la Table des Géants.`,
    needs: [read('route.godefroy.boite-couture', `La lettre du Pays Cousu`), read('route.godefroy.boite-encre', `La lettre du Delta`), read('route.godefroy.boite-table', `La lettre de la Table`)],
    complete: [`Les trois lettres sont sur la malle, l'une à côté de l'autre. Petit-Jean les a lues à voix haute, la première en faisant l'idiot, la deuxième moins, la troisième pas du tout.`, `"Il écrit bien", dit-il après un moment. Il tourne sa tête de bois vers Godefroy. "Pourquoi tu ne m'as pas dit que tu écrivais bien ?"`],
    after: `Godefroy a rangé les trois lettres avec celles d'Émeline. Elles se parlent, là-dedans, dit Petit-Jean.` }),

  step(2, `Répétition générale`, {
    offer: [`"On va la voir", dit Petit-Jean. "C'est décidé. J'ai décidé. Et cette fois, c'est lui qui parle. Une phrase. Une seule. Il faut répéter."`, `"Moi, je fais la petite. Vous, vous soufflez. Lui, il souffre. Tout le monde a un rôle."`],
    reminder: `Faire répéter Godefroy.`, needs: [],
    brew: [
      { prompt: [`Petit-Jean met un mouchoir sur sa tête. "Bonjour, papa", dit-il d'une petite voix. Godefroy ouvre la bouche. Il devient tout rouge. Il vous regarde. On lui souffle quoi, pour commencer ?`], options: [
        { value: 'speech', label: `"Ma chère fille, en ce jour..."`, said: `Godefroy écrit la phrase dans sa main. Elle ne tient pas dans une main.`, wrong: `"Il lui faut trois respirations", dit Petit-Jean. "Il n'en a qu'une. Elle sera repartie avant la virgule. Reprenons."` },
        { value: 'joke', label: `Une blague, pour détendre`, said: `Petit-Jean se redresse, intéressé.`, wrong: `"Non", dit-il aussitôt. Il a l'air le premier surpris. "Pas une blague. J'ai déjà fait celle-là. Reprenons."` },
        { value: 'breath', label: `Rien. Juste respirer.`, said: `Godefroy respire. Il respire encore. Ses épaules descendent d'un étage. "Tiens", dit Petit-Jean. "Je ne l'avais jamais vu aussi grand."` },
      ] },
      { prompt: [`"Bien", dit Petit-Jean. "Il respire. C'est un début, les poissons ont commencé moins bien. Maintenant, où est-ce qu'il me met, moi ? Dans quelle main ?"`], options: [
        { value: 'behind', label: `Derrière son dos`, said: `Godefroy cache Petit-Jean derrière lui. On voit dépasser le chapeau.`, wrong: `"Elle me cherchera", dit une voix étouffée. "Elle m'a toujours cherché. Elle ne regardera pas ta figure, elle regardera ton dos. Reprenons."` },
        { value: 'lap', label: `Sur son genou, comme d'habitude, mais les yeux fermés`, said: `Godefroy assoit Petit-Jean, et lui ferme les paupières avec le pouce. "Je vois quand même", dit Petit-Jean. "Mais je ne dirai rien. Je le jure sur mon grand-père le poirier."` },
        { value: 'box', label: `Dans la malle`, said: `Godefroy ouvre la malle. Il regarde dedans. Il la referme.`, wrong: `Il fait non de la tête. Il tient Petit-Jean très fort. "Il a peur que j'aie peur du noir", dit Petit-Jean. "C'est lui qui a peur du noir. Reprenons."` },
      ] },
      { prompt: [`"La phrase, maintenant", dit Petit-Jean, les yeux fermés. "Godefroy. Dis-la. Celle que tu voulais." Godefroy écrit trois mots sur un papier, et vous les montre. Il y en a trois versions. Laquelle garde-t-on ?`], options: [
        { value: 'sorry', label: `"Pardonne-moi, Émeline."`, said: `Godefroy la lit des lèvres. Il se tasse.`, wrong: `"Elle va devoir lui répondre quelque chose", dit Petit-Jean. "C'est elle qui aura du travail. Reprenons."` },
        { value: 'me', label: `"C'est moi."`, said: `"C'est moi", lit Petit-Jean, sans ouvrir les yeux. Il ne dit rien pendant longtemps. "Oui", dit-il. "C'est cela. C'est même tout ce qu'on lui a caché."` },
        { value: 'love', label: `"Je t'aime beaucoup."`, said: `Godefroy cache le papier contre son gilet.`, wrong: `Il montre le mot "beaucoup", et il le barre. Puis il barre le reste. "Il dit que c'est vrai, mais qu'elle le sait", traduit Petit-Jean. "Il voudrait dire ce qu'elle ne sait pas. Reprenons."` },
      ] },
    ],
    complete: [`Godefroy a plié le papier dans son chapeau. On a répété jusqu'au soir. Il n'est encore rien sorti. Mais il respire, et Petit-Jean se tait. Ce sont deux choses nouvelles.`],
    after: `"Je ne dis rien", dit Petit-Jean. "Je m'entraîne à ne rien dire. Vous avez vu, comme je ne dis rien ?"` }),

  step(3, `Le Trac`, {
    offer: [`Godefroy n'a pas dormi. Petit-Jean non plus. "Il est revenu", dit-il. "Le Trac. Le nôtre. On l'avait semé il y a onze ans, on ne jouait plus assez gros pour lui."`, `"Il vous prend au ventre. Il est grand comme une salle vide. Il est à la Table des Géants, entre deux assiettes, et il attend qu'on passe pour aller voir la petite."`, `"On ne le bat pas", dit Petit-Jean. "Les grands vous le diront tous. On entre en scène avec, et on tient jusqu'au bout."`],
    reminder: `Tenir face au Trac, à la Table des Géants, jusqu'à la fin de la pièce.`, needs: [{ kind: 'defeated', id: 'godefroy.trac', label: `Le Trac a vu la pièce jusqu'au bout` }],
    complete: [`Godefroy tremble encore. Il regarde sa main. Elle tremble, et elle tient quand même Petit-Jean bien droit.`, `"Il est assis au premier rang", dit Petit-Jean. "Le Trac. Il a pris une place pour toute la saison. Il paraît que c'est bon signe."`],
    after: `"Il nous suit", dit Petit-Jean à voix basse. "Le Trac. À vingt pas. Il porte la malle, des fois."` }),

  step(4, `C'est moi`, {
    offer: [`Godefroy a mis une cravate. Petit-Jean aussi, la même, en plus petit. Le papier est dans le chapeau. Le chapeau est sur la tête. La tête est très pâle.`, `"Elle est à Presque", dit Petit-Jean. "Dans les À-Peu-Près. Elle apprend à parler aux gens de là-bas. Elle fait cela très bien, ils disent bonjour, maintenant." Il se tait. Il ferme les yeux tout seul, sans qu'on les lui ferme.`],
    reminder: `Accompagner Godefroy jusqu'à Émeline, à Presque. Puis revenir vers lui.`,
    hears: { 'route.emeline': [`Une jeune femme fait répéter un "bonjour" à trois presque-enfants. Elle voit le chapeau. Elle voit le gilet rouge. "Petit-Jean !" crie-t-elle.`, `Petit-Jean ne répond pas. Il a les yeux fermés. Il tient parole. C'est la chose la plus difficile qu'il ait jamais faite, on le voit à ses mains.`, `Il y a un silence. Il est grand comme une salle vide. Godefroy respire. Son chapeau tombe, avec le papier, et il ne le ramasse pas.`, `"C'est..." dit une voix. Personne ne la connaît. Elle est basse, un peu rouillée, et très douce. "C'est moi."`, `Émeline met les deux mains sur sa bouche.`] },
    needs: [heard('godefroy.tale4', 'route.emeline', `Deux mots`)],
    prompt: [`Ils se sont assis sur la malle. Elle pose des questions. Il répond un mot sur trois, et c'est beaucoup. Petit-Jean est entre eux, les yeux fermés, tout droit. Godefroy vous fait signe d'approcher. Il montre Petit-Jean. Il cherche ses mots, et il les trouve, un par un. "Et... lui ?" demande-t-il.`],
    options: [
      { value: 'duo', label: `"Il a encore beaucoup à dire."`, line: [`Godefroy ouvre les paupières de Petit-Jean, avec le pouce. "Ah !" crie Petit-Jean. "Enfin ! J'ai retenu quarante et une répliques ! Je les ai comptées !" Émeline rit si fort que les presque-enfants rient aussi, à peu près.`, `"Un duo", dit Petit-Jean. "Lui le grave, moi le reste." "D'accord", dit Godefroy. Petit-Jean le regarde, la mâchoire ouverte. "Il m'a coupé la parole", dit-il, bouleversé.`], reward: { gold: 700, xp: 20, item: 'elixir', count: 2 }, after: `"On a un nouveau numéro", dit Petit-Jean. "Je dis une bêtise, et il dit : non." "Non", dit Godefroy. "Voilà", dit Petit-Jean. "C'est très fort."` },
      { value: 'gift', label: `"Il voudrait peut-être rester un peu avec elle."`, line: [`Godefroy pose Petit-Jean sur les genoux d'Émeline. Elle glisse la main dans le gilet rouge. Elle s'arrête. "C'est chaud", dit-elle.`, `"Bonne nuit, ma puce", dit Petit-Jean. Ce n'est plus tout à fait la même voix. C'est la sienne à elle, et celle de son père dessous. "On vous le prête", dit Godefroy. "Les... dimanches." Il a dit quatre mots. Il est obligé de s'asseoir.`], reward: { gold: 700, xp: 20, item: 'elixir', count: 2 }, after: `Petit-Jean revient de chez Émeline avec un nouveau gilet. "Elle m'a appris des choses", dit-il. "Je sais dire bonjour, maintenant. Avant, je disais seulement : me voilà."` },
      { value: 'listen', label: `"Il est fatigué. Il aimerait vous écouter."`, line: [`Godefroy regarde Petit-Jean longtemps. Puis il l'installe contre lui, la tête sur le gilet, là où cela bat. Il se racle la gorge.`, `"Il était une fois", dit-il à Émeline. Il raconte. C'est l'histoire du soir, celle d'autrefois. Il se trompe deux fois. À la fin, il y a une petite voix, tout endormie, qui dit : "Pas mal." On regarde la bouche de Godefroy. Elle était fermée.`], reward: { gold: 700, xp: 20, item: 'elixir', count: 2 }, after: `Le soir, maintenant, c'est Godefroy qui raconte. Petit-Jean écoute. Il interrompt, bien sûr. Mais il lève la main avant.` },
    ],
    complete: [], after: `"Bonjour", dit Godefroy. Il a répété toute la matinée.` }),
];

export const GODEFROY_PLACES = [
  thing('godefroy', 'malle', 'quilt.town', 45, 20, `Une malle de spectacle`, 'malle', [`"GODEFROY ET PETIT-JEAN." Le mot "Godefroy" a été ajouté après, au crayon, par quelqu'un qui avait une écriture de bois.`]),
  sight('godefroy', 'boite-couture', 'quilt.wild', 69, 97, `Une boîte aux lettres cousue`, 'boite', [`La boîte est cousue. On découd trois points. Dedans, une enveloppe : "Pour Émeline." Petit-Jean lit, en faisant l'important : "Chère Émeline. Il fait beau. Petit-Jean va bien."`, `"C'est tout ?" dit-il. Il retourne la feuille. Derrière, il y a, très petit : "Moi aussi, je crois."`], during('godefroy.tale1')),
  sight('godefroy', 'boite-encre', 'ink.wild', 110, 82, `Une boîte aux lettres dans la marge`, 'boite', [`L'encre a un peu coulé. Petit-Jean lit : "Chère Émeline. J'ai retrouvé ton gant dans la malle. J'ai essayé de te dire quelque chose, le jour du départ. J'avais trois phrases. Petit-Jean a été plus rapide. Il est toujours plus rapide."`, `Petit-Jean s'arrête de lire. "Il aurait pu me pousser", dit-il.`], during('godefroy.tale1')),
  sight('godefroy', 'boite-table', 'feast.wild', 179, 76, `Une boîte aux lettres, entre deux miettes`, 'boite', [`Celle-ci est toute neuve. Petit-Jean lit : "Chère Émeline. Quand tu étais petite, je me disais : elle aime tellement sa voix. Si elle savait que c'est la mienne, elle serait déçue. Alors j'ai laissé."`, `Il y a encore une ligne. Petit-Jean ne la lit pas à voix haute. Il lève la tête vers Godefroy, et, pour une fois, il ne trouve rien à dire.`], during('godefroy.tale1')),
  foe('godefroy.trac', 'feast.wild', 94, 65, `Le Trac`, 'godefroy.tale3', {
    wait: [`Une rampe s'allume, dans le vide. Le Trac aura vu la pièce jusqu'au bout`, `Le Trac aura vu la pièce jusqu'au bout`, `C'est le dernier acte. On entend quelqu'un avancer sur son siège.`],
    says: [`"Vous avez oublié votre texte", souffle Le Trac. Vous n'aviez pas de texte. Vous le cherchez quand même.`, `"Ils sont tous là", dit-il. "Ils vous regardent. Vous avez quelque chose sur le devant."`, `"Vous serez moins bien que la dernière fois", dit-il à Petit-Jean. "Il a raison", dit Petit-Jean. "Je commence."`, `Godefroy a fait un pas en avant. Il tremble de partout. Il ne recule pas. Le Trac a l'air embêté.`, `"Personne ne vous oblige", dit Le Trac, plus bas. "Vous pourriez rentrer. Je rentrerais avec vous. On est bien, tous les deux, à ne rien faire."`, `"Chut", dit Petit-Jean au Trac. "Assieds-toi. Tu gênes ceux de derrière." Il n'y a personne derrière. Le Trac s'assoit.`],
    dawn: `La lumière baisse. On salue. Il y a un silence, et c'est le moment qu'il préfère, celui où il est le plus grand. Et puis, dans le noir, un tout petit bruit : deux mains, immenses et molles, qui se rencontrent. Le Trac applaudit. Il n'avait jamais vu la fin. D'habitude, on s'enfuit avant.` }),
  person('emeline', 'mimic.town', 15, 21, `Émeline, qui apprend à dire bonjour`, [`Une jeune femme fait la classe dehors, à des gens presque attentifs. Elle a une très belle voix, et l'habitude de regarder derrière celui qui parle.`], { after: { asked: 'godefroy.tale4' }, recall: [{ when: { chose: { 'godefroy.tale4': ['duo'] } }, text: [`"Il m'écrit", dit-elle. "Petit-Jean dicte, papa corrige. Il y a plus de corrections que de lettre."`] }, { when: { chose: { 'godefroy.tale4': ['gift'] } }, text: [`"Dimanche, c'est mon tour", dit-elle. Elle fait bouger ses doigts, sans y penser, comme quelqu'un qui s'échauffe.`] }, { when: { chose: { 'godefroy.tale4': ['listen'] } }, text: [`"Il se trompe toujours au même endroit de l'histoire", dit-elle. "Je ne lui dis pas. J'attends l'endroit."`] }] }),
];
export const GODEFROY_BEASTS = {
  foes: { 'godefroy.trac': { from: 'feast.foe0', name: `Le Trac`, pattern: ['attack', 'gather', 'crush', 'bind', 'attack'], element: 'air' } },
  pages: [{ id: 'godefroy.trac', name: `Le Trac`, region: `La Table`, kind: 'Creature', text: `Il vient dès qu'il y a quelque chose d'important à dire. Il est grand comme une salle vide. Les meilleurs entrent en scène avec lui.`, tactic: `Il est toujours à votre mesure. Tenez jusqu'à la fin de la pièce, au bout de sept tours. Gardez quand il prend son élan.`, weak: 'Feu' }],
};
