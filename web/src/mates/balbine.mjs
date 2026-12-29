// Balbine, seventy-four, went out to buy bread. That was in March.
import { stepOf, sight, person, during, read, heard } from './kit.mjs';

const step = stepOf('balbine', 'fen.town', `Auprès de Balbine, sur la route ou sur son banc, à Pont-Saule.`);

export const BALBINE = {
  id: 'balbine', name: `Balbine`, title: `Balbine, partie chercher du pain`, trade: `Soixante-quatorze ans, partie chercher du pain`, tale: `La liste de courses`, area: 'fen.town', at: [47, 15], level: 10, color: '#d88a9a',
  text: [`Une vieille dame est assise sur sa valise, un sac à main sur les genoux. Le sac a l'air très lourd. Elle mange une pomme avec un couteau de poche.`, `"Je suis sortie chercher du pain", dit-elle. "En mars." Elle vous tend un quartier. "Il faisait si beau."`],
  ask: `"Vous alliez de quel côté ?"`,
  joined: [`"Du vôtre", dit Balbine. Elle est déjà debout. Elle vous met la valise dans une main, et le trognon dans l'autre.`, `"Je marche doucement, je parle beaucoup, et je ne dors pas l'après-midi quoi qu'on vous dise. Le sac, c'est moi qui le porte. Il y a mon tricot, et une demi-brique."`],
  back: [`"Ah, quand même", dit Balbine. Elle ferme son sac. Cela fait un bruit de petite porte de prison.`], leave: [`"Allez-y sans moi, j'ai un rang à finir", dit Balbine. "Et mettez quelque chose sur votre gorge."`],
  home: [`Balbine tricote quelque chose de long. Elle a dit une écharpe, puis une couverture. Maintenant, elle ne dit plus rien.`, `"Vous avez maigri", dit-elle. Elle dit cela à tout le monde, y compris aux canards.`],
  road: [`"Vous vous tenez mal", dit Balbine. "Moi aussi. Mais moi, j'ai mis soixante-dix ans à y arriver."`, `Balbine a ramassé des noix, une plume, et l'adresse de quelqu'un. Elle a mis tout cela dans le sac, avec la brique.`, `"On arrive bientôt ?" demande Balbine. "Non, non. C'est pour savoir s'il reste du chemin. J'espère bien."`],
  trait: { after: 0.05 }, close: { flask: 0.1 },
  move: { name: `Coup de sac`, hit: 0.6, chill: 2, texts: [`Balbine fait tourner son sac deux fois. On entend la demi-brique.`, `"Excusez-moi, jeune homme", dit Balbine. Le sac arrive juste après.`, `Balbine cherche ses lunettes dans le sac, trouve la brique, et décide que cela ira.`] },
  boss: [`"Et voilà", dit Balbine. "C'était un grand nerveux." Elle lui remonte ce qui lui sert de col.`, `Balbine s'évente avec un prospectus. "Quand je raconterai cela", dit-elle. Elle s'arrête. "Je dirai que c'était plus petit. Ils vont s'inquiéter."`, `"J'ai cassé ma brique", constate Balbine. Elle regarde autour d'elle, et elle en choisit une neuve.`],
  fall: [`"Buvez cela", dit Balbine. "Ne demandez pas ce que c'est, je ne sais pas non plus. Ma mère le faisait."`, `Vous vous réveillez sous une couverture très longue, tricotée de trois laines. Balbine fait semblant de compter ses mailles.`],
  guest: { gift: { tonic: 4 }, text: [`Balbine a fait le tour de la pièce, un doigt sur les meubles, et elle a regardé son doigt.`, `"C'est bien tenu", dit-elle. "Pour quelqu'un qui n'est jamais là." Elle a posé un pain sur la table. Elle a fini par en trouver.`], again: [`Balbine s'est endormie dans le fauteuil. Quand vous avez bougé, elle a dit, sans ouvrir les yeux : "Je ne dors pas."`] },

  talks: [
    { title: `Le pain`, text: [`"C'était un mardi", dit Balbine. "J'avais mis mon manteau, pris la monnaie. La boulangerie est à gauche. J'ai toujours tourné à gauche. Cinquante-deux ans."`, `"Et ce matin-là, il y avait une charrette devant, qui bouchait le passage. Alors j'ai regardé à droite. C'était plein de route, figurez-vous."`],
      ask: [{ label: `"Et le pain ?"`, said: `"J'ai toujours la monnaie", dit Balbine. Elle la fait sonner dans sa poche. "Je suis honnête. Je le rapporterai, ce pain. Je n'ai pas dit quand."`, warm: 3 }, { label: `"Vous avez prévenu quelqu'un ?"`, said: `"Le chat", dit Balbine. "Il a eu l'air de trouver que c'était mon affaire."`, warm: 2 }] },
    { title: `Au dos de la liste`, text: [`Balbine sort un papier plié, si vieux qu'il fait du bruit comme du bois. "Beurre, œufs, savon", lit-elle. "C'est ma liste. Je la recopie depuis toujours sur le même modèle."`, `Elle la retourne. "Et ça, c'est le dos. J'avais dix-sept ans. Voir la mer. Crier très fort dans un endroit où cela résonne. Dire non. Danser sur une table." Elle la replie. "Je n'avais jamais retourné le papier."`],
      ask: [{ label: `"Il reste de la place, en bas ?"`, said: `Elle regarde. "Trois lignes", dit-elle. Elle a l'air de quelqu'un à qui l'on vient de donner de l'argent. "Prêtez-moi un crayon. Non. Attendez. Je vais d'abord réfléchir. C'est délicieux, de réfléchir."`, warm: 4 }, { label: `"Et le savon ?"`, said: `"Le savon peut attendre", dit Balbine. Elle vous renifle, discrètement. "Le mien, en tout cas."`, warm: 2 }] },
    { title: `Fernand`, text: [`"J'ai été mariée", dit Balbine. "Fernand. Un homme très bien. Il disait : un jour, on ira voir la mer. Il le disait le dimanche, en coupant le rôti."`, `"Je ne lui en veux pas. Je pense qu'il le croyait. C'est un joli mot, un jour. On l'a gardé quarante ans sur la cheminée, avec les bougeoirs."`],
      ask: [{ label: `"Vous lui raconteriez quoi, ce soir ?"`, said: `Balbine tricote un rang entier. "Que c'est salé", dit-elle enfin. "Il m'aurait dit : je m'en doutais. Et il aurait remis ses chaussures à l'envers, comme chaque fois qu'il avait les yeux mouillés."`, warm: 4 }, { label: `Lui passer la soupe.`, said: `Elle la goûte. "Il manque du sel", dit-elle. Puis : "Non. Il en a assez." Elle la finit.`, warm: 3 }] },
    { title: `Ce qui fait peur`, text: [`"Vous savez ce qui m'embête ?" Balbine ne tricote plus. "Ce n'est pas de tomber. Je tombe très bien. C'est qu'un soir, j'ai oublié le nom de ma rue. Pendant une minute."`, `"Je l'ai cherché partout. J'ai regardé dans le sac. Et je me suis dit : tant pis, je sais encore marcher. C'est revenu le lendemain, pendant que je pensais à des poireaux."`],
      ask: [{ label: `"Quelle rue ?"`, said: `"Rue du Four", dit-elle aussitôt. Elle rit. "Rue du Four. Demandez-le-moi de temps en temps. Sans avoir l'air." Vous promettez. Elle vous serre la main comme pour un marché.`, warm: 5 }, { label: `"Moi, je n'ai pas de reflet."`, said: `Balbine vous regarde de tout près, un œil après l'autre. "Vous ne perdez rien", dit-elle. "Vous avez une tache sur le nez." Elle mouille son mouchoir.`, warm: 4 }] },
    { title: `La couverture`, text: [`Balbine coupe la laine avec les dents. "Fini", dit-elle. Elle la déplie. Cela continue de se déplier. Il y a un morceau vert, du marais ; un gris, de la montagne ; un bleu, qui sent encore le poisson.`, `"C'est une route", dit-elle. "J'ai fait dix rangs par jour. Les jours où on a couru, les mailles sont serrées. Regardez, ici, on a eu très peur."`],
      ask: [{ label: `"Où est-ce qu'on s'est rencontrés ?"`, said: `Elle cherche, elle compte, elle pose le doigt. C'est tout près du début. À partir de là, il y a deux laines au lieu d'une. "Vous n'aviez rien remarqué ?" demande-t-elle. "Les gens ne regardent jamais les pieds de leurs couvertures."`, warm: 5 }, { label: `S'endormir dessous, sans attendre.`, said: `On vous borde. C'est fait d'une main ferme, avec un coin replié sous les pieds, exactement comme il faut. "Là", dit Balbine à quelqu'un. Peut-être à vous.`, warm: 5 }] },
  ],

  lands: {
    valombre: `"C'est mignon, par ici", dit Balbine. "On voit la fumée des gens. Je leur aurais bien rapporté un pain."`,
    fen: `"Cela mouille", dit Balbine, un pied dans le marais. "C'est écrit nulle part, qu'il fallait que cela soit sec."`,
    peaks: `"Mes genoux vous disent bonjour", dit Balbine. "Enfin, ils disent autre chose. Je traduis."`,
    coast: `Balbine a retiré ses bas pour marcher dans le sable. "Ne regardez pas", dit-elle. "Regardez la mer. Moi, je ne fais que cela."`,
    dunes: `"J'ai fait sécher mon linge en quatre minutes", dit Balbine. "Je pourrais vivre ici."`,
    frost: `Balbine a sorti un deuxième bonnet du sac, puis un troisième. Le troisième est pour vous. Il a un pompon.`,
    wild: `"Je n'ai jamais embrassé un arbre", dit Balbine. Elle en choisit un, très sérieusement. On se retourne.`,
    ash: `"Ne vous asseyez pas là", dit Balbine. "J'ai essayé. On cuit."`,
    veil: `"Où êtes-vous ?" crie Balbine dans la brume. "Où êtes-vous ?" répond sa voix, plus jeune. Elle reste un moment à écouter.`,
    moor: `"Du vent", dit Balbine, ravie. Elle ouvre son manteau des deux mains, et elle attend de s'envoler.`,
    gold: `"Tout ce blé", dit Balbine. "Il y aurait de quoi rentrer avec du pain." Elle accélère un peu.`,
    bone: `"Ils étaient grands", dit Balbine devant les os. "Leur mère devait leur dire de ne pas grimper sur les meubles."`,
    spore: `"On dirait ma cave", dit Balbine. "En mieux tenu."`,
    rust: `Balbine donne des coups de pied dans les feuilles. Elle a mis soixante-huit ans à recommencer.`,
    reef: `"Elle est partie, la mer ?" Balbine hoche la tête. "Elle a dû regarder à droite."`,
    hour: `"Regardez celle-là", dit Balbine devant une femme figée, un panier au bras. "Elle allait chercher du pain." Elle lui arrange son foulard.`,
    quilt: `Balbine tâte la colline entre deux doigts. "Point de chausson", dit-elle. "Fait par quelqu'un de triste. On va leur donner un coup de main."`,
    ink: `"J'écris mal", dit Balbine. "J'ai toujours fait des listes. On ne fait pas de fautes, dans les listes."`,
    feast: `"À la fin, quelqu'un devra faire la vaisselle", dit Balbine en regardant les assiettes, grandes comme des places. "Marchons vite."`,
    mimic: `"Bonjour madame", dit Balbine à sa copie. "Bonjour presque", dit la copie. Elles se quittent en très bons termes.`,
    lune: `"Je n'ai pas mis mes lunettes pour monter jusqu'au ciel", dit Balbine. "Et voilà qu'il est par terre. On est toujours récompensé."`,
    cache: `"Sors de là, tu vas prendre froid", dit Balbine à un buisson. Il en sort une petite fille, un chien, et un monsieur de quarante ans.`,
    quai: `"Partez, partez", dit Balbine aux gens du quai, en les poussant doucement. "Le pain sera le même."`,
    murmure: `Balbine chuchote. Elle chuchote très fort. On l'entend de l'autre côté de la vallée.`,
    rebours: `"Si on va à reculons", dit Balbine, "je vais finir par y retourner, à cette boulangerie."`,
    housse: `"J'avais les mêmes, sur le canapé", dit Balbine devant les housses. "On ne s'est jamais assis dessus. Le canapé est comme neuf. Et nous ?"`,
    savoir: `"Je ne sais pas", dit Balbine, très fort, au milieu de la place. Elle regarde l'effet que cela fait. "C'est bon. Essayez."`,
    bravo: `Balbine a gagné le prix de la plus belle façon de s'asseoir. "Cinquante ans de pratique", dit-elle à la foule.`,
    accord: `"Non", dit Balbine à quelqu'un qui ne lui avait rien demandé. "C'est pour l'exercice. Ils n'ont plus la main, ici."`,
    coque: `"On a mis du coton sur les marches", dit Balbine. "Mes enfants voulaient faire pareil chez moi. J'ai dit : et pour la tête, vous avez prévu quoi ?"`,
    seuil: `"On entre comme on veut ?" demande Balbine. Elle est entrée partout. Elle a rapporté quatre recettes.`,
    craie: `"Sur mon mur à moi", dit Balbine, "il y a la taille des enfants, au crayon. C'est la seule chose que je n'ai jamais nettoyée."`,
    franc: `"Je n'ai jamais aimé le rôti", dit Balbine. Elle s'arrête net. "Quarante ans", dit-elle. "Mon Dieu. Tous les dimanches."`,
    appel: `"Chez moi, on m'appelle Maman, Mamie, ou Madame", dit Balbine. "Il y avait longtemps qu'on ne m'avait pas dit Balbine. Dites-le encore."`,
    isle: `"Une île !" Balbine ajoute une ligne sur sa liste, juste pour pouvoir la barrer.`,
    court: `"Il ne doit pas aérer souvent", dit Balbine en regardant la Cour. "Tout ce monde, là-dedans, et pas une fenêtre."`,
  },
  recalls: [
    { key: 'rendre', when: { house: 'rendre' }, text: `"Vos Rendeurs m'ont proposé de me ramener chez moi", dit Balbine. "Je leur ai dit que je n'étais pas perdue. J'étais sortie."` },
    { key: 'garder', when: { house: 'garder' }, text: `"Garder, garder", dit Balbine à propos de votre maison. "J'ai gardé tous les bouchons de ma vie. Un jour, il a fallu choisir entre les bouchons et la porte."` },
    { key: 'souffle', when: { house: 'souffle' }, text: `"Ils soufflent leurs regrets, chez vous ?" dit Balbine. "Moi, je les ai tricotés. Cela tient plus chaud."` },
    { key: 'bete', when: { beast: true }, text: `Balbine a tricoté quelque chose à la bête. Il y a un trou de trop. La bête a l'air très fière du trou.` },
    { key: 'maison', when: { home: true }, text: `"Vous avez une maison, et vous êtes sur la route", dit Balbine. "C'est le bon ordre. Moi, j'ai fait cinquante ans l'un, et je commence l'autre."` },
    { key: 'noce', when: { tale: 'noce' }, text: `"Ces deux-là, avec leur noce", dit Balbine. "J'aurais bien dansé. Il n'y avait pas de table assez solide."` },
    { key: 'large', when: { tale: 'large' }, text: `"Ils sont partis avec leur porte d'entrée", dit Balbine en repensant à Quinze-Marches. "C'est malin. Moi, j'ai pris une brique."` },
    { key: 'fin', when: { over: true }, text: `"Alors il fait jour pour de bon ?" dit Balbine. "Tant mieux. Je n'y voyais plus rien, pour mes mailles."` },
  ],
  idle: [`Balbine compte ses mailles à voix haute. Vous vous surprenez à marcher en rythme.`, `"Rue du Four", dit Balbine toute seule, l'air satisfait.`, `"J'ai soixante-quatorze ans", dit Balbine à un oiseau. "Et toi ?"`, `Balbine salue tous les gens qu'elle croise par leur prénom. Elle les invente. Il y en a deux qui se sont retournés.`, `"Vous avez faim", dit Balbine. Ce n'est pas une question. Il y a déjà une noix dans votre main.`, `Balbine marche sur le bord du chemin, un pied devant l'autre, les bras écartés, comme sur un fil.`, `"C'est loin, là-bas ?" demande Balbine. Vous dites oui. "Oh, tant mieux", dit-elle.`, `Balbine change son sac d'épaule. Le sol a l'air soulagé, de ce côté-ci.`],
};

export const BALBINE_QUESTS = [
  step(1, `Le dos de la liste`, {
    offer: [`"J'ai compté", dit Balbine. "Au dos de la liste, il y a trois choses qu'on peut faire tout de suite. Marcher pieds nus dans une flaque. Crier très fort dans un endroit où cela résonne. Voir la mer."`, `"Le plus dur, c'est la flaque. J'ai entendu dire qu'il y a quelqu'un dedans, dans ce pays. Je lui dirai bonjour."`],
    reminder: `Barrer trois lignes avec Balbine : une flaque, dans les Marches noyées ; un écho, dans les Monts de Fer ; la mer, sur la Côte des lanternes.`,
    needs: [read('route.balbine.flaque', `Pieds nus dans une flaque`), read('route.balbine.echo', `Un cri là où cela résonne`), read('route.balbine.mer', `La mer`)],
    complete: [`Balbine barre les trois lignes. Elle appuie très fort. On verra la marque de l'autre côté, sur le beurre et sur les œufs.`, `"C'est drôle", dit-elle. "J'avais cru que cela me ferait quelque chose de finir. C'est de commencer, qui me fait quelque chose."`],
    after: `"Il me reste deux lignes", dit Balbine. "Je les garde pour la bonne bouche."` }),

  step(2, `Un mot sur la table`, {
    offer: [`"Il faudrait que j'écrive aux enfants", dit Balbine. "Ils ont cinquante ans passés, mais ils s'inquiètent comme des neufs."`, `"J'ai commencé onze fois. Je fais des listes. Regardez : bien arrivée, mangé une pomme, tout va bien. On dirait une rançon. Aidez-moi."`],
    reminder: `Aider Balbine à écrire à ses enfants.`, needs: [],
    brew: [
      { prompt: [`"D'abord, le début", dit Balbine. Elle mouille le crayon. "Comment on commence, quand on est partie depuis mars ?"`], options: [
        { value: 'sorry', label: `"Pardon."`, said: `Elle l'écrit. Elle le regarde. Elle penche la tête d'un côté, puis de l'autre.`, wrong: `"Non", dit-elle, et elle le barre. "J'ai commencé toutes mes phrases par pardon pendant cinquante ans. Je suis sortie aussi pour cela. Recommençons."` },
        { value: 'well', label: `"Mes chéris, je vais très bien."`, said: `Elle l'écrit d'un trait. "C'est vrai", dit-elle, étonnée. "Je n'ai même pas eu à l'inventer."` },
        { value: 'bread', label: `"J'ai trouvé du pain."`, said: `Balbine a un petit rire qui lui secoue les épaules.`, wrong: `"Ils vont mettre la table", dit-elle. "On ne plaisante pas avec des gens qui ont mis la table. Recommençons."` },
      ] },
      { prompt: [`"Ensuite, il faut dire pourquoi", dit Balbine. "C'est là que je cale. J'ai écrit : parce que. Et puis un gros pâté."`], options: [
        { value: 'cart', label: `"Il y avait une charrette devant la boulangerie."`, said: `Elle pose le crayon. "C'est exactement cela", dit-elle. "Ils ne comprendront pas. Mais ils pourront vérifier."` },
        { value: 'them', label: `"J'en avais assez de vous garder les petits."`, said: `Balbine regarde autour d'elle, comme si quelqu'un avait pu entendre.`, wrong: `"C'est vrai le jeudi", dit-elle. "Le reste de la semaine, c'est faux. On n'écrit pas ce qui n'est vrai que le jeudi. Recommençons."` },
        { value: 'doctor', label: `"C'est le docteur qui m'a dit de marcher."`, said: `Elle l'écrit, par politesse.`, wrong: `"Il a dit : jusqu'au bout du jardin", dit Balbine. "Et puis ce n'est pas lui qui a marché. C'est moi. Recommençons."` },
      ] },
      { prompt: [`"Et la fin", dit Balbine. "Ils vont tous regarder la fin d'abord. Moi, je le ferais."`], options: [
        { value: 'soon', label: `"Je rentre bientôt."`, said: `Le crayon reste en l'air.`, wrong: `"Bientôt, c'est ce que disait Fernand", dit-elle. "Je ne veux pas leur poser cela sur la cheminée. Recommençons."` },
        { value: 'never', label: `"Ne m'attendez pas."`, said: `Elle l'écrit. Elle relit. Elle devient toute petite sur sa valise.`, wrong: `"Oh non", dit-elle. "Si on ne m'attend plus, ce n'est plus une promenade. Recommençons."` },
        { value: 'chat', label: `"Donnez à manger au chat. Je vous raconterai."`, said: `"Je vous raconterai", répète Balbine. Elle souligne. "Voilà. Avec cela, ils savent que je pense au chat, et que je reviendrai avec quelque chose à dire."` },
      ] },
    ],
    complete: [`Balbine plie la lettre en quatre et la confie au premier colporteur venu, avec l'adresse, une pomme, et des conseils pour sa toux.`, `"Rue du Four", dit-elle en le regardant partir. "Vous voyez ? Je l'ai dit sans chercher."`],
    after: `"La lettre doit être arrivée", dit Balbine. "Le chat sera content. Il aime qu'on parle de lui."` }),

  step(3, `Perdue : maman`, {
    offer: [`Balbine tient une affiche. On y voit une vieille dame, dessinée de mémoire par quelqu'un qui dessine mal. "PERDUE : MAMAN. Soixante-quatorze ans. Un sac. Ne pas la contrarier."`, `"Ils ont eu la lettre", dit-elle. "Et ils sont partis me chercher. Tous les trois. Chacun de son côté, évidemment, ils n'ont jamais su s'organiser."`, `"Allez les voir à ma place. Demandez-leur pourquoi ils veulent que je rentre. S'il y en a un seul qui a une bonne raison, j'écouterai."`],
    reminder: `Parler aux trois enfants de Balbine : l'aîné à Forgehaute, la cadette à Port-Lanterne, le petit dernier à Mirage-sur-Sel. Puis dire à Balbine qui a une bonne raison.`,
    hears: {
      'route.aine': [`"Elle va tomber", dit l'aîné de Balbine. Il a un manteau pour elle, un parapluie pour elle, et une chaise pliante. "À son âge, on tombe. Moi, je ne dors plus. Il faut qu'elle rentre, pour que je dorme."`],
      'route.cadette': [`"Et les petits, le jeudi ?" dit la cadette. "Et les confitures ? Et la clef de la cave ? On ne se rend pas compte, tout ce qu'elle fait. Je n'arrive plus à rien, sans elle."`],
      'route.dernier': [`Le petit dernier a cinquante et un ans, et une très grande barbe. "Je ne veux pas qu'elle rentre", dit-il. "Je voulais voir ce qu'elle voyait." Il tourne son chapeau. "Et puis, elle me manque. Mais cela, ce n'est pas une raison. C'est juste comme ça."`],
    },
    needs: [heard('balbine.tale3', 'route.aine', `Ce que dit l'aîné`), heard('balbine.tale3', 'route.cadette', `Ce que dit la cadette`), heard('balbine.tale3', 'route.dernier', `Ce que dit le petit dernier`)],
    prompt: [`"Alors ?" Balbine a croisé les mains sur son sac. "Lequel des trois a une bonne raison ?"`],
    options: [
      { value: 'fall', label: `L'aîné : elle pourrait tomber`, wrong: `"C'est lui qui ne dort pas, et c'est moi qui dois me coucher ?" dit Balbine. "Je lui tricoterai un bonnet. Cherchez encore."` },
      { value: 'work', label: `La cadette : on a besoin d'elle`, wrong: `"La clef de la cave est sous le pot de thym", dit Balbine. "Voilà. Maintenant, elle n'a plus besoin de moi. Elle a besoin de dormir le jeudi. Cherchez encore."` },
      { value: 'miss', label: `Le petit dernier : elle lui manque, c'est tout`, line: [`Balbine ne dit rien pendant longtemps. Elle cherche son mouchoir. Il est sous la brique.`, `"Il a dit que ce n'était pas une raison", dit-elle. "C'est bien lui. À six ans, il s'excusait déjà de pleurer." Elle se mouche. "C'est la seule que j'aie entendue."`], reward: { gold: 110, xp: 20, item: 'elixir', count: 1 }, after: `"Il a une grande barbe, maintenant", dit Balbine. "Vous croyez qu'il met une écharpe par-dessus, ou par-dessous ?"` },
    ],
    complete: [], after: `Balbine a rangé l'affiche dans son sac. "Il a raté le nez", dit-elle, attendrie.` }),

  step(4, `Danser sur une table`, {
    offer: [`"Il reste une ligne", dit Balbine. "Danser sur une table. Il faut une table solide, un village où l'on ne me connaît pas, et quelqu'un pour me donner la main quand je monte."`, `"J'ai pensé à Clairval. Il paraît qu'on y rit, le soir. J'ai écrit aux enfants d'y être. Je n'ai pas dit pourquoi. Je veux voir leur tête."`],
    reminder: `Accompagner Balbine à Clairval, sur la place, où l'on a sorti une table.`,
    needs: [read('route.balbine.table', `Une danse sur la table`)],
    prompt: [`Balbine est redescendue. Ses trois enfants sont là. L'aîné tient la chaise pliante, la cadette tient le manteau, le petit dernier tient sa main. Personne ne sait quoi dire. Alors ils vous regardent, et elle aussi. "Eh bien ?" dit Balbine. "Vous qui avez l'œil. Qu'est-ce que je fais de tout ce monde ?"`],
    options: [
      { value: 'sunday', label: `"La route en semaine, la maison le dimanche."`, line: [`"Le dimanche", répète Balbine. "Avec du pain." Elle regarde l'aîné. "Mais plus de rôti." L'aîné ouvre la bouche. "Moi non plus, je ne l'aime pas", dit-il. Ils se regardent tous les quatre, et ils éclatent de rire, au milieu de la place.`, `Balbine retourne la liste. Elle a encore trois lignes. Elle écrit sur la première : "Dimanche."`], reward: { gold: 200, xp: 20, item: 'elixir', count: 2 }, after: `"Dimanche, j'ai rapporté le pain", dit Balbine. "Avec sept mois de retard. Ils l'ont trouvé très bon. Il était rassis, je l'avais acheté le mardi."` },
      { value: 'on', label: `"Vous n'avez pas fini votre liste."`, line: [`"C'est vrai", dit Balbine. "Il me reste trois lignes, et je ne sais pas ce que je vais mettre dedans. À mon âge !" Elle embrasse l'aîné, elle embrasse la cadette. Elle leur donne la clef de la cave, la vraie, celle qui était dans le sac.`, `Le petit dernier noue l'écharpe de sa mère, avec un nœud d'enfant, trop serré. "Tu raconteras ?" dit-il. "Tout", dit-elle. "Même la brique."`], reward: { gold: 200, xp: 20, item: 'elixir', count: 2 }, after: `"J'ai écrit une ligne de plus", dit Balbine. "Non, je ne vous dirai pas laquelle. Marchez un peu devant. Et ne vous retournez pas."` },
      { value: 'all', label: `"Il y a de la place sur la table."`, line: [`Il y a un silence. Puis Balbine tape deux fois du plat de la main sur le bois. "Vous l'avez entendu", dit-elle. "Montez."`, `L'aîné dit qu'il va tomber. Il monte. La cadette dit qu'elle n'a pas le temps. Elle monte. Le petit dernier ne dit rien, il est déjà en haut. La table craque, tout Clairval tape dans ses mains, et personne ne tombe, sauf la chaise pliante.`], reward: { gold: 200, xp: 20, item: 'elixir', count: 2 }, after: `"Ils sont repartis avec des ampoules", dit Balbine, très fière. "La cadette a fait sa propre liste. Il n'y a pas de confiture dessus."` },
    ],
    complete: [], after: `Balbine fredonne. Elle a les pieds qui bougent, sous sa jupe.` }),
];

const child = (key, area, x, y, name, text, more) => person(key, area, x, y, name, text, { after: { finished: ['balbine.tale2'] }, gone: { finished: ['balbine.tale4'] }, ...more });
export const BALBINE_PLACES = [
  sight('balbine', 'flaque', 'fen.wild', 7, 47, `Une grande flaque`, 'flaque', [`Balbine pose ses chaussures côte à côte, les chaussettes dedans. Elle entre dans la flaque. Elle remue les orteils. "C'est froid", dit-elle. "C'est mou. C'est très désagréable. J'en voulais."`, `Un reflet la regarde, en bas. Il est à elle. Derrière lui, quelqu'un d'autre hésite, et soulève un chapeau. "Bonjour, monsieur", dit Balbine. "Non merci, je ne garde rien, je n'ai plus de place dans mon sac."`], during('balbine.tale1')),
  sight('balbine', 'echo', 'peaks.wild', 61, 71, `Un endroit où cela résonne`, 'echo', [`Balbine se met au bord. Elle se tient au rocher. Elle prend sa respiration, elle rougit, elle regarde si quelqu'un l'entend. Et elle crie : "J'AI PAS ENVIE !"`, `La montagne répond : "Envie... envie... envie..." Balbine l'écoute jusqu'au bout. "Eh bien", dit-elle. "Elle a tout compris."`], during('balbine.tale1')),
  sight('balbine', 'mer', 'coast.wild', 42, 41, `Un endroit pour voir la mer`, 'mer', [`Balbine s'assoit sur sa valise. Elle ne dit rien. Vous ne saviez pas qu'elle pouvait ne rien dire.`, `Au bout d'une heure, elle demande : "Elle fait cela tout le temps ?" Vous dites que oui. "La nuit aussi ?" Aussi. "Même quand personne ne regarde", dit-elle. Elle secoue la tête, d'admiration. Elle sort deux morceaux de pain d'épice, elle vous en donne un, et elle pose un petit bout du sien à côté d'elle, sur le sable.`], during('balbine.tale1')),
  child('aine', 'peaks.town', 41, 14, `L'aîné de Balbine`, [`Un monsieur de cinquante-six ans colle des affiches. Il a les bras chargés de choses pour quelqu'un d'autre.`]),
  child('cadette', 'coast.town', 35, 6, `La cadette de Balbine`, [`Une dame très pressée arrête les passants. Elle a de la confiture sur la manche, et pas dormi.`]),
  child('dernier', 'dunes.town', 55, 8, `Le petit dernier de Balbine`, [`Un grand barbu est assis par terre. Il regarde l'horizon, la bouche un peu ouverte, comme on regarde un feu.`]),
  sight('balbine', 'table', 'village', 64, 59, `Une table, sur la place`, 'table', [`On a sorti la plus grosse table de Clairval. Quelqu'un accorde un violon. Balbine vous donne son sac. Vous manquez de tomber. Elle vous donne aussi sa main.`, `Elle monte. Une fois en haut, elle ne bouge plus. Tout le monde la regarde. Et puis son pied droit se met à taper, tout seul, sous la jupe, et le reste de Balbine suit. Elle danse comme on épluche des légumes : vite, bien, en pensant à autre chose. Elle rit. Elle a dix-sept ans, et des lunettes.`], { ...during('balbine.tale4'), wide: 1.2 }),
];
export const BALBINE_BEASTS = { foes: {}, pages: [] };
