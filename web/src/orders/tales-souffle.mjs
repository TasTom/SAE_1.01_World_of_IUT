// "La lampe de la fenêtre": the long quest of the Souffleurs. See tales-rendre.mjs for the format.
import { read, heard, event, stepOf } from './tale-kit.mjs';

const step = stepOf('souffle', `La lampe de la fenêtre`, 'ordre.souffleurs', 'violaine', `Chez Violaine, derrière les volets de l'Auberge des Quatre.`);

export const SOUFFLE_QUESTS = [
  step(1, `Trois mots, pas un de plus`, {
    offer: [`Il fait presque noir. "Laissez à vos yeux le temps", dit Violaine. "Ici, on ne se presse pas de voir."`,
      `"Les gens gardent une bougie allumée pour tout. Pour une boutique fermée, pour un chien, pour une brouille. Au bout d'un moment, ils n'osent plus dormir, à cause du feu. Alors on vient, et on souffle avec eux."`,
      `"Il y a pire que d'oublier. Il y a quelqu'un, en bas, qui n'y arrive pas. Il a tout, il ne pose rien, et il a froid. Je ne veux pas qu'on finisse comme lui. Commencez par Balthus : il a une bougie à vous confier."`],
    reminder: `Aider Balthus à éteindre sa bougie, dans la maison aux volets. En parler à Violaine.`, needs: [],
    prompt: [`Balthus tient une bougie presque finie, à deux mains. "C'est pour ma barque", dit-il. "Elle a coulé il y a six ans. Elle coulait déjà avant. On dit trois mots, et on souffle. Je n'ai jamais trouvé les trois."`],
    options: [
      { value: 'sorry', label: `"Pardon, je suis désolé, vraiment, si j'avais su"`, wrong: `"Cela fait beaucoup", dit Violaine. "Et puis cela rallume. Vous avez vu la flamme ? Elle s'est redressée. Trois mots."` },
      { value: 'thanks', label: `"Merci, bonne nuit"`, reward: { gold: 60, xp: 20, item: 'tonic', count: 2 },
        line: [`Balthus le dit. Il le redit, pour l'entendre. Il souffle. La fumée monte toute droite, comme quelqu'un qui se lève de table.`, `"Elle flottait bien, au début", dit-il dans le noir. On l'entend sourire. Violaine laisse passer un moment, puis ouvre un volet, d'un doigt.`],
        after: `"Merci, bonne nuit", répète Balthus. "Je l'ai dit à ma pipe, hier. J'ai très bien dormi."` },
      { value: 'float', label: `"Tu flottais bien"`, reward: { gold: 60, xp: 20, item: 'fen.material', count: 2 },
        line: [`Balthus ouvre la bouche, et il rit. "C'est faux !" dit-il. "Elle prenait l'eau par le milieu." Il rit tellement qu'il souffle la bougie sans le faire exprès.`, `"C'est la première fois que cela arrive", dit Violaine. Elle a l'air de chercher une règle, et de ne pas la trouver.`],
        after: `Balthus raconte sa barque à tout le monde. Elle coule plus vite à chaque fois. Il est ravi.` },
    ] }),

  step(2, `Éteindre la cour`, {
    offer: [`"Il y a quatre lanternes dans la cour", dit Violaine. "On les allume pour celui qui rentre tard. Personne ne rentre tard. Tout le monde les regarde, et personne ne dort."`,
      `"Il faut les éteindre d'un même souffle, l'une après l'autre. Si on traîne, la première se rallume. Elles s'appellent entre elles, comme les chiens."`],
    reminder: `Éteindre les quatre lanternes de la cour, l'une après l'autre, sans traîner. Trop tard ? On repart de la dernière.`,
    race: { steps: 30, label: `Prendre l'éteignoir, et sortir`, text: [`L'éteignoir est un petit chapeau de cuivre au bout d'une canne. "La première est près de nos volets", dit Violaine. "Ne soufflez pas avec la bouche, vous auriez l'air pressé."`],
      stops: ['ordre.cour.lanterne-1', 'ordre.cour.lanterne-2', 'ordre.cour.lanterne-3', 'ordre.cour.lanterne-4'],
      idle: `Une lanterne sur son poteau. Elle éclaire un rond de pavés, et personne dedans.`,
      again: `Elle s'était rallumée. Vous la recoiffez, doucement. Elle fait un petit bruit de bouche.`,
      late: `Derrière vous, une lanterne se rallume. Puis elle appelle les autres. Il faut reprendre à la dernière, ou chez Violaine si c'était la première.` },
    needs: [event('race:souffle.tale2', `Quatre lanternes éteintes d'un même souffle`)],
    complete: [`De la fenêtre, on voit la cour toute bleue. Une étoile, puis onze, puis trop. "Elles étaient là", dit Violaine. "On ne les voyait pas, à cause de nos lampes."`, `Au bout d'un moment, quelqu'un traverse la cour dans le noir, sans se cogner. Il a un tablier. Il a l'air de connaître les pavés.`],
    after: `La cour s'endort à dix heures, maintenant. Philibert l'a noté. Jacquemine s'est cognée.` }),

  step(3, `Ceux qui ne dorment pas`, {
    offer: [`"Vous dormez bien, vous ?" demande Violaine. "Dans cette maison, il y a encore trois lumières, la nuit. Une chez Jacquemine. Une chez Philibert. Et une dehors, devant l'étal de sel."`,
      `"On n'éteint pas chez les gens. Jamais. On leur demande pour qui c'est. Des fois, à force de le dire, ils soufflent eux-mêmes."`],
    reminder: `Demander à Romuald, à Irénée et au marchand de sel pour qui ils gardent une lumière.`,
    hears: {
      'ordre.rendeurs.romuald': [`"C'est pour elle", dit Romuald, en montrant les bottes de Jacquemine. "Quand elle rentre, il fait nuit, et elle fait semblant de ne pas être fatiguée. Alors j'allume, et je fais semblant de dormir."`],
      'ordre.gardeurs.irenee': [`"C'est pour lire les étiquettes", dit Irénée. Elle rougit. "Bon. C'est pour qu'il croie que quelqu'un veille aussi. Il compte mieux, quand il n'est pas seul à compter."`],
      'ordre.cour.sel': [`Le marchand de sel regarde sa lampe comme si on venait de la poser là. "Une habitude", dit-il tout bas. Il parle toujours tout bas. "Quand on a vu une fenêtre noire, une fois, on aime bien en faire une petite."`],
    },
    needs: [heard('souffle.tale3', 'ordre.rendeurs.romuald', `La lumière de Romuald`), heard('souffle.tale3', 'ordre.gardeurs.irenee', `La lumière d'Irénée`), heard('souffle.tale3', 'ordre.cour.sel', `La lumière du marchand`)],
    prompt: [`Violaine écoute les trois réponses. Elle tient l'éteignoir sur ses genoux. "Laquelle est-ce qu'on souffle ?" demande-t-elle.`],
    options: [
      { value: 'none', label: `Aucune des trois`, reward: { gold: 70, xp: 20, item: 'elixir', count: 1 },
        line: [`"Aucune", dit Violaine. Elle pose l'éteignoir. "Elles ne sont pas pour des absents. Elles sont pour quelqu'un qui est là, à côté, et à qui on n'ose pas le dire." Elle a l'air de recopier quelque chose dans sa tête.`],
        after: `"Trois lumières, cette nuit", dit Violaine. "Je les ai comptées avant de dormir. Cela marche très bien, finalement. Mieux que les moutons."` },
      { value: 'own', label: `La vôtre, d'abord`, reward: { gold: 70, xp: 20, item: 'elixir', count: 1 },
        line: [`"La mienne ? Je n'en ai pas", dit Violaine. Balthus regarde le plafond. Sous le lit, il y a une lampe, bien enveloppée, avec sa mèche coupée net.`, `"Celle-là ne brûle pas", dit-elle au bout d'un moment. "C'est bien ce que je lui reproche."`],
        after: `La lampe n'est plus sous le lit. Elle est sur la table. Violaine tourne autour, comme on tourne autour d'une phrase.` },
    ] }),

  step(4, `La Veilleuse`, {
    offer: [`Balthus a des yeux de hibou. "Elle est à Port-Lanterne", dit-il. "Sur les Grèves. Elle ne s'éteint pas. J'ai soufflé deux heures. Elle m'a demandé si j'avais froid."`,
      `"La Veilleuse", dit Violaine. "Toutes les lampes qu'on a laissées pour quelqu'un, et que personne n'a eu le cœur d'éteindre. Elles se tiennent chaud. Elles ne savent plus pour qui c'est."`,
      `"On ne souffle pas dessus, c'est trop tard. On reste avec elle jusqu'au jour. Une lampe, quand il fait jour, cela comprend tout seul."`],
    reminder: `Rester avec La Veilleuse jusqu'au jour, sur les Grèves du retour, près de Port-Lanterne.`,
    needs: [{ kind: 'defeated', id: 'souffle.veilleuse', label: `La Veilleuse a vu le jour` }],
    complete: [`"Elle a demandé quoi, à la fin ?" Vous le dites : "Il est rentré ?" Violaine ferme les yeux.`, `"On répond quoi, à cela ?" dit Balthus. "Oui", dit Violaine. "On répond oui. Même si on ne sait pas. Surtout si on ne sait pas."`],
    after: `Les pêcheurs de Port-Lanterne dorment mieux. Ils disent que la nuit a l'air plus grande, et qu'on y rentre plus facilement.` }),

  step(5, `Une fenêtre noire`, {
    offer: [`"Il faut que je vous montre quelque chose", dit Violaine. Elle ne vous le montre pas. Elle regarde ses mains.`,
      `"Le soir où on a crié, il y avait une lampe dans la fenêtre du milieu. Pour lui. On l'avait mise tous les trois. Et puis Jacquemine courait dehors, Philibert comptait les bols, et moi, j'étais là, avec cette lampe."`,
      `"Regardez la fenêtre. Regardez la lampe. Regardez ce qu'a noté Philibert, il note tout. Et dites-le-moi, vous. Moi, je n'ai jamais fini la phrase."`],
    reminder: `Examiner la fenêtre du milieu, dans la cour ; la lampe, chez Violaine ; et le registre de Philibert, à l'étage.`,
    needs: [read('ordre.cour.fenetre', `La fenêtre du milieu`), read('ordre.souffleurs.lampe', `La lampe à la mèche coupée`), read('ordre.gardeurs.registre', `Le registre du quatrième soir`)],
    prompt: [`"Alors ?" demande Violaine. "Il était revenu. Il était sous la fenêtre. Pourquoi est-ce qu'il n'est pas entré ?"`],
    options: [
      { value: 'angry', label: `Parce qu'il était fâché`, wrong: `"Fâché, il entrait en claquant", dit Violaine. "Il claquait très bien. Non. Regardez l'heure. Regardez ce que j'ai fait à cette heure-là."` },
      { value: 'salt', label: `Parce qu'il n'avait pas trouvé de sel`, wrong: `"Il y avait un sac plein sous la fenêtre", dit Violaine. "Il l'avait posé. On pose un sac pour frapper à une porte. Et il n'a pas frappé."` },
      { value: 'dark', label: `Parce que la lampe s'est éteinte`, reward: { gold: 90, xp: 20, item: 'elixir', count: 2 },
        line: [`"Je l'ai soufflée", dit Violaine. "On criait tellement. Je me suis dit : s'il voit la lumière, il va entrer là-dedans. Je voulais qu'il n'entende pas. J'ai soufflé."`, `"Il était dessous. Il nous a entendus nous disputer à cause de lui. Et puis il a vu la lumière partir. Il a dû croire que c'était pour lui dire : pas ce soir."`,
          `Elle rit, sans bruit. "J'ai fondé toute une maison là-dessus, vous savez. Laisser partir. C'était plus facile que : c'est moi."`],
        after: `Violaine a taillé la mèche de la lampe. Elle ne l'allume pas. "J'attends de savoir pour qui", dit-elle.` },
    ] }),

  step(6, `Le nom`, {
    offer: [`Il y a trois lampes sur la table, et Violaine n'en a éteint aucune. "J'ai un aveu qui reste", dit-elle. "Après la fenêtre, je l'appelais. La nuit. Par son nom. À voix haute, comme une idiote, dans la cour."`,
      `"J'ai demandé au monsieur d'en bas de me prendre le nom. Juste le nom. On ne peut pas appeler quelqu'un sans. Il a dit : vous êtes sûre ? Il était très bien élevé. J'ai dit oui."`,
      `"Depuis, je dis : lui. Je voudrais le rendre à la nuit comme il faut, une bonne fois. Mais on ne souffle pas une bougie sans dire le nom. C'est la règle. C'est moi qui l'ai faite. Demandez-le aux autres."`],
    reminder: `Demander à Jacquemine et à Philibert le nom du cuisinier.`,
    hears: {
      'ordre.rendeurs.jacquemine': [`"Sylvestre", dit Jacquemine. "Il y a des forêts dedans. Je l'ai crié trois jours de suite, dans la neige. Il doit en rester un peu dans les congères." Elle fronce les sourcils. "Pourquoi, elle ne l'a plus ?"`],
      'ordre.gardeurs.philibert': [`Philibert vous l'écrit. "Sylvestre. Avec un i grec, il y tenait. Il disait que cette lettre-là, c'était pour les gens qui ont deux chemins." Il plie le papier en quatre. "Dites-lui que c'est un prêt. Dites-lui de ne pas le rendre."`],
    },
    needs: [heard('souffle.tale6', 'ordre.rendeurs.jacquemine', `Le nom, crié par Jacquemine`), heard('souffle.tale6', 'ordre.gardeurs.philibert', `Le nom, écrit par Philibert`)],
    prompt: [`"Sylvestre", dit Violaine. Le mot ne lui rappelle rien. Elle le garde un moment dans la bouche, comme pour le goûter.`,
      `Elle sort un papier de sa manche, scié d'un côté. On lit : "tendez pas pour manger. S." "C'était dans mon bout de table. N'attendez pas. J'ai cru que c'était à moi qu'il parlait. J'ai obéi." Elle approche la bougie. "On fait quoi, de cette lampe ?"`],
    options: [
      { value: 'light', label: `La remettre à la fenêtre, allumée`, reward: { gold: 200, xp: 20, item: 'meche' },
        line: [`Elle l'allume. Elle ouvre les volets, tous. On voit de la poussière, un lit, un petit banc. "C'est moins mystérieux", dit Balthus. "Mais on voit mieux où mettre les pieds."`, `Dans la cour, le marchand de sel a levé la tête. Il est resté debout, sans bouger, jusqu'à ce que le soleil la rende inutile.`,
          `Violaine vous tend une petite clef noire. "Celle du milieu. Je l'avais gardée sur moi. Pour quelqu'un qui laisse partir, avouez."`],
        after: `"Elle a brûlé toute la nuit", dit Violaine. "Je me suis levée quatre fois pour remettre de l'huile. Je n'ai jamais si peu dormi. C'est très agréable."` },
      { value: 'blow', label: `Dire le nom, et souffler, pour de vrai`, reward: { gold: 200, xp: 20, item: 'meche' },
        line: [`"Sylvestre, merci, bonne nuit", dit Violaine. Elle souffle. La fumée ne monte pas. Elle reste à hauteur de visage, puis elle file vers la cour, par la fente du volet.`, `"Elle se trompe de sens", dit Balthus. "Non", dit Violaine. Elle a ouvert le volet, et elle regarde où elle va.`,
          `Elle vous tend une petite clef noire. "Celle du milieu. On dit bonne nuit aux gens. On ne dit pas qu'on ne les réveillera pas."`],
        after: `"Je l'ai laissé partir", dit Violaine. "Il est allé jusqu'à l'étal de sel. La fumée, je veux dire. Elle y est encore."` },
      { value: 'share', label: `La donner au marchand, qui en a déjà une`, reward: { gold: 200, xp: 20, item: 'meche' },
        line: [`Le marchand de sel l'a prise à deux mains. Il n'a rien dit. Il a regardé la mèche, le verre, la petite ébréchure en bas. Il a passé le pouce dessus, sans la chercher.`, `"C'est deux sous ?" a demandé Violaine, pour dire quelque chose. "C'est offert", a-t-il répondu, si bas qu'elle s'est penchée.`,
          `Elle vous tend une petite clef noire. "Celle du milieu. Prenez-la. J'ai la tête ailleurs. Il a dit cela d'une drôle de façon, non ?"`],
        after: `"Il en a deux, maintenant", dit Violaine. "On dirait des yeux. Je ne me sens plus regardée par le noir."` },
    ],
    echo: {
      'ordre.souffleurs.balthus': {
        light: [`"On a des fenêtres, en fait", dit Balthus. "J'habite ici depuis neuf ans. Il y a une vue."`],
        blow: [`"Elle dit le nom, maintenant", dit Balthus. "En passant le balai. Elle ne sait toujours pas à quoi il ressemble. Elle dit que cela lui va bien."`],
        share: [`"Elle est allée acheter du sel", dit Balthus. "Trois fois, cette semaine. On n'a pas de cuisine."`],
      },
      'ordre.gardeurs.philibert': {
        light: [`"Il y a de la lumière chez Violaine", dit Philibert. "J'ai vérifié deux fois. J'ai noté l'heure. J'ai noté que j'étais content, et j'ai laissé la rature."`],
        blow: [`"J'ai senti une bougie", dit Philibert. "La même odeur que ce soir-là. J'ai mis un bocal à la fenêtre. Puis je l'ai retiré."`],
        share: [`"Elle a donné la lampe ?" dit Philibert. "Au marchand ? Elle ne m'avait jamais dit qu'elle l'avait." Il cherche une étiquette et n'écrit rien dessus.`],
      },
    } }),
];
