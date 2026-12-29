// "Quatre bols": what the three houses cannot tell alone. Opens once any of their quests is over.
import { read, heard, event } from './tale-kit.mjs';

export const QUATRE_NAME = 'Quatre bols';
const step = (n, town, giver, name, where, rest) => ({ id: 'quatre.tale' + n, tale: n, share: 'road', order: {}, ...(n > 1 ? { requires: ['quatre.tale' + (n - 1)] } : { requires: [], oneOf: ['rendre.tale6', 'garder.tale6', 'souffle.tale6'] }), town, giver, name, where, ...rest });

export const QUATRE_QUESTS = [
  step(1, 'ordre.cour', 'ordre.cour.sel', `Je reviens, et la suite`, `Le marchand de sel, dans la cour de l'Auberge des Quatre.`, {
    offer: [`Le marchand de sel pèse un petit sac, et le repèse. Il parle si bas qu'il faut se pencher. "J'ai du sel pour quatre portes", dit-il. "Il y en a une qui n'ouvre pas. Cela me fait du reste."`,
      `Vous sortez la clef du milieu. Il la regarde. Il regarde ailleurs. "Il en faut trois", dit-il. "Et ils ont chacun un papier, paraît-il. On me raconte tout, vous savez. On ne fait pas attention à celui qui vend le sel."`,
      `"Si vous montrez un bout, ils montreront le leur. Ils en ont tellement envie. Cela fait vingt ans qu'ils croient l'avoir en entier."`],
    reminder: `Obtenir de Jacquemine, de Philibert et de Violaine leur clef et leur morceau du mot.`,
    hears: {
      'ordre.rendeurs.jacquemine': [`Jacquemine lit les autres bouts par-dessus votre épaule. "Gar", dit-elle. "Je croyais qu'il avait été interrompu." Elle pose sa clef et son papier dans votre main, d'un coup, comme on arrache un pansement.`],
      'ordre.gardeurs.philibert': [`"Il n'y a pas de majuscule à dez-moi", dit Philibert. "Je l'ai toujours su. J'ai préféré ne pas l'indiquer." Il vous confie son bout, entre deux verres. Et sa clef. Il ne vous fait pas signer.`],
      'ordre.souffleurs.violaine': [`"Tendez pas", lit Violaine. "Je n'ai jamais aimé ce début." Elle ne lâche pas tout de suite. "S'il y a un avant, alors ce n'est peut-être pas ce que j'ai fait." Et elle lâche.`],
    },
    needs: [heard('quatre.tale1', 'ordre.rendeurs.jacquemine', `Le bout de Jacquemine : "Je reviens. Gar"`), heard('quatre.tale1', 'ordre.gardeurs.philibert', `Le bout de Philibert : "dez-moi un bol. Ne m'at"`), heard('quatre.tale1', 'ordre.souffleurs.violaine', `Le bout de Violaine : "tendez pas pour manger. S."`)],
    prompt: [`Vous posez les trois bouts sur l'étal, entre deux tas de sel. Le trait de scie passe au milieu des mots. Le marchand s'essuie les mains, longtemps. "Lisez, vous", dit-il. "Je n'ai pas mes lunettes." Il les a sur le nez.`],
    options: [
      { value: 'leave', label: `"Ne m'attendez pas. Je reviens. Gardez-moi un bol."`, wrong: `"Cela ne colle pas au bord", dit le marchand sans regarder les bords. "Le papier, il a l'air de commencer par la bonne nouvelle."` },
      { value: 'keep', label: `"Gardez-moi. Ne m'attendez pas. Je reviens."`, wrong: `"Vous oubliez le bol", dit le marchand, un peu vite. "Je veux dire. On voit un bol, là. C'est écrit."` },
      { value: 'whole', label: `"Je reviens. Gardez-moi un bol. Ne m'attendez pas pour manger. S."`, reward: { gold: 150, xp: 20, item: 'elixir', count: 2 },
        line: [`Le marchand hoche la tête à chaque point. "C'est tout ?" demandez-vous. "C'est un mot pour dire qu'on va être en retard", dit-il. "Il n'y a pas de quoi scier une table."`,
          `De l'autre côté de la cour, trois portes se sont ouvertes en même temps. Ils ont entendu. Chacun regarde la scie que les deux autres n'ont pas apportée.`, `Vous avez trois clefs. La porte du milieu en a trois, des serrures.`],
        after: `Le marchand de sel plie son étal. Il le déplie. "Je ferme de bonne heure, ce soir", dit-il. "Je crois. Je ne sais pas."` },
    ],
    then: [{ when: { finished: ['rendre.tale6', 'garder.tale6', 'souffle.tale6'] }, text: `Il vous regarde. "Vous avez habité les trois", dit-il. "Personne n'avait fait cela. C'est comme cela qu'il fallait faire, je pense."` }],
  }),

  step(2, 'ordre.milieu', 'ordre.milieu.philibert', `Un manteau connaît ses épaules`, `Dans la pièce du milieu, derrière les trois serrures de l'Auberge des Quatre.`, {
    offer: [`Ils sont entrés tous les trois. Ils se tiennent chacun dans son coin, comme si la pièce était mouillée. Il y a un quart de table, un banc, quatre bols. Sur le crochet, un manteau.`,
      `"Alors ils ont trois idées de lui", dit Philibert, tout bas, "et chacune a un trou. Elle n'a plus le visage. Je n'ai plus la voix. Et Violaine n'a plus le nom. On l'aurait croisé dans l'escalier, on lui aurait dit pardon monsieur."`,
      `Il s'arrête. Dehors, on entend quelqu'un poser un petit tas de sel sur le rebord. "Le marchand", dit-il. "Il est là depuis quand, déjà, le marchand ?" Personne ne l'a noté.`],
    reminder: `Regarder le manteau et le sac de sel, dans la pièce du milieu. Puis faire entrer le marchand, et bien choisir quoi lui demander. En parler à Philibert.`,
    needs: [read('ordre.milieu.manteau', `Le manteau sur le crochet`), read('ordre.milieu.sac', `Le sac sous la fenêtre`)],
    brew: [
      { prompt: [`Le marchand de sel est sur le pas de la porte. Il ne passe pas le seuil. Barbe, chapeau, tablier. Philibert et Violaine le regardent. Jacquemine cherche, et ne trouve rien. Que lui demande-t-on ?`], options: [
        { value: 'who', label: `"Qui êtes-vous ?"`, said: `"Le marchand de sel", souffle-t-il. C'est vrai.`, wrong: `On lui en achète pour deux sous. Tout le monde se remercie beaucoup. Il ressort. "On a été idiots", dit Violaine. "Rappelez-le."` },
        { value: 'hat', label: `"Donnez-moi votre chapeau, il fait chaud"`, said: `Il l'ôte. Une oreille est plus haute que l'autre. Violaine fait un pas. Philibert en fait deux. Jacquemine les regarde regarder.` },
        { value: 'pay', label: `"Combien vous doit-on ?"`, said: `Il compte sur ses doigts. Il va jusqu'à vingt, et il recommence.`, wrong: `"Deux sous", dit-il. C'est le prix d'un sac. Philibert paie, demande un reçu, et se frappe le front. "Rappelez-le."` },
      ] },
      { prompt: [`"Il chuchote", dit Philibert. "Je n'entends jamais ce qu'il dit, moi, le marchand." Jacquemine a fermé les yeux. Que lui demande-t-on ?`], options: [
        { value: 'louder', label: `"Parlez plus fort"`, said: `Il ouvre la bouche. Il la referme. Vingt ans que cela dure.`, wrong: `"Il ne faut pas crier, dans cette maison", chuchote-t-il. "On a déjà essayé." Il remet son chapeau. "Rappelez-le", dit Jacquemine.` },
        { value: 'dish', label: `"Combien de sel, dans une soupe pour quatre ?"`, said: `"Une poignée, et on goûte !" Il l'a dit tout haut. Il a l'air le premier surpris. Jacquemine a rouvert les yeux d'un coup. "Et doucement, ma grande", ajoute-t-il, pour la casserole. Violaine s'est assise.` },
        { value: 'sing', label: `"Chantez quelque chose"`, said: `Il chante. C'est épouvantable.`, wrong: `"Il ne chantait pas", dit Philibert. "Cela, je l'ai noté. En rouge." Le marchand s'excuse et sort. "Rappelez-le."` },
      ] },
      { prompt: [`Personne ne parle. Violaine cherche un mot, on voit qu'elle le cherche. Il reste le manteau. Que fait-on ?`], options: [
        { value: 'ask', label: `Lui demander si c'est le sien`, said: `"Je ne voudrais pas réclamer", dit-il.`, wrong: `"Il est très bien sur son crochet", dit-il. "On voit qu'on en a pris soin." Et il sort, à reculons, en saluant. "Rappelez-le !" disent-ils tous les trois.` },
        { value: 'explain', label: `Tout lui expliquer`, said: `Cela commence bien. Il y a un très long passage sur la table.`, wrong: `Ils expliquent tous les trois en même temps. Au bout d'une minute, ils crient. Par la fenêtre, on voit le marchand s'éloigner, en marchant doucement. "Encore", dit Philibert, blanc comme un drap. "On a recommencé. Rappelez-le."` },
        { value: 'hold', label: `Le lui tenir ouvert, sans rien dire`, said: `Vous tenez le manteau. Il se retourne, sans réfléchir, et il passe un bras, puis l'autre. Il met la main dans la poche gauche. Elle est trouée. Il ne la cherche pas : il le savait.` },
      ] },
    ],
    complete: [`"Sylvestre", dit Violaine. Elle ne sait pas d'où cela vient. Philibert vient de le dire aussi. Et Jacquemine. Cela fait trois fois en même temps.`,
      `"Je suis revenu le quatrième soir", dit-il. "Il y avait un vieux monsieur, sur la route, avec un livre énorme. Il ne savait plus où était sa maison. Je l'ai raccompagné. Alban, il s'appelait. Il écrivait tout, c'était fatigant et très gentil."`,
      `"Quand je suis arrivé, vous criiez. C'était à cause de moi. La lampe s'est éteinte. Je me suis dit : j'entrerai quand ils auront fini." Il lisse sa manche. "Vous n'avez jamais fini. Alors j'ai vendu du sel, en attendant. Il m'en restait."`],
    after: `"Vingt ans", dit Philibert. "Sous ma fenêtre. J'ai mis son sel en bocal. J'en ai sept mille." Il ne sait pas s'il doit rire. Violaine rit pour lui.` }),

  step(3, 'ordre.milieu', 'ordre.milieu.sylvestre', `À table`, `Sylvestre, dans la pièce du milieu, à l'Auberge des Quatre.`, {
    offer: [`Sylvestre a mis son tablier. Il a trouvé une casserole, il ne sait pas comment, ses mains savaient. "Doucement, ma grande", lui dit-il.`,
      `"Il faut mettre les bols. On les mettait toujours dans l'ordre où on était arrivés dans la maison. Je ne m'en souviens plus. J'ai trop attendu dehors, cela brouille les entrées."`,
      `"Demandez-leur. Et ne les laissez pas se disputer là-dessus. J'ai laissé la porte ouverte, cette fois. Ce n'est pas pour m'en aller. C'est pour qu'on nous entende rire."`],
    reminder: `Demander à Jacquemine, à Philibert et à Violaine qui est arrivé quand, puis poser les quatre bols dans cet ordre.`,
    hears: {
      'ordre.milieu.jacquemine': [`"Quand je suis arrivée, la maison était vide", dit Jacquemine. "Il y avait un balai. Je l'ai rendu à la voisine, et elle m'a donné la clef."`],
      'ordre.milieu.philibert': [`"C'est Violaine qui m'a ouvert", dit Philibert. "J'avais neuf malles. Elle a dit : on va vous faire de la place. J'aurais dû me méfier. J'ai fondé un étage là-dessus."`],
      'ordre.milieu.violaine': [`"J'ai suivi l'odeur", dit Violaine. "Il cuisinait déjà. Je n'avais pas faim. J'en ai repris trois fois."`],
    },
    row: { order: ['ordre.milieu.bol-jacquemine', 'ordre.milieu.bol-sylvestre', 'ordre.milieu.bol-violaine', 'ordre.milieu.bol-philibert'],
      wrong: [`"Ah non", dit quelqu'un. "Moi, j'étais là avant." On reprend tous les bols, et on se regarde. Personne ne crie. On sent que c'est récent.`], lit: `Ce bol-là est à sa place. Il a trouvé sa marque, dans le bois.`,
      done: [`Quatre bols, dans quatre ronds plus clairs. Le bois s'en souvenait. À côté de chacun, Sylvestre fait un petit tas de sel. Gros, pour Philibert.`] },
    needs: [heard('quatre.tale3', 'ordre.milieu.jacquemine', `L'arrivée de Jacquemine`), heard('quatre.tale3', 'ordre.milieu.philibert', `L'arrivée de Philibert`), heard('quatre.tale3', 'ordre.milieu.violaine', `L'arrivée de Violaine`), event('row:quatre.tale3', `Les quatre bols à leur place`)],
    prompt: [`Ils mangent. Personne ne dit si c'est salé. Puis Sylvestre pose sa cuillère. "Et la maison ? On ne va pas scier la soupe."`,
      `Ils se tournent vers vous. "C'est vous qui avez les trois clefs", dit Jacquemine. Philibert a sorti un crayon. Violaine le lui prend, gentiment.`],
    options: [
      { value: 'one', label: `Rouvrir les murs, et n'en faire qu'une auberge`, reward: { gold: 400, xp: 20, item: 'bol' },
        line: [`On a démonté les cloisons un dimanche. Derrière la première, il y avait la moitié d'une fenêtre. Derrière la seconde, l'autre moitié. "On s'est disputé la lumière sans le savoir", dit Violaine.`, `Sur l'enseigne, on a recollé les trois morceaux. Cela se voit beaucoup. Philibert a voulu poncer. Sylvestre a dit non.`,
          `Votre bol est le cinquième. Jacquemine l'a apporté. Elle ne sait pas à qui il était. "À vous", a dit Sylvestre. "C'est réglé."`],
        after: `"On est complet tous les soirs", dit Sylvestre. "Ils se marchent dessus. C'est exactement comme avant. C'est terrible. Vous restez manger ?"` },
      { value: 'three', label: `Garder les trois maisons, et manger ensemble le soir`, reward: { gold: 400, xp: 20, item: 'bol' },
        line: [`"Il en faut, des gens qui rendent", dit Sylvestre. "Et des gens qui gardent. Et des gens qui savent fermer la porte. Moi, je fais la soupe. À sept heures, on n'est plus personne, on est à table."`, `Il a tiré trois coups sur la clochette. Ils sont arrivés de trois côtés. Ils se sont excusés d'être en retard, alors qu'ils étaient en avance.`,
          `Votre bol est le cinquième. Il y a déjà une étiquette dessus. Philibert regarde le plafond.`],
        after: `"La journée, ils ne sont d'accord sur rien", dit Sylvestre. "Le soir, ils sont d'accord sur le pain. C'est comme cela que tient une maison."` },
      { value: 'road', label: `Aller tous les quatre chercher du sel`, reward: { gold: 400, xp: 20, item: 'bol' },
        line: [`Ils sont partis un matin, avec un seul sac pour quatre. Jacquemine devant. Philibert derrière, pour ne rien laisser. Violaine a fermé la porte, puis elle est revenue l'entrouvrir.`, `Ils sont rentrés trois jours après, ensemble, en parlant tous en même temps. Ils avaient oublié le sel. Il paraît qu'on n'a jamais autant ri sur la route des dunes.`,
          `Sur la table, il y avait un mot pour vous : "On revient. Il y a un bol au chaud. C'est le cinquième, c'est le vôtre. J., P., V. et S."`],
        after: `"On y retourne tous les hivers", dit Sylvestre. "On laisse un mot. En un seul morceau, sous une assiette."` },
    ],
    echo: {
      'ordre.rendeurs.jacquemine': {
        one: [`"J'ai rendu sa cloison au menuisier", dit Jacquemine. "Il ne se souvenait pas de nous l'avoir vendue. Cela m'a fait un bien fou."`],
        three: [`"Je rends toute la journée", dit Jacquemine. "Le soir, on me rend mon salut. Je m'y fais."`],
        road: [`"J'ai marché trois jours sans rien chercher", dit Jacquemine. "Je ne savais pas qu'il y avait des arbres."`],
      },
      'ordre.gardeurs.philibert': {
        one: [`"J'ai jeté une étagère", dit Philibert. "Une. Elle prenait la place du banc." Il attend visiblement qu'on le félicite.`],
        three: [`"J'ai une fiche par soupe", dit Philibert. "Toutes goûtées. J'ai dû acheter un second registre."`],
        road: [`"J'ai porté le sac", dit Philibert. "Il était vide. Je n'avais jamais porté cela."`],
      },
      'ordre.souffleurs.violaine': {
        one: [`"On n'a plus de volets", dit Violaine. "Ils servent de table pour les jours où on est trop. On est souvent trop."`],
        three: [`"J'éteins à dix heures", dit Violaine. "Je dis quatre noms. Je n'en cherche aucun."`],
        road: [`"J'ai laissé partir la maison trois jours", dit Violaine. "Elle était là au retour. C'est une chose à savoir, sur les maisons."`],
      },
    } }),
];
