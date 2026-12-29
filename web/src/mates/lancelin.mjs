// Lancelin is a thief. He only ever takes one of a pair.
import { stepOf, sight, thing, person, during, foe, read, heard } from './kit.mjs';

const step = stepOf('lancelin', 'gold.town', `Auprès de Lancelin, sur la route ou à Grangeclaire.`);

export const LANCELIN = {
  id: 'lancelin', name: `Lancelin`, title: `Lancelin, voleur de gants`, trade: `Voleur, mais d'un seul gant à la fois`, tale: `L'autre gant`, area: 'gold.town', at: [36, 13], level: 37, color: '#7a6ac8',
  text: [`Un homme très élégant est appuyé contre un mur. Il a un gant noir, un gant jaune, une botte haute, une botte basse. Il s'incline.`, `"Vous avez perdu un lacet", dit-il. Vous regardez. C'est vrai. Il le tient entre deux doigts. "Un seul", précise-t-il. "Je ne suis pas un sauvage."`],
  ask: `"Rendez-moi mon lacet, et venez."`,
  joined: [`Lancelin vous rend le lacet, avec une révérence. "On m'a souvent dit : rendez-moi. On m'a souvent dit : venez, avec des menottes. Jamais les deux dans la même phrase."`, `Il prend son baluchon. Cela tinte, à l'intérieur. "Des boucles d'oreilles", dit-il. "Seules, naturellement."`],
  back: [`"Vous avez vérifié vos poches ?" demande Lancelin, ravi de vous revoir. "Bien. Recommencez, je viens de vous serrer la main."`], leave: [`"Je vous laisse", dit Lancelin. "Votre bouton de manche aussi." Il le pose dans votre main.`],
  home: [`Lancelin trie des chaussettes sur un muret. Aucune ne va avec aucune. Il a l'air de le savoir, et de recommencer quand même.`, `"On m'a arrêté ce matin", dit-il. "Très gentiment. On m'a relâché, il manquait un des deux témoins."`],
  road: [`"J'ai rendu une bague, tout à l'heure", dit Lancelin. "Personne n'a rien vu. C'est aussi difficile que de la prendre. Et cela fait beaucoup moins peur après."`, `Lancelin marche sans faire de bruit d'un seul côté. La botte basse est silencieuse. La haute grince.`, `"Vous avez deux yeux de la même couleur", remarque Lancelin. "Certains ont toutes les chances."`],
  trait: { gold: 0.12 }, close: { opener: 0.1 },
  move: { name: `Main dans la poche`, hit: 0.35, weaken: 2, texts: [`Lancelin passe derrière, s'excuse, et revient avec une boucle de ceinture. En face, on tient son pantalon.`, `Lancelin a pris une de leurs griffes. Une seule. Ils cherchent l'autre.`, `"Vous avez une tache, là", dit Lancelin. On baisse la tête. C'est très vieux, et cela marche toujours.`] },
  boss: [`Lancelin glisse quelque chose dans la main du gardien tombé. "Je lui avais pris une dent, au début", dit-il. "Par nervosité."`, `"J'aurais pu lui voler la victoire", dit Lancelin, "mais il n'y en avait qu'une."`, `Lancelin fait l'inventaire de ses poches. Tout y est, plus une clef énorme. "Je ne sais pas quand", dit-il, sincère.`],
  fall: [`"Je vous ai volé à eux", dit Lancelin. "C'était ma plus belle prise. J'ai tout pris, exceptionnellement. Les deux jambes."`, `Lancelin vous a remis vos bottes. Chacune au bon pied. Il a mis longtemps, il n'a pas l'habitude.`],
  guest: { gift: { elixir: 2 }, text: [`Lancelin a dîné avec une cuillère à vous et une cuillère à lui. En partant, il a laissé les deux.`, `"Je manque de pratique", a-t-il dit. "Ne le répétez pas." Sur l'étagère, tous vos objets ont été tournés d'un quart de tour, pour montrer qu'il aurait pu.`], again: [`Après le départ de Lancelin, vous avez tout compté. Il y a une chaussette de trop.`] },

  talks: [
    { title: `Un seul`, text: [`"On me demande pourquoi un seul", dit Lancelin. Il fait tourner un gant au bout de son doigt. "Volez une paire de gants à quelqu'un. Il dit zut, il en rachète. Le lendemain, il n'y pense plus."`, `"Volez-lui le gauche. Il garde le droit. Il le garde des années. Il ouvre le tiroir, il le voit, et il pense à l'autre." Il range le gant. "C'est fou, ce qu'on pense à l'autre."`],
      ask: [{ label: `"C'est cruel."`, said: `"Oui", dit Lancelin. Il a cessé de sourire. "C'est cela que je voulais qu'ils sachent, je crois. Je n'avais pas trouvé de façon polie."`, warm: 3 }, { label: `"À qui pensez-vous, vous ?"`, said: `Le gant s'arrête de tourner. "Tiens", dit-il. "On ne m'avait jamais fait les poches à moi."`, warm: 4 }] },
    { title: `Martial`, text: [`"J'avais un frère", dit Lancelin. "Jumeau. Martial. On n'avait qu'un lit, qu'une assiette, et qu'une paire de gants. Un chacun. On se tenait par la main nue."`, `"À quinze ans, il est parti par la route de gauche, et moi par celle de droite. On s'était dit : le premier qui fait fortune revient chercher l'autre." Il hausse une épaule. "Au village, ils ont fini par dire : le fils. Au singulier. Je vous assure. Ils ne se rappelaient plus qu'il y en avait eu deux."`],
      ask: [{ label: `"Vous avez encore votre gant ?"`, said: `Il lève la main gauche. Le gant noir est si usé qu'on voit la peau. "Il ne se vole pas", dit-il. "J'ai essayé. Je me réveille."`, warm: 4 }, { label: `"Il est peut-être revenu vous chercher."`, said: `Lancelin ouvre la bouche, et rien n'en sort. "J'ai déménagé", dit-il enfin. "Tous les mois. À cause du métier." Il regarde le feu très longtemps.`, warm: 3 }] },
    { title: `Le plus beau coup`, text: [`"Une nuit", dit Lancelin, "je suis entré chez une comtesse. Trois cents paires de chaussures. J'ai pris trois cents chaussures gauches. Cela m'a pris jusqu'à l'aube, et une brouette."`, `"Le mois d'après, elle a ouvert un bal pour les gens à cloche-pied. Tout le pays y est allé. Il paraît que c'était très réussi. Je n'ai pas osé rapporter les autres."`],
      ask: [{ label: `"Où sont-elles ?"`, said: `"Dans une grange", dit-il. "Bien alignées. J'y passe une fois par an, je les cire." Il a l'air un peu honteux, et très tendre.`, warm: 3 }, { label: `Danser à cloche-pied autour du feu.`, said: `Il vous regarde faire. Il se lève, il plie une jambe, il s'incline. Cela dure jusqu'à ce que quelqu'un tombe. C'est lui. Il rit, par terre, comme un garçon de quinze ans.`, warm: 5 }] },
    { title: `La poche du fond`, text: [`Lancelin a vidé son baluchon sur la couverture. Il y a des choses que l'on ne voit jamais seules : une moitié de ciseaux, une boucle, une pantoufle d'enfant.`, `"Celle-là, je ne sais plus à qui je l'ai prise", dit-il en montrant la pantoufle. "Il y a un petit, quelque part, qui a eu froid à un pied. Je n'y avais jamais pensé dans ce sens-là. C'est depuis que je marche avec vous. C'est très désagréable."`],
      ask: [{ label: `"On le cherchera."`, said: `"Il a bien vingt ans, aujourd'hui", dit Lancelin. Il range la pantoufle dans la poche de poitrine, là où les gens honnêtes mettent leur mouchoir. "Mais oui", dit-il. "On le cherchera."`, warm: 5 }, { label: `"C'est bon signe."`, said: `"Vous trouvez ?" Il se tâte la poitrine, comme un homme qui cherche son portefeuille. "Cela pince", dit-il. "Du côté gauche, évidemment."`, warm: 4 }] },
    { title: `Les deux mains`, text: [`Il fait froid. Lancelin a retiré ses gants. Tous les deux. Il approche ses mains du feu, l'une à côté de l'autre, et il les regarde comme si on venait de les lui présenter.`, `"Vous savez ce que c'est, voler ?" dit-il. "C'est entrer chez les gens quand ils dorment, parce qu'on n'ose pas frapper quand ils sont réveillés."`],
      ask: [{ label: `"Frappez, la prochaine fois."`, said: `Il réfléchit. Il tend la main vers votre sac, et il toque dessus, deux fois. "Entrez", dites-vous. Il en sort une pomme. Il la coupe en deux, exactement, et il vous donne la moitié.`, warm: 5 }, { label: `Lui serrer les deux mains.`, said: `Il les laisse un moment dans les vôtres. Quand il les retire, vous comptez vos doigts. Il en manque zéro. "J'y ai pensé", avoue-t-il. "Mais non."`, warm: 5 }] },
  ],

  lands: {
    valombre: `"Des volets sans serrures", dit Lancelin, choqué. "Ils me tentent. Non : ils me font confiance. C'est pire."`,
    fen: `"Tout le monde n'a qu'une botte, ici", observe Lancelin. "L'autre est au fond. Quelqu'un travaille mieux que moi."`,
    peaks: `"Une cloche fendue", dit Lancelin. "Voilà quelqu'un qui a pris la moitié d'un son."`,
    coast: `"La mer rend un sabot sur deux", dit Lancelin en regardant la plage. "On devrait s'entendre."`,
    dunes: `"Du sable", dit Lancelin. "La seule chose que je n'aie jamais réussi à faire tenir dans une poche."`,
    frost: `Lancelin a prêté son gant jaune à un bonhomme de neige. L'autre main lui faisait de la peine.`,
    wild: `"Un écureuil m'a volé une noix", dit Lancelin. "Une. Il en avait deux devant lui. J'ai failli l'embrasser."`,
    ash: `"Rien à prendre", dit Lancelin en regardant la cendre. "Même la chaleur, on vous la donne."`,
    veil: `"Ma voix revient toute seule", dit Lancelin à l'écho. Il écoute. "C'est presque la sienne", dit-il ensuite, sans expliquer.`,
    moor: `"Cent quarante moutons par paires", compte Lancelin. "Et un tout seul, derrière. Bonjour, toi."`,
    gold: `"Chez moi", dit Lancelin. "Enfin, là où l'on m'a arrêté le plus poliment."`,
    bone: `"Un fémur", dit Lancelin en levant son chapeau. "L'autre est là-bas, dans la colline. On ne peut pas les déplacer, j'ai demandé."`,
    spore: `"Dans le noir, tout le monde a les mains pareilles", dit Lancelin.`,
    rust: `Lancelin choisit une feuille par terre, puis cherche la même. Il cherche encore quand vous êtes prêts à partir.`,
    reef: `"Un coquillage s'ouvre en deux", dit Lancelin, un genou au sol. "On retrouve toujours une moitié. Jamais l'autre. J'ai demandé aux pêcheurs. Ils ne savent pas non plus."`,
    hour: `Lancelin pourrait tout prendre, dans la Ville arrêtée. Il marche les mains dans le dos. "Ils ne peuvent pas chercher l'autre", dit-il. "Ce ne serait pas du jeu."`,
    quilt: `"Un pays recousu", dit Lancelin. "On voit très bien qu'il manquait des morceaux. Ils ont mis les leurs."`,
    ink: `"Des guillemets", dit Lancelin en regardant par terre. "Ceux-là vont par deux. J'ai refermé celui-ci. Il était ouvert depuis des années."`,
    feast: `"Une fourchette, et pas de couteau", constate Lancelin. "Ce n'est pas moi." Il compte sur ses doigts. "Il aurait fallu une charrette."`,
    mimic: `Lancelin croise un homme qui lui ressemble, à une botte près. Il court. Il revient, tout seul. "C'était une copie", dit-il. "Très bien faite. Il m'a demandé pardon."`,
    lune: `"Il a volé la lune pour quelqu'un", dit Lancelin. "Une seule. Voilà un homme qui savait vivre."`,
    cache: `"On vous cherche, on ne vous trouve pas, et vous êtes content", dit Lancelin. "Au début."`,
    quai: `"Deux rails", murmure Lancelin. "Toujours côte à côte, et ils ne se touchent jamais. Au loin, on croirait que si."`,
    murmure: `"Un pays où l'on marche sur la pointe des pieds", dit Lancelin. "J'aurais pu y faire carrière. Ou y dormir."`,
    rebours: `"Si tout recule", dit Lancelin, "à quel moment est-ce qu'on se retrouve au carrefour, tous les deux ?" Il presse le pas, à l'envers.`,
    housse: `"Des gants neufs, dans leur papier, depuis trente ans", dit Lancelin. "Les deux. Personne n'a jamais mis la main dedans. C'est presque plus triste."`,
    savoir: `"On m'a expliqué pourquoi je volais", dit Lancelin. "Avec un schéma. C'était très clair. Je me suis senti beaucoup plus bête."`,
    bravo: `Lancelin a volé une médaille, pour voir. On l'a félicité. Il l'a reposée, vexé.`,
    accord: `"Je vous ai volé", dit Lancelin à un passant. "Vous avez bien fait", dit le passant. Lancelin lui rend sa montre, et la sienne.`,
    coque: `"Des moufles attachées par une ficelle", dit Lancelin. Il regarde longtemps la ficelle. "On n'avait pas pensé à cela", dit-il.`,
    seuil: `"Pas de serrures, pas de portes, pas de tiroirs", dit Lancelin. "On m'a mis à la retraite."`,
    craie: `Sur un mur, quelqu'un a écrit : "Volé, un gant gauche, hiver." Lancelin sort sa craie. En dessous, il écrit : "Pardon." Cela non plus ne s'effacera pas.`,
    franc: `"Je suis un voleur", dit Lancelin à la première personne qu'il croise. "Et moi, je n'aime pas mon beau-frère", dit la personne. Ils parlent une heure.`,
    appel: `"Au village, ils disaient : le fils", raconte Lancelin. "Ici, ils diraient : l'un des deux. C'est déjà mieux."`,
    isle: `"Une île, c'est un pays qui a perdu l'autre", dit Lancelin.`,
    court: `Lancelin regarde les étagères de la Cour, à perte de vue. "Il a tout pris par paires", dit-il. "Le soir avec le matin. Alors personne ne s'est aperçu de rien."`,
  },
  recalls: [
    { key: 'rendre', when: { house: 'rendre' }, text: `"Vous êtes chez les Rendeurs", dit Lancelin. "Et vous voyagez avec un voleur. On devrait nous peindre ensemble, sur une assiette."` },
    { key: 'garder', when: { house: 'garder' }, text: `"J'ai visité vos Gardeurs", dit Lancelin. "De nuit. Il y avait une étagère : gants seuls. J'ai déposé le reste de ma collection. Ils ont fait une étiquette."` },
    { key: 'souffle', when: { house: 'souffle' }, text: `"Souffler ses regrets", dit Lancelin. "Balthus m'a proposé. J'ai demandé si l'on pouvait n'en souffler qu'un sur deux."` },
    { key: 'bete', when: { beast: true }, text: `"Votre bête m'a volé un gant", dit Lancelin, bouleversé. "Le jaune. Il lui va très bien."` },
    { key: 'maison', when: { home: true }, text: `"Vous ne fermez pas à clef", dit Lancelin à propos de votre maison. "J'ai refermé derrière moi. Il y a des gens peu recommandables. J'en connais un."` },
    { key: 'noce', when: { tale: 'noce' }, text: `"Ils se cherchaient l'un l'autre, et ils marchaient tous les deux", dit Lancelin en repensant aux mariés. "Il aurait fallu qu'il y en ait un qui s'arrête."` },
    { key: 'confins', when: { tale: 'confins' }, text: `"On sifflait le traître tous les soirs", dit Lancelin. "Hilarion. Un homme charmant. On m'a sifflé aussi, dans mon métier, mais pour me prévenir."` },
    { key: 'fin', when: { over: true }, text: `"Il a rendu la nuit", dit Lancelin. "Entière. Avec tout ce qu'il y avait dedans. Je m'y connais : c'est du très grand art."` },
  ],
  idle: [`Lancelin remet quelque chose dans la poche d'un passant. Le passant crie au voleur.`, `"Vos lacets", dit Lancelin. Ils sont faits. Il les a faits.`, `Lancelin jongle avec trois dés. Ils viennent de trois jeux.`, `Une botte grince, l'autre non. On dirait que quelqu'un marche à côté de Lancelin, un peu en retard.`, `"Je n'ai rien pris aujourd'hui", annonce Lancelin. Il attend. "Vous pourriez être plus étonné", dit-il.`, `Lancelin ouvre une serrure rouillée, sur une vieille grille, au bord du chemin. Il regarde derrière. Il la referme. "Pour m'entretenir", dit-il.`, `Lancelin vous rend votre bourse. Vous n'aviez pas remarqué. "Vous étiez distrait", dit-il. "Ce n'était pas du jeu."`, `"Gauche, droite", dit Lancelin en marchant. "Il n'y a que les pieds qui y arrivent."`],
};

export const LANCELIN_QUESTS = [
  step(1, `Rendre la gauche`, {
    offer: [`"Je me suis fait une liste", dit Lancelin. "Trois personnes. Elles habitent sur votre route, et j'ai leurs moitiés dans mon sac. Un sabot, une boucle d'oreille, une aiguille de tricot."`, `"Je n'ose pas y aller. J'entre très bien chez les gens, mais par les toits. Vous voulez bien les rendre pour moi ? Vous direz que vous les avez trouvées. Non. Dites que c'est moi."`],
    reminder: `Rendre les moitiés volées par Lancelin à Basile (Grangeclaire), Mathurin (Blanche-Halte) et Colombe (Lampebasse).`,
    hears: {
      'gold.town.folk0': [`Basile prend le sabot. Il va dans la grange, il revient avec l'autre. "Je l'avais gardé", dit-il. "Neuf ans. Ma femme disait : jette-le. Je disais : on ne sait jamais." Il les met. Il marche jusqu'au mur, il revient. Il marche comme on chante.`],
      'bone.town.folk0': [`"C'était celle de ma sœur", dit Mathurin en levant la boucle d'oreille vers la lampe. "Elle porte l'autre tous les jours. On lui dit : tu en as perdu une. Elle répond : non, j'en ai gardé une." Il cherche déjà son manteau, pour y aller.`],
      'spore.town.folk0': [`Colombe rit en voyant l'aiguille. "J'ai appris à tricoter avec une seule", dit-elle. "J'ai inventé un point. Tout Lampebasse le fait, maintenant. Dites merci à votre voleur. Et dites-lui aussi qu'il m'a gâché un hiver."`],
    },
    needs: [heard('lancelin.tale1', 'gold.town.folk0', `Le sabot de Basile`), heard('lancelin.tale1', 'bone.town.folk0', `La boucle de Mathurin`), heard('lancelin.tale1', 'spore.town.folk0', `L'aiguille de Colombe`)],
    complete: [`Vous racontez. Lancelin vous fait répéter le passage où Basile marche. Puis celui de la boucle d'oreille. "Non, j'en ai gardé une", dit-il à mi-voix.`, `"Ils les avaient tous gardées", dit-il. "Tous. Je croyais que je leur prenais quelque chose. Je leur donnais quelqu'un à attendre." Il remet son gant noir. "C'est peut-être pire."`],
    after: `"Trois de rendues", dit Lancelin. "Il m'en reste deux cent quarante. Et trois cents chaussures."` }),

  step(2, `Le portrait du frère`, {
    offer: [`"Une dame de la Futaie m'a dit : encore vous ?" raconte Lancelin. Il ne tient pas en place. "Je n'y suis jamais allé. Elle m'a dit : vous m'avez acheté un gant, hier. Un seul. Vous me l'avez payé le prix de deux."`, `"Il est vivant. Il est par ici. Il faut un portrait, pour demander aux gens. Je tiens le crayon, mais je ne sais plus à quoi il ressemble. Je sais seulement à quoi je ressemble, moi. Aidez-moi."`],
    reminder: `Aider Lancelin à dessiner le portrait de son frère Martial.`, needs: [],
    brew: [
      { prompt: [`"Les cheveux", dit Lancelin. "Moi, je les ai en arrière, l'épi à droite. Quand on se faisait face, enfant, j'avais l'impression de me regarder dans une glace." Il attend, le crayon en l'air. "Alors, son épi ?"`], options: [
        { value: 'left', label: `Son épi est à gauche`, said: `"À gauche", dit Lancelin. "Comme dans la glace. On se donnait des coups de tête, le matin. Les deux épis se touchaient."` },
        { value: 'right', label: `Son épi est à droite, comme le vôtre`, said: `Lancelin dessine. Il regarde.`, wrong: `"Là, c'est moi", dit-il, déçu. "Dans la glace, tout change de côté. Recommençons."` },
        { value: 'none', label: `Il est peut-être chauve`, said: `Lancelin se touche les cheveux, terrifié.`, wrong: `"S'il l'est, je le suis dans un mois", dit-il. "N'en parlons pas. Recommençons."` },
      ] },
      { prompt: [`"Les mains", dit Lancelin. "On avait une seule paire de gants. J'ai pris le gauche." Il montre le gant noir.`], options: [
        { value: 'bare', label: `Il a les mains nues`, said: `Le crayon hésite.`, wrong: `"Nues ? Martial ?" Lancelin secoue la tête. "Il serait mort de froid plutôt que d'enlever le sien. Je le sais, je suis pareil. Recommençons."` },
        { value: 'rightglove', label: `Il porte le gant droit`, said: `"Le droit", dit Lancelin. Il le dessine, très usé, avec le trou au pouce. Il ne sait pas comment il sait, pour le trou.` },
        { value: 'both', label: `Il porte une belle paire neuve`, said: `Lancelin pose le crayon.`, wrong: `"S'il a fait fortune, il serait revenu me chercher", dit-il. "S'il a une paire neuve, c'est qu'il a oublié. Je ne veux pas dessiner cela. Recommençons."` },
      ] },
      { prompt: [`"Et la bouche", dit Lancelin. "C'est le plus difficile. Moi, je souris tout le temps, c'est pour le métier. Lui ? Quinze ans de route, et il achète des gants tout seuls, le prix de deux. Il fait quelle tête ?"`], options: [
        { value: 'sad', label: `Il est triste`, said: `Il dessine une bouche qui tombe.`, wrong: `"Non", dit-il en la gommant. "Triste, on n'achète pas. On vend. Recommençons."` },
        { value: 'look', label: `Il a la tête de quelqu'un qui cherche`, said: `Lancelin ne dessine pas de bouche. Il dessine les sourcils, levés, et les yeux, un peu à côté, comme quelqu'un qui regarde derrière vous. Puis il pose le crayon.` },
        { value: 'same', label: `Il sourit, comme vous`, said: `Il dessine son propre sourire, sans regarder.`, wrong: `"Il ne s'agit pas de métier, chez lui", dit Lancelin. "Personne ne sourit en achetant une moitié. Recommençons."` },
      ] },
    ],
    complete: [`Le portrait est fini. Lancelin le tient à bout de bras. "C'est moi", dit-il, "si j'avais cherché au lieu de prendre."`, `Il le montre au premier passant. "Ah", dit le passant. "Le monsieur des gants. Il tient une boutique, au Faubourg-Vivant."`],
    after: `Lancelin a plié le portrait dans la poche de la pantoufle. "Ils se tiennent compagnie", dit-il.` }),

  step(3, `Le Dépareillé`, {
    offer: [`"Avant d'y aller, il y a un petit ennui", dit Lancelin. "Ma grange. Trois cents chaussures, deux cent quarante gants. J'y suis passé hier. La porte était ouverte de l'intérieur."`, `"C'est sorti tout seul, en tas, avec des bras. C'est dans la Futaie rousse. Cela marche de travers, il n'y a que des pieds gauches. Cela demande à tout le monde : c'est vous ?"`, `"C'est moi qui l'ai fait", dit-il. "Il a deux cents bonnes raisons de m'en vouloir. Au moins, ce sera la même chose des deux côtés."`],
    reminder: `Tenir face au Dépareillé, dans la Futaie rousse, jusqu'à ce qu'il ait tout demandé.`, needs: [{ kind: 'defeated', id: 'lancelin.depareille', label: `Le Dépareillé a tout demandé` }],
    complete: [`Lancelin a passé la nuit à écrire des étiquettes. "À madame Hortense, son gant." "À la comtesse, trois cents fois pardon." Il a la main toute noire.`, `"Il faudra des années", dit-il. Il a l'air de quelqu'un à qui l'on vient d'annoncer de longues vacances.`],
    after: `"J'ai rendu onze chaussures ce matin", dit Lancelin. "On m'a jeté la douzième à la figure. C'est mérité. Et c'est la bonne pointure."` }),

  step(4, `Au Gant seul`, {
    offer: [`"Faubourg-Vivant", dit Lancelin. "Une boutique. Je suis passé devant trois fois, par le toit. Je n'ai pas regardé dedans."`, `Il a mis ses deux gants, le noir et le jaune, puis il a retiré le jaune. "Je vais frapper", dit-il. "À la porte. Avec la main. Restez à côté de moi, je ne l'ai jamais fait."`],
    reminder: `Accompagner Lancelin au Faubourg-Vivant : regarder la vitrine, parler à Martial. Puis revenir vers Lancelin.`,
    hears: { 'route.martial': [`La clochette sonne. Un homme lève la tête. Il a l'épi à gauche. Il porte un seul gant, à la main droite, avec un trou au pouce.`, `"Je suis désolé", dit-il, sans bien voir, à contre-jour. "Je ne vends que des seuls. Si vous cherchez l'autre, laissez-moi votre nom, je..."`, `Lancelin lève la main gauche. Il n'arrive pas à parler. Il frappe à la porte, deux coups, alors qu'il est déjà dedans.`, `"Je suis revenu te chercher", dit Martial. "Tous les ans. Tu avais déménagé. Alors j'ai pensé : je vais acheter tout ce qui est seul. Un jour, quelqu'un viendra réclamer l'autre."`] },
    needs: [read('route.lancelin.vitrine', `La vitrine du Gant seul`), heard('lancelin.tale4', 'route.martial', `Deux coups à la porte`)],
    prompt: [`Ils sont assis derrière le comptoir, et ils parlent en même temps. Ils disent les mêmes mots, avec quinze ans de décalage. Lancelin vient vous trouver. "Il me demande de rester", dit-il. "Il m'a gardé un crochet, à côté du sien. Et moi, j'ai deux cent vingt-neuf choses à rendre, et je marche avec vous. Je ne sais plus faire un seul choix. J'ai toujours pris la moitié de tout."`],
    options: [
      { value: 'shop', label: `"Rendez, et rapportez-lui les histoires."`, line: [`Martial sort un carnet. À gauche, il écrit : "Rendu à". À droite, il laisse de la place. "Tu m'écriras la colonne de droite", dit-il.`, `Lancelin accroche le gant jaune au crochet, à côté du manteau de son frère. "Pour que tu penses à l'autre", dit-il. Martial lui donne un coup de tête. Les deux épis se touchent.`], reward: { gold: 420, xp: 20, item: 'elixir', count: 2 }, after: `"Il m'a répondu", dit Lancelin en agitant une lettre. "Il a corrigé mes fautes. J'avais oublié à quel point c'est pénible, un frère." Il la relit.` },
      { value: 'swap', label: `"Échangez vos gants."`, line: [`Ils se regardent. Ils retirent leur gant, chacun le sien, avec les dents, exactement du même geste. Lancelin met le droit. Martial met le gauche. Ils sont encore chauds.`, `"Il est trop grand", dit Lancelin. "Menteur", dit Martial. "On a la même main." C'est vrai. Ils les posent l'une contre l'autre pour vérifier. Cela prend un moment.`], reward: { gold: 420, xp: 20, item: 'elixir', count: 2 }, after: `Lancelin a toujours un gant noir. Il est à l'autre main. "Je suis devenu quelqu'un d'autre", dit-il. "Enfin : l'autre."` },
      { value: 'both', label: `"Et si Martial fermait boutique une semaine ?"`, line: [`Martial regarde sa boutique. Il regarde la route. "Je ne suis pas sorti depuis onze ans", dit-il. "J'avais peur qu'il passe pendant que je n'étais pas là." Il s'arrête. "Ah", dit-il. "Mais il est là."`, `Il retourne la pancarte. Au dos, il n'y avait rien. Lancelin écrit : "Fermé. On est deux." Ils partent bras dessus, bras dessous. Ils vont rendre onze gants, et ils reviennent se disputer.`], reward: { gold: 420, xp: 20, item: 'elixir', count: 2 }, after: `"Il ronfle", dit Lancelin, à propos de son frère. "J'avais oublié. J'ai très mal dormi. C'était merveilleux."` },
    ],
    complete: [], after: `Lancelin dit "nous", maintenant. Il se retourne chaque fois, pour vérifier.` }),
];

export const LANCELIN_PLACES = [
  foe('lancelin.depareille', 'rust.wild', 71, 50, `Le Dépareillé`, 'lancelin.tale3', {
    wait: [`Il ouvre une main faite de quarante gants. Le Dépareillé aura tout demandé`, `Le Dépareillé aura tout demandé`, `Il ne lui reste qu'une question. Il cherche ses mots, il n'en a que des moitiés.`],
    says: [`"C'est vous ?" demande une chaussure. Elle vous essaie. Vous n'êtes pas la bonne pointure. Elle est très déçue, et très lourde.`, `"On nous a dit : je reviens", grince une boucle. "On était sur la table de nuit."`, `"On n'a servi qu'une fois", disent les gants, tous ensemble. "À être pris."`, `Lancelin s'est mis devant. "C'est moi", dit-il. "C'est moi qui." Une pantoufle le gifle, sans conviction.`, `"Pourquoi pas l'autre ?" demandent les chaussures. "Pourquoi nous ?" Lancelin répond : "Pour qu'on vous cherche."`, `Il y a un grand silence de cuir. "Et on nous a cherchés ?" demande tout bas une moufle. "Tous", dit Lancelin. "Tout le temps."`],
    dawn: `"Tout le temps", répètent les gants, les bas, les boucles et les chaussures. Le Dépareillé s'assoit. Il se défait, doucement, comme on se déshabille le soir. Il en sort une pile bien rangée, et, au-dessus, une moufle, la paume en l'air. Elle attend qu'on lui donne la main.` }),
  person('martial', 'hour.town', 35, 7, `Martial, au Gant seul`, [`Un homme range des gants, un par un, dans des petits casiers. Il porte un seul gant, à la main droite.`], { after: { asked: 'lancelin.tale4' }, recall: [{ when: { chose: { 'lancelin.tale4': ['shop'] } }, text: [`"La colonne de droite se remplit", dit-il. Il vous montre le carnet. L'écriture de Lancelin penche. La sienne penche dans l'autre sens.`] }, { when: { chose: { 'lancelin.tale4': ['swap'] } }, text: [`Il porte son gant à la main gauche. Il le regarde souvent. "Il l'a raccommodé", dit-il. "Très mal. Je n'y touche pas."`] }, { when: { chose: { 'lancelin.tale4': ['both'] } }, text: [`"Nous partons lundi", dit-il. "Encore. Il y a la comtesse. Elle veut nous faire danser." Il a l'air épouvanté, et rajeuni.`] }] }),
  sight('lancelin', 'vitrine', 'hour.town', 38, 7, `La vitrine du Gant seul`, 'vitrine', [`Une petite vitrine, très propre. "AU GANT SEUL. Achète, garde, et attend. Ne vend qu'à la personne qui a l'autre." Dedans, des gants, des sabots, une demi-paire de ciseaux, chacun sur son coussin.`, `Lancelin a le front contre la vitre. Au milieu, sur le plus beau coussin, il n'y a rien. L'étiquette dit : "Réservé. Main gauche, noir, trou au pouce."`], { after: { asked: 'lancelin.tale4' } }),
  thing('lancelin', 'chaussettes', 'gold.town', 33, 13, `Un muret, et des chaussettes`, 'chaussettes', [`Dix-sept chaussettes sèchent sur le muret. Il n'y en a pas deux pareilles. Un écriteau : "Si vous reconnaissez la vôtre, servez-vous. Excusez-moi. L."`]),
];
export const LANCELIN_BEASTS = {
  foes: { 'lancelin.depareille': { from: 'rust.foe0', name: `Le Dépareillé`, pattern: ['attack', 'bind', 'attack', 'gather', 'crush'], element: 'terre' } },
  pages: [{ id: 'lancelin.depareille', name: `Le Dépareillé`, region: `La Futaie`, kind: 'Creature', text: `Trois cents chaussures gauches et deux cent quarante gants, volés un par un, qui se sont levés pour demander où était l'autre.`, tactic: `Il est toujours à votre mesure. Laissez-le tout demander, sept tours durant : on finira bien par lui répondre. Gardez quand il prend son élan.`, weak: 'Air' }],
};
