// The almanac in the game: Madame Quantième, the copy every inn keeps, and the feasts of the square.
// Same contract as campaign.mjs: null means "not mine".
import { ITEMS } from '../world.mjs';
import { traitLines, forgedPower } from '../gear.mjs';
import { today, nameOfDay, YEAR } from './calendar.mjs';
import { FEAST_BY_ID, FEAST_ARMS } from './feasts.mjs';
import { honoured, honour, lateDay, wanted, thanksOf, feastStep, feastDone, feastNow, feastPay, suitRank, MILESTONES, LATE_COUNT } from './rules.mjs';

const spaced = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const paid = pay => `+${spaced(pay.xp)} expérience${pay.gold ? `, +${spaced(pay.gold)} or` : ''}`;
/** "Quelque chose du pays : 2 sur 4 Feuille de lune." */
export const wantLine = want => `${want.say} : ${want.have} sur ${want.count}${want.gold ? ' or' : want.item ? ' ' + ITEMS[want.item].name : ''}.`;
export const almanacOptions = game => (game.almanac.date ? [{ label: honoured(game) ? 'Rouvrir l\'almanach' : `L'almanach du jour : ${today(game).name}`, action: 'almanac' }] : []);

function page(game, told = []) {
  const day = today(game), late = lateDay(game), want = wanted(game), done = honoured(game), overdue = late && wanted(game, true);
  Object.assign(game.ui, { kind: 'dialog', title: `${nameOfDay(day)} / ${day.name}`, text: [...told, ...(told.length ? [] : [day.text]), `${day.gift.name}. ${day.gift.text}`,
    done ? 'La page d\'aujourd\'hui est tournée. Le jour a bien eu lieu.' : `Ce que le jour aimerait. ${wantLine(want)}`,
    ...(late ? [`Une page est restée blanche : ${nameOfDay(late)}, ${late.name}. Un jour en retard en demande un peu plus. ${wantLine(overdue)}`] : []),
    `Pages gardées : ${game.almanac.pages.length} sur ${YEAR}.`],
  choices: [...(!done && want.ready ? [{ label: `Fêter ce jour / ${paid(thanksOf(game))}`, action: 'almanac-give' }] : []),
    ...(overdue?.ready ? [{ label: `Rattraper le ${nameOfDay(late)} / ${paid(thanksOf(game, true))}`, action: 'almanac-late' }] : [])] });
}
function keeper(game, { open }) {
  const kept = game.almanac.pages.length, feast = feastNow(game);
  if (!game.almanac.date) { open(game, 'dialog', 'Madame Quantième', ['"Je ne sais plus quel jour on est", dit-elle, très calme. "Cela arrive. Revenez tout à l\'heure."'], 'mira'); return true; }
  open(game, 'dialog', 'Madame Quantième / Celle qui tient les jours', [
    ...(!kept ? ['Une dame très droite, avec un livre énorme et des lunettes au bout d\'un fil. Une page est à moitié blanche.', '"Un jour que personne ne fête finit par ne pas avoir eu lieu. Il y a quelqu\'un, en bas, qui les ramasse. Il en a déjà des semaines."',
      '"Alors on en garde un par jour. On apporte trois fois rien, on dit son nom, et il reste. Chaque aubergiste a une copie de mon almanach, si vous êtes loin."']
      : kept === YEAR ? ['"L\'année est entière", dit Madame Quantième. Elle a refermé le livre. Elle l\'a rouvert aussitôt.', '"Il paraît qu\'en bas, il cherche partout un jour dont personne ne voudrait. Il n\'en trouve plus un seul. Demain, on recommence ?"']
        : [honoured(game) ? '"C\'est noté", dit Madame Quantième. "Celui-là, il ne l\'aura pas."' : '"Vous arrivez bien, il allait passer", dit Madame Quantième en lissant la page.']),
    ...(feast ? [feastDone(game, feast) ? `"${feast.name}, cette année... Je l'ai écrite à l'encre", dit-elle.` : `"Et c'est ${feast.name} ! Allez voir sur la place. ${feast.motto}"`] : []),
  ], 'mira', [{ label: honoured(game) ? 'Relire la page du jour' : 'Lire la page du jour', action: 'almanac' }]);
  return true;
}

// --- The feasts -----------------------------------------------------------------------------------
const lineOf = (game, feast, one) => (feastDone(game, feast) && one.done ? one.done[game.almanac.ends[feast.id]] : one.lines.findLast(([from]) => from <= feastStep(game, feast))[1]);
function advance(game, feast, { log, gainXp, add }) {
  const step = feastStep(game, feast) + 1, last = step === feast.steps.length, pay = feastPay(game, last);
  game.almanac.feasts[feast.id] = step; game.player.gold += pay.gold; gainXp(game, pay.xp, true);
  if (!last) { log(game, `${feast.name} : ${step} sur ${feast.steps.length}. +${spaced(pay.xp)} expérience.`); return [feast.steps[step].go]; }
  const suit = FEAST_ARMS.find(one => one.id === 'feste.' + feast.gift), rank = suitRank(game);
  add(game, suit.id); game.tempers[suit.id] = rank; add(game, 'elixir', 3);
  log(game, `${feast.name} : c'est fait. ${paid(pay)}. +1 ${suit.name}.`);
  return [`Madame Quantième vous attendait avec un paquet : ${suit.name}. ${suit.text}`, `Défense +${forgedPower('armor', rank)}. ${traitLines(suit.trait).join('. ')}. À porter depuis votre sac [I].`, `${paid(pay)}, +3 ${ITEMS.elixir.name}.`];
}
function feastTalk(game, e, api) {
  const feast = FEAST_BY_ID[e.feast], one = [...feast.people, ...feast.things].find(who => who.key === e.key), n = feastStep(game, feast), step = feast.steps[n];
  if (step?.at !== e.key) { api.open(game, 'dialog', e.name, [lineOf(game, feast, one)], e.art || 'fire'); return true; }
  const choices = (step.choices || step.ends || []).map(({ label }, pick) => ({ label, action: 'feast', feast: feast.id, step: n, pick, entity: e.name }));
  api.open(game, 'dialog', e.name, [...step.text], e.art || 'fire', choices);
  // Nothing to answer: having listened is enough.
  if (!choices.length) game.ui.text.push(...advance(game, feast, api));
  return true;
}

export function almanacInteract(game, e, api) {
  if (e.almanac === 'keeper') return keeper(game, api);
  return e.almanac === 'feast' ? feastTalk(game, e, api) : null;
}
export function almanacChoose(game, option, api) {
  if (option.action === 'almanac') { if (!today(game)) return false; page(game); return true; }
  if (option.action === 'almanac-give' || option.action === 'almanac-late') {
    const late = option.action === 'almanac-late', done = honour(game, late, api); if (!done) return false;
    const { day, pay, first, reached } = done;
    api.log(game, `Almanach : ${day.name}. ${paid(pay)}.`);
    if (reached) api.log(game, `Almanach : ${reached.name}. ${traitLines(reached.trait).join(', ')}.`);
    page(game, [late ? `On écrit "${day.name}" sur la page blanche. L'encre sèche tout de suite : elle attendait.` : `On dit le nom du jour à voix haute : ${day.name}. Il est gardé.`,
      `${paid(pay)}${late ? '' : ', +1 ' + ITEMS.elixir.name}.${first ? '' : ' Cette page était déjà dans votre livre. On y ajoute une petite croix.'}`,
      ...(reached ? [`${reached.name}. ${reached.text}`, 'Pour toujours : ' + traitLines(reached.trait).join('. ') + '.'] : [])]);
    return true;
  }
  if (option.action !== 'feast') return null;
  const feast = FEAST_BY_ID[option.feast]; if (feastNow(game) !== feast || feastStep(game, feast) !== option.step) return false;
  const step = feast.steps[option.step], said = (step.choices || step.ends)[option.pick]; if (!said) return false;
  if (step.choices && !said.right) { game.ui.text = [said.say]; game.ui.choices = game.ui.choices.filter(choice => choice.pick !== option.pick); return true; }
  if (step.ends) game.almanac.ends[feast.id] = option.pick;
  game.ui.text = [said.say, ...advance(game, feast, api)]; game.ui.choices = [];
  return true;
}
export const nextMilestone = game => MILESTONES.find(one => one.pages > game.almanac.pages.length) || null;
export { LATE_COUNT };
