// Tabbed Quest Journal panel with live counters and local objective pin.
export const JOURNAL_TABS = [
  ['active', 'En cours'],
  ['errands', 'Services'],
  ['fires', 'Les feux'],
  ['dungeons', 'Donjons'],
  ['log', 'Souvenirs'],
];

export function journalCounts({ activeErrands, completedErrands, completedFires, visitedLairs, logCount }) {
  return {
    active: 1 + activeErrands.length,
    errands: activeErrands.length,
    fires: completedFires,
    dungeons: visitedLairs.length,
    log: logCount,
    completedErrands,
  };
}

export function journalPanel({
  h, button, modalHeader, tab = 'active', game, quest, errands, roads,
  completedFires, regions, epilogueOpen, epilogueRegions, outlandsOpen, farRegions,
  thirdOpen, thirdTitle, thirdRegions, visitedLairs, questSection, lairStep,
  trackedId = null,
}) {
  const counts = journalCounts({
    activeErrands: errands,
    completedErrands: game.townQuests.completed.length,
    completedFires,
    visitedLairs,
    logCount: game.log.length,
  });
  const activeTab = JOURNAL_TABS.some(([id]) => id === tab) ? tab : 'active';
  const pinBtn = (id, label = 'Suivre') => {
    const pinned = trackedId === id;
    return button(pinned ? '★ Suivie' : '☆ ' + label, 'journal-pin', {
      'data-id': pinned ? '' : id,
      class: 'pin-btn' + (pinned ? ' active' : ''),
      'aria-pressed': String(pinned),
    });
  };
  const stepLine = (ok, text) => h('p', { class: ok ? 'quest-step done' : 'quest-step' }, (ok ? '● ' : '○ ') + text);

  const tabLabel = (id, name) => {
    if (id === 'fires') return `${name} (${counts.fires}/8)`;
    if (id === 'errands') return `${name} (${counts.errands})`;
    if (id === 'dungeons') return `${name} (${counts.dungeons})`;
    if (id === 'log') return `${name} (${counts.log})`;
    return name;
  };

  let body;
  if (activeTab === 'errands') {
    body = [
      h('p', { class: 'muted' }, `${counts.completedErrands} service${counts.completedErrands > 1 ? 's' : ''} déjà rendu${counts.completedErrands > 1 ? 's' : ''}. Un « ! » signale un habitant qui a besoin d’aide.`),
      errands.length
        ? h('div', { class: 'quest-list' }, errands.map(({ quest: errand, status }) => h('article', { class: 'deed quest-card' + (status.ready ? ' done' : '') },
          h('div', { class: 'deed-title' }, h('strong', {}, errand.name), pinBtn('errand:' + errand.id)),
          errand.reminder ? h('p', { class: 'muted' }, errand.reminder) : null,
          status.requirements.map(([label, ok]) => stepLine(ok, label)))))
        : h('p', { class: 'empty-note muted' }, 'Aucun service en cours pour le moment.'),
    ];
  } else if (activeTab === 'fires') {
    body = [
      h('h3', {}, `Les huit feux — ${completedFires}/8`),
      ...regions.map(questSection),
      ...(epilogueOpen ? [
        h('h3', {}, 'Le neuvième chemin — La pierre qui attend'),
        h('p', { class: 'muted' }, 'Au Carrefour des Veilleurs, une porte s’ouvre quand les huit feux brûlent.'),
        ...epilogueRegions.map(questSection),
      ] : []),
      ...(outlandsOpen ? [
        h('h3', {}, 'Les Confins — au-delà de Ventepierre'),
        h('p', { class: 'muted' }, 'La passe s’ouvre au sud de Ventepierre, au bout du chemin.'),
        ...farRegions.map(questSection),
      ] : []),
      ...(thirdOpen ? [
        h('h3', {}, `${thirdTitle} — derrière la première plage`),
        h('p', { class: 'muted' }, 'Un sentier contourne la colline, au nord de la plage. Presque personne ne l’a pris.'),
        ...thirdRegions.map(questSection),
      ] : []),
    ];
  } else if (activeTab === 'dungeons') {
    body = visitedLairs.length
      ? h('div', { class: 'quest-list' }, visitedLairs.map(([region, lair]) => {
        const won = game.defeated.includes(lair.id + '.boss');
        return h('article', { class: 'deed quest-card' + (won ? ' done' : '') },
          h('div', { class: 'deed-title' }, h('strong', {}, `${lair.name} — ${region.name}`), h('span', { class: won ? 'green' : 'gold' }, won ? '● Vaincu' : '○ En cours')),
          h('p', { class: 'muted' }, won ? 'Gardien vaincu.' : lairStep(lair, game)));
      }))
      : h('p', { class: 'empty-note muted' }, 'Aucun donjon encore exploré.');
  } else if (activeTab === 'log') {
    body = game.log.length
      ? h('div', { class: 'quest-log' }, [...game.log].reverse().map(t => h('p', { class: 'muted' }, '> ' + t)))
      : h('p', { class: 'empty-note muted' }, 'Votre voyage ne fait que commencer.');
  } else {
    body = [
      h('article', { class: 'deed quest-card done' },
        h('div', { class: 'deed-title' }, h('strong', {}, quest.title), pinBtn('main')),
        h('p', {}, quest.text),
        h('div', { class: 'quest-steps' },
          stepLine(!!game.flags.metMira, 'Rencontrer Mira'),
          stepLine(!!game.bag.key, 'Éveiller le sanctuaire des racines'),
          stepLine(!!game.bag.ember, 'Retrouver la Braise de l’Aube'),
          stepLine(!!game.flags.ending, 'Rallumer le feu de Clairval'))),
      h('article', { class: 'deed quest-card' + (game.flags.herbsReturned ? ' done' : '') },
        h('div', { class: 'deed-title' }, h('strong', {}, 'Les remèdes de Lys'), h('span', { class: 'muted' }, game.flags.herbsReturned ? '● Terminée' : game.flags.herbsAccepted ? '● En cours' : '○ À découvrir')),
        h('p', { class: 'muted' }, game.flags.herbsReturned ? 'Les remèdes sont prêts. Lys vous remercie.' : game.flags.herbsAccepted ? `Feuilles de lune : ${game.bag.moonleaf || 0}/3. Revenez ensuite voir Lys.` : 'Parlez à Lys, au sud-est de Clairval.')),
      ...(errands.length ? [
        h('h3', {}, `Services actifs — ${errands.length}`),
        h('div', { class: 'quest-list' }, errands.map(({ quest: errand, status }) => h('article', { class: 'deed quest-card' + (status.ready ? ' done' : '') },
          h('div', { class: 'deed-title' }, h('strong', {}, errand.name), pinBtn('errand:' + errand.id)),
          errand.reminder ? h('p', { class: 'muted' }, errand.reminder) : null,
          status.requirements.map(([label, ok]) => stepLine(ok, label))))),
      ] : []),
      ...(roads.length ? [
        h('h3', {}, 'Grandes routes'),
        h('div', { class: 'quest-list' }, roads.map(road => h('article', { class: 'deed quest-card' },
          h('div', { class: 'deed-title' }, h('strong', {}, road.name), h('span', { class: 'muted' }, `Étape ${road.step}/${road.of}`)),
          h('p', { class: 'muted' }, 'On vous attend : ' + road.where)))),
      ] : []),
    ];
  }

  return [
    modalHeader('Journal des quêtes'),
    h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Sections du journal' },
      JOURNAL_TABS.map(([id, name]) => button(tabLabel(id, name), 'journal-tab', {
        'data-id': id,
        role: 'tab',
        'aria-selected': String(activeTab === id),
        class: activeTab === id ? 'active' : '',
      }))),
    h('div', { class: 'tab-panel', role: 'tabpanel' }, body),
  ];
}
