export function unwrapOuterAsciiFence(text) {
  const normalized = text.replaceAll('\r\n', '\n');
  const lines = normalized.split('\n');
  const first = lines.findIndex(line => line.trim() !== '');
  let last = lines.length - 1;
  while (last > first && lines[last].trim() === '') last -= 1;

  const opens = first >= 0 && /^```(?:text)?$/i.test(lines[first].trim());
  const closes = last > first && /^```(?:text)?$/i.test(lines[last].trim());
  if (!opens || !closes) return { text: normalized, wrapperRemoved: false };
  return {
    text: lines.slice(first + 1, last).join('\n'),
    wrapperRemoved: true,
  };
}

export function checkAscii(text, { maxWidth = 96, maxHeight = 48 } = {}) {
  const normalized = text.replaceAll('\r\n', '\n').replace(/\n$/, '');
  const lines = normalized.split('\n');
  const width = Math.max(...lines.map(line => line.length));
  const errors = [];
  if (!normalized.trim()) errors.push('Le dessin est vide.');
  if (/[^ -~\n]/.test(normalized)) errors.push('La sortie contient des caracteres non ASCII ou des controles.');
  if (/^```(?:text)?\s*$/im.test(normalized)) errors.push('Retirer les balises Markdown : fournir uniquement le dessin brut.');
  if (width > maxWidth) errors.push('Largeur ' + width + ' superieure a ' + maxWidth + '.');
  if (lines.length > maxHeight) errors.push('Hauteur ' + lines.length + ' superieure a ' + maxHeight + '.');
  return { ok: errors.length === 0, width, height: lines.length, errors,
    lines: errors.length ? [] : lines.map(line => line.padEnd(width, ' ')) };
}

export const ART_CASES = {
  wolf: { maxWidth: 64, maxHeight: 28, maxTokens: 500, prompt: 'a full body wolf in side view' },
  keeper: { maxWidth: 48, maxHeight: 26, maxTokens: 500, prompt: 'a village firekeeper holding a lantern and staff' },
  abbey: { maxWidth: 96, maxHeight: 40, maxTokens: 800, prompt: 'a ruined gothic abbey' },
  forest: { maxWidth: 65, maxHeight: 27, maxTokens: 600, prompt: 'a top-down forest clearing with a path and shrine' },
};
