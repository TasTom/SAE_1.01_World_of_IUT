// The four feasts of the year, on the square of Clairval. Two weeks each; the people and the things
// below only stand there while it lasts. A feast is a string of steps: somebody or something to go
// and see, a few lines, sometimes a question. A wrong answer costs nothing and says why.
// A feast left half done waits, where it was, for the next year.
// Pure data; what happens is in play.mjs. Notes: docs/ALMANAC.md.

const SQUARE = 'village';
// go: said in the almanac while the step waits. `choices`: [label, answer, right]; the last step gives `ends`.
const step = (at, go, text, choices) => ({ at, go, text, ...(choices ? { choices: choices.map(([label, say, right]) => ({ label, say, right: !!right })) } : {}) });
const end = (at, go, text, ends) => ({ at, go, text, ends: ends.map(([label, say]) => ({ label, say })) });
// lines: [from that step on, what they say]; once it is over, one line for each way it ended.
const person = (key, x, y, name, art, colors, lines, done, more = {}) => ({ key, x, y, name, art, colors, lines, done, ...more });
const thing = (key, x, y, name, look, lines, more = {}) => ({ key, x, y, name, look, lines, ...more });

export const FEASTS = [
  { id: 'hiver', name: 'La Veillée longue', short: 'Veillée', motto: 'Une bougie à la fenêtre, pour chacun de ceux qui ne sont pas là.',
    about: ['Du 20 décembre au 3 janvier. La plus longue nuit de l\'année ne se garde pas : elle se traverse.', 'À Clairval, on allume à chaque fenêtre une bougie par absent. On les compte le premier soir. Le compte est toujours juste. Il l\'a toujours été.'],
    gift: 'veillee',
    people: [
      person('ovide', 27, 27, 'Ovide, qui coule les bougies', 'orren', ['#d8b090', '#d8d4cc', '#5a4030', '#7a3a34', '#2c2834', '#8a4434', '#e0b060', '#ffd890'], [
        [0, 'Ovide a de la cire jusqu\'aux sourcils. Il compte sur ses doigts, arrive au bout, et recommence.'], [1, '"Quarante et un noms, quarante-deux bougies. Une bougie, ça ne se trompe pas. C\'est donc nous."'],
        [5, '"Alors c\'était cela", dit Ovide. Il regarde la petite, puis vous, puis la petite.']],
        ['"On l\'a donc laissée brûler", dit Ovide. "J\'en coulerai quarante-deux, l\'an prochain. Et une de plus, si jamais."', '"Vous l\'avez gardée ? Elle a de quoi tenir trois hivers", dit Ovide. "Ne la rangez pas trop bien. Une bougie rangée, c\'est de la cire."', '"Près du puits, avec ce vent, elle n\'aurait pas dû tenir la nuit", dit Ovide. "Elle a tenu. Je ne sais pas qui l\'abritait."']),
      person('berthilde', 19, 28, 'Berthilde, qui compte les fenêtres', 'mira', ['#c89a80', '#e0dcd8', '#4a4048', '#5a5a78', '#2c2a38', '#4c4a6a', '#a8a0c8', '#e8e0ff'], [
        [0, '"Trente-deux, trente-trois... Ne me parlez pas. Trente... Bon. Un, deux."'], [3, '"La troisième fenêtre de l\'auberge", dit Berthilde. "La chambre où personne ne dort."']],
        ['"Quarante-deux", dit Berthilde, très satisfaite. "Un compte rond."', '"Il en manque une", dit Berthilde. "Je sais où elle est. Je la compte quand même."', '"Quarante et une aux fenêtres, une au bord du puits", dit Berthilde. "De loin, on dirait qu\'il y a une fenêtre en bas."']),
      person('fleurette', 33, 29, 'Fleurette, huit ans', 'bard', ['#f0c0a0', '#c87a3c', '#6a4a3a', '#c84a4a', '#3a3040', '#d85a50', '#f0d8a0', '#ffe8b0'], [
        [0, 'Fleurette fait fondre de la neige dans ses moufles. Elle vous regarde de côté, comme quelqu\'un qui a une chose à dire et qui préfère qu\'on la devine.'], [6, '"Vous avez mis le temps", dit Fleurette.']],
        ['"Elle est rallumée ?" demande Fleurette. "Alors il viendra. Ou elle. Vous leur montrerez où sont les bols."', '"Vous l\'avez toujours ?" demande Fleurette. Elle vérifie dans votre poche. "Bon."', '"Il a dit merci ?" demande Fleurette. "Il ne sait pas dire. Moi non plus, au début, avec les gants de Mamie."'], { size: 0.72 }),
    ],
    things: [
      thing('planche', 30, 27, 'La planche aux quarante et un noms', 'feste-planche', [[0, 'Une longue planche couverte de bougies, avec un nom gravé devant chacune. Il fait doux tout autour.']]),
      thing('fenetre', 14, 11, 'Une bougie à la troisième fenêtre', 'feste-fenetre', [[0, 'Sous l\'auberge, le reflet d\'une bougie tremble sur la neige. Il y en a à toutes les fenêtres.'], [4, 'La bougie de la chambre vide. Elle est plus vieille que les autres : elle a coulé, on l\'a refondue, elle a recoulé.']]),
    ],
    steps: [
      step('ovide', 'Parler à Ovide, devant la planche aux bougies, sur la place de Clairval.', ['Ovide est couvert de cire. Il a coulé quarante et une bougies, une par absent, et il en a compté quarante-deux allumées.', '"Je les ai faites de mes mains. Il y en a une qui n\'est pas à moi", dit-il. "Quelqu\'un attend quelqu\'un, et ne l\'a pas dit."', '"Lisez la planche. Moi, je n\'y vois plus que des flammes."']),
      step('planche', 'Lire les noms sur la planche aux bougies.', ['Le fils d\'Aveline, parti vendre des bérets. Le frère de Gaspard, parti chercher du bois en l\'an du grand froid. Le chien de tout le monde. Un enfant, Lou, écrit d\'une vieille main très droite.', 'Quarante et un noms. Au bout de la planche, il y a un trou de plus, percé de travers, à hauteur d\'enfant. Pas de nom devant.']),
      step('berthilde', 'Demander à Berthilde, à l\'ouest de la place, quelle fenêtre a une bougie de trop.', ['"Attendez que je finisse. Quarante et un. Quarante-deux. Voilà."', '"C\'est l\'auberge. Troisième fenêtre. L\'aubergiste ne loue pas cette chambre, il dit que le lit est déjà promis."'], [
        ['"Promis à qui ?"', '"C\'est ce que j\'ai demandé", dit Berthilde. "Il m\'a répondu : à celui qui le prendra. Allez voir la bougie. Les vieilles bougies parlent."', true],
        ['"C\'est une erreur de l\'aubergiste."', '"Il s\'est trompé d\'assiette, de prix et de femme", dit Berthilde. "Jamais de fenêtre."'],
        ['"Je vais la souffler, le compte sera bon."', 'Berthilde vous regarde longtemps. "Vous savez comment s\'appellent les gens qui soufflent une bougie pour que le compte soit bon ?" Au fond du puits, quelque chose tousse.']]),
      step('fenetre', 'Regarder la bougie de la troisième fenêtre, devant l\'auberge.', ['La cire est faite de tous les bouts de l\'année dernière, et de ceux d\'avant. On y voit des couches, comme dans un arbre. Vingt au moins.', 'Sous le bougeoir, un papier plié. Vingt écritures différentes, une par hiver, et toujours la même ligne : "Pour qui arrivera."', 'La dernière est écrite très gros, avec une faute, et un soleil.']),
      step('ovide', 'Rapporter le papier à Ovide.', ['Ovide lit le papier. Il l\'éloigne, il le rapproche.', '"Vingt ans que quelqu\'un en allume une de plus, et moi je recompte", dit-il. "Mais c\'est pour qui ?"'], [
        ['"Pour un mort que l\'on n\'ose pas nommer."', '"Ceux-là, on les nomme", dit Ovide. "C\'est même tout ce que l\'on sait faire pour eux. Cherchez encore."'],
        ['"Pour personne."', '"Personne, ça ne prend pas de bougie", dit Ovide. "Personne, ça voit dans le noir."'],
        ['"Pour quelqu\'un qui n\'était pas encore arrivé."', 'Ovide pose sa louche. "Quelqu\'un qu\'on attend sans savoir qui. Sacrée idée. Il faut avoir huit ans, pour une idée pareille." Il se tourne vers la petite aux moufles.', true]]),
      step('fleurette', 'Parler à Fleurette, qui fait semblant de regarder la neige.', ['"Avant, c\'était Mamie", dit Fleurette. "Elle allumait celle de personne. L\'an dernier, c\'était mon tour. J\'ai écrit le papier toute seule."', '"Et vous, vous êtes arrivé quand ? Un soir ? Est-ce que le feu crépitait encore ?"', 'Elle compte sur ses moufles. Il n\'y a pas de doigts, c\'est long.', '"Alors c\'était la vôtre", dit-elle.']),
      end('planche', 'Décider, devant la planche, de ce que devient la quarante-deuxième bougie.', ['La quarante-deuxième bougie est posée au bout de la planche. Elle brûlait déjà quand vous marchiez encore dans la forêt, et que vous ne saviez pas qu\'il y avait un village.', 'Vous êtes là. Elle a fini son travail. Fleurette et Ovide vous laissent la place, et regardent très fort ailleurs.'], [
        ['La laisser brûler, pour le prochain', 'Vous prenez la plume. Sous les vingt et une lignes, vous en écrivez une de plus : "Pour qui arrivera." On remet la bougie à la troisième fenêtre. De la route, on ne voit qu\'elle.'],
        ['La souffler, et la garder sur vous', 'Vous soufflez. Un fil de fumée monte, tout droit. Personne n\'est triste : elle est allée jusqu\'au bout. Dans votre poche, elle reste tiède très longtemps.'],
        ['La porter au bord du puits', 'Vous la posez sur la margelle. En bas, une flamme s\'allume aussi, à l\'envers. Quelqu\'un l\'abrite de la main, maladroitement, comme on tient une chose que l\'on n\'a pas demandée.']]),
    ] },

  { id: 'printemps', name: 'Le Grand Rendu', short: 'Rendu', motto: 'Tout ce qui a été prêté rentre à la maison, avec une histoire en plus.',
    about: ['Du 20 mars au 2 avril. On rend ce que l\'on a emprunté dans l\'année : les échelles, les bols, les excuses.', 'Kovak ne vient jamais. Il paraît qu\'il a reçu l\'invitation, et qu\'il l\'a gardée.'],
    gift: 'rendu',
    people: [
      person('fantine', 27, 27, 'Fantine, qui a prêté son échelle', 'mira', ['#e0b090', '#7a4a2a', '#5a4030', '#d8a848', '#3a3a4a', '#6a9a58', '#e8d080', '#fff0a0'], [
        [0, 'Fantine regarde des guirlandes par terre, puis le haut des arbres, puis les guirlandes.'], [1, '"Mon échelle est chez Gonzague", dit Fantine. "Depuis trois ans. Il dit qu\'il s\'en sert."'], [5, '"Oh", dit Fantine en ouvrant la marmite. "C\'est donc là que je mettais mes parapluies."'], [6, 'Fantine est en haut de l\'échelle. On ne voit que ses sabots, et ils ont l\'air content.']],
        ['"Un miroir, au fond d\'un puits", dit Fantine. "Au moins, il ne l\'aura pas emprunté."', '"Il est toujours sur la table", dit Fantine. "On tourne autour. On attend de voir qui rougira."', '"Vous l\'avez sur vous ?" demande Fantine. "Alors c\'est un prêt. Notez-le."']),
      person('gonzague', 20, 29, 'Gonzague, qui rendra demain', 'orren', ['#d0a080', '#5a3a28', '#4a3a30', '#5a7a9a', '#2a3040', '#4a6a8a', '#c8a060', '#ffe0a0'], [
        [0, 'Gonzague tient une échelle debout, à deux mains, l\'air de rien. En haut de l\'échelle, il y a un chat.'], [2, '"Je la rends dès qu\'il descend", dit Gonzague. "Il descendra dès qu\'il aura son panier."'], [6, 'Le chat dort dans son panier. Gonzague ne sait plus quoi faire de ses mains.']],
        ['"Moi, je lui aurais rendu tout de suite", dit Gonzague. Fantine tousse.', '"Il est joli, ce miroir", dit Gonzague. "Je pourrais l\'emprunter ?"', '"Vous l\'avez gardé ?" demande Gonzague avec un respect nouveau.'], { cat: true }),
      person('nanette', 34, 28, 'Nanette, aux quatre poules', 'lys', ['#d8a888', '#c8b8a8', '#6a4a3a', '#a85a6a', '#3a3038', '#b86a70', '#f0c0a0', '#ffd8c0'], [
        [0, 'Quatre poules couvent dans un panier à chat. Nanette leur chuchote des compliments.'], [3, '"Je le rends dès que j\'ai ma marmite. Il faut bien que je les mette quelque part, ces œufs", dit Nanette.'], [6, 'Les poules ont pris la marmite. Elles trouvent que c\'est mieux chauffé.']],
        ['"Un miroir ! Les poules se seraient battues avec", dit Nanette.', '"Une poule s\'est regardée dedans", dit Nanette. "Elle a pondu double, par vanité."', '"Gardez-le", dit Nanette. "Mais pas trop."']),
    ],
    things: [
      thing('table', 30, 27, 'La table des choses rendues', 'feste-table', [[0, 'Une grande table, presque vide. Une pancarte : "Ici, on pose, et l\'on ne dit pas que c\'était un oubli."'], [6, 'Des bols, des livres, une botte, un pardon plié en quatre. Et tout au bout, une chose que personne n\'a vue arriver.']]),
    ],
    steps: [
      step('fantine', 'Parler à Fantine, sur la place de Clairval.', ['"On ne peut pas commencer", dit Fantine. "Pour accrocher les guirlandes, il me faut mon échelle. Je l\'ai prêtée."', '"Je ne la réclame pas. On ne réclame pas, un jour pareil. Je dis seulement à voix haute, et du côté de Gonzague, que je ne la réclame pas."']),
      step('gonzague', 'Aller voir Gonzague, à l\'ouest, celui qui tient l\'échelle.', ['"Je la rendais", dit Gonzague. "Là. J\'allais le faire. Mais il y a le chat."', '"Il ne descend que pour son panier. Son panier, je l\'ai prêté à Nanette. Elle y a mis ses poules. Trouvez-moi le panier, et je suis un homme honnête."']),
      step('nanette', 'Demander le panier du chat à Nanette.', ['"Le panier ? Avec joie", dit Nanette. "Mais les œufs ? Il me faudrait ma marmite. La grande. Je l\'ai prêtée."', 'Elle baisse la voix. "Je ne veux pas dire à qui. Elle est susceptible. Elle range ses parapluies dedans."', 'Sur la place, Fantine éternue.']),
      step('nanette', 'Trouver comment dénouer l\'affaire, avec Nanette.', ['Fantine attend l\'échelle de Gonzague, qui attend le panier de Nanette, qui attend la marmite de Fantine.', 'Ils sont tous les trois d\'une politesse parfaite. Cela peut durer un siècle. Cela dure depuis trois ans.'], [
        ['Leur dire de tout rendre en même temps, à trois', 'On compte. Un, deux, trois. Personne ne bouge. "Je vérifiais que vous le faisiez", disent-ils tous les trois.'],
        ['Garder les trois objets jusqu\'à ce qu\'ils s\'arrangent', '"Quelqu\'un a déjà proposé cela, une fois", dit Nanette. "Un monsieur très bien, dans une flaque. On n\'a jamais revu l\'armoire de ma tante."'],
        ['Poser votre manteau par terre, pour les œufs', '"Tenez", dites-vous. Vous n\'attendez rien, et tout le monde s\'en aperçoit en même temps. Nanette rougit. Elle pose les œufs dans votre manteau, une poule vous adopte, et le panier est libre.', true]]),
      step('gonzague', 'Porter le panier au chat de Gonzague.', ['Le chat voit le panier. Il descend l\'échelle barreau par barreau, comme un maire. Il s\'assoit dedans et il regarde ailleurs.', '"Eh bien voilà", dit Gonzague. Il prend l\'échelle sur l\'épaule, il traverse toute la place avec, et il la pose devant Fantine. Il est très droit. "Je te la rends."', 'Trois ans qu\'il cherchait cette phrase.']),
      step('fantine', 'Retourner voir Fantine, qui a quelque chose à rendre.', ['Fantine ne dit rien. Elle rentre chez elle. On entend beaucoup de parapluies tomber.', 'Elle ressort avec une marmite, et elle la porte à Nanette. "J\'avais oublié", dit-elle. C\'est faux, et Nanette répond : "Moi aussi." C\'est faux aussi.', 'On vous rend votre manteau. Il y a un œuf dans la poche, et tout le monde fait semblant de ne pas savoir.']),
      end('table', 'Regarder ce qui reste sur la table des choses rendues.', ['La table est pleine, puis elle est vide : chacun est reparti avec ce qui était à lui. Il reste une seule chose, au bout.', 'C\'est un petit miroir de poche, très propre. Au dos, un papier est collé avec un soin extraordinaire : "Emprunté. K."', 'Personne ne se rappelle le lui avoir prêté. Personne ne l\'a vu venir. Il a dû hésiter longtemps, au bord de la table.'], [
        ['Le descendre au fond du puits, avec un merci', 'Vous l\'attachez à la corde du seau, avec un mot : "Bien reçu. Vous pouvez le garder, maintenant qu\'on vous le donne." La corde remonte sans le miroir. Elle a été enroulée, très proprement.'],
        ['Le laisser sur la table, qu\'il voie que l\'on n\'y touche pas', 'On laisse la table dehors toute la nuit. Au matin, le miroir est au même endroit. À côté, il y a une cuillère. Le lendemain, il y en a deux.'],
        ['Le garder, et lui devoir quelque chose', 'Vous le mettez dans votre poche. C\'est la première fois que quelqu\'un doit un objet à Kovak, et non l\'inverse. Quelque part en bas, on ouvre un registre, et on ne sait pas dans quelle colonne l\'écrire.']]),
    ] },

  { id: 'ete', name: 'La Nuit courte', short: 'Nuit courte', motto: 'Elle est si petite que l\'on veille, pour qu\'elle ne soit pas seule.',
    about: ['Du 19 juin au 2 juillet. Personne ne dort : la nuit la plus courte de l\'année a peur du noir.', 'Les enfants jurent tous qu\'ils en verront la fin. En vingt ans, aucun ne l\'a vue. Il s\'en est fallu, chaque fois, de cinq minutes.'],
    gift: 'nuitcourte',
    people: [
      person('ludivine', 27, 27, 'Ludivine, veilleuse d\'une nuit', 'mira', ['#c89070', '#2a2028', '#4a3a48', '#4a5aa0', '#28283c', '#38488a', '#a8b8f0', '#ffe8a0'], [
        [0, 'Ludivine allume des lampions, les éteint, les rallume. "Il faut qu\'elle sache qu\'on est là, sans qu\'elle se sente surveillée."'], [6, 'Ludivine parle tout bas. Elle a mis un doigt sur ses lèvres et n\'a pas pensé à l\'enlever.']],
        ['"Il a vu le soleil, et il a dit : c\'est tout ?" raconte Ludivine. "Puis il l\'a regardé jusqu\'à midi."', '"Il ronflait", dit Ludivine. "Il jure que non. Il raconte le matin à tout le monde, avec vos mots à vous."', '"De là-haut, il a tout vu, les yeux fermés", dit Ludivine. "Ne me demandez pas comment."']),
      person('timoleon', 33, 29, 'Timoléon, sept ans, qui ne dormira pas', 'bard', ['#eab890', '#d8b060', '#6a4a30', '#e08a3a', '#3a3a50', '#d87a30', '#fff0a8', '#ffe070'], [
        [0, '"Je ne suis pas fatigué", dit Timoléon. Vous ne lui aviez rien demandé.'], [2, '"Une histoire. De l\'eau froide. Et quelqu\'un qui compte les étoiles avec moi", dit Timoléon. "J\'ai réfléchi toute l\'année."'], [5, '"TROIS ?" répète Timoléon, à intervalles réguliers. "Trois !"']],
        ['"C\'était rose", dit Timoléon. "Puis c\'était jaune. Il ne faut pas s\'arrêter à rose, les gens s\'arrêtent toujours à rose."', '"Je l\'ai vu", dit Timoléon. "Il y avait un coq, et du brouillard sur le pont, et vous avez dit : voilà. Exactement comme si j\'y étais."', '"On est monté plus haut que la nuit", dit Timoléon. "J\'ai senti quand on est passé."'], { size: 0.7 }),
      person('corneille', 20, 28, 'Corneille, conteur, un peu long', 'bard', ['#c8987a', '#e8e4dc', '#4a4038', '#7a5a9a', '#2c2838', '#6a4a8a', '#d8c0f0', '#fff0c8'], [
        [0, '"Il était une fois, ou deux, car les avis divergent..." Autour de Corneille, six personnes dorment assises.'], [3, 'Corneille écoute. On lui raconte enfin une histoire, et il la trouve un peu courte.']],
        ['"L\'enfant a vu l\'aube, et moi, je n\'ai pas pu finir", dit Corneille. "Je le note : il faut des histoires plus courtes que la nuit."', '"Vous racontez bien les matins", dit Corneille. "C\'est difficile, les matins. Il ne s\'y passe rien, et c\'est tout."', '"Je l\'ai mis dans une histoire", dit Corneille. "J\'en suis au premier barreau de l\'échelle."']),
    ],
    things: [
      thing('seau', 30, 27, 'Le seau d\'eau froide', 'feste-seau', [[0, 'Un seau d\'eau tirée du puits, posé sous les lampions. On s\'y passe le visage, quand les paupières tombent.']]),
      thing('lunette', 36, 26, 'La lunette aux étoiles', 'feste-lunette', [[0, 'Une longue-vue sur trois pieds. Quelqu\'un a mis une caisse devant, pour les petits.']]),
    ],
    steps: [
      step('ludivine', 'Parler à Ludivine, sous les lampions de la place de Clairval.', ['"Elle dure à peine le temps d\'une chanson", dit Ludivine. "Alors on lui tient compagnie. C\'est la moindre des choses."', '"Il y a Timoléon. Tous les ans, il veut voir la fin de la nuit. Tous les ans, il s\'endort cinq minutes avant. L\'an dernier, il en a pleuré jusqu\'au soir."', '"Aidez-le. Moi, je tiens les lampions."']),
      step('timoleon', 'Parler à Timoléon, qui n\'est pas fatigué.', ['"Je m\'endors toujours juste avant", dit Timoléon. "C\'est elle qui le fait exprès. Elle ne veut pas qu\'on la voie partir."', '"J\'ai un plan. Il me faut une histoire qui n\'endort pas, de l\'eau très froide, et quelqu\'un qui compte les étoiles avec moi. Vous savez compter ?"']),
      step('corneille', 'Trouver, chez Corneille, une histoire qui n\'endort pas.', ['"Une histoire qui n\'endort pas ?" Corneille a l\'air blessé. "J\'en connais quatre cents."', 'Il ouvre la bouche. Quelqu\'un, derrière vous, glisse de sa chaise en dormant.'], [
        ['Celle du roi qui avait douze fils', 'Au troisième fils, vous fermez les yeux un instant. Quand vous les rouvrez, il en est au neuvième, et Timoléon bave un peu.'],
        ['Celle que Timoléon raconterait lui-même', 'Corneille se tait. C\'est la première fois depuis le printemps. Timoléon monte sur une caisse et raconte : il y a un loup, il explose, il revient. Personne ne dort plus sur la place, ni dans la rue d\'après.', true],
        ['Celle qui fait très peur', 'C\'est une réussite. Timoléon est bien réveillé. Il est aussi sous la table, et il refuse d\'en sortir avant l\'hiver.']]),
      step('seau', 'Aller voir le seau d\'eau froide, avec Timoléon.', ['Timoléon plonge la tête entière, ressort, crie, et rit.', 'L\'eau se calme. Dedans, il y a les lampions, la lune, et vous deux. Derrière, un peu en retrait, un visage de trop retient un bâillement, très mal.', '"Lui aussi, il attend le matin", dit Timoléon. "Il n\'a jamais dû le voir. Il tient mieux que moi." Il lui fait un signe. Le visage regarde s\'il y a quelqu\'un derrière lui.']),
      step('lunette', 'Compter les étoiles avec Timoléon, à la lunette.', ['Timoléon bâille. Il a mis ses doigts sur ses paupières pour les tenir. "Comptez", dit-il. "Comptez avec moi. Vite."', 'Il y en a beaucoup. Vraiment beaucoup.'], [
        ['Compter très exactement, une par une', '"Cent douze, cent treize", dites-vous. C\'est régulier, c\'est doux, c\'est un peu comme des moutons. Timoléon tombe en avant. On le rattrape de justesse. Il faut trouver autre chose.'],
        ['"Il y en a trois."', '"TROIS ?" Timoléon a les yeux grands ouverts. "Trois ? Mais regardez ! Là, déjà ! Et là !" Il est si indigné qu\'il en compte deux cents d\'une traite, pour vous apprendre.', true],
        ['Dire qu\'elles sont trop nombreuses', '"Bon", dit Timoléon, raisonnable. Et comme il n\'y a plus rien à faire, ses yeux se ferment.']]),
      step('ludivine', 'Prévenir Ludivine : l\'est devient gris.', ['"Encore cinq minutes", dit Ludivine. "Les cinq pires. C\'est là qu\'il tombe, tous les ans."', 'Elle éteint les lampions un par un. Plus personne ne parle. Au-dessus du pont, la nuit ramasse ses affaires, sans bruit, comme quelqu\'un qui ne veut pas déranger.']),
      end('timoleon', 'Rejoindre Timoléon, cinq minutes avant l\'aube.', ['Timoléon est assis sur la caisse, tout droit. Il n\'a pas crié, il n\'a pas prévenu. Il dort.', 'Il reste cinq minutes. Il a le poing fermé sur votre manche.'], [
        ['Le réveiller', '"Timoléon. Maintenant." Il ouvre un œil, puis l\'autre. Le ciel devient rose, puis jaune, et il ne dit rien du tout, lui qui parle toujours. À la fin, il fait au revoir de la main, vers l\'ouest. "Elle est partie contente", dit-il.'],
        ['Le laisser dormir, et lui garder le matin', 'Vous regardez pour deux. Le coq, le brouillard sur le pont, la première fenêtre. À son réveil, vous lui racontez tout, lentement, sans rien arranger. "Alors je l\'ai vu", dit Timoléon. Et c\'est vrai.'],
        ['Le porter, endormi, jusqu\'en haut du clocher', 'Il ne pèse rien. Cent marches. Là-haut, le soleil arrive un peu plus tôt que pour les autres. Il lui tombe sur les paupières, et Timoléon sourit sans se réveiller. En bas, dans le puits, quelqu\'un vient de comprendre à quoi servent les bras.']]),
    ] },

  { id: 'automne', name: 'La Soupe aux restes', short: 'Soupe', motto: 'Chacun apporte ce qui lui reste. Cela fait toujours un repas.',
    about: ['Du 21 septembre au 4 octobre. On sort la grande marmite, et chacun y met ce qui lui reste.', 'On garde toujours un fond pour l\'année suivante. En comptant bien, il y a dans cette soupe une carotte de l\'an du Bris.'],
    gift: 'soupe',
    people: [
      person('dorothee', 27, 27, 'Dorothée, qui tient la louche', 'lys', ['#d8a080', '#8a4a2a', '#5a3a28', '#c86a34', '#3a2c2c', '#b85a30', '#f0c070', '#ffe0a0'], [
        [0, '"On goûte, on ne critique pas", dit Dorothée. Elle a une louche dans chaque main.'], [1, '"Il manque quelque chose", dit Dorothée. "Ce n\'est pas du sel. Ce n\'est jamais du sel, et tout le monde dit du sel."'], [6, 'Dorothée ne tient plus la louche. Elle s\'est assise. On n\'avait jamais vu cela.']],
        ['"Le bol était vide, au matin", dit Dorothée. "Et lavé. On ne le lui avait pas demandé."', '"Le facteur en a pris trois fois", dit Dorothée. "Il dit qu\'il la distribuera."', '"Elle mijote encore", dit Dorothée. "Il y a un bout de vous dedans, maintenant. Façon de parler. J\'espère."']),
      person('simeon', 34, 28, 'Siméon et sa moitié d\'oignon', 'orren', ['#c89878', '#6a5a4a', '#5a4434', '#8a8a4a', '#33302c', '#74743c', '#d8d090', '#fff0b0'], [
        [0, 'Siméon tient une moitié d\'oignon derrière son dos. Il pleure un peu. "C\'est l\'oignon", dit-il.'], [3, '"L\'autre moitié est arrivée", dit Siméon. Il pleure toujours. "C\'est l\'oignon", dit-il.']],
        ['"On a refait un oignon entier", dit Siméon. "Il est tordu. On l\'a mangé."', '"Mon frère a pris le bol du facteur pour le sien", dit Siméon. "On s\'est fâché deux minutes. C\'était très agréable."', '"L\'an prochain, on apportera un poireau", dit Siméon. "Chacun un bout."']),
      person('silvere', 19, 30, 'Silvère, sur sa valise', 'hero', ['#c8a088', '#4a4048', '#4a3c3c', '#5a6270', '#2c2e38', '#4c5464', '#98a4b8', '#d8e0f0'], [
        [0, 'Un homme est assis sur sa valise, au bord de la place, assez loin pour que l\'on ne pense pas qu\'il attend.'], [4, '"Non, merci", dit Silvère. "Je n\'ai rien apporté. Vraiment rien. J\'ai regardé."'], [6, 'Silvère a de la soupe au menton. Sa valise est ouverte. Elle est vide, et il n\'a plus l\'air de s\'en excuser.']],
        ['"J\'ai porté le bol moi-même", dit Silvère. "Je sais ce que c\'est, de regarder de loin."', '"On m\'a demandé de revenir demain", dit Silvère. "Demain. Vous vous rendez compte ?"', '"Je surveille le feu, la nuit", dit Silvère. "On m\'a donné la louche. La petite."']),
    ],
    things: [
      thing('marmite', 30, 27, 'La grande marmite', 'feste-marmite', [[0, 'Une marmite où l\'on pourrait dormir. Cela sent l\'automne entier, et un peu la chaussette, mais personne n\'en parle.'], [6, 'La soupe tourne toute seule. C\'est exactement ce qu\'il fallait.']]),
      thing('panier', 22, 26, 'Le panier des restes', 'feste-panier', [[0, 'Des fanes, une croûte, trois haricots très unis. Chacun pose, personne ne regarde ce que pose l\'autre.']]),
    ],
    steps: [
      step('dorothee', 'Parler à Dorothée, devant la grande marmite de Clairval.', ['"Goûtez", dit Dorothée. C\'est chaud, c\'est bon, et, au bout, il y a comme une marche qui manque.', '"Vous voyez ? Tout le monde y a mis quelque chose, et ce n\'est pas fini. Je cherche depuis hier."', '"Commencez par le panier. On a peut-être oublié un reste."']),
      step('panier', 'Fouiller le panier des restes.', ['Des fanes de radis. Une croûte signée d\'une petite dent. Trois haricots.', 'Au fond, une pelure d\'oignon. Elle s\'arrête net, au milieu. Il y a donc quelque part une moitié d\'oignon qui n\'a pas osé.']),
      step('simeon', 'Parler à Siméon, qui cache une moitié d\'oignon.', ['"Mon frère a l\'autre moitié", dit Siméon. "On a partagé l\'oignon le jour où l\'on a partagé la maison. On ne se parle plus. On ne sait plus pourquoi, mais on y tient."', '"Il est là-bas. Il me regarde ? Non, ne vous retournez pas !"'], [
        ['"Mettez la vôtre, il mettra la sienne."', '"C\'est ce qu\'il attend que je fasse !" dit Siméon. À vingt pas, une voix crie : "C\'est ce qu\'il attend que je fasse !"'],
        ['"La soupe a besoin d\'un oignon entier."', 'Siméon réfléchit. "Pour la soupe, alors", dit-il très fort. "Pour la soupe", répond la voix. Deux moitiés tombent dans la marmite au même instant. Elles ne vont plus très bien ensemble : elles ont séché chacune de son côté. En cuisant, cela s\'arrange.', true],
        ['"Je m\'en passerai."', '"Tout le monde s\'en passe", dit Siméon, et il pleure. "C\'est l\'oignon."']]),
      step('dorothee', 'Faire goûter la soupe à Dorothée.', ['Dorothée goûte. "C\'est mieux. C\'est beaucoup mieux. Il manque encore quelque chose."', 'Elle suit votre regard. Au bord de la place, un homme est assis sur sa valise. Il n\'a pas bougé depuis le matin. "Celui-là, il dit non merci à chaque fois", dit-elle. "Allez-y, vous. Vous savez ce que c\'est, d\'arriver."']),
      step('silvere', 'Parler à Silvère, assis sur sa valise.', ['"C\'est gentil", dit Silvère. "Mais il faut apporter quelque chose, et je n\'ai rien. J\'ai tout laissé en route, au fur et à mesure. J\'ai regardé dans la valise. Il y a une valise."', 'Son ventre fait un bruit de charrette. Il tousse par-dessus, trop tard.'], [
        ['Lui donner discrètement une carotte à apporter', 'Il la prend, il la regarde, il vous la rend. "Vous seriez gentil deux fois, et moi, je n\'aurais toujours rien", dit-il.'],
        ['"Vous avez faim. C\'est ce qui nous manque."', 'Silvère ne comprend pas. "Là-bas, ils ont tous grignoté depuis hier", dites-vous. "Ils goûtent, ils discutent. Il nous faut quelqu\'un qui ait vraiment faim." Il se lève. Il prend sa valise, puis il la repose.', true],
        ['Lui dire que cela ne fait rien', '"Si", dit Silvère doucement. "Un peu."']]),
      step('marmite', 'Regarder Silvère goûter la soupe.', ['On lui tend un bol. Il le tient à deux mains. Il boit, sans rien dire, tout, d\'un seul trait, et il ferme les yeux.', 'La place entière s\'est tue. On entend le feu. "Oh", dit Silvère.', 'C\'était cela. Dorothée goûte à son tour, et elle s\'assoit. Il manquait quelqu\'un à qui cela fasse du bien.']),
      end('marmite', 'Décider du dernier bol, devant la marmite.', ['La nuit tombe. Tout le monde a eu deux fois de la soupe. Il reste un bol, un seul, et cette fois-ci, personne n\'a plus faim.', '"C\'est à vous de dire", déclare Dorothée. "C\'est vous qui avez trouvé ce qui manquait."'], [
        ['Le poser au bord du puits', 'La vapeur descend au lieu de monter. "Ce n\'est pas un marché", dites-vous vers le bas. "C\'est de la soupe." Il y a un très long silence, puis un bruit de cuillère, tout petit, de quelqu\'un qui ne veut pas que cela se sache.'],
        ['Le garder au chaud pour le facteur', 'Il arrive à minuit, trempé, avec un sac vide. Il ne s\'attendait à rien. Il mange debout, puis assis, puis il raconte toute sa tournée, et l\'on sait enfin ce que devient tout le monde.'],
        ['Le reverser dans la marmite, pour l\'an prochain', 'On couvre. On garde un petit feu dessous. "Voilà", dit Dorothée. "C\'est commencé." La soupe de l\'année prochaine aura le goût de ce soir, et personne ne saura dire pourquoi.']]),
    ] },
];
export const FEAST_BY_ID = Object.fromEntries(FEASTS.map(feast => [feast.id, feast]));
export const FEAST_SQUARE = SQUARE;
export const placeId = (feast, key) => `feste.${feast.id}.${key}`;

// What Madame Quantième sews for whoever saw a feast to its end.
const suit = (id, name, text, trait) => ({ id: 'feste.' + id, kind: 'armor', name, text, trait });
export const FEAST_ARMS = [
  suit('veillee', 'Manteau de la Veillée', 'Doublé de laine et de bouts de chandelle. Il éclaire un peu devant, et beaucoup derrière.', { armor: 0.05, kindle: 0.01 }),
  suit('rendu', 'Gilet du Grand Rendu', 'Onze poches, toutes à vous. On y retrouve toujours une chose que l\'on croyait prêtée.', { gold: 0.1, flask: 0.12 }),
  suit('nuitcourte', 'Chemise de la Nuit courte', 'Bleue en haut, rose en bas. On ne la porte pas pour dormir.', { opener: 0.15, luck: 0.03 }),
  suit('soupe', 'Tablier de la Soupe', 'Il a servi à tout le monde. Une tache a la forme de la vallée, et personne n\'ose la laver.', { after: 0.06, armor: 0.04 }),
];

// --- Laid on the square -------------------------------------------------------------------------
const FESTOONS = 8;
export function layFeasts(world) {
  const square = world[SQUARE], crew = (square.crew ??= []);
  crew.push({ id: 'village.quantieme', x: 24, y: 13, type: 'townsfolk', like: 'village.quantieme', almanac: 'keeper', glyph: 'Q', name: 'Madame Quantième, qui tient les jours', art: 'mira', text: ['Madame Quantième tourne une page.'] });
  for (const feast of FEASTS) {
    const here = { after: { feast: feast.id }, almanac: 'feast', feast: feast.id };
    for (const one of feast.people) crew.push({ ...here, id: placeId(feast, one.key), key: one.key, x: one.x, y: one.y, type: 'townsfolk', like: placeId(feast, one.key), glyph: 'N', name: one.name, art: one.art, ...(one.size ? { size: one.size } : {}), text: [one.lines[0][1]] });
    for (const one of feast.things) crew.push({ ...here, id: placeId(feast, one.key), key: one.key, x: one.x, y: one.y, type: 'notice', glyph: '?', look: one.look, verb: 'Regarder :', name: one.name, text: [one.lines[0][1]] });
  }
  // Every refuge dresses up. What hangs there changes with the season; nobody can bump into much.
  for (const area of Object.values(world)) {
    if (!area.safe || area.interior || area.court || area.generated || !area.entities.some(e => ['innkeeper', 'camp'].includes(e.type))) continue;
    const people = [...area.entities, ...(area.doors || []), ...(area.folk || []), ...(area.crew || [])], fire = area.entities.find(e => e.type === 'camp') || area.entities.find(e => e.type === 'innkeeper');
    const open = (x, y) => [-1, 0, 1].every(j => [-1, 0, 1].every(i => area.blocked[y + j]?.[x + i] === false)), spots = [];
    for (let y = 2; y < area.blocked.length - 2; y++) for (let x = 2; x < area.blocked[0].length - 2; x++) {
      const far = Math.hypot(x - fire.x, y - fire.y);
      if (far > 3 && far < 22 && open(x, y) && !people.some(e => Math.abs(e.x - x) < 3 && Math.abs(e.y - y) < 3)) spots.push([x, y, far + ((x * 7 + y * 13) % 11) * 0.6]);
    }
    const taken = [];
    for (const [x, y] of spots.sort((a, b) => a[2] - b[2])) { if (taken.length === FESTOONS) break; if (taken.every(([i, j]) => Math.hypot(i - x, j - y) >= 6)) taken.push([x, y]); }
    (area.crew ??= []).push(...taken.map(([x, y], i) => ({ id: `feste.${area.id}.${i + 1}`, x, y, type: 'festoon', glyph: 'i', name: 'Décor de fête', nth: i, passing: true, after: { feast: 'any' } })));
  }
}
