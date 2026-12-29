// The great table of the Crossroads. In every hall of the Court somebody came to take
// back a thing, was given a chair, and stayed. Once the case is open, the right words
// make them stand up: they go home by the Crossroads, where a place is laid for each.
// Beside the roads stand the braziers one lights for the regions put right.
import { THIRD_REGIONS, ALL_REGIONS, REGION_BY_ID } from './campaign-content.mjs';
import { HALLS, bandXp, hallId } from './court.mjs';
import { regionBand } from './region-balance.mjs';
import { xpToNext } from './progression.mjs';

export const newTable = () => ({ fires: [], guests: [] });

// --- Who stayed ------------------------------------------------------------------
// One by hall, in their order. `sits`: what is heard while the case is closed. `then`:
// once it is open. `say`: three things to tell them; the one without an answer is right.
const guest = (key, name, art, card, sits, then, say, up, seat) => ({ key, name, art, card, sits, then, say, up, seat });
const LIST = [
  guest('evrard', 'Evrard, soldat', 'orren', 'Evrard',
    ['Un vieux soldat est assis très droit, son casque sur les genoux.', '"Chut. C\'est la garde de mon frère, là, dans la lanterne. J\'attends qu\'il finisse. Il ne m\'a pas vu, je crois."'],
    ['La flamme bouge. Evrard aussi, mais seulement les yeux. "Il fatigue", dit-il. "Je le vois. Mais on ne quitte pas un poste comme ça. Il faut quelqu\'un."'],
    [['"La guerre est finie."', '"Je sais. C\'est la garde qui ne l\'est pas."'], ['"Je prends la suite."'], ['"Vous devriez dormir un peu."', '"Pas avant lui." Il redresse son casque.']],
    ['Il se lève d\'un coup, sans s\'appuyer. "La relève", dit-il. "Il suffisait de le dire."', 'Il salue la flamme. Puis vous. Puis, après réflexion, la chaise.'],
    'Toutes les deux heures, il se lève, fait le tour de la table et se rassoit. On ne lui dit rien. On dort mieux.'),
  guest('berthille', 'Berthille, nourrice', 'mira', 'Berthille',
    ['Une femme chante à voix basse, un pied sur le bord du berceau vide.', '"Pas trop fort", souffle-t-elle. "Elle ne dort pas encore. Il ne faut pas que je m\'arrête."'],
    ['Le berceau s\'est mis à osciller tout seul, comme sur l\'eau. Berthille chante toujours. Elle n\'a presque plus de voix.'],
    [['"Elle a grandi. C\'est elle qui chante, maintenant."'], ['"Le berceau est vide."', '"Bien sûr qu\'il est vide. Je le tiens au chaud."'], ['"Chantez plus fort."', 'Elle essaie. Quelque chose casse, très doucement, au milieu du refrain.']],
    ['Elle s\'arrête. Dans le silence, très loin, quelqu\'un reprend la chanson où elle l\'avait laissée. En se trompant dans les paroles.', '"C\'est bien elle", dit Berthille. "Elle ne les a jamais sues."'],
    'Elle ne chante plus. Elle écoute les autres, et elle bat la mesure avec sa cuillère.'),
  guest('hermance', 'Hermance, veuve de mineur', 'elder', 'Hermance',
    ['Une femme tient une ardoise. Elle remue les lèvres. On n\'entend rien.', 'Elle écrit : "MON MARI EST DANS LA LISTE. JE SUIS VENUE POUR LE NOM. ON N\'ENTEND PAS LES NOMS, ICI."'],
    ['La cloche est levée. Pour la première fois, on entend craquer la chaise. Hermance sursaute, puis regarde son ardoise, puis vous.'],
    [['Lui tendre la craie.', 'Elle écrit le nom, l\'efface, le récrit. Cela ne fait toujours aucun bruit.'], ['Vous taire avec elle.', 'Vous vous taisez ensemble. C\'est gentil. Elle connaît déjà très bien.'], ['"Dites-le. On vous entend, maintenant."']],
    ['Elle ouvre la bouche. "Joseph", dit-elle. Puis, plus fort : "Joseph !" Tout au bout de la galerie, l\'écho répond "présent".', 'Elle pose l\'ardoise sur la chaise. On n\'y a plus touché depuis.'],
    'Chaque soir, elle dit un nom, jamais le même. Il y en avait quarante. La table répond "présent".'),
  guest('yvonig', 'Yvonig, fils du cuisinier de bord', 'orren', 'Yvonig',
    ['Un vieux monsieur en tablier d\'enfant surveille une casserole froide.', '"Ils seront là dans une heure. J\'ai mis l\'eau à chauffer. Papa aime que ce soit prêt."'],
    ['Dans la maquette, les hommes ont fini de se peigner. L\'un après l\'autre, ils descendent. Yvonig ne regarde que sa casserole. "Dans une heure", répète-t-il.'],
    [['"Ils ne viendront plus."', '"Vous dites ça parce que vous n\'avez pas faim."'], ['"Ils sont à quai. La soupe va refroidir."'], ['"Attendons encore une heure."', '"Voilà", dit-il, content. Une heure passe. Il a mis l\'eau à chauffer.']],
    ['"À quai ?" Il ôte le tablier, trop petit depuis soixante ans, et court. Il court très bien.', 'Au bas du quai, quelqu\'un le soulève de terre sans remarquer qu\'il est vieux.'],
    'Il sert la soupe. Il y en a toujours pour deux de plus. Il dit que c\'est la bonne quantité.'),
  guest('zephirine', 'Zéphirine, qui fut très belle', 'healer', 'Zéphirine',
    ['Une dame voilée passe les masques en revue, du bout du doigt.', '"Ils sont tous à moi, me dit-il. Je les ai essayés. Ils serrent."'],
    ['Les masques sont tombés, et ils ont roulé sous les vitrines. Zéphirine garde les mains sur son voile. "Lequel dois-je prendre ? On ne peut pas sortir sans rien."'],
    [['"Prenez le plus beau."', 'Elle le ramasse. Il est magnifique. Il est tout à fait vide.'], ['"Vous n\'avez pas changé."', '"C\'est ce qu\'il dit aussi", répond-elle, et elle se rassoit.'], ['"Le vôtre. Il a des rides, il doit savoir rire."']],
    ['Elle lève le voile. Elle a soixante-dix ans, et un coin de bouche qui s\'amuse depuis au moins cinquante.', '"Il fait frais", dit-elle, surprise. "C\'est l\'air. J\'avais oublié qu\'on le sentait."'],
    'Elle a cousu son voile en nappe pour le bout de la table. On y a déjà renversé du vin. Elle a ri la première.'),
  guest('edelin', 'Edelin, jardinier', 'elder', 'Edelin',
    ['Un jardinier attend, l\'arrosoir plein entre les pieds.', '"On n\'arrose pas les roses avant onze heures, en hiver. Il est huit heures dix." Il soupire. "Il est toujours huit heures dix."'],
    ['La rose a perdu un peu de givre. Une goutte, au bout d\'un pétale, hésite. Edelin serre l\'anse de son arrosoir. "Quelle heure est-il, s\'il vous plaît ?"'],
    [['"Onze heures."'], ['"Huit heures dix."', '"C\'est ce que je me disais", dit-il, poliment, et il se rassoit pour cent ans.'], ['"Trop tard, je le crains."', 'Il pâlit. "Trop tard, ce n\'est pas une heure", dit-il enfin.']],
    ['"Onze heures !" Il arrose. La rose boit, penche, et perd deux pétales d\'un coup.', '"Ah, voilà", dit Edelin, ravi. "Elle est vivante."'],
    'Il a planté des oignons au pied de la table. Il assure que ce sont des tulipes. On verra bien.'),
  guest('jeudi', 'Celui qui cherche son nom', 'hero', '(carton illisible)',
    ['Un homme déplie un papier, le lit, le replie, et passe au suivant.', '"On m\'a dit que mon nom était dans l\'un d\'eux. J\'en suis au deux mille neuf centième. Ce n\'est aucun de ceux-là, mais ils sont très bien."'],
    ['Les papiers se sont envolés, tous, d\'un coup d\'aile. L\'homme a les mains vides. "Je ne l\'avais pas trouvé", dit-il. "Comment vais-je faire, maintenant ?"'],
    [['"Il en reste peut-être un par terre."', 'Vous cherchez à quatre pattes, tous les deux. Il n\'y a que de la poussière, et elle n\'est à personne.'], ['"Prenez-en un neuf."'], ['"Un nom, ce n\'est rien."', '"On voit bien que vous en avez un", dit-il. Vous préférez ne pas répondre.']],
    ['"Un neuf ? On a le droit ?" Il regarde autour de lui. Sur l\'étiquette, il lit : "Je les fais tourner, le jeudi."', '"Jeudi", dit-il. "C\'est bien, Jeudi. Il se passe toujours quelque chose, le jeudi."'],
    'Il a récrit son carton lui-même : "Jeudi". Il le montre à tout le monde. Tout le monde trouve cela très réussi.'),
  guest('odalie', 'Odalie, fille de forgeron', 'smith', 'Odalie',
    ['Une forgeronne aux mains noires regarde une bague minuscule.', '"Il me l\'avait promise pour mes six ans. Il est parti la finir. J\'en ai quarante-huit."'],
    ['La bague est tiède, comme si on venait de la sortir du feu. Odalie l\'essaie. Elle ne passe pas le premier ongle.'],
    [['"On peut l\'agrandir."', '"Je sais faire", dit-elle. "Mais alors ce ne serait plus celle-là."'], ['"Il n\'a pas tenu parole."', '"Il l\'a finie", dit Odalie. "Regardez. Elle est finie."'], ['"Donnez-la à quelqu\'un qui a six ans."']],
    ['Elle réfléchit longtemps, comme on pèse un métal. "Il aurait aimé ça", dit-elle. "Il promettait à tout le monde."', 'Une petite fille de Braisevive porte maintenant une bague trop brillante. Elle ne l\'enlève pas pour dormir.'],
    'Elle a réparé les pieds de la table, puis ceux du banc, puis ceux d\'une chaise qui n\'avait rien.'),
  guest('crispin', 'Crispin, lecteur', 'elder', 'Crispin',
    ['Un homme a le nez collé à la vitrine.', '"C\'est posé à l\'envers. Je lis le dernier mot par transparence depuis douze ans. \'Demain.\' C\'est bien trouvé, comme dernier mot."'],
    ['La page est là, à portée de main. Crispin ne la touche pas. "Et si la suite est moins bien ?"'],
    [['"Tournez la page."'], ['"Relisez le mot encore une fois."', '"Demain", lit-il. "C\'est de mieux en mieux." Il n\'a pas bougé.'], ['"Elle est triste, à ce qu\'on dit."', '"C\'est pour cela que je lis à l\'envers", avoue-t-il.']],
    ['Il la tourne. Il lit. Il pleure un peu, debout, puis il lit la suivante, parce qu\'il y en avait une.', '"Elle meurt", dit-il. "Mais avant, elle est drôle pendant trois cents pages. Personne ne me l\'avait dit !"'],
    'Il lit tout haut pendant le dessert. Il fait les voix. Il est très mauvais, on en redemande.'),
  guest('alienor', 'Aliénor, conteuse du roi', 'mira', 'Aliénor',
    ['Une femme garde la main sur la vitrine de la couronne, comme sur un couvercle.', '"Toutes les histoires du royaume sont là-dedans. Je les connaissais. J\'ai promis de ne pas les abîmer, alors je ne les dis plus."'],
    ['La couronne a roulé sous un meuble, et les histoires sont sorties. On les entend courir. Aliénor serre les lèvres. "Si je les raconte, je vais me tromper."'],
    [['"Alors ne dites rien."', 'Elle ne dit rien. Une histoire se couche à ses pieds et s\'éteint.'], ['"Il faudrait les écrire."', '"C\'est ce qu\'il a fait", dit-elle, en montrant le coussin.'], ['"Racontez-m\'en une. Trompez-vous un peu."']],
    ['"Il était une fois un roi", commence-t-elle, "qui avait un chat." Elle s\'interrompt. "Il n\'y avait pas de chat." Elle sourit. "Il y a un chat."', 'Elle est partie en racontant. Les autres histoires ont suivi, à distance, comme des poules.'],
    'Elle raconte. Le chat a pris de l\'importance. Il est roi, à présent, et il gouverne assez bien.'),
  guest('chien', 'Un chien de berger', 'fire', '(une écuelle)',
    ['Un chien est assis devant le mouton de pierre. Il ne vous regarde pas. Il compte.', 'Autour de son cou, une médaille : "140 bêtes, plus moi."'],
    ['Le mouton a fini son herbe, puis il est parti par la fenêtre. Le chien tremble un peu. Il est resté assis. Personne ne lui a dit qu\'il pouvait.'],
    [['Le caresser.', 'Il apprécie. Il ne bouge pas pour autant : il travaille.'], ['Siffler, deux doigts dans la bouche.'], ['Dire "assis".', 'Il vous regarde avec une grande patience.']],
    ['Il est debout avant la fin du coup de sifflet. Ses griffes glissent, il prend le virage sur trois pattes, et il a disparu.', 'Sur la lande, cette nuit-là, un berger a compté cent quarante et un.'],
    'Il dort sous la table, sur le plus de pieds possible. Il a compté tout le monde. Il manque quelqu\'un, il attend.'),
  guest('hippolyte', 'Hippolyte, cuisinier', 'orren', 'Hippolyte',
    ['Un gros homme en toque fixe un épi, les bras ballants.', '"Trente ans que je cuisine pour des gens qui n\'ont pas faim. Ils disent \'merci, c\'est très joli\'. Je suis venu chercher un peu d\'appétit."'],
    ['L\'épi est parti nourrir quelqu\'un. Hippolyte a sorti une poêle de sous son tablier, par habitude, et ne sait pas quoi en faire.'],
    [['"C\'est très joli, cette poêle."', 'Il s\'assoit lourdement. "Voilà", dit-il. "Exactement ça."'], ['"Reposez-vous, vous l\'avez mérité."', '"Je ne suis pas fatigué. Je suis inutile. Ce n\'est pas pareil."'], ['"J\'ai faim."']],
    ['Il vous regarde comme si vous lui aviez rendu un enfant. "Faim comment ? Un peu ? Beaucoup ?" Beaucoup. "BEAUCOUP !"', 'L\'omelette avait six œufs. On n\'a jamais su d\'où venaient les œufs.'],
    'On s\'est disputé la dernière part. Il a dû aller pleurer derrière la charrette, de joie.'),
  guest('clothilde', 'Clothilde, réveilleuse', 'bard', 'Clothilde',
    ['Une femme dort, une longue canne en travers des genoux. Un carton est épinglé à sa manche :', '"Clothilde, réveilleuse. Trois petits coups au carreau, dès cinq heures. Si je dors, faites comme moi."'],
    ['Quelque part, un oiseau, de l\'eau, quelqu\'un qui dit un nom. C\'est un très beau réveil. Clothilde ronfle.'],
    [['La laisser dormir.', 'Vous attendez un peu. Elle est très forte à ce jeu.'], ['Frapper trois petits coups sur la chaise.'], ['Crier "Debout !"', 'Elle se retourne. Elle a passé sa vie avec des gens qui crient "encore cinq minutes".']],
    ['Un œil. Deux. "Cinq heures ?" Elle se lève, s\'étire jusqu\'au plafond, et frappe à la première vitrine qu\'elle rencontre.', 'On a entendu ses trois petits coups s\'éloigner dans la galerie, porte après porte.'],
    'Elle tape trois coups sur la table avant chaque repas. On a arrêté de sursauter. Pas de sourire.'),
  guest('gedeon', 'Gédéon, médecin', 'healer', 'Gédéon',
    ['Un médecin aux yeux rouges tient sa montre d\'une main, et de l\'autre un poignet qui n\'est pas là.', '"Elle dort. Je surveille. La fièvre peut revenir. La fièvre peut toujours revenir."'],
    ['La bougie s\'est éteinte, parce qu\'il fait jour. Gédéon la rallume. "On ne sait jamais", dit-il. Il n\'a pas dormi depuis si longtemps qu\'il ne cligne plus des yeux.'],
    [['"Elle est guérie. Et vous, vous avez de la fièvre."'], ['"Encore une nuit, par prudence."', '"Par prudence", répète-t-il, reconnaissant. Cela fait trois mille.'], ['"Quelqu\'un d\'autre peut rallumer la bougie."', '"Quelqu\'un d\'autre l\'a laissée s\'éteindre, une fois", dit-il.']],
    ['Il se prend le front. Il compte. "Trente-neuf deux", dit-il, stupéfait. "Je suis malade ! Il faut que je me couche."', 'Il s\'est prescrit de la soupe et trois jours de lit, et il a suivi son ordonnance.'],
    'Il prend le pouls de la table entre deux plats. Il dit qu\'elle va bien. Qu\'elle est un peu agitée.'),
  guest('leonie', 'Léonie, qui tenait un herbier', 'elder', 'Léonie',
    ['Une vieille écolière a un herbier ouvert sur les genoux, à la dernière page. La page est vide.', '"Il ne m\'en manque qu\'une. Mais on ne cueille pas, dans un herbier sérieux. On ramasse. Alors j\'attends qu\'elle tombe."'],
    ['La petite pince s\'est ouverte. La feuille tient encore, par habitude. Léonie a rapproché sa chaise. "Elle va tomber", dit-elle. "D\'un moment à l\'autre."'],
    [['Arracher la feuille.', '"NON !" On ne vous avait pas grondé ainsi depuis l\'école. Vous retirez la main.'], ['Attendre avec elle.', 'Vous attendez. Il n\'y a pas de vent, ici. Il n\'y en a jamais eu.'], ['Souffler, tout doucement.']],
    ['La feuille se détache, fait trois tours, et se pose sur la page, exactement droite. Léonie n\'a même pas eu à bouger.', 'Elle referme l\'herbier. "Bon", dit-elle. "Il va me falloir un deuxième tome."'],
    'Elle ramasse ce qui tombe de la table : miettes, boutons, un mot doux. Le deuxième tome est plus gai.'),
  guest('gwenole', 'Gwenolé, plongeur', 'orren', 'Gwenolé',
    ['Un grand gaillard en scaphandre est assis au pied d\'une lampe, les genoux sous le menton.', '"Elle est dans la pièce", dit-il. "La peur. Je suis descendu chercher la mienne, pour m\'en débarrasser. Et maintenant il y a la grande."'],
    ['Le noir a reflué dans les coins, puis dehors. Il en reste entre les lampes. Gwenolé mesure la distance jusqu\'à la porte. Quatre lampes. Trois noirs.'],
    [['"Il n\'y a rien à craindre."', '"Vous n\'en savez rien", dit-il. C\'est exact.'], ['"J\'ai peur aussi. On y va à deux ?"'], ['"Un gaillard comme vous !"', 'Il rentre un peu plus la tête dans son casque.']],
    ['Il vous tend un gant énorme. Au premier noir, vous serrez tous les deux. Au deuxième, il chante. Au troisième, c\'est vous.', 'Devant la porte, il se retourne. "Elle était grande, hein ?" dit-il, très fier.'],
    'Il a accroché son casque à la charrette et mis une bougie dedans. Les enfants le trouvent plus joli comme ça.'),
  guest('eleonore', 'Éléonore, la fille du maire', 'mira', 'Éléonore',
    ['Une dame au très beau chapeau lit des brouillons, assise sur une malle.', '"Je suis revenue. Vingt ans après, avec le même chapeau. On m\'a dit que papa avait laissé quelque chose pour moi. \'Ma chère fille.\' Et rien après. Il y en a deux cents."'],
    ['La pendule a repris. Éléonore tient le dernier brouillon à deux mains. "Il n\'a rien trouvé à me dire. Vous vous rendez compte ? Deux cents fois."'],
    [['"Il n\'a jamais su s\'exprimer."', '"Non", dit-elle, et elle relit "Ma chère fille", pour voir.'], ['"C\'est déjà beaucoup, deux cents."', '"C\'est ce que je me dis aussi", soupire-t-elle. "Je les garde." Et elle se rassoit pour les compter.'], ['"Il en écrit encore un. Allez le lui prendre des mains."']],
    ['Elle est déjà debout. La malle est restée. Le chapeau aussi : il n\'aurait pas passé la porte à cette vitesse.', 'À quatre heures onze, un vieil homme a levé la tête de sa feuille. Il n\'a rien trouvé à dire. Elle non plus. C\'était très bien.'],
    'Elle est venue avec son père. Ils partagent une chaise. Ils ne se disent toujours pas grand-chose, en se tenant la main.'),
  guest('leandre', 'Léandre, tailleur', 'smith', 'Léandre',
    ['Un tailleur se tient au bord de sa chaise, des épingles plein la bouche, sans rien toucher.', '"Fe pays est parfait", dit-il. Il ôte les épingles. "Ce pays est parfait. J\'étais venu y prendre une mesure. Je n\'ose plus respirer. Ça froisse."'],
    ['Le pays est sorti par la fenêtre, avec ses collines. Il fait déjà des plis. Léandre a une main devant les yeux. "Dites-moi que personne ne marche dessus."'],
    [['"On marche dessus. C\'est fait pour ça."'], ['"Personne, ne craignez rien."', '"Alors c\'est encore une image", dit-il tristement, et il se rassoit au bord.'], ['"Vous pourriez le repasser."', 'Il cherche un fer assez grand. Il en a pour longtemps.']],
    ['Il écarte deux doigts. Tout là-bas, une vache traverse le velours vert et laisse une trace. Puis une deuxième vache.', '"Oh", dit Léandre. "Ça tombe bien. Ça tombe même beaucoup mieux."'],
    'Il a repris les ourlets de tout le monde. Il pique encore les gens, mais il s\'excuse.'),
  guest('second', 'Un second rôle', 'hero', '"Un homme, au fond"',
    ['Un homme attend dans un très bon costume, un bouquet à la main.', '"J\'entre à la dernière page", explique-t-il. "J\'ai une réplique. Mais il ne la montre à personne, sa dernière page. Alors je n\'arrive jamais."'],
    ['La plume a cessé d\'écrire. La page est partie rejoindre les autres. L\'homme rajuste sa fleur. "C\'est passé ? J\'ai raté mon entrée ?"'],
    [['"Il y aura d\'autres livres."', '"Avec moi dedans ?" demande-t-il. Vous ne savez pas mentir assez vite.'], ['"Entrez maintenant. On vous trouvera une scène."'], ['"C\'était un petit rôle."', '"Une réplique", dit-il. "Je l\'ai répétée quatre cents ans."']],
    ['Il avance d\'un pas, respire, et déclame : "Madame, votre voiture est avancée !" Il n\'y a pas de madame. Vous applaudissez quand même.', 'Il a salué trois fois. Puis il est entré, pour de bon, dans la première rue venue.'],
    'Il annonce les plats. "Madame, votre soupe est avancée !" Son bouquet est au milieu de la table.'),
  guest('mahaut', 'Mahaut, neuf ans', 'mira', 'Mahaut',
    ['Une petite fille est assise sur ses mains devant le grand gâteau.', '"J\'ai le droit de regarder. Je suis la sœur de celui qui est resté sage. On m\'a dit de ne pas me lever avant la fin du dessert."'],
    ['On a soufflé les bougies. Neuf cents, cela a pris un moment. Le gâteau est parti par morceaux, chez des gens. Mahaut balance ses pieds. Elle n\'ose pas demander.'],
    [['"Encore une part ?"', '"Non merci", dit-elle, d\'une toute petite voix bien élevée. Elle en est à huit cents.'], ['"Sois sage encore un peu."', 'Elle remet ses mains sous elle. On dirait qu\'elle rapetisse.'], ['"Tu peux sortir de table."']],
    ['Elle ne vous a pas laissé finir. On entend courir, tomber, rire, recourir. Une vitrine tremble. Personne ne dit rien.', 'Dehors, un petit garçon très sage attendait pour jouer. Il a attendu neuf cents ans. Elle a crié : "C\'est toi qui comptes !"'],
    'Sa chaise est vide, son assiette aussi. On la voit passer derrière les charrettes. Elle est où il faut.'),
  guest('grandpierre', 'Grand-Pierre, géant', 'orren', 'Grand-Pierre',
    ['Un géant d\'un mètre quatre-vingts est assis au pied d\'une tasse.', '"Je suis le plus petit", dit-il. "Ils rient, là-haut. Je crois qu\'il y a une blague. J\'attends que quelqu\'un me la répète, un peu plus bas."'],
    ['Les tasses sont vides. Les autres se sont levés : on a senti le sol. Ils sont partis à grands pas, en regardant devant eux. Grand-Pierre n\'a pas bougé. "D\'ici, on ne voit que les genoux", dit-il.'],
    [['"Vous grandirez."', '"J\'ai huit cent douze ans", dit-il gentiment.'], ['"Venez. Chez nous, vous serez le plus grand."'], ['"La taille, ça ne compte pas."', '"C\'est ce que disent les genoux", soupire-t-il.']],
    ['Il se lève. C\'est vrai qu\'il est grand. Il se cogne au cadre de la porte, et il reste un moment dessous, à toucher la bosse.', '"C\'est la première fois", dit-il. Il a les yeux mouillés. "Je me suis COGNÉ."'],
    'On l\'appelle pour attraper les choses en haut. Il n\'y a pas de choses en haut. On en met exprès.'),
  guest('auguste', 'Auguste, avec son chapeau', 'elder', 'Auguste',
    ['Dans la galerie des visiteurs, un homme garde son chapeau sur la tête, comme quelqu\'un qui ne reste pas.', '"Je passais juste reprendre un dimanche. Le nôtre, avec ma femme : la rivière, le pain, la guêpe. On m\'a dit \'asseyez-vous une minute\'. Vous auriez l\'heure ? J\'ai promis pour sept heures."'],
    ['Les chaises autour de lui sont encore chaudes : les autres se lèvent, s\'excusent, cherchent leurs manteaux. Auguste, lui, compte sur ses doigts, et ce qu\'il compte lui fait peur. "Elle ne m\'aura pas attendu", dit-il.'],
    [['"C\'est possible. Il s\'est passé du temps."', 'Il hoche la tête, ôte son chapeau, et le pose sur ses genoux. C\'est pire.'], ['"Il n\'est pas encore sept heures."', '"Vous êtes gentil", dit-il. "Il n\'est jamais sept heures, ici."'], ['"Elle met votre assiette tous les soirs."']],
    ['Il ne dit rien. Il remet son chapeau, bien droit, comme on se recoiffe avant de sonner chez quelqu\'un.', '"Tous les soirs ?" demande-t-il depuis la porte. Tous les soirs. "Alors je suis très en retard", dit Auguste, et il court.'],
    'Il est arrivé à sept heures. Pas le bon jour, pas la bonne année, mais à sept heures. Perpétue a dit : "Lave-toi les mains."'),
  guest('onesime', 'Onésime, commis aux noms', 'bard', 'Onésime',
    ['Un petit commis tient un registre devant un casier vide.', '"Je venais reprendre mon prénom. Il m\'a proposé une place. C\'est bien tenu, ici. Seulement, je ne peux pas partir : il manque un nom. Case \'voyageur\'. Vous ne sauriez pas... ?"'],
    ['Les lettres de pierre ont quitté leurs casiers, en ordre alphabétique, puis en désordre. Il ne reste que la case vide. "Tant qu\'elle est vide, je n\'ai pas fini", dit Onésime.'],
    [['Dire votre nom.', 'Vous ouvrez la bouche. Rien ne vient. Vous la refermez. Onésime fait semblant d\'écrire quelque chose, par délicatesse.'], ['En inventer un.', 'Il l\'inscrit. L\'encre glisse, fait une petite flaque, et s\'en va. "Il n\'était pas à vous", dit-il.'], ['"Laissez-la vide."']],
    ['Il regarde la case, puis vous, assez longtemps. "On a le droit d\'être une case vide ?" demande-t-il.', 'Il ferme le registre. Cela fait un bruit de porte. "Onésime", dit-il, tout haut, pour essayer. "Onésime. Oui."'],
    'Il a écrit les cartons de la table. Sur le dernier, il n\'a rien mis. Il dit que c\'est exprès.'),
  guest('vous', 'Une chaise vide', 'fire', '(un carton blanc)',
    ['Une chaise, à côté du petit lit. Elle est à votre taille. Sur le dossier, une étiquette : "Voyageur".', 'Vous n\'aviez pas remarqué à quel point vous étiez fatigué.'],
    ['Il n\'y a plus de bruit. Vous vous êtes assis. Vous ne savez plus quand. La veilleuse fait un rond exact sur le plancher, et le rond est tiède.', 'Une voix douce demande si vous avez besoin de quelque chose. Un thé, peut-être.'],
    [['Fermer les yeux un instant.', 'Un instant. Puis un autre, juste à côté, exactement pareil.'], ['Vous lever.'], ['Demander un thé.', 'Il arrive tout de suite. Il est à la bonne température. Il le restera. Vous le reposez.']],
    ['Vous vous levez. C\'est difficile, et puis c\'est fait. Le rond de lumière ne sait plus quoi éclairer.', 'Vous prenez la chaise sous le bras. Après tout, elle est à votre taille, et vous connaissez une table.'],
    'Votre chaise. On ne vous a pas posé de question. On a juste poussé les assiettes.'),
];
if (LIST.length !== HALLS.length) throw new Error('Il faut une personne par salle de la Cour.');
export const GUESTS = LIST.map((entry, i) => ({ ...entry, id: 'convive.' + entry.key, hall: i + 1, area: hallId(i + 1), right: entry.say.findIndex(([, answer]) => !answer), xp: Math.round(bandXp(i + 1) * 0.12) }));
export const GUEST_OF = Object.fromEntries(GUESTS.map(entry => [entry.id, entry]));
export const caseOpen = (game, one) => game.defeated.includes(one.area + '.boss');
// What is left to do in a hall whose reflection has fallen.
export function hallStep(area, game) {
  const one = GUESTS[area.court - 1];
  if (!one || !caseOpen(game, one)) return null;
  if (backHome(game, one.id)) return 'La salle est vide, et la porte du fond est ouverte.';
  return one.key === 'vous' ? 'La vitrine est ouverte. Il reste une chaise, à votre taille.' : 'La vitrine est ouverte. Quelqu\'un est resté assis à côté : trouver ce qu\'il faut lui dire.';
}
export const backHome = (game, id) => !!game.table?.guests.includes(id);

// A full table is worth something to whoever filled it.
export const TABLE_GIFTS = [
  { at: 6, text: 'On vous remplit votre gourde sans que vous demandiez', trait: { flask: 0.05 } },
  { at: 12, text: 'On vous a fait asseoir, et manger deux fois', trait: { hp: 0.03 } },
  { at: 18, text: 'Dix-huit personnes vous ont montré comment tenir votre arme', trait: { attack: 0.03, magic: 0.03 } },
  { at: 24, text: 'Il y a une table où l\'on vous attend', trait: { regen: 0.01, kindle: 0.01 } },
];
export const tableTraits = game => { const n = game.table?.guests.length || 0; return TABLE_GIFTS.filter(gift => n >= gift.at).map(gift => gift.trait); };

// --- The fires by the roads ----------------------------------------------------------
const FIRES = {
  fen: ['Le bois est humide, il siffle, il boude, puis il prend d\'un coup.', 'Très loin, au sud, une vanne s\'ouvre toute seule.'],
  peaks: ['La flamme monte tout droit, comme dans une cheminée de forge.', 'Un marteau répond, dans la montagne. Un seul coup. Bonjour.'],
  coast: ['Le feu sent aussitôt le sel et la corde.', 'Un marin passe, regarde, et retire son bonnet sans savoir pourquoi.'],
  dunes: ['Le sable au pied du brasero fond un peu et devient un petit miroir.', 'On s\'y voit très bien. Enfin, les autres s\'y voient très bien.'],
  frost: ['La flamme est presque blanche. Elle ne fait pas fondre la neige, elle la fait briller.', 'Quelqu\'un a déjà posé ses moufles à sécher.'],
  wild: ['Les bûches ont encore des feuilles. Elles poussent un peu avant de brûler.', 'Un écureuil vient se chauffer. Il a l\'air de connaître du monde.'],
  ash: ['Vous approchez la lanterne. Le brasero était déjà chaud : il n\'attendait que l\'autorisation.', 'Des étincelles s\'en vont vers l\'est, en se tenant bien droites.'],
  veil: ['Le feu chuchote. Ce n\'est rien, ce sont des pages.', 'En tendant l\'oreille, on entend la fin d\'une histoire. Elle finit bien.'],
  moor: ['Le vent de la lande souffle dessus. Le feu se couche, se relève, et ne s\'éteint pas.', 'Quelque part, un chien aboie, une fois, l\'air satisfait.'],
  gold: ['Le brasero craque comme une croûte de pain.', 'Trois inconnus se sont arrêtés. Ils ont chacun sorti quelque chose à partager.'],
  bone: ['Une grande chaleur monte du sol, lente et régulière, comme une respiration.', 'Le feu s\'y accorde. Inspirer. Expirer.'],
  spore: ['La fumée est violette et sent la forêt après la pluie.', 'De petites lumières sont montées de terre pour voir la grande.'],
  rust: ['Vous brûlez des feuilles mortes. Elles attendaient ce moment depuis très longtemps.', 'Il en tombe une neuve, verte, sur votre épaule.'],
  reef: ['Un feu allumé avec du bois flotté brûle bleu. Celui-ci brûle bleu.', 'On entend la mer. Il n\'y a plus rien derrière.'],
  hour: ['Le feu prend à quatre heures onze. Vous avez vérifié.', 'À quatre heures douze, il est toujours là, et il a bougé.'],
  quilt: ['La flamme est faite de petits morceaux de flamme, cousus.', 'Une couture lâche, une étincelle s\'en va. Personne ne la rattrape.'],
  ink: ['Vous écrivez "feu" dans la cendre, du bout d\'un bâton. Il n\'en faut pas plus.', 'Le mot a brûlé. Le feu est resté.'],
  feast: ['Il faut une échelle pour allumer celui-ci. On vous l\'a gardée.', 'De la Table des Géants, on doit le voir comme une bougie. On doit le voir quand même.'],
  mimic: ['Vous l\'allumez. De l\'autre côté du pli, un autre feu s\'allume, tout seul, un peu plus à gauche.', 'Il vous regarde faire. Il vous tient compagnie de loin. C\'est assez réussi.'],
  lune: ['Vous l\'allumez par terre, entre les étoiles. Il y en a une qui se pousse pour lui faire de la place.', 'De là-haut, on doit le voir. Quelqu\'un fera un vœu dessus.'],
  cache: ['Vous l\'allumez. Derrière un buisson, quelqu\'un retient son souffle.', 'Vous dites, assez fort : "Il fait frais, ce soir." Un peu plus tard, il y a une personne de plus autour du feu. Personne n\'en parle.'],
  quai: ['Vous l\'allumez. Au loin, quelqu\'un vérifie l\'heure.', 'On s\'assied autour, les valises d\'abord. On dit que l\'on ne reste pas. On ôte son manteau. On demande ce qu\'il y a dans la marmite.'],
  housse: ['Vous le découvrez : le feu attendait sous un drap, en boule, tout prêt.', 'On s\'assied sur les chaises neuves, pour une fois. Quelqu\'un sort la belle soupière et y met une soupe de tous les jours. Elle lui va très bien.'],
  savoir: ['Vous le découvrez : quelque chose cuit sous un couvercle, et personne ne sait quoi. Gervais non plus.', 'On soulève le couvercle tous ensemble. Ce sont des lentilles. Tout le monde applaudit comme pour un miracle.'],
  bravo: ['Vous le découvrez : un gâteau, et une seule fève dedans. Arsène coupe les parts les yeux fermés.', 'Quelqu\'un croque la fève. Ce n\'est pas vous. Vous êtes très déçu, et cela vous fait le plus grand bien.'],
  accord: ['Vous l\'allumez. "Trop petit", dit quelqu\'un. "Trop grand", dit un autre. Cela commence bien.', 'On se dispute la meilleure place une demi-heure. Puis tout le monde s\'assied du même côté, et se plaint de la fumée avec délices.'],
  coque: ['Le bois ne veut pas se fendre. Vous finissez par brûler la bûche entière, qui prend son temps.', 'Quand elle craque enfin, au milieu, tout le monde se lève pour regarder. On applaudit. Quelqu\'un demande qu\'elle recommence.'],
  seuil: ['La porte du poêle ne tient pas. Vous la coincez avec une cuiller, puis avec le pied, puis vous renoncez.', 'Le feu en profite pour se montrer en entier. La soupe prend deux fois plus de temps, et tout le monde a eu chaud devant.'],
  craie: ['La marmite garde le goût de toutes les soupes depuis quatre ans.', 'La vôtre sent le chou, le poireau, la courge et, très loin, le jour de Noël. Tout le monde en reprend pour savoir ce que c\'est.'],
  appel: ['Vous appelez pour dire que c\'est prêt. Personne ne vient : personne n\'a entendu son nom.', 'Vous allez les chercher, l\'un après l\'autre, par la manche. La soupe est tiède, et tout le monde la finit.'],
  franc: ['Vous demandez si le feu va prendre. Personne ne veut se prononcer.', 'Il prend. Quelqu\'un dit que la soupe sera bonne, et se reprend : il l\'espère. Vous la mangez jusqu\'au fond, et personne n\'a à mentir.'],
  rebours: ['Vous lui tournez le dos. Il prend aussitôt, vexé.', 'On s\'assied autour à l\'envers, les pieds vers le feu et le nez vers la nuit. Quelqu\'un fait griller une tranche, qui redevient du pain frais. Personne ne se plaint.'],
  murmure: ['Vous soufflez dessus sans souffler. Il prend quand même.', 'On s\'assied autour en chaussettes. Quelqu\'un raconte une histoire drôle, avec les mains. On rit par les épaules. Puis une bûche craque, et tout le monde la regarde sévèrement.'],
};
export const ROAD_FIRES = ALL_REGIONS.map(region => ({ id: region.id, name: region.name, text: FIRES[region.id], xp: Math.round(xpToNext(regionBand(region.rank).to) * 0.1) }));
export const FIRE_OF = Object.fromEntries(ROAD_FIRES.map(fire => [fire.id, fire]));
export const fireReady = (game, id) => game.campaign.completed.includes(id + '.main') && !game.table.fires.includes(id);

// --- Where it all stands -------------------------------------------------------------
// The Crossroads keep the walls old saves know: everything here is laid beside them.
const TABLES = [[9, 9], [39, 9]], LONG = 11;
export const seatAt = i => { const [x, y] = TABLES[Math.floor(i / 12)], n = i % 12; return [x + (n % 6) * 2, n < 6 ? y - 1 : y + 1]; };
export function layTable(hub, relay) {
  const roads = area => area.entities.filter(e => e.type === 'portal' && /^road\./.test(e.id) && REGION_BY_ID[e.id.slice(5)]);
  const fire = (id, x, y) => ({ id: 'feu.' + id, x, y, type: 'roadfire', glyph: '*', name: 'Le brasero : ' + REGION_BY_ID[id].name, region: id });
  const solids = ([x, y, w, h], id) => Array.from({ length: w * h }, (_, i) => ({ id: `${id}.${i}`, x: x + i % w, y: y + Math.floor(i / w), type: 'solid', glyph: '#', name: '' }));
  const standing = (model, box, wide, tall, key) => ({ x: box[0] + box[2] / 2, z: box[1] + box[3] / 2, kind: 'monument', model, wide, tall, key, cells: [] });
  hub.crew = [
    { id: 'perpetue', x: 25, y: 12, type: 'tablekeeper', glyph: 'P', name: 'Perpétue, qui met la table', art: 'elder' },
    ...GUESTS.map((one, i) => { const [x, y] = seatAt(i); return { id: 'place.' + one.key, x, y, type: 'seat', glyph: 'o', name: 'Une place à table', guest: one.id, north: y < TABLES[0][1] }; }),
    ...TABLES.flatMap(([x, y], n) => solids([x, y, LONG, 1], 'table.' + n)),
    { id: 'place.bout', x: 21, y: 9, type: 'laststool', glyph: 'o', name: 'Le bout de la table' },
    ...roads(hub).map(e => fire(e.id.slice(5), e.x + 3, e.y)), fire('moor', 34, 17),
    ...solids([10, 17, 4, 2], 'chariot.0'), ...solids([44, 17, 4, 2], 'chariot.1'), ...solids([27, 9, 2, 1], 'poteau'),
  ];
  (hub.flora ??= []).push(...TABLES.map(([x, y], n) => standing('longtable', [x, y, LONG, 1], LONG, 3.4, 9300 + n)),
    standing('supplywagon', [10, 17, 4, 2], 5, 3.8, 9310), standing('supplywagon', [44, 17, 4, 2], 5, 3.8, 9311), standing('waypost', [27, 9, 2, 1], 3.6, 5.4, 9312));
  (relay.crew ??= []).push(...roads(relay).map(e => (e.x > 60 ? fire(e.id.slice(5), e.x - 1, e.y - 2) : fire(e.id.slice(5), e.x + 3, e.y))), ...THIRD_REGIONS.map((region, i) => (i < 4 ? fire(region.id, 4, 13 - i * 4) : i < 12 ? fire(region.id, 4 + (i - 4) * 8, 17) : fire(region.id, 8 + (i - 12) * 8, 15))));
}
// In a hall, the chair stands by a case of the last room, out of the way of the fight.
export function seatVisitors(halls) {
  for (const one of GUESTS) {
    const area = halls.find(hall => hall.id === one.area), last = area.entities.find(e => e.id === one.area + '.boss'), exit = area.entities.find(e => e.id === one.area + '.exit');
    const open = (x, y) => area.blocked[y]?.[x] === false, clear = (x, y) => [-1, 0, 1].every(dx => [-1, 0, 1, 2].every(dy => open(x + dx, y + dy)));
    const cases = area.flora.filter(plant => plant.model === 'showcase'), side = one.hall % 2 ? 1 : -1, cells = []; for (let y = last.y - 14; y <= last.y + 14; y++) for (let x = last.x - 14; x <= last.x + 14; x++) {
      const d = Math.hypot(x - last.x, y - last.y);
      if (d < 5 || Math.hypot(x - exit.x, y - exit.y) < 4 || !clear(x, y) || area.entities.some(e => Math.hypot(e.x - x, e.y - y) < 3) || !sees(area, last, x, y)) continue;
      cells.push([Math.min(...cases.map(at => Math.hypot(at.x - x - 0.5, at.z + 1.2 - y))), x, y]);
    }
    if (!cells.length) throw new Error('Pas de chaise possible : ' + area.name);
    const [, x, y] = cells.sort((a, b) => Math.round(a[0]) - Math.round(b[0]) || (a[1] - b[1]) * side)[0];
    area.entities.push({ id: one.area + '.visiteur', x, y, type: 'sitter', glyph: 'o', name: one.name, guest: one.id });
  }
}
// The same room: nothing stands on the line between the two.
function sees(area, from, x, y) {
  const n = Math.ceil(Math.hypot(x - from.x, y - from.y) * 2);
  for (let i = 0; i <= n; i++) if (area.blocked[Math.round(from.y + (y - from.y) * i / n)][Math.round(from.x + (x - from.x) * i / n)]) return false;
  return true;
}

const FIRE_IDS = new Set(ROAD_FIRES.map(fire => fire.id)), IDS = new Set(GUESTS.map(one => one.id));
export function validateTable(raw = newTable(), game, requireValue) {
  const list = (value, known) => Array.isArray(value) && new Set(value).size === value.length && value.every(id => known.has(id));
  requireValue(raw !== null && typeof raw === 'object' && list(raw.fires, FIRE_IDS) && list(raw.guests, IDS)
    && raw.fires.every(id => game.campaign.completed.includes(id + '.main')) && raw.guests.every(id => caseOpen(game, GUEST_OF[id])), 'Table du Carrefour invalide.');
  return { fires: [...raw.fires], guests: [...raw.guests] };
}
