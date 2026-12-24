// What a creature strikes with. The rhythm of a fight stays in its pattern; here each
// blow gets the name and the gesture of the body that gives it.
// body: [plain blow, another one, heavy blow, crushing blow]
const BODIES = {
  gueule: ['Morsure', 'Coup de patte', 'Gueule grande ouverte', 'Mâchoire qui se ferme'],
  griffes: ['Coup de griffe', 'Feulement et morsure', 'Bond, toutes griffes dehors', 'De tout son poids'],
  pinces: ['Coup de pince', 'Pas de côté, puis pince', 'Grande pince', 'Les deux pinces à la fois'],
  bec: ['Coup de bec', 'Coup d\'aile', 'Piqué', 'Chute, bec en avant'],
  dard: ['Piqûre', 'Coup de patte', 'Dard dressé', 'Dard planté jusqu\'au bout'],
  cornes: ['Coup de tête', 'Ruade', 'Charge', 'Charge depuis le fond du pré'],
  sabots: ['Ruade', 'Coup d\'épaule', 'Deux sabots en arrière', 'Il s\'assied sur vous'],
  groin: ['Coup de groin', 'Bousculade', 'Charge en grognant', 'Roulé-boulé'],
  crocs: ['Grignotage', 'Bond', 'Grosse bouchée', 'Bouchée du siècle'],
  ventouse: ['Succion', 'Coup de queue', 'Ventouse énorme', 'Étreinte molle'],
  maillet: ['Coup de maillet', 'Coup de manche', 'Maillet levé', 'Le maillet des grands jours'],
  lame: ['Coup d\'estoc', 'Revers', 'Taille à deux mains', 'Lame levée très haut'],
  lance: ['Coup de hallebarde', 'Coup de hampe', 'Hallebarde levée', 'Assaut au pas de course'],
  outil: ['Coup d\'outil', 'Coup de coude', 'L\'outil par le manche, à deux mains', 'La caisse à outils entière'],
  cles: ['Trousseau en pleine figure', 'Coup de porte', 'La grosse clé', 'Double tour'],
  noye: ['Main glacée', 'Gifle de vase', 'Étreinte du fond', 'Tout le poids de l\'eau'],
  ombre: ['Frôlement', 'Doigts d\'ombre', 'L\'ombre se lève', 'La nuit tombe, sur vous'],
  esprit: ['Caresse froide', 'Un souvenir jeté au visage', 'Le cri', 'Le silence d\'après'],
  pierre: ['Coup de poing de pierre', 'Coup d\'épaule', 'Deux poings levés', 'Il tombe en avant, exprès'],
  racine: ['Coup de branche', 'Fouet de ronces', 'Racines sous vos pieds', 'L\'arbre entier'],
  champi: ['Coup de chapeau', 'Pied de bolet', 'Gros coup de chapeau', 'Le grand chapeau se rabat'],
  flamme: ['Langue de feu', 'Coup de tison', 'Gerbe de scories', 'La porte du four s\'ouvre'],
  vapeur: ['Jet bouillant', 'Coup de couvercle', 'Grande vapeur', 'La soupape saute'],
  rouage: ['Coup de piston', 'Bras qui se détend', 'Ressort tendu à fond', 'Toute la machine, d\'un coup'],
  heure: ['Coup d\'aiguille', 'Tic, puis tac', 'L\'heure sonne', 'Les douze coups'],
  papier: ['Coupure de papier', 'Coup de reliure', 'Tome entier', 'L\'édition complète, reliée cuir'],
  encre: ['Éclaboussure d\'encre', 'Trait de plume', 'Gros pâté', 'La bouteille entière'],
  couture: ['Coup d\'aiguille', 'Coup de mètre', 'Grands ciseaux', 'Coupe au patron'],
  laine: ['Boule de laine', 'Coup de patte molle', 'Bond pelucheux', 'Étouffement au coussin'],
  table: ['Coup de fourchette', 'Assiette volante', 'Coup de louche', 'Le plat de résistance'],
  sucre: ['Éclat de caramel', 'Gifle collante', 'Étage qui s\'écroule', 'Toute la pièce montée'],
  verre: ['Éclat de verre', 'Reflet coupant', 'Pluie d\'éclats', 'Le miroir entier'],
  royal: ['Coup de sceptre', 'Revers de manche', 'Édit royal', 'Le trône, lancé'],
  feuilles: ['Coup de râteau', 'Feuilles au visage', 'Bourrasque', 'Tout l\'automne d\'un coup'],
  glace: ['Éclat de glace', 'Main gelée', 'Boule de neige, avec une pierre', 'Avalanche'],
  mer: ['Coup de gaffe', 'Coup de cordage', 'Lame de travers', 'L\'ancre'],
  gueux: ['Coup de poing', 'Croc-en-jambe', 'Grand coup de bâton', 'Tout ce qu\'il a sous la main'],
  bave: ['Coup de coquille', 'Coup de tête', 'Il rentre et il roule', 'Il se laisse tomber'],
  poisson: ['Coup de queue', 'Gifle humide', 'Saut hors de l\'eau', 'Plat du ventre'],
  graine: ['Coup de rostre', 'Coup de sac', 'Charge du grenier', 'Une récolte entière'],
};
const WHICH = [
  [/charançon/i, 'graine'], [/crabe|calfat/i, 'pinces'], [/scorpion|moustique/i, 'dard'], [/araignée/i, 'dard'], [/corbeau|vautour|poule|oie|hibou/i, 'bec'],
  [/bouc|cerf|biche/i, 'cornes'], [/âne/i, 'sabots'], [/sanglier|cochon|truie/i, 'groin'], [/chat|ours|lionne/i, 'griffes'], [/lapin|souris|taupe|hérisson|rongeur|fourmi|mite|ver des/i, 'crocs'],
  [/loup|louve|chien|dragon|salamandre/i, 'gueule'], [/sangsue|grenouille/i, 'ventouse'], [/escargot|tortue/i, 'bave'], [/carpe/i, 'poisson'],
  [/ciseaux|patron|vendeuse|essayeur|robe|mannequin|machine de nuit/i, 'couture'], [/pelote|laine/i, 'laine'],
  [/livre|index|bibliothécaire|relieur|édition/i, 'papier'], [/copiste|correcteur|prote|rature|plume folle|tache|point final|portraitiste/i, 'encre'],
  [/minute|remonteur|carillon|maire|matelot de demain|capitaine d'hier/i, 'heure'], [/automate|souffleur|mécanique/i, 'rouage'],
  [/théière|flan/i, 'vapeur'], [/pièce montée|bonhomme de pâte/i, 'sucre'], [/couteau|cheffe|maître d'hôtel|convive|tablée/i, 'table'],
  [/geôlier|porte-clés|éclusier/i, 'cles'], [/marteleur|contremaître|mineur|colosse|fondeur/i, 'maillet'], [/armure|gardien de cendre|chevalier/i, 'lame'], [/garde du|guetteur/i, 'lance'],
  [/fossoyeur|épouvantail|régisseur|jardinier|peseur|conservateur|plongeur/i, 'outil'], [/ratisseur|feuilles|saison/i, 'feuilles'],
  [/bolet|chapeau|spores|mycélium|dormeur bleu/i, 'champi'], [/ronce|souche|écorce|arbre/i, 'racine'], [/berger|sphinx/i, 'pierre'],
  [/noyé|citernes|vannes|lagon/i, 'noye'], [/marin|amiral|quartier|proue|amarreur|pêcheur/i, 'mer'], [/bonhomme de l'hiver|immobile|celui qui tient/i, 'glace'],
  [/éclat|mirage|prince|reflets/i, 'verre'], [/roi|reine|trône|courtisan|dame/i, 'royal'], [/ombre|reflet|personne/i, 'ombre'], [/souvenir|écho|lanterne|errant|alban|public/i, 'esprit'], [/veilleur|desséché/i, 'flamme'],
];
export const bodyOf = (id, name) => WHICH.find(([word]) => word.test(name))?.[1] || 'gueux';
// The blows that are more than a blow keep their own trick, told by the element.
const TRICKS = {
  drain: { feu: 'Souffle qui aspire la braise', eau: 'Remous qui vide les poches', terre: 'Racines qui boivent', air: 'Aspiration' },
  venom: { feu: 'Cendre toxique', eau: 'Eau croupie', terre: 'Spores et venin', air: 'Mauvais air' },
  sunder: { feu: 'Métal chauffé à blanc', eau: 'Rouille instantanée', terre: 'Coup dans la jointure', air: 'Coup entre les plaques' },
  bind: { feu: 'Fil incandescent', eau: 'Fil mouillé', terre: 'Fil de racine', air: 'Fil de brume' },
  erase: { feu: 'Rature brûlante', eau: 'Rature à l\'encre', terre: 'Gomme et poussière', air: 'Souffle qui efface' },
  mend: { feu: 'Il ranime ses braises', eau: 'Il se reforme', terre: 'Il se recolle', air: 'Il reprend son souffle' },
  tend: { feu: 'Cataplasme brûlant', eau: 'Compresse froide', terre: 'Tisane de racines', air: 'Il souffle sur le bobo' },
  gather: { feu: 'Il chauffe', eau: 'Il recule comme une vague', terre: 'Il s\'ancre', air: 'Il inspire' },
};
/** The name of the blow a creature gives for this step of its pattern. */
export function strikeName(id, enemy, plan, element, turn = 1) {
  if (TRICKS[plan]) return TRICKS[plan][element || 'terre'];
  const body = BODIES[bodyOf(id, enemy.name)];
  return plan === 'heavy' ? body[2] : plan === 'crush' ? body[3] : body[turn % 2 ? 0 : 1];
}
export { BODIES };
