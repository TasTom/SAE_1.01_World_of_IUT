export const SYSTEM_PROMPT = 'Make ASCII art';

export const PROVIDERS = {
  lmstudio: {
    label: 'LM Studio',
    defaultBaseUrl: 'http://127.0.0.1:1234',
    path: '/v1/chat/completions',
  },
  ollama: {
    label: 'Ollama',
    defaultBaseUrl: 'http://127.0.0.1:11434',
    path: '/api/chat',
  },
};

export function createRequest({ provider, baseUrl, model, prompt, seed = 123, maxTokens = 2048 }) {
  const selected = PROVIDERS[provider];
  if (!selected) throw new Error('Fournisseur inconnu: ' + provider);

  const endpoint = String(baseUrl || selected.defaultBaseUrl).replace(/\/+$/, '') + selected.path;
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: prompt },
  ];
  const body = provider === 'lmstudio'
    ? {
        model,
        messages,
        temperature: 0.5,
        seed,
        max_tokens: maxTokens,
        reasoning_effort: 'none',
        chat_template_kwargs: { enable_thinking: false },
        stream: false,
      }
    : {
        model,
        messages,
        stream: false,
        think: false,
        options: { temperature: 0.5, seed, num_ctx: 8192, num_predict: maxTokens },
      };

  return { endpoint, body };
}

export function createRefinementPrompt({ prompt, artwork, maxWidth, maxHeight }) {
  return [
    'Redraw and improve the rough ASCII artwork below.',
    'Subject: ' + prompt + '.',
    'Keep the subject recognizable and return exactly one artwork in a text code block.',
    'Use spaces and printable ASCII only, with no explanation, labels, Unicode or Markdown prose.',
    'Hard limits: at most ' + maxWidth + ' columns and ' + maxHeight + ' rows.',
    '<rough-artwork>',
    artwork,
    '</rough-artwork>',
  ].join('\n');
}

function normalizeContent(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return null;
  const text = content
    .filter(part => part?.type === 'text' && typeof part.text === 'string')
    .map(part => part.text)
    .join('');
  return text || null;
}

export function extractMessage(body, provider) {
  if (body?.error) throw new Error(String(body.error.message || body.error));

  const choice = body?.choices?.[0];
  const content = provider === 'lmstudio'
    ? normalizeContent(choice?.message?.content)
    : normalizeContent(body?.message?.content);
  if (content === null) throw new Error('Le modele n a pas renvoye de dessin texte.');

  const durationMs = provider === 'ollama'
    ? Math.round((body.total_duration || 0) / 1_000_000)
    : null;
  const usage = body?.usage || null;
  const finishReason = provider === 'lmstudio'
    ? (choice?.finish_reason || null)
    : (body?.done_reason || null);
  return { content, durationMs, usage, finishReason };
}
