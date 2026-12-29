// Room events inside the generated expeditions. Every floor carries exactly
// one, and the kind rotates with the depth so a run always shows three
// different ones. The texts are written per region: an altar under the dykes
// does not speak like an altar in the ash foundries. Nothing here is saved
// beyond the id of a one-time event, which reuses the expedition's looted list.
import { FAR_REGIONS } from './regions/index.mjs';
export const DELVE_EVENT_KINDS = ['altar', 'peddler', 'trap', 'echo', 'shrine', 'coffer', 'brazier', 'oracle'];

export const PEDDLERS = [
  { name: 'Clet, colporteur de cordes', art: 'bard', text: [
    '"Des cordes, des lampes, un peu de sel. Ce que le fond prend, je le revends."',
    '"Je ne descends jamais plus bas que la deuxième salle. Vous devriez faire pareil."',
  ] },
  { name: 'Oda, marchande de lampes', art: 'bard', text: [
    '"Ma lampe tient une nuit entière. La vôtre tient peut-être jusqu\'au prochain coude."',
    '"Payez maintenant. Si vous remontez, je serai déjà repartie."',
  ] },
  { name: 'Bris, ferrailleur des profondeurs', art: 'bard', text: [
    '"J\'achète aux survivants, je vends aux curieux. Tout le monde y gagne, presque."',
    '"Les vrais trésors sont plus bas. Les vrais acheteurs aussi."',
  ] },
];

export const DELVE_EVENTS = {
  altar: {
    name: 'Autel des profondeurs',
    lines: {
      fen: [
        'Un bloc de pierre affleure sous le limon, cerné de trois encoches. La roue des marées y est gravée sans marteau.',
        'L\'eau monte dans les creux et redescend seule. Chaque passage laisse un filet plus clair.',
      ],
      peaks: [
        'Un socle de bronze brut se dresse entre deux filons. Une cloche minuscule pend à son bord.',
        'Le battant est fendu. La pierre garde la trace de mille frappes légères.',
      ],
      coast: [
        'Un autel de galets scellés par le sel porte une lentille de verre noircie.',
        'Une mèche y trempe encore, sèche depuis des années. La flamme manque, pas la promesse.',
      ],
      dunes: [
        'Un miroir fendu est enchâssé dans la roche. Son reflet montre un ciel qui n\'existe pas.',
        'Autour de lui, des coupelles de sel gardent la trace de doigts posés cent fois.',
      ],
      frost: [
        'Un bloc de glace claire enferme une graine et un petit bol de terre tiède.',
        'La glace ne fond pas. La terre, elle, est chaude sous la paume.',
      ],
      wild: [
        'Une souche ancienne sert d\'autel. Des noms sont gravés dans l\'écorce, presque effacés.',
        'Un anneau de mousse pousse autour de chaque nom. La forêt se souvient à sa manière.',
      ],
      ash: [
        'Un moule de pierre noire repose au centre, vide. Des gouttes de métal ont refroidi sur ses bords.',
        'Une clef de bronze est posée dans le creux, trop petite pour la serrure du fond.',
      ],
      veil: [
        'Une dalle de cristal porte trois encoches et un écho de voix qui ne vient de personne.',
        'Quand on approche la main, la pierre répète un mot différent à chaque personne.',
      ],
      moor: [
        'Une pierre basse est couchée dans l\'herbe, sa face tournée vers le vent du soir.',
        'Trois encoches marquent les saisons. La quatrième reste vide, comme un feu qu\'on n\'a pas encore allumé.',
      ],
    },
  },
  trap: {
    name: 'Dalle ancienne',
    lines: {
      fen: [
        'Une vanne de pierre repose sur un axe, à hauteur de cheville. Le limon cache les crampons.',
        'Le vieux mécanisme servait à retenir l\'eau, pas des hommes. Il ne fait pas la différence.',
      ],
      peaks: [
        'Des dalles de basalte sont posées en quinconce, serrées par des coins de cuivre.',
        'Chaque bloc porte une marque de mineur. Quelqu\'un comptait les passants.',
      ],
      coast: [
        'Un treuil de cale s\'arme sous une planche. Les cordes ont pourri, le contrepoids non.',
        'La marque du phare est peinte dessus : ce piège gardait une réserve, pas une tombe.',
      ],
      dunes: [
        'Une plaque de verre couvre un puits de sable. Le verre chante sous le pas.',
        'Les caravaniers posaient des pierres blanches pour prévenir. Il n\'en reste qu\'une.',
      ],
      frost: [
        'Des aiguilles de glace sont tendues entre deux parois, fines comme des aiguilles à coudre.',
        'Le froid les a rendues cassantes. Elles se brisent au bruit plus qu\'au contact.',
      ],
      wild: [
        'Des racines tendues en arceau bordent le passage. Elles se détendent quand le sol sonne creux.',
        'Le piège a été posé par des braconniers. La forêt l\'a recouvert de feuilles.',
      ],
      ash: [
        'Un pont de plaques de fonte couvre un fossé de scories. Les rivets sont neufs.',
        'La chaleur monte entre les plaques. Ce passage a été refait récemment.',
      ],
      veil: [
        'Des lames de verre sont suspendues à des fils tendus entre les arches. Le vent les fait chanter.',
        'Les fils sont raccordés à un livre ouvert posé sur un pupitre. Le poids d\'une page suffit.',
      ],
      moor: [
        'Une corde tendue entre deux pierres fait trembler l\'herbe rase. Le vent la tient en tension.',
        'Le piège ne blesse pas : il guide les pas vers un fossé de tourbe. Les bergers l\'utilisaient pour écarter les troupeaux.',
      ],
    },
  },
  echo: {
    name: 'Gravure effacée',
    lines: {
      fen: [
        'Ici, un éclusier notait les heures de chaque vanne et le nom de l\'enfant qui portait les clefs.',
        'La dernière page dit seulement : la marée n\'a jamais demandé de permission.',
      ],
      peaks: [
        'Un mineur avait gravé le nom de ses quatre fils. Trois sont revenus du fond.',
        'Sous les noms, une main plus maladroite a ajouté : nous sonnerons pour eux aussi.',
      ],
      coast: [
        'Une planche clouée porte les noms de sept marins et l\'heure de leur retour prévu.',
        'Sept heures sont écrites. Une seule a été barrée, d\'une main qui tremblait.',
      ],
      dunes: [
        'Un cartographe avait dessiné une route inutile, faite pour perdre les pillards dans le sel.',
        'Une note en marge : une fausse piste sauve plus de vies qu\'un vrai puits.',
      ],
      frost: [
        'Une veilleuse y tenait le compte des hivers. Chaque ligne porte une date et un prénom.',
        'La dernière ligne est vide, avec la mention : le printemps n\'a pas eu lieu.',
      ],
      wild: [
        'Un enfant avait gravé son nom et celui de son arbre, côte à côte, avec un trait entre les deux.',
        'Le trait est plus profond que les lettres. Quelqu\'un a repassé dessus souvent.',
      ],
      ash: [
        'Un geôlier y gravait les noms des prisonniers qu\'il laissait sortir la nuit.',
        'La liste est plus longue que celle des murs. Il en manque toujours un à la fin.',
      ],
      veil: [
        'Un copiste avait écrit deux fois la même phrase, puis barré la seconde.',
        'Sous la rature : je ne veux pas oublier de l\'avoir dite.',
      ],
      moor: [
        'Une bergère y comptait les buttes où son feu avait dormi, une marque par saison.',
        'La dernière marque est entourée. En dessous : la route a changé, le feu a suivi.',
      ],
    },
  },
  shrine: {
    name: 'Sanctuaire d\'aura',
    lines: {
      fen: [
        'Une vasque de pierre retient une eau bleu sombre qui ne coule vers aucun canal.',
        'Un léger souffle d\'aura s\'élève dès qu\'on penche le front au-dessus du bord.',
      ],
      peaks: [
        'Un prisme de quartz perce la paroi, vibrant d\'un bourdonnement grave de cloche.',
        'La roche alentour est tiède, comme après le passage d\'un orage sec.',
      ],
      coast: [
        'Un bassin de sel cristallisé reflète une lueur verte de fanal sans aucune flamme.',
        'L\'air y sent le large et l\'orage ; l\'aura y répond aussitôt.',
      ],
      dunes: [
        'Un sablier de verre fondu tourne tout seul entre deux pierres dressées.',
        'Chaque grain qui tombe laisse dans les doigts une chaleur claire et vive.',
      ],
      frost: [
        'Une colonne de glace translucide abrite un noyau d\'étincelles bleues immobiles.',
        'Le froid mord la peau, mais la respiration devient plus ample et plus calme.',
      ],
      wild: [
        'Un creux de racine recueille une rosée claire qui luit dans l\'ombre des voûtes.',
        'La sève y bat lentement, comme un second cœur caché sous la mousse.',
      ],
      ash: [
        'Un creuset fissuré laisse filtrer une vapeur dorée qui ne brûle pas les mains.',
        'Les cendres autour tournoient en cercle dès qu\'un voyageur approche.',
      ],
      veil: [
        'Trois miroirs fendus encadrent un fil de lumière suspendu entre sol et voûte.',
        'Le reflet y semble plus calme et plus net que la salle elle-même.',
      ],
      moor: [
        'Une coupe de granit recueille la pluie filtrée par la tourbe et les racines.',
        'L\'eau y demeure claire malgré la boue ; on y sent passer le vent du haut.',
      ],
    },
  },
  coffer: {
    name: 'Coffre scellé',
    lines: {
      fen: [
        'Un coffret cerclé de laiton repose sur un pilotis, scellé par un anneau de cire bleue.',
        'Des pièces tintent dedans, mais le verrou grésille d\'une vieille garde d\'éclusier.',
      ],
      peaks: [
        'Une caisse de mineur porte trois rivets d\'argent et un sceau de cuivre encore chaud.',
        'Le cadenas cède vite au marteau, au risque de réveiller la charge qu\'il retient.',
      ],
      coast: [
        'Un coffre de quartier-maître est sanglé de fer rouillé et marqué d\'une ancre pâle.',
        'La serrure est prise dans un fil d\'aura salée qui claque au moindre choc.',
      ],
      dunes: [
        'Une malle de caravanier à fermoir d\'ambre repose à demi prise dans le sable fin.',
        'Un fil de verre tendu protège le couvercle contre les mains trop pressées.',
      ],
      frost: [
        'Un coffre de bois sombre est scellé par une serrure de givre bleu pâle.',
        'Le givre craque en promettant autant de métal utile que de morsure.',
      ],
      wild: [
        'Une cassette ferrée est ligotée de ronces sèches qui vibrent comme des cordes d\'arc.',
        'Sous l\'écorce, l\'or brille entre deux éclats de sève durcie.',
      ],
      ash: [
        'Un coffret de fonte porte encore la marque rouge d\'un contremaître des forges.',
        'Le métal du loquet reste tiède, gardé par une étincelle prête à jaillir.',
      ],
      veil: [
        'Un reliquaire de laiton fermé par un sceau d\'encre pâle bourdonne en silence.',
        'La serrure s\'ouvre volontiers à qui paie d\'un peu d\'aura, moins à la force.',
      ],
      moor: [
        'Une boîte de berger ferrée est calée sous une dalle, cerclée d\'un fil de cuivre.',
        'Le ressort du loquet est tendu à bloc ; on entend le poids du butin dedans.',
      ],
    },
  },
  brazier: {
    name: 'Brasero de fortune',
    lines: {
      fen: [
        'Une vasque de fer posée sur trois briques garde encore des braises sous la cendre.',
        'Quelqu\'un a séché son manteau ici avant de repartir plus bas dans les galeries.',
      ],
      peaks: [
        'Un brasero de veilleur fume doucement dans un recoin abrité des courants d\'air.',
        'Un tas de charbon sec attend à côté, prêt à ranimer la flamme pour un voyageur.',
      ],
      coast: [
        'Un fanal de pont fendu réchauffe encore un cercle de pierres autour de sa grille.',
        'L\'huile de lampe sent le pin et le sel ; la chaleur y tient bien l\'humidité.',
      ],
      dunes: [
        'Un foyer de terre cuite garde la braise vive sous une couche de sable chaud.',
        'La flamme basse chasse aussitôt le froid nocturne des citernes souterraines.',
      ],
      frost: [
        'Un petit poêle de fonte rayonne au milieu du givre, entouré de pierres sèches.',
        'L\'air redevient respirable à deux pas ; la fatigue lâche prise aussitôt.',
      ],
      wild: [
        'Un cercle de pierres noircies retient une braise rouge qui sent le chêne sec.',
        'Les ombres reculent d\'un pas dès qu\'on ravive le foyer de la pointe du pied.',
      ],
      ash: [
        'Un brasero d\'atelier brûle d\'une flamme calme, loin des coulées de scories.',
        'Les ouvriers y posaient autrefois leur bouilloire entre deux descentes.',
      ],
      veil: [
        'Une lampe de veille posée sur un trépied diffuse une lueur d\'ambre très stable.',
        'Ici, les voix des couloirs se taisent assez longtemps pour reprendre souffle.',
      ],
      moor: [
        'Un foyer de tourbe couve sous une cloche de terre percée de petits trous.',
        'La fumée douce réchauffe les mains et sèche la boue des bottes en un instant.',
      ],
    },
  },
  oracle: {
    name: 'Stèle d\'oracle',
    lines: {
      fen: [
        'Une borne inclinée porte des lignes de hauteur d\'eau et des conseils d\'arpenteur.',
        'Chaque encoche indique où le fond tient bon et où les pierres cachent un passage.',
      ],
      peaks: [
        'Une stèle de cuivre oxydé dresse le plan des veines et des salles basses.',
        'Un vieux signe de guilde promet une récompense à qui laisse une pièce en gage.',
      ],
      coast: [
        'Un cadran de marée gravé dans l\'ardoise note les courants des cavernes noyées.',
        'En marge, une main sûre a tracé l\'emplacement d\'un filon oublié par les pillards.',
      ],
      dunes: [
        'Un obélisque court porte une rose des vents et trois maximes de guide du sel.',
        'Les lettres luisent faiblement quand on effleure la pierre du bout des doigts.',
      ],
      frost: [
        'Une tablette de schiste gravée indique le rythme des dégels et des courants d\'air.',
        'Sous le texte, une fente étroite recueille les pièces laissées par les éclaireurs.',
      ],
      wild: [
        'Une pierre couverte de lichens porte des marques de pisteurs gravées très profond.',
        'En suivant les traits du doigt, on devine les détours et les caches du sous-sol.',
      ],
      ash: [
        'Une plaque de fonte gravée répertorie les anciens couloirs de ventilation des forges.',
        'Une niche creusée à sa base conserve encore des éclats de matière précieuse.',
      ],
      veil: [
        'Un pupitre de pierre tient un feuillet gravé dont les mots changent selon l\'angle.',
        'À la seconde lecture, les couloirs de l\'étage paraissent soudain moins confus.',
      ],
      moor: [
        'Une pierre dressée porte des repères de bergers orientés vers les quatre vents.',
        'Les notes gravées montrent comment éviter les pièges et tirer parti du terrain.',
      ],
    },
  },
};

for (const { story, delve } of FAR_REGIONS) {
  for (const kind of ['altar', 'trap', 'echo']) DELVE_EVENTS[kind].lines[story.id] = delve[kind];
}

export function delveEvent(regionId, depth, seed) {
  const kinds = DELVE_EVENT_KINDS;
  const kind = kinds[(depth - 1 + (seed % kinds.length)) % kinds.length];
  if (kind === 'peddler') {
    const peddler = PEDDLERS[Math.floor(seed / kinds.length + depth) % PEDDLERS.length];
    return { kind, name: peddler.name, text: peddler.text, art: peddler.art };
  }
  const base = DELVE_EVENTS[kind], lines = base.lines[regionId] || base.lines.fen;
  return { kind, name: base.name, text: lines, art: kind === 'echo' || kind === 'oracle' ? 'elder' : null };
}
