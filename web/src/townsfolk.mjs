// Street life for the nine towns. Two named residents per town, written by hand
// and placed off the main road. They live beside `area.entities`, never inside
// it: the 45 historical fixed maps keep their entity data and the geometry
// fixture, and no save migration is needed.
import { FAR_REGIONS } from './regions/index.mjs';

export const TOWNSFOLK = {
  village: [
    {
      name: 'Aveline, boulangère', art: 'lys', x: 18, y: 17, text: [
        'Aveline sort un pain trop chaud et le pose sur le rebord de la fenêtre.',
        'Depuis que la braise s\'est éteinte, la farine se garde mal. On mange vite.',
        'Si vous montez à l\'abbaye, rapportez-nous une nuit sans vent.',
      ],
    },
    {
      name: 'Gaspard, vieux veilleur', art: 'mira', x: 51, y: 18, text: [
        'Gaspard compte les tuiles du toit d\'en face, comme chaque matin.',
        'J\'ai veillé trente ans sur cette place. Elle n\'a jamais été aussi vide.',
        'Les enfants disent que la fontaine chante. Ils n\'ont pas tort.',
      ],
    },
  ],
  'fen.town': [
    {
      name: 'Marin, passeur', art: 'orren', x: 18, y: 17, text: [
        'Marin tire sa barque sur des rondins, un geste après l\'autre.',
        'L\'eau monte les nuits sans lune. Ici, on apprend à dormir assis.',
        'Si les digues chantent, ne restez pas sur la passerelle.',
      ],
    },
    {
      name: 'Tove, pêcheuse de roseaux', art: 'lys', x: 54, y: 18, text: [
        'Tove fend les roseaux en lanière, sans lever les yeux de l\'eau.',
        'Le poisson est rare et le sel cher. On partage les deux.',
        'Mon frère dit avoir vu une lumière sous la chaussée. Il boit trop.',
      ],
    },
  ],
  'peaks.town': [
    {
      name: 'Runa, porteuse de cuivre', art: 'orren', x: 18, y: 17, text: [
        'Runa porte deux seaux de minerai comme d\'autres portent un panier.',
        'La montagne tousse avant de trembler. Ici, tout le monde écoute.',
        'Le cuivre rouge part à la forge le matin, et revient en outils le soir.',
      ],
    },
    {
      name: 'Ivo, apprenti sonneur', art: 'bard', x: 54, y: 18, text: [
        'Ivo s\'entraîne sur une cloche de bois pour ne pas réveiller la vallée.',
        'Doran dit qu\'une cloche juste vaut mieux que dix cloches fortes.',
        'Quand la vraie sonne, on ne l\'entend pas deux fois.',
      ],
    },
  ],
  'coast.town': [
    {
      name: 'Sila, gardienne de filets', art: 'lys', x: 18, y: 17, text: [
        'Sila étale ses filets sur les galets et les recompte deux fois.',
        'La mer rend les cordes et garde les noms. On lui donne les deux.',
        'Une lanterne de plus, c\'est une veuve de moins sur le quai.',
      ],
    },
    {
      name: 'Jor, mousse', art: 'bard', x: 54, y: 18, text: [
        'Jor noue une corde sans regarder ses mains, les yeux sur la mer.',
        'Le phare cligne deux fois quand un bateau rentre. Une seule, sinon.',
        'Mon père dit que la côte se souvient. Moi, je crois qu\'elle ment.',
      ],
    },
  ],
  'dunes.town': [
    {
      name: 'Tarek, porteur d\'eau', art: 'orren', x: 18, y: 17, text: [
        'Tarek pose sa jarre à l\'ombre d\'un mur et s\'essuie le front.',
        'À midi, l\'eau coûte plus cher que le pain. Personne ne discute.',
        'Les dunes bougent la nuit. Les puits, jamais. Cherchez les puits.',
      ],
    },
    {
      name: 'Zahra, fileuse de vent', art: 'lys', x: 54, y: 18, text: [
        'Zahra tisse une toile légère que le vent traverse sans la rompre.',
        'On dit que le soleil ment. Il ne ment pas : il exagère.',
        'Sahir trace ses cartes. Moi, je couds les voiles qui les suivent.',
      ],
    },
  ],
  'frost.town': [
    {
      name: 'Anni, bergère de givre', art: 'lys', x: 18, y: 17, text: [
        'Anni ramène ses bêtes avant que la lumière ne devienne grise.',
        'Le givre tient le sol ferme. Sans lui, la vallée glisserait.',
        'Edda donne une graine par hiver. Personne ne demande pourquoi.',
      ],
    },
    {
      name: 'Rolf, coupeur de glace', art: 'orren', x: 54, y: 18, text: [
        'Rolf détache des blocs clairs et les range comme des briques.',
        'La glace garde la forme de la main qui la coupe. Choisissez bien.',
        'Sous la Couronne, on ne crie pas. Le froid porte les voix.',
      ],
    },
  ],
  'wild.town': [
    {
      name: 'Éli, enfant des branches', art: 'bard', x: 18, y: 17, text: [
        'Éli disparaît dans les fougères et ressort trois pas plus loin.',
        'La forêt oublie les noms qu\'on lui donne. Elle garde les nôtres.',
        'Aélis connaît le nom de chacun. Le mien, elle le prononce comme un adieu.',
      ],
    },
    {
      name: 'Maël, cueilleur de résine', art: 'orren', x: 54, y: 18, text: [
        'Maël entaille un tronc et recueille la sève dans une corne.',
        'Le cœur-bois saigne clair. On ne le coupe que s\'il penche.',
        'Si un arbre vous appelle par votre nom, ne répondez pas.',
      ],
    },
  ],
  'ash.town': [
    {
      name: 'Hesse, souffleuse de scories', art: 'lys', x: 18, y: 17, text: [
        'Hesse remue un bac de scories avec une pelle qui a fondu deux fois.',
        'La cendre chaude se vend bien. Les nuits sont longues ici.',
        'Brann taille des refuges dans la roche. Le sien a déjà tremblé.',
      ],
    },
    {
      name: 'Dune, porteuse de cendre', art: 'orren', x: 54, y: 18, text: [
        'Dune porte la cendre tiède dans des sacs doubles de toile.',
        'Le sol respire parfois. On apprend où poser le pied.',
        'Si votre ombre fume, éloignez-vous du mur. C\'est déjà arrivé.',
      ],
    },
  ],
  'veil.town': [
    {
      name: 'Nora, écouteuse', art: 'mira', x: 18, y: 17, text: [
        'Nora penche l\'oreille vers une plaque et note ce qu\'elle entend.',
        'Les échos rendent les voix une seconde trop tard. On s\'y habitue.',
        'Ys dit que les échos sont des dettes. On les rend quand on peut.',
      ],
    },
    {
      name: 'Vesper, guide de brume', art: 'bard', x: 54, y: 18, text: [
        'Vesper tient une lanterne basse pour ne pas effrayer les reflets.',
        'Dans la brume, on marche vers le bruit de sa propre respiration.',
        'Ne répondez pas à votre voix si elle vient de devant.',
      ],
    },
  ],
  'moor.town': [
    {
      name: 'Senn, berger des buttes', art: 'orren', x: 18, y: 17, text: [
        'Senn remonte le col de sa cape sans quitter l\'horizon des yeux.',
        'Le troupeau suit le feu, jamais l\'inverse. C\'est lui qui choisit la saison.',
        'Si la pierre penche avant la nuit, rentrez par le bas du chemin.',
      ],
    },
    {
      name: 'Iselle, fileuse de vent', art: 'lys', x: 54, y: 18, text: [
        'Iselle tisse une laine si légère que le vent la porte sans la rompre.',
        'Ici, on ne coud pas les habits : on les laisse bouger avec le temps.',
        'Orla dit que le neuvième feu ne s\'allume pas. Il se laisse rejoindre.',
      ],
    },
  ],
};

for (const { story, town, hamlet } of FAR_REGIONS) {
  if (hamlet) TOWNSFOLK[story.id + '.hamlet'] = hamlet.folk.map(({ at: [x, y], ...person }) => ({ ...person, x, y }));
  TOWNSFOLK[story.id + '.town'] = town.folk.map(({ at: [x, y], ...person }) => ({ ...person, x, y }));
}

// Position a town resident beside the historical entity list. They share the
// same shape as every other interaction but never join `area.entities`.
export function addTownsfolk(area) {
  const folk = TOWNSFOLK[area.id];
  if (!folk) return;
  area.folk = folk.map((person, index) => ({
    id: `${area.id}.folk${index}`, x: person.x, y: person.y, type: 'townsfolk',
    glyph: person.name[0].toUpperCase(), name: person.name,
    text: person.text, art: person.art,
  }));
}
