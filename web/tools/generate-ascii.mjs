import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRefinementPrompt, createRequest, extractMessage, PROVIDERS } from './ascii-client.mjs';
import { ART_CASES, checkAscii, unwrapOuterAsciiFence } from './ascii-quality.mjs';

const args = process.argv.slice(2);
const help = [
  'Usage: node web/tools/generate-ascii.mjs --model <installed-model-id> --case wolf|keeper|abbey|forest',
  'Options: --provider lmstudio|ollama (default: lmstudio), --base-url <url>, --timeout-ms <ms>',
  '         --input <existing-ascii.txt> to refine an existing sketch',
].join('\n');

function value(key) {
  return args.includes(key) ? args[args.indexOf(key) + 1] : undefined;
}

if (args.includes('--help')) {
  console.log(help);
  console.log('Local model server only. No automatic download. Outputs: web/artifacts/ascii-tests/.');
} else {
  const provider = value('--provider') || 'lmstudio';
  const model = value('--model') || '';
  const baseUrl = value('--base-url') || PROVIDERS[provider]?.defaultBaseUrl;
  const timeoutMs = Number(value('--timeout-ms') || 300_000);
  const caseId = value('--case') || '';
  const inputPath = value('--input');
  const spec = Object.hasOwn(ART_CASES, caseId) ? ART_CASES[caseId] : null;
  if (!Object.hasOwn(PROVIDERS, provider) || !baseUrl || !Number.isFinite(timeoutMs) || timeoutMs <= 0 || !model || !spec) {
    console.error(help);
    process.exitCode = 1;
  }
  else {
    try {
      const inputFile = inputPath ? resolve(inputPath) : null;
      const inputArtwork = inputFile
        ? unwrapOuterAsciiFence(await readFile(inputFile, 'utf8')).text
        : null;
      if (inputArtwork !== null) {
        const inputCheck = checkAscii(inputArtwork, spec);
        if (!inputCheck.ok) {
          throw new Error('Le dessin de reference ne respecte pas les limites: ' + inputCheck.errors.join(' '));
        }
      }
      const prompt = inputArtwork === null
        ? spec.prompt
        : createRefinementPrompt({
            prompt: spec.prompt,
            artwork: inputArtwork,
            maxWidth: spec.maxWidth,
            maxHeight: spec.maxHeight,
          });
      const request = createRequest({
        provider,
        baseUrl,
        model,
        prompt,
        maxTokens: spec.maxTokens,
      });
      const startedAt = performance.now();
      const response = await fetch(request.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(timeoutMs),
        body: JSON.stringify(request.body),
      });
      const body = await response.json();
      if (!response.ok) {
        const detail = body?.error?.message || body?.error || response.statusText;
        throw new Error(PROVIDERS[provider].label + ' HTTP ' + response.status + ': ' + detail);
      }
      const message = extractMessage(body, provider);
      const artwork = unwrapOuterAsciiFence(message.content);
      const wallDurationMs = Math.round(performance.now() - startedAt);
      const report = {
        provider,
        endpoint: request.endpoint,
        model,
        case: caseId,
        refinedFrom: inputFile,
        refinement: inputArtwork !== null,
        generatedAt: new Date().toISOString(),
        seed: 123,
        durationMs: message.durationMs ?? wallDurationMs,
        wallDurationMs,
        requestedMaxTokens: spec.maxTokens,
        outputTokens: message.usage?.completion_tokens ?? body.eval_count ?? null,
        usage: message.usage,
        finishReason: message.finishReason,
        wrapperRemoved: artwork.wrapperRemoved,
        visualReview: 'pending',
        approvedForGame: false,
      };
      Object.assign(report, checkAscii(artwork.text, spec));
      if (message.finishReason === 'length') {
        report.ok = false;
        report.lines = [];
        report.errors.push('La generation a atteint la limite de jetons ; le dessin peut etre incomplet.');
      }
      const base = resolve(dirname(fileURLToPath(import.meta.url)), '../artifacts/ascii-tests', 'model-' + model.replace(/[^a-zA-Z0-9._-]/g, '_'));
      await mkdir(base, { recursive: true });
      const name = caseId + '-' + Date.now();
      await writeFile(resolve(base, name + '.txt'), artwork.text, 'utf8');
      if (artwork.wrapperRemoved) {
        await writeFile(resolve(base, name + '.raw.txt'), message.content, 'utf8');
      }
      await writeFile(resolve(base, name + '.json'), JSON.stringify(report, null, 2), 'utf8');
      console.log((report.ok ? 'ASCII valide' : 'ASCII a corriger') + ' / ' + report.width + 'x' + report.height);
      for (const error of report.errors) console.error(error);
      console.log('Sortie: ' + resolve(base, name + '.txt'));
      console.log('La lisibilite, le style et la coloration demandent encore une verification visuelle.');
      if (!report.ok) process.exitCode = 1;
    } catch (error) {
      console.error('Generation locale impossible: ' + error.message);
      console.error('Verifier ' + PROVIDERS[provider]?.label + ' et son API locale avant de relancer. Aucun asset du jeu n a ete remplace.');
      process.exitCode = 1;
    }
  }
}
