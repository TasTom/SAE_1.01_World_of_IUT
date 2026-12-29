import { ALL_ERRANDS, townQuestStatus, TALES } from './town-quests.mjs';
import { MAX_LEVEL } from './progression.mjs';
import { ENEMIES, WORLD, WIDTH, HEIGHT, ITEMS, areaFor, REGIONS, EPILOGUE_REGIONS, FAR_REGIONS, THIRD_REGIONS, ALL_REGIONS } from './world.mjs';
import { TRINKETS, traitLines } from './gear.mjs';
import { preludeStart, PRELUDE_ID } from './prelude.mjs';
import { dawn } from './almanac/rules.mjs';
import { season } from './almanac/calendar.mjs';
import { almanacErrand, almanacPages, dayNews } from './ui/almanac-view.mjs';
import { renderModalCrest } from './ui/path-emblems.mjs';
import { renderMinimap } from './ui/minimap.mjs';
import { SETS, SET_OF, setsWorn, stepLines, heldOf as piecesHeld } from './sets.mjs';
import { paintedLines } from './item-art.mjs';
import { DIFFICULTIES, DEFAULT_DIFFICULTY } from './difficulty.mjs';
import { QUESTS, REGION_BY_ID } from './campaign-content.mjs';
import { regionBand } from './region-balance.mjs';
import { createGame, stats, entities, nearby, objective, interact, choose, closeDialog, combatAction, combatEnemy, intent, equip, glide, setTravelerAppearance, usePotion, potionInfo, log, questStatus, completedRegions, fastTravel, effectStyleFor,
  trialFor, foePlan, techniqueState, prepareTechnique, canPrepare, sparkCost, guardGain, techniqueCost, techniqueRest, isWorn, powerOf, foeBlow, healingOf, setDifficulty, takeStock, listen, keepCompany,
  choosePath, spendPoint, spendGift, spendForMe, elementOfFoe, elementOfChoice, matchOf, gaugeOf, noon, foeStrike, gestureOf, plainBlow, foesOf, aimAt, aimNext, beastState, mateState, takeAlong, talkAlong, wearSet, wideOf, wornItems, perks, glassOf, warmth, leading, trialHud } from './engine.mjs';
import { ROLES, reachLine, packSize } from './packs.mjs';
import { PATHS, PATH_BY_ID, NODE_BY_ID, pathOf, treeLeft, giftsLeft } from './paths.mjs';
import { ELEMENTS, ARM_OF, familyOf, garbOf, natureOf, againstElement } from './elements.mjs';
import { pathViews, demoOf } from './path-view.mjs';
import { TECHNIQUES, ARTS, RANKS, knownTechniques, knownSpells, isSpell, readyMax, rankOf } from './techniques.mjs';
import { snapshot, encode, decode, saveSlot, loadSlot, loadLatest, SAVE_LIMIT } from './save.mjs';
import { ILLUSTRATIONS } from './art.mjs';
import { lairStep } from './lair-builder.mjs';
import { bestiaryGroups, blowsOf, chapterAt, faceOf, homeOf, natureOfPage } from './bestiary.mjs';
import { TRAVELER_APPEARANCES, travelerAppearance } from './traveler-appearance.mjs';
import { DIRECTION_VECTORS, KEY_DIRECTIONS, WALK_SPEED, directionFromKeys } from './movement.mjs';
import { mapView } from './gfx/map-view.mjs';
import { LANDS, STOPS, ISLES, SHORES, LETTERS, MAP_WIDTH, spotOf } from './world-map.mjs';
import { knowledge, whereabouts, refugesOf, shoreName, thirdName, thirdOpen, thirdKnown, epilogueOpen as epilogueReached, outlandsOpen as outlandsReached } from './atlas.mjs';
import { CRAFT_NOISE, stepOf, turnNoises, voiceOf, wearNoise } from './noises.mjs';
import { GameView, regionThemeOf } from './gfx/game-view.mjs';
import { StageView } from './gfx/stage-view.mjs';
import { entityLook, heroLook, foeLook, sheetLook, tallyLook, doorLook, glassLook, partLook, eliteLook, strayLook, shadowLook } from './gfx/actors.mjs';
import { Plates } from './gfx/plates.mjs';
import { outfitOf } from './gfx/outfits.mjs';
import { fieldKinds } from './gfx/field-motion.mjs';
import { biomeName, isSunless } from './gfx/biomes.mjs';
import { Sound } from './audio.mjs';
import { moodOf } from './music.mjs';
import { WONDERS } from './wonders.mjs';
import { STRAYS, STRAY_OF, friendOf } from './strays.mjs';
import { EVENINGS, eveningsBack } from './evenings.mjs';
import { giftOf } from './strays-play.mjs';
import { TRADES, TRADE_BY_ID, TRADE_MAX, COUNTRIES, COUNTRY_BY_ID, PIECES, MASTERPIECES, CROPS, tradeLevel, tradeState, topAt, pickOf, flasksOf, isResting } from './trades.mjs';
import { priceOf } from './trades-play.mjs';
import { DEEDS, TITLES, deedProgress, nextTitle, renown, titleOf } from './deeds.mjs';
import { MODES, TRIALS, setUp, trialLine } from './trials.mjs';
import { TrialView } from './trial-view.mjs';
import { PAGES, marginOf, notesKnown, pagesFound } from './registry.mjs';
import { noceNext } from './noces.mjs';
import { largeNext } from './large.mjs';
import { feteNext } from './fete.mjs';
import { confinsNext } from './confins.mjs';
import { ordersNext, houseTune } from './orders/next.mjs';
import { matesErrand, matesPages, matesTab, moveLine } from './ui/mates-view.mjs';
import { mateOf, matesNext } from './mates/rules.mjs';
import { bodyOf } from './mates/mates.mjs';
import { ordersErrand, ordersPages, ordersTab, weekNews, jobNews } from './ui/orders-view.mjs';
import { CHRONICLES, ENDINGS, PACTS, chroniclesKnown, pactsFound } from './saga.mjs';
import { taleOf, tally } from './tales.mjs';
import { hintFor } from './hints.mjs';
import { bountyLines, countOf, progressOf } from './bounties.mjs';
import { de } from './words.mjs';
import { DEFAULT_PREFS, loadPrefs, savePrefs, applyPrefs, settingsPanel } from './ui/settings.mjs';
import { journalPanel } from './ui/journal-view.mjs';
import { BAG_TABS, BAG_SORTS, BESTIARY_FILTERS, bagCounts, filterAndSortBag, filterBestiaryEntries, deltaBadge } from './ui/bag-view.mjs';
import { handleModalKey } from './ui/nav.mjs';
import { logoNode } from './ui/logo.mjs';
import { createTitleBackdrop } from './ui/title-backdrop.mjs';

const root = document.querySelector('#app');
const modal = document.querySelector('#modal');
const announcement = document.querySelector('#announcement');
const portraitCache = new Map();
let game = null, overlay = null, status = 'Sauvegardes dans ce navigateur', statusError = false;
let speaker = null, shell = null, screen = null;
// A moment being told, page by page, over the world: { pages, page }.
let tale = null;
const FIXED_PLACES = Object.values(WORLD).filter(area => !area.generated && !area.interior).length;
const epilogueOpen = () => epilogueReached(game), outlandsOpen = () => outlandsReached(game);
let pendingSafe = null, autoTimer = null, withPrelude = true;
const heldKeys = new Set();
// The trials of gesture: how they are played, which forms were already explained, and the one going on.
const TRIAL_KEY = 'kavok.trials';
let trialMode = 'full', trialsSeen = [], trying = null;
try { const kept = JSON.parse(window.localStorage.getItem(TRIAL_KEY)); if (Object.hasOwn(MODES, kept?.mode)) trialMode = kept.mode; if (Array.isArray(kept?.seen)) trialsSeen = kept.seen; } catch { /* the default will do */ }
const keepTrials = () => { try { window.localStorage.setItem(TRIAL_KEY, JSON.stringify({ mode: trialMode, seen: trialsSeen })); } catch { /* this visit only */ } };
let touchDirection = null, walkFrame = 0, walkLast = 0, walked = false, paced = 0.6;

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const TRACK_KEY = 'kavok.ui.track';
let uiPrefs = loadPrefs(window.localStorage);
let journalTab = 'active', bagTab = 'all', bagSort = 'power', bagQuery = '', codexQuery = '', codexFilter = 'all', trackedQuest = null;
try { trackedQuest = window.localStorage.getItem(TRACK_KEY) || null; } catch { /* session only */ }
applyPrefs(document.documentElement, uiPrefs, reducedMotion.matches);
reducedMotion.addEventListener?.('change', () => applyPrefs(document.documentElement, uiPrefs, reducedMotion.matches));
// Lighting affects only the exploration view, never the save or the C atlas.
const lightingKey = 'kavok.world.lightPlus';
const settings = { cycle: true, night: true, motion: !reducedMotion.matches, zoom: 1, plan: false, lightPlus: true };
try { settings.lightPlus = window.localStorage.getItem(lightingKey) !== '0'; } catch { /* private browsing */ }
const tailoring = {
  body: ['Silhouette', { auto: 'Tenue', masculine: 'Masculine', feminine: 'Féminine' }],
  hair: ['Coiffure', { auto: 'Tenue', none: 'Sans cheveux', wavy: 'Ondulée', long: 'Longue', plaits: 'Tresses', bun: 'Chignon', curls: 'Boucles', hood: 'Capuche' }],
  shirt: ['Chemise', { auto: 'Lin naturel', pine: 'Vert sapin', wine: 'Lie-de-vin' }],
  shirtCut: ['Ourlet', { auto: 'Sur les hanches', tucked: 'Chemise rentrée' }],
  sleeves: ['Manches', { auto: 'Longues', short: 'Retroussées' }],
  pants: ['Pantalon', { auto: 'Tenue', dark: 'Anthracite', umber: 'Terre brune' }],
  legCut: ['Coupe', { auto: 'Droite', loose: 'Ample' }],
  boots: ['Bottes', { auto: 'Hautes', low: 'Basses' }],
  outer: ['Manteau', { auto: 'Long', short: 'Court', none: 'Sans manteau' }],
  shoulders: ['Épaulières', { auto: 'Sans épaulières', steel: 'Acier et laiton' }],
  gloves: ['Gants', { auto: 'Cuir', none: 'Mains nues' }],
  carrier: ['Portage', { auto: 'Selon l’arme', none: 'Aucun' }],
  belt: ['Ceinture', { auto: 'Tenue', none: 'Sans ceinture' }],
  pouch: ['Sacoche', { auto: 'Sur la ceinture', none: 'Sans sacoche' }],
  face: ['Visage', { auto: 'Tenue', beard: 'Barbe courte', greatbeard: 'Barbe longue' }],
  cape: ['Cape', { auto: 'Tenue', pine: 'Sapin', garnet: 'Grenat', dusk: 'Crépuscule', none: 'Sans cape' }],
  trim: ['Finitions', { auto: 'Armure', copper: 'Cuivre', steel: 'Acier' }],
};
const styleKey = 'kavok.cosmetics.v1', style = {};
try {
  const saved = JSON.parse(window.localStorage.getItem(styleKey));
  for (const [key,[,options]] of Object.entries(tailoring)) if (Object.hasOwn(options, saved?.[key])) style[key] = saved[key];
} catch { /* Optional, independent from saga saves. */ }
let view = null, stage = null;
// The result already belongs to the engine. Keep only the old stage alive
// while the save and the next dialog are prepared normally.
let curtain = null;
function leaveDuel() {
  if (!curtain) return;
  clearTimeout(curtain.timer);
  curtain = null;
  stage.clearEnding();
  renderModal();
}
// The volume is a habit of the player, not of the traveller: it stays out of the saves.
const SOUND_KEY = 'kavok.world.sound', SOUND_NAMES = ['Muet', 'Son doux', 'Son fort'];
const MINIMAP_KEY = 'kavok.world.minimap';
let minimapCollapsed = false;
try { minimapCollapsed = window.localStorage.getItem(MINIMAP_KEY) === '1'; } catch { /* optional */ }
let soundLevel = 1;
try { const kept = window.localStorage.getItem(SOUND_KEY); if (/^[0-2]$/.test(kept || '')) soundLevel = Number(kept); } catch { /* storage closed: the default will do */ }
const sound = new Sound(soundLevel);
sound.setMix({ music: uiPrefs.musicMix, sfx: uiPrefs.sfxMix });

let storage;
try { storage = window.localStorage; }
catch { storage = { getItem() { throw new Error('Stockage bloqué. Utilisez Exporter pour garder votre partie.'); }, setItem() { throw new Error('Stockage bloqué. Utilisez Exporter pour garder votre partie.'); } }; }

function ensureView() {
  if (!view) {
    view = new GameView({ onError: () => { settings.plan = true; render(); } });
    if (!view.supported) settings.plan = true;
    view.configure({ motion: settings.motion, cycle: settings.cycle, night: settings.night, zoom: settings.zoom, lightPlus: settings.lightPlus, style });
  }
  return view;
}
function ensureStage() {
  stage ??= new StageView();
  stage.setOptions({ motion: settings.motion, night: settings.night });
  return stage;
}

function h(tag, attrs = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (value === false || value === undefined || value === null) continue;
    if (name === 'class') element.className = value;
    else if (name === 'disabled') element.disabled = value;
    else element.setAttribute(name, String(value));
  }
  for (const child of children.flat(Infinity)) if (child !== null && child !== undefined && child !== false) element.append(child instanceof Node ? child : document.createTextNode(String(child)));
  return element;
}

const button = (label, action, attrs = {}) => h('button', { type: 'button', 'data-act': action, ...attrs }, label);
const key = label => h('kbd', {}, label);
const keyed = (shortcut, label, action, attrs = {}) => h('button', { type: 'button', 'data-act': action, ...attrs }, key(shortcut), h('span', {}, label));
function focusKey(element) {
  return element?.dataset?.act ? ['act', 'dir', 'choice', 'item', 'slot', 'area', 'id'].map(name => element.dataset[name] || '').join('|') : null;
}
function announce(text) { announcement.textContent = text; }

function gauge(label, value, max, tone) {
  const share = max ? Math.max(0, Math.min(1, value / max)) : 0;
  return h('div', { class: 'gauge ' + tone },
    h('div', { class: 'gauge-label' }, h('span', {}, label), h('span', {}, `${Math.max(0, value).toLocaleString('fr-FR')} / ${max.toLocaleString('fr-FR')}`)),
    h('div', { class: 'gauge-track', role: 'meter', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': Math.max(0, value) },
      h('div', { class: 'gauge-fill', style: `width:${share * 100}%` })));
}

// What spells are paid with. Cut like glass, and dull once a spark is out of reach.
function aura(value, max) {
  const bar = gauge('Aura', value, max, 'aura'); bar.title = 'L’aura paie les sorts et les techniques. Garde en rend.';
  if (value < sparkCost(game)) bar.classList.add('spent');
  return bar;
}

function portrait(art = 'hero', extra = '') {
  const illustration = ILLUSTRATIONS[art];
  if (!illustration) return null;
  const cacheKey = art + ':' + extra;
  if (portraitCache.has(cacheKey)) return portraitCache.get(cacheKey).cloneNode(true);
  const pre = h('pre', { class: 'portrait ' + extra, 'data-art': art, 'aria-hidden': 'true' });
  illustration.lines.forEach((line, y) => {
    let text = '', color = null;
    const flush = () => { if (text) pre.append(h('span', { style: 'color:' + illustration.palette[color] }, text)); text = ''; };
    for (let x = 0; x < line.length; x++) {
      const next = illustration.colors[y][x];
      if (next !== color) { flush(); color = next; }
      text += line[x];
    }
    flush();
    if (y < illustration.height - 1) pre.append('\n');
  });
  if (portraitCache.size >= 48) portraitCache.delete(portraitCache.keys().next().value);
  portraitCache.set(cacheKey, pre.cloneNode(true));
  return pre;
}

// --- Title --------------------------------------------------------------------

let titleBg = null;
function stopTitleBg() { if (titleBg) { titleBg.destroy(); titleBg = null; } }
function titleScreen() {
  const saved = loadLatest(storage);
  stopTitleBg();
  titleBg = createTitleBackdrop({ motion: () => settings.motion && document.documentElement.dataset.motion !== 'reduced' });
  return h('main', { class: 'title' },
    h('div', { class: 'title-world' }, titleBg.element),
    h('div', { class: 'title-panel' },
      h('h1', { class: 'sr-only' }, 'Kavok World'),
      h('p', { class: 'title-place' }, 'VALOMBRE   /   CLAIRVAL'),
      logoNode(h),
      h('p', { class: 'tagline' }, 'Il reste un feu. Et quelqu’un pour le garder.'),
      h('div', { class: 'title-menu' },
        keyed('Entrée', 'Nouvelle aventure', 'new', { class: saved.ok ? '' : 'primary' }),
        keyed('R', 'Continuer', 'resume', { disabled: !saved.ok, class: saved.ok ? 'primary' : '' }),
        keyed('P', 'Sauvegardes', 'saves'),
        keyed('G', 'Réglages', 'settings'),
        keyed('?', 'Comment jouer', 'help')),
      h('p', { class: 'note' }, saved.ok
        ? `${WORLD[saved.game.area].name} · niveau ${saved.game.player.level}${saved.recovered ? ' · copie de secours' : ''}`
        : `${FIXED_PLACES} lieux · trois continents, sept îles · profondeurs rejouables`),
      h('p', { class: 'save-status' + (statusError ? ' error' : ''), 'data-save-status': '' }, status)));
}

// Told over the world itself, one page at a time. Escape skips the rest.
function playTale(id) {
  const pages = taleOf(id, game);
  if (!pages) return;
  overlay = null; releaseSteering(); tale = { pages, page: 0 }; render();
}
function turnTale(skip) {
  if (!skip && ++tale.page < tale.pages.length) sound.play('page');
  else { tale = null; view?.configure({ night: settings.night, zoom: settings.zoom }); }
  render();
}
function taleScreen() {
  const page = tale.pages[tale.page], last = tale.page === tale.pages.length - 1, world = ensureView();
  if (world.supported) {
    world.configure({ night: !page.day, zoom: 1 });
    world.showcase(page.area, page, { told: true, look: page.alone ? null : game.appearance, outfit: outfitOf(game) });
  }
  return h('main', { class: 'title tale' + (page.day ? ' day' : '') },
    h('div', { class: 'title-world' }, world.supported ? world.element : null),
    h('div', { class: 'tale-page', role: 'group', 'aria-label': `Page ${tale.page + 1} sur ${tale.pages.length}` },
      page.text.map((line, i) => h('p', { style: `animation-delay: ${0.3 + i * 0.9}s` }, line)),
      page.tally ? h('dl', { class: 'tally' }, tally(game).flatMap(([name, value]) => [h('dt', {}, name), h('dd', {}, String(value))])) : null,
      h('div', { class: 'tale-turn' }, keyed('Entrée', last ? 'Reprendre la route' : 'Continuer', 'tale-next', { class: 'primary' }),
        last ? null : keyed('Échap', 'Passer', 'tale-skip'))));
}

// `[X]` in a line of the game is a key to press.
// A key is drawn as a key; under a finger, it becomes the name of the button that does the same.
const TOUCH_NAMES = { X: 'Voie', I: 'Sac', J: 'Quêtes', M: 'Atlas', T: 'Techniques', K: 'Renom', B: 'Bestiaire', C: 'Tenue', E: 'Agir', P: 'Sauver', H: 'Sac' };
const withKeys = text => coarse.matches
  ? text.replace(/ ?\[[0-9]\]/g, '').split(/(\[[A-Z]\])/).map(part => /^\[.\]$/.test(part) ? h('strong', {}, TOUCH_NAMES[part[1]] || part[1]) : part)
  : text.split(/(\[[A-Z0-9←→]\])/).map(part => /^\[.\]$/.test(part) ? key(part[1]) : part);
const coarse = matchMedia('(pointer: coarse)');
// The game of cold and hot, while something is looked for under the snow.
let heat = null;
function hintLine() {
  const hint = hintFor(game);
  return hint ? { id: hint.id, text: coarse.matches && hint.touch || hint.text } : null;
}

// --- Play ---------------------------------------------------------------------

function buildShell() {
  const slot = name => h('div', { class: name });
  const parts = {
    world: slot('world'), place: h('header', { class: 'hud hud-place' }), menu: h('nav', { class: 'hud hud-menu', 'aria-label': 'Menus du jeu' }),
    status: h('section', { class: 'hud hud-status', 'aria-label': 'Votre aventurier' }), quest: h('section', { class: 'hud hud-quest', 'aria-label': 'Objectif' }),
    log: h('section', { class: 'hud hud-log', 'aria-label': 'Événements récents' }), hint: h('div', { class: 'hud hud-hint', role: 'note' }), prompt: slot('hud hud-prompt'),
    minimap: h('aside', { class: 'hud hud-minimap', 'aria-label': 'Minicarte' }),
    tools: h('div', { class: 'hud hud-tools', 'aria-label': 'Affichage' }), touch: slot('hud hud-touch'),
  };
  parts.touch.append(touchControls());
  return { element: h('main', { class: 'game' }, ...Object.values(parts)), parts };
}

function set(slot, stateKey, build) {
  if (slot.dataset.key === stateKey) return;
  slot.dataset.key = stateKey;
  slot.replaceChildren(...[build()].flat(Infinity).filter(Boolean));
}

function planMap(area) {
  const visible = new Map(entities(game).map(e => [`${e.x},${e.y}`, e]));
  const pre = h('pre', { class: 'map', role: 'img', 'aria-label': `Plan ${de(area.name)}. Votre personnage est représenté par @. ${nearby(game).map(e => e.name).join(', ') || 'Rien à portée.'}` });
  // A large zone is shown as a window around the traveller.
  const window = (at, span, size) => Math.max(0, Math.min(size - span, Math.round(at) - (span >> 1)));
  const left = window(game.x, WIDTH, area.tiles[0].length), top = window(game.y, HEIGHT, area.tiles.length);
  const bottom = Math.min(top + HEIGHT, area.tiles.length), right = Math.min(left + WIDTH, area.tiles[0].length);
  for (let y = top; y < bottom; y++) {
    let chunk = '', lastClass = '';
    const flush = () => { if (chunk) pre.append(h('span', { class: lastClass }, chunk)); chunk = ''; };
    for (let x = left; x < right; x++) {
      const entity = visible.get(`${x},${y}`);
      let glyph = area.tiles[y][x], color = area.colors[y][x];
      if (entity) {
        glyph = entity.glyph;
        color = entity.type === 'enemy' ? 'enemy' : ['portal', 'rift-stairs', 'rift-exit'].includes(entity.type) ? 'portal' : ['chest', 'herb', 'resource', 'crop'].includes(entity.type) ? 'loot' : ['runes', 'puzzle', 'rift', 'lore', 'delve-altar', 'delve-trap', 'delve-echo', 'delve-shrine', 'delve-coffer', 'delve-brazier', 'delve-oracle'].includes(entity.type) ? 'magic' : 'npc';
      }
      if (x === Math.round(game.x) && y === Math.round(game.y)) { glyph = '@'; color = 'player'; }
      if (color !== lastClass) { flush(); lastClass = color; }
      chunk += glyph;
    }
    flush();
    if (y < bottom - 1) pre.append('\n');
  }
  return h('div', { class: 'map-scroll', tabindex: '0', 'aria-label': 'Plan du lieu. ZQSD ou flèches pour marcher.' }, pre);
}

const VERBS = {
  portal: 'Aller vers', homepiece: 'Regarder —', souvenir: 'Regarder —', homecat: 'Caresser —', chest: 'Ouvrir', herb: 'Cueillir', resource: 'Récolter', door: 'Franchir', camp: 'Se reposer —', enemy: 'Affronter',
  keepsake: 'Emporter', runes: 'Examiner', giver: 'Parler :', leftthing: 'Emporter :', 'delve-altar': 'Examiner', 'delve-shrine': 'Examiner', 'delve-coffer': 'Ouvrir :', 'delve-brazier': 'Examiner', 'delve-oracle': 'Lire', inscription: 'Lire', notice: 'Lire', lore: 'Lire', puzzle: 'Examiner', rift: 'Descendre :', 'rift-stairs': 'Descendre :', 'rift-exit': 'Remonter :',
};
const PEOPLE_TYPES = new Set(['elder', 'smith', 'healer', 'bard', 'questgiver', 'workshop', 'market', 'innkeeper', 'keeper', 'townsfolk', 'worldguide', 'farguide', 'delve-peddler', 'storychoice', 'ferry', 'mirrorsmith', 'lostkeeper', 'homeguest']);

function activeErrands() {
  return ALL_ERRANDS.filter(quest => game.townQuests.accepted.includes(quest.id) && !game.townQuests.completed.includes(quest.id)).map(quest => {
    const status = townQuestStatus(game, quest);
    const next = status.requirements.find(([, ok]) => !ok);
    return { quest, status, line: `${quest.name} — ${status.ready ? 'à remettre' : next ? next[0] : 'à décider'}` };
  });
}

// --- What the game says without words ------------------------------------------

const toasts = h('div', { class: 'toasts', popover: 'manual', 'aria-hidden': 'true' });
document.body.append(toasts);
// A gain, told for a few seconds above everything else.
function toast(kind, title, text) {
  const note = h('div', { class: 'toast toast-' + kind }, h('p', { class: 'eyebrow' }, kind === 'level' ? 'Niveau' : kind === 'deed' ? 'Exploit' : kind === 'title' ? 'Titre' : kind === 'trade' ? 'Métier' : kind === 'mate' ? 'En chemin' : kind === 'day' ? 'Almanach' : kind === 'find' ? 'Trouvé' : kind === 'order' ? 'Confrérie' : 'Contrat'), h('strong', {}, title), text ? h('p', {}, text) : null);
  toasts.append(note);
  while (toasts.children.length > 5) toasts.firstChild.remove();
  // Shown again each time, to stay above a dialog opened since.
  if (toasts.showPopover) { if (toasts.matches(':popover-open')) toasts.hidePopover(); toasts.showPopover(); }
  setTimeout(() => { note.remove(); if (!toasts.children.length && toasts.matches(':popover-open')) toasts.hidePopover(); }, 5200);
}

// Compares the traveller with a moment ago, and lets the difference be heard.
let pulse = null, fled = false;
function react(news) {
  const p = game.player, now = { of: game.deeds, level: p.level, gold: p.gold, area: game.area, kind: game.ui?.kind || null, won: game.defeated.length + game.campaign.expedition.defeated.length + game.bounties.offers.reduce((n, o) => n + o.slain.length, 0) + game.strays.home.length, bag: Object.values(game.bag).reduce((n, count) => n + count, 0), trades: TRADES.map(trade => tradeLevel(game, trade.id)), craft: { ...game.trades.xp } };
  const was = pulse; pulse = now;
  if (was?.of === now.of) {
    const made = now.kind !== 'combat' && TRADES.find(trade => now.craft[trade.id] > was.craft[trade.id]);
    if (was.kind !== 'combat' && now.kind === 'combat') { sound.play('meet'); foesOf(game).slice(0, 2).forEach((one, i) => sound.play(voiceOf(one.enemyId, one.enemy).name, { at: 0.5 + i * 0.35, gain: 0.8, rate: one.enemy.boss ? 0.78 : 1 })); }
    else if (was.kind === 'combat' && now.kind !== 'combat') sound.play(now.won > was.won ? 'victory' : fled ? 'page' : 'fall');
    else if (was.area !== now.area) sound.play([was.area, now.area].some(id => { const land = WORLD[id]; return !land || land.interior || land.dungeon; }) ? 'door' : 'road');
    else if (now.kind !== 'combat' && now.bag > was.bag) {
      sound.play(made ? CRAFT_NOISE[made.id] : now.gold < was.gold ? 'coin' : 'find');
      // A small screen has no journal in sight: what was picked up is told apart.
      if (!now.kind && !overlay && shell && getComputedStyle(shell.parts.log).display === 'none') toast('find', game.log.at(-1));
    }
    else if (made) sound.play(CRAFT_NOISE[made.id]);
    else if (now.gold > was.gold) sound.play('coin');
    else if (now.kind && !was.kind) sound.play('talk');
    // Every level is written in the journal; only those that change something are shown.
    TRADES.forEach((trade, i) => { const [old, level] = [was.trades[i], now.trades[i]], text = level > old && tradeNews(trade, old, level); if (text || level > old && Math.floor(level / 10) > Math.floor(old / 10)) toast('trade', `${trade.name} ${level}`, text); });
    if (now.level > was.level) { toast('level', `Niveau ${now.level}`, 'Vie et aura restaurées.'); setTimeout(() => sound.play('level'), 350); }
  }
  fled = false;
  if (!news) return;
  for (const title of news.paid) toast('paid', title, 'Rempli et payé.');
  for (const one of news.houses) { const { title, text } = jobNews(one); toast('order', title, text); }
  // Said on the road: the journal of the screen tells it; where there is none, it is shown apart.
  if (news.said && shell && getComputedStyle(shell.parts.log).display === 'none') toast('mate', news.said.mate.name, news.said.text);
  if (news.fresh.length > 2) toast('deed', `${news.fresh.length} exploits`, coarse.matches ? 'À lire dans Renom.' : 'À lire dans Renom, touche K.');
  else for (const deed of news.fresh) toast('deed', deed.name, `${deed.text} Renom +${deed.renown}.`);
  if (news.title) toast('title', news.title.name, 'On vous appelle ainsi, désormais.');
  if (news.fresh.length || news.title) setTimeout(() => sound.play('deed'), 700);
}
function soundscape() {
  if (!game) { sound.enter(moodOf({ title: true })); return; }
  const area = areaFor(game), fight = game.ui?.kind === 'combat', foe = fight ? combatEnemy(game) : null;
  sound.enter(moodOf({ biome: biomeName(area, regionThemeOf(area, game)), court: !!area.court, safe: !!area.safe, feast: /^(in-)?village/.test(area.id) && season(game), house: houseTune(game), cave: !!area.generated || (!!area.dungeon && !area.open), fight, boss: !!foe?.boss, kovak: fight && game.ui.enemyId === 'kovak' }));
}

function refreshShell() {
  const area = areaFor(game), p = game.player, s = stats(game), quest = objective(game), near = nearby(game)[0], potion = potionInfo(game);
  const { parts } = shell;
  const world = ensureView();
  if (!settings.plan) {
    if (parts.world.firstChild !== world.element) { parts.world.dataset.key = ''; parts.world.replaceChildren(world.element); }
    world.update(game);
  } else {
    parts.world.dataset.key = '';
    parts.world.replaceChildren(planMap(area));
  }
  // Inside a large zone the panel names the part being walked, with its level.
  const part = area.partAt?.(game.x, game.y);
  const name = part ? part.name : area.name;
  const where = part && !part.levels ? area.subtitle : part ? `${part.name === area.name ? 'Niveaux' : area.name + ' · niveaux'} ${part.levels} conseillés` :
    area.levels ? `${REGION_BY_ID[area.region]?.name || area.subtitle} · niveaux ${area.levels} conseillés` : (area.province ? area.province + ' · ' : '') + area.subtitle;
  const visibleEntities = entities(game);
  const delveFoes = area.generated ? visibleEntities.filter(e => e.type === 'enemy').length : 0;
  const delveDepth = area.generated ? Number(area.id.replace('rift-', '')) || 1 : 0;
  set(parts.place, [area.id, quest.chapter, name, where, delveFoes, delveDepth].join('|'), () => [
    h('p', { class: 'eyebrow' }, quest.chapter), h('h1', {}, name), h('p', { class: 'where' }, where),
    h('p', { class: 'danger ' + (area.safe ? 'safe' : 'wild') }, area.safe ? 'Refuge' : area.deep ? 'Ce qui reste a été oublié' : area.generated ? `Étage ${delveDepth} / 3 · ${delveFoes} gardien${delveFoes > 1 ? 's' : ''} · graine ${game.campaign.expedition.seed}` : 'Terres hostiles'),
  ]);
  const questTargetIds = new Set();
  for (const e of visibleEntities) {
    if (e.quest && !questStatus(game, QUESTS[e.quest])?.completed) questTargetIds.add(e.id);
    else if (e.errand && !townQuestStatus(game, e.errand)?.completed) questTargetIds.add(e.id);
    else if (e.type === 'questgiver') questTargetIds.add(e.id);
  }
  parts.minimap.hidden = !!settings.plan || uiPrefs.showMinimap === 'off';
  parts.minimap.classList.toggle('collapsed', minimapCollapsed);
  if (!parts.minimap.hidden) {
    const mmKey = [area.id, Math.round(game.x), Math.round(game.y), visibleEntities.length, minimapCollapsed ? '1' : '0', questTargetIds.size].join('|');
    set(parts.minimap, mmKey, () => renderMinimap(h, { area, entities: visibleEntities, x: game.x, y: game.y, questIds: questTargetIds, collapsed: minimapCollapsed }));
  }
  set(parts.menu, 'menu' + (game.mates.with || ''), () => [
    mateOf(game) ? keyed('L', mateOf(game).name, 'mate-word', { class: 'mate-menu', 'aria-label': `Parler à ${mateOf(game).name}` }) : null,
    keyed('I', 'Sac', 'inventory'), keyed('J', 'Quêtes', 'journal'), keyed('M', 'Atlas', 'atlas'), keyed('B', 'Bestiaire', 'bestiary'),
    keyed('X', 'Voie', 'wayPanel'), keyed('T', 'Techniques', 'techniques'), keyed('C', 'Tenue', 'appearance'), keyed('K', 'Renom', 'renownPanel'), keyed('Y', 'Métiers', 'tradesPanel'), keyed('P', 'Sauver', 'saves'), keyed('G', 'Réglages', 'settings'), keyed('?', 'Aide', 'help'),
  ]);
  const waiting = treeLeft(game) + giftsLeft(game), way = pathOf(game);
  set(parts.status, [way?.id, waiting, p.level, p.gold, p.hp, s.maxHp, p.mana, s.maxMana, s.attack, s.armor, p.xp, s.nextXp, potion.count, p.weapon, p.armor, game.mates.with].join('|'), () => [
    h('div', { class: 'status-head' }, h('strong', {}, way ? h('span', { class: 'way-name', style: `--way:${way.tint}` }, way.name + ' ') : null, `Niveau ${p.level}`), h('span', { class: 'gold' }, `${p.gold} or`)),
    gauge('Vie', p.hp, s.maxHp, 'life'), aura(p.mana, s.maxMana), p.level < MAX_LEVEL ? gauge('Expérience', p.xp, s.nextXp, 'xp') : h('p', { class: 'gear' }, 'Niveau maximum atteint'),
    h('p', { class: 'gear' }, `Attaque ${s.attack} · Défense ${s.armor}`, h('br'), `${ITEMS[p.weapon].name} · ${ITEMS[p.armor].name}`),
    !way || waiting ? h('button', { type: 'button', class: 'waiting', 'data-act': 'wayPanel' }, key('X'), h('span', {}, way ? `${waiting} point${waiting > 1 ? 's' : ''} à placer` : 'Choisir une voie')) : null,
    keyed('H', `Se soigner (${potion.count})`, 'potion', { disabled: !potion.count || p.hp === s.maxHp }),
    mateOf(game) ? keyed('L', `Parler à ${mateOf(game).name}`, 'mate-word', { class: 'mate-word' }) : null,
  ]);
  // The latest errands still open sit under the main objective.
  const contracts = game.bounties.offers.map((offer, slot) => offer.state === 'taken' ? bountyLines(game, slot) : null).filter(Boolean).map(({ title, progress }) => ({ id: 'contract:' + title, line: `Contrat · ${title} — ${progress}` }));
  const errands = activeErrands().map(e => ({ ...e, id: 'errand:' + e.quest.id }));
  const allOpen = [...contracts, ...errands];
  const pinned = trackedQuest && allOpen.find(e => e.id === trackedQuest);
  const open = pinned ? [pinned, ...allOpen.filter(e => e !== pinned)].slice(0, 3) : allOpen.slice(-3);
  const page = almanacErrand(game), house = ordersErrand(game), mate = matesErrand(game);
  set(parts.quest, [quest.title, quest.text, trackedQuest || '', page, house, mate, ...open.map(e => e.line)].join('|'), () => [h('p', { class: 'eyebrow' }, 'Objectif'), h('h2', {}, quest.title), h('p', {}, withKeys(quest.text)),
    open.map(errand => h('p', { class: 'errand' + (errand.id === trackedQuest ? ' pinned' : '') }, (errand.id === trackedQuest ? '★ ' : '') + errand.line)), page ? h('p', { class: 'errand' }, page) : null, house ? h('p', { class: 'errand' }, house) : null, mate ? h('p', { class: 'errand' }, mate) : null]);
  const recent = game.log.slice(-3);
  set(parts.log, recent.join('|'), () => recent.map(message => h('p', {}, message)));
  const hint = hintLine(), hot = warmth(game);
  if (hot?.level !== heat?.level) heat = hot && { ...hot, turn: !heat ? 'Marchez, et suivez la chaleur.' : hot.level > heat.level ? 'Plus chaud !' : 'Plus froid.' };
  const led = leading(game), tried = trialHud(game);
  if (tried && !game.ui) set(parts.hint, 'try' + JSON.stringify(tried), () => h('p', { class: 'hint heat heat-trial ' + (tried.alert ? 'heat-5' : 'heat-led') }, tried.of ? h('span', { class: 'heat-bar', 'aria-hidden': 'true' }, Array.from({ length: tried.of }, (_, i) => h('i', { class: i < tried.lit ? 'on' : '' }))) : null, h('strong', {}, tried.word), ' ', tried.text));
  else if (led && !game.ui) set(parts.hint, 'led' + led.left + led.text, () => h('p', { class: 'hint heat ' + (led.alert ? 'heat-5' : 'heat-led') }, h('span', { class: 'heat-bar', role: 'img', 'aria-label': `Regards permis : ${led.left - 1}` }, Array.from({ length: led.of }, (_, i) => h('i', { class: i < led.left ? 'on' : '' }))), h('strong', {}, led.alert ? 'Lumière !' : 'Derrière vous'), ' ', led.text));
  else if (!game.ui) set(parts.hint, heat ? 'heat' + heat.level + heat.turn : hint?.id || '', () => heat ? h('p', { class: 'hint heat heat-' + heat.level }, h('span', { class: 'heat-bar', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4, 5].map(i => h('i', { class: i <= heat.level ? 'on' : '' }))), h('strong', {}, heat.word), ' ', heat.turn) : hint ? h('p', { class: 'hint' }, withKeys(hint.text)) : null);
  set(parts.prompt, near ? near.id : '', () => near
    ? keyed('E', `${near.type === 'crop' ? TRADE_BY_ID[near.trade].verb + ' :' : near.verb || (near.type === 'notice' && near.look ? 'Regarder :' : VERBS[near.keepsake ? 'keepsake' : near.type]) || (PEOPLE_TYPES.has(near.type) ? 'Parler à' : 'Examiner')} ${near.name.replace(/^(L'|La |Un |Une )/, word => word.toLowerCase())}${near.type === 'enemy' && packSize(near) > 1 ? ` et ${['', '', 'un autre', 'deux autres', 'trois autres'][packSize(near)]}` : ''}`, 'interact', { class: 'prompt' })
    : null);
  set(parts.tools, [settings.cycle, settings.plan, settings.zoom, settings.night, settings.motion, settings.lightPlus, view?.supported, sound.level].join('|'), () => [
    keyed('O', SOUND_NAMES[sound.level], 'sound', { 'aria-label': 'Son : ' + SOUND_NAMES[sound.level], class: sound.supported ? '' : 'gone' }),
    settings.plan ? null : [
      button('−', 'zoom-out', { 'aria-label': 'Éloigner la caméra', disabled: settings.zoom === 0 }),
      button('+', 'zoom-in', { 'aria-label': 'Rapprocher la caméra', disabled: settings.zoom === 2 }),
      keyed('N', settings.lightPlus && settings.cycle ? 'Cycle' : settings.night ? 'Nuit' : 'Jour', 'light', { title: settings.lightPlus ? 'Cycle de six minutes, jour fixe ou nuit fixe' : 'Jour ou nuit' }),
      button(settings.motion ? 'Animé' : 'Figé', 'motion', { 'aria-pressed': String(settings.motion) }),
      button(settings.lightPlus ? 'Lumière +' : 'Lumière C', 'light-plus', { 'aria-label': 'Lumière +', 'aria-pressed': String(settings.lightPlus), title: settings.lightPlus ? 'Revenir à l’éclairage de base C' : 'Activer les ombres, halos et reflets' }),
    ],
    keyed('V', settings.plan ? 'Vue 3D' : 'Plan', 'plan', { disabled: view?.supported === false, 'aria-pressed': String(settings.plan) }),
  ]);
}

function touchControls() {
  const arrow = (glyph, dir, label) => button(glyph, 'move', { 'data-dir': dir, 'aria-label': label });
  return h('div', { class: 'touch-controls', 'aria-label': 'Commandes tactiles' },
    h('div', { class: 'dpad' },
      arrow('\\', 'up-left', 'Aller au nord-ouest'), arrow('^', 'up', 'Aller au nord'), arrow('/', 'up-right', 'Aller au nord-est'),
      arrow('<', 'left', 'Aller à l’ouest'), h('span'), arrow('>', 'right', 'Aller à l’est'),
      arrow('/', 'down-left', 'Aller au sud-ouest'), arrow('v', 'down', 'Aller au sud'), arrow('\\', 'down-right', 'Aller au sud-est')),
    button('Agir', 'interact', { class: 'touch-action' }));
}

// --- Panels -------------------------------------------------------------------

function modalHeader(title, closable = true, crest = null) {
  return h('div', { class: 'modal-header' + (crest ? ' with-crest' : '') },
    h('div', { class: 'modal-title-group' }, crest, h('h2', { id: 'modal-title' }, title)),
    closable ? keyed('Échap', 'Fermer', 'close', { 'aria-label': 'Fermer le panneau' }) : h('span', { class: 'eyebrow' }, 'À vous de jouer'));
}

function castKey(extra) {
  return [game.area, game.campaign.expedition.seed, extra].join(':');
}
function sceneFor(area) {
  return { biomeName: biomeName(area, regionThemeOf(area, game)), indoor: !!area.interior, hall: !!area.dungeon && !area.open, mirrors: !!area.court, walls: area.walls, tone: area.tone, sunless: isSunless(biomeName(area, regionThemeOf(area, game))) };
}

// One of several: who it is, what is left of it, what it is about to do. A click aims.
function foeCard(one) {
  const { enemy, index, role } = one, down = one.hp <= 0, share = Math.max(0, Math.min(1, one.hp / enemy.hp)), base = enemy.name.replace(/^(Reflet|Oublie) : | niv\. \d+$/g, '');
  const signs = [['glass', one.glass?.left], ['burn', one.burn], ['bleed', one.bleed], ['spores', one.spores], ['weaken', one.weaken], ['chill', one.chill], ...one.due.map(d => [d.kind, d.turn - game.ui.turn + 1])].filter(([, n]) => n > 0);
  return h('button', { type: 'button', class: 'foe-card' + (one.target ? ' on' : '') + (down ? ' down' : ''), 'data-act': 'aim', 'data-index': index, disabled: down, 'aria-pressed': String(one.target), title: role ? ROLES[role].does : 'Le premier de la troupe.' },
    h('span', { class: 'foe-name' }, h('strong', {}, role ? ROLES[role].name : base), role ? h('small', {}, base) : null, game.path ? views.chip(one.element) : null),
    h('span', { class: 'foe-life', role: 'meter', 'aria-label': 'Vie', 'aria-valuemin': 0, 'aria-valuemax': enemy.hp, 'aria-valuenow': one.hp }, h('i', { style: `width:${share * 100}%` }), h('b', {}, down ? 'à terre' : one.hp.toLocaleString('fr-FR'))),
    down ? null : h('span', { class: 'foe-plan' + (['heavy', 'crush'].includes(one.plan) ? ' hard' : '') }, PLAN_NAMES[one.plan] + (one.blow ? ` ${one.blow.bare}` : ''), one.covered ? h('em', {}, ' protégé') : null,
      signs.map(([kind, n]) => h('span', { class: 'effect effect-' + kind }, ` ${effectStyleFor(kind)?.glyph || '*'}${n}`))));
}
const cased = (library, look, glass, key) => (glass ? glassLook(library, look, glass, key) : look);
// What stands around a foe: the sheet it hides under, or the door it has left open behind it.
const veiled = (library, look, foe) => (foe.draped ? sheetLook(library, look) : foe.ajar ? doorLook(library, look) : foe.grudge ? tallyLook(library, look) : look);
function combatDialog() {
  const ui = game.ui, enemy = combatEnemy(game), p = game.player, s = stats(game), potion = potionInfo(game), foes = foesOf(game), many = foes.length > 1, beast = beastState(game), mate = mateState(game);
  const set3d = ensureStage();
  if (set3d.supported) {
    set3d.show({
      key: castKey(ui.entityId), enraged: ui.enraged, mode: 'duel', ...sceneFor(areaFor(game)),
      hero: library => heroLook(library, game.appearance, outfitOf(game), style), ...(many ? { foes: foes.map(one => ({ look: library => { const seen = cased(library, partLook(library, eliteLook(foeLook(library, one.enemy, one.enemyId), one.affix), one.role), one.glass, one.enemyId); return veiled(library, seen, one); }, down: one.hp <= 0, enraged: one.enraged, target: one.target })) } : { foe: library => { const seen = cased(library, eliteLook(foeLook(library, enemy, ui.enemyId), ui.affix), foes[0].glass, ui.enemyId); return veiled(library, seen, foes[0]); } }),
      friend: friendOf(game) && (library => strayLook(library, game.strays.friend, true)),
      mate: mateOf(game) && (library => entityLook(library, bodyOf(game.mates.with), { game })),
    });
    set3d.pause(false);
  }
  const signs = list => list.filter(([kind, , count = ui[kind]]) => count > 0).map(([kind, label, count = ui[kind]]) => {
    const style = effectStyleFor(kind);
    return h('span', { class: 'effect effect-' + kind }, `${style ? style.glyph : '*'} ${label}${['aim', 'free', 'glass'].includes(kind) ? '' : ' ' + count}`);
  });
  const glass = glassOf(game), stops = damage => (glass && damage >= glass.most ? ', arrêté' : '');
  const onFoe = signs([['glass', `Verre : ${(glass?.most || 0).toLocaleString('fr-FR')} au plus par coup, encore ${glass?.left} fente${glass?.left > 1 ? 's' : ''}`, glass?.left], ['burn', 'Brûlure'], ['bleed', 'Saignement'], ['spores', 'Spores'], ...(ui.due || []).map(d => [d.kind, d.kind === 'seed' ? 'Braise plantée' : d.kind === 'glint' ? 'Reflet' : 'Ressac', d.turn - ui.turn + 1]), ['weaken', 'Affaibli'], ['chill', 'Gelé']]);
  const stars = foes.filter(one => one.hp > 0).flatMap(one => one.stars).sort((a, b) => a - b).map(turn => ['star', turn === ui.turn ? 'Étoiles qui tombent ce tour-ci :' : 'Étoile au-dessus de vous, dans', turn === ui.turn ? 1 : turn - ui.turn]);
  const onHero = signs([...stars, ['cases', 'Bagages :'], ['sleep', 'Sommeil :'], ['late', 'Coup en retard :', (ui.late || []).reduce((all, one) => all + one.damage, 0)], ['poison', 'Poison'], ['sunder', 'Armure brisée'], ['wall', 'Rempart'], ['might', ui.from?.might || 'Serment'], ['shield', ui.from?.shield || 'Peau d’os'], ['balm', ui.from?.balm || 'Sieste'], ['aim', ui.from?.aim || 'Faille repérée'], ['free', ui.from?.free || 'Post-scriptum']]);
  const after = ui.sight > 0 ? [1, 2].map(ahead => PLAN_NAMES[foePlan(game, ahead)]).join(', puis ') : '';
  const blow = foeBlow(game), hint = hintLine();
  const guardReflect = p.skills.guard >= 16 ? 4 : p.skills.guard >= 8 ? 2 : 0;
  const path = pathOf(game), strike = foeStrike(game), nature = elementOfFoe(game), currentPlan = foePlan(game, 0);
  const deadly = Boolean(blow && blow.bare >= p.hp && !(ui.turn === 1 && perks(game).mist));
  const intentKind = deadly ? 'deadly'
    : ['heavy', 'crush', 'gather', 'sunder'].includes(currentPlan) ? 'heavy'
    : ['venom', 'drain', 'bind', 'erase', 'lull', 'load'].includes(currentPlan) ? 'ailment'
    : ['mend', 'tend', 'harden', 'drape', 'hide', 'agree', 'concede'].includes(currentPlan) ? 'guard'
    : 'attack';
  const intentTag = { deadly: '[X] MORTEL', heavy: '[!] LOURD', ailment: '[~] EFFET', guard: '[#] GARDE', attack: '[/] ATTAQUE' }[intentKind];
  const matchClass = choice => {
    const element = elementOfChoice(game, choice), match = element && path ? matchOf(game, element) : 1;
    return match > 1 ? ' is-good' : match < 1 ? ' is-poor' : '';
  };
  const action = (digit, label, detail, choice, disabled = false) => h('button', { type: 'button', 'data-act': 'fight', 'data-choice': choice, disabled, class: disabled ? '' : matchClass(choice).trim() },
    key(digit), h('span', {}, label), h('small', {}, detail));
  // How each choice will be taken: its element, and an arrow when that matters.
  const taken = choice => {
    const element = elementOfChoice(game, choice), match = matchOf(game, element);
    return element && path ? h('span', { class: 'chip el-' + element + (match > 1 ? ' good' : match < 1 ? ' poor' : '') }, `${ELEMENTS[element].glyph} ${ELEMENTS[element].name}${match > 1 ? ' ↑ +30 %' : match < 1 ? ' ↓ −25 %' : ''}`) : null;
  };
  const arm = familyOf(p.weapon);
  return [
    modalHeader(`${ui.title}${many ? ' et les siens' : ''} — tour ${ui.turn}`, false),
    h('div', { class: 'arena' + (game.techniques.ready.length ? ' tight' : '') + (many ? ' crowd' : '') }, set3d.supported ? set3d.element : null),
    h('div', { class: 'duel' + (many ? ' many' : '') },
      h('div', {}, gauge('Vous', p.hp, s.maxHp, 'life'), aura(p.mana, s.maxMana), path ? rhythm(path) : null, h('p', { class: 'effects' }, onHero.length ? onHero : many ? '' : '\u00a0')),
      many ? h('div', { class: 'foes of-' + foes.length, role: 'group', 'aria-label': 'Vos adversaires' }, foes.map(foeCard)) : h('div', {}, gauge(enemy.name, Math.max(0, ui.hp), enemy.hp, 'foe'), path ? h('p', { class: 'nature' }, views.chip(nature), h('span', { class: 'muted' }, ' craint '), views.chip(ELEMENTS[nature].beatenBy)) : null, h('p', { class: 'effects' }, onFoe.length ? onFoe : 'Aucun effet en cours.'))),
    // A heavy blow prepared by someone who is not looked at must not pass unseen.
    h('p', { class: 'intent intent-' + intentKind }, h('span', { class: 'intent-badge' }, intentTag), ' ', many ? h('span', { class: 'aimed' }, (enemy.role ? ROLES[enemy.role].name : enemy.said || enemy.name) + ' — ') : null, h('strong', { class: 'strike el-' + strike.element }, strike.name + '. '), intent(game), blow && !blow.bare && ui.turn === 1 && perks(game).mist ? h('strong', { class: 'blow' }, ' La brume vous cache : aucun dégât ce tour-ci.') : blow ? h('strong', { class: 'blow' + (blow.bare >= p.hp ? ' deadly' : '') }, ` ${many ? 'À eux tous : ' : ''}${blow.bare} dégâts, ${blow.guarded} en garde${blow.bare >= p.hp ? many ? '. Ils vous tueraient' : '. Il vous tuerait' : ''}.`) : null, many ? foes.filter(one => !one.target && one.hp > 0 && ['heavy', 'crush'].includes(one.plan)).map(one => h('strong', { class: 'beware' }, ` Attention, ${one.role ? ROLES[one.role].name.toLowerCase() : one.enemy.said || one.enemy.name} : ${PLAN_NAMES[one.plan]}, ${one.blow.bare} dégâts.`)) : null, after ? h('span', { class: 'after' }, ` Ensuite : ${after}.`) : null),
    trying ? null : h('div', { class: 'battle-log' }, ui.text.map(text => h('p', {}, text)), hint ? h('p', { class: 'hint' }, withKeys(hint.text)) : null),
    trying ? trying.element : h('div', { class: 'battle-actions' + (beast && mate ? ' with-two' : beast || mate ? ' with-beast' : '') },
      action('1', arm.act, [`${plainBlow(game, 'attack')} dégâts${stops(plainBlow(game, 'attack'))}`, taken('attack')], 'attack'),
      action('2', path?.spark.name || 'Étincelle', [`${plainBlow(game, 'magic')} dégâts${stops(plainBlow(game, 'magic'))} · ${sparkCost(game) ? sparkCost(game) + ' aura' : 'gratuit'}`, taken('magic')], 'magic', p.mana < sparkCost(game)),
      action('3', 'Garde', `+${guardGain(game)} aura${guardReflect ? ` · renvoie ${guardReflect}` : ''}`, 'guard'),
      action('4', 'Soin', `+${potion.healing} PV · encore ${potion.count}${perks(game).brew ? ' · sans perdre de tour' : ''}`, 'potion', !potion.count || p.hp === s.maxHp),
      action('5', 'Fuir', enemy.boss ? 'Voie fermée' : 'Rompre le combat', 'flee', foes.some(one => one.enemy.boss)),
      // Sent forward, it costs no turn.
      beast ? h('button', { type: 'button', 'data-act': 'fight', 'data-choice': 'beast', disabled: beast.wait > 0, class: 'beast', title: beast.move.text }, key('B'), h('span', {}, beast.friend.name), h('small', {}, beast.wait ? `Souffle encore ${beast.wait} tour${beast.wait > 1 ? 's' : ''}` : `${beast.move.name}${beast.damage ? ` · ${beast.damage}` : ''}`)) : null,
      mate ? h('button', { type: 'button', 'data-act': 'fight', 'data-choice': 'mate', disabled: mate.wait > 0, class: 'beast mate', title: `${mate.move.text} (${moveLine(mate.move, mate.damage)})` }, key('L'), h('span', {}, mate.friend.name), h('small', {}, mate.wait ? `Souffle encore ${mate.wait} tour${mate.wait > 1 ? 's' : ''}` : `${mate.move.name}${mate.damage ? ` · ${mate.damage}` : ''}`)) : null),
    !trying && game.techniques.ready.length ? h('div', { class: 'battle-actions techniques' }, game.techniques.ready.map((id, index) => {
      const { t, cost, damage, blocked } = techniqueState(game, id);
      return h('button', { type: 'button', 'data-act': 'fight', 'data-choice': 'tech:' + id, disabled: !!blocked, class: 'school-' + t.school + (blocked ? '' : matchClass('tech:' + id)), title: `${t.text} ${reachLine(t.wide ? { ...t, wide: wideOf(game, t) } : t)}`.trim() },
        key(SPELL_KEYS[index]), h('span', {}, t.name),
        h('small', {}, blocked ? (blocked[0].toUpperCase() + blocked.slice(1)).replace('Prete', 'Prête') : [damage ? `${damage} dégâts${stops(damage)}` : SHORT[id] || promise(t), many && t.wide ? (damage || t.plant ? `${Math.round(wideOf(game, t) * 100)} % autour` : 'tout le groupe') : null, cost ? `${cost} aura` : 'gratuit', trialMode !== 'off' && TRIALS[t.told?.id || t.id] ? `geste ${'◆'.repeat(TRIALS[t.told?.id || t.id].hard)}` : null].filter(Boolean).join(' · '), blocked ? null : taken('tech:' + id)));
    })) : null,
  ];
}

function engineDialog() {
  const ui = game.ui;
  if (ui.kind === 'combat') return combatDialog();
  let figure = null;
  // A person is shown in 3D, as they stand in the world; drawings cover the rest.
  const beast = ui.choices?.find(choice => choice.stray)?.stray, along = ui.mate && bodyOf(ui.mate);
  if (!along && speaker && fieldKinds.has(speaker.type) && ui.kind === 'dialog') {
    const set3d = ensureStage(), item = speaker;
    if (set3d.supported) {
      set3d.show({ key: castKey('field.' + item.id), mode: 'bust', ...sceneFor(areaFor(game)),
        field: { item, prop: library => entityLook(library, item, { game }) },
        foe: library => ({ ...heroLook(library, game.appearance, outfitOf(game), style), whole: true, around: 1.53 }) });
      set3d.pause(false);
      figure = h('div', { class: 'bust' }, set3d.element);
    }
  } else if (ui.art === 'kovak' || beast || along || speaker && PEOPLE_TYPES.has(speaker.type)) {
    const set3d = ensureStage();
    if (set3d.supported) {
      const person = ui.art === 'kovak' ? { id: 'kovak', enemy: 'kovak', type: 'enemy', name: 'Kovak' }
        : beast ? { id: 'bust.' + beast + game.strays.home.includes(beast), type: game.strays.home.includes(beast) ? 'straypet' : 'stray', stray: beast, name: STRAY_OF[beast].name } : along || speaker;
      set3d.show({
        key: castKey(person.id), mode: 'bust', conversation: !beast && !person.enemy,
        speech:{id:person.id,lines:ui.text,emotion:ui.emotion}, ...sceneFor(areaFor(game)),
        foe: library => entityLook(library, person, { game, enemy: ENEMIES[person.enemy] }),
      });
      set3d.pause(false);
      figure = h('div', { class: 'bust' }, set3d.element);
    }
  }
  figure ??= portrait(ui.art, 'dialog-art');
  return [modalHeader(ui.title), h('div', { class: 'modal-body' + (figure ? ' with-figure' : '') }, figure,
    h('div', { class: 'modal-copy' }, ui.text.map(t => h('p', {}, withKeys(t))),
      h('div', { class: 'choices' }, (ui.choices || []).map((choice, index) => h('button', { type: 'button', 'data-act': 'choice', 'data-choice': index }, key(String(index + 1)), h('span', {}, choice.label)))),
      keyed('E', 'Reprendre la route', 'close')))];
}

const BAG_SECTIONS = [['Armes', ['weapon']], ['Armures', ['armor']], ['Anneaux et talismans', ['ring', 'charm']], ['Fioles', ['consumable']], ['Matériaux', ['material']], ['Objets de quête', ['quest']]];
const KIND_NAMES = { ring: 'Anneau', charm: 'Talisman', material: 'Matériau', quest: 'Quête' };
// What wearing this arm would change, compared with the one in hand.
function versus(id) {
  const { kind } = ITEMS[id], key = kind === 'weapon' ? 'attack' : 'armor', now = stats(game)[key];
  const then = stats({ ...game, player: { ...game.player, [kind]: id } })[key];
  return deltaBadge(h, kind === 'weapon' ? 'Attaque' : 'Défense', now, then);
}
// The little drawing of an object, one span per colour.
function drawing(item) {
  return h('pre', { class: 'drawing', 'aria-hidden': 'true' }, item.paint
    ? paintedLines(item.paint).map(runs => [...runs.map(([text, colour]) => h('span', { class: 'ink-' + colour }, text)), '\n']) : item.art.join('\n'));
}
function bagItem(id, count) {
  const item = ITEMS[id], p = game.player, arm = ['weapon', 'armor'].includes(item.kind), worn = isWorn(game, id);
  const jewel = ['ring', 'charm'].includes(item.kind);
  return h('div', { class: 'item' }, drawing(item),
    h('div', {}, h('strong', { class: 'gold' }, item.name + (count > 1 ? ` ×${count}` : '')), jewel ? h('span', { class: 'muted' }, ' ' + KIND_NAMES[item.kind]) : null,
      ARM_OF[id]?.element || garbOf(id) && item.kind === 'armor' ? h('p', {}, item.kind === 'armor' ? 'Protège de : ' : `${familyOf(id).act} · `, views.chip(item.kind === 'armor' ? garbOf(id) : ARM_OF[id].element)) : null,
      h('p', {}, item.description), traitLines(item.trait).map(line => h('p', { class: line.startsWith('-') ? 'worse' : 'trait' }, line)),
      SET_OF[id] ? h('p', { class: 'of-set' }, `Panoplie : ${SET_OF[id].name}, ${piecesHeld(SET_OF[id], game.bag).length} sur ${SET_OF[id].pieces.length}`) : null,
      game.tempers[id] && powerOf(game, id) > item.power ? h('p', { class: 'trait' }, `Retrempé : ${item.kind === 'weapon' ? 'attaque' : 'défense'} +${powerOf(game, id)}`) : null,
      item.kind === 'consumable' ? h('p', {}, `Aujourd’hui : ${healingOf(game, id)} PV.`) : null, arm && !worn ? versus(id) : null),
    arm ? h('div', { class: 'item-acts' },
      !worn && stage?.supported ? button('Essayer', 'try-on', { 'data-item': id }) : null,
      button(worn ? 'Équipé' : 'Équiper', 'equip', { 'data-item': id, class: worn ? 'active' : '', disabled: worn }))
      : jewel ? button(worn ? 'Retirer' : 'Porter', 'equip', { 'data-item': id, class: worn ? 'active' : '', 'aria-pressed': String(worn) })
        : item.kind === 'consumable' ? button('Utiliser', 'potion', { 'data-item': id, disabled: p.hp === stats(game).maxHp }) : h('span', { class: 'muted' }, KIND_NAMES[item.kind]));
}
// The great quests cross several countries: they go by their own name.
const taleHome = errand => { const id = errand.split('.')[0]; return REGION_BY_ID[id]?.name || TALES[id].name; };
// Where a find waits: the place, never the exact chest.
function findHint({ id, from }) {
  if (from.errand) return `Au bout d’un long récit : ${taleHome(from.errand)}.`;
  if (from.depths) return 'Au bout d’une expédition dans les profondeurs.';
  if (from.craft) return masterHint(id);
  const made = PIECES[id] ? ` Ou à l’établi ${de(REGION_BY_ID[PIECES[id].region].town)}, avec ${TRADE_BY_ID[PIECES[id].trade].name} ${PIECES[id].need}.` : '';
  if (from.delve) return `Au bout d’une expédition dans les profondeurs ${de(REGION_BY_ID[from.delve].town)}.${made}`;
  if (from.market) return `Au marché ${de(REGION_BY_ID[from.market].town)} (${ITEMS[id].price} or).${made}`;
  return `Dans un coffre : ${Object.values(WORLD).find(a => a.entities.some(e => e.id === from.chest)).name}.${made}`;
}
const masterHint = id => `Chef-d’œuvre : établi ${de(REGION_BY_ID[PIECES[id].region].town)}, avec ${TRADE_BY_ID[PIECES[id].trade].name} ${PIECES[id].need}.`;
// The same for any piece of a set: a workshop, a keeper, a chest.
function pieceHint(id) {
  if (TRINKETS[id]) return findHint(TRINKETS[id]);
  if (PIECES[id]?.master) return masterHint(id);
  if (id === 'cinderblade') return `Sur le gardien ${de(WORLD.abbey.name)}.`;
  const [region, kind] = id.split('.');
  if (/prize$/.test(id)) return `Sur le gardien du donjon : ${WORLD[region + '.' + kind].name}.`;
  if (REGION_BY_ID[region] && ['weapon', 'armor'].includes(kind)) return `À l’atelier ${de(REGION_BY_ID[region].town)}, contre des matériaux et de l’or.`;
  return `Dans un coffre : ${Object.values(WORLD).find(a => a.entities.some(e => e.loot?.[id])).name}.`;
}
// What putting it all on would change: an old set asks for a workshop first.
function setVersus(set) {
  const then = { ...game, player: { ...game.player }, worn: { ...game.worn }, log: [] }, now = stats(game); wearSet(then, set.id);
  const after = stats(then), weak = after.attack < now.attack || after.armor < now.armor;
  return h('p', { class: weak ? 'worse' : 'better' }, `Attaque ${now.attack} → ${after.attack} · Défense ${now.armor} → ${after.armor}`, weak ? h('span', { class: 'muted' }, ' — un atelier peut retremper l’arme et l’armure que vous portez.') : null);
}
// One set: what is owned, where the rest waits, and what each piece more would give.
function setCard(set) {
  const held = piecesHeld(set, game.bag), all = set.pieces.length, count = setsWorn(wornItems(game)).find(one => one.set === set)?.count || 0;
  return h('div', { class: 'set' + (count === all ? ' whole' : held.length ? '' : ' unknown') },
    h('div', { class: 'set-head' }, h('strong', {}, set.name), h('span', { class: 'pips', 'aria-label': `${held.length} pièces sur ${all}` }, '●'.repeat(held.length) + '○'.repeat(all - held.length)),
      held.length > 1 && count < held.length ? button('Tout porter', 'wear-set', { 'data-id': set.id }) : count > 1 ? h('span', { class: 'trait' }, count === all ? 'Portée, complète' : `${count} portées`) : null),
    h('p', { class: 'muted' }, set.text), held.length > 1 && count < held.length ? setVersus(set) : null,
    h('ul', { class: 'pieces' }, set.pieces.map(id => h('li', { class: game.bag[id] ? 'got' : '' }, ITEMS[id].name, isWorn(game, id) ? h('span', { class: 'trait' }, ' · sur vous') : game.bag[id] ? null : h('span', { class: 'muted' }, ' — ' + pieceHint(id))))),
    stepLines(set).map(({ at, lines }) => h('p', { class: 'step' + (count >= at ? ' on' : '') }, h('b', {}, at === all ? 'Complète' : `${at} pièces`), ' ', lines.join('. '))));
}
function setsList() {
  const rows = SETS.map(set => ({ set, held: piecesHeld(set, game.bag).length })), whole = rows.filter(({ set, held }) => held === set.pieces.length).length;
  const mine = rows.filter(row => row.held).sort((a, b) => b.held / b.set.pieces.length - a.held / a.set.pieces.length), rest = rows.filter(row => !row.held);
  return h('details', { class: 'finds sets', open: setsOpen }, h('summary', {}, `Panoplies : ${whole} complète${whole > 1 ? 's' : ''} sur ${SETS.length}`),
    h('p', { class: 'muted' }, 'Des pièces faites les unes pour les autres. Portez-en deux, trois, puis toutes : chaque pièce ajoute un effet, la dernière change une règle du combat et se voit sur vous.'),
    mine.map(({ set }) => setCard(set)), rest.length ? h('details', { class: 'finds' }, h('summary', {}, `Pas encore commencées : ${rest.length}`), rest.map(({ set }) => setCard(set))) : null);
}
let setsOpen = false;
let fitting = null;
const angles = { auto: null, face: 0, side: 1.38, back: 3.14 };
let angle = 'auto';
function turntable() {
  return h('div', { class: 'turntable', role: 'group', 'aria-label': 'Angle de vue' },
    Object.entries({ auto: settings.motion ? 'Auto' : '3/4', face: 'Face', side: 'Profil', back: 'Dos' }).map(([id,name]) =>
      button(name, 'portrait-angle', { 'data-id': id, 'aria-pressed': String(angle === id) })));
}
// The traveller as they are, from head to foot, with everything they wear.
function dollBox() {
  const set3d = ensureStage(); if (!set3d.supported) return h('details', { class: 'traveler-profile' }, h('summary', {}, 'Portrait du voyageur'), portrait('hero', 'profile-art'));
  const area = areaFor(game);
  const clothes = outfitOf(game);
  if (fitting && overlay === 'inventory') clothes[ITEMS[fitting].kind] = fitting;
  set3d.show({ key: 'doll' + game.area, mode: 'bust', angle: angles[angle], plain: true, ...sceneFor(area), foe: library => ({ ...heroLook(library, game.appearance, clothes, style), whole: true, crest: setsWorn([clothes.weapon,clothes.armor,...clothes.rings,clothes.charm].filter(Boolean)).some(one => one.whole), turning: true }) });
  set3d.pause(false);
  return h('div', { class: 'mannequin' }, h('div', { class: 'arena doll' }, set3d.element), turntable());
}
function bagDelta(id) {
  const item = ITEMS[id];
  if (!['weapon', 'armor'].includes(item?.kind)) return null;
  const key = item.kind === 'weapon' ? 'attack' : 'armor';
  return stats({ ...game, player: { ...game.player, [item.kind]: id } })[key] - stats(game)[key];
}
function inventory() {
  const s = stats(game), p = game.player, counts = bagCounts(game.bag, ITEMS, SETS.length);
  const tabBar = h('div', { class: 'bag-controls' },
    h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Catégories du sac' },
      BAG_TABS.map(([id, label]) => button(`${label} (${counts[id] || 0})`, 'bag-tab', {
        'data-id': id, role: 'tab', 'aria-selected': String(bagTab === id), class: bagTab === id ? 'active' : '',
      }))),
    bagTab !== 'sets' ? h('div', { class: 'search-wrap' },
      h('input', { type: 'search', class: 'ui-search', 'data-search': 'bag', value: bagQuery, placeholder: 'Rechercher un objet…', 'aria-label': 'Rechercher un objet dans le sac' }),
      bagQuery ? button('×', 'bag-clear', { class: 'search-clear', 'aria-label': 'Effacer la recherche' }) : null) : null,
    bagTab !== 'sets' ? h('div', { class: 'sort-bar', role: 'group', 'aria-label': 'Trier les objets' },
      h('span', { class: 'muted' }, 'Tri'),
      BAG_SORTS.map(([id, label]) => button(label, 'bag-sort', {
        'data-id': id, 'aria-pressed': String(bagSort === id), class: bagSort === id ? 'active' : '',
      }))) : null);
  const filtered = bagTab === 'all' || bagTab === 'sets' ? null : filterAndSortBag(game.bag, {
    tab: bagTab, sort: bagSort, query: bagQuery, items: ITEMS, powerOf: id => powerOf(game, id), isWorn: id => isWorn(game, id), deltaOf: bagDelta,
  });
  const allMatches = bagTab === 'all' ? BAG_SECTIONS.map(([title, kinds]) => [title, filterAndSortBag(Object.fromEntries(Object.entries(game.bag).filter(([id]) => kinds.includes(ITEMS[id]?.kind))), {
    tab: 'all', sort: bagSort, query: bagQuery, items: ITEMS, powerOf: id => powerOf(game, id), isWorn: id => isWorn(game, id), deltaOf: bagDelta,
  })]).filter(([, rows]) => rows.length) : [];
  return [modalHeader('Votre sac'),
    fitting ? h('div', { class: 'try-on', role: 'status' },
      h('strong', {}, 'Essai : ' + ITEMS[fitting].name), button('Équiper', 'equip', { 'data-item': fitting, class: 'primary' }),
      button('Annuler', 'try-on'), versus(fitting)) : null,
    h('p', { class: 'muted' }, `Attaque ${s.attack} · Défense ${s.armor} · ${p.gold} or. Toutes les voies portent tout.`),
    h('div', { class: 'dressing' }, dollBox(), h('div', { class: 'worn' }, [['Arme', p.weapon], ['Armure', p.armor], ['Anneau', game.worn.rings[0]], ['Anneau', game.worn.rings[1]], ['Talisman', game.worn.charm]].map(([place, id]) =>
      h('div', { class: id ? '' : 'empty' }, h('span', { class: 'eyebrow' },
        h('span', { class: 'slot-icon', 'aria-hidden': 'true' }, ({ Arme: '+==>', Armure: '[#]', Anneau: '(o)', Talisman: '<*>' })[place]), ' ', place),
        id ? drawing(ITEMS[id]) : null, h('strong', { class: 'gold' }, id ? ITEMS[id].name : 'Rien'),
        id ? traitLines(ITEMS[id].trait).map(line => h('small', { class: line.startsWith('-') ? 'worse' : 'trait' }, line)) : h('small', {}, 'Une place libre.'))),
      game.strays.home.length ? h('div', { class: friendOf(game) ? '' : 'empty' }, h('span', { class: 'eyebrow' }, 'Bête'), h('strong', { class: 'gold' }, friendOf(game)?.name || 'Personne'), h('small', { class: friendOf(game) ? 'trait' : '' }, friendOf(game) ? giftOf(friendOf(game)) : 'À choisir dans Tenue [C].')) : null,
      setsWorn(wornItems(game)).filter(one => one.count > 1).map(({ set, count, whole }) => h('div', { class: 'set-worn' }, h('span', { class: 'eyebrow' }, `Panoplie, ${count} sur ${set.pieces.length}`), h('strong', { class: 'gold' }, set.name),
        stepLines(set).filter(step => step.at <= count).map(step => h('small', { class: whole && step.at === count ? 'trait full' : 'trait' }, step.lines.join('. '))))))),
    tabBar,
    bagTab === 'sets' ? h('div', { class: 'sets-expanded' }, SETS.map(set => setCard(set)))
      : bagTab === 'all' ? [bagQuery ? null : setsList(), allMatches.length ? allMatches.map(([title, held]) => [h('h3', {}, title), held.map(([id, count]) => bagItem(id, count))]) : h('p', { class: 'empty-note muted' }, `Aucun objet ne correspond à « ${bagQuery} ».`)]
        : filtered.length ? filtered.map(([id, count]) => bagItem(id, count))
          : h('p', { class: 'empty-note muted' }, bagQuery ? `Aucun objet ne correspond à « ${bagQuery} ».` : 'Aucun objet dans cette catégorie pour le moment.'),
    bagTab === 'all' || bagTab === 'jewel' ? h('details', { class: 'finds' }, h('summary', {}, `Anneaux et talismans : ${Object.keys(TRINKETS).filter(id => game.bag[id]).length} sur ${Object.keys(TRINKETS).length}`),
      Object.values(TRINKETS).filter(t => !game.bag[t.id]).map(t => h('p', { class: 'technique-hint' }, h('strong', {}, t.name), h('span', { class: 'muted' }, ' — ' + findHint(t))))) : null,
    bagTab === 'all' ? [
      h('h3', {}, 'La pratique fait progresser'),
      h('p', { class: 'muted' }, `Lame : rang ${Math.floor(p.skills.blade / 4)} (${p.skills.blade} usages). +1 dégât tous les 4 usages. À 8 usages : saignement. À 16 : saignement renforcé.`, h('br'),
        `Étincelle : rang ${Math.floor(p.skills.ember / 4)} (${p.skills.ember} usages). +1 dégât tous les 4 usages. À 8 usages : brûlure. À 16 : brûlure renforcée.`, h('br'),
        `Garde : rang ${Math.floor(p.skills.guard / 4)} (${p.skills.guard} usages). La réduction se renforce avec la pratique. À 8 usages : renvoie 2 dégâts. À 16 : renvoie 4.`),
    ] : null];
}

// What a technique without damage promises, in two words.
const SHORT = { parade: 'Pare, riposte', souffle: 'Rend l\'aura', rempart: 'Coups ÷ 2', sangclair: 'Soigne, purifie', voile: 'Esquive', viser: 'Prochain coup ×2,8', serment: 'Dégâts +50 %', reflet: 'Renvoie le coup', peau: 'Encaisse pour vous', secondson: 'Répète', semis: 'Éclate dans 3 tours', sieste: 'Soigne 6 tours', minute: 'Vole un tour', rapiecage: 'Recoud le dernier coup', encore: 'Refait le dernier coup', pleinelune: 'Grossit chaque tour', postscriptum: 'La suivante est offerte' };
const SPELL_KEYS = ['6', '7', '8', '9', 'A', 'Z', 'E', 'R'];
// A spell without damage, in two or three words.
const promise = t => (t.veil ? 'Esquive' : t.heal ? 'Soigne' : t.patch ? 'Recoud le dernier coup' : t.shield ? 'Encaisse pour vous' : t.riposte ? 'Pare, riposte' : t.wall ? 'Coups ÷ 2' : t.plant ? `Éclate dans ${t.delay} tours` : t.balm ? 'Soigne en continu' : t.refresh ? 'Tout est prêt' : t.might ? 'Dégâts +50 %' : t.aim ? `Prochain coup ×${String(t.aim).replace('.', ',')}` : t.free ? 'La suivante est gratuite' : SCHOOLS[t.school]);
// The rhythm of the way, as small lights under the gauges.
function rhythm(path) {
  const at = gaugeOf(game), { name, max } = path.gauge;
  const [lit, of, word] = path.gauge.tide ? [(game.ui.turn - 1) % 3 + 1, 3, at ? 'descendante : dégâts +20 %' : 'montante : soins +40 %'] : path.gauge.clock ? [at, 4, noon(game) ? 'midi ! sorts gratuits, +25 %' : `midi dans ${4 - at} tour${4 - at > 1 ? 's' : ''}`]
    : [at, max, path.id === 'braisier' ? (at >= 5 ? 'le prochain feu déborde' : `feu +${at * 5} %`) : path.id === 'carrier' ? `dégâts subis −${at * 4} %` : path.id === 'courlis' ? `dégâts +${at * 4} %` : `dégâts +${at * 6} %`];
  return h('p', { class: 'rhythm', style: `--way:${path.tint}`, title: path.gauge.text }, h('strong', {}, name + ' '), h('span', { class: 'pips' }, '●'.repeat(lit) + '○'.repeat(of - lit)), h('span', { class: 'muted' }, ' ' + word));
}
const SCHOOLS = { blade: 'Lame', ember: 'Braise', guard: 'Garde' };
const PLAN_NAMES = { attack: 'attaque', heavy: 'coup lourd', drain: 'drain', mend: 'régénération', tend: 'soin', venom: 'venin', sunder: 'brise-garde', drape: 'sous housse', guess: 'devinette', concede: 'bon perdant', agree: 'd\'accord', harden: 'durcit', ajar: 'ouvre une porte', brood: 'ressasse', candid: 'vérité', tip: 'bout de la langue', bind: 'couture', erase: 'rature', gather: 'élan', crush: 'écrasement', copy: 'copie de votre coup', hang: 'étoile accrochée', hide: 'cachette', load: 'bagage', lull: 'berceuse', rewind: 'rebours' };
const roman = rank => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][rank - 1];
// How to learn what is not known yet, without spoiling who guards it.
function lessonHint(t) {
  const { practice, master, foe } = t.learn;
  if (practice) return `${SCHOOLS[practice[0]]} : ${Math.min(game.player.skills[practice[0]], practice[1])}/${practice[1]} usages.`;
  if (master) {
    const hall = WORLD[master[0]], town = Object.values(WORLD).find(a => a.doors?.some(door => door.to === hall.id));
    return `Un maître l’enseigne à ${town?.name || hall.name}, ${hall.id.endsWith('logis') ? 'dans son logis' : hall.id.endsWith('auberge') ? 'à l’auberge' : 'à l’atelier'} (${master[1]} or).`;
  }
  const place = Object.values(WORLD).find(a => a.entities.some(e => e.id === foe));
  return `Se gagne en battant le gardien : ${place.name}.`;
}
function techniques() {
  const here = canPrepare(game), { ready, uses } = game.techniques, known = knownTechniques(game);
  const card = t => {
    const carried = ready.includes(t.id), rank = rankOf(game, t.id), cost = techniqueCost(game, t), rest = techniqueRest(game, t);
    return h('div', { class: 'technique school-' + t.school + (carried ? ' carried' : '') },
      h('div', {}, h('strong', {}, t.name), h('span', { class: 'muted' }, isSpell(t) ? ` Sort · rang ${game.path.ranks[t.id]}` : ` ${SCHOOLS[t.school]} · rang ${roman(rank)}${rank < 3 ? ` (${uses[t.id] || 0}/${RANKS[rank - 1]})` : ''}`), ' ', views.chip(elementOfChoice(game, 'tech:' + t.id)),
        h('p', {}, t.text), h('p', { class: 'muted' }, `${reachLine(t) ? reachLine(t) + ' ' : ''}${cost ? cost + ' aura' : 'Gratuite'} · ${rest > 20 ? 'une fois par combat' : `revient après ${rest} tour${rest > 1 ? 's' : ''}`}${trialLine(t.id) ? ' · ' + trialLine(t.id) : ''}`)),
      button(carried ? 'Poser' : 'Emporter', 'technique', { 'data-id': t.id, disabled: !here || (!carried && ready.length >= readyMax(game)), 'aria-pressed': String(carried), class: carried ? 'active' : '' }));
  };
  const unknown = TECHNIQUES.filter(t => !known.includes(t));
  return [modalHeader(`Techniques — ${known.length} sur ${TECHNIQUES.length}`, true, renderModalCrest(h, 'grimoire')),
    h('p', { class: 'gold' }, `Emportées : ${ready.length} sur ${readyMax(game)}. En combat, touches 6 à 9${game.path ? ', puis A, Z, E et R' : ''}.`),
    h('p', { class: 'muted' }, here ? 'Le feu est proche : changez vos techniques autant que vous voulez.' : 'Pour changer de techniques, approchez d’un feu ou d’un aubergiste.'),
    game.path ? [h('h3', {}, `Vos sorts de ${pathOf(game).name}`), knownSpells(game).map(card), h('h3', {}, 'Techniques de la route')] : null,
    known.length ? known.map(card) : h('p', { class: 'muted' }, 'Rien encore. Les premières viennent toutes seules, en se battant.'),
    unknown.length ? h('h3', {}, 'À apprendre') : null,
    unknown.map(t => h('p', { class: 'technique-hint' }, h('strong', {}, t.name), h('span', { class: 'muted' }, ' — ' + lessonHint(t))))];
}

function appearance() {
  const hasBeltSlot=!game.player.armor||game.player.armor==='coat';
  const family=ARM_OF[game.player.weapon]?.family;
  function reason(key){
    if(['outer','shoulders','belt','pouch'].includes(key)&&!hasBeltSlot)return 'Armure équipée';
    if(key==='shoulders'&&style.outer==='none')return 'Manteau requis';
    if(key==='carrier'&&!['sword','bow'].includes(family))return 'Sans support';
    if((key==='pouch'||key==='carrier'&&family==='sword')&&(!hasBeltSlot||style.belt==='none'))return 'Ceinture requise';
    return '';
  }
  return [modalHeader('Votre tenue'),
    h('div', { class: 'dressing' }, dollBox(), h('div', { class: 'tailoring layers' },
      Object.entries(tailoring).map(([key,[name,options]]) => h('label', {}, name,
        h('select', { 'data-style': key, disabled:!!reason(key) }, reason(key)
          ?h('option',{value:'none'},reason(key))
          :Object.entries(options).map(([value,label]) =>
            h('option', { value, selected: (style[key] || 'auto') === value }, key==='carrier'&&value==='auto'?(family==='bow'?'Carquois':'Fourreau'):label))))),
      h('small', { class: 'muted' }, 'Réglages de cet appareil. Le casque et certaines armures priment sur ces choix.'))),
    h('p', { class: 'muted' }, 'La tenue change la silhouette sur la carte et en combat. Armes, armure, vie et progression restent identiques.'),
    h('div', { class: 'appearance-grid' }, ...TRAVELER_APPEARANCES.map(entry => {
      const selected = (game.appearance || 'traveler') === entry.id;
      return h('section', { class: 'appearance-card' + (selected ? ' selected' : '') },
        h('h3', {}, entry.name), h('p', { class: 'gold' }, entry.tagline), h('p', { class: 'muted' }, entry.description),
        button(selected ? 'Tenue portée' : 'Porter', 'appearance-choice', { 'data-appearance': entry.id, disabled: selected }));
    })),
    h('p', { class: 'muted' }, 'Tenue actuelle : ' + travelerAppearance(game.appearance).name + '.'),
    h('h3', {}, `Votre bête — ${game.strays.home.length} sur ${STRAYS.length}`), h('p', { class: 'muted' }, game.strays.home.length ? 'Une bête à la fois. Les autres attendent chez elles, et n’en font pas une affaire.' : 'Des bêtes se sont perdues un peu partout. Les avis de recherche, en ville, disent où on les a vues.'),
    h('div', { class: 'appearance-grid' }, game.strays.home.map(id => { const one = STRAY_OF[id], here = game.strays.friend === id;
      return h('section', { class: 'appearance-card' + (here ? ' selected' : '') }, h('h3', {}, one.name), h('p', { class: 'trait' }, giftOf(one)), h('p', { class: 'muted' }, 'Vit à ' + WORLD[one.town].name + '.'), button(here ? 'Laisser rentrer' : 'Emmener', 'company', { 'data-id': here ? '' : id })); }))];
}

const weakness = entry => { const nature = natureOfPage(entry.id);
  return nature ? [views.chip(nature), ' craint ', views.chip(ELEMENTS[nature].beatenBy)] : ['Point faible : ' + (entry.id === 'court.foe' ? 'celui de la créature reflétée' : entry.id === 'kovak' ? 'il change d’élément tous les deux tours' : entry.weak.toLowerCase())]; };
// What the keeper of a dungeon leaves, and the set it is waited for in.
function treasureLine({ id, defeated }) {
  const prize = id === 'sentinel' ? 'cinderblade' : id.replace(/\.boss$/, '.prize'), set = prize !== id && SET_OF[prize]; if (!set) return null;
  return h('p', { class: 'of-set' }, defeated ? `A laissé : ${ITEMS[prize].name}. ` : 'Garde une pièce de panoplie. ', `${set.name}, ${piecesHeld(set, game.bag).length} sur ${set.pieces.length}.`);
}
const KIND_OF_PAGE = { Bete: 'Bête', Creature: 'Créature', Expedition: 'Expédition' };
let chapter = null, leaf = null, shown = null, plates = null;
// The lost beasts share one page of text, but each has a face of its own.
function pagesOf(list) {
  return list.flatMap(entry => (entry.id !== 'bete' ? [entry] : STRAYS.map(one => ({ ...entry, id: one.id, stray: one, name: one.name, kind: 'Bête perdue', defeated: game.strays.home.includes(one.id) }))));
}
const portraitOf = entry => library => {
  const look = entry.stray ? strayLook(library, entry.id) : foeLook(library, ENEMIES[faceOf(entry.id)], faceOf(entry.id));
  return entry.defeated ? look : shadowLook(look);
};
function openChapter(name) { chapter = name; leaf = null; shown = null; }
function bestiary() {
  const groups = bestiaryGroups(game), entries = [...groups.values()].flat(), known = entries.filter(entry => entry.defeated).length;
  if (!groups.has(chapter)) openChapter(chapterAt(game.area));
  const lands = [...groups.keys()], at = lands.indexOf(chapter);
  const globalSearch = Boolean(codexQuery.trim() || codexFilter !== 'all');
  const pool = globalSearch ? pagesOf(entries) : pagesOf(groups.get(chapter));
  const pages = globalSearch
    ? filterBestiaryEntries(pool, { query: codexQuery, filter: codexFilter, isBoss: entry => !entry.stray && !!ENEMIES[faceOf(entry.id)]?.boss })
    : pool;
  const one = pages.find(entry => entry.id === leaf) || pages.find(entry => entry.defeated) || pages[0] || null;
  if (one) leaf = one.id;
  plates ??= new Plates(); plates.clear();
  const set3d = ensureStage();
  if (one && set3d.supported) {
    const area = WORLD[one.stray ? one.stray.area : homeOf(one.id)], drawn = one.id + one.defeated;
    set3d.show({ key: 'codex' + drawn, mode: 'bust', angle: angles[angle], ...sceneFor(area), foe: library => ({ ...portraitOf(one)(library), whole: true, turning: true }) });
    // It greets whoever opens its page.
    if (shown !== drawn && one.defeated) set3d.ready.then(() => { if (leaf === one.id) set3d.strike('foe', 1); });
    shown = drawn; set3d.pause(false);
  }
  const count = list => { const all = pagesOf(list); return `${all.filter(entry => entry.defeated).length}/${all.length}`; };
  return [modalHeader(`Bestiaire — ${known} sur ${entries.length}`, true, renderModalCrest(h, 'bestiary')),
    h('div', { class: 'codex-tools' },
      h('div', { class: 'search-wrap' },
        h('input', { type: 'search', class: 'ui-search', 'data-search': 'codex', value: codexQuery, placeholder: 'Rechercher une créature dans tout Kavok…', 'aria-label': 'Rechercher dans le bestiaire' }),
        codexQuery ? button('×', 'codex-clear', { class: 'search-clear', 'aria-label': 'Effacer la recherche' }) : null),
      h('div', { class: 'tabs', role: 'group', 'aria-label': 'Filtrer le bestiaire' },
        BESTIARY_FILTERS.map(([id, label]) => button(label, 'codex-filter', {
          'data-id': id, 'aria-pressed': String(codexFilter === id), class: codexFilter === id ? 'active' : '',
        }))),
      globalSearch ? h('span', { class: 'muted codex-hits' }, `${pages.length} résultat${pages.length > 1 ? 's' : ''}`) : null),
    h('div', { class: 'codex' },
      h('div', { class: 'codex-lands' }, button('‹', 'codex-land', { 'data-id': lands.at(at - 1), 'aria-label': 'Pays précédent' }),
        h('select', { 'data-pick': 'codex-land', 'aria-label': 'Pays' }, lands.map(name => h('option', { value: name, selected: name === chapter ? '' : null }, `${name} — ${count(groups.get(name))}`))),
        button('›', 'codex-land', { 'data-id': lands[(at + 1) % lands.length], 'aria-label': 'Pays suivant' })),
      one ? h('article', { class: 'codex-page' + (one.defeated ? ' known' : ''), 'aria-label': one.name },
        set3d.supported ? [h('div', { class: 'arena codex-view' }, set3d.element), turntable(),
          one.defeated && settings.motion ? h('div', { class: 'codex-replay' }, button('Voir son coup', 'codex-strike'),
            !one.stray ? button('Encaissement', 'codex-hurt') : null,
            !one.stray && ENEMIES[faceOf(one.id)]?.boss ? button('Voir sa chute', 'codex-fall') : null) : null] : null,
        h('span', { class: 'eyebrow' }, KIND_OF_PAGE[one.kind] || one.kind), h('h3', {}, one.name), h('p', {}, one.text), treasureLine(one),
        one.defeated ? [one.stray ? h('p', { class: 'trait' }, giftOf(one.stray)) : h('p', { class: 'codex-blows' }, 'Ses coups : ', blowsOf(one.id).map(([name, plan], i) => [i ? ', ' : '', h('strong', {}, name), name.toLowerCase() === PLAN_NAMES[plan] ? '' : ` (${PLAN_NAMES[plan]})`]), '.'),
          h('p', { class: 'muted' }, one.stray ? `Rentrée à ${WORLD[one.stray.town].name}.` : ['Tactique : ' + one.tactic, h('br'), ...weakness(one)])]
          : h('p', { class: 'muted' }, one.stray ? 'Encore perdue. Un avis de recherche, en ville, dit comment l’aborder.' : 'Une ombre, pour l’instant. Affrontez cette créature pour la consigner.'))
        : h('article', { class: 'codex-page' }, h('p', { class: 'empty-note muted' }, 'Aucune créature ne correspond à ce filtre.')),
      h('div', { class: 'codex-plates', role: 'group', 'aria-label': 'Créatures' }, pages.slice(0, 60).map(entry => h('button', { type: 'button', 'data-act': 'codex-leaf', 'data-id': entry.id, class: 'plate' + (entry.defeated ? ' known' : '') + (entry === one ? ' active' : ''), 'aria-pressed': String(entry === one) },
        plates.broken ? null : plates.picture(entry.id + entry.defeated, portraitOf(entry)), h('span', {}, entry.name), entry.defeated ? null : h('small', {}, entry.stray ? 'perdue' : 'inconnue'))))),
    h('p', { class: 'muted' }, 'Les créatures vaincues restent inscrites. Les gardiens des profondeurs sont marqués pour l’expédition en cours.')];
}

// Everything the road has left behind: deeds and titles, the tale of Kavok, the pacts, the contracts.
let renownTab = 'deeds';
function renownPanel() {
  const known = renown(game), title = titleOf(game), next = nextTitle(game), pages = chroniclesKnown(game), pacts = pactsFound(game);
  const tabs = [['deeds', `Exploits ${game.deeds.length}/${DEEDS.length}`], ['tale', `Chroniques ${pages.length}/${CHRONICLES.length}`], ['registry', `Registre ${pagesFound(game).length}/${PAGES.length}`], ['pacts', `Pactes ${pacts.length}/${PACTS.length}`], ['wonders', `Merveilles ${game.wonders.length}/${WONDERS.length}`], ['strays', `Bêtes ${game.strays.home.length}/${STRAYS.length}`], ['board', 'Contrats'], ['almanac', `Almanach ${game.almanac.pages.length}/366`], ['orders', ordersTab(game)], ['mates', matesTab(game)]];
  return [modalHeader('Renom — ' + title.name),
    gauge(next ? 'Prochain titre : ' + next.name : 'Vous portez le dernier des titres', known, next ? next.at : known, 'xp'),
    h('div', { class: 'tabs', role: 'group', 'aria-label': 'Rubriques' }, tabs.map(([id, label]) => button(label, 'renown-tab', { 'data-id': id, 'aria-pressed': String(id === renownTab), class: id === renownTab ? 'active' : '' }))),
    ({ deeds: deedPages, tale: talePages, registry: registryPages, pacts: pactPages, wonders: wonderPages, strays: strayPages, board: boardPages, almanac: () => almanacPages({ h, gauge }, game), orders: () => ordersPages({ h, gauge }, game), mates: () => matesPages({ h, gauge, button }, game) })[renownTab]()];
}
// --- The six trades ----------------------------------------------------------------
// What a new level changes, if it changes anything.
function tradeNews(trade, was, now) {
  if (trade.gather) { if (pickOf(now, false) > pickOf(was, false)) return `Vous rapportez désormais ${pickOf(now, false)} pièces par récolte.`; }
  else if (trade.id === 'alchimie' && flasksOf(now) > flasksOf(was)) return `Un élixir de l’atelier en donne désormais ${flasksOf(now)}.`;
  const opened = COUNTRIES.find(land => land.need > was && land.need <= now && (trade.gather ? land.fine.trade === trade.id : true));
  if (!opened) return now === TRADE_MAX ? 'Il n’y a plus personne à qui demander.' : '';
  return trade.gather ? `Nouvelle récolte : ${opened.fine.name}, ${opened.name}.` : `Vous suivez l’établi ${de(opened.town)}.`;
}
function tradeGain(trade, level) {
  if (trade.gather) return `${pickOf(level, false)} matériaux courants ou ${pickOf(level, true)} rare${pickOf(level, true) > 1 ? 's' : ''} par récolte.`;
  return [level > 1 ? `Or demandé : -${String(level / 2).replace('.', ',')} %.` : 'Chaque niveau fait baisser l’or demandé.', trade.id === 'alchimie' ? `Un élixir d’atelier en donne ${flasksOf(level)}.` : trade.id === 'bijou' ? '' : 'Au niveau du pays : la retrempe de maître.'].filter(Boolean).join(' ');
}
let tradeLand = null;
function tradesPanel() {
  const here = COUNTRIES.find(land => game.area === land.wild || (land.rank ? game.area.startsWith(land.id + '.') : ['village', 'forest', 'abbey'].includes(game.area)));
  const known = COUNTRIES.filter(land => game.visited.includes(land.wild) || game.visited.includes(land.rank ? land.id + '.town' : 'village'));
  const land = COUNTRY_BY_ID[tradeLand] || here || known.at(-1) || COUNTRIES[0], have = id => game.bag[id] || 0;
  const ready = best => Object.values(CROPS).filter(crop => crop.land === land.id && crop.fine === best && !isResting(game, crop.id)).length;
  const grown = (trade, name, item, need, best) => { const level = tradeLevel(game, trade), able = level >= need;
    return h('div', { class: 'deed craft' + (able ? ' done' : '') }, drawing(ITEMS[item]), h('div', {}, h('strong', {}, ITEMS[item].name), h('p', {}, `${name} · ${TRADE_BY_ID[trade].name}${need > 1 ? ' ' + need : ''}`), h('p', { class: able ? 'muted' : 'worse' }, able ? `Prêt à récolter : ${ready(best)}. Dans le sac : ${have(item)}.` : `Il vous manque ${need - level} niveau${need - level > 1 ? 'x' : ''}.`))); };
  const piece = one => { const level = tradeLevel(game, one.trade), owned = !!game.bag[one.item];
    return h('div', { class: 'deed craft' + (owned ? ' done' : '') }, drawing(ITEMS[one.item]), h('div', {}, h('strong', {}, (owned ? '[x] ' : '') + ITEMS[one.item].name), h('p', {}, traitLines(ITEMS[one.item].trait).join('. ')),
      owned ? null : [h('p', { class: level >= one.need ? 'trait' : 'worse' }, `${TRADE_BY_ID[one.trade].name} ${one.need}, établi ${de(REGION_BY_ID[one.region].town)}`),
        h('p', { class: 'muted' }, Object.entries(one.cost).map(([item, count], i) => [i ? ' · ' : '', h('span', { class: have(item) >= count ? 'trait' : '' }, `${ITEMS[item].name} ${have(item)}/${count}`)]), ` · ${priceOf(game, one)} or`)])); };
  return [modalHeader('Les métiers'),
    h('p', { class: 'muted' }, 'On les apprend tous, en les faisant. Récoltez sur la route, prenez des commandes à l’établi des ateliers, puis fabriquez. Chaque pays apprend un peu plus que le précédent.'),
    h('div', { class: 'deeds trades' }, TRADES.map(trade => { const { level, now, next } = tradeState(game, trade.id); return h('div', { class: 'deed', style: `--trade:${trade.tint}` },
      h('div', { class: 'deed-title' }, h('strong', {}, trade.name), h('span', { class: 'muted' }, `Niveau ${level}`)), next ? gauge('', now, next, 'trade') : h('p', { class: 'gold' }, 'Appris jusqu’au bout.'), h('p', {}, trade.text), h('p', { class: 'muted' }, tradeGain(trade, level))); })),
    h('h3', {}, 'Pays par pays'),
    h('div', { class: 'tabs lands', role: 'group', 'aria-label': 'Pays' }, known.map(one => button(one.name, 'trade-land', { 'data-id': one.id, 'aria-pressed': String(one === land), class: one === land ? 'active' : '' }))),
    h('div', { class: 'deeds' }, grown(land.trade, land.grows, land.material, 1, false), grown(land.fine.trade, land.fine.grows, land.fine.id, land.need, true),
      Object.values(PIECES).filter(one => one.region === land.id && !one.master).map(piece)),
    h('p', { class: 'gold' }, `Ici, chaque métier s’apprend jusqu’au niveau ${topAt(land.rank)}.`),
    h('p', { class: 'muted' }, 'Ce qui est cueilli repousse après une longue marche. Les matériaux courants se trouvent aussi sur les créatures et au marché ; les rares, seulement sur la terre.'),
    h('h3', {}, `Les chefs-d’œuvre — ${MASTERPIECES.filter(one => game.bag[one.item]).length}/${MASTERPIECES.length}`),
    h('p', { class: 'muted' }, 'Quatre pièces que personne d’autre ne porte. Il y faut quelque chose de chaque pays.'), h('div', { class: 'deeds' }, MASTERPIECES.map(piece))];
}
function deedPages() {
  const have = new Set(game.deeds), known = renown(game);
  // The nearest goals first: what one more evening could bring.
  const near = DEEDS.filter(deed => !have.has(deed.id)).map(deed => ({ deed, share: deedProgress(game, deed) / deed.goal })).filter(e => e.share > 0).sort((a, b) => b.share - a.share).filter((e, i, all) => all.findIndex(o => o.deed.count === e.deed.count) === i).slice(0, 4);
  const card = deed => { const count = deedProgress(game, deed), done = have.has(deed.id); return h('div', { class: 'deed' + (done ? ' done' : '') },
    h('div', { class: 'deed-title' }, h('strong', {}, (done ? '[x] ' : '[ ] ') + deed.name), h('span', { class: 'muted' }, `Renom ${deed.renown}`)), h('p', {}, deed.text), done ? null : gauge('', count, deed.goal, 'xp')); };
  return [near.length ? [h('h3', {}, 'Tout près'), h('div', { class: 'deeds' }, near.map(({ deed }) => card(deed)))] : null,
    [...new Set(DEEDS.map(deed => deed.group))].map(group => { const list = DEEDS.filter(deed => deed.group === group); return [h('h3', {}, `${group} — ${list.filter(deed => have.has(deed.id)).length}/${list.length}`), h('div', { class: 'deeds' }, list.map(card))]; }),
    h('h3', {}, 'Les titres'), TITLES.map(title => h('p', { class: known >= title.at ? '' : 'muted' }, `${known >= title.at ? '[x]' : '[ ]'} ${title.name}`, h('span', { class: 'muted' }, ` · renom ${title.at}${title.trait ? ' · ' + traitLines(title.trait).join(', ') : ''}`)))];
}
function talePages() {
  const pages = new Set(chroniclesKnown(game)), ending = ENDINGS.find(end => end.id === game.saga.ending);
  return [h('p', { class: 'muted' }, 'L’histoire de Kavok, telle que la route vous la rend.'),
    CHRONICLES.map((page, i) => pages.has(page) ? h('details', { class: 'chronicle' }, h('summary', {}, `${roman(i + 1)}. ${page.name}`), page.text.map(text => h('p', {}, text)))
      : h('p', { class: 'muted chronicle' }, `${roman(i + 1)}. … ${page.hint}`)),
    ending ? h('details', { class: 'chronicle' }, h('summary', {}, 'Fin. ' + ending.title), ending.text.map(text => h('p', {}, text))) : null,
    h('div', { class: 'choices' }, button('Revoir le premier soir', 'tell', { 'data-id': 'prologue' }), ending ? button('Revoir le premier matin', 'tell', { 'data-id': 'ending' }) : null)];
}
function registryPages() {
  const found = new Set(pagesFound(game)), notes = notesKnown(game);
  return [h('p', { class: 'muted' }, 'Des pages arrachées à un très gros livre. Quelqu’un y note ce qui a été donné à garder, et ce que cela a coûté. Chaque grande histoire de région en rend une.'),
    PAGES.map(page => found.has(page) ? h('details', { class: 'chronicle ledger' }, h('summary', {}, `${page.line}. ${page.name}`), page.text.map(text => h('p', {}, text)), h('p', { class: 'margin' }, 'En marge : ' + marginOf(game, page)))
      : h('p', { class: 'muted chronicle' }, `… Une page manque. On la dit perdue du côté de : ${REGION_BY_ID[page.region]?.name || 'Clairval'}.`)),
    notes.length ? h('h3', {}, 'Ce que les pages disent ensemble') : null,
    notes.map(note => h('details', { class: 'chronicle' }, h('summary', {}, note.name), note.text.map(text => h('p', {}, text))))];
}
function pactPages() {
  const found = pactsFound(game);
  return [h('p', { class: 'muted' }, 'Chaque gardien a demandé quelque chose à Kovak. Ce qu’il a voulu, et ce que cela a coûté, se retrouve en le battant.'),
    game.saga.pacts.length ? h('p', { class: 'gold' }, `Vous avez signé ${game.saga.pacts.length} pacte${game.saga.pacts.length > 1 ? 's' : ''}. Chaque dette rend Kovak plus fort.`) : null,
    found.map(pact => h('div', { class: 'deed done' }, h('div', { class: 'deed-title' }, h('strong', {}, pact.who)), h('p', {}, 'Voulait : ' + pact.wanted), h('p', { class: 'muted' }, pact.price))),
    found.length < PACTS.length ? h('p', { class: 'muted' }, `${PACTS.length - found.length} pactes restent à retrouver.`) : null,
    // The evening each of them gave, seen from the Court.
    game.visited.includes('court.h1') ? [h('h3', {}, `Ce que Kovak n’a pas pris — ${eveningsBack(game).length}/${EVENINGS.length}`),
      eveningsBack(game).length ? null : h('p', { class: 'muted' }, 'Dans chaque salle de la Cour, une glace dorée mène au soir d’avant. Kovak ne prend que ce qu’on lui donne : le reste est encore là-bas.'),
      eveningsBack(game).map(one => h('details', { class: 'chronicle' }, h('summary', {}, `${one.kept[0]}, ${one.name}`), one.kept[2].map(text => h('p', {}, text))))] : null];
}
function wonderPages() {
  const seen = new Set(game.wonders), walked = WONDERS.filter(wonder => game.visited.includes(wonder.area) || seen.has(wonder.id)), away = WONDERS.length - walked.length;
  return [h('p', { class: 'muted' }, 'Ce qu’on ne voit qu’à un seul endroit. Approchez-vous, et regardez.'),
    [...new Set(walked.map(wonder => wonder.land))].map(land => { const list = walked.filter(wonder => wonder.land === land);
      return [h('h3', {}, `${land} — ${list.filter(wonder => seen.has(wonder.id)).length}/${list.length}`), list.map(wonder => (seen.has(wonder.id)
        ? h('details', { class: 'chronicle' }, h('summary', {}, wonder.name), wonder.text.map(text => h('p', {}, text)))
        : h('p', { class: 'muted chronicle' }, '… ' + wonder.hint)))]; }),
    away ? h('p', { class: 'muted' }, away > 1 ? `${away} autres attendent là où vous n’êtes pas encore passé.` : 'Une autre attend là où vous n’êtes pas encore passé.') : null];
}
function strayPages() {
  const back = game.strays.home, near = STRAYS.filter(one => !back.includes(one.id) && game.visited.includes(one.town)), away = STRAYS.length - back.length - near.length;
  return [h('p', { class: 'muted' }, 'Kovak a pris leur nom à la maison. Ce que l’on oublie grandit. Chacune a un avis de recherche là où elle vivait, et une manière d’être abordée.'),
    back.map(id => { const one = STRAY_OF[id]; return h('details', { class: 'chronicle' }, h('summary', {}, `${one.name}, ${WORLD[one.town].name}`), one.calm.map(text => h('p', {}, text)), h('p', { class: 'trait' }, giftOf(one))); }),
    near.map(one => h('p', { class: 'muted chronicle' }, `… Un avis de recherche est affiché : ${WORLD[one.town].name}.${game.visited.includes(one.area) ? ` ${one.before} se cache quelque part dans : ${WORLD[one.area].name}. Niveau ${one.level}.` : ''}`)),
    away ? h('p', { class: 'muted' }, away > 1 ? `${away} autres attendent plus loin.` : 'Une autre attend plus loin.') : null];
}
function boardPages() {
  const { offers, total } = game.bounties;
  return [h('p', { class: 'muted' }, `Contrats remplis : ${total}. Les aubergistes tiennent le tableau : trois avis à votre mesure, et une prime quand les trois sont faits.`),
    offers.length ? offers.map((offer, slot) => { const lines = bountyLines(game, slot); return h('div', { class: 'deed' + (offer.state === 'done' ? ' done' : '') },
      h('div', { class: 'deed-title' }, h('strong', {}, (offer.state === 'done' ? '[x] ' : '[ ] ') + lines.title), h('span', { class: 'muted' }, { open: 'À prendre à l’auberge', taken: 'En cours', done: 'Payé' }[offer.state])),
      h('p', {}, lines.text), h('p', { class: 'muted' }, lines.pay), offer.state === 'taken' ? gauge('', progressOf(game, slot), countOf(offer.kind), 'xp') : null); })
      : h('p', {}, 'Rien encore. Explorez une première région, puis parlez à un aubergiste.')];
}

function questSection(region) {
  return h('section', { class: 'quest-region' }, h('h3', {}, region.name),
    ...Object.values(QUESTS).filter(q => q.region === region.id).map(q => {
      const state = questStatus(game, q);
      return h('div', { class: 'quest-entry' }, h('p', { class: state.completed ? 'green' : 'gold' }, (state.completed ? '[x] ' : '[ ] ') + q.name),
        state.accepted && !state.completed ? state.requirements.map(([label, ok]) => h('p', { class: 'muted' }, (ok ? '[x] ' : '[ ] ') + label)) :
          h('p', { class: 'muted' }, state.completed ? 'Accomplie.' : 'À découvrir auprès de ' + region.keeper + '.'));
    }));
}

function journal() {
  const visitedLairs = ALL_REGIONS.flatMap(region => ['.lair', '.lair2'].filter(key => game.visited.includes(region.id + key)).map(key => [region, WORLD[region.id + key]]));
  return journalPanel({
    h, button, modalHeader, tab: journalTab, game, quest: objective(game), errands: activeErrands(),
    roads: [noceNext(game), largeNext(game), confinsNext(game), feteNext(game), ordersNext(game), matesNext(game)].filter(Boolean),
    completedFires: completedRegions(game).length, regions: REGIONS,
    epilogueOpen: epilogueOpen(), epilogueRegions: EPILOGUE_REGIONS,
    outlandsOpen: outlandsOpen(), farRegions: FAR_REGIONS,
    thirdOpen: thirdOpen(game),
    thirdTitle: thirdName(game) === 'Terre sans nom' ? 'La Terre sans nom' : thirdName(game),
    thirdRegions: THIRD_REGIONS.filter(region => thirdKnown(game, region.id)),
    visitedLairs, questSection, lairStep, trackedId: trackedQuest,
  });
}

// The card of the place chosen on the map.
function placeCard(id) {
  if (ISLES[id]) return [h('button', { type: 'button', class: 'map-shut', 'data-act': 'map-place', 'data-id': '', 'aria-label': 'Fermer la fiche' }, 'x'), h('h3', {}, ISLES[id].name),
    h('p', { class: 'atlas-level' }, `Niveaux ${WORLD['isle.' + id].levels}${id === 'cursed' ? ', puis 24 salles jusqu’au niveau 200' : ' conseillés'}`), h('p', { class: 'muted' }, ISLES[id].about), wondersOf(place => place === 'isle.' + id), h('p', { class: 'note' }, id === 'cursed' ? 'Marin, à Port-Lanterne, n’y mène qu’avec les six braises des Veilleurs.' : 'Marin, passeur de Port-Lanterne, y mène en barque.')];
  const safe = areaFor(game).safe, refuges = refugesOf(id), refuge = refuges[0], region = REGION_BY_ID[id];
  // A second refuge is only named once found.
  const travelTo = refuge && h('div', { class: 'row' }, refuges.filter((area, i) => !i || game.visited.includes(area)).map(area => button('Voyager vers ' + WORLD[area].name, 'travel', { 'data-area': area, disabled: !safe || !game.visited.includes(area) || game.area === area })));
  const why = refuge && game.area !== refuge && (!game.visited.includes(refuge) ? 'Allez-y une première fois à pied pour pouvoir y voyager.' : !safe ? 'Rejoignez un refuge pour utiliser le voyage rapide.' : null);
  const tick = area => h('li', { class: game.visited.includes(area.id) ? '' : 'muted' }, (game.visited.includes(area.id) ? '[x] ' : '[ ] ') + area.name + (area.lair ? ' (donjon, niveaux ' + area.levels + ')' : ''));
  const shut = h('button', { type: 'button', class: 'map-shut', 'data-act': 'map-place', 'data-id': '', 'aria-label': 'Fermer la fiche' }, 'x');
  if (!region) {
    const about = { valombre: ['Valombre — la région de départ', 'Niveaux 1 à 9 conseillés', 'Le feu de Clairval, la forêt de Roncenoire et l’abbaye qui dort dessous.'],
      crossroads: ['Le Carrefour des Veilleurs', null, 'Huit routes en partent, une vers chaque feu à retrouver.'],
      citadel: ['La Citadelle du dernier roi', null, 'Au nord du Carrefour. Elle attend le feu de Clairval et les huit feux.'],
      outlands: ['Le Relais des Confins', null, 'Au-delà de la passe. Les routes des terres lointaines s’y rejoignent.'],
      large: [shoreName(game), 'La Première plage, niveaux 79 à 82', knowledge(game).lit.large ? 'Six seuils posés dans le sable, au bord de la Terre sans nom. Derrière, une colline. Plus loin, personne n’a regardé.' : 'Du sable, une colline, et personne. Le radeau aux portes attend au bord.'] }[id];
    return [shut, h('h3', {}, about[0]), about[1] ? h('p', { class: 'atlas-level' }, about[1]) : null, h('p', { class: 'muted' }, about[2]),
      id === 'valombre' ? h('ul', { class: 'map-places' }, ['village', 'forest', 'abbey'].map(place => tick(WORLD[place]))) : null, wondersOf(place => (id === 'valombre' ? place === 'forest' : place === id)), travelTo, why ? h('p', { class: 'note' }, why) : null];
  }
  const { from, to } = regionBand(region.rank), found = game.campaign.discoveries;
  return [shut, h('h3', {}, region.name), h('p', { class: 'atlas-level' }, `Niveaux ${from} à ${to} conseillés`), h('p', { class: 'muted' }, region.intro),
    h('ul', { class: 'map-places' }, Object.values(WORLD).filter(a => a.region === region.id && !a.generated).map(tick)),
    wondersOf(place => place.startsWith(region.id + '.')), travelTo, why ? h('p', { class: 'note' }, why) : null,
    h('p', { class: 'note' }, 'À voir : ' + region.places.join(', ') + '.'),
    found.includes(id + '.lore1') ? h('p', { class: 'muted' }, 'Codex I : ' + region.lore[0]) : null,
    found.includes(id + '.lore2') ? h('p', { class: 'muted' }, 'Codex II : ' + region.lore[1]) : null,
    Object.hasOwn(game.campaign.choices, id) ? h('p', { class: 'green' }, region.aftermath[game.campaign.choices[id]]) : null];
}

function wondersOf(inside) {
  const list = WONDERS.filter(wonder => inside(wonder.area)), seen = list.filter(wonder => game.wonders.includes(wonder.id)).length;
  return list.length ? h('p', { class: seen === list.length ? 'green' : 'muted' }, `Merveilles vues : ${seen}/${list.length}`) : null;
}

let chart = null, chartState = {};
function showPlace(id) {
  if (!chart) return;
  chartState.place = id || null;
  for (const pin of chart.pins) pin.element.setAttribute('aria-pressed', String(pin.id === id));
  chart.card.hidden = !id;
  if (!id) return;
  // The card opens on the side the place is not.
  const pin = chart.pins.find(entry => entry.id === id)?.element.getBoundingClientRect(), frame = chart.map.element.getBoundingClientRect();
  chart.card.classList.toggle('left', pin?.width && frame.width ? pin.left + pin.width / 2 > frame.left + frame.width / 2 : spotOf(id)[0] > MAP_WIDTH / 2);
  chart.card.replaceChildren(...placeCard(id).filter(Boolean)); chart.card.scrollTop = 0;
}
function atlas() {
  if (overlay !== chartState.open) chartState = { open: overlay };
  const discovered = game.visited.filter(id => !id.startsWith('rift-') && !WORLD[id]?.interior).length, known = knowledge(game), here = whereabouts(game);
  const active = id => Object.values(QUESTS).some(quest => { if (quest.region !== id) return false; const step = questStatus(game, quest); return step.accepted && !step.completed; });
  const pins = [...Object.keys(LANDS), ...Object.keys(STOPS), ...Object.keys(SHORES), ...Object.keys(ISLES).filter(id => ISLES[id].name)].filter(id => known.state[id] !== 'hidden').map(id => {
    const isle = ISLES[id], region = REGION_BY_ID[id], name = SHORES[id] ? shoreName(game) : STOPS[id]?.label || isle?.name || region?.name || 'Valombre', band = region && regionBand(region.rank);
    const levels = band ? `niv. ${band.from}-${band.to}` : id === 'valombre' ? 'niv. 1-9' : isle ? 'niv. ' + (id === 'cursed' ? '79-200' : WORLD['isle.' + id].levels.replace(' à ', '-')) : null;
    return { id, at: spotOf(id), element: h('button', { type: 'button', class: 'map-pin ' + (isle ? (id === 'cursed' ? 'cursed' : 'isle') : known.state[id]) + (STOPS[id] || SHORES[id] ? ' stop' : ''), title: name, 'data-act': 'map-place', 'data-id': id, 'aria-pressed': 'false' },
      h('strong', {}, (active(id) ? '! ' : '') + name), levels ? h('small', {}, levels) : null) };
  });
  const letters = LETTERS.map(({ at, text, kind, of, unknown }) => ({ at, element: h('p', { class: 'map-letters ' + kind }, of && known.state[of] === 'hidden' ? unknown : text === 'Terre sans nom' ? thirdName(game) : text) }));
  const you = here && { id: 'you', at: here.at, element: h('div', { class: 'map-you' + (settings.motion ? '' : ' still'), role: 'img', 'aria-label': 'Vous êtes ici' }, h('span', {}, '@'), h('span', {}, 'v')) };
  const card = h('aside', { class: 'map-card', hidden: '' });
  const map = mapView({ known, letters, pins: [...pins, you].filter(Boolean), focus: here?.at || spotOf('valombre'), state: chartState });
  chart = { pins, card, map, here };
  if (chartState.place) showPlace(chartState.place);
  return [modalHeader('Atlas de Kavok', true, renderModalCrest(h, 'atlas')),
    h('div', { class: 'map-box' }, map.element, map.mini, card,
      h('div', { class: 'map-tools' }, button('+', 'map-zoom', { 'data-id': '1', 'aria-label': 'Approcher la carte' }), button('−', 'map-zoom', { 'data-id': '-1', 'aria-label': 'Éloigner la carte' }), button('@', 'map-here', { 'aria-label': 'Revenir à ma position' }))),
    h('p', { class: 'map-foot' }, h('span', { class: 'gold' }, `${discovered}/${FIXED_PLACES} lieux découverts · ${completedRegions(game).length}/8 feux retrouvés · ${game.campaign.expedition.completed} expédition${game.campaign.expedition.completed > 1 ? 's' : ''}`),
      h('span', { class: 'muted' }, 'Glissez pour vous déplacer, molette ou + et − pour approcher, cliquez sur un nom.'))];
}

function settingsView() {
  return settingsPanel({
    h, button, modalHeader, prefs: uiPrefs, game, difficultyChoice, trialMode, modes: MODES,
    soundName: SOUND_NAMES[sound.level], onSound: sound.supported,
  });
}

function help() {
  const bindings = [['ZQSD / flèches', 'Marcher ; deux touches ensemble pour les diagonales.'], ['E / Entrée', 'Interagir.'], ['I', 'Sac et équipement.'], ['J', 'Quêtes.'], ['M', 'Atlas et voyage.'], ['B', 'Bestiaire.'], ['C', 'Tenue.'], ['X', 'Voie : arbre de compétences et affinités.'], ['Y', 'Métiers.'], ['K', 'Renom : exploits, chroniques, pactes, contrats.'], ['G', 'Réglages et accessibilité.'], ['O', 'Son : muet, doux, fort.'], ['H', 'Se soigner.'], ['P', 'Sauvegardes.'], ['F5', 'Sauvegarde rapide (emplacement manuel).'], ['N', 'Cycle de six minutes, jour ou nuit en exploration. Lumière C : jour ou nuit.'], ['V', 'Basculer entre la vue 3D et le plan.'], ['+ / −', 'Caméra.'], ['T', 'Techniques.'], ['1 à 5', 'Actions de combat et réponses.'], ['6 à 9, A Z E R', 'Sorts et techniques emportés, en combat.'], ['← / →', 'Changer de cible (combat) ou naviguer entre onglets.'], ['B, en combat', 'Envoyer la bête qui vous accompagne.'], ['Échap', 'Fermer un panneau (ou annuler un essai).']];
  return [modalHeader('Comment jouer'),
    h('div', { class: 'row' }, button('Réglages et accessibilité (G)', 'settings')),
    h('dl', { class: 'control-list' }, bindings.flatMap(([k, text]) => [h('dt', {}, k), h('dd', {}, text)])),
    h('h3', {}, 'Lire le monde'), h('p', { class: 'muted' }, 'Un « ! » flotte au-dessus de ceux qui ont quelque chose à vous demander. Les noms rouges sont hostiles, et leur niveau est écrit à côté. Sur le plan (V), « $ » est un coffre, « * » une plante ou un matériau, « > » un passage.'),
    h('h3', {}, 'Survivre'), h('p', { class: 'muted' }, 'Le combat est au tour par tour : le prochain coup de l’adversaire est annoncé, avec ce qu’il vous coûtera nu ou en garde. Garde amortit les coups lourds et régénère l\'aura. Trois fioles au plus par combat. Des pièces d’équipement de même origine forment une panoplie : à deux, à trois, puis au complet, elles donnent de plus en plus ; le sac (I) dit où attend la pièce qui manque. Le feu de Clairval vous soigne. Un lieu bien plus faible que vous rapporte peu d’expérience.'),
    h('h3', {}, 'Les gestes et les coups critiques'), h('p', { class: 'muted' }, 'Tout coup a 5 % de chances d’être critique : il fait alors moitié plus de dégâts. Les sorts les plus difficiles, marqués ◆, ◆◆ ou ◆◆◆, demandent en plus un geste avant de partir. Bien fait, il ajoute des dégâts et des chances de coup critique ; manqué, il en retire un peu. Quatre gestes existent : l’instant, le souffle, le tracé et les battements. Le réglage vaut pour cet appareil.'),
    h('div', { class: 'difficulty' }, Object.entries(MODES).map(([id, one]) => h('button', { type: 'button', 'data-act': 'trials', 'data-id': id, 'aria-pressed': String(id === trialMode), class: id === trialMode ? 'active' : '' }, h('strong', {}, one.name), h('small', {}, one.text)))),
    h('h3', {}, 'Face à plusieurs'), h('p', { class: 'muted' }, 'Une créature marquée ×2, ×3 ou ×4 n’est pas seule. Choisir sa cible ne prend pas de tour. '
      + 'Le garde du corps (bleu) prend la moitié des coups portés aux autres ; le garde-malade (vert) soigne les siens ; la grosse brute (rouge) prend son élan, puis frappe très fort. Certains sorts touchent tout le groupe et passent au travers du garde. Une garde levée vaut contre tous. Dans la Cour de Kovak, les gardiens sont sous verre : un coup ne peut leur prendre qu’une part de leur vie, et chaque coup plus fort que cette part fend le verre, jusqu’à le briser. Brûlures, plaies et renvois passent dessous. À plusieurs, ils laissent plus d’expérience et d’or. Une bête retrouvée qui vous accompagne peut frapper ou vous aider, sans prendre de tour, puis elle souffle un peu.'),
    h('h3', {}, 'Les voies et les éléments'), h('p', { class: 'muted' }, 'Six voies, chacune avec trois branches et un rythme à elle. On monte ses sorts avec les points de niveau (X), et l’on en change près d’un feu. L’eau noie le feu, le feu dévore l’air, l’air use la terre, la terre boit l’eau : un sort marqué d’une flèche vise le point faible, +30 % de dégâts ; contre son propre élément, −25 %. Vos armures protègent de l’élément de leur pays. Sans voie, les éléments ne comptent pas.'),
    h('h3', {}, 'Les métiers'), h('p', { class: 'muted' }, 'Passez sur une plante ou un filon pour le récolter. Les ateliers, et la forge d’Orren, ont un établi : une commande apprend le métier et paie un peu. Avec le niveau demandé, on y fabrique une pièce de la panoplie du pays, sans attendre de la trouver.'),
    h('h3', {}, 'Statuts et pratique'), h('p', { class: 'muted' }, 'Brûlure et saignement usent l’adversaire ; le poison et l’armure brisée vous menacent. Un soin dissipe le poison. Dès 8 usages, Lame fait saigner, Étincelle embrase et Garde renvoie des dégâts.'),
    game ? [h('h3', {}, 'Difficulté'), h('p', { class: 'muted' }, 'Elle se change quand vous voulez, hors combat. L’histoire et l’expérience restent les mêmes.'), difficultyChoice('difficulty', game.difficulty)] : null,
    h('h3', {}, 'Garder sa progression'), h('p', { class: 'muted' }, 'La sauvegarde automatique est distincte de la sauvegarde manuelle. Exportez un fichier JSON pour changer de navigateur ou d’appareil.')];
}

// Three ways to fight the same world. At a new game the choice starts it.
function difficultyChoice(act, current) {
  return h('div', { class: 'difficulty' }, Object.entries(DIFFICULTIES).map(([id, mode]) =>
    h('button', { type: 'button', 'data-act': act, 'data-id': id, 'aria-pressed': act === 'difficulty' ? String(id === current) : null, class: id === current ? 'active' : '' },
      h('strong', {}, mode.name === 'Epreuve' ? 'Épreuve' : mode.name), h('small', {}, mode.text))));
}

function saves() {
  return [modalHeader('Sauvegardes'),
    h('p', { class: 'save-status' + (statusError ? ' error' : ''), 'data-save-status': '' }, status),
    ...['manual', 'auto'].map(slot => {
      const loaded = loadSlot(storage, slot);
      return h('section', { class: 'item' }, h('pre', { class: 'gold', 'aria-hidden': 'true' }, slot === 'manual' ? '[M]' : '[A]'),
        h('div', {}, h('strong', {}, slot === 'manual' ? 'Sauvegarde manuelle' : 'Sauvegarde automatique'),
          h('p', {}, loaded.ok ? `${WORLD[loaded.game.area].name} · niveau ${loaded.game.player.level} · ${new Date(loaded.savedAt).toLocaleString('fr-FR')}${loaded.recovered ? ' · copie de secours' : ''}` : loaded.error)),
        button('Charger', 'load', { 'data-slot': slot, disabled: !loaded.ok }));
    }),
    h('div', { class: 'row' }, button('Sauvegarder (F5)', 'save', { disabled: !game, class: 'primary' }), button('Exporter .json', 'export', { disabled: !game }), button('Importer .json', 'import')),
    h('p', { class: 'muted' }, 'Ces sauvegardes restent dans ce navigateur, pour cette adresse. Une copie de secours de la précédente sauvegarde valide est gardée.'),
    game ? button('Retour au titre', 'title') : null];
}

// --- The way ------------------------------------------------------------------
const views = pathViews({ h, button, modalHeader, stageBox: demoStage });
let wayLook = PATHS[1].id, wayTab = 'tree', wayNode = null, pendingMode = null;
// A small practice ground: the traveller of that way, and a scarecrow who has seen worse.
function demoStage(id) {
  const set3d = ensureStage(); if (!set3d.supported) return null;
  const outfit = { ...(game ? outfitOf(game) : { weapon: PATH_BY_ID[id].cast ? 'ironblade' : 'ironblade', armor: 'coat', rings: [], charm: null }), way: id };
  set3d.show({ key: 'way', mode: 'duel', biomeName: 'gold', hero: library => heroLook(library, game?.appearance || 'traveler', outfit, style), foe: library => foeLook(library, { name: 'Épouvantail errant' }, 'gold.foe0') });
  set3d.pause(false);
  return h('div', { class: 'arena demo' }, set3d.element);
}
const showSpell = id => stage?.play({ hero: { ...demoOf(NODE_BY_ID[id].spell), dealt: 0 }, foe: null });
function wayPanel() {
  if (!game.path) return views.picker(wayLook, { act: 'way-take', back: true });
  return views.panel(game, wayTab, wayNode);
}

const PANELS = { wayPanel, renownPanel, tradesPanel, techniques, inventory, appearance, journal, atlas, bestiary };

const modalUsesStage = () => !!game?.ui || ['pick', 'inventory', 'bestiary', 'appearance'].includes(overlay) || overlay === 'wayPanel' && (!game?.path || wayTab === 'tree');
function renderModal() {
  if (overlay !== 'inventory' || game?.ui) fitting = null;
  if (curtain) {
    view?.pause(true);
    const skip = button('Continuer', 'skip-duel', { class: 'primary' });
    const sum = curtain.summary;
    const summaryEl = sum ? h('div', { class: 'victory-summary ' + (sum.won ? 'is-win' : 'is-loss') },
      h('p', { class: 'victory-orn', 'aria-hidden': 'true' }, sum.won ? '*---===<<  VICTOIRE  >>===---*' : '----===<<  REPLI AU REFUGE  >>===----'),
      h('div', { class: 'victory-pills' },
        sum.foeName ? h('span', { class: 'victory-pill' }, sum.foeName) : null,
        sum.gainedGold > 0 ? h('span', { class: 'victory-pill gold' }, `+${sum.gainedGold} or`) : null,
        sum.leveledUp ? h('span', { class: 'victory-pill level' }, `*** Niveau ${sum.level} atteint ! ***`) : null),
      sum.notes?.length ? h('div', { class: 'victory-notes' }, sum.notes.map(line => h('p', {}, line))) : null) : null;
    modal.className = 'combat';
    modal.replaceChildren(h('div', { class: 'modal-header' }, h('h2', { id: 'modal-title' }, curtain.title), skip),
      h('div', { class: 'arena' }, stage.element), summaryEl);
    modal.scrollTop = 0;
    skip.focus({ preventScroll: true });
    return;
  }
  let content = null;
  if (game?.ui) content = engineDialog();
  else if (game && PANELS[overlay]) content = PANELS[overlay]();
  else if (overlay === 'help') content = help();
  else if (overlay === 'settings') content = settingsView();
  else if (overlay === 'saves') content = saves();
  else if (overlay === 'pick') content = views.picker(wayLook, { act: 'way-start', back: true, late: true });
  else if (overlay === 'new') content = [modalHeader('Une nouvelle route'), h('p', {}, 'Choisissez votre difficulté pour partir. Elle se change ensuite quand vous voulez, dans l’aide.'),
    h('div', { class: 'row' }, button(withPrelude ? '✓ Sentier de l’Aube (tutoriel, ~10 min)' : '○ Sentier de l’Aube (tutoriel, ~10 min)', 'toggle-prelude', { class: withPrelude ? 'active' : '', 'aria-pressed': String(withPrelude) })),
    h('p', { class: 'muted' }, withPrelude ? 'Découverte guidée avant Clairval (cueillette, duel, groupe, grille et mini-boss). Un raccourci reste accessible dès le premier pas.' : 'Arrivée directe au feu de Clairval, sans passer par le sentier d’éveil.'),
    difficultyChoice('confirm-new', DEFAULT_DIFFICULTY),
    loadLatest(storage).ok ? h('p', { class: 'muted' }, 'La nouvelle aventure remplacera la sauvegarde automatique. La sauvegarde manuelle reste disponible.') : null];
  const focused = modal.contains(document.activeElement) ? focusKey(document.activeElement) : null;
  view?.pause(!!content);
  if (overlay !== 'atlas') { chart = null; chartState = {}; }
  if (!content) {
    stage?.pause(true);
    speaker = null;
    if (modal.open) modal.close();
    modal.replaceChildren();
    return;
  }
  if (!modalUsesStage()) stage?.pause(true);
  modal.className = game?.ui ? (game.ui.kind === 'combat' ? 'combat' : 'talk') : overlay === 'atlas' ? 'panel atlas' : ['pick', 'wayPanel', 'bestiary'].includes(overlay) ? 'panel wide' : 'panel';
  modal.replaceChildren(...content.flat(Infinity).filter(Boolean));
  if (!modal.open) { modal.showModal(); modal.scrollTop = 0; }
  const buttons = [...modal.querySelectorAll('button:not(:disabled)')];
  const target = buttons.find(b => focusKey(b) === focused) || buttons.find(b => ['fight', 'choice'].includes(b.dataset.act)) || buttons.find(b => b.dataset.act === 'confirm-new' && b.classList.contains('active')) || buttons[0];
  if (trying) { trying.element.focus({ preventScroll: true }); trying.element.scrollIntoView({ block: 'nearest' }); } else target?.focus({ preventScroll: true });
}

function render() {
  if (tale) {
    stopTitleBg();
    screen = 'tale'; if (modal.open) renderModal();
    root.replaceChildren(taleScreen()); soundscape();
    root.querySelector('.tale-turn button')?.focus({ preventScroll: true });
    return;
  }
  const focused = focusKey(document.activeElement?.closest('button'));
  if (!game) {
    screen = 'title';
    root.replaceChildren(titleScreen());
  } else {
    stopTitleBg();
    if (screen !== 'play') {
      screen = 'play';
      shell = buildShell();
      root.replaceChildren(shell.element);
    }
    refreshShell();
  }
  renderModal();
  soundscape();
  if (!modal.open && focused) [...root.querySelectorAll('button')].find(b => focusKey(b) === focused && !b.disabled)?.focus({ preventScroll: true });
}

// --- Actions ------------------------------------------------------------------

function setStatus(text, error = false) {
  status = text; statusError = error; announce(text);
  for (const element of document.querySelectorAll('[data-save-status]')) {
    element.textContent = text;
    element.className = 'save-status' + (error ? ' error' : '');
  }
}
function flushAuto() {
  clearTimeout(autoTimer); autoTimer = null;
  if (!pendingSafe) return;
  const result = saveSlot(storage, 'auto', pendingSafe); pendingSafe = null;
  setStatus(result.ok ? 'Progression sauvegardée automatiquement' : result.error, !result.ok);
}
// A new day begins wherever one stands, but not in the middle of a fight, nor before the road has begun.
function newDay() {
  if (!game || game.ui?.kind === 'combat' || game.area === PRELUDE_ID) return;
  const news = dawn(game, new Date()); if (!news) return;
  const { title, text } = dayNews(news); log(game, `Almanach : ${title}. ${text}`); toast('day', title, text);
  const board = weekNews(game, news.week); if (board) { log(game, `${board.title}. ${board.text}`); toast('order', board.title, board.text); }
}
function changed() {
  newDay();
  let news = null;
  if (game && game.ui?.kind !== 'combat') { news = takeStock(game); if (!overlay) listen(game); }
  if (game) react(news);
  if (game && game.ui?.kind !== 'combat') {
    pendingSafe = snapshot(game);
    clearTimeout(autoTimer);
    autoTimer = setTimeout(flushAuto, 500);
  } else flushAuto();
  announce(game?.ui?.text?.join(' ') || game?.log.at(-1) || '');
  render();
}
function startGame(difficulty, way) {
  flushAuto(); game = createGame(); if (DIFFICULTIES[difficulty]) game.difficulty = difficulty; if (way) choosePath(game, way);
  if (withPrelude) preludeStart(game);
  overlay = null; speaker = null;
  newDay(); pendingSafe = snapshot(game); flushAuto(); playTale(withPrelude ? 'prelude' : 'prologue');
}
function restore(result) {
  if (!result.ok) { setStatus(result.error, true); render(); return; }
  // Cancel the previous session's queued autosave before replacing its state.
  clearTimeout(autoTimer); autoTimer = null; pendingSafe = null;
  game = result.game; overlay = null; speaker = null;
  log(game, result.recovered ? 'Partie restaurée depuis la copie de secours.' : 'Vous reprenez votre route.');
  newDay(); setStatus(result.recovered ? 'Copie de secours chargée' : 'Partie chargée'); render();
}

const foeGesture = one => ({ index: one.index, clip: 'strike', element: one.element, fx: ['lost', 'reel', 'broken'].includes(one.act) ? 'smoke' : FOE_FX[one.plan] || 'slash', hits: 1, dealt: one.damage });
const FOE_FX = { mend: 'heal', tend: 'heal', gather: 'aura', hang: 'aura', drape: 'smoke', guess: 'aura', concede: 'aura', agree: 'aura', harden: 'aura', ajar: 'smoke', brood: 'aura', hide: 'smoke', load: 'smoke', lull: 'smoke', rewind: 'heal', drain: 'drain', crush: 'burst', venom: 'mud', heavy: 'spikes', candid: 'burst', tip: 'smoke' };
// A hard spell waits for the hand; the turn is only played once the gesture is done.
function tryGesture(choice, trial) {
  const { t } = techniqueState(game, choice.slice(5)), first = !trialsSeen.includes(trial.form), battle = game.ui;
  if (first) { trialsSeen.push(trial.form); keepTrials(); }
  trying = new TrialView({ h, trial, spec: setUp(trial, trialMode), mode: trialMode, name: t.name, first, noise: (name, how) => sound.play(name, how),
    done: grade => { trying = null; if (game?.ui === battle) fight(choice, grade); } });
  renderModal();
}
function fight(choice, grade) {
  if (game.ui?.kind !== 'combat' || trying) return;
  const trial = !grade && trialMode !== 'off' && trialFor(game, choice);
  if (trial) { tryGesture(choice, trial); return; }
  // What is about to be seen, read before the turn changes everything.
  const stood = game.ui, hp = game.player.hp, beforeGold = game.player.gold, beforeLevel = game.player.level, beforeLogLen = game.log.length, film = stood.film, gesture = gestureOf(game, choice), beast = choice === 'beast' ? beastState(game) : choice === 'mate' ? mateState(game) : null;
  const matches = gesture ? foesOf(game).map(one => (gesture.element && game.path ? againstElement(gesture.element, one.element) : 1)) : [];
  const voices = foesOf(game).map(one => voiceOf(one.enemyId, one.enemy)), played = combatAction(game, choice, { grade, roll: Math.random() });
  fled = choice === 'flee';
  // The same turn, for the ear: the gesture, what it meets, then what each creature answers.
  if (played && !fled) {
    const seen = stood.film !== film ? stood.film : null, back = game.player.hp < hp ? hp - game.player.hp : 0;
    const struck = seen ? seen.main.map(dealt => ({ dealt })) : [{ dealt: gesture?.hits ? 1 : 0 }], acts = (seen?.acts || []).map(foeGesture);
    if (!acts.length && back) acts.push({ index: 0, fx: 'slash', dealt: back });
    for (const one of turnNoises(beast ? { friend: { clip: 'slash', fx: beast.move.hit ? 'slash' : beast.move.shield ? 'shield' : 'heal', struck }, foes: acts } : { hero: gesture && { ...gesture, struck }, foes: acts }, voices, choice === 'potion')) sound.play(one.name, one);
  }
  if (played && !fled && stage && stood.film !== film) {
    const { main, after = [], acts = [], aimed, cracked, critical } = stood.film, back = game.ui === stood ? game.player.hp - hp : 0;
    const struck = main.map((dealt, index) => ({ index, dealt, after: after[index] || 0, note: cracked && !index ? 'verre fendu' : dealt > 0 && gesture?.hits ? [matches[index] > 1 ? 'point faible' : matches[index] < 1 ? 'résiste' : '', critical ? 'critique !' : ''].filter(Boolean).join(', ') : '' }))
      .filter(one => one.dealt > 0 || one.after || one.index === aimed).sort((a, b) => (b.index === aimed) - (a.index === aimed));
    if (beast) { const { move } = beast; stage.play({ [choice === 'mate' ? 'mate' : 'friend']: { clip: 'strike', fx: move.hit ? 'slash' : move.shield ? 'shield' : move.weaken || move.chill ? 'gust' : 'heal', element: null, hits: move.hit ? 1 : 0, healed: Math.max(0, back), struck: move.hit || move.weaken || move.chill ? struck : [] } }); }
    else if (gesture) stage.play({ hero: { ...gesture, parry: choice === 'tech:parade', healed: acts.some(one => one.damage) ? 0 : Math.max(0, back), struck },
      foes: acts.map(one => ({ ...foeGesture(one), missed: one.act === 'missed', note: QUIET_PLANS.includes(one.plan) || !one.damage ? '' : one.name })) });
    if (game.ui !== stood && settings.motion && modal.open) {
      // win() refocuses the fallen leader, including on a simultaneous KO.
      const won = stood.hp <= 0;
      if (stage.finish(won ? 'victory' : 'defeat', leaveDuel)) {
        const gainedGold = Math.max(0, game.player.gold - beforeGold);
        const leveledUp = game.player.level > beforeLevel;
        const notes = game.log.slice(beforeLogLen).slice(-3);
        curtain = { title: won ? 'Victoire' : 'Défaite', summary: { won, foeName: stood.title, gainedGold, leveledUp, level: game.player.level, notes }, timer: setTimeout(leaveDuel, 6500) };
      }
    }
  } else if (played && choice === 'potion' && game.ui === stood && stage) {
    // A free sip has no new turn film. Never replay the previous attacks.
    stage.play({ hero: { ...gesture, healed: Math.max(0, game.player.hp - hp) } });
  }
  changed();
}
const QUIET_PLANS = ['mend', 'gather', 'tend', 'hang', 'hide', 'load', 'lull', 'rewind', 'drape', 'guess', 'concede', 'agree', 'harden', 'ajar', 'brood', 'tip'];

function walk(direction, distance) {
  if (!DIRECTION_VECTORS[direction]) return;
  view?.turn(direction);
  const [dx, dy] = DIRECTION_VECTORS[direction];
  const tile = `${game.area}:${Math.round(game.x)},${Math.round(game.y)}`;
  const [fromX, fromY] = [game.x, game.y];
  const { moved, contact, stop } = glide(game, dx, dy, distance);
  // A step a little over a tile, so that a run does not drum.
  if (moved && (paced += Math.hypot(game.x - fromX, game.y - fromY)) > 1.15) { paced = 0; sound.play(stepOf(areaFor(game), game.x, game.y)); }
  if (contact) { speaker = contact; if (contact.type === 'herb') view?.gather(contact); }
  if (stop) releaseSteering();
  if (moved) walked = true;
  // The interface and the autosave follow tile by tile; the view, every frame.
  if (contact || tile !== `${game.area}:${Math.round(game.x)},${Math.round(game.y)}`) { walked = false; changed(); }
  else if (moved && !settings.plan) view?.follow(game);
}

const steering = () => game && !tale && !overlay && !game.ui && !modal.open
  ? touchDirection || (heldKeys.size ? directionFromKeys(heldKeys) : null) : null;
function walkTick(now) {
  walkFrame = 0;
  const direction = steering();
  if (direction) {
    const delta = walkLast ? Math.min(0.05, (now - walkLast) / 1000) : 1 / 60;
    walkLast = now;
    if (!view?.travelling) walk(direction, WALK_SPEED * delta);
  }
  // Keys held behind a closing passage keep the loop alive and resume after it.
  if (steering()) walkFrame = requestAnimationFrame(walkTick);
  else stopWalking();
}
const startWalking = () => { if (!walkFrame) { walkLast = 0; walkFrame = requestAnimationFrame(walkTick); } };
function stopWalking() {
  cancelAnimationFrame(walkFrame); walkFrame = 0; walkLast = 0;
  if (walked && game) { walked = false; changed(); }
}
function releaseSteering() { heldKeys.clear(); touchDirection = null; }

function act(action, data = {}) {
  if (curtain) { if (action === 'skip-duel' || action === 'close') leaveDuel(); return; }
  if (tale) { if (['tale-next', 'tale-skip'].includes(action)) turnTale(action === 'tale-skip'); return; }
  if (trying) return;
  if (action === 'toggle-minimap') {
    minimapCollapsed = !minimapCollapsed;
    try { window.localStorage.setItem(MINIMAP_KEY, minimapCollapsed ? '1' : '0'); } catch { /* optional */ }
    render(); return;
  }
  if (action === 'trials' && ['help', 'settings'].includes(overlay)) { trialMode = data.id; keepTrials(); renderModal(); return; }
  if (action === 'quick-save' && game && !game.ui) {
    const saved = saveSlot(storage, 'manual', game);
    setStatus(saved.ok ? 'Sauvegarde rapide enregistrée' : saved.error, !saved.ok);
    if (saved.ok) { sound.play('page'); toast('paid', 'Sauvegarde rapide', `${WORLD[game.area]?.name || 'Kavok'} · niveau ${game.player.level}.`); }
    else toast('deed', 'Sauvegarde impossible', saved.error);
    if (overlay === 'saves') renderModal();
    return;
  }
  if (action === 'ui-pref' && overlay === 'settings') {
    uiPrefs = savePrefs(storage, { ...uiPrefs, [data.pref]: data.id });
    applyPrefs(document.documentElement, uiPrefs, reducedMotion.matches);
    sound.setMix({ music: uiPrefs.musicMix, sfx: uiPrefs.sfxMix });
    if (game) refreshShell();
    renderModal(); return;
  }
  if (action === 'ui-pref-reset' && overlay === 'settings') {
    uiPrefs = savePrefs(storage, DEFAULT_PREFS);
    applyPrefs(document.documentElement, uiPrefs, reducedMotion.matches);
    sound.setMix({ music: uiPrefs.musicMix, sfx: uiPrefs.sfxMix });
    if (game) refreshShell();
    renderModal(); return;
  }
  if (action === 'journal-tab' && overlay === 'journal') { journalTab = data.id; renderModal(); modal.scrollTop = 0; return; }
  if (action === 'journal-pin' && overlay === 'journal') {
    trackedQuest = data.id || null;
    try { if (trackedQuest) window.localStorage.setItem(TRACK_KEY, trackedQuest); else window.localStorage.removeItem(TRACK_KEY); } catch { /* session only */ }
    render(); return;
  }
  if (action === 'bag-tab' && overlay === 'inventory') { bagTab = data.id; renderModal(); return; }
  if (action === 'bag-sort' && overlay === 'inventory') { bagSort = data.id; renderModal(); return; }
  if (action === 'bag-clear' && overlay === 'inventory') { bagQuery = ''; renderModal(); modal.querySelector('[data-search="bag"]')?.focus({ preventScroll: true }); return; }
  if (action === 'codex-filter' && overlay === 'bestiary') { codexFilter = data.id; leaf = null; renderModal(); return; }
  if (action === 'codex-clear' && overlay === 'bestiary') { codexQuery = ''; leaf = null; renderModal(); modal.querySelector('[data-search="codex"]')?.focus({ preventScroll: true }); return; }
  if (action === 'close') {
    // The last word said, morning comes.
    const over = game?.ui && game.saga.ending && ENDINGS.some(ending => ending.title === game.ui.title);
    if (game?.ui) closeDialog(game);
    overlay = null; changed(); if (over) playTale('ending'); return;
  }
  if (action === 'tell' && game && !game.ui) { playTale(data.id); return; }
  if (action === 'new') { overlay = 'new'; renderModal(); return; }
  if (action === 'toggle-prelude' && overlay === 'new') { withPrelude = !withPrelude; renderModal(); return; }
  if (action === 'confirm-new') { pendingMode = data.id; overlay = 'pick'; renderModal(); modal.scrollTop = 0; return; }
  if (action === 'way-start' && overlay === 'pick') { startGame(pendingMode, data.id); return; }
  if (action === 'way-none' && overlay === 'pick') { startGame(pendingMode); return; }
  if (action === 'way-look' && ['pick', 'wayPanel'].includes(overlay)) { wayLook = data.id; renderModal(); showSpell(data.id + '.a1'); return; }
  if (action === 'spell-show' && ['pick', 'wayPanel'].includes(overlay)) { showSpell(data.id); return; }
  if (action === 'difficulty' && game && ['help', 'settings'].includes(overlay)) { setDifficulty(game, data.id); changed(); return; }
  if (action === 'resume') { restore(loadLatest(storage)); return; }
  if (action === 'help' || action === 'settings' || action === 'saves' || PANELS[action]) {
    if (!game?.ui && (!PANELS[action] || game)) { overlay = overlay === action ? null : action; if (overlay) sound.play('page'); renderModal(); }
    return;
  }
  if (action === 'sound') {
    sound.setLevel((sound.level + 1) % 3);
    try { window.localStorage.setItem(SOUND_KEY, String(sound.level)); } catch { /* kept for this visit only */ }
    sound.play('coin'); render(); return;
  }
  if (action === 'renown-tab' && overlay === 'renownPanel') { renownTab = data.id; renderModal(); modal.scrollTop = 0; return; }
  if (action === 'portrait-angle' && Object.hasOwn(angles,data.id) && ['bestiary','inventory','appearance'].includes(overlay)) {
    angle = data.id; renderModal(); return;
  }
  if (overlay === 'inventory' && action === 'try-on') {
    fitting = game.bag[data.item] && ['weapon','armor'].includes(ITEMS[data.item]?.kind) ? data.item : null;
    renderModal(); modal.scrollTop = 0;
    modal.querySelector('.try-on button')?.focus({ preventScroll: true });
    return;
  }
  if (overlay === 'bestiary' && action.startsWith('codex-')) {
    if (action === 'codex-hurt') { stage?.flinch(); return; }
    if (action === 'codex-fall') { stage?.fallPreview(); return; }
    if (action === 'codex-strike') { stage?.strike('foe'); return; }
    if (action === 'codex-land') openChapter(data.id); else leaf = data.id;
    const side = document.activeElement?.getAttribute('aria-label'); renderModal();
    // The arrows change country under the finger; on a narrow screen the page itself is above the plates.
    if (action === 'codex-land') modal.querySelector(`[aria-label="${side}"]`)?.focus({ preventScroll: true });
    else if (getComputedStyle(modal.querySelector('.codex-page')).position === 'static') modal.scrollTop = 0;
    return;
  }
  if (action === 'trade-land' && overlay === 'tradesPanel') { tradeLand = data.id; renderModal(); return; }
  if (action === 'title') { flushAuto(); game = null; overlay = null; render(); return; }
  if (action === 'save' && game && game.ui?.kind !== 'combat') {
    const result = saveSlot(storage, 'manual', game);
    setStatus(result.ok ? 'Sauvegarde manuelle enregistrée' : result.error, !result.ok); render(); return;
  }
  if (action === 'load') { restore(loadSlot(storage, data.slot)); return; }
  if (action === 'export' && game && game.ui?.kind !== 'combat') {
    const blob = new Blob([encode(game)], { type: 'application/json' });
    const url = URL.createObjectURL(blob), link = h('a', { href: url, download: 'kavok-world-sauvegarde.json' });
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('Fichier de sauvegarde exporté'); render(); return;
  }
  if (action === 'import') { document.querySelector('#import-file').click(); return; }
  if (!game) return;
  if (['zoom-in', 'zoom-out', 'light', 'motion', 'plan', 'light-plus'].includes(action) && !overlay && !game.ui) {
    if (action === 'light-plus') {
      settings.lightPlus = !settings.lightPlus;
      try { window.localStorage.setItem(lightingKey, settings.lightPlus ? '1' : '0'); } catch { /* session only */ }
    }
    if (action === 'zoom-in') settings.zoom = Math.min(2, settings.zoom + 1);
    if (action === 'zoom-out') settings.zoom = Math.max(0, settings.zoom - 1);
    if (action === 'light') {
      if (settings.lightPlus && !settings.cycle && settings.night) settings.cycle = true;
      else {
        settings.night = settings.lightPlus && settings.cycle ? false : !settings.night;
        settings.cycle = false;
      }
    }
    if (action === 'motion') settings.motion = !settings.motion;
    if (action === 'plan' && view?.supported) settings.plan = !settings.plan;
    view?.configure({ motion: settings.motion, cycle: settings.cycle, night: settings.night, zoom: settings.zoom, lightPlus: settings.lightPlus });
    render(); return;
  }
  if (action === 'travel' && overlay === 'atlas') { if (fastTravel(game, data.area)) { overlay = null; changed(); } return; }
  if (overlay === 'atlas' && chart) {
    if (action === 'map-place') { showPlace(data.id === chartState.place ? null : data.id); return; }
    if (action === 'map-zoom') { chart.map.zoom(Number(data.id)); return; }
    if (action === 'map-here') { if (chart.here) chart.map.centre(chart.here.at); return; }
  }
  if (overlay === 'wayPanel' && !game.ui) {
    if (action === 'way-take' && !game.path) { choosePath(game, data.id); wayTab = 'tree'; wayNode = null; sound.play('level'); changed(); return; }
    if (action === 'way-tab') { wayTab = data.id; renderModal(); modal.scrollTop = 0; return; }
    if (action === 'node') { wayNode = data.id; renderModal(); if (innerWidth < 760) modal.querySelector('.node-card')?.scrollIntoView({ block: 'end', behavior: 'smooth' }); return; }
    if (action === 'node-raise') { wayNode = data.id; if (spendPoint(game, data.id)) { sound.play('find'); changed(); if (NODE_BY_ID[data.id].spell) showSpell(data.id); } return; }
    if (action === 'affinity') { if (spendGift(game, data.id, Number(data.count))) changed(); return; }
    if (action === 'way-advise') { if (spendForMe(game)) sound.play('find'); changed(); return; }
    if (action === 'way-change') { if (choosePath(game, data.id)) { wayTab = 'tree'; wayNode = null; wayLook = data.id; sound.play('level'); } changed(); return; }
  }
  if (action === 'fight') { fight(data.choice); return; }
  if (action === 'aim') { if (data.step ? aimNext(game, data.step) : aimAt(game, Number(data.index))) { sound.play('page'); render(); } return; }
  if (action === 'choice' && game.ui?.choices?.[Number(data.choice)]?.action === 'prepare') { closeDialog(game); overlay = 'techniques'; changed(); return; }
  if (action === 'technique' && ['techniques', 'wayPanel'].includes(overlay)) { prepareTechnique(game, data.id); changed(); return; }
  if (action === 'choice') { choose(game, Number(data.choice)); changed(); return; }
  if (action === 'wear-set' && overlay === 'inventory') { if (wearSet(game, data.id)) { sound.play('wear-metal'); sound.play('draw', { at: 0.3, gain: 0.7 }); modal.scrollTop = 0; } changed(); return; }
  if (action === 'equip' && overlay === 'inventory') { fitting = null; equip(game, data.item); sound.play(wearNoise(ITEMS[data.item])); changed(); return; }
  if (action === 'mate-along' && overlay === 'renownPanel') { if (takeAlong(game, data.id || null)) { overlay = null; speaker = null; } changed(); return; }
  if (action === 'mate-word' && !game.ui && (!overlay || overlay === 'renownPanel')) { overlay = null; speaker = null; if (!talkAlong(game)) toast('mate', 'Personne à vos côtés', 'Les compagnons de route se rencontrent en chemin : Renom, rubrique Compagnons.'); changed(); return; }
  if (action === 'company' && overlay === 'appearance') { keepCompany(game, data.id || null); changed(); return; }
  if (action === 'appearance-choice' && overlay === 'appearance') { setTravelerAppearance(game, data.appearance); changed(); return; }
  if (action === 'potion' && !game.ui && (!overlay || overlay === 'inventory')) { usePotion(game, data.item); changed(); return; }
  if (overlay || game.ui) return;
  if (action === 'move') { walk(data.dir, 1); return; }
  if (action === 'interact') {
    speaker = nearby(game)[0] || null;
    if (interact(game) && speaker?.type === 'herb') view?.gather(speaker);
    changed();
  }
}

// --- Input --------------------------------------------------------------------
modal.addEventListener('change', event => {
  const key = event.target.dataset.style, value = event.target.value;
  if (overlay !== 'appearance' || !Object.hasOwn(tailoring, key) || !Object.hasOwn(tailoring[key][1], value)) return;
  style[key] = value;
  try { window.localStorage.setItem(styleKey, JSON.stringify(style)); } catch { /* session only */ }
  render();
  modal.querySelector('[data-style="' + key + '"]')?.focus({ preventScroll: true });
});

for (const first of ['pointerdown', 'keydown']) document.addEventListener(first, () => sound.wake(), { capture: true });
document.addEventListener('click', event => {
  const target = event.target.closest('button[data-act]');
  if (!target || target.disabled) return;
  // A pointer steers by holding the pad; only a keyboard activation steps here.
  if (target.dataset.act === 'move' && event.detail) return;
  act(target.dataset.act, target.dataset);
});
document.addEventListener('pointerdown', event => {
  const target = event.target.closest('.dpad button[data-dir]');
  if (!target || event.button) return;
  event.preventDefault();
  touchDirection = target.dataset.dir;
  startWalking();
});
const liftPointer = () => { if (touchDirection) { touchDirection = null; if (!heldKeys.size) stopWalking(); } };
window.addEventListener('pointerup', liftPointer);
window.addEventListener('pointercancel', liftPointer);
// The list of the sets stays open while pieces are tried on.
modal.addEventListener('toggle', event => { if (event.target.matches('.sets')) setsOpen = event.target.open; }, true);
modal.addEventListener('change', event => { if (event.target.dataset.pick) { act(event.target.dataset.pick, { id: event.target.value }); modal.querySelector('select')?.focus({ preventScroll: true }); } });
modal.addEventListener('input', event => {
  const kind = event.target?.dataset?.search;
  if (!kind) return;
  const pos = event.target.selectionStart ?? event.target.value.length;
  if (kind === 'bag') bagQuery = event.target.value;
  else if (kind === 'codex') { codexQuery = event.target.value; leaf = null; }
  renderModal();
  const field = modal.querySelector(`[data-search="${kind}"]`);
  if (field) { field.focus({ preventScroll: true }); try { field.setSelectionRange(pos, pos); } catch {} }
});
modal.addEventListener('cancel', event => { event.preventDefault(); if (game?.ui?.kind !== 'combat') act('close'); });
document.addEventListener('keydown', event => {
  if (event.target?.matches?.('input.ui-search') && event.key === 'Escape') {
    event.preventDefault();
    if (event.target.value) act(event.target.dataset.search + '-clear');
    else act('close');
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing || event.target.matches('input, textarea, select')) return;
  const name = event.key.toLowerCase();
  if (curtain) {
    if (['enter', ' ', 'escape', 'e'].includes(name)) { event.preventDefault(); if (!event.repeat) leaveDuel(); }
    return;
  }
  if (trying) {
    if (name === 'tab') return;
    event.preventDefault(); if (!event.repeat) trying.press(KEY_DIRECTIONS[name] || 'hit');
    return;
  }
  if (['enter', ' '].includes(name) && event.target.closest('button, summary')) return;
  if (tale) {
    if (['enter', ' ', 'e', 'escape'].includes(name)) { event.preventDefault(); if (!event.repeat) act(name === 'escape' ? 'tale-skip' : 'tale-next'); }
    return;
  }
  const digit = /^[1-9]$/.test(name) ? Number(name) : /^(Digit|Numpad)[1-9]$/.test(event.code) ? Number(event.code.at(-1)) : 0;
  if (game?.ui?.kind === 'combat') {
    const slot = digit > 5 ? digit - 6 : SPELL_KEYS.indexOf(name.toUpperCase());
    const choice = slot >= 0 ? game.techniques.ready[slot] && 'tech:' + game.techniques.ready[slot] : ['attack', 'magic', 'guard', 'potion', 'flee'][digit - 1];
    const step = { arrowleft: -1, arrowright: 1, q: -1, d: 1 }[name];
    if (step) { event.preventDefault(); if (!event.repeat) act('aim', { step }); return; }
    if (name === 'l' && mateState(game)) { event.preventDefault(); if (!event.repeat) act('fight', { choice: 'mate' }); return; }
    if (name === 'b' && beastState(game)) { event.preventDefault(); if (!event.repeat) act('fight', { choice: 'beast' }); return; }
    if (choice) { event.preventDefault(); if (!event.repeat) act('fight', { choice }); }
    return;
  }
  if (modal.open) {
    if (event.repeat) return;
    if (handleModalKey(event, { modal, overlay, hasFitting: !!fitting, act })) return;
    if (game?.ui) {
      if (digit) { event.preventDefault(); act('choice', { choice: digit - 1 }); }
      else if (name === 'e') { event.preventDefault(); act('close'); }
    }
    return;
  }
  if (!game) {
    if (name === 'enter') { event.preventDefault(); act('new'); }
    else if (name === 'r') act('resume');
    else if (name === 'p') act('saves');
    else if (name === 'g') act('settings');
    else if (name === '?' || name === 'f1') { event.preventDefault(); act('help'); }
    return;
  }
  if (Object.hasOwn(KEY_DIRECTIONS, name)) {
    event.preventDefault();
    if (event.repeat || heldKeys.has(name)) return;
    heldKeys.add(name);
    startWalking();
    return;
  }
  const action = { e: 'interact', enter: 'interact', m: 'atlas', b: 'bestiary', i: 'inventory', t: 'techniques', c: 'appearance', k: 'renownPanel', y: 'tradesPanel', x: 'wayPanel', o: 'sound', j: 'journal', h: 'potion', p: 'saves', f5: 'quick-save', g: 'settings', '?': 'help', f1: 'help', l: 'mate-word', n: 'light', v: 'plan', '+': 'zoom-in', '=': 'zoom-in', '-': 'zoom-out' }[name];
  if (action) { event.preventDefault(); if (!event.repeat) act(action); }
});
document.addEventListener('keyup', event => {
  if (trying) { event.preventDefault(); if (event.key !== 'Tab') trying.release(); }
  heldKeys.delete(event.key.toLowerCase());
  if (!heldKeys.size && !touchDirection) stopWalking();
});
window.addEventListener('blur', () => { releaseSteering(); stopWalking(); trying?.rest(); });
document.querySelector('#import-file').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    if (file.size > SAVE_LIMIT) throw new Error('Fichier trop volumineux.');
    const loaded = decode(await file.text());
    restore({ ok: true, ...loaded });
    const saved = saveSlot(storage, 'manual', game);
    setStatus(saved.ok ? 'Sauvegarde importée et enregistrée' : `Partie importée. ${saved.error}`, !saved.ok);
  } catch (error) { setStatus(error.message, true); }
  event.target.value = ''; render();
});
window.addEventListener('pagehide', flushAuto);
document.addEventListener('visibilitychange', () => { releaseSteering(); stopWalking(); sound.rest(document.hidden); if (document.hidden) flushAuto(); });
reducedMotion.addEventListener('change', () => { settings.motion = !reducedMotion.matches; view?.configure({ motion: settings.motion }); if (!settings.motion) leaveDuel(); if (game) render(); });
render();
