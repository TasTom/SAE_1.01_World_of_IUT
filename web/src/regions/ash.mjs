// Les Terres de scories: the whole region in one file. Pure data, no code.
// Every field is explained in docs/REGION_FORMAT.md. Check a change with
//   node tools/check-region.mjs ash
import lair from '../lairs/ash.mjs';

export default {
  lair,
  story: { id: 'ash', name: 'Les Terres de scories', town: 'Braisevive', theme: 'volcanic', rank: 7,
    places: ['Le Chemin du basalte', 'Le Lac de cendres', 'Les Forges sans maîtres', 'Le Creuset des rois'],
    keeper: 'Brann, artisan des refuges', main: 'La forge des captifs', material: 'Obsidienne tiède', relic: 'Moule des premières clefs',
    weapon: 'Tranchant d\'obsidienne', armor: 'Cuirasse de basalte', boss: 'Le Fondeur de serments', foes: ['Salamandre de scories', 'Armure en fusion'],
    intro: 'Les forges fabriquent des chaînes sans ouvriers. Les serments brisés y prennent corps, et le creuset réclame chaque nuit un nouveau nom.',
    clue: 'Le premier moule n\'était ni une couronne ni une chaîne. Il fabriquait ce qui permet d\'ouvrir une porte.',
    question: 'Quel objet couler pour rendre à la forge sa première fonction ?', options: ['Une clef', 'Une couronne', 'Une chaîne'], answer: 0,
    lore: ['Les premiers forgerons vendaient des serrures dont ils gardaient toujours une clef pour les prisonniers.', 'Les rois exigèrent ensuite des serments éternels. Le fondeur les coula dans le métal.'],
    stranger: 'Une ancienne geôlière', dilemma: 'Elle veut détruire toutes les serrures de la ville. Les réfugiés craignent de perdre leurs derniers abris.',
    choices: ['Ouvrir les prisons et garder les abris', 'Refondre les serrures en clefs partagées'], aftermath: ['Les prisons sont vidées et les refuges restent protégés.', 'Chaque foyer possède une clef du refuge commun.'],
    relief: 'Les fours de Braisevive servent aussi à cuire les plus grands pains de la vallée.' },

  zone: {
    since: 6,
    size: [172, 116],
    entry: [3, 32],
    // Everything that flows here is lava.
    liquid: 'lava',

    parts: [
      { name: "Le Creuset des rois", levels: '30 à 31', box: [70, 42, 42, 34], ground: ['rockfloor', 'stonefloor'],
        was: 'keep', arrive: [98, 58], growth: { kinds: ['rock'], thickets: 0.06, lone: 0.008 } },
      { name: "Le Lac de cendres", levels: '29 à 30', box: [54, 0, 118, 48], ground: ['ash', 'rockfloor'],
        was: 'shrine', arrive: [58, 22], growth: { kinds: ['rock', 'dead', 'dead'], thickets: 0.2, lone: 0.02 } },
      { name: "Les Forges sans maîtres", levels: '29 à 30', box: [54, 48, 118, 68], ground: ['rockfloor', 'ash'],
        was: 'crypt', arrive: [128, 78], growth: { kinds: ['rock', 'rock', 'dead'], thickets: 0.2, lone: 0.02 } },
      { name: "Le Chemin du basalte", levels: '28 à 29', ground: ['ash', 'rockfloor'],
        was: 'wild', arrive: [3, 32], growth: { kinds: ['rock', 'dead', 'rock'], thickets: 0.26, lone: 0.024 } },
    ],

    // A lake of lava around the crucible; one causeway leads in, from the east.
    seas: [[58, 32, 64, 54]],
    isles: [[90, 58, 14]],
    channels: [
      { width: 1.6, points: [[62, 72], [44, 82], [34, 96], [36, 114]] },
      { width: 1.4, points: [[120, 70], [140, 72], [156, 62], [170, 64]] },
      { width: 1.3, points: [[70, 34], [64, 20], [72, 2]] },
    ],
    ponds: [[20, 58, 4], [146, 20, 5], [154, 98, 5], [22, 12, 3], [102, 106, 3]],

    ridges: [
      { width: 2, points: [[1, 48], [14, 46], [24, 42]] },
      { width: 2, points: [[42, 1], [46, 12], [44, 20]] },
      { width: 2, points: [[118, 1], [122, 12], [132, 16]] },
      { width: 2, points: [[60, 114], [70, 104], [88, 102]] },
      { width: 1.8, points: [[142, 40], [152, 46], [171, 44]] },
    ],

    ways: [
      { width: 1.4, points: [[1, 32], [16, 34], [34, 30], [54, 22], [76, 22], [98, 24], [120, 30], [132, 42], [132, 58], [116, 58], [98, 58], [90, 58]] },
      { width: 0.9, points: [[98, 24], [98, 14]] },
      { width: 1, points: [[132, 58], [128, 78], [114, 92], [94, 94], [72, 94], [48, 88], [30, 74], [32, 52], [34, 30]] },
      { width: 0.9, points: [[30, 74], [14, 78], [12, 94], [22, 102]] },
      { width: 0.9, points: [[128, 78], [144, 84], [158, 82]] },
      { width: 0.9, points: [[120, 30], [140, 32], [158, 28]] },
      { width: 0.9, points: [[16, 34], [14, 20], [30, 14]] },
      { width: 0.9, points: [[114, 92], [122, 104], [138, 108]] },
    ],

    walls: [
      { box: [90, 6, 17, 13], floor: 'flagstone' },
      { box: [104, 86, 19, 13], floor: 'flagstone' },
      { box: [80, 88, 15, 12], floor: 'flagstone' },
    ],

    monuments: [
      // Dead forges, still warm, and the crown of columns around the crucible.
      { model: 'forge', blocks: [4, 3], wide: 4, tall: 3.4, even: true, at: [[70, 88], [50, 82], [136, 78], [146, 90], [126, 98]] },
      { model: 'column', paint: 'wall', wide: 1.4, tall: 3, ring: { at: [90, 57], radius: 10, count: 12 } },
      { model: 'crystal', paint: 'lava', wide: 0.9, tall: 2.4, at: [[94, 9], [102, 9], [94, 16], [102, 16]] },
      { model: 'pillar', paint: 'metal', wide: 0.6, tall: 1.6, at: [[108, 89], [112, 89], [116, 89], [84, 91], [88, 91], [84, 97], [116, 96]] },
      { model: 'barrel', wide: 1, tall: 1, at: [[73, 91], [47, 84], [134, 81], [143, 92], [119, 88]] },
      { model: 'crate', wide: 1, tall: 0.9, at: [[53, 85], [139, 80], [149, 92], [120, 96], [82, 97]] },
    ],

    clearings: [[90, 57, 9], [98, 13, 6], [12, 35, 6], [132, 60, 5], [54, 24, 4]],

    places: {
      relic: [23, 105], resources: [[31, 11], [159, 26], [140, 110]], lore: [[103, 13], [90, 97]],
      puzzle: [98, 11], stranger: [58, 25], supplies: [161, 82], foes: [[36, 33], [112, 94]], boss: [88, 57],
    },

    creatures: [
      { foe: 0, glyph: 'shade', at: [[18, 38, 28], [15, 24, 28], [30, 60, 29], [13, 88, 29], [76, 19, 29], [58, 92, 30], [142, 34, 30], [146, 85, 30]] },
      { foe: 1, glyph: 'shade', at: [[40, 82, 29], [108, 27, 29], [130, 72, 30], [86, 95, 30], [128, 106, 30], [96, 62, 31]] },
    ],

    camps: [
      { id: 'camp-basalt', at: [38, 27], name: "Le feu du basalte" },
      { id: 'camp-causeway', at: [136, 56], name: "Le feu de la chaussée" },
    ],
    chests: [
      { id: 'chest-slag', at: [11, 98], name: "Un bac de scories", loot: { tonic: 2 }, gold: 18 },
      { id: 'chest-master', at: [107, 97], name: "L'établi du maître", loot: { tonic: 1 }, gold: 26 },
      { id: 'chest-kings', at: [82, 50], name: "Le coffre des serments", loot: { elixir: 1 }, gold: 28 },
      { id: 'chest-chains', at: [155, 31], name: "Une caisse de fers brisés", loot: { tonic: 1 }, gold: 14 },
    ],
    signs: [
      { id: 'sign-basalt', at: [9, 36], name: "La borne chaude", text: ["À l'est : le Lac de cendres. Au sud : les forges.", "Le chemin fait le tour du lac. Ne coupez pas."] },
      { id: 'sign-lake', at: [80, 25], name: "La plaque des fondeurs", text: ["Le moule est dans la salle du nord.", "Le creuset est au milieu du feu. L'un ouvre l'autre."] },
      { id: 'sign-causeway', at: [128, 55], name: "Le seuil de la chaussée", text: ["Deux chaînes, larges comme un bras, ferment la chaussée.", "Aucune serrure. Il faut rendre à la forge sa première clef."] },
      { id: 'mark-1', at: [54, 90], name: "La marque de l'apprentie", text: ["\"J'ai gardé une clef de chaque serrure.\"", "Le métal est poli à l'endroit où l'on pose le pouce."] },
      { id: 'mark-2', at: [132, 82], name: "La marque du maître", text: ["\"Ils voulaient des chaînes sans clef. J'ai refusé. J'ai été remplacé.\"", "La date est fondue."] },
    ],
    people: [
      { id: 'folk-sirine', at: [13, 30], name: "Sirine, passeuse de braises", text: "Marchez sur le noir. Le gris hésite, et le rouge a déjà choisi." },
      { id: 'folk-anselme', at: [63, 25], name: "Anselme, forgeron libre", text: "Une bonne serrure protège. Une mauvaise enferme. Le geste est le même." },
      { id: 'folk-maud', at: [135, 63], name: "Maud, casseuse de fers", text: "J'en ai brisé cent douze. Il en revient chaque nuit." },
    ],
    lights: [[94, 90], [106, 95], [82, 62], [98, 52], [92, 16], [104, 16]],

    barrier: { id: 'chains', x: 117, from: 48, to: 68, name: "Les chaînes du creuset", text: ["Les maillons sont tièdes et se resserrent tout seuls.", "Le moule des premières clefs est au nord, dans la salle du Lac de cendres."] },
  },

  errands: [
    {
      id: 'ash.trail', town: 'ash.wild', giver: 'ash.folk-sirine', name: "Le chemin noir",
      offer: ["Sirine souffle sur une braise pour la garder éveillée.", "Trois salamandres dorment en travers du basalte. Elles se réveillent dès qu'on porte du feu, et moi, c'est mon métier.", "Dégagez le passage. Je vous réserve la première braise."],
      reminder: "Trois salamandres sur le Chemin du basalte : à l'entrée, au nord et vers le sud.",
      complete: ["Sirine traverse le basalte sans regarder ses pieds.", "\"Quatre refuges auront chaud ce soir.\""],
      after: "Sirine revient déjà avec un pot vide, et repart avec un pot plein.",
      needs: [{ kind: 'slain', ids: ['ash.roam0-1', 'ash.roam0-2', 'ash.roam0-3'], label: "Salamandres du basalte abattues" }],
      reward: { gold: 42, xp: 20, item: 'tonic', count: 2 },
    },
    {
      id: 'ash.marks', town: 'ash.wild', giver: 'ash.folk-anselme', name: "Deux marques de forge",
      offer: ["Anselme passe le doigt sur une vieille clef sans dents.", "Les anciens signaient leur travail dans le métal. Deux marques parlent encore, dans les forges du sud.", "Lisez-les. J'aimerais apprendre d'eux, pas des rois."],
      reminder: "Une marque à l'ouest des forges, une autre à l'est, au bord du chemin.",
      complete: ["Anselme répète les deux phrases en frappant l'enclume.", "\"Une clef pour chaque serrure. Je graverai ça au-dessus de ma porte.\""],
      after: "Anselme forge une clef minuscule. Elle n'ouvre rien, pour l'instant.",
      needs: [
        { kind: 'event', event: 'read:ash.mark-1', label: "Marque de l'apprentie lue" },
        { kind: 'event', event: 'read:ash.mark-2', label: "Marque du maître lue" },
      ],
      reward: { gold: 46, xp: 20 },
    },
    {
      id: 'ash.irons', town: 'ash.wild', giver: 'ash.folk-maud', name: "La cent treizième",
      offer: ["Maud pose sa masse. Elle en a usé trois.", "Une armure en fusion garde le chemin des forges. Elle porte les chaînes des autres, comme un manteau.", "Faites-la tomber, et rapportez l'obsidienne : c'est la seule chose qui entaille leurs maillons."],
      reminder: "L'armure rôde au sud de la chaussée. L'obsidienne se récolte autour du lac.",
      complete: ["Maud fend un maillon d'un seul coup. Le bruit fait le tour du lac.", "\"Cent treize.\" Elle a l'air plus grande."],
      after: "Maud a posé sa masse contre un mur. Des enfants dansent autour.",
      needs: [
        { kind: 'slain', ids: ['ash.roam1-3'], label: "Armure de la chaussée abattue" },
        { kind: 'item', item: 'ash.material', count: 2, take: true, label: "Deux obsidiennes tièdes" },
      ],
      reward: { gold: 58, xp: 20 },
    },
  ],
};
