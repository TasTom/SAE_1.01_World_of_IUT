// Consistent keyboard and controller-like navigation across modal dialogs.
export function nextTabIndex(current, length, delta) {
  if (!length || length < 1) return -1;
  const base = current < 0 ? 0 : current;
  return (base + delta + length) % length;
}

export function handleModalKey(event, { modal, overlay, hasFitting, act }) {
  if (!modal?.open || event.repeat) return false;
  const key = event.key;
  const active = document.activeElement;

  // Escape steps out of try-on preview before closing the inventory modal.
  if (key === 'Escape' && overlay === 'inventory' && hasFitting) {
    event.preventDefault();
    act('try-on', {});
    return true;
  }

  // Left/Right navigates segmented tabs & turntables seamlessly.
  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    const bar = active?.closest('.tabs, .turntable, .codex-replay, .pref-group');
    if (bar && modal.contains(bar)) {
      const buttons = [...bar.querySelectorAll('button:not(:disabled)')];
      const idx = buttons.indexOf(active);
      if (idx >= 0 && buttons.length > 1) {
        const next = buttons[nextTabIndex(idx, buttons.length, key === 'ArrowRight' ? 1 : -1)];
        event.preventDefault();
        next.focus({ preventScroll: true });
        if (bar.classList.contains('tabs')) next.click();
        return true;
      }
    }
  }

  // Up/Down cycles vertically inside dialog choice lists and way pickers.
  if (key === 'ArrowUp' || key === 'ArrowDown') {
    const list = active?.closest('.choices, .way-list');
    if (list && modal.contains(list)) {
      const buttons = [...list.querySelectorAll('button:not(:disabled)')];
      const idx = buttons.indexOf(active);
      if (idx >= 0 && buttons.length > 1) {
        const next = buttons[nextTabIndex(idx, buttons.length, key === 'ArrowDown' ? 1 : -1)];
        event.preventDefault();
        next.focus({ preventScroll: true });
        return true;
      }
    }
  }

  return false;
}
