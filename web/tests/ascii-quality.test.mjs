import test from 'node:test';
import assert from 'node:assert/strict';
import { createRefinementPrompt, createRequest, extractMessage } from '../tools/ascii-client.mjs';
import { ART_CASES, checkAscii, unwrapOuterAsciiFence } from '../tools/ascii-quality.mjs';

test('ASCII validation preserves alignment and normalizes Windows line endings', () => {
  const result = checkAscii(' @\r\n/|\r\n');
  assert.equal(result.ok, true); assert.equal(result.width, 2); assert.equal(result.height, 2);
  assert.deepEqual(result.lines, [' @', '/|']);
});
test('Unicode, control codes, tabs, Markdown wrappers and empty art are refused', () => {
  for (const value of ['\u2588', '\u001b[31m@', '\t@', '```\n@\n```', '   \n   ']) assert.equal(checkAscii(value).ok, false);
});
test('oversized assets are refused without truncating their silhouettes', () => {
  assert.equal(checkAscii('x'.repeat(66), ART_CASES.forest).ok, false);
  assert.equal(checkAscii(Array(28).fill('@').join('\n'), ART_CASES.forest).ok, false);
  assert.equal(checkAscii('x'.repeat(65), ART_CASES.forest).ok, true);
});
test('LM Studio uses its OpenAI-compatible endpoint and message format', () => {
  const request = createRequest({
    provider: 'lmstudio',
    baseUrl: 'http://127.0.0.1:1234/',
    model: 'org/ascii-model',
    prompt: 'Draw',
  });
  assert.equal(request.endpoint, 'http://127.0.0.1:1234/v1/chat/completions');
  assert.equal(request.body.model, 'org/ascii-model');
  assert.equal(request.body.stream, false);
  assert.equal(request.body.reasoning_effort, 'none');
  assert.equal(request.body.chat_template_kwargs.enable_thinking, false);
  assert.equal(request.body.messages[1].content, 'Draw');
  assert.deepEqual(
    extractMessage({
      choices: [{ message: { content: ' @\n/|' }, finish_reason: 'stop' }],
      usage: { prompt_tokens: 4, completion_tokens: 5 },
    }, 'lmstudio'),
    {
      content: ' @\n/|',
      durationMs: null,
      usage: { prompt_tokens: 4, completion_tokens: 5 },
      finishReason: 'stop',
    },
  );
});
test('provider errors are rejected instead of stored as artworks', () => {
  assert.throws(
    () => extractMessage({ error: { message: 'model not found' } }, 'lmstudio'),
    /model not found/,
  );
  assert.throws(() => extractMessage({ choices: [] }, 'lmstudio'), /pas renvoye/);
});
test('one trained outer text fence is removed while malformed fences are refused', () => {
  const wrapped = unwrapOuterAsciiFence('```text\r\n @\r\n/|\r\n```');
  assert.equal(wrapped.wrapperRemoved, true);
  assert.equal(wrapped.text, ' @\n/|');
  assert.equal(checkAscii(wrapped.text).ok, true);

  const malformed = unwrapOuterAsciiFence('```text\n @\n/|');
  assert.equal(malformed.wrapperRemoved, false);
  assert.equal(checkAscii(malformed.text).ok, false);
});
test('a refinement request preserves the rough artwork and explicit limits', () => {
  const prompt = createRefinementPrompt({
    prompt: 'a wolf',
    artwork: ' /\\\n/__\\',
    maxWidth: 40,
    maxHeight: 20,
  });
  assert.match(prompt, /a wolf/);
  assert.match(prompt, /40 columns/);
  assert.ok(prompt.includes('<rough-artwork>\n /\\\n/__\\\n</rough-artwork>'));
});
