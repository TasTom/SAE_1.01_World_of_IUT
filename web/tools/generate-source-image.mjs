import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const cases = {
  traveler: {
    width: 768, height: 640, asciiWidth: 100, asciiHeight: 42,
    subject: 'Portrait of one young adult androgynous traveler of Valombre, chest-up three-quarter view. A distinctive calm weathered human face with short dark hair, bright attentive eyes and a small scar on one eyebrow. A deep blue-grey hood frames the face without hiding it. A worn blue wool traveling cloak fastened by a large simple copper clasp, a diagonal brown leather satchel strap and a linen collar. One plain sheathed sword hilt appears beside the shoulder. No armor, no crown and no staff, an ordinary resourceful traveler without a profession or class uniform. Face, hood, clasp and strap are large separate brightly lit shapes. Entire hood and both shoulders inside the frame with generous black margins.',
  },
  smith: {
    width: 768, height: 640, asciiWidth: 120, asciiHeight: 50,
    subject: 'Portrait of Orren the village blacksmith, a broad-shouldered adult man in his forties, chest-up three-quarter view. Thick short copper-red beard and short swept-back copper hair, square face, strong brow, kind determined eyes and a few soot marks. Worn dark brown leather apron with broad stitched seams and brass rivets over an ivory linen shirt with rolled sleeves. One large gloved hand holds an iron forging hammer upright beside his face, its square metal head fully visible. Face, beard, apron and hammer have clearly separated silhouettes and bright broad highlights. No helmet, no hood, no bell, no armor. Complete head, shoulders and hammer fit inside the frame with generous black margins.',
  },
  healer: {
    width: 768, height: 640, asciiWidth: 120, asciiHeight: 50,
    subject: 'Portrait of Lys the village herbalist, an adult woman in her thirties, chest-up three-quarter view. A warm attentive human face with freckles and two long thick brown braids, green eyes, a pale linen collar under a moss-green wool overdress with embroidered leaf shapes. One raised hand holds a large clear glass vial with luminous pale mint liquid beside her face; a small tied bundle of broad moonleaf herbs is visible in the other hand. Face, two braids, glass vial and leaves are distinct brightly lit large shapes. No hood, no hat, no staff and no lantern. Entire head, shoulders, vial and herbs fit inside the frame with generous black margins.',
  },
  wolf: {
    width: 768, height: 512, asciiWidth: 64, asciiHeight: 28,
    subject: 'One grey wolf, entire body in strict side profile facing left. Long canine muzzle, two pointed ears, four separate legs, bushy tail. Standing alert. The complete animal fits inside the frame with generous empty margins.',
  },
  keeper: {
    width: 768, height: 640, asciiWidth: 64, asciiHeight: 28,
    subject: 'Portrait of Mira, an elderly woman who tends the village fire. Chest-up view, three-quarter angle, weathered face under a dark green hood, silver hair and kind determined eyes. Her raised hand holds a large bright amber lantern beside her face. A wooden staff is visible on the opposite side. Distinct lit face, hood, hand and lantern, all contained within the frame with empty margins.',
  },
  abbey: {
    width: 1024, height: 768, asciiWidth: 96, asciiHeight: 40,
    subject: 'A single ruined gothic abbey seen from the front, dark fantasy architecture. Broken bell tower on the left, a large rose window, pointed entrance arch, crumbling pale stone buttresses on the right. Clearly separated architectural masses, complete silhouette inside the frame, very sparse ground rubble.',
  },
  forest: {
    width: 768, height: 640, asciiWidth: 65, asciiHeight: 27,
    subject: 'A flat cartographic plan of a forest clearing, camera pointing straight vertically down at the ground. Only the tops of tree crowns are visible as irregular leaf rosettes: trunks and the sides of trees are completely hidden by the canopy. A narrow pale winding path enters from the bottom left and reaches a circular stone altar seen as concentric circles near the upper right. Three asymmetric groups of tree crowns frame the dark open clearing. The altar has no visible side walls. Clear walkable ground and empty space.',
  },
  nelle: {
    width: 768, height: 640, asciiWidth: 120, asciiHeight: 50,
    subject: 'A single chest-up portrait of Nelle, the middle-aged woman who guards the marsh sluices. Three-quarter view, a determined weathered face, a long pale braid, a broad flat woven reed hat fully visible, a moss-green rain coat and thick rope across one shoulder. Her gloved hand raises one large iron sluice key beside her face. The key has a clear circular bow, thick shaft and large square teeth. Bright face, hat brim, braid and key are distinct large shapes. Entire hat and key fit inside the frame with wide black margins. No hood and no lantern.',
  },
  doran: {
    width: 768, height: 640, asciiWidth: 120, asciiHeight: 50,
    subject: 'A single chest-up portrait of Doran, an elderly burly mountain bell keeper. Three-quarter view, broad bald head, heavy grey eyebrows, short square silver beard, a soot-marked face and a worn dark leather apron over a simple tunic. One hand raises a large weathered bronze handbell beside his face. The flared bell has a thick chipped rim and a visible clapper beneath it. Face, beard, hand and bell are clearly separated, brightly lit large shapes. The entire bell and head fit inside the frame with wide black margins. No helmet, no hood and no lantern.',
  },
  leech: {
    width: 768, height: 512, asciiWidth: 100, asciiHeight: 34,
    subject: 'One giant marsh leech, entire creature shown alone in a strong side-three-quarter view. A thick muscular limbless segmented worm body curves into a broad S, with a tapering rear sucker on the right. On the left its raised front opens into one round suction mouth, a large clearly defined circular rosette with blunt ivory ridges. Wet moss-green and pale olive segmented hide, bright broad bands of highlights along the back. Distinct round mouth, thick curved body and tapering tail. No legs, no wings, no external eyes, no blood. The entire body fits inside the frame with wide empty black margins.',
  },
  colossus: {
    width: 768, height: 640, asciiWidth: 100, asciiHeight: 42,
    subject: 'One enormous ancient mining colossus, complete standing humanoid figure seen from the front. Built from broad blocks of pale weathered granite and heavy riveted bronze joints. Broad square shoulders, two massive separated arms with closed stone fists, two thick separated legs and huge feet. A small smooth sealed bronze head with no visible ears. Its chest contains one large cracked circular bell resonator, clearly distinct from the blocky torso. Strong monumental silhouette, broad ivory lit planes, copper joints and a dark round chest cavity. Entire head, both hands and both feet are fully inside the frame with wide black margins. No weapon, no scenery and no letters.',
  },
  sentinel: {
    width: 768, height: 768, asciiWidth: 100, asciiHeight: 50,
    subject: 'One ancient hollow knight called the Guardian of Cinder, complete standing armored figure in a readable frontal three-quarter view. Tall pointed gothic closed helmet with a narrow amber visor, broad angular silver pauldrons, ribbed pale iron breastplate surrounding one glowing amber ember in the sternum, articulated arms and two separate armored legs. One hand holds a large kite shield beside the body, the other rests a long sword pointing down. Pale silver plate armor, dark slate joints, restrained bronze trim and ivory highlights. Strong continuous readable silhouette and large separate armor plates. Both feet, helmet tip, complete shield and sword fully inside the frame with generous black margins. Pure black background, no floor, no scenery, no text, no letters.',
  },
};
const styles = {
  flat: 'Hand-painted woodcut-inspired illustration, broad flat color shapes, crisp edges, strong readable silhouette, restrained silver, moss green and amber palette. Bright subject clearly separated from a perfectly flat pure black background. Minimal small texture, clear midtones, no mist.',
  carved: 'Dramatic dark fantasy woodcut illustration with a limited palette of luminous ivory, weathered silver, moss green and warm amber. Strong chiaroscuro: broad pale highlights alternating with deep black shadow shapes. Distinct carved bands of texture large enough to remain visible in a small thumbnail. Crisp outlines, strong readable silhouette. The subject is well lit against a completely flat pure black background. No fog, no soft focus, no low-contrast grey wash.',
  map: 'Two-dimensional dark fantasy cartographic ink drawing. Strict orthographic plan view, all horizontal surfaces seen from directly above. Pale stone circles, moss-green circular foliage and a warm ivory narrow path on pure black ground. Crisp high-contrast shapes and large readable features. Flat map symbols without labels, zero perspective, zero isometric depth. No tree trunks, no horizon, no side walls.',
};
const args = process.argv.slice(2);
const option = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const caseId = option('--case', 'wolf');
const seed = Number(option('--seed', '123'));
const baseUrl = option('--base-url', 'http://127.0.0.1:8188');
const style = option('--style', 'flat');
const spec = cases[caseId];
const base = resolve(dirname(fileURLToPath(import.meta.url)), '../artifacts/image-ascii-tests', caseId + '-' + Date.now());

if (args.includes('--help')) {
  console.log('Usage: node web/tools/generate-source-image.mjs --case ' + Object.keys(cases).join('|') + ' [--style flat|carved|map] [--seed 123] [--base-url http://127.0.0.1:8188]');
  console.log('Uses the installed FLUX.2 Klein 4B FP8 model in ComfyUI. No automatic download or game asset replacement.');
} else if (!spec || !Object.hasOwn(styles, style) || !Number.isSafeInteger(seed) || seed < 0 || !['127.0.0.1', 'localhost', '[::1]'].includes(new URL(baseUrl).hostname)) {
  console.error('Cas, graine ou serveur local invalide. Utiliser --help.');
  process.exitCode = 1;
} else {
  try {
    const workflow = JSON.parse(await readFile(new URL('./workflows/flux2-klein-source.api.json', import.meta.url), 'utf8'));
    const prompt = [
      'Dark fantasy bestiary and environment illustration for a character-based game.',
      spec.subject,
      styles[style],
      'No text, no letters, no typography, no watermark, no frame. Draw an ordinary illustration; characters will be added in a later conversion step.',
    ].join(' ');
    workflow['4'].inputs.text = prompt;
    workflow['6'].inputs.width = spec.width;
    workflow['6'].inputs.height = spec.height;
    workflow['7'].inputs.noise_seed = seed;
    workflow['9'].inputs.width = spec.width;
    workflow['9'].inputs.height = spec.height;
    workflow['13'].inputs.filename_prefix = 'vaeloria-' + caseId + '-' + seed;
    await mkdir(base, { recursive: true });
    await writeFile(resolve(base, 'workflow.api.json'), JSON.stringify(workflow, null, 2) + '\n');

    async function request(path, body) {
      const response = await fetch(baseUrl.replace(/\/$/, '') + path, {
        ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
        signal: AbortSignal.timeout(30_000),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(JSON.stringify(data));
      return data;
    }
    const startedAt = Date.now();
    const queued = await request('/prompt', { prompt: workflow });
    console.log('ComfyUI: ' + queued.prompt_id + '\nSortie: ' + base);
    let result;
    while (Date.now() - startedAt < 600_000) {
      const history = await request('/history/' + encodeURIComponent(queued.prompt_id));
      result = history[queued.prompt_id];
      if (result?.status?.status_str === 'error') throw new Error(JSON.stringify(result.status.messages));
      if (result?.status?.completed) break;
      await new Promise(done => setTimeout(done, 2000));
    }
    if (!result?.status?.completed) throw new Error('Delai de dix minutes atteint. La tache ComfyUI peut encore etre en cours.');
    const output = result.outputs['13']?.images?.[0];
    if (!output) throw new Error('Aucune image dans le resultat ComfyUI.');
    const query = new URLSearchParams(output);
    const response = await fetch(baseUrl.replace(/\/$/, '') + '/view?' + query, { signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error('Image ComfyUI HTTP ' + response.status);
    await writeFile(resolve(base, 'source.png'), new Uint8Array(await response.arrayBuffer()));
    await writeFile(resolve(base, 'report.json'), JSON.stringify({
      case: caseId, style, generatedAt: new Date().toISOString(), provider: 'ComfyUI local',
      model: workflow['1'].inputs.unet_name, textEncoder: workflow['2'].inputs.clip_name,
      promptId: queued.prompt_id, seed, prompt, width: spec.width, height: spec.height,
      intendedAsciiSize: [spec.asciiWidth, spec.asciiHeight], durationMs: Date.now() - startedAt,
      visualReview: 'pending', approvedForGame: false, output,
    }, null, 2) + '\n');
    console.log('Image generee: ' + resolve(base, 'source.png'));
    console.log('Illustration source uniquement : conversion ASCII et validation visuelle encore necessaires.');
  } catch (error) {
    console.error('Generation ComfyUI impossible: ' + error.message);
    process.exitCode = 1;
  }
}
