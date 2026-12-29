// "Rendu à domicile": the long quest of the Rendeurs. Same format as the great quests (docs/REGION_FORMAT.md),
// with `order`: the house one must belong to, and the rank from which a step is told.
import { read, heard, event, stepOf } from './tale-kit.mjs';

const step = stepOf('rendre', 'Rendu à domicile', 'ordre.rendeurs', 'jacquemine', `Chez Jacquemine, à la porte toujours ouverte de l'Auberge des Quatre.`);

export const RENDRE_QUESTS = [
  step(1, `Un parapluie pour personne`, {
    offer: [`"On commence tous par le parapluie", dit Jacquemine. Elle vous le met dans les mains comme on confie un bébé. "Il était à Pont-Saule, sur une barrière. Il est à quelqu'un. Tout est à quelqu'un."`,
      `"En bas, il y a un monsieur très poli qui garde ce que les gens lâchent. On dit que c'est lui, le problème. Moi, je dis qu'il ne fait que ramasser. Le problème, c'est qu'on ne revient pas chercher."`,
      `"Alors on rend. Porte par porte. On sonne, on dit bonjour, on tend. Vous verrez, c'est le bonjour le plus difficile."`],
    reminder: `Montrer le parapluie à Marin et à Tove, à Pont-Saule.`,
    hears: {
      'fen.town.folk0': [`"À moi ? Non", dit Marin. "Je suis passeur. Je suis mouillé par en dessous." Il retourne le parapluie. "Il y a un T sur le manche. Je dis cela, je n'ai rien dit."`],
      'fen.town.folk1': [`Tove regarde le parapluie et devient très occupée. "Il est à ma sœur. Elle me l'a prêté un jour de pluie. Il y a neuf ans. J'ai attendu qu'il repleuve pour le lui rendre, et puis il a repleu, et puis j'ai eu honte."`],
    },
    needs: [heard('rendre.tale1', 'fen.town.folk0', `Avis de Marin`), heard('rendre.tale1', 'fen.town.folk1', `Avis de Tove`)],
    prompt: [`Jacquemine a déjà enfilé une botte. "Une sœur, c'est la porte à côté ou c'est le bout du monde. Comment on le rend ?"`],
    options: [
      { value: 'quiet', label: `Le poser devant sa porte, sans un mot`, reward: { gold: 60, xp: 20, item: 'tonic', count: 2 },
        line: [`Vous le posez contre la porte, un soir sec. Le lendemain, il est ouvert, à l'envers, dans le jardin. On y a planté des pois.`, `"C'est un reçu", dit Jacquemine. "J'en ai vu de plus secs."`],
        after: `Jacquemine a ajouté une ligne au mur des reçus : "Un parapluie. Payé en petits pois."` },
      { value: 'tove', label: `Demander à Tove de l'apporter elle-même`, reward: { gold: 60, xp: 20, item: 'fen.material', count: 2 },
        line: [`Tove met trois jours à choisir une robe pour rendre un parapluie. Elle sonne. On ouvre. Il se met à pleuvoir, exprès, on dirait.`, `Elles sont restées dessous toutes les deux, devant la porte ouverte. "Elles n'ont pas pensé à rentrer", dit Romuald, qui a tout vu.`],
        after: `Jacquemine a ajouté une ligne au mur des reçus : "Un parapluie. Il en faut un plus grand."` },
    ] }),

  step(2, `De main en main`, {
    offer: [`Jacquemine pose un bouton de corne au creux de votre paume. "Celui-là, je sais à qui il est. C'est à Doran, le sonneur de Forgehaute. Seulement Doran a déjà recousu sa veste avec autre chose."`,
      `"Donc c'est autre chose qu'il faut rendre. Et cet autre chose, quelqu'un l'attend. Et ainsi de suite. C'est ce qu'on appelle une grande tournée."`,
      `"À la fin, il doit rester une clochette. Elle est à nous. On l'a prêtée en premier, et on ne sait plus à qui."`],
    reminder: `Partir avec le bouton et revenir avec la clochette. Runa, à Forgehaute, Sila et Jor, à Port-Lanterne, attendent chacun quelque chose.`,
    swap: { start: 'bouton', end: 'clochette', things: { bouton: `un bouton de corne`, ruban: `un ruban de cuivre`, plombs: `des plombs de filet`, clochette: `la clochette de la porte` },
      no: `On regarde ce que vous tendez, très poliment. "Ce n'est pas à moi", dit-on. "J'en serais malade."`,
      deals: {
        'peaks.town.folk0': { wants: 'bouton', gives: 'ruban', ask: `"Il me manque un bouton", dit Runa. "Celui de Doran. Je lui ai donné le mien pour la cérémonie. Depuis, je ferme ma veste avec un ruban qui n'est pas à moi."`,
          line: `Runa recoud le bouton sur place, en marchant. Elle vous rend le ruban, bien roulé. "Il est à Sila. Elle ficelle ses filets avec. Dites-lui que j'ai eu chaud."` },
        'coast.town.folk0': { wants: 'ruban', gives: 'plombs', ask: `"Mes filets remontent", dit Sila. "Ils flottent. Il me manque de quoi les fermer en bas. J'avais un ruban de cuivre, dans le temps."`,
          line: `Sila passe le ruban dans l'ourlet du filet, qui coule aussitôt, l'air satisfait. "Alors je n'ai plus besoin des plombs de Jor. Ils sont lourds, et ils sont à Jor."` },
        'coast.town.folk1': { wants: 'plombs', gives: 'clochette', ask: `"On m'a emprunté mes plombs", dit Jor. "Du coup, j'ai mis une clochette au bout de ma ligne. Quand cela sonne, il y a un poisson. Il s'enfuit, à cause de la clochette."`,
          line: `Jor pèse les plombs dans sa main et sourit de travers. Il décroche la clochette. "Elle a une jolie voix. On dirait qu'elle appelle quelqu'un pour manger."` },
      } },
    needs: [event('swap:rendre.tale2', `Clochette récupérée auprès de Jor`)],
    complete: [`Jacquemine prend la clochette et ne la fait pas sonner. "C'était à la porte de la cuisine", dit-elle. "Quand c'était prêt, il tirait dessus. Trois coups."`, `"Qui ça ?" demande Romuald. Elle est déjà repartie mettre ses bottes.`],
    after: `La clochette est pendue au-dessus de la porte. Quand le vent passe, Jacquemine lève la tête, et elle compte.` }),

  step(3, `La diligence de midi`, {
    offer: [`"Un chapeau", dit Jacquemine. "Il est à monsieur Médéric. Il l'oublie partout. On le lui a rendu onze fois. C'est notre meilleur client."`,
      `"Aujourd'hui, il part vivre chez sa fille, loin. La diligence s'en va du Carrefour. S'il part tête nue, il ne reviendra pas le chercher, et nous, on aura un chapeau. Je ne veux pas d'un chapeau. Je veux qu'il l'ait."`],
    reminder: `Rapporter le chapeau à monsieur Médéric avant le départ de la diligence, au Carrefour des Veilleurs.`,
    race: { steps: 85, label: `Prendre le chapeau, et courir`, text: [`"Par la cour, puis le Carrefour, tout en bas !" crie Jacquemine. "Ne le mettez pas sur votre tête, il s'habitue !"`] },
    needs: [event('race:rendre.tale3', `Chapeau rendu avant le départ`)],
    complete: [`"Il l'a pris ?" demande Jacquemine. "Et il a dit quoi ?" Vous lui répétez. Elle s'assoit sur la première marche.`,
      `"Douze fois", dit-elle. "Vous savez ce que je crois ? Je crois qu'il l'oubliait pour qu'on passe."`],
    after: `Il est arrivé une carte de monsieur Médéric. Il va bien. Il a oublié ses gants chez le facteur.` }),

  step(4, `Accusé de réception`, {
    offer: [`Romuald entre à reculons. Il n'a plus qu'une manche. "Elle est encore dans la Chaussée des roseaux", dit-il. "Elle a demandé un formulaire."`,
      `"La Réclamation", dit Jacquemine. "Tout ce qu'on nous a réclamé, et qu'on n'a pas su rendre. Une dent. Une jeunesse. Un été entier, par une dame très bien. À force, cela tient debout, et cela crie."`,
      `"On ne la bat pas. Elle a raison. On l'écoute jusqu'au bout, on dit que c'est noté, et on tient."`],
    reminder: `Écouter La Réclamation jusqu'au bout, dans la Chaussée des roseaux, près de Pont-Saule.`,
    needs: [{ kind: 'defeated', id: 'rendre.reclamation', label: `La Réclamation a tout dit` }],
    complete: [`"Elle est partie d'elle-même ?" demande Jacquemine. "Vous avez dit que c'était noté ?" Elle ouvre un cahier neuf. Elle écrit : un été.`,
      `Elle regarde la ligne un moment. "On ne pourra pas", dit-elle. "Mais au moins, c'est écrit que c'était à elle."`],
    after: `Jacquemine garde le cahier des choses qu'on ne peut pas rendre. Elle le relit le dimanche. Elle dit que c'est la moindre des politesses.` }),

  step(5, `Quatre petits tas`, {
    offer: [`"Celle-là, je n'y arrive pas", dit Jacquemine. Elle a l'air vexée. "Tous les matins, il y a du sel sur les rebords de fenêtre. Un petit tas bien propre. Je le ramasse, je fais le tour des voisins : personne n'en a perdu."`,
      `"J'ai rendu ce sel à toute la vallée. On me l'a repris par gentillesse. Cela fait vingt ans que je distribue du sel qui n'est à personne, vous vous rendez compte ?"`,
      `"Philibert le met en bocal. Violaine souffle dessus. Regardez-le, vous. Moi, je l'ai trop vu."`],
    reminder: `Regarder les tas de sel, le matin, sur les quatre rebords de la cour.`,
    needs: [read('ordre.cour.sel-r', `Le tas de la porte ouverte`), read('ordre.cour.sel-g', `Le tas de l'escalier`), read('ordre.cour.sel-s', `Le tas des volets`), read('ordre.cour.sel-m', `Le tas de la porte fermée`)],
    prompt: [`Jacquemine a taillé un crayon. "Alors ? C'est à qui ?"`],
    options: [
      { value: 'lost', label: `À quelqu'un qui perd son sel`, wrong: `"Tous les matins, au même endroit, en petits tas ?" Jacquemine baisse son crayon. "On ne perd pas les choses aussi proprement. Croyez-moi, c'est mon métier."` },
      { value: 'three', label: `À vous trois, un tas par maison`, wrong: `"Trois, d'accord. Et le quatrième ?" Elle recompte sur ses doigts, et elle s'arrête au pouce. "Pourquoi mettre du sel devant une porte où il n'y a plus personne ?"` },
      { value: 'four', label: `À quelqu'un qui compte encore jusqu'à quatre`, reward: { gold: 90, xp: 20, item: 'elixir', count: 2 },
        line: [`Jacquemine ne note rien. "Une part chacun", dit-elle. "C'est lui qui faisait cela. À table. Il mettait un petit tas à côté de chaque bol, pour qu'on ne se dispute pas la salière."`,
          `"Le nôtre est fin, celui de Violaine aussi. Philibert le voulait gros. Personne ne sait cela. Personne d'autre que nous quatre." Elle se tait. On entend Romuald ne pas respirer.`],
        after: `Le matin, maintenant, Jacquemine laisse le sel où il est. Elle dit bonjour en passant, un peu au hasard.` },
    ] }),

  step(6, `Le portrait`, {
    offer: [`Jacquemine a accroché une grande feuille au mur. Dessus, il y a un chapeau, un col, et rien entre les deux.`,
      `"C'est pour l'affiche. Il s'appelle Sylvestre. Il faisait la cuisine. Un soir d'hiver, il est sorti chercher du sel. Je lui ai couru après, trois jours, dans la neige. Je lui cours encore après, si vous voulez tout savoir."`,
      `Elle pose le fusain. "Le premier hiver, je voyais sa tête partout. Je ne dormais plus. J'ai demandé au monsieur d'en bas de me la garder un peu. Juste la tête. Pour mieux chercher." Elle rit, très mal. "Vous voyez l'idée. Demandez aux deux autres. À moi, ils ne le diront pas."`],
    reminder: `Demander à Philibert et à Violaine à quoi ressemblait Sylvestre.`,
    hears: {
      'ordre.gardeurs.philibert': [`"Son visage ?" Philibert ouvre un tiroir, par habitude, et le referme. "Une oreille plus haute que l'autre. Il disait que c'était à force d'écouter la soupe. Dites-lui l'oreille. Ne dites pas que cela vient de moi."`],
      'ordre.souffleurs.violaine': [`"Il souriait d'un côté", dit Violaine. "De l'autre, il goûtait." Elle s'aperçoit que sa main dessine dans l'air. Elle la range. "On était trois à le regarder manger debout. On n'a jamais réussi à le faire asseoir."`],
    },
    needs: [heard('rendre.tale6', 'ordre.gardeurs.philibert', `Ce que Philibert a gardé du visage`), heard('rendre.tale6', 'ordre.souffleurs.violaine', `Ce que Violaine en a laissé partir`)],
    prompt: [`Jacquemine dessine l'oreille. Puis le sourire, d'un seul côté. Elle recule. Elle ne le reconnaît pas. Cela se voit, et elle voit que cela se voit.`,
      `"J'ai rendu onze mille choses", dit-elle. "Et j'ai donné la seule qu'il fallait garder." Elle décroche un petit cadre, derrière la porte. Dedans, un bout de papier, coupé net d'un côté. Deux mots et demi : "Je reviens. Gar". "C'était pris dans mon morceau de table. C'est pour cela que je cherche. Il l'a écrit. Qu'est-ce que je fais, maintenant ?"`],
    options: [
      { value: 'poster', label: `Afficher le portrait, même s'il est faux`, reward: { gold: 200, xp: 20, item: 'semelle' },
        line: [`On colle l'affiche partout, jusqu'aux Confins. En dessous, elle a écrit : "Si c'est vous, la porte est ouverte. Si ce n'est pas vous, aussi."`, `Il vient du monde. Des gens à une oreille trop haute, des gens qui n'ont pas d'oreille. Elle leur donne à tous un bol de soupe. Aucun n'est lui. Elle n'en renvoie aucun.`,
          `Elle vous tend une clef usée. "Celle du milieu. Il en faut trois. Gardez-la, vous. Moi, je l'aurais déjà rendue."`],
        after: `"Il en est venu neuf cette semaine", dit Jacquemine. "Il y en a un qui ne savait même pas qu'il était perdu."` },
      { value: 'door', label: `Arrêter de courir, et tenir la porte`, reward: { gold: 200, xp: 20, item: 'semelle' },
        line: [`Elle défait ses lacets. Cela prend du temps, les nœuds ont vingt ans. Elle met les bottes devant la porte, pointes vers l'intérieur. "Pour montrer le sens", dit-elle.`, `Le soir, elle est restée assise. Romuald est passé trois fois voir si elle n'était pas malade.`,
          `Elle vous tend une clef usée. "Celle du milieu. Il en faut trois. Si je ne sors plus, elle vous servira mieux qu'à moi."`],
        after: `Jacquemine a une chaise, maintenant. "C'est bien, les chaises", dit-elle. "On voit arriver les gens."` },
      { value: 'faces', label: `Aller réclamer le visage, en bas`, reward: { gold: 200, xp: 20, item: 'semelle' },
        line: [`Elle est allée jusqu'à la première flaque, et elle a demandé, très poliment. La flaque a réfléchi. "Je le garde bien", a dit une voix. "Il sourit d'un côté. Vous êtes sûre ? Vous aviez dit : jusqu'à ce que je le trouve."`, `Jacquemine a regardé l'eau longtemps. Elle est rentrée sans rien, et sans courir. "Il a raison", dit-elle. "C'est le marché. Je le trouve d'abord."`,
          `Elle vous tend une clef usée. "Celle du milieu. Il en faut trois. Moi, j'ai deux mots à dire à des flaques."`],
        after: `Jacquemine s'arrête devant chaque flaque. Elle dit : "Toujours pas. Et vous, ça va ?" On lui répond, à présent.` },
    ],
    then: [{ when: { finished: ['garder.tale6'] }, text: `La clef tinte contre celle de Philibert, dans votre poche. On dirait qu'elles se connaissent.` }],
    echo: {
      'ordre.rendeurs.romuald': {
        poster: [`"C'est moi qui colle les affiches", dit Romuald. "On m'a reconnu dessus. Deux fois."`],
        door: [`"Elle s'est assise", dit Romuald, tout bas. "Je fais la tournée. Je cours à sa place. C'est loin, quand c'est loin."`],
        faces: [`"Elle parle aux flaques", dit Romuald. "Je fais le guet. Je leur rends les cailloux qu'on y a jetés. C'est une idée à moi."`],
      },
      'ordre.gardeurs.philibert': {
        poster: [`"J'ai une de ses affiches", dit Philibert. "Je l'ai rangée. À plat. L'oreille est trop basse."`],
        door: [`"On ne l'entend plus courir au-dessous", dit Philibert. "J'ai noté le premier soir. Il y avait tellement de silence que j'ai failli descendre."`],
        faces: [`"Elle est allée réclamer ?" dit Philibert. "Avec le reçu ?" Il est à la fois scandalisé et très admiratif.`],
      },
    } }),
];
