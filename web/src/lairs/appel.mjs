// The first dungeon of le Pays où l'on n'appelle personne: a town hall whose registers have blank
// name columns. One opens the counter shutters as the clerks like them (`toggle`), dates, stamps and
// signs in that order (`order`) and finds the one register that still has a date in it (`seek`).
// In the last office lies the page of births for the year nothing could be written.
const shutter = (id, at, name) => ({ id, kind: 'toggle', skin: 'countershutter', at, name, tint: [0.84, 0.74, 0.96],
  text: ["Vous ouvrez le volet. Derrière, un employé invisible soupire et se redresse."],
  off: ["Vous le fermez. Quelqu'un, derrière, dit \"suivant\" à personne."] });
const stamp = (id, step, at, name, tint, text) => ({ id, kind: 'order', step, group: 'gestes', skin: 'stamppad', at, name, tint, text: [text],
  wrong: ["Le papier se froisse tout seul et vous saute au visage. Ce n'est pas dans cet ordre."] });
const ledger = (id, at, name, found = false) => ({ id, kind: 'seek', group: 'registres', skin: 'ledgerbook', at, name, tint: [0.92, 0.86, 0.7], ...(found ? { found: true } : {}),
  text: ["Vous ouvrez le registre. Une ligne porte une date, et la place d'un prénom : une nuit de gel. C'est celui-là."],
  wrong: ["Des naissances de l'année d'avant. Tout est écrit, très lisible, très ordinaire.", "Des mariages. Quelqu'un a dessiné un cœur dans la marge.", "Des décès. Vous refermez vite."] });

export default {
  name: "La Mairie aux cases vides", subtitle: "Présentez-vous, si vous le pouvez", walls: 'block', floor: 'wood',
  door: [84, 154], size: [104, 92], out: [51, 87], entry: [51, 84], exit: [60, 11],
  sign: { name: "Une mairie aux volets fermés", text: ["\"ÉTAT CIVIL. Veuillez donner votre nom au guichet.\"", "Au-dessous, à la craie : \"C'est bien là le problème.\""] },
  tone: { wall: [156, 140, 170], rock: [112, 108, 132], paving: [206, 200, 212], wood: [150, 114, 90] }, light: [2.1, 2.0, 2.3],
  rooms: [
    { name: "Le Grand Escalier", shape: [42, 76, 20, 13], floor: 'paving' },
    { name: "La Galerie des guichets", shape: [22, 50, 60, 18], floor: 'wood' },
    { name: "La Loge de l'huissier", shape: [2, 50, 14, 24], floor: 'cloth4' },
    { name: "La Salle des cachets", shape: [88, 50, 14, 24], floor: 'cloth2' },
    { name: "La Salle des mariages", shape: [30, 26, 44, 16], floor: 'wood' },
    { name: "Les Archives des naissances", shape: [80, 20, 22, 22], floor: 'cloth1' },
    { name: "Le Cabinet du greffier", shape: [2, 20, 20, 20], floor: 'plank' },
    { name: "Le Grand Guichet", shape: { round: [51, 11, 22, 10], even: true }, floor: 'cloth3' },
  ],
  halls: [[49, 66, 6, 12], [14, 56, 10, 6], [80, 56, 10, 6], [49, 40, 6, 12], [72, 30, 10, 6], [20, 30, 12, 6], [49, 18, 6, 10]],
  floors: [{ color: 'cloth3', at: [[30, 56, 44, 8]] }, { color: 'cloth4', at: [{ round: [51, 11, 12, 5], even: true }] }, { color: 'paving', at: [[36, 30, 32, 8]] }],
  columns: [[60, 79], [43, 79], [78, 52], [25, 52], [78, 66], [25, 66], [71, 28], [32, 28], [66, 9], [38, 9]],
  monuments: [
    { model: 'bigbook', wide: 2, tall: 2.2, even: true, at: [[6, 72], [12, 52], [3, 62], [60, 80], [28, 62], [74, 62]] },
    { model: 'blankpost', wide: 2.2, tall: 2.8, even: true, at: [[38, 28], [68, 28], [95, 39], [85, 22]] },
    { model: 'blankbell', wide: 1.8, tall: 2.6, even: true, at: [[30, 52], [70, 52], [46, 80], [99, 72], [4, 38]] },
    { model: 'washline', blocks: [2, 1], wide: 2.4, tall: 1.8, even: true, at: [[97, 52], [91, 72], [19, 22], [41, 8]] },
    { model: 'emptycradle', wide: 2, tall: 1.6, even: true, at: [[25, 58], [78, 58], [44, 8], [61, 4]] },
  ],
  torches: [[43, 77], [61, 77], [80, 51], [23, 51], [80, 66], [23, 66], [3, 51], [14, 72], [89, 51], [100, 72], [31, 27], [72, 27], [31, 40], [72, 40], [81, 21], [100, 21], [3, 21], [20, 21], [38, 5], [66, 5], [38, 17], [66, 17]],

  devices: [
    shutter('voletgauche', [33, 58], "Le guichet de gauche"),
    shutter('voletmilieu', [51, 58], "Le guichet du milieu"),
    shutter('voletdroite', [69, 58], "Le guichet de droite"),
    stamp('dater', 0, [92, 56], "Le dateur", [0.6, 0.7, 0.98], "Vous tournez les molettes jusqu'à la nuit du gel. Clac."),
    stamp('tamponner', 1, [98, 62], "Le tampon de la commune", [0.98, 0.6, 0.6], "Le tampon s'écrase avec un bruit de baiser mouillé."),
    stamp('signer', 2, [92, 68], "La plume à signer", [0.96, 0.9, 0.7], "La plume signe d'un grand parafe, sans dire de qui."),
    ledger('registreun', [96, 38], "Un registre à reliure verte"),
    ledger('registredeux', [84, 34], "Un registre aux coins mangés"),
    ledger('registretrois', [83, 27], "Un registre à ruban pâle", true),
    ledger('registrequatre', [96, 26], "Un registre énorme"),
    { id: 'encrier', skin: 'inkpot', weakens: true, at: [6, 36], name: "Le grand encrier", tint: [0.5, 0.4, 0.8], text: ["Vous renversez l'encrier. L'encre coule sous la porte du Grand Guichet.", "Là-haut, quelqu'un n'a plus rien pour écrire, et le prend très mal."] },
  ],
  gates: [
    { id: 'porte-salle', box: [49, 46, 6, 1], skin: 'softdoor', name: "La porte de la Salle des mariages", when: { set: { voletgauche: true, voletmilieu: true, voletdroite: false } }, text: ["\"FERMÉ. Le guichet de droite ne reçoit pas le mardi.\"", "Trois guichets dans la galerie. Ils ont leurs heures, et ils les ont affichées."] },
    { id: 'porte-archives', box: [76, 30, 1, 6], skin: 'thread', name: "Une ficelle de scellés", when: { done: ['dater', 'tamponner', 'signer'] }, text: ["Des scellés de ficelle rouge barrent le passage.", "\"Toute entrée aux archives doit être datée, tamponnée et signée.\""] },
    { id: 'porte-cabinet', box: [26, 30, 1, 6], skin: 'softdoor', name: "La porte du Cabinet", when: { done: ['registretrois'] }, text: ["\"ON N'ENTRE QU'AVEC LE BON REGISTRE.\"", "Il y en a des piles, dans les Archives. Un seul garde encore une nuit."] },
    { id: 'porte-cachets', box: [84, 56, 1, 6], name: "La porte de la Salle des cachets", text: ["Une porte vernie, fermée à clef, derrière laquelle on entend un tampon impatient.", "La clef est sûrement chez l'huissier."] },
    { id: 'porte-guichet', box: [49, 22, 6, 1], skin: 'softdoor', name: "La grille du Grand Guichet", when: { slain: ['warden'] }, text: ["\"SEUL LE PERSONNEL AU-DELÀ.\"", "Le Grand Tampon monte la garde au pied de la grille, et frappe tout ce qui bouge."] },
  ],
  key: { name: "Clef des cachets", text: "Une clef plate, tachée d'encre rouge." },
  foes: [[57, 80, 0], [44, 83, 1], [30, 62, 0], [74, 54, 1, 1], [10, 60, 2], [6, 56, 0, 1], [94, 56, 3, 1], [95, 68, 1, 1], [62, 36, 2, 1], [42, 37, 3, 1], [90, 30, 2, 1], [88, 38, 1, 1], [10, 30, 3, 1], [14, 24, 2, 1]],
  warden: { name: "Le Grand Tampon", at: [52, 29], pattern: ['attack', 'tip', 'attack', 'heavy', 'sunder'], look: { body: 'rubberstamp', tall: 2.9, tint: '#a05450', glow: '#ffd0c8', light: [1.9, 1.1, 1.0], emitter: 'spark' },
    bestiary: ["Un tampon à manche de bois, haut comme un homme, qui cherche le nom à tamponner et ne le trouve jamais.", "Il vous embrouille au deuxième temps, frappe lourd au quatrième et brise la garde au cinquième.", "Une plaque dit : \"Approuvé\""] },
  boss: { name: "L'Officier d'état civil", at: [51, 8], art: 'colossus', pattern: ['attack', 'tip', 'attack', 'heavy', 'venom', 'sunder'], rage: ['heavy', 'tip', 'attack', 'gather', 'crush', 'attack'],
    look: { body: 'registrar', great: true, tall: 4.5, tint: '#4c5c84', glow: '#dce8ff', light: [1.3, 1.7, 2.4], emitter: 'spark' },
    bestiary: ["Un grand homme fait de registres empilés, une plume sèche à la main. Il ne laisse passer personne sans le nom complet.", "Il vous embrouille au deuxième temps : gardez, ou frappez simplement. Il frappe lourd au quatrième et empoisonne au cinquième.", "\"Nom, prénom. Prénom.\""],
    fall: ["Les registres glissent l'un après l'autre, et il reste assis au milieu, en manches de chemise.", "Il regarde une case vide, longuement, puis il pose sa plume à côté, sans rien écrire."] },
  prize: { slot: 'weapon', name: "Grand sceau de la mairie", text: "Un sceau de fonte sur un manche. Il a validé quarante ans de naissances, et il en manque une.", trait: { attack: 0.1, luck: 0.06 } },
  chests: [
    { id: 'coffre-clef', key: true, at: [4, 70], name: "Le tiroir de l'huissier", loot: { elixir: 1 }, gold: 236 },
    { id: 'coffre-etiquettes', at: [98, 52], name: "Une caisse d'étiquettes blanches", loot: { elixir: 1 }, material: 3, gold: 250 },
    { id: 'coffre-consignes', at: [44, 86], name: "Une consigne oubliée", loot: { tonic: 3 }, gold: 214 },
  ],
  keepsakes: [{ id: 'bonnet', at: [99, 24], name: "Un bonnet de nourrisson", text: ["Un bonnet de laine blanche, minuscule, encore plié comme on l'a sorti du lit.", "Sur le bord, on a brodé une fleur : une violette."] }],
  camps: [{ id: 'feu-palier', at: [56, 86], name: "Le poêle des huissiers", text: "On y fait chauffer du café, à côté d'un écriteau : \"Personnel seulement\". Il n'y a plus de personnel." }, { id: 'feu-salle', at: [58, 38], name: "Le brasero des noces", text: "Un tas de confettis tièdes entoure le brasero." }],
  signs: [
    { id: 'note-guichets', at: [58, 64], name: "Les heures d'ouverture", text: ["\"Lundi : tous ouverts. Mardi : GAUCHE et MILIEU seuls.\"", "Le calendrier, au mur, s'est arrêté sur un mardi."] },
    { id: 'note-cachets', at: [70, 38], name: "Une circulaire punaisée", text: ["\"On DATE, puis on TAMPONNE, et on ne SIGNE qu'à la fin.\"", "Dessous : \"Signer en premier ne sert à rien.\""] },
    { id: 'registre', at: [11, 26], name: "La page des naissances", text: ["Une page de registre, à la date d'une nuit de gel. Le père : absent. La mère : Séraphine, lavandière.", "La case du prénom est restée ouverte. Quelqu'un a posé un doigt d'encre juste à côté, et n'a rien écrit."] },
  ],
  quest: {
    giver: 'folk1', name: "Le bonnet de la petite",
    offer: ["Séraphine laisse tomber le drap dans la bassine.", "\"Il y avait un bonnet que j'avais brodé avant sa naissance. Je l'ai déposé à la mairie avec le reste des papiers.\"", "\"Si vous le trouvez, rapportez-le moi. Je voudrais revoir la fleur.\""],
    reminder: "La Mairie aux cases vides est au Marché du Comment-Déjà, à l'ouest de la rivière. Le bonnet est aux Archives des naissances.",
    needs: [{ take: 'bonnet', label: "Bonnet retrouvé" }],
    complete: ["Séraphine reçoit le bonnet dans ses deux mains mouillées.", "\"Une violette\", dit-elle. Elle le répète deux fois, comme un mot qu'elle essaie.", "Elle le glisse sous son corsage et se remet à essorer très fort."],
    after: "Séraphine porte le bonnet sous son tablier et le touche quand elle croit qu'on ne la voit pas.",
  },
  steps: [
    { until: { opened: 'porte-salle' }, text: "Ouvrir les guichets comme le veut le calendrier, dans la Galerie." },
    { until: { opened: 'porte-archives' }, text: "Dater, tamponner et signer, dans la Salle des cachets." },
    { until: { opened: 'porte-cabinet' }, text: "Trouver le registre qui garde la nuit du gel, aux Archives." },
    { until: { slain: ['warden'] }, text: "Lire la page des naissances au Cabinet, et passer le Grand Tampon." },
    { until: { slain: ['boss'] }, text: "Faire taire l'Officier d'état civil, au Grand Guichet." },
  ],
};
