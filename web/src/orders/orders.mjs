// The three houses of the inn « L'Auberge des Quatre »: who they are, what they ask, what they give.
// Pure data. Rules: rules.mjs. Talk: play.mjs. Notes: docs/ORDERS.md.
export const HOUSE_IDS = ['rendre', 'garder', 'souffle'];
/** Esteem wanted for each of the ten ranks. */
export const RANKS = [0, 20, 45, 75, 110, 150, 195, 245, 300, 360];

const mission = (id, kind, name, text, done) => ({ id, kind, name, text, done });
export const HOUSES = [
  {
    id: 'rendre', name: 'Les Rendeurs', of: 'des Rendeurs', at: 'chez les Rendeurs', color: '#4a78c8', sign: 'la main ouverte', area: 'ordre.rendeurs', master: 'Jacquemine', member: 'Romuald',
    motto: 'Tout est à quelqu\'un.', creed: 'Ce que Kovak a gardé, on le rend, porte par porte.',
    ranks: ['Un gant tout seul', 'Petite course', 'Semelle neuve', 'Coup de sonnette', 'Main tendue', 'Bonne adresse', 'Longue route', 'Porte connue', 'Dernier étage', 'Main ouverte'],
    traits: { 2: { gold: 0.05 }, 4: { after: 0.02 }, 6: { opener: 0.08 }, 8: { gold: 0.08, flask: 0.05 }, 10: { attack: 0.03, magic: 0.03, luck: 0.02 } },
    suit: { id: 'ordre.rendeur', name: 'Tenue de tournée', text: 'Une besace, un col bleu, et une main brodée sur le cœur. La poche du dedans est pour ce qu\'on n\'a pas su rendre.', trait: { after: 0.05, gold: 0.08 } },
    said: {
      2: '"Vous sonnez bien", dit Jacquemine. "Ni trop, ni pas assez. Cela ne s\'apprend pas."', 3: '"Donnez vos bottes." Elle les rend le lendemain, avec des semelles neuves. "Celles d\'avant connaissaient trop le chemin de chez vous."',
      4: 'On vous a donné une rue. Pour de vrai : les gens regardent par la fenêtre à l\'heure où vous passez.', 5: 'Jacquemine a fait coudre une tenue. "Avec cela, on vous ouvre avant que vous sonniez. Attention, c\'est grisant."',
      6: 'Quelqu\'un a écrit à la maison. Il n\'y avait que votre nom sur l\'enveloppe, et elle est arrivée.', 7: '"Celle-ci est loin", dit Jacquemine. Elle ne vous explique pas la route. Romuald siffle, impressionné.',
      8: 'Les chiens ne vous aboient plus dessus. Jacquemine dit que c\'est le seul grade qui compte.', 9: '"Il n\'y a plus personne au-dessus", dit-elle. "Au-dessus, c\'est le toit. On y a rendu un nid."', 10: 'Jacquemine vous serre la main, et elle ne la rend pas tout de suite. "Voilà", dit-elle. "Celle-là, je la prête."',
    },
    missions: [
      mission('gant', 'carry', 'Le gant gauche', '"Celui de droite est déjà arrivé", dit Jacquemine. "Il s\'ennuie."', 'L\'aubergiste pose les deux gants l\'un sur l\'autre. On dirait qu\'ils prient, ou qu\'ils applaudissent.'),
      mission('dette', 'carry', 'Deux sous et des excuses', '"Les deux sous sont dans l\'enveloppe. Les excuses, il faudra les dire."', 'Vous dites les excuses. L\'aubergiste demande si on peut avoir les deux sous en plus. On peut.'),
      mission('dent', 'carry', 'La dent de lait', '"Il a soixante ans. Il l\'avait mise sous l\'oreiller d\'une auberge. Il voudrait savoir s\'il est trop tard."', 'On lui a donné une pièce. Il a dormi avec. Il a très bien dormi.'),
      mission('recette', 'carry', 'La recette incomplète', '"Il manquait la dernière ligne. On l\'a retrouvée au dos d\'une autre."', 'La dernière ligne disait : "Laisser reposer." On reste un moment à la regarder.'),
      mission('fagot', 'bring', 'Rendre la pareille', '"Ils nous ont chauffés, l\'hiver dernier. On ne rend pas de la chaleur. On rend de quoi en faire."', 'L\'aubergiste compte, et il en remet un dans votre sac. "Vous en aviez trop", dit-il. C\'est faux.'),
      mission('panier', 'bring', 'Le panier de la voisine', '"Un panier ne se rend pas vide. C\'est dans la loi. Enfin, dans la mienne."', 'La voisine soulève le torchon. Elle fait "Oh." C\'est le prix habituel.'),
      mission('chemin', 'fight', 'Rendre le chemin', '"On ne passe plus. Un chemin, c\'est à tout le monde. Allez expliquer cela aux bêtes."', 'Le lendemain, une charrette est passée. Le charretier n\'a rien remarqué. C\'est le but.'),
      mission('sommeil', 'fight', 'Rendre une nuit', '"Cela rôde autour des maisons. Les gens veillent. Ils voudraient leur nuit."', 'Un village entier s\'est levé à midi. Personne ne s\'est excusé.'),
      mission('bouquet', 'pick', 'Des fleurs, avec vingt ans de retard', '"Il les avait promises. Il avait dit : la semaine prochaine. Cueillez, on livrera."', 'On les a mises dans l\'eau. Elle a dit : "Il n\'a pas changé." Elle souriait.'),
      mission('jardin', 'pick', 'Le jardin emprunté', '"On s\'est servis tout l\'été dans ce coin-là. On va au moins ramasser proprement."', 'Romuald a laissé un mot, planté sur un bâton : "Merci. C\'était nous."'),
    ],
  },
  {
    id: 'garder', name: 'Les Gardeurs', of: 'des Gardeurs', at: 'chez les Gardeurs', color: '#d89a3c', sign: 'le bocal fermé', area: 'ordre.gardeurs', master: 'Philibert', member: 'Irénée',
    motto: 'Une place pour chaque chose.', creed: 'Ce que Kovak a gardé, on le range mieux que lui, avec des étiquettes.',
    ranks: ['Étiquette vierge', 'Petit tiroir', 'Bocal propre', 'Bonne étagère', 'Clef de service', 'Boîte à boîtes', 'Double fond', 'Haute armoire', 'Grand trousseau', 'Mémoire de la maison'],
    traits: { 2: { armor: 0.02 }, 4: { flask: 0.08 }, 6: { armor: 0.03 }, 8: { gather: 1 }, 10: { armor: 0.05, brace: 0.08 } },
    suit: { id: 'ordre.gardeur', name: 'Tablier d\'inventaire', text: 'Onze poches, onze étiquettes. La douzième poche n\'est pas sur la liste, et Philibert fait semblant de ne pas le savoir.', trait: { armor: 0.07, flask: 0.08 } },
    said: {
      2: 'Vous avez un tiroir. Il y a votre nom dessus, et dedans, la clef du tiroir. "On corrigera cela", dit Philibert.', 3: '"Soufflez dedans", dit Irénée. Elle referme le bocal. "C\'est votre premier jour ici. Vous serez content, plus tard."',
      4: 'On vous confie une étagère. Elle penche. "Elle a toujours penché", dit Philibert. "Ne la redressez pas, elle compte dessus."', 5: 'Philibert vous noue un tablier. Il recule. Il avance, il refait le nœud. "Voilà", dit-il. "On sait où vous êtes."',
      6: 'C\'est une boîte pour ranger les boîtes. Vous la rangez. Irénée vous regarde avec des yeux brillants.', 7: 'Il y avait un fond sous le fond. Dedans, un biscuit, et un mot de Philibert : "Bravo. Le remplacer."',
      8: '"L\'armoire du haut", dit Philibert. "Je n\'y laisse monter personne." Il tient l\'échelle.', 9: 'Il vous tend un trousseau, et il l\'attache lui-même à votre ceinture. Cela sonne quand vous marchez. On se retourne.', 10: '"Si un jour je ne sais plus", dit Philibert, "je vous demanderai." Il n\'a pas écrit cela. Il l\'a dit.',
    },
    missions: [
      mission('bocal', 'carry', 'Un bocal qui ne supporte pas la route', '"C\'est le bruit d\'une fontaine. Elle est tarie. Ils voudraient l\'entendre. Tenez-le droit."', 'On a ouvert le bocal sur la place. Un chien est venu boire. Il a cherché longtemps.'),
      mission('double', 'carry', 'Le double de la clef', '"Pour l\'auberge. Au cas où. J\'aime beaucoup : au cas où."', 'L\'aubergiste l\'accroche à côté de onze autres. "Au cas où", dit-il. Vous échangez un regard de professionnels.'),
      mission('registre', 'carry', 'Une page à recopier', '"Leur registre a pris l\'eau. J\'avais copié. Je copie toujours."', 'Il y avait la date d\'un mariage. Ils s\'étaient trompés de jour depuis trente ans. Ils sont ravis, cela en fait deux.'),
      mission('poids', 'carry', 'Le poids juste', '"Le kilo, le vrai. Le leur a maigri."', 'On pèse un jambon, puis l\'aubergiste, puis vous. Tout le monde est un peu déçu, sauf le jambon.'),
      mission('reserve', 'bring', 'La réserve d\'hiver', '"On ne sait pas quand il viendra. C\'est justement le principe d\'une réserve."', 'Tout est rangé, compté, bâché. L\'aubergiste dort devant, cette nuit-là, pour le plaisir.'),
      mission('echantillon', 'bring', 'Un exemplaire de chaque', '"Pour l\'étagère du pays. Cinq pièces : une à montrer, quatre au cas où."', 'Irénée a écrit cinq étiquettes identiques. Elle les trouve très différentes.'),
      mission('garde', 'fight', 'Garder la porte', '"Un village, c\'est une boîte. S\'il n\'y a pas de couvercle, il faut quelqu\'un."', 'Rien n\'est entré. Philibert note : "Rien." Il entoure le mot. C\'est son préféré.'),
      mission('mites', 'fight', 'Ce qui grignote', '"Cela mange les provisions, les clôtures, et une affiche. Je tenais à l\'affiche."', 'Les provisions vont bien. On a recollé l\'affiche. On ne sait plus dans quel sens.'),
      mission('herbier', 'pick', 'L\'herbier d\'Irénée', '"Il me manque celles d\'ici", dit Irénée. "Avec la racine, si elle veut bien."', 'Elle les a mises à plat entre deux dictionnaires. L\'un des deux sent bon, maintenant.'),
      mission('graines', 'pick', 'Des graines pour dans cent ans', '"Quelqu\'un en aura besoin", dit Philibert. "Je ne le connais pas. Je l\'aime bien."', 'Le sachet est fermé. Dessus, il a écrit : "Bonjour."'),
    ],
  },
  {
    id: 'souffle', name: 'Les Souffleurs', of: 'des Souffleurs', at: 'chez les Souffleurs', color: '#8a5ac0', sign: 'la fumée droite', area: 'ordre.souffleurs', master: 'Violaine', member: 'Balthus',
    motto: 'Merci, bonne nuit.', creed: 'Ce que Kovak a gardé, on lui apprend à le poser, et à dormir.',
    ranks: ['Bougie d\'anniversaire', 'Petit souffle', 'Courant d\'air', 'Volet tiré', 'Drap bordé', 'Nuit tranquille', 'Lampe baissée', 'Fumée droite', 'Dernier mot', 'Beau silence'],
    traits: { 2: { magic: 0.02 }, 4: { calm: 0.05 }, 6: { magic: 0.03 }, 8: { luck: 0.02, calm: 0.04 }, 10: { magic: 0.05, after: 0.03 } },
    suit: { id: 'ordre.souffleur', name: 'Cape des volets tirés', text: 'Violette dehors, bleu nuit dedans. Elle ne fait aucun bruit. On s\'en aperçoit surtout quand on l\'enlève.', trait: { magic: 0.05, calm: 0.08 } },
    said: {
      2: '"Soufflez", dit Violaine. La flamme se penche, et revient. "C\'est bien. Il ne faut pas toujours réussir."', 3: 'Vous êtes entré sans qu\'une seule bougie bouge. Balthus vous a pris pour un mort. Il s\'est excusé.',
      4: 'On vous confie un volet. Il grince. "Laissez-le grincer", dit Violaine. "C\'est pour qu\'on sache que quelqu\'un s\'en occupe."', 5: 'La cape est sur la chaise, pliée. "Elle ne tient pas chaud", dit Violaine. "Elle tient compagnie."',
      6: 'Vous avez dormi neuf heures. Violaine a gardé votre porte, et chassé Balthus deux fois.', 7: '"On n\'éteint pas toujours", dit-elle. "Des fois, on baisse." Elle vous montre avec deux doigts.',
      8: 'Une fumée toute droite, sans un tremblement. Balthus a retenu son souffle, pour aider.', 9: 'Quelqu\'un a demandé à vous voir, vous, pour dire au revoir à une maison. Vous avez trouvé quoi dire. Violaine ne vous a pas demandé quoi.', 10: 'Violaine s\'assoit à côté de vous. Elle ne dit rien. Au bout d\'une heure, elle se lève. "Voilà", dit-elle. "C\'est le grade."',
    },
    missions: [
      mission('bougie', 'carry', 'La bougie de quelqu\'un d\'autre', '"C\'est pour une boutique qui ferme. Le patron voudrait souffler avec du monde autour."', 'On était quinze. On a soufflé tous ensemble. Il a rouvert le lendemain, à côté, plus petit.'),
      mission('adieu', 'carry', 'Un au revoir écrit', '"Elle n\'a pas pu le dire. Lisez-le à l\'auberge, à voix haute, sans mettre le ton."', 'Vous le lisez sans mettre le ton. Quelqu\'un dit : "C\'est tout elle." On remplit les verres.'),
      mission('berceuse', 'carry', 'La berceuse sans fin', '"On leur a appris la chanson, mais pas l\'arrêt. L\'enfant a neuf ans, ils chantent toujours."', 'La fin tient en deux notes. On l\'essaie. Dans le silence, on entend tout un village qui n\'ose pas bouger.'),
      mission('volet', 'carry', 'Le crochet de volet', '"Il bat, la nuit. Ils croient que c\'est un esprit. C\'est un crochet."', 'Le volet ne bat plus. Le monsieur a l\'air un peu triste. Il lui avait donné un prénom.'),
      mission('feu', 'bring', 'Pour un grand feu', '"Ils veulent brûler leurs vieilles rancunes. Elles sont humides. Apportez de quoi faire partir."', 'Cela a pris au troisième essai. On a fait cuire des pommes dessus. Personne ne se rappelait de qui était laquelle.'),
      mission('coussin', 'bring', 'Du moelleux', '"Pour un banc, devant le cimetière. On y reste plus longtemps qu\'on ne croit."', 'Le banc est prêt. Une dame l\'a essayé tout de suite. Elle a dit : "Ah, voilà."'),
      mission('ombre', 'fight', 'Ce qui empêche de dormir', '"Ce n\'est pas méchant. C\'est là, c\'est tout, et cela respire fort."', 'On n\'entend plus rien. Puis on entend un grillon. Il attendait son tour.'),
      mission('rode', 'fight', 'Les raccompagner', '"Elles ne savent plus pourquoi elles sont en colère. Montrez-leur la sortie."', 'Elles sont parties l\'une après l\'autre. La dernière s\'est retournée. Vous avez fait un petit signe.'),
      mission('tisane', 'pick', 'La tisane du soir', '"Celles qui se ferment à la tombée du jour. Ce sont les plus honnêtes."', 'Balthus en a bu trois bols. Il dort dans l\'escalier. On l\'enjambe.'),
      mission('feuilles', 'pick', 'Avant qu\'elles tombent', '"Cueillez celles qui hésitent. Il ne faut pas les laisser seules avec cela."', 'Violaine les a posées sur l\'eau. Elles sont parties en file, sans se presser.'),
    ],
  },
];
export const HOUSE_BY_ID = Object.fromEntries(HOUSES.map(house => [house.id, house]));
export const ORDER_ARMS = HOUSES.map(({ suit }) => suit);
/** What the banners of a house over the villages are worth to who works for it. */
export const COLOURS = [
  { towns: 13, trait: { gold: 0.04 } }, { towns: 17, trait: { flask: 0.06 } }, { towns: 22, trait: { attack: 0.02, magic: 0.02 } }, { towns: 28, trait: { armor: 0.04 } }, { towns: 34, trait: { luck: 0.03, after: 0.03 } },
];

// What is said to whoever comes, by what they have been.
export const TALK = {
  rendre: {
    join: 'Entrer chez les Rendeurs', new: '"Vous avez l\'air de quelqu\'un qui a emprunté un livre", dit Jacquemine. "Tout le monde a cet air-là. On cherche des jambes. Cela vous dit ?"',
    rival: { garder: '"Vous venez d\'en haut ?" Jacquemine regarde votre étiquette. "On ne fouille pas les gens, ici. Videz juste vos poches, par gentillesse."', souffle: '"Vous sentez la bougie éteinte", dit Jacquemine. "Ce n\'est pas un reproche. Mais ouvrez la fenêtre."' },
    joined: ['Jacquemine vous serre la main, vous donne une besace, et une adresse. "On fait connaissance en marchant", dit-elle.'],
    moved: { garder: ['"Un Gardeur !" crie Jacquemine vers l\'escalier. "Je leur ai pris un Gardeur ! Je le rendrai !" Elle vous fait un clin d\'œil. "Je dis cela pour qu\'il dorme."'], souffle: ['"Violaine vous a laissé partir ?" demande Jacquemine. "Évidemment. C\'est son métier. Cela ne veut pas dire que cela ne lui a rien fait."'] },
    back: ['"Ah !" dit Jacquemine. "Rapporté par vos propres jambes. C\'est ce qu\'on préfère." Votre besace est à son clou. Elle a mis un biscuit dedans, au cas où.'],
    ex: '"Vous nous manquez un peu", dit Jacquemine. "On ne vous réclame pas. On signale."', often: '"Troisième déménagement ?" dit Jacquemine. "Vous finirez par connaître la maison mieux que nous. Il y en a un qui faisait cela, avant. Il passait de chambre en chambre avec sa casserole."',
    member: '"Romuald a trois sacs et deux bras", dit Jacquemine. "Le tableau est là."', full: '"La semaine est livrée", dit Jacquemine. Elle s\'assoit sur la marche, exprès, pour vous montrer que c\'est possible.',
  },
  garder: {
    join: 'Entrer chez les Gardeurs', new: '"Vous avez de la terre sous les semelles", dit Philibert. "De trois régions. C\'est très intéressant. Vous ne voudriez pas rester un peu ?"',
    rival: { rendre: '"Vous venez d\'en bas", dit Philibert. Il compte ses cuillères du regard. "Je ne vous accuse de rien. Vous rendez les choses. C\'est pire."', souffle: '"Doucement, avec vos manches", dit Philibert. "Il y a des bougies qui ne sont pas à vous."' },
    joined: ['Irénée noue une étiquette à votre poignet. "C\'est provisoire", dit-elle. "Tout est provisoire. C\'est pour cela qu\'on garde."'],
    moved: { rendre: ['"Un Rendeur", dit Philibert, très calme. Il ferme trois tiroirs à clef, puis il les rouvre. "Non. On fait confiance. Irénée, notez : confiance."'], souffle: ['"Ils éteignent, vous savez", dit Philibert. "Et après, on se cogne." Il vous donne une lampe, et vous tapote l\'épaule comme si vous rentriez de voyage.'] },
    back: ['Philibert ouvre votre tiroir. Rien n\'a bougé. Il y a même la miette. "Je ne savais pas si elle était importante", dit-il.'],
    ex: '"Votre tiroir est toujours là", dit Philibert. "On n\'a rien mis dedans. Irénée voulait. J\'ai dit non."', often: '"J\'ai dû faire une fiche exprès pour vous", dit Philibert. "Avec des flèches. Il y en avait une comme cela, dans le temps, pour lui. Il ne restait jamais dans sa case. On l\'aimait bien."',
    member: '"Le tableau est à jour", dit Philibert. "Je l\'ai mis à jour trois fois ce matin."', full: '"Tout est rangé", dit Philibert. "Toute la semaine." Il cherche quelque chose à redresser, et ne trouve que votre col.',
  },
  souffle: {
    join: 'Entrer chez les Souffleurs', new: '"Vous n\'êtes pas obligé de parler", dit Violaine. "Asseyez-vous. Vous portez beaucoup de choses. Cela se voit aux épaules. On peut vous apprendre à en poser."',
    rival: { rendre: '"Vous courez même assis", dit Violaine. Elle regarde votre pied, qui bat. "C\'est la maison d\'en face. Cela passe."', garder: '"Vous avez une étiquette au poignet", dit Violaine. "Il est écrit quoi ? Votre nom ? Vous aviez peur de l\'oublier ?"' },
    joined: ['Violaine vous donne une petite bougie, neuve. "Ne l\'allumez pas", dit-elle. "C\'est pour savoir que vous pourriez."'],
    moved: { rendre: ['"Jacquemine va dire qu\'elle vous a prêté", dit Violaine. "Laissez-la dire. Posez ce sac. Il est vide, mais posez-le."'], garder: ['Elle défait l\'étiquette de votre poignet, et elle vous la rend. "On ne jette pas ce qui est à Philibert", dit-elle. "Il l\'a faite à la main."'] },
    back: ['"Je ne vous attendais pas", dit Violaine. Il y a un second oreiller, et de l\'eau fraîche. Balthus ouvre la bouche. Elle le regarde. Il la referme.'],
    ex: '"On vous a laissé partir", dit Violaine. "C\'était très réussi." Elle a gardé votre bougie. Elle ne savait pas quoi en faire.', often: '"Vous entrez, vous sortez", dit Violaine. "Cela fait des courants d\'air. Quelqu\'un faisait cela aussi. On savait qu\'il était là, parce que les flammes bougeaient."',
    member: '"Il y a des gens qui ne dorment pas", dit Violaine. "C\'est écrit au mur. Je n\'ai pas trouvé plus doux, comme tableau."', full: '"Plus rien au mur", dit Violaine. "Regardez. Un mur. On n\'en profite jamais."',
  },
};
// The other member of each house: what they say of the traveller.
export const FELLOWS = {
  rendre: { none: '"Moi, c\'est Romuald. Je cours. Je ne sais pas toujours vers quoi, mais j\'arrive."', member: '"On se partage la semaine ?" dit Romuald. "Je prends les montées. Je dis cela, et puis je prends les descentes."', ex: '"J\'ai repris votre tournée", dit Romuald. "La dame du troisième demande de vos nouvelles. Je dis que vous avez grandi."', rival: '"Vous êtes de l\'autre côté, vous", dit Romuald. "On peut se parler quand même. Elle fait semblant de ne pas regarder."' },
  garder: { none: '"Irénée", dit-elle. "Avec un accent sur le premier e, et un sur le deuxième. J\'ai une étiquette, si vous voulez vérifier."', member: '"J\'ai rangé vos gants par paires", dit Irénée. "Vous n\'en aviez qu\'une. C\'était rapide. C\'était bien."', ex: '"Il laisse votre lampe allumée", dit Irénée. "Il dit que c\'est pour l\'éclairage."', rival: '"Je ne peux pas vous montrer l\'étagère du fond", dit Irénée. "Voilà. Maintenant, vous savez qu\'il y a une étagère au fond."' },
  souffle: { none: '"Balthus", souffle quelqu\'un dans le noir. "Pardon. Je suis derrière vous. Non. À gauche. Voilà."', member: '"J\'ai fait votre lit", dit Balthus. "Le vôtre, ou le mien. Il faisait noir. En tout cas, un lit est fait."', ex: '"Elle dit qu\'on ne pense plus à vous", dit Balthus. "Elle le dit tous les jours."', rival: '"Vous faites du bruit en marchant", dit Balthus. "C\'est joli. Ne répétez pas que j\'ai dit cela."' },
};
/** Said in passing by who sees the suit of another house on the traveller. */
export const DRESSED = { rendre: 'On regarde votre besace bleue, puis ses propres poches. On a l\'air de chercher ce qu\'on vous doit.', garder: 'On regarde votre tablier, et on range machinalement ce qui traîne.', souffle: 'On regarde votre cape, et on baisse la voix sans savoir pourquoi.' };
