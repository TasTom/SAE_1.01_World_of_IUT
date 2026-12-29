// "L'inventaire du soir": the long quest of the Gardeurs. See tales-rendre.mjs for the format.
import { read, heard, event, stepOf } from './tale-kit.mjs';

const step = stepOf('garder', `L'inventaire du soir`, 'ordre.gardeurs', 'philibert', `Chez Philibert, en haut de l'escalier de l'Auberge des Quatre.`);

export const GARDER_QUESTS = [
  step(1, `Une place pour chaque chose`, {
    offer: [`"Essuyez vos pieds", dit Philibert. "Bien. Ne touchez à rien. Bien. Maintenant, touchez à tout, mais dites-moi où cela va."`,
      `"On croit que garder, c'est ne pas jeter. Pas du tout. C'est savoir où. Il y a quelqu'un, en bas, qui garde aussi. Sans étiquettes. Voilà ce qui arrive : on ne retrouve rien, et on appelle cela l'oubli."`,
      `Il pose trois objets devant vous. "C'est l'examen. Tout le monde le rate. Irénée l'a passé quatre fois, et c'est elle qui l'a écrit."`],
    reminder: `Ranger les trois objets de Philibert, à l'étage.`, needs: [],
    brew: [
      { prompt: [`Une cloche. Elle a perdu son battant. Philibert vous regarde comme on regarde du lait sur le feu.`], options: [
        { value: 'broken', label: `Étagère des choses cassées`, said: `"Cassée ?" Philibert la secoue. Elle ne dit rien, avec beaucoup de dignité.`, wrong: `"Rien n'est cassé, ici", dit Philibert. "Il y a des choses qui font une pause. Reprenons."` },
        { value: 'quiet', label: `Étagère des silences`, said: `Philibert la pose entre une boîte à musique vide et un sifflet bouché. "C'est là", dit-il, un peu surpris.` },
        { value: 'bells', label: `Étagère des cloches`, said: `Il y a une étagère des cloches. Elles sont toutes en train de sonner un petit peu.`, wrong: `La nouvelle ne sonne pas. Les autres s'arrêtent, par politesse. Il faut une heure pour les remettre en train. "Reprenons", dit Philibert.` },
      ] },
      { prompt: [`Une lettre. Elle n'est pas ouverte. L'adresse a déteint. Il reste : "À toi".`], options: [
        { value: 'open', label: `L'ouvrir, pour savoir où la ranger`, said: `Vous glissez un doigt sous le rabat. Irénée fait un bruit de théière.`, wrong: `"On ne lit pas", dit Philibert, tout pâle. "On garde. Si on lisait, on aurait un avis. Reprenons."` },
        { value: 'bin', label: `Avec les papiers à allumer le feu`, said: `Dans la cheminée, le feu recule un peu.`, wrong: `Philibert s'assoit. Irénée lui apporte de l'eau. "Reprenons", dit-elle à sa place.` },
        { value: 'you', label: `Dans le tiroir du haut, à portée de main`, said: `"Pour toi", murmure Irénée. "C'est peut-être n'importe qui. Alors il faut que n'importe qui puisse l'attraper." Elle note.` },
      ] },
      { prompt: [`Un bocal. Il est vide. L'étiquette dit : "Rire de Violaine, été." Philibert le regarde un peu trop vite.`], options: [
        { value: 'wash', label: `Avec les bocaux à laver`, said: `Irénée prend le bocal. Philibert le reprend.`, wrong: `"Il n'est pas sale", dit Philibert. "Il est ouvert. Ce n'est pas pareil. Reprenons."` },
        { value: 'shelf', label: `Sur l'étagère, et on note qu'il est vide`, said: `Il le remet à sa place. Il écrit dessous, en tout petit : "Parti le premier hiver. Bocal gardé."` },
        { value: 'fill', label: `En remettre dedans`, said: `Vous riez dedans, pour essayer. Cela résonne.`, wrong: `"Ce n'est pas le même", dit Philibert, très doucement. "Il est bien, le vôtre. On va lui faire une étiquette. Reprenons."` },
      ] },
    ],
    complete: [`"Irénée", dit Philibert, "faites une étiquette." Elle la noue à votre poignet. Il y a votre nom, et une ligne vide.`, `"C'est pour écrire où vous allez", dit-elle. "Comme cela, si on vous perd, on sait dans quel tiroir regarder."`],
    after: `"J'ai rangé votre examen", dit Philibert. "Étagère des bonnes surprises. Elle est au ras du sol, on n'en a pas beaucoup."` }),

  step(2, `Trois bocaux au jardin`, {
    offer: [`"La première année, je manquais d'étagères", dit Philibert. "J'ai enterré trois bocaux dans la cour. J'ai fait un plan. Je l'ai rangé."`,
      `Il y a un silence. "Je l'ai rangé très bien", dit-il.`,
      `Irénée tousse. "C'est l'hiver où il ne voulait plus rien voir sur la table", dit-elle. "Cela sent encore l'oignon, à ces endroits-là. Suivez votre nez, et creusez."`],
    reminder: `Retrouver et déterrer les trois bocaux de la première année, dans la cour de l'auberge.`,
    needs: [read('ordre.cour.bocal-un', `Bocal du premier mois`), read('ordre.cour.bocal-deux', `Bocal du deuxième mois`), read('ordre.cour.bocal-trois', `Bocal du troisième mois`)],
    complete: [`Philibert les aligne sur l'établi : l'odeur de la soupe, le bruit de l'escalier, la buée d'un matin. Il les laisse fermés.`, `"Vous les avez sentis, en creusant ?" demande-t-il. "Elle y est toujours, l'odeur ?" Vous dites oui. Il hoche la tête plusieurs fois, comme quand on tasse du tabac.`],
    after: `Les trois bocaux de terre sont sur la bonne étagère. Philibert les époussette en premier.` }),

  step(3, `Les tiroirs de nuit`, {
    offer: [`"Les tiroirs du bas ne dorment plus", dit Irénée. "On y a rangé des bruits. La nuit, ils parlent tous en même temps, et Philibert descend en chemise leur demander de se taire."`,
      `"Il suffit de les refermer dans l'ordre. Du plus petit bruit au plus gros. Si on ferme un gros avant un petit, le petit a peur, et tout se rouvre."`,
      `Elle baisse la voix. "J'ai mis des étiquettes. Le tiroir le plus fort n'est pas celui qu'on croit."`],
    reminder: `Refermer les quatre tiroirs de l'étage, du plus petit bruit au plus gros.`,
    row: { order: ['ordre.gardeurs.tiroir-neige', 'ordre.gardeurs.tiroir-page', 'ordre.gardeurs.tiroir-porte', 'ordre.gardeurs.tiroir-rien'],
      wrong: [`Un petit bruit, resté dehors, prend peur. Les quatre tiroirs se rouvrent d'un coup.`], lit: `Celui-ci est bien fermé. On l'entend ronfler, très convenablement.`,
      done: [`Plus rien. On entend la maison, pour la première fois : une poutre, le feu, et quelqu'un qui marche dans la cour, avec un tablier.`] },
    needs: [event('row:garder.tale3', `Tiroirs refermés dans l'ordre`)],
    complete: [`"Le plus fort, c'était celui où il n'y a rien ?" Irénée a l'air fière de vous. "Ce n'est pas rien. C'est la minute après que la porte a claqué. Personne n'a parlé. Il l'a gardée. Je ne sais pas pourquoi on garde cela."`],
    after: `Philibert dort. On le sait parce qu'il l'a noté : "Dormi." C'est souligné deux fois.` }),

  step(4, `Le Capharnaüm`, {
    offer: [`"J'ai ouvert un placard", dit Philibert. Il est couvert de plumes. "Je n'aurais pas dû. Il y avait tout ce qu'on n'a pas eu le temps de ranger. Vingt ans. Cela a pris la porte, puis la route, puis le col."`,
      `"Le Capharnaüm. Il est monté vers Forgehaute, il se cherche de la place. Je ne lui en veux pas. Personne ne lui a jamais dit où se mettre."`,
      `"Ne le cassez pas. Tenez bon, laissez-le tout sortir. Quand on voit tout ce qu'on a, d'habitude, on se calme."`],
    reminder: `Laisser Le Capharnaüm tout sortir, dans le Col des enclumes, près de Forgehaute.`,
    needs: [{ kind: 'defeated', id: 'garder.capharnaum', label: `Le Capharnaüm a tout sorti` }],
    complete: [`Vous rapportez ce qu'il a laissé : une cuillère, un peigne, onze clefs, et un tablier plié. Philibert prend le tablier. Il ne demande pas où il va.`, `"Je l'ai cherché partout", dit-il. "Il était dans : À ranger."`],
    after: `Il y a une étagère neuve, tout en haut : "À ranger". Elle est vide. Philibert en est très fier.` }),

  step(5, `La soupe de ce soir-là`, {
    offer: [`"Il me manque une fiche", dit Philibert. Il a l'air d'avouer quelque chose. "Le soir où on s'est fâchés. J'ai tout noté : l'heure, le temps, les mots. Et la soupe : rien. Une case blanche."`,
      `"Il l'avait faite avant de partir. Elle est restée sur le feu. On l'a servie. Quel goût avait-elle ? C'est la dernière. Je devrais le savoir."`,
      `"J'ai demandé aux deux autres, dans le temps. On n'était pas d'accord. C'est même pour cela qu'on a scié la table."`],
    reminder: `Demander à Jacquemine et à Violaine le goût de la dernière soupe.`,
    hears: {
      'ordre.rendeurs.jacquemine': [`"Trop salée", dit Jacquemine sans hésiter. "J'ai vu la figure de Violaine. Elle avait les yeux tout rouges. C'était du sel, cela."`],
      'ordre.souffleurs.violaine': [`"Fade", dit Violaine. "Il n'y avait plus de sel, il était parti en chercher. D'ailleurs Philibert regardait son bol sans y toucher. On ne regarde pas comme cela une bonne soupe."`],
    },
    needs: [heard('garder.tale5', 'ordre.rendeurs.jacquemine', `La soupe selon Jacquemine`), heard('garder.tale5', 'ordre.souffleurs.violaine', `La soupe selon Violaine`)],
    prompt: [`"Trop salée, ou fade ?" Philibert tient sa plume au-dessus de la case. Une goutte d'encre hésite au bout.`],
    options: [
      { value: 'salt', label: `Trop salée`, wrong: `"C'était elle qui pleurait, pas la soupe", dit Philibert. La goutte retombe dans l'encrier. "Cherchez mieux. Qui a parlé de sa bouche à lui ? Personne."` },
      { value: 'bland', label: `Fade`, wrong: `"Elle le sait parce que je regardais mon bol ?" Philibert réfléchit. "Je regardais mon bol parce que je ne voulais pas regarder la porte. Cherchez mieux."` },
      { value: 'none', label: `Personne n'y a goûté`, reward: { gold: 90, xp: 20, item: 'elixir', count: 2 },
        line: [`La goutte tombe. Elle fait une tache ronde, de la taille d'un bol vu de très loin.`, `"Chacun a regardé les autres", dit Philibert lentement. "Et chacun a décidé du goût d'après leur figure." Il pose sa plume. "On s'est fâchés vingt ans pour une soupe que personne n'a mangée."`,
          `Il écrit dans la case : "Non goûtée. Froide, à la fin." Puis, plus petit : "Pardon."`],
        after: `"J'ai refait la soupe", dit Philibert. "D'après la fiche. Elle est bonne. Il manque quelque chose. Je n'ai pas de tiroir pour ce qu'il manque."` },
    ] }),

  step(6, `Le manteau sur le crochet`, {
    offer: [`Il y a des clous neufs dans la marche du haut, et une boîte en fer sur l'établi. Philibert l'a fermée avec trois ficelles.`,
      `"Son manteau est en bas, dans la pièce du milieu, sur son crochet. Je l'y ai laissé. C'est moi qui ai demandé les trois serrures. Pour qu'on ne le rende pas. Pour qu'on ne le jette pas."`,
      `"Et puis il y a sa voix. Je l'entendais dans l'escalier. Tous les soirs : à table ! Tous les soirs, je descendais. Alors je l'ai confiée au monsieur d'en bas, le temps de dormir une nuit. Une seule." Il aligne ses ficelles. "Il a dû mal comprendre la durée. Dites-moi ce que les autres en ont gardé."`],
    reminder: `Demander à Jacquemine et à Violaine comment parlait Sylvestre.`,
    hears: {
      'ordre.rendeurs.jacquemine': [`"Sa voix ?" Jacquemine s'arrête, une botte à la main. "Il disait : à table. Pas fort. Il le disait comme si c'était une nouvelle. Tous les soirs, on était contents de l'apprendre."`],
      'ordre.souffleurs.violaine': [`"Il parlait à ses casseroles", dit Violaine. "Jamais méchamment. Il disait : doucement, ma grande. Une fois, j'ai cru que c'était à moi. J'ai fait doucement toute la journée."`],
    },
    needs: [heard('garder.tale6', 'ordre.rendeurs.jacquemine', `Ce que Jacquemine a gardé de la voix`), heard('garder.tale6', 'ordre.souffleurs.violaine', `Ce que Violaine en a laissé partir`)],
    prompt: [`Philibert écrit "à table" sur une étiquette, et la regarde. Rien ne vient. Il ouvre la boîte en fer.`,
      `Dedans, un bout de papier, scié des deux côtés. On lit : "dez-moi un bol. Ne m'at". "C'était dans ma part de la table", dit-il. "Gardez-moi. C'est écrit. J'ai gardé. J'ai tout gardé. Ai-je bien fait ?"`],
    options: [
      { value: 'air', label: `Descendre brosser le manteau`, reward: { gold: 200, xp: 20, item: 'etiquette' },
        line: [`Il n'a qu'une clef sur trois. Alors il s'est assis devant la porte fermée, avec sa brosse, et il a brossé la porte.`, `Violaine est passée. Elle a dit : "Il y a une tache, là." Il a brossé la tache. C'est la première phrase qu'ils échangent depuis la table.`,
          `Il vous tend sa clef, avec l'étiquette : "Milieu. À rendre." Il a barré "à rendre". Il a écrit : "À ouvrir."`],
        after: `La porte du milieu brille. Philibert la brosse tous les matins. "C'est de l'entretien", dit-il. "Cela n'engage à rien."` },
      { value: 'lend', label: `Ouvrir les bocaux aux gens`, reward: { gold: 200, xp: 20, item: 'etiquette' },
        line: [`Il a mis un écriteau en bas de l'escalier : "Consultation, une heure par jour. On ne secoue pas." Le premier jour, il y a eu un monsieur. Il a demandé l'odeur d'une école.`, `Philibert avait. Il l'a regardé respirer. Il n'a rien noté. Irénée dit que c'est arrivé trois fois depuis.`,
          `Il vous tend sa clef, avec l'étiquette : "Milieu". "Empruntez-la", dit-il. "Je prête, à présent. C'est épouvantable. J'aime beaucoup."`],
        after: `"Il en est revenu onze sur douze", dit Philibert. "Le douzième bocal, la dame l'a fini. Elle avait l'air mieux. J'ai gardé l'étiquette."` },
      { value: 'list', label: `Refaire l'inventaire, et compter ce qu'il a vraiment gardé`, reward: { gold: 200, xp: 20, item: 'etiquette' },
        line: [`Cela a pris neuf nuits. Quatorze mille objets. Irénée lisait, Philibert cochait. À la fin, il a posé la question : "Et de lui ?"`, `Un tablier, trois bocaux, une minute de silence. Et la place du bol, dans la poussière de l'étagère. Personne n'y a jamais rien mis. Il ne l'avait pas noté.`,
          `Il vous tend sa clef, avec l'étiquette : "Milieu". "On ne garde pas quelqu'un", dit-il. "On lui garde une place. Ce n'est pas le même meuble."`],
        after: `Il y a un bol propre, sur l'étagère du haut, à portée de main. L'étiquette est vide. Philibert dit qu'elle est complète.` },
    ],
    then: [{ when: { finished: ['rendre.tale6'] }, text: `La clef tinte contre celle de Jacquemine, dans votre poche. On dirait qu'elles se connaissent.` }],
    echo: {
      'ordre.gardeurs.irenee': {
        air: [`"Il sort", dit Irénée. "Tous les jours. Jusqu'en bas de l'escalier. J'ai fait une étiquette pour la date."`],
        lend: [`"Il a prêté le bruit de la neige à une petite", dit Irénée. "Sans caution. J'ai dû m'asseoir."`],
        list: [`"Quatorze mille deux cent six", dit Irénée. "Et une place. J'ai compté la place. Il ne m'a pas corrigée."`],
      },
      'ordre.rendeurs.jacquemine': {
        air: [`"Philibert brosse la porte", dit Jacquemine. "J'ai demandé s'il voulait de l'eau chaude. Il a dit : oui, merci. Vous vous rendez compte ? Merci."`],
        lend: [`"Il prête ?" dit Jacquemine. "Philibert ? Je suis allée voir. J'ai emprunté le bruit de l'escalier. Je l'ai rendu le jour même, évidemment."`],
        list: [`"Un bol", dit Jacquemine. "Il a gardé la place d'un bol. Et moi qui le prenais pour un avare de tiroirs."`],
      },
    } }),
];
