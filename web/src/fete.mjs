// "Onze bougies de retard": the great quest of the land that had no name. Violette has been called for the first
// time, and has never had a birthday. She invites one person from each of the fourteen other countries; then, on
// a meadow by Machin-sur-Chose, she calls each of them by name. Seventeen steps.
// Docs: ../../docs/LORE.md, REGION_FORMAT.md ("Une quête de continent").
// Pure data and one place, the meadow; its trial is in ordeals/fete.mjs.
import { xpToNext } from './progression.mjs';

const event = (name, label) => ({ kind: 'event', event: name, label });
const after = (...done) => ({ finished: done.map(n => 'fete.tale' + n) });
const asked = n => ({ asked: 'fete.tale' + n });
const heard = (n, who, label) => event(`hear:fete.tale${n}:${who}`, label);

export const FETE_NAME = 'Onze bougies de retard';
/** The last quest of each country: she invites nobody whose own story is still open. */
export const STORIES = ['mimic.chapter4', 'lune.chapter4', 'cache.turn', 'quai.turn', 'murmure.turn', 'rebours.turn', 'housse.turn', 'savoir.turn', 'bravo.turn', 'accord.turn', 'coque.turn', 'seuil.turn', 'craie.turn', 'franc.turn', 'appel.turn'];
const step = (n, town, giver, name, where, rest) => ({ id: 'fete.tale' + n, tale: n, share: 'road', requires: n > 1 ? ['fete.tale' + (n - 1)] : STORIES, town, giver, name, where, ...rest });
// The meadow has no region: what its two steps teach is written out, a part of the level of the last country.
const FEAST_XP = Math.round(xpToNext(198) * 0.15);
const gift = (land, gold) => ({ gold, xp: 20, item: land + '.material', count: 2 });

export const FETE_QUESTS = [
  step(1, 'appel.town', 'appel.town.folk1', 'Le premier carton', 'Machin-sur-Chose. Séraphine, sur la place, essore un drap.', {
    offer: ['Séraphine essore un drap. Elle l\'essore encore, bien après qu\'il n\'y ait plus d\'eau.',
      '"Violette m\'a demandé ce que c\'est, un anniversaire. J\'ai dit : un gâteau. Elle a demandé à quoi ça sert. Je n\'ai pas su."',
      '"Elle en a onze de retard. Allez demander à Hilaire et à Louison, à Chez-Truc, comment on fait. Eux, ils en ont eu. Il y a longtemps."'],
    reminder: 'Demander à Hilaire et à Louison, à Chez-Truc, ce que c\'est qu\'un anniversaire.',
    hears: {
      'appel.hamlet.folk1': ['"Un gâteau", dit Hilaire. "Avec des bougies, autant que d\'années. Il ne faut pas en oublier une, ça se voit tout de suite."'],
      'appel.hamlet.folk0': ['"Des gens", dit Louison. "Surtout des gens. Le gâteau, on l\'oublie. Ceux qui sont venus, on les compte encore à soixante ans."'],
    },
    needs: [heard(1, 'appel.hamlet.folk1', 'Gâteau expliqué par Hilaire'), heard(1, 'appel.hamlet.folk0', 'Invités expliqués par Louison')],
    prompt: ['Violette a un carton, un crayon, et la langue au coin de la bouche. Elle a écrit son nom quatorze fois pour s\'entraîner.',
      '"Maman dit qu\'on invite ceux qu\'on connaît. Je ne connais personne : rien ne pouvait venir. Vous, vous connaissez des gens ?"',
      'Elle vous montre le carton. "Qu\'est-ce qu\'on écrit dessus ?"'],
    options: [
      { value: 'simple', label: '"Venez. C\'est à quatre heures."', reward: { gold: 360, xp: 20, item: 'elixir', count: 1 },
        line: ['Violette écrit en tirant la langue. "Quatre heures de quoi ?" De l\'après-midi. "Ah. Il faut le dire. Je ne veux pas qu\'ils viennent la nuit."'],
        after: 'Violette recopie ses cartons. Le quatorzième a un pâté. Elle dit que c\'est pour celui qui n\'aime pas quand c\'est trop propre.' },
      { value: 'name', label: '"Violette vous invite. Violette, c\'est moi."', reward: { gold: 360, xp: 20, item: 'elixir', count: 1 },
        line: ['Elle écrit son nom en très grand, et tout le reste en très petit. "Comme ça, ils sauront qui crier", dit-elle.'],
        after: 'Violette recopie ses cartons. Sur chacun, elle écrit son nom, puis elle le regarde un moment.' },
      { value: 'oblige', label: '"Cadeaux obligatoires."', wrong: 'Violette barre, avec application. "Si c\'est obligatoire, ce n\'est pas un cadeau. C\'est un loyer."' },
    ] }),

  step(2, 'mimic.hamlet', 'mimic.hamlet.folk1', 'Quinze chaises à peu près', 'Les À-Peu-Près, à Encore-Presque. Monsieur Untel, sur la place.', {
    recall: [{ when: { chose: { 'fete.tale1': ['name'] } }, text: '"Violette, c\'est moi", lit Monsieur Untel. "C\'est la phrase la plus originale qu\'on m\'ait envoyée."' }],
    offer: ['Monsieur Untel lit le carton deux fois, puis le recopie sur un autre carton, pour être sûr.',
      '"Une invitation. Elle n\'en avait jamais reçu. Jusqu\'ici, c\'est elle qui préparait." Il baisse la voix et regarde le sol.',
      '"Elle veut bien venir. Mais pas les mains vides : elle apportera des chaises. Elle n\'en a vu qu\'une, une fois. Montrez-lui, vous. Moi, je n\'ai jamais su ce qu\'on fait avec."'],
    reminder: 'Apprendre à la terre des À-Peu-Près ce qu\'est une chaise.',
    brew: [
      { prompt: ['Monsieur Untel tient une chaise par un pied, à l\'envers. "Comment on lui apprend ?"'], options: [
        { value: 'draw', label: 'Lui en dessiner une', said: 'Elle recopie le dessin. Une très belle chaise, toute plate, qui se glisse sous les portes.', wrong: 'Les invités s\'assiéraient sur du papier. On recommence.' },
        { value: 'sit', label: 'Vous asseoir dessus', said: 'Vous vous asseyez. La terre, sous vous, se tait. Elle regarde vos genoux, puis le dossier, puis vos genoux.' },
        { value: 'tell', label: 'Lui expliquer à quoi ça sert', said: 'Vous parlez longtemps. Elle écoute. Elle fabrique une très longue phrase avec un dossier.', wrong: 'On ne s\'assied pas sur une explication. On recommence.' },
      ] },
      { prompt: ['Quinze chaises sortent de terre, en rang. La quinzième a trois pieds et un œuf. Que lui dites-vous ?'], options: [
        { value: 'missing', label: '"Il manque un pied"', said: 'Elle vérifie. Elle ajoute un pied à chacune des quinze, et un de plus à la dernière, pour être tranquille.', wrong: 'Soixante-quatre pieds. On ne sait plus où poser les siens. On recommence.' },
        { value: 'thanks', label: '"Merci"', said: 'Il y a un silence. Puis les quinze chaises grincent ensemble, comme un chat qu\'on caresse.' },
      ] },
    ],
    needs: [],
    complete: ['Monsieur Untel s\'assied sur la quinzième. Elle tient. "C\'est la première fois qu\'on lui dit merci sans s\'en aller", dit-il.',
      '"Dites à la petite qu\'on viendra. À quatre heures. Avec des chaises, et un bonjour qu\'elle a appris exprès."'],
    after: '"Elles attendent près du puits, les quinze", dit Monsieur Untel. "Personne ne s\'assied. Elles sont pour la fête."', reward: gift('mimic', 320) }),

  step(3, 'lune.town', 'lune.town.folk0', 'Une bougie et pas une échelle', 'Belle-Étoile. Suzanne, devant sa table mise pour deux.', {
    offer: ['Suzanne retourne la deuxième assiette, l\'essuie, la repose.',
      '"Un anniversaire ! Désiré veut lui apporter une belle bougie." Elle ferme les yeux. "Il a déjà sorti l\'échelle."',
      '"La plus grosse étoile, qu\'il a dit. Ses yeux brillent. La dernière fois qu\'ils ont brillé comme ça, il a mis quarante ans. Réglez-moi ça."'],
    reminder: 'Désiré veut décrocher une étoile pour l\'anniversaire. Le raisonner, à Belle-Étoile.',
    needs: [],
    prompt: ['Désiré arrive, l\'échelle sur l\'épaule. "Onze ans de retard. On ne va pas lui faire une petite chose. Je monte, je décroche, je reviens."', 'Suzanne ne dit rien. Elle a une main posée sur un barreau.'],
    options: [
      { value: 'candle', label: 'Une bougie ordinaire, qu\'elle soufflera', reward: gift('lune', 330),
        line: ['Désiré regarde la bougie. Longtemps. "C\'est petit." "C\'est ça qui est bien", dit Suzanne. "Ça se voit de près."', 'Il pose l\'échelle contre le mur, et il ne la reprend pas.'],
        after: 'L\'échelle est restée contre le mur. Suzanne y pend ses torchons.' },
      { value: 'mirror', label: 'Une étoile dans un seau d\'eau', reward: gift('lune', 330),
        line: ['Vous posez un seau. Une étoile s\'y installe, sans qu\'on aille la chercher. Désiré est vexé : c\'est trop facile.', '"La petite pourra la regarder", dit Suzanne, "et personne ne sera parti."'],
        after: 'Désiré porte le seau à deux mains. Il marche très lentement, pour ne pas la renverser.' },
      { value: 'ladder', label: 'Qu\'il monte, mais vite', wrong: 'Suzanne ôte sa main du barreau et la met devant sa bouche. Non.' },
    ] }),

  step(4, 'cache.town', 'cache.town.folk0', 'Le paquet de Marceau', 'Tout-Près. Adèle, avec sa carte couverte de croix.', {
    offer: ['Adèle lit le carton, plié en quatre, puis le relit.',
      '"Marceau lui a fait un paquet. Il l\'a caché à Tu-Chauffes, exprès : un cadeau qu\'on n\'a pas cherché, ce n\'est pas un cadeau, qu\'il dit."',
      '"Il dit aussi qu\'elle ne sait pas jouer. Pour jouer, il faut pouvoir crier : trouvé, Untel. Allez le chercher la première fois. Elle regardera faire."'],
    reminder: 'Trouver le paquet que Marceau a caché à Tu-Chauffes. Plus on approche, plus c\'est chaud.',
    needs: [event('read:fete.cache.paquet', 'Paquet de Marceau déterré')],
    complete: ['Adèle entrouvre le papier. Dedans, un sifflet, neuf celui-là, et une carte : "Pour qu\'on sache toujours où tu es."',
      '"C\'est le mien", dit-elle. "Il a recopié le mien." Elle referme le paquet, très soigneusement, et le serre contre elle.'],
    after: '"Il a demandé si elle saurait compter jusqu\'à cent", dit Adèle. "Je lui ai dit qu\'elle avait onze ans. Il a dit : justement."', reward: gift('cache', 330) }),

  step(5, 'quai.town', 'quai.town.folk0', 'Le premier pont', 'Sur-le-Quai. Edmond, chef de gare, au bout du quai.', {
    offer: ['Edmond tient le carton à bout de bras, puis tout près.',
      '"Je les mettrai dans le train, tous. Toute la voie jusque chez elle. Seulement, il y a une rivière avant Machin-sur-Chose, et la voie s\'arrête au bord."',
      '"Constance sait dessiner quarante ponts. Elle n\'en a jamais posé un. Allez lui en demander un pour la petite. Et choisissez bien : un pont, il lui faut deux bords."'],
    reminder: 'Demander un pont à Constance, à Côté-Fenêtre, puis choisir avec Edmond.',
    hears: {
      'quai.hamlet.folk0': ['Constance n\'a pas levé la tête. Elle a déjà sorti la règle. "Un pont pour un anniversaire. Personne ne m\'a jamais demandé un pont pour quelque chose d\'aussi bien."'],
    },
    needs: [heard(5, 'quai.hamlet.folk0', 'Constance prévenue du pont')],
    prompt: ['Edmond étale les dessins sur le banc. Il y en a quarante et un. Le dernier est tout petit.', '"Lequel ?" demande-t-il.'],
    options: [
      { value: 'stone', label: 'Le pont de pierre, à trois arches', reward: gift('quai', 340),
        line: ['"Il durera plus longtemps qu\'elle", dit Edmond. Il a l\'air d\'y penser, et de ne pas aimer. Puis : "Tant mieux. Elle s\'en servira."'],
        after: 'Edmond mesure la rivière avec une ficelle. Il dit que c\'est pour le service.' },
      { value: 'bench', label: 'Les planches, avec un banc au milieu', reward: gift('quai', 340),
        line: ['"Un banc au milieu", dit Constance, qui est venue. "Pour attendre les autres sans avoir à choisir une rive." Edmond s\'assied sur le dessin, pour essayer.'],
        after: 'Edmond mesure la rivière avec une ficelle. Il dit que le banc sera côté soleil.' },
      { value: 'bare', label: 'Sans parapet, il sera fini plus vite', wrong: 'Edmond replie le dessin sans un mot. Puis il en dit un : "Non."' },
    ] }),

  step(6, 'murmure.town', 'murmure.town.folk0', 'Une voix pour Violette', 'Plus-Bas. Marius, avec son tambour sous l\'édredon.', {
    offer: ['Marius lit le carton. Il ouvre la bouche, la referme, et regarde vers l\'est, où sa fille fait la grasse matinée.',
      '"Je crierai les noms à mesure qu\'ils arrivent. C\'est mon métier." Il hésite. "Seulement, avec quelle voix ? On ne peut pas lui crier son nom comme le prix du lait."',
      '"Demandez à Jacinthe. Elle a parlé à Madeleine derrière le carreau pendant des années, et Madeleine s\'en souvient."'],
    reminder: 'Demander à Jacinthe, à Dort-Debout, comment on appelle quelqu\'un la première fois.',
    hears: {
      'murmure.hamlet.folk2': ['"Moi, quand je disais mes secrets, je parlais tout bas", dit Jacinthe. "Et après, je disais un truc très fort, pour qu\'elle sache que j\'étais là."'],
    },
    needs: [heard(6, 'murmure.hamlet.folk2', 'Secret de Jacinthe entendu')],
    prompt: ['Marius sort le tambour de sous l\'édredon. "Alors ? Comment je le dis, son nom ?"'],
    options: [
      { value: 'both', label: 'Une fois tout bas, une fois très fort', reward: gift('murmure', 340),
        line: ['"violette", dit Marius, comme on souffle sur une soupe. Puis : "VIOLETTE !" Les vitres tremblent. Au loin, un chien répond. Il s\'essuie les yeux avec le tambour.'],
        after: 'Marius répète dans sa boîte à voix. De temps en temps, il l\'ouvre pour vérifier que ça tient.' },
      { value: 'soft', label: 'Tout bas, pour ne pas la surprendre', wrong: 'Marius murmure. On n\'entend rien. "Onze ans qu\'elle n\'entend rien", dit-il. "Ça ne va pas recommencer avec moi."' },
      { value: 'loud', label: 'À pleine voix, tout de suite', wrong: 'Marius prend son élan, puis il se ravise. "La première fois qu\'on m\'a crié mon nom comme ça, je suis resté sous la table jusqu\'au dessert."' },
    ] }),

  step(7, 'rebours.town', 'rebours.town.folk0', 'Une pincée de s', 'Revenez-y, au fournil. Gaston, de la farine jusqu\'aux sourcils.', {
    offer: ['Gaston pose le carton sur la planche à pain, et le retourne avant de le lire, par habitude.',
      '"Un gâteau avec onze bougies. Louis apporte les œufs, moi la farine." Il se gratte le sourcil et y laisse une trace blanche.',
      '"Reste la recette de maman, avec sa tache : une pincée de s... Cette fois, on ne se dispute pas. Dites-nous comment on fait."'],
    reminder: 'Faire le gâteau avec Gaston et Louis, à Revenez-y.',
    brew: [
      { prompt: ['Louis est arrivé à reculons, les bras pleins d\'œufs. La farine est dans le saladier. "Alors, une pincée de quoi ?"'], options: [
        { value: 'salt', label: 'De sel', said: 'Gaston sourit trop vite. Louis regarde son frère.', wrong: 'Louis pose les œufs. "Tu as toujours dit sel. Toujours." On recommence.' },
        { value: 'sugar', label: 'De sucre', said: 'Louis sourit trop vite. Gaston regarde son frère.', wrong: 'Gaston s\'essuie les mains. "Tu as toujours dit sucre. Toujours." On recommence.' },
        { value: 'both', label: 'Une pincée de chaque', said: 'Chacun met la sienne, sans regarder celle de l\'autre.' },
      ] },
      { prompt: ['La pâte est prête. Qui la met au four ?'], options: [
        { value: 'one', label: 'Gaston, c\'est lui le boulanger', said: 'Gaston ouvre la porte du four. Louis ne dit rien.', wrong: 'Le gâteau sort plat d\'un côté : celui qu\'on n\'a pas laissé faire. On recommence.' },
        { value: 'two', label: 'Les deux, chacun un bout de la pelle', said: 'La pelle penche, puis se redresse. Ils se cognent les coudes. Ils ne s\'excusent pas : ils rient.' },
      ] },
      { prompt: ['La minuterie tourne à l\'envers, comme tout ici. Comment savoir quand le sortir ?'], options: [
        { value: 'clock', label: 'Regarder la minuterie', said: 'Elle remonte vers zéro, et continue au-delà.', wrong: 'Le gâteau redevient pâte, puis œufs. Louis en rattrape deux au vol. On recommence.' },
        { value: 'sunday', label: 'Attendre l\'odeur du dimanche', said: 'Vers trois heures, cela sent le dimanche. Ils ouvrent la porte ensemble, sans s\'être consultés.' },
      ] },
    ],
    needs: [],
    complete: ['Le gâteau tient droit. Il est doré d\'un côté, et un peu plus doré du côté où Louis tenait la pelle.',
      '"Onze bougies", dit Gaston. "Elles tiennent ? On vérifie." Ils les plantent, les retirent et les replantent, sans s\'en rendre compte.'],
    after: '"Le gâteau est sous la cloche", dit Gaston. "Louis le regarde. Moi aussi. On ne le touche pas. On se surveille."', reward: gift('rebours', 340) }),

  step(8, 'housse.town', 'housse.town.folk0', 'La robe du jour même', 'Mise-de-Côté. Victorine, des épingles plein le revers.', {
    offer: ['Victorine a déjà des épingles entre les lèvres et du jaune sur les genoux.',
      '"Je lui fais une robe. Une neuve, cousue dans du vieux : ça s\'use mieux."',
      '"Il me manque un bouton. Prenez ce vieux drap de housse et troquez-le, de porte en porte, contre quelque chose qui ferme bien."'],
    reminder: 'Troquer le vieux drap, de porte en porte, jusqu\'à obtenir un bouton. Chez Germain, puis à Pas-Encore.',
    swap: {
      start: 'drap', end: 'bouton',
      things: { drap: 'un vieux drap de housse', ficelle: 'une ficelle solide', ruban: 'un ruban de bal', bouton: 'un bouton de nacre' },
      deals: {
        'housse.town.folk1': { wants: 'drap', gives: 'ficelle', ask: 'Germain caresse ses housses neuves. "Il me manque un drap qui ait servi. Personne ne m\'en donne un. Vous en auriez ?"',
          line: 'Germain déplie le drap. Il y a une tache de café. Il la touche du bout du doigt. "C\'est vieux", dit-il, ému. Il vous donne une ficelle.' },
        'housse.hamlet.folk0': { wants: 'ficelle', gives: 'ruban', ask: '"Mes lacets ont tant servi que je les ai enfin cassés", dit Antonin, ravi. "Il me faudrait une ficelle."',
          line: 'Antonin lace son soulier avec la ficelle et marche exprès dans une flaque. Il vous donne le ruban du premier bal. "Il a attendu sept ans. Il n\'en veut plus."' },
        'housse.hamlet.folk1': { wants: 'ruban', gives: 'bouton', ask: '"Ce ruban-là, c\'est celui de maman", dit Lucie. "Je veux le porter, moi aussi. Aujourd\'hui. J\'ai un bouton pour vous."',
          line: 'Elle attache le ruban dans ses cheveux, de travers, et vous donne un bouton de nacre. "Il était sur la robe de grand-mère."' },
      },
      no: 'Ce n\'est pas ce que l\'on veut. On vous le rend, poliment.',
    },
    needs: [event('swap:fete.tale8', 'Bouton de nacre obtenu')],
    complete: ['Victorine coud le bouton au col, de travers. Elle regarde. Elle ne défait pas. "Comme ça", dit-elle.',
      '"Dites à la petite de la mettre le jour même. Pas pour les grandes occasions. Le jour où on la reçoit."'],
    after: '"La robe est prête", dit Victorine. "Je ne la mets pas de côté. Je la regarde, ça compte."', reward: gift('housse', 350) }),

  step(9, 'savoir.town', 'savoir.town.folk0', 'La question à apporter', 'Parce-Que. Gervais, à son établi de cordonnier.', {
    offer: ['Gervais lit le carton. Son regard glisse vers la porte, où Margot lit une étiquette qu\'elle s\'est inventée.',
      '"Margot dit que le plus beau cadeau, c\'est une question. Une vraie, que personne ne sache."',
      '"Je ne peux plus vous la souffler. Allez lui demander, à Va-Savoir."'],
    reminder: 'Demander à Margot, à Va-Savoir, quelle question apporter.',
    hears: {
      'savoir.hamlet.folk1': ['Margot réfléchit longtemps. "Une question que personne ne sait, on la trouve en la posant à quelqu\'un qu\'on ne connaît pas encore."'],
    },
    needs: [heard(9, 'savoir.hamlet.folk1', 'Margot consultée')],
    prompt: ['Margot a trois questions sur trois bouts de papier. Elle vous les lit. "Laquelle on lui apporte ?"'],
    options: [
      { value: 'called', label: '"Ça fait quoi, la première fois ?"', reward: gift('savoir', 350),
        line: ['"Qu\'est-ce que ça fait, la première fois qu\'on t\'appelle ?" Margot plie le papier très petit. "Celle-là, il n\'y a qu\'elle qui sache. Et elle ne le sait pas encore."'],
        after: 'Gervais s\'interroge à voix haute sur la question. Il n\'a pas de réponse. Il est enchanté.' },
      { value: 'before', label: '"Et avant qu\'on te nomme ?"', reward: gift('savoir', 350),
        line: ['"Qui étais-tu avant qu\'on te nomme ?" "On ira voir", dit Gervais. Margot hoche la tête. Ils ne sauront jamais où.'],
        after: 'Gervais cherche où aller voir. Il a mis deux souliers dépareillés.' },
      { value: 'sum', label: '"Combien font sept fois huit ?"', wrong: '"Cinquante-six", dit Gervais avant la fin. Il met la main sur sa bouche. "Pardon. Celle-là, elle est restée."' },
    ] }),

  step(10, 'bravo.town', 'bravo.town.folk0', 'Le droit de perdre', 'Bien-Joué. Arsène, devant sa boîte de petits chevaux.', {
    offer: ['Arsène pose la boîte sur ses genoux et lit le carton par-dessus.',
      '"Fanny jouera avec elle. Elle dit que la petite ne sait pas perdre : on n\'a jamais pu l\'appeler pour jouer."',
      '"Montrez-lui, vous. Perdre, ça s\'apprend. Moi, j\'ai mis six ans à le réapprendre à Fanny."'],
    reminder: 'Faire une partie de petits chevaux avec Fanny, à Bien-Joué, pour montrer comment on perd.',
    brew: [
      { prompt: ['Arsène a mis une poupée à la place de la petite, avec un col. Le dé tombe sur un. Que lui faites-vous faire ?'], options: [
        { value: 'move', label: 'Avancer d\'une case, c\'est tout', said: 'Une case. La poupée ne bronche pas. Fanny, qui est venue, hausse les épaules : c\'est la vie.' },
        { value: 'again', label: 'Relancer, c\'est son premier tour', said: 'Arsène ferme les yeux.', wrong: 'Fanny pose le doigt sur le dé. "Ah non. On ne relance pas. Après, ce n\'est plus un jeu, c\'est une fête." On recommence.' },
      ] },
      { prompt: ['Le cheval de Fanny est à une case du sien. Elle fait un un, justement.'], options: [
        { value: 'eat', label: 'Le prendre, sans pitié', said: 'Le cheval jaune retourne à l\'écurie. Fanny crie. Elle recrie, pour le plaisir.' },
        { value: 'spare', label: 'Le laisser tranquille', said: 'Fanny attend. Elle regarde la poupée.', wrong: '"Tu me laisses gagner", dit Fanny d\'une voix froide. "Ça ne compte pas. Ça ne compte jamais." On recommence.' },
      ] },
      { prompt: ['La poupée a perdu. Que dit-on à la perdante ?'], options: [
        { value: 'praise', label: '"Tu as très bien joué"', said: 'Fanny lève un sourcil.', wrong: '"Elle a fait n\'importe quoi", dit Fanny. "On ne lui ment pas. Le pays où tout le monde gagne, on en sort." On recommence.' },
        { value: 'revenge', label: '"La revanche ?"', said: 'Fanny redresse la poupée et remet les pions. "Ça, c\'est bien", dit-elle. "Ça, c\'est très bien."' },
      ] },
    ],
    needs: [],
    complete: ['Arsène ferme la boîte. "Elle viendra avec. Et les allumettes, pour compter les parties."',
      'Fanny a déjà mis le sac sur son épaule. "Je vais gagner", dit-elle. Elle réfléchit. "Ou pas. C\'est ça qui est bien."'],
    after: '"Elle s\'entraîne à perdre avec moi", dit Arsène. "Je la laisse faire. Non : je ne la laisse rien faire."', reward: gift('bravo', 350) }),

  step(11, 'accord.town', 'accord.town.folk0', 'Avant ou après la soupe', 'Comme-Tu-Veux. Alphonsine, qui met le couvert.', {
    offer: ['Alphonsine lit le carton et met un couvert de plus, sans y penser.',
      '"Des bougies, c\'est bien. Mais on les allume avant la soupe." D\'à côté, une voix : "Après !" Elle ne bouge pas. Elle sourit dans sa cuillère.',
      '"Vous voyez le problème. Demandez à Thibaut, à Va-Pour. C\'est le seul qui soit neutre : il contredit tout le monde."'],
    reminder: 'Demander à Thibaut, à Va-Pour, quand allumer les bougies.',
    hears: {
      'accord.hamlet.folk0': ['"Pendant", dit Thibaut, sans avoir écouté la question. "Quoi qu\'ils disent, pendant. Il faut bien que quelqu\'un ne soit pas d\'accord."'],
    },
    needs: [heard(11, 'accord.hamlet.folk0', 'Thibaut contredit')],
    prompt: ['Alphonsine et Justin se font face de part et d\'autre de la soupière. "Tranchez", disent-ils en même temps, et ils s\'en veulent.'],
    options: [
      { value: 'before', label: 'Avant la soupe', reward: gift('accord', 360),
        line: ['"Ah !" dit Alphonsine. "Non", dit Justin, tranquillement, en se servant. "Non ?" "Non." Ils continuent jusqu\'à la nuit, ravis.'],
        after: 'On entend Justin, de dehors : "Après." On entend Alphonsine : "Tu l\'as déjà dit."' },
      { value: 'after', label: 'Après la soupe', reward: gift('accord', 360),
        line: ['"Ah !" dit Justin. Alphonsine le regarde longuement. "Menteur", dit-elle. Il n\'a rien dit de faux. Elle l\'appelle menteur quand même, pour le plaisir.'],
        after: 'On entend Alphonsine : "Avant, avant, avant." Elle met la soupière de côté pour avoir les mains libres.' },
      { value: 'during', label: 'Pendant', reward: gift('accord', 360),
        line: ['Un silence. Puis ils disent ensemble : "Ah non !" et se regardent, horrifiés d\'être d\'accord. Thibaut, prévenu, arrive en courant pour les départager.'],
        after: 'Les voisins ont ouvert leurs fenêtres. Quelqu\'un prend des paris sur la soupe.' },
    ] }),

  step(12, 'coque.town', 'coque.town.folk0', 'Onze noix', 'Tient-Bon. Basile, qui glisse un coussin sous tout.', {
    offer: ['Basile glisse un coussin sous le carton, par habitude, et le lit posé dessus.',
      '"Pour le gâteau, il faut des noix. Les miennes sont tombées à Rien-de-Grave, ce matin, pour la première fois."',
      '"Ramassez-en trois poignées. Lucien les cassera à la main. Des deux."'],
    reminder: 'Ramasser les trois poignées de noix, à Rien-de-Grave.',
    needs: [event('read:fete.coque.noix1', 'Noix près du banc'), event('read:fete.coque.noix2', 'Noix sous la haie'), event('read:fete.coque.noix3', 'Noix au bout du pré')],
    complete: ['Lucien casse la première de la main droite. Il regarde sa main droite, comme s\'il la découvrait.',
      '"Onze", dit Basile. Il les compte, puis les recompte. Il en donne onze et en garde une dans sa poche, sans dire pourquoi.'],
    after: '"Lucien en casse toute la soirée", dit Basile. "Je le laisse faire. J\'écoute."', reward: gift('coque', 360) }),

  step(13, 'seuil.town', 'seuil.town.folk0', 'Le Contretemps', 'Entrez-Donc. Romane, assise face à sa porte bleue.', {
    offer: ['Romane tient le carton contre la porte bleue, comme pour le lui montrer.',
      '"Les cartons partent. Ils n\'arrivent pas. Il y a une petite bête qui les prend au passage, sur le chemin de Courant-d\'Air : elle fait tout arriver en retard."',
      '"Je la connais. Elle a pris ma lettre, il y a cinq ans. Elle est pleine de montres. Arrêtez-la."'],
    reminder: 'Arrêter le Contretemps, à l\'est de Courant-d\'Air.',
    needs: [{ kind: 'defeated', id: 'fete.seuil.contretemps', label: 'Contretemps arrêté' }],
    complete: ['Les cartons retombent d\'un coup, et avec eux onze ans de retard : des excuses, des vœux, une dizaine de lettres, et un billet écrit de la main de Romane, qui disait oui, jamais parti.',
      'Romane le tient un moment. "Elle est revenue quand même", dit-elle. Elle glisse le billet dans sa poche.'],
    after: '"Le mien est parti", dit Romane, en montrant le carton. "Cette fois, je l\'ai porté jusqu\'à la route."', reward: gift('seuil', 370) }),

  step(14, 'craie.town', 'craie.town.folk1', 'Son nom à la craie', 'Toujours-Là. Anatole, une ardoise et un chiffon.', {
    offer: ['Anatole lit le carton, puis le relit, puis recommence, avec un beau sourire la troisième fois.',
      '"Violette. Je vais l\'écrire sur la grande ardoise, pour qu\'elle le voie en arrivant."',
      '"Seulement, elle s\'effacera. Je le sais. Je le sais très bien. Allez voir la grande ardoise, à Craie-Vive, et choisissez avec quoi j\'écris."'],
    reminder: 'Voir la grande ardoise à Craie-Vive, puis choisir avec Anatole.',
    needs: [event('read:fete.craie.ardoise', 'Grande ardoise examinée')],
    prompt: ['Anatole tient trois choses : un bâton de craie, un porte-plume et un clou.', '"Avec quoi ?"'],
    options: [
      { value: 'chalk', label: 'La craie : on la réécrira', reward: gift('craie', 370),
        line: ['Anatole écrit VIOLETTE, très droit. "Il pleuvra", dit-il. "Oui." "Alors je recommencerai." Il pose la craie bien en vue, pour ne pas la chercher.', '"Je le lui dirai quinze fois, si elle veut. La seizième, je ne promets rien."'],
        after: 'Le nom est sur la grande ardoise. Colombe le repasse quand il pleut.' },
      { value: 'ink', label: 'L\'encre, qui résiste un peu', reward: gift('craie', 370),
        line: ['Anatole écrit à l\'encre, avec des pleins et des déliés. Cela bave un peu sur le O. "C\'est un très beau O", dit-il. Il le regarde une minute, puis deux.', '"Je le lui dirai quinze fois, si elle veut. La seizième, je ne promets rien."'],
        after: 'Le O a un peu coulé. Anatole dit que c\'est une larme de l\'encrier, et il la laisse.' },
      { value: 'nail', label: 'Le clou, pour que ça reste', wrong: 'Colombe lui prend le clou des doigts. "Papa. Rien ne doit rester pour toujours. On a déjà essayé."' },
    ] }),

  step(15, 'franc.town', 'franc.town.folk0', 'Est-ce qu\'ils viendront ?', 'Pour-Tout-Vous-Dire. Clémence, devant sa lettre blanche.', {
    offer: ['Clémence lit le carton, puis regarde derrière vous, comme si la petite y était.',
      '"Elle m\'a écrit. Elle demande si les autres vont venir, tous. Elle a dessiné quinze petits bonshommes, et elle en a barré un, pour voir."',
      '"Mon père peut mentir, maintenant. Il n\'en a pas envie. Parlez-lui. La réponse, il faut que ce soit lui qui l\'écrive."'],
    reminder: 'Demander à Armand, à Pour-Tout-Vous-Dire, quoi répondre à la petite.',
    hears: {
      'franc.town.folk1': ['Armand rabote. "Je peux lui dire oui. Je n\'en sais rien. Depuis que je peux mentir de nouveau, je compte mes phrases avant de les dire."'],
    },
    needs: [heard(15, 'franc.town.folk1', 'Armand interrogé')],
    prompt: ['Armand pose le rabot. Il sort une feuille et un crayon de charpentier. "Dites-moi quoi écrire."'],
    options: [
      { value: 'yes', label: '"Oui, tout le monde viendra."', wrong: 'Armand écrit Oui, s\'arrête, et regarde sa main. "La dernière fois que j\'ai dit que ça allait, il y avait quelqu\'un qui n\'allait pas."' },
      { value: 'wait', label: '"On verra bien."', wrong: 'Clémence froisse la feuille. "Elle en a vu onze ans, de \'on verra\'."' },
      { value: 'hope', label: '"J\'espère. Et moi, je viendrai."', reward: gift('franc', 380),
        line: ['Armand écrit lentement, puis relit. "C\'est vrai, ça", dit-il, étonné. "J\'ai écrit une chose vraie qui fait du bien."', 'Dessous, il ajoute : "Et si les autres ne viennent pas, on mangera leur part."'],
        after: 'Clémence a mis la lettre dans son corsage pour le voyage. Elle dit qu\'on verra bien si elle arrive en bon état.' },
      { value: 'house', label: '"Ta mère ne bougera pas."', reward: gift('franc', 380),
        line: ['Armand écrit, puis il souligne "ne bougera pas". "Ça, je peux le promettre", dit-il. "Sa mère, je la connais, elle est à sa fenêtre."'],
        after: 'Clémence a mis la lettre dans son corsage pour le voyage. Elle dit qu\'on verra bien si elle arrive en bon état.' },
    ] }),

  step(16, 'fete.pre', 'fete.pre.seraphine', 'Une autre fois', 'Le Pré de Quatre-Heures, par le poteau au sud de Machin-sur-Chose.', {
    offer: ['La nappe est mise dans l\'herbe, avec quinze couverts. Il est quatre heures moins dix.',
      'Violette a mis la robe. Elle est assise tout au bout et ne bouge plus. À l\'autre bout, quelqu\'un est assis avec une petite valise.',
      '"Il dit une autre fois, depuis ce matin", dit Séraphine. "Les gens l\'entendent, et ils s\'arrêtent sur le chemin. Chassez-le, je vous en prie."'],
    reminder: 'Renvoyer l\'Empêchement, assis au bout de la nappe.',
    needs: [{ kind: 'defeated', id: 'fete.pre.empechement', label: 'Empêchement renvoyé' }],
    complete: ['La valise reste là, vide. Le reste de la bête est parti sur ses petites pattes, en disant qu\'il avait justement un rendez-vous.',
      'Sur le chemin, on entend des chaises qu\'on traîne.'], reward: { gold: 380, xp: FEAST_XP, item: 'elixir', count: 2 },
    after: 'La valise est toujours au bout de la nappe. Personne ne l\'ouvre. On sait ce qu\'elle contient : des raisons.' }),

  step(17, 'fete.pre', 'fete.pre.seraphine', 'Chacun son nom', 'Le Pré de Quatre-Heures, à la nappe.', {
    offer: ['Ils sont tous là, debout, avec leurs paquets. Ils ne savent pas où s\'asseoir : il n\'y a pas d\'étiquettes.',
      'Violette ne bouge pas. "Je ne sais pas qui est qui", dit-elle. "Je ne peux pas les appeler."',
      '"Soufflez-le-lui", dit Séraphine. "Montrez-lui qui a apporté quoi. Elle fera le reste."'],
    reminder: 'Aider Violette à appeler les quatorze invités par leur nom.',
    trial: { label: 'Appeler les invités', text: ['Violette regarde un paquet, puis les quatorze visages. Touchez la personne qui l\'a apporté : Violette dira son nom.', 'Si l\'on se trompe, personne ne se vexe. On reprend avec le même paquet.'] },
    needs: [event('trial:fete.tale17', 'Les quatorze noms appelés')],
    prompt: ['Violette a le gâteau devant elle. Onze bougies. Elle souffle tout d\'un coup, et un courant d\'air les éteint toutes à la fois, et tout le monde applaudit.',
      'Elle compte ses invités sur ses doigts, et elle en trouve un de plus : une carte, glissée sous le gâteau. Elle n\'est pas signée. Elle sent la fumée froide, et elle est très bien écrite.',
      '"Il dit : on ne m\'a pas invité. Joyeux anniversaire quand même." Violette vous regarde. "Qu\'est-ce qu\'on en fait ?"'],
    options: [
      { value: 'chair', label: 'Une chaise pour lui, l\'an prochain', reward: { gold: 900, xp: FEAST_XP, item: 'douzieme', count: 1 },
        line: ['Violette écrit un carton : "Pour vous. À quatre heures. L\'an prochain." Elle le met sous une pierre, au bord de l\'eau.', 'Dans l\'eau, quelqu\'un lit. Il ôte son chapeau, et il ne le remet pas.'],
        after: 'La quinzième chaise reste à sa place. Le mercredi, Violette la secoue, pour les feuilles.' },
      { value: 'cake', label: 'Lui porter sa part de gâteau', reward: { gold: 900, xp: FEAST_XP, item: 'douzieme', count: 1 },
        line: ['Violette coupe la plus grosse part, comme on fait pour les absents. Elle la pose sur une feuille, au bord de l\'eau.', 'Au matin, il n\'y a plus de gâteau. Sur la feuille, il y a une petite bougie qu\'on n\'avait pas mise.'],
        after: 'Violette met une part de côté chaque année, et la pose au bord de l\'eau. Elle dit que ça ne se perd pas.' },
      { value: 'box', label: 'La ranger avec les autres cadeaux', reward: { gold: 900, xp: FEAST_XP, item: 'douzieme', count: 1 },
        line: ['Violette range la carte dans la boîte aux cadeaux, entre le sifflet et le bouton de nacre. "C\'est un cadeau aussi", dit-elle. "Il a donné des mots."'],
        after: 'La boîte aux cadeaux est sur la fenêtre. La carte est sur le dessus. Elle sent toujours un peu la fumée.' },
    ],
    complete: [],
    then: [
      { when: { chose: { 'appel.turn': ['called'] } }, text: 'Quelqu\'un crie "Les Terres Appelées !" à une fenêtre, et quinze portes s\'ouvrent pour voir.' },
      { when: { chose: { 'appel.turn': ['supper'] } }, text: 'À quatre heures et demie, on crie "À table !" et tout le pays arrive, y compris le chien.' },
      { when: { chose: { 'appel.turn': ['violet'] } }, text: 'On porte le nom à deux, avait-elle dit. Ce soir-là, ils le portent à quinze.' },
      { when: { chose: { 'fete.tale11': ['before'] } }, text: 'Les bougies ont été allumées avant la soupe. Justin soutient encore que c\'était après.' },
      { when: { chose: { 'fete.tale11': ['after'] } }, text: 'Les bougies ont été allumées après la soupe. Alphonsine la trouve trop salée, Justin est d\'accord, et il n\'en revient pas.' },
      { when: { chose: { 'fete.tale11': ['during'] } }, text: 'Les bougies ont été allumées pendant la soupe. Il y a de la cire dedans. Tout le monde dit qu\'elle est très bonne, sauf Thibaut.' },
      { when: { chose: { 'fete.tale1': ['simple'] } }, text: 'Tout le monde est arrivé à quatre heures. Exactement. La consigne était claire.' },
      { when: { chose: { 'fete.tale1': ['name'] } }, text: 'Chacun est arrivé en disant "Violette", avant qu\'on le lui demande. Elle les a laissés le redire.' },
    ],
    echo: {
      'appel.town.folk1': {
        chair: ['"Elle met quinze couverts, maintenant", dit Séraphine. "Le quinzième, je l\'essuie moi-même."'],
        cake: ['"Il y a une part qui manque chaque année", dit Séraphine. "Je fais semblant de ne pas compter."'],
        box: ['"Elle relit la carte le soir", dit Séraphine. "Elle dit que c\'est quelqu\'un qui n\'ose pas."'],
      },
      'mimic.hamlet.folk1': {
        chair: ['"Elle a fait une seizième chaise", dit Monsieur Untel. "À quatre pieds. Elle apprend."'],
        cake: ['"Elle a gardé une miette", dit Monsieur Untel. "Elle la recopie. Il y en a des centaines, maintenant."'],
        box: ['"Elle a recopié la carte", dit Monsieur Untel. "Et signé à la place de l\'autre."'],
      },
      'bravo.hamlet.folk1': {
        chair: ['"Elle joue avec moi le mercredi", dit Fanny. "Elle perd. Elle est nulle. C\'est bien."'],
        cake: ['"Elle a perdu trois fois de suite", dit Fanny. "Elle a réclamé la revanche quatre fois."'],
        box: ['"Elle a dit qu\'elle me gardait un dessin dans sa boîte", dit Fanny. "Moi aussi, j\'en ai une, maintenant."'],
      },
    } }),
];

// --- The guests, the meadow and what walks on it ---------------------------------------------------
// One person from each country but hers, in the order of the road. `like`: who they are at home, so that they
// are dressed the same. `present`: what Violette looks at when she wants their name.
export const GUESTS = [
  { key: 'mimic', name: 'Monsieur Untel', like: 'mimic.hamlet.folk1', art: 'orren', present: 'quinze chaises, dont une qui grince de plaisir', said: '"Bonjour", dit Monsieur Untel. Il l\'a répété tout le long du chemin.', called: 'Violette regarde les chaises. "Monsieur Untel !" Il ôte son chapeau, et il y en a un autre dessous, tout neuf.' },
  { key: 'lune', name: 'Suzanne', like: 'lune.town.folk0', art: 'mira', present: 'une petite lumière qu\'on n\'a pas décrochée du ciel', said: 'Suzanne tient la lumière dans ses mains, pour la mettre à l\'abri du vent.', called: '"Suzanne !" La dame à la robe à pois se retourne très vite, comme si on l\'avait invitée à danser.' },
  { key: 'cache', name: 'Adèle', like: 'cache.town.folk0', art: 'mira', present: 'un paquet avec un sifflet dedans', said: 'Adèle tient le paquet derrière son dos. On le voit très bien.', called: '"Adèle !" Adèle répond : "Trouvée." Puis elle rit, les yeux mouillés.' },
  { key: 'quai', name: 'Edmond', like: 'quai.town.folk0', art: 'orren', present: 'le dessin d\'un pont, roulé sous le bras', said: 'Edmond consulte sa montre. "Nous sommes à l\'heure", dit-il, comme une victoire.', called: '"Edmond !" Il salue, casquette à la main, comme on salue un train.' },
  { key: 'murmure', name: 'Marius', like: 'murmure.town.folk0', art: 'orren', present: 'un tambour sous un édredon', said: 'Marius répète les noms à voix basse, pour ne pas se tromper de voix.', called: '"Marius !" Il lève le tambour. "PRÉSENT !" dit-il. Deux oiseaux s\'en vont.' },
  { key: 'rebours', name: 'Gaston', like: 'rebours.town.folk0', art: 'orren', present: 'un gâteau au sel et au sucre', said: 'Gaston tient le gâteau de travers. Louis le redresse sans rien dire.', called: '"Gaston !" Il se retourne à reculons, par habitude, et manque de s\'asseoir sur le gâteau.' },
  { key: 'housse', name: 'Victorine', like: 'housse.town.folk0', art: 'mira', present: 'des épingles piquées au revers et du fil jaune aux doigts', said: 'Victorine vérifie le col de la petite. "De travers", dit-elle, contente.', called: '"Victorine !" Elle ôte une épingle de sa bouche pour répondre, et l\'oublie dans sa manche.' },
  { key: 'savoir', name: 'Margot', like: 'savoir.hamlet.folk1', art: 'bard', size: 0.85, present: 'une question pliée très petit', said: 'Margot a gardé sa question dans son poing tout le voyage.', called: '"Margot !" Elle déplie la question, et ne la pose pas encore.' },
  { key: 'bravo', name: 'Fanny', like: 'bravo.hamlet.folk1', art: 'bard', size: 0.85, present: 'une boîte de petits chevaux et un sac d\'allumettes', said: 'Fanny choisit déjà sa couleur.', called: '"Fanny !" Elle répond : "Jaune." Puis : "Non, à toi de choisir. C\'est ton anniversaire."' },
  { key: 'accord', name: 'Alphonsine', like: 'accord.town.folk0', art: 'mira', present: 'une salière, que personne ne lui a demandée', said: 'Alphonsine dit à Justin qu\'il s\'est assis sur le mauvais coussin. Il dit que non.', called: '"Alphonsine !" "Oui", dit-elle. Derrière elle, Justin dit "non", par principe.' },
  { key: 'coque', name: 'Lucien', like: 'coque.hamlet.folk1', art: 'bard', present: 'des noix cassées à la main', said: 'Lucien chante un peu, très grave, pour l\'entendre.', called: '"Lucien !" Il répond d\'une grosse voix d\'homme, et sursaute lui-même.' },
  { key: 'seuil', name: 'Romane', like: 'seuil.town.folk0', art: 'mira', present: 'un heurtoir, pour frapper avant d\'entrer', said: 'Romane frappe trois coups sur la table avant de s\'asseoir.', called: '"Romane !" Elle frappe trois coups en réponse.' },
  { key: 'craie', name: 'Anatole', like: 'craie.town.folk1', art: 'orren', present: 'une ardoise avec un nom dessus', said: 'Anatole tient l\'ardoise à bout de bras et la relit, à voix basse, de temps en temps.', called: '"Anatole !" Il la regarde, puis l\'ardoise, puis elle. "Oui, ma Violette", dit-il. Il s\'en souvient.' },
  { key: 'franc', name: 'Armand', like: 'franc.town.folk1', art: 'orren', present: 'une lettre où tout est vrai', said: 'Armand compte les chaises. "Quinze", dit-il. "Il n\'y aura pas de chaise vide. Je n\'en sais rien. J\'espère."', called: '"Armand !" Il lève la main avec le crayon. "Vrai", dit-il. "Je suis venu."' },
];
/** The order in which she looks at the presents. */
export const ORDER = [6, 0, 9, 3, 12, 1, 7, 13, 4, 10, 2, 11, 5, 8];
export const SEATS = [15, 21].flatMap(y => [21, 24, 27, 30, 33, 36, 39].map(x => [x, y]));
/** Where each one stands: the two sides of the cloth, in the order of GUESTS. */
export const seatOf = i => SEATS[i];

const TRIAL = 'fete.tale17';
const thing = (area, key, x, y, name, look, text, more = {}) => ({ id: `fete.${area}.${key}`, x, y, type: 'notice', glyph: '?', name, look: 'fete-' + look, text: [text].flat(), ...more });
const person = (area, key, x, y, name, like, art, text, more = {}) => ({ id: `fete.${area}.${key}`, x, y, type: 'townsfolk', glyph: 'N', name, like, art, text: [text].flat(), ...more });

// Objects and creatures the steps put in the countries: [area, entity].
const AROUND = [
  ['mimic.hamlet', thing('mimic', 'chaises', 34, 24, 'Quinze chaises à peu près', 'chaises', 'Quinze chaises en rang. La quinzième a quatre pieds. On voit qu\'elle en est fière.', { after: after(2) })],
  ['cache.hamlet', { id: 'fete.cache.paquet', x: 49, y: 33, type: 'notice', glyph: '?', name: 'Quelque chose sous la terre', look: 'buried', verb: 'Creuser :', buried: 'fete.tale4', after: asked(4), gone: after(4), text: ['Sous une motte, un paquet ficelé très serré, avec un nœud que seul un enfant de sept ans saurait faire.'] }],
  ['coque.hamlet', thing('coque', 'noix1', 14, 24, 'Des noix', 'noix', 'Une poignée de noix, tombées en rond, comme si elles attendaient.', { after: asked(12), gone: after(12), verb: 'Ramasser :' })],
  ['coque.hamlet', thing('coque', 'noix2', 68, 15, 'Des noix', 'noix', 'Sous la haie, des noix. L\'une est déjà fendue : on voit le cerneau, tout neuf.', { after: asked(12), gone: after(12), verb: 'Ramasser :' })],
  ['coque.hamlet', thing('coque', 'noix3', 49, 7, 'Des noix', 'noix', 'Au bout du pré, des noix, et une feuille qui a enfin jauni.', { after: asked(12), gone: after(12), verb: 'Ramasser :' })],
  ['craie.hamlet', thing('craie', 'ardoise', 46, 16, 'La grande ardoise', 'ardoise', 'Une ardoise grande comme une porte. On y lit, en petit : "Pensez à essuyer." Au-dessus, il reste toute la place.', { after: asked(14), gone: after(14) })],
  ['craie.hamlet', thing('craie', 'ardoise', 46, 16, 'La grande ardoise', 'ardoise', 'VIOLETTE, en grandes lettres très droites. En dessous, à la craie plus petite : "Elle a onze ans."', { after: after(14) })],
  ['appel.town', { id: 'fete.appel.pre', x: 30, y: 24, type: 'portal', glyph: '>', name: 'Le Pré de Quatre-Heures', to: 'fete.pre', tx: 30, ty: 37, after: after(15) }],
  ['seuil.hamlet', { id: 'fete.seuil.contretemps', x: 69, y: 23, type: 'enemy', glyph: 'G', name: 'Le Contretemps niv. 198', enemy: 'fete.contretemps', minor: { name: 'Le Contretemps', level: 198, brute: true, xp: 0, gold: 700 }, after: asked(13),
    says: ['Elle regarde ses montres, l\'une après l\'autre. Aucune n\'est à l\'heure. Elle a l\'air satisfaite.', '"Il y a un petit souci", dit-elle. "Revenez plus tard." Elle en a plein sa fourrure, des soucis.', '"Moi, j\'arrive toujours. Après." Elle serre une enveloppe contre elle.'] }],
];
export function layFete(world) { for (const [area, one] of AROUND) { const list = one.type === 'enemy' || one.type === 'portal' ? world[area].entities : (world[area].crew ??= []); list.push(one); } }

// --- The meadow ------------------------------------------------------------------------------------
export function buildParty() {
  const W = 60, H = 42, grid = value => Array.from({ length: H }, () => Array(W).fill(value)), tiles = grid(','), colors = grid('grass'), blocked = grid(false), flora = [];
  let key = 1; const plant = (kind, x, y, wide = 1.3) => { blocked[y][x] = true; flora.push({ x: x + 0.5, z: y + 0.5, kind, wide, key: key++, cells: [[x, y]] }); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    tiles[y][x] = (x * 5 + y * 3) % 13 ? ',' : '.';
    if (x < 4 || x > W - 5 || y < 4) blocked[y][x] = true;
    // The way up from the gate, trodden to the cloth.
    if (x >= 29 && x <= 31 && y > 23) { tiles[y][x] = ' '; colors[y][x] = 'sand'; }
  }
  for (let x = 3; x < W - 2; x += 3) plant(x % 2 ? 'oak' : 'birch', x, 2 + (x % 4 === 0 ? 1 : 0), 2.4);
  for (let y = 7; y < H - 3; y += 5) { plant(y % 2 ? 'oak' : 'birch', 3, y, 2.2); plant(y % 2 ? 'birch' : 'oak', W - 4, y + 1, 2.2); }
  for (const [kind, x, y] of [['bush', 10, 9], ['bush', 15, 6], ['bush', 46, 8], ['bush', 51, 14], ['bush', 9, 31], ['bush', 48, 33], ['rock', 12, 36], ['rock', 52, 28], ['bush', 22, 38], ['bush', 39, 37]]) plant(kind, x, y);
  const entities = [
    { id: 'fete.pre.out', x: 30, y: 40, type: 'portal', glyph: '<', name: 'Machin-sur-Chose', to: 'appel.town', tx: 30, ty: 23 },
    thing('pre', 'nappe', 30, 18, 'La nappe', 'nappe', 'Une nappe blanche dans l\'herbe, quinze assiettes, une soupière, et une cuillère de trop, qu\'on a laissée exprès.', { wide: 8 }),
    person('pre', 'violette', 17, 18, 'Violette, onze ans', 'appel.town.folk0', 'bard', 'Violette est assise au bout de la nappe. Elle compte les assiettes avec le doigt, et recommence.', { size: 0.8, gone: after(16) }),
    person('pre', 'violette', 17, 18, 'Violette, onze ans', 'appel.town.folk0', 'bard', ['Violette regarde un paquet, puis une personne, puis un autre paquet.', '"Est-ce que c\'est normal que ça tremble, dedans ?" Elle se tient la poitrine.'], { size: 0.8, after: after(16), gone: after(17) }),
    person('pre', 'violette', 17, 18, 'Violette', 'appel.town.folk0', 'bard', '"Tu reviendras l\'année prochaine ?" demande-t-elle. Elle a du gâteau jusque sur le nez. "Je te dirai à quelle heure."', { size: 0.8, after: after(17) }),
    person('pre', 'seraphine', 17, 23, 'Séraphine, lavandière', 'appel.town.folk1', 'mira', 'Séraphine plie une serviette, la déplie, la replie. "Pourvu qu\'il ne pleuve pas", dit-elle au ciel.'),
    { id: 'fete.pre.empechement', x: 43, y: 18, type: 'enemy', glyph: 'G', name: 'L\'Empêchement niv. 200', enemy: 'fete.empechement', minor: { name: 'L\'Empêchement', level: 200, brute: true, xp: 0, gold: 900 }, after: asked(16),
      says: ['Il a une valise sur les genoux et un billet de retour dans la main. "Une autre fois", dit-il, poliment.', '"Il y a de la lessive", dit-il. "Et un rhume qui court. Et le prix des œufs. On remettra."', '"Je ne dis pas non", dit-il. "Je dis pas maintenant. Ce n\'est pas pareil."'] },
    thing('pre', 'valise', 43, 18, 'La valise', 'valise', 'Une petite valise ouverte. Dedans : une excuse propre, deux excuses sales, et un calendrier où tous les jours sont barrés.', { after: after(16), gone: after(17) }),
    thing('pre', 'valise', 43, 18, 'La quinzième chaise', 'chaise', 'Une chaise vide, bien droite, avec un coussin. Elle attend quelqu\'un qui a l\'habitude d\'attendre.', { after: after(17) }),
    ...GUESTS.map((one, i) => person('pre', 'invite-' + one.key, ...seatOf(i), one.name, one.like, one.art, one.said, { ...(one.size ? { size: one.size } : {}), trial: TRIAL, after: after(16) })),
  ];
  return { id: 'fete.pre', name: 'Le Pré de Quatre-Heures', subtitle: 'Derrière Machin-sur-Chose', width: W, height: H, large: true, open: true, safe: true, overview: 30, plain: true, theme: 'appel', chapter: 'ONZE BOUGIES DE RETARD', levels: '199 à 200', entry: [30, 37], tiles, colors, blocked,
    entities: entities.filter(e => e.type === 'portal' || e.type === 'enemy'), crew: entities.filter(e => e.type !== 'portal' && e.type !== 'enemy'), flora,
    partAt: () => ({ name: 'Le Pré de Quatre-Heures', levels: '199 à 200' }), lightPoints: [[18, 12], [30, 12], [42, 12], [18, 26], [30, 26], [42, 26]].map(([x, y]) => ({ x, y, r: 10, power: 0.55, color: [1.6, 1.2, 0.75] })) };
}

/** What walks here, built on the creatures of the last country. */
export const feteEnemies = ENEMIES => ({
  'fete.contretemps': { ...ENEMIES['appel.foe0'], name: 'Le Contretemps', pattern: ['attack', 'bind', 'attack', 'tip', 'heavy', 'attack'], element: 'air' },
  'fete.empechement': { ...ENEMIES['appel.foe3'], name: 'L\'Empêchement', pattern: ['attack', 'tip', 'attack', 'heavy', 'gather', 'crush'], element: 'terre' },
});
export const FETE_BESTIARY = [
  { id: 'fete.contretemps', name: 'Le Contretemps', region: 'Le Pays grand ouvert', kind: 'Creature', text: 'Une petite bête ronde, pleine de montres qui retardent toutes d\'une manière différente. Il prend les lettres au passage et les rend quand ça ne sert plus. Il n\'est pas méchant. Il trouve qu\'on est toujours pressé.', tactic: 'Il vous retient, puis vous laisse un mot sur le bout de la langue : gardez au quatrième coup. Frappez fort juste après sa retenue.', weak: 'Terre' },
  { id: 'fete.empechement', name: 'L\'Empêchement', region: 'Le Pré de Quatre-Heures', kind: 'Creature', text: 'Assis au bout de toutes les fêtes, avec une valise de raisons. Chacun en a une et aucune n\'est fausse. C\'est pour cela qu\'il est si difficile à faire partir.', tactic: 'Il ne frappe pas toujours : en garde quand il a un mot à vous laisser, puis quand il ramasse ses forces avant d\'écraser.', weak: 'Feu' },
];

/** Between two steps: where one is awaited. Nothing before the first is done, nor once all is over. */
export function feteNext(game) {
  const { accepted, completed } = game.townQuests, quest = FETE_QUESTS.find(one => !completed.includes(one.id));
  return !quest || quest.tale === 1 || accepted.includes(quest.id) ? null : { name: FETE_NAME, step: quest.tale, of: FETE_QUESTS.length, where: quest.where };
}
