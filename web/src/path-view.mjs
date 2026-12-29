// The screens of the ways: choosing one, its tree, its affinities. They only draw;
// what a click does is decided in app.mjs, with the rules of paths.mjs and the engine.
import { reachLine } from './packs.mjs';
import { PATHS, PATH_BY_ID, NODE_BY_ID, AFFINITIES, AFFINITY_MAX, PER_POINT, HELD_PER_POINT, BODY_PER_POINT, SPELL_GROWTH, treeLeft, giftsLeft, rankIn, closedNode, forgetPrice, pathOf } from './paths.mjs';
import { ELEMENTS, ELEMENT_IDS, WEAK, RESIST } from './elements.mjs';
import { traitLines } from './gear.mjs';
import { ARTS, readyMax, costOf, restOf } from './techniques.mjs';
import { stats, perks, canPrepare, canForget } from './engine.mjs';

const pct = v => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.round(Math.abs(v) * 1000) / 10}`.replace('.', ',') + ' %';
const HARD = ['', 'Facile à prendre en main', 'Demande un peu d’attention', 'Pour qui aime prévoir'];
import { trialLine } from './trials.mjs';
import { renderPathCrest, renderPathSigil, renderPathProfile } from './ui/path-emblems.mjs';
export const demoOf = spell => ({ clip: spell.clip, fx: spell.fx, element: spell.element, hits: spell.hits || (spell.blade || spell.ember ? 1 : 0) });

export function pathViews({ h, button, modalHeader, stageBox }) {
  const chip = (element, text) => (element ? h('span', { class: 'chip el-' + element }, `${ELEMENTS[element].glyph} ${text || ELEMENTS[element].name}`) : h('span', { class: 'chip el-none' }, text || 'Neutre'));
  // The four elements as one line: who puts out whom.
  const wheel = () => h('p', { class: 'wheel' }, ['eau', 'feu', 'air', 'terre', 'eau'].map((id, i) => [i ? h('span', { class: 'muted' }, ' éteint '.replace('éteint', ['', 'noie', 'dévore', 'use', 'boit'][i])) : null, chip(id)]));

  function facts(spell, game, rank) {
    const max = game ? stats(game).ember : 0, power = v => Math.round(v * (1 + SPELL_GROWTH * (rank - 1)) * 100) + ' %', out = [];
    if (spell.blade) out.push(`${power(spell.blade)} d’un coup d’arme`); if (spell.ember) out.push(`${power(spell.ember)} d’un sort simple`); if (spell.plant) out.push(`${power(spell.plant)}, dans ${spell.delay} tours`);
    if (spell.hits) out.push(`${spell.hits} coups`); if (reachLine(spell)) out.push(reachLine(spell).replace(/\.$/, '').replace(/^./, c => c.toLowerCase())); if (spell.heal) out.push(`soigne ${power(spell.heal)}`); if (spell.shield) out.push(`encaisse ${power(spell.shield)} de la vie`);
    if (game) out.push(costOf(game, spell, max, perks(game).thrift) ? `${costOf(game, spell, max, perks(game).thrift)} aura` : 'gratuit'); else out.push(spell.share ? `${Math.round(spell.share * 100)} % de l'aura` : 'gratuit');
    const rest = game ? restOf(game, spell, perks(game).brisk) : spell.rest; out.push(`revient après ${rest} tour${rest > 1 ? 's' : ''}`);
    if (trialLine(spell.id)) out.push(trialLine(spell.id).replace(/^./, c => c.toLowerCase()));
    return out.join(' · ');
  }

  // --- Choosing -------------------------------------------------------------------
  function picker(chosen, { act, back, late }) {
    const path = PATH_BY_ID[chosen] || PATHS[0], spells = path.branches.flatMap(b => b.nodes).filter(n => n.spell);
    return [modalHeader('Quelle voie suivrez-vous ?', !!back),
      h('p', { class: 'muted' }, 'Six manières de se battre. Toutes mènent au bout du monde ; toutes les armes et toutes les armures restent permises. On peut changer plus tard, près d’un feu.'),
      h('div', { class: 'ways' },
        h('div', { class: 'way-list', role: 'group', 'aria-label': 'Les six voies' }, PATHS.map(one => h('button', { type: 'button', 'data-act': 'way-look', 'data-id': one.id, 'aria-pressed': String(one === path), class: one === path ? 'active' : '', style: `--way:${one.tint}` },
          h('div', { class: 'way-row' }, renderPathSigil(h, one.id),
            h('div', { class: 'way-copy' }, h('strong', {}, one.name), h('small', {}, one.tag), h('span', { class: 'chips' }, one.elements.map(id => chip(id)))))))),
        h('div', { class: 'way-card', style: `--way:${path.tint}` },
          h('div', { class: 'way-hero' },
            renderPathCrest(h, path.id),
            h('div', { class: 'way-hero-copy' },
              h('h3', {}, path.name, h('span', { class: 'muted' }, ' — ' + path.tag)),
              h('p', {}, path.text),
              renderPathProfile(h, path.id))),
          stageBox(path.id),
          h('p', { class: 'trait' }, `${HARD[path.hard]}. ${traitLines(path.trait).join(' · ')}`),
          h('p', {}, h('strong', { class: 'gold' }, path.gauge.name + '. '), path.gauge.text),
          h('p', { class: 'muted' }, 'Cliquez sur un sort pour le voir.'),
          h('div', { class: 'way-spells' }, spells.map(n => h('button', { type: 'button', class: 'el-' + (n.element || 'none'), 'data-act': 'spell-show', 'data-id': n.id, title: n.text }, n.name))),
          h('div', { class: 'row' }, button(`Suivre la voie des ${path.plural}`, act, { 'data-id': path.id, class: 'primary' }), late ? button('Partir sans voie', 'way-none') : null)))];
  }

  // --- The tree -------------------------------------------------------------------
  function node(game, one, picked) {
    const rank = rankIn(game, one.id), why = closedNode(game, one), ready = !why;
    return h('button', { type: 'button', 'data-act': 'node', 'data-id': one.id, 'aria-pressed': String(picked === one.id), title: one.text,
      class: ['node', one.kind, 'el-' + (one.element || 'none'), rank ? 'known' : '', ready ? 'open' : '', picked === one.id ? 'active' : ''].join(' ') },
      h('span', { class: 'node-kind' }, one.kind === 'spell' ? ELEMENTS[one.element]?.glyph || 'o' : '+'), h('strong', {}, one.name),
      h('small', {}, h('span', { class: 'pips' }, '●'.repeat(rank) + '○'.repeat(one.ranks - rank)), rank || ready ? '' : why.startsWith('niveau') ? ' ' + why.replace('niveau', 'niv.') : ''));
  }
  function detail(game, id) {
    const one = NODE_BY_ID[id], rank = rankIn(game, id), why = closedNode(game, one), carried = game.techniques.ready.includes(id), full = game.techniques.ready.length >= readyMax(game);
    const reason = { 'aucun point': 'Il vous manque un point de voie.', 'étape d\'avant': 'Prenez d’abord l’étape du dessus.', complet: 'Au maximum.' }[why] || (why.startsWith('niveau') ? `S’ouvre au ${why}.` : '');
    const gift = n => traitLines(Object.fromEntries(Object.entries(one.trait).map(([k, v]) => [k, v * n]))).join(' · ');
    return h('section', { class: 'node-card el-' + (one.element || 'none') },
      h('div', {}, h('h3', {}, one.name), h('p', {}, chip(one.element), h('span', { class: 'muted' }, ` ${one.kind === 'spell' ? 'Sort' : 'Don'} · rang ${rank} sur ${one.ranks}`)), h('p', {}, one.text),
        one.spell ? h('p', { class: 'muted' }, rank ? 'Maintenant : ' + facts(one.spell, game, rank) + '.' : facts(one.spell, game, 1) + '.') : h('p', { class: 'trait' }, rank ? 'Maintenant : ' + gift(rank) : 'Au premier rang : ' + gift(1)),
        rank && rank < one.ranks ? h('p', { class: 'muted' }, 'Rang suivant : ' + (one.spell ? `${pct(SPELL_GROWTH)} de puissance${rank + 1 === one.ranks ? ', et un tour de repos en moins' : ''}.` : gift(rank + 1) + '.')) : null,
        reason ? h('p', { class: 'note' }, reason) : null),
      h('div', { class: 'node-acts' }, button(rank ? 'Monter' : 'Apprendre', 'node-raise', { 'data-id': id, disabled: !!why, class: why ? '' : 'primary' }),
        one.spell ? button('Voir', 'spell-show', { 'data-id': id }) : null,
        one.spell && rank ? button(carried ? 'Poser' : 'Emporter', 'technique', { 'data-id': id, disabled: !canPrepare(game) || (!carried && full), class: carried ? 'active' : '', 'aria-pressed': String(carried), title: canPrepare(game) ? '' : 'Près d’un feu ou d’un aubergiste.' }) : null));
  }
  function tree(game, picked) {
    const path = pathOf(game), id = NODE_BY_ID[picked]?.path === path.id ? picked : path.branches[0].nodes[0].id;
    const progress = branch => {
      const known = branch.nodes.reduce((sum, n) => sum + rankIn(game,n.id),0);
      const max = branch.nodes.reduce((sum,n) => sum + n.ranks,0);
      return h('div', { class: 'branch-progress' }, h('meter', { min: 0, max, value: known, 'aria-label': 'Rangs acquis : ' + branch.name }), known + ' / ' + max);
    };
    return h('div', { class: 'tree-page' }, h('div', { class: 'tree' }, path.branches.map(branch => h('div', { class: 'branch' }, h('p', { class: 'branch-name' }, h('strong', {}, branch.name), ' ', chip(branch.element, branch.element ? null : 'Survie')),
      progress(branch), branch.nodes.map((one, i) => [i ? h('span', { class: 'link' + (rankIn(game, branch.nodes[i - 1].id) ? ' lit' : ''), 'aria-hidden': 'true' }, '|') : null, node(game, one, id)])))),
      h('div', { class: 'tree-side' }, stageBox(path.id), detail(game, id)));
  }
  function affinities(game) {
    const left = giftsLeft(game), points = game.path.points, body = 'corps';
    return [h('p', { class: 'muted' }, 'Chaque niveau donne un point. Un élément renforce vos coups de cet élément, et vous protège un peu de lui. Le corps donne de la vie.'), wheel(),
      h('p', { class: 'muted' }, `Un coup sur le point faible fait ${pct(WEAK - 1)} de dégâts ; contre le même élément, ${pct(RESIST - 1)}. Le bestiaire et les combats disent de quoi chacun est fait. Votre arme a parfois un élément, votre armure protège de celui de son pays.`),
      AFFINITIES.map(id => h('div', { class: 'affinity el-' + id }, id === body ? h('span', { class: 'chip el-corps' }, 'o Corps') : chip(id),
        h('div', { class: 'gauge-track', role: 'meter', 'aria-label': id, 'aria-valuemin': 0, 'aria-valuemax': AFFINITY_MAX, 'aria-valuenow': points[id] }, h('div', { class: 'gauge-fill', style: `width:${points[id]}%` })),
        h('strong', {}, points[id]), h('small', {}, id === body ? `${pct(points[id] * BODY_PER_POINT)} de vie` : `${pct(points[id] * PER_POINT)} de dégâts · ${pct(-points[id] * HELD_PER_POINT)} subis`),
        h('span', { class: 'row' }, [1, 5, 20].map(n => button('+' + n, 'affinity', { 'data-id': id, 'data-count': n, disabled: left < 1 || points[id] >= AFFINITY_MAX })))))];
  }
  function change(game) {
    const price = forgetPrice(game), here = canPrepare(game), path = pathOf(game);
    return [h('p', {}, price ? `Reprendre votre voie depuis le début, ou en choisir une autre, coûte ${price} or. Tous vos points vous sont rendus.` : 'Avant le niveau 10, changer d’avis ne coûte rien. Tous vos points vous sont rendus.'),
      here ? game.player.gold < price ? h('p', { class: 'note' }, 'Votre bourse est trop légère.') : null : h('p', { class: 'note' }, 'Cela se fait près d’un feu, ou d’un aubergiste.'),
      h('div', { class: 'difficulty' }, PATHS.map(one => h('button', { type: 'button', 'data-act': 'way-change', 'data-id': one.id, disabled: !canForget(game), class: one === path ? 'active' : '', style: `--way:${one.tint}` }, h('strong', {}, one === path ? `${one.name}, à neuf` : one.name), h('small', {}, one.tag))))];
  }
  function panel(game, tab, picked) {
    const path = pathOf(game), trees = treeLeft(game), gifts = giftsLeft(game);
    const tabs = [['tree', `Arbre${trees ? ` (${trees} à placer)` : ''}`], ['gifts', `Affinités${gifts ? ` (${gifts} à placer)` : ''}`], ['change', 'Changer de voie']];
    return [modalHeader(`Voie — ${path.name}`, true, renderPathSigil(h, path.id)),
      h('p', { class: 'muted' }, h('strong', { class: 'gold' }, path.gauge.name + '. '), path.gauge.text),
      h('div', { class: 'tabs', role: 'group', 'aria-label': 'Rubriques' }, tabs.map(([id, label]) => button(label, 'way-tab', { 'data-id': id, 'aria-pressed': String(id === tab), class: id === tab ? 'active' : '' })), trees || gifts ? button('Répartir pour moi', 'way-advise') : null),
      { tree, gifts: affinities, change }[tab](game, picked)];
  }
  return { picker, panel, chip, wheel, facts };
}
export { ELEMENT_IDS };
