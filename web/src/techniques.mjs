import { SPELLS, SPELL_GROWTH, NODE_BY_ID, rankIn } from './paths.mjs';

// The techniques of a traveller without a class: what they do, how they are
// learned, what they cost. Pure data and small helpers; the engine plays them.
// Format and balance notes: docs/TECHNIQUES.md.
//
// learn   practice: [skill, uses] | master: [hall, gold] | foe: id of the keeper
// share   cost, as a part of the full ember (never under 2)
// rest    turns before it can be used again
// blade / ember   strength, 1 being a plain blow of the blade or a plain spark
// wide    reaches the whole group; the number is what the neighbours of the target take
// past    goes round a bodyguard

export const READY_MAX = 4, READY_ON_PATH = 8;
// The spells of a way are carried beside the techniques, and there is more room for both.
export const readyMax = game => (game.path ? READY_ON_PATH : READY_MAX);
export const RANKS = [20, 80];

export const TECHNIQUES = [
  { id: 'entaille', name: 'Entaille', school: 'blade', learn: { practice: ['blade', 10] }, share: 0.07, rest: 3, blade: 1.4, bleed: 6,
    text: 'Un coup appuyé, qui ouvre une plaie profonde : 6 tours de saignement.' },
  { id: 'brandon', name: 'Brandon', school: 'ember', learn: { practice: ['ember', 10] }, share: 0.08, rest: 3, ember: 1.35, burn: 6,
    text: 'Une grosse flamme qui colle : la cible brûle 6 tours.' },
  { id: 'parade', name: 'Parade', school: 'guard', learn: { practice: ['guard', 8] }, share: 0.05, rest: 2, guard: 0.1, riposte: 1.4,
    text: 'Contre un COUP LOURD, encaisse presque tout et riposte très fort. Contre le reste, petite riposte.' },
  { id: 'estoc', name: 'Estoc', school: 'blade', learn: { practice: ['blade', 40] }, share: 0.08, rest: 4, past: true, blade: 1.2, breaks: 1.5,
    text: 'Un coup droit. Contre une RÉGÉNÉRATION, il l\'interrompt et frappe bien plus fort.' },
  { id: 'soufflet', name: 'Soufflet de forge', school: 'ember', learn: { practice: ['ember', 40] }, share: 0.1, rest: 3, ember: 1.1, ifBurn: 1.5,
    text: 'Souffle sur les braises : bien plus fort si la cible brûle déjà.' },
  { id: 'souffle', name: 'Souffle tenu', school: 'guard', learn: { practice: ['guard', 25] }, share: 0, rest: 5, guard: 0.2, mana: 0.25, heal: 0.12,
    text: 'Vous gardez en respirant : rend un quart de l\'aura et un peu de vie.' },
  { id: 'moisson', name: 'Moisson rouge', school: 'blade', learn: { practice: ['blade', 120] }, share: 0.1, rest: 3, blade: 1, needs: 'bleed', spends: 0.35,
    text: 'Referme la plaie d\'un coup : chaque tour de saignement restant devient des dégâts.' },
  { id: 'ardente', name: 'Plaie ardente', school: 'ember', learn: { practice: ['ember', 120] }, share: 0.14, rest: 4, ember: 1, needs: 'bleed', spends: 0.3, burn: 4,
    text: 'Enflamme une plaie ouverte : gros dégâts, et la cible brûle 4 tours.' },
  { id: 'rempart', name: 'Rempart', school: 'guard', learn: { practice: ['guard', 60] }, share: 0.12, rest: 7, wall: 5,
    text: 'Pendant 5 tours, tous les coups reçus sont réduits de moitié.' },

  { id: 'sangclair', name: 'Sang clair', school: 'guard', learn: { master: ['in-fen-auberge', 80] }, share: 0.1, rest: 6, heal: 0.28, cleanse: true,
    lesson: 'Brune vous apprend une tisane des marais. Elle se boit en grimaçant ; c\'est même à ça qu\'on la reconnaît.',
    text: 'Rend de la vie, chasse le poison et rafistole l\'armure.' },
  { id: 'brisebras', name: 'Brise-bras', school: 'blade', learn: { master: ['in-peaks-atelier', 160] }, share: 0.1, rest: 5, blade: 1.2, weaken: 4,
    lesson: 'Garth vous montre où frapper pour qu\'un marteau devienne trop lourd. Il se masse le coude en le racontant.',
    text: 'Affaiblit l\'adversaire : ses coups perdent un tiers de leur force pendant 4 tours.' },
  { id: 'voile', name: 'Voile de sel', school: 'ember', learn: { master: ['in-dunes-atelier', 280] }, share: 0.1, rest: 6, veil: true, aim: 1.8,
    lesson: 'Nour souffle une poignée de sel devant une lampe. "Voilà. Vous êtes parti. Enfin, il le croit."',
    text: 'Le coup annoncé passe à côté, avec tout ce qu\'il apporte. Le vôtre, ensuite, part d\'où on ne l\'attend pas.' },
  { id: 'viser', name: 'Viser la faille', school: 'blade', learn: { master: ['in-wild-atelier', 390] }, share: 0.04, rest: 4, aim: 2.8, sight: 3,
    lesson: 'Sil pose le doigt sur une planche. "Le bois dit toujours où il va fendre. Les gens aussi."',
    text: 'Vous observez : votre prochain coup est presque triple, et vous lisez ses deux intentions suivantes.' },
  { id: 'serment', name: 'Serment de cendre', school: 'ember', learn: { master: ['in-ash-atelier', 450] }, share: 0.06, rest: 7, pays: 0.08, might: 6,
    lesson: 'Cor trace un trait de cendre sur votre paume. "Ça brûle un peu. C\'est comme ça qu\'on sait qu\'on a promis."',
    text: 'Vous donnez un peu de vie : vos dégâts augmentent de moitié pendant les 5 tours suivants.' },
  { id: 'averse', name: 'Averse d\'éclats', school: 'blade', learn: { master: ['in-bone-atelier', 670] }, share: 0.14, rest: 4, wide: 0.5, blade: 1.2, perWoe: 0.4,
    lesson: 'Hermine jette une poignée d\'éclats contre la porte. Ils se plantent tous dans le même nœud du bois.',
    text: 'Une pluie de coups, plus forte pour chaque mal que subit déjà la cible.' },
  { id: 'ressac', name: 'Ressac', school: 'ember', learn: { master: ['in-coast-atelier', 225] }, share: 0.1, rest: 4, wide: 0.4, ember: 1, echo: 0.8,
    lesson: 'Maud souffle une bulle, la casse, et attend. Les éclats reviennent. "La mer fait pareil. Elle frappe toujours deux fois."',
    text: 'La flamme part, puis revient : la cible est touchée encore une fois au tour suivant.' },
  { id: 'peau', name: 'Peau d\'os', school: 'guard', learn: { master: ['in-frost-atelier', 335] }, share: 0.12, rest: 7, shield: 0.3,
    lesson: 'Vek vous tape sur l\'épaule avec un maillet. "Vous avez senti ? Moi non plus. C\'est l\'os qui a senti."',
    text: 'Une couche d\'os encaisse à votre place, jusqu\'à trois dixièmes de votre vie. Elle tient tant qu\'elle n\'est pas usée.' },
  { id: 'secondson', name: 'Second son', school: 'ember', learn: { master: ['in-veil-atelier', 500] }, share: 0.08, rest: 5, replay: true,
    lesson: 'Nym dit votre nom. La pièce le répète, un peu mieux. "Voilà. Maintenant, faites-le avec un coup."',
    text: 'Répète la dernière technique jouée, même si elle n\'est pas encore revenue.' },
  { id: 'bravade', name: 'Bravade', school: 'blade', learn: { master: ['in-moor-atelier', 560] }, share: 0.05, rest: 5, blade: 0.9, taunt: true,
    lesson: 'Maëlle pose son aiguille et insulte votre mère, votre cheval et vos bottes. Vous n\'avez pas de cheval. Ça marche quand même.',
    text: 'Vous le provoquez : au tour suivant, il donnera forcément un COUP LOURD. À vous d\'être prêt.' },
  { id: 'semis', name: 'Semis de braise', school: 'ember', learn: { master: ['in-gold-atelier', 610] }, share: 0.12, rest: 5, wide: 0.6, plant: 3.4, delay: 3,
    lesson: 'Ondine enterre une braise dans un pot. Vous attendez. Elle vous sert à boire. Le pot explose. "La patience, c\'est ça."',
    text: 'Une braise plantée sous ses pieds. Elle éclate trois tours plus tard, très fort.' },
  { id: 'sieste', name: 'Sieste éveillée', school: 'guard', learn: { master: ['in-spore-atelier', 720] }, share: 0.12, rest: 8, balm: 6,
    lesson: 'Léonce ferme les yeux et continue de lire. "Il suffit de dormir juste à côté de soi."',
    text: 'Pendant 6 tours, un peu de vie vous revient à chaque tour.' },
  { id: 'saisons', name: 'Quatre saisons', school: 'blade', learn: { master: ['in-rust-atelier', 780] }, share: 0.08, rest: 3, blade: 1, season: [1, 1.4, 1.9, 2.5],
    lesson: 'Albane lâche une feuille. Au premier tour, elle vole. Au quatrième, elle entaille la table. "Il faut savoir quand tomber."',
    text: 'Un coup qui mûrit : faible au premier tour, terrible au quatrième, puis l\'année recommence.' },
  { id: 'fond', name: 'Lame de fond', school: 'ember', learn: { master: ['in-reef-atelier', 830] }, share: 0.1, rest: 6, wide: 0.7, ember: 1, all: 2.4,
    lesson: 'Bleuenn vide son seau d\'un coup. "Une vague ne garde rien pour plus tard. C\'est sa seule qualité."',
    text: 'Dépense TOUTE votre aura. Plus il y en a, plus la vague est haute.' },
  { id: 'comptes', name: 'L\'heure des comptes', school: 'blade', learn: { master: ['in-hour-atelier', 890] }, share: 0.1, rest: 5, blade: 0.8, bill: 0.9,
    lesson: 'Célestine note chaque coup de marteau dans un carnet, puis vous tend l\'addition. "Tout se paie. Surtout à l\'heure juste."',
    text: 'Rend d\'un coup presque tous les dégâts reçus depuis le début du combat, ou depuis les derniers comptes.' },

  { id: 'rapiecage', name: 'Rapiéçage', school: 'guard', learn: { master: ['in-quilt-hamlet-logis', 1050] }, share: 0.08, rest: 4, guard: 0.5, patch: 0.9,
    lesson: 'Philiberte vous pique le doigt, recoud le trou, et vous le montre. "On ne voit plus rien. Voilà. Avec les gros trous, c\'est pareil, en plus long."',
    text: 'Vous gardez à moitié, et recousez presque tout ce que le dernier coup reçu a défait.' },
  { id: 'postscriptum', name: 'Post-scriptum', school: 'ember', learn: { master: ['in-ink-hamlet-logis', 1300] }, share: 0.1, rest: 6, guard: 0.45, free: true,
    lesson: 'Barnabé signe, puis reprend la plume. "Le plus important, on l\'écrit toujours après la fin. Comme ça, personne ne s\'y attend."',
    text: 'Vous gardez à moitié. La technique suivante ne coûte pas d\'aura et n\'a pas besoin de repos.' },
  { id: 'fourchette', name: 'Coup de fourchette', school: 'blade', learn: { master: ['in-feast-hamlet-logis', 1550] }, share: 0.12, rest: 5, blade: 0.8, bite: 0.1,
    lesson: 'Gudule plante sa fourchette dans la table, pile entre vos doigts. "Plus le plat est gros, plus on se sert. C\'est de la politesse."',
    text: 'Une bouchée de l\'adversaire : plus il lui reste de vie, plus elle est grosse.' },
  { id: 'encore', name: 'Encore !', school: 'blade', learn: { master: ['in-mimic-hamlet-logis', 1800] }, share: 0.1, rest: 5, blade: 0.4, again: 0.8,
    lesson: 'Faustin rate son geste, vous fait signe d\'attendre, et le rate à l\'identique. "La première fois, c\'est un accident. La deuxième, c\'est un style."',
    text: 'Refait votre dernier coup, quel qu\'il soit, presque aussi fort : à jouer juste après le plus beau.' },

  { id: 'pleinelune', name: 'Pleine lune', school: 'blade', learn: { master: ['in-lune-hamlet-logis', 2050] }, share: 0.1, rest: 5, blade: 0.9, wax: 0.28, full: 9,
    lesson: 'Valère ne bouge pas. Vous attendez. Le soir passe. Vous vous retournez une seconde, et la table est en deux. "On ne presse pas une lune."',
    text: 'Un coup qui grossit à chaque tour où vous ne le jouez pas, pendant neuf tours. Mince au début, énorme à la fin.' },

  { id: 'troiscoups', name: 'Un, deux, trois', school: 'blade', learn: { master: ['in-cache-hamlet-logis', 2300] }, share: 0.06, rest: 5, blade: 1, counts: [0.9, 1.4, 3],
    lesson: 'Mathilde dit : "Un." La table recule. Elle dit : "Deux." La table se met contre le mur. Elle ne dit pas trois. Elle n\'en a pas eu besoin depuis des années.',
    text: 'À jouer trois tours de suite : le premier coup prévient, le deuxième insiste, le troisième est énorme. Faites autre chose entre-temps, et il faut recompter.' },

  { id: 'envoiture', name: 'En voiture !', school: 'blade', learn: { master: ['in-quai-hamlet-logis', 2550] }, share: 0.1, rest: 6, blade: 1.2, aboard: 0.45,
    lesson: 'Viviane siffle dans ses doigts. Une chaise part, la table suit, puis le tapis, puis le seau à charbon. "Vous voyez ? Aucune n\'est très forte. Elles sont parties ensemble."',
    text: 'Un coup qui emmène tout le convoi : il gagne 45 % pour chaque autre technique en train de se reposer. À crier quand tout le monde attend.' },

  { id: 'cri', name: 'Cri du cœur', school: 'blade', learn: { master: ['in-murmure-hamlet-logis', 2800] }, share: 0.1, rest: 5, blade: 0.95, pent: 0.4,
    lesson: 'Rosine vous fait taire une heure. Puis deux. Vous rougissez, vous tremblez un peu. "Voilà", dit-elle. "Maintenant, pensez à quelque chose que vous n\'avez jamais dit à personne. Et ouvrez la porte."',
    text: 'Tout ce que l\'on a gardé pour soi : 40 % de plus pour chaque tour passé sans une seule technique, jusqu\'à cinq. Plus on se tait, plus il porte.' },

  { id: 'allerretour', name: 'Aller-retour', school: 'blade', learn: { master: ['in-rebours-hamlet-logis', 3000] }, share: 0.1, rest: 4, blade: 0.85, catch: 1.1,
    lesson: 'Zéphirin vous met un bâton courbe dans la main. "Lancez." Vous lancez. "Maintenant, surtout, ne faites rien d\'intelligent." Vous ne faites rien d\'intelligent. Clac : le voilà revenu. "C\'est le plus difficile."',
    text: 'Il part, et il frappe. Si vous ne jouez aucune technique au tour suivant, il revient, et il frappe encore.' },

  { id: 'argenterie', name: 'L\'argenterie', school: 'blade', learn: { master: ['in-housse-hamlet-logis', 3200] }, share: 0.1, rest: 5, blade: 0.9, kept: 0.2,
    lesson: 'Florent vous met un chiffon dans la main et une soupière devant le nez. "Frottez. Elle n\'a jamais servi, c\'est le moment de la mettre en valeur." Au bout d\'une heure, vous voyez votre figure dedans. "Voilà", dit-il. "Gardez vos bonnes choses pour ça."',
    text: 'Plus on a gardé de fioles, plus il porte : 20 % de plus pour chaque fiole que vous n\'avez pas bue dans ce combat.' },

  { id: 'devinette', name: 'La devinette', school: 'ember', learn: { master: ['in-savoir-hamlet-logis', 3400] }, share: 0.1, rest: 5, ember: 0.8, fresh: 1,
    lesson: 'Hyacinthe vous demande ce qui a des dents et ne mange pas. Vous ouvrez la bouche. "Non ! Gardez-le. Posez la vôtre, maintenant." Au bout d\'une heure, vous en avez une. Elle ne trouve pas. Elle en est rouge de plaisir. "Celle-là, vous ne la poserez qu\'une fois. Après, je la connais."',
    text: 'La première fois qu\'on la pose dans un combat, elle porte deux fois.' },

  { id: 'revanche', name: 'La revanche', school: 'blade', learn: { master: ['in-bravo-hamlet-logis', 3600] }, share: 0.1, rest: 5, blade: 0.9, revenge: 1.5,
    lesson: 'Lisette vous bat aux cartes, trois fois, sans sourire. Vous en redemandez. "Voilà", dit-elle, et sa voix tremble un peu. "Voilà le geste. On en redemande. Le reste, c\'est du bras."',
    text: 'Elle ajoute au coup une fois et demie ce que le tour d\'avant vous a pris.' },

  { id: 'objection', name: 'Objection !', school: 'blade', learn: { master: ['in-accord-hamlet-logis', 3700] }, share: 0.1, rest: 4, blade: 1.3, contrary: 1.6,
    lesson: 'Maître Venance vous fait dire non à tout pendant une heure, au poêle, à la soupe, à la chaise. "Pas tout de suite", répète-t-il. "Attendez qu\'il soit sûr de vous. Maintenant."',
    text: 'Coup qui vaut une fois et demie de plus quand l\'adversaire préparait autre chose qu\'une attaque simple.' },

  { id: 'veine', name: 'Trouver la veine', school: 'blade', learn: { master: ['in-coque-hamlet-logis', 3800] }, share: 0.1, rest: 5, blade: 1.3, opens: 1.7,
    lesson: 'Maître Gaspard vous met devant un bloc et vous interdit de frapper pendant une heure. "Regardez-la. Une pierre neuve a une veine. Une seule. Après dix coups de travers, on ne la voit plus."',
    text: 'Coup qui vaut sept dixièmes de plus contre un adversaire presque intact (plus de quatre cinquièmes de sa vie).' },

  { id: 'claquer', name: 'Claquer la porte', school: 'blade', learn: { master: ['in-seuil-hamlet-logis', 4000] }, share: 0.1, rest: 4, blade: 1.25, slam: 1.8,
    lesson: 'Maître Roch ouvre la porte de sa guérite, vous fait entrer, et attend. "Restez derrière. Ne bougez pas. Voilà. Maintenant, d\'un seul coup, avec tout ce que vous avez retenu."',
    text: 'Coup qui vaut huit dixièmes de plus si vous étiez en garde au tour d\'avant.' },

  { id: 'repasser', name: 'Repasser à la craie', school: 'blade', learn: { master: ['in-craie-hamlet-logis', 4000] }, share: 0.1, rest: 3, blade: 1.15, redo: 0.3,
    lesson: 'Maîtresse Ursule vous met une craie entre les doigts et guide votre poignet. "Le même geste. Encore. Ne le changez pas, appuyez seulement un peu plus."',
    text: 'Chaque fois que vous le refaites dans le même combat, il appuie trois dixièmes de plus, deux fois au plus.' },

  { id: 'couper', name: 'Couper la parole', school: 'blade', learn: { master: ['in-franc-hamlet-logis', 4000] }, share: 0.1, rest: 4, blade: 1.1, quiet: 1.7,
    lesson: 'Maître Achille vous fait raconter votre enfance et vous arrête au deuxième mot. Vingt fois. "Vous voyez ? Vous étiez sans défense. Personne ne garde sa garde en parlant."',
    text: 'Coup qui vaut sept dixièmes de plus quand l\'adversaire ne prépare aucune attaque.' },

  { id: 'faireappel', name: 'Faire l\'appel', school: 'blade', learn: { master: ['in-appel-hamlet-logis', 4000] }, share: 0.1, rest: 4, blade: 1.05, heard: 0.25,
    lesson: 'Maîtresse Euphrasie tape de la règle sur le pupitre. "Présent !" Vous répondez présent. Elle tape encore. Vingt fois. "Maintenant, vous les comptez tous, avant de frapper."',
    text: 'Coup qui vaut un quart de plus pour chaque autre technique déjà jouée dans ce combat (quatre au plus).' },

  { id: 'avide', name: 'Braise avide', school: 'ember', learn: { foe: 'sentinel' }, share: 0.12, rest: 4, ember: 1, drinks: 0.4,
    text: 'Une flamme qui a faim : une part des dégâts vous revient en vie.' },
  { id: 'cloche', name: 'Coup de cloche', school: 'blade', learn: { foe: 'peaks.lair.boss' }, share: 0.15, rest: 7, wide: 0.3, blade: 0.6, stun: true,
    text: 'L\'adversaire sonne, au sens propre : il perd son tour.' },
  { id: 'reflet', name: 'Reflet', school: 'ember', learn: { foe: 'dunes.lair.boss' }, share: 0.12, rest: 5, guard: 0.4, mirror: 1.4,
    text: 'Vous n\'encaissez qu\'une partie du coup, et il le reçoit en plus fort.' },
  { id: 'gel', name: 'Morsure du gel', school: 'ember', learn: { foe: 'frost.lair.boss' }, share: 0.12, rest: 6, wide: 0.4, ember: 1.3, chill: 6,
    text: 'Pendant 5 tours après celui-ci, ses coups lourds ne sont plus que des coups.' },
  { id: 'spores', name: 'Nuage de spores', school: 'ember', learn: { foe: 'spore.lair.boss' }, share: 0.1, rest: 5, wide: 0.5, ember: 0.8, spores: 6,
    text: 'Un poison pour lui, cette fois : il s\'ajoute au feu et aux plaies.' },
  { id: 'derniermot', name: 'Le dernier mot', school: 'blade', learn: { foe: 'reef.lair.boss' }, share: 0.12, rest: 5, blade: 1.1, despair: 1.3,
    text: 'Plus votre vie est basse, plus le coup est fort.' },
  { id: 'minute', name: 'Une minute de plus', school: 'ember', learn: { foe: 'hour.lair.boss' }, share: 0, rest: 99, wide: 1, stun: true, mana: 0.4, refresh: true,
    text: 'Une fois par combat : le temps s\'arrête pour lui, et toutes vos techniques sont prêtes.' },
  { id: 'pointfinal', name: 'Point final', school: 'blade', learn: { foe: 'ink.lair2.boss' }, share: 0.12, rest: 4, blade: 1.1, closes: 2.6,
    text: 'Un coup ordinaire, sauf pour conclure : terrible quand il lui reste moins de trois dixièmes de sa vie.' },
];
export const TECHNIQUE_BY_ID = Object.fromEntries(TECHNIQUES.map(t => [t.id, t]));
// A technique or a spell, by its id.
export const ARTS = { ...TECHNIQUE_BY_ID, ...Object.fromEntries(SPELLS.map(spell => [spell.id, spell])) };
export const isSpell = t => !!t.learn.node;
export const lessonAt = hall => TECHNIQUES.find(t => t.learn.master?.[0] === hall) || null;

export const newTechniques = () => ({ bought: [], ready: [], uses: {} });
export function isKnown(game, t) {
  const { practice, master, foe, node } = t.learn;
  if (node) return rankIn(game, node) > 0;
  if (practice) return game.player.skills[practice[0]] >= practice[1];
  return master ? game.techniques.bought.includes(t.id) : game.defeated.includes(foe);
}
export const knownTechniques = game => TECHNIQUES.filter(t => isKnown(game, t));
export const knownSpells = game => SPELLS.filter(t => isKnown(game, t));
// A spell grows with its rank in the tree, a technique with practice.
export const growthOf = (game, t) => (isSpell(t) ? 1 + SPELL_GROWTH * Math.max(0, rankIn(game, t.id) - 1) : 1);
const mastered = (game, id) => rankIn(game, id) >= NODE_BY_ID[id].ranks;
export const rankOf = (game, id) => 1 + RANKS.filter(uses => (game.techniques.uses[id] || 0) >= uses).length;
// `brisk` and `thrift` come from what the traveller wears.
export const restOf = (game, t, brisk = 0) => (t.rest > 20 ? t.rest : Math.max(1, t.rest - ((isSpell(t) ? mastered(game, t.id) : rankOf(game, t.id) >= 3) ? 1 : 0) - brisk));
export function costOf(game, t, maxMana, thrift = 0) {
  return t.share ? Math.max(2, Math.round(maxMana * t.share * (rankOf(game, t.id) >= 2 ? 0.75 : 1) * (1 - thrift))) : 0;
}

// Carry or put down a technique. The engine says where this may be done.
export function toggleReady(game, id) {
  const { ready } = game.techniques, at = ready.indexOf(id);
  if (at >= 0) { ready.splice(at, 1); return true; }
  if (ready.length >= readyMax(game) || !ARTS[id] || !isKnown(game, ARTS[id])) return false;
  ready.push(id); return true;
}
