import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const webRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const definitions = [
  { id: 'tree1', label: 'Arbre de Clairval', category: 'nature', tags: ['arbre', 'foret', 'valombre'], source: 'assets/real-assets/quaternius-scenery/nature/Tree1.fbx', renderDir: 'artifacts/real-assets/quaternius-scenery/tree1-prop-20261101', asciiManifest: 'artifacts/ascii-prop-tree1-20261101/manifest.json', pack: 'Nature Pack Essentials vol.3 - Dec 2016', suggestedScale: .28 },
  { id: 'bush2', label: 'Buisson dense', category: 'nature', tags: ['buisson', 'foret', 'sous-bois'], source: 'assets/real-assets/quaternius-scenery/nature/Bush2.fbx', renderDir: 'artifacts/real-assets/quaternius-scenery/bush2-prop-20261101', asciiManifest: 'artifacts/ascii-prop-bush2-20261101/manifest.json', pack: 'Nature Pack Essentials vol.3 - Dec 2016', suggestedScale: .2 },
  { id: 'rock1', label: 'Rocher moussu', category: 'nature', tags: ['rocher', 'montagne', 'ruine'], source: 'assets/real-assets/quaternius-scenery/nature/Rock1.fbx', renderDir: 'artifacts/real-assets/quaternius-scenery/rock1-prop-20261101', asciiManifest: 'artifacts/ascii-prop-rock1-20261101/manifest.json', pack: 'Nature Pack Essentials vol.3 - Dec 2016', suggestedScale: .18 },
  { id: 'well', label: 'Puits de village', category: 'prop', tags: ['puits', 'clairval', 'place'], source: 'assets/real-assets/quaternius-scenery/props/Well.fbx', renderDir: 'artifacts/real-assets/quaternius-scenery/well-prop-20261101', asciiManifest: 'artifacts/ascii-prop-well-20261101/manifest.json', pack: 'Farm Buildings - Sept 2018', suggestedScale: .24 },
  { id: 'fence', label: 'Barriere de bois', category: 'prop', tags: ['barriere', 'champ', 'route'], source: 'assets/real-assets/quaternius-scenery/props/Fence.fbx', renderDir: 'artifacts/real-assets/quaternius-scenery/fence-prop-20261101', asciiManifest: 'artifacts/ascii-prop-fence-20261101/manifest.json', pack: 'Farm Buildings - Sept 2018', suggestedScale: .25 },
  { id: 'chest', label: 'Coffre de bois', category: 'prop', tags: ['coffre', 'butin', 'donjon'], source: 'assets/real-assets/quaternius-scenery/props/Chest.fbx', renderDir: 'artifacts/real-assets/quaternius-scenery/chest-prop-20261101', asciiManifest: 'artifacts/ascii-prop-chest-20261101/manifest.json', pack: 'Updated Modular Dungeon - May 2019', suggestedScale: .17 },
  { id: 'torch', label: 'Torche de pierre', category: 'prop', tags: ['torche', 'abbaye', 'donjon', 'lumiere'], source: 'assets/real-assets/quaternius-scenery/props/Torch.fbx', renderDir: 'artifacts/real-assets/quaternius-scenery/torch-prop-20261101', asciiManifest: 'artifacts/ascii-prop-torch-20261101/manifest.json', pack: 'Updated Modular Dungeon - May 2019', suggestedScale: .16 },
  { id: 'column', label: 'Colonne de pierre', category: 'architecture', tags: ['colonne', 'abbaye', 'ruine'], source: 'assets/real-assets/quaternius-scenery/props/Column.fbx', renderDir: 'artifacts/real-assets/quaternius-scenery/column-prop-20261101', asciiManifest: 'artifacts/ascii-prop-column-20261101/manifest.json', pack: 'Updated Modular Dungeon - May 2019', suggestedScale: .2 },
  { id: 'arch', label: 'Arche de pierre', category: 'architecture', tags: ['arche', 'donjon', 'abbaye'], source: 'assets/real-assets/quaternius-scenery/props/Arch.fbx', renderDir: 'artifacts/real-assets/quaternius-scenery/arch-prop-padded-20261101', asciiManifest: 'artifacts/ascii-prop-arch-padded-20261101/manifest.json', pack: 'Updated Modular Dungeon - May 2019', suggestedScale: .26 },
  { id: 'grass-tuft', label: 'Touffe d herbe', category: 'ground', tags: ['herbe', 'sol', 'prairie'], source: 'assets/real-assets/vaeloria-ground/grass-tuft.glb', renderDir: 'artifacts/real-assets/vaeloria-ground/grass-tuft-prop-20261104', asciiManifest: 'artifacts/ascii-prop-grass-tuft-20261104/manifest.json', pack: 'Vaeloria handmade ground props', suggestedScale: .11 },
  { id: 'flower-cluster', label: 'Fleurs basses', category: 'ground', tags: ['fleur', 'sol', 'clairiere'], source: 'assets/real-assets/vaeloria-ground/flower-cluster.glb', renderDir: 'artifacts/real-assets/vaeloria-ground/flower-cluster-prop-20261104', asciiManifest: 'artifacts/ascii-prop-flower-cluster-20261104/manifest.json', pack: 'Vaeloria handmade ground props', suggestedScale: .115 },
  { id: 'mushroom-cluster', label: 'Champignons', category: 'ground', tags: ['champignon', 'sous-bois', 'crypte'], source: 'assets/real-assets/vaeloria-ground/mushroom-cluster.glb', renderDir: 'artifacts/real-assets/vaeloria-ground/mushroom-cluster-prop-20261104', asciiManifest: 'artifacts/ascii-prop-mushroom-cluster-20261104/manifest.json', pack: 'Vaeloria handmade ground props', suggestedScale: .12 },
  { id: 'old-stump', label: 'Souche moussue', category: 'ground', tags: ['souche', 'foret', 'ruine'], source: 'assets/real-assets/vaeloria-ground/old-stump.glb', renderDir: 'artifacts/real-assets/vaeloria-ground/old-stump-prop-20261104', asciiManifest: 'artifacts/ascii-prop-old-stump-20261104/manifest.json', pack: 'Vaeloria handmade ground props', suggestedScale: .145 },
  { id: 'barrel', label: 'Tonneau', category: 'furniture', tags: ['tonneau', 'atelier', 'taverne'], source: 'assets/real-assets/vaeloria-town/barrel.glb', renderDir: 'artifacts/real-assets/vaeloria-town/barrel-prop-20261104', asciiManifest: 'artifacts/ascii-prop-barrel-20261104/manifest.json', pack: 'Vaeloria handmade town furniture', suggestedScale: .13 },
  { id: 'crate', label: 'Caisse', category: 'furniture', tags: ['caisse', 'marche', 'reserve'], source: 'assets/real-assets/vaeloria-town/crate.glb', renderDir: 'artifacts/real-assets/vaeloria-town/crate-prop-20261104', asciiManifest: 'artifacts/ascii-prop-crate-20261104/manifest.json', pack: 'Vaeloria handmade town furniture', suggestedScale: .13 },
  { id: 'bench', label: 'Banc de bois', category: 'furniture', tags: ['banc', 'place', 'repos'], source: 'assets/real-assets/vaeloria-town/bench.glb', renderDir: 'artifacts/real-assets/vaeloria-town/bench-prop-20261104', asciiManifest: 'artifacts/ascii-prop-bench-20261104/manifest.json', pack: 'Vaeloria handmade town furniture', suggestedScale: .14 },
  { id: 'signpost', label: 'Panneau de bois', category: 'furniture', tags: ['panneau', 'carrefour', 'route'], source: 'assets/real-assets/vaeloria-town/signpost.glb', renderDir: 'artifacts/real-assets/vaeloria-town/signpost-prop-20261104', asciiManifest: 'artifacts/ascii-prop-signpost-20261104/manifest.json', pack: 'Vaeloria handmade town furniture', suggestedScale: .12 },
  { id: 'broken-wall', label: 'Mur brise', category: 'ruins', tags: ['mur', 'ruine', 'crypte'], source: 'assets/real-assets/vaeloria-ruins/broken-wall.glb', renderDir: 'artifacts/real-assets/vaeloria-ruins/broken-wall-prop-20261104', asciiManifest: 'artifacts/ascii-prop-broken-wall-20261104/manifest.json', pack: 'Vaeloria handmade ruin modules', suggestedScale: .28 },
  { id: 'ruined-corner', label: 'Angle de ruine', category: 'ruins', tags: ['angle', 'ruine', 'enceinte'], source: 'assets/real-assets/vaeloria-ruins/ruined-corner.glb', renderDir: 'artifacts/real-assets/vaeloria-ruins/ruined-corner-prop-20261104', asciiManifest: 'artifacts/ascii-prop-ruined-corner-20261104/manifest.json', pack: 'Vaeloria handmade ruin modules', suggestedScale: .27 },
  { id: 'broken-arch', label: 'Arche effondree', category: 'ruins', tags: ['arche', 'porte', 'sanctuaire'], source: 'assets/real-assets/vaeloria-ruins/broken-arch.glb', renderDir: 'artifacts/real-assets/vaeloria-ruins/broken-arch-prop-20261104', asciiManifest: 'artifacts/ascii-prop-broken-arch-20261104/manifest.json', pack: 'Vaeloria handmade ruin modules', suggestedScale: .28 },
  { id: 'rubble-pile', label: 'Gravats', category: 'ruins', tags: ['gravats', 'pierres', 'ruine'], source: 'assets/real-assets/vaeloria-ruins/rubble-pile.glb', renderDir: 'artifacts/real-assets/vaeloria-ruins/rubble-pile-prop-20261104', asciiManifest: 'artifacts/ascii-prop-rubble-pile-20261104/manifest.json', pack: 'Vaeloria handmade ruin modules', suggestedScale: .13 },
  { id: 'plank-bridge', label: 'Passerelle de bois', category: 'bridge', tags: ['pont', 'bois', 'ponton'], source: 'assets/real-assets/vaeloria-bridges/plank-bridge.glb', renderDir: 'artifacts/real-assets/vaeloria-bridges/plank-bridge-prop-20261104', asciiManifest: 'artifacts/ascii-prop-plank-bridge-20261104/manifest.json', pack: 'Vaeloria handmade bridge modules', suggestedScale: .29 },
  { id: 'stone-bridge', label: 'Pont de pierre', category: 'bridge', tags: ['pont', 'pierre', 'citadelle'], source: 'assets/real-assets/vaeloria-bridges/stone-bridge.glb', renderDir: 'artifacts/real-assets/vaeloria-bridges/stone-bridge-prop-20261104', asciiManifest: 'artifacts/ascii-prop-stone-bridge-20261104/manifest.json', pack: 'Vaeloria handmade bridge modules', suggestedScale: .29 },
  { id: 'rope-bridge', label: 'Passerelle de corde', category: 'bridge', tags: ['pont', 'corde', 'marais'], source: 'assets/real-assets/vaeloria-bridges/rope-bridge.glb', renderDir: 'artifacts/real-assets/vaeloria-bridges/rope-bridge-prop-20261104', asciiManifest: 'artifacts/ascii-prop-rope-bridge-20261104/manifest.json', pack: 'Vaeloria handmade bridge modules', suggestedScale: .27 },
  { id: 'broken-bridge', label: 'Pont rompu', category: 'bridge', tags: ['pont', 'ruine', 'passage'], source: 'assets/real-assets/vaeloria-bridges/broken-bridge.glb', renderDir: 'artifacts/real-assets/vaeloria-bridges/broken-bridge-prop-20261104', asciiManifest: 'artifacts/ascii-prop-broken-bridge-20261104/manifest.json', pack: 'Vaeloria handmade bridge modules', suggestedScale: .27 },
  { id: 'pine-tree', label: 'Pin des hauteurs', category: 'nature', tags: ['arbre', 'conifere', 'montagne'], source: 'assets/real-assets/vaeloria-trees/pine-tree.glb', renderDir: 'artifacts/real-assets/vaeloria-trees/pine-tree-prop-20261104', asciiManifest: 'artifacts/ascii-prop-pine-tree-20261104/manifest.json', pack: 'Vaeloria handmade biome trees', suggestedScale: .42 },
  { id: 'willow-tree', label: 'Saule des rives', category: 'nature', tags: ['arbre', 'marais', 'cote'], source: 'assets/real-assets/vaeloria-trees/willow-tree.glb', renderDir: 'artifacts/real-assets/vaeloria-trees/willow-tree-prop-20261104', asciiManifest: 'artifacts/ascii-prop-willow-tree-20261104/manifest.json', pack: 'Vaeloria handmade biome trees', suggestedScale: .40 },
  { id: 'ancient-tree', label: 'Arbre ancien', category: 'nature', tags: ['arbre', 'foret', 'ancien'], source: 'assets/real-assets/vaeloria-trees/ancient-tree.glb', renderDir: 'artifacts/real-assets/vaeloria-trees/ancient-tree-prop-20261104', asciiManifest: 'artifacts/ascii-prop-ancient-tree-20261104/manifest.json', pack: 'Vaeloria handmade biome trees', suggestedScale: .46 },
  { id: 'dead-tree', label: 'Arbre mort', category: 'nature', tags: ['arbre', 'mort', 'scories'], source: 'assets/real-assets/vaeloria-trees/dead-tree.glb', renderDir: 'artifacts/real-assets/vaeloria-trees/dead-tree-prop-20261104', asciiManifest: 'artifacts/ascii-prop-dead-tree-20261104/manifest.json', pack: 'Vaeloria handmade biome trees', suggestedScale: .40 },
  { id: 'market-awning', label: 'Auvent de marche', category: 'building', tags: ['auvent', 'marche', 'etal'], source: 'assets/real-assets/vaeloria-buildings/market-awning.glb', renderDir: 'artifacts/real-assets/vaeloria-buildings/market-awning-prop-20261104', asciiManifest: 'artifacts/ascii-prop-market-awning-20261104/manifest.json', pack: 'Vaeloria handmade modular buildings', suggestedScale: .26 },
  { id: 'porch-roof', label: 'Porche de bois', category: 'building', tags: ['toit', 'porche', 'maison'], source: 'assets/real-assets/vaeloria-buildings/porch-roof.glb', renderDir: 'artifacts/real-assets/vaeloria-buildings/porch-roof-prop-20261104', asciiManifest: 'artifacts/ascii-prop-porch-roof-20261104/manifest.json', pack: 'Vaeloria handmade modular buildings', suggestedScale: .24 },
  { id: 'timber-wall', label: 'Mur a colombages', category: 'building', tags: ['mur', 'colombage', 'jardin'], source: 'assets/real-assets/vaeloria-buildings/timber-wall.glb', renderDir: 'artifacts/real-assets/vaeloria-buildings/timber-wall-prop-20261104', asciiManifest: 'artifacts/ascii-prop-timber-wall-20261104/manifest.json', pack: 'Vaeloria handmade modular buildings', suggestedScale: .26 },
  { id: 'town-gate', label: 'Porte de ville', category: 'building', tags: ['porte', 'ville', 'seuil'], source: 'assets/real-assets/vaeloria-buildings/town-gate.glb', renderDir: 'artifacts/real-assets/vaeloria-buildings/town-gate-prop-20261104', asciiManifest: 'artifacts/ascii-prop-town-gate-20261104/manifest.json', pack: 'Vaeloria handmade modular buildings', suggestedScale: .22 },
];

const directions = ['down', 'right', 'up', 'left'];
const assets = {};
for (const definition of definitions) {
  const source = await readFile(resolve(webRoot, definition.source));
  const sourceSha256 = createHash('sha256').update(source).digest('hex');
  const report = JSON.parse(await readFile(resolve(webRoot, definition.renderDir, 'report.json'), 'utf8'));
  if (report.sourceSha256 !== sourceSha256 || report.outputs?.length !== 4) {
    throw new Error(`Rendu source invalide pour ${definition.id}.`);
  }
  const manifest = JSON.parse(await readFile(resolve(webRoot, definition.asciiManifest), 'utf8'));
  if (manifest.frames?.length !== 4 || manifest.settings?.width !== 64 || manifest.settings?.height !== 32) {
    throw new Error(`Conversion ASCII invalide pour ${definition.id}.`);
  }
  for (const direction of directions) {
    if (manifest.frames.filter(frame => frame.name === `${direction}.png`).length !== 1) {
      throw new Error(`Orientation ${direction} absente pour ${definition.id}.`);
    }
  }
  assets[definition.id] = {
    label: definition.label,
    category: definition.category,
    tags: definition.tags,
    source: definition.source,
    sourceSha256,
    sourceUrl: report.sourceUrl,
    license: report.license,
    pack: definition.pack,
    renderDir: definition.renderDir,
    asciiManifest: definition.asciiManifest,
    suggestedScale: definition.suggestedScale,
  };
}

const library = {
  schemaVersion: 1,
  projection: 'orthographic-elevated-topdown',
  reviewStatus: 'pending-visual-review',
  conversion: {
    width: 64,
    height: 32,
    background: 'black',
    blackCutoff: 4,
    charset: 'detailed',
    dither: 'none',
  },
  assets,
};

const manifestPath = resolve(webRoot, 'assets/lowpoly/props.json');
await mkdir(dirname(manifestPath), { recursive: true });
await writeFile(manifestPath, JSON.stringify(library, null, 2) + '\n', 'utf8');

const cards = definitions.map(definition => `<figure class="card" data-asset="${definition.id}">
  <header><h2>${definition.label}</h2><span>${definition.category}</span></header>
  <div class="views">
    <section><h3>Source</h3><img data-source alt=""></section>
    <section><h3>ASCII 64 x 32</h3><canvas width="384" height="192" role="img"></canvas></section>
  </div>
  <p>${definition.tags.join(' / ')}</p>
  <small>${definition.source}</small>
</figure>`).join('\n');

const page = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Vaeloria - decors low-poly</title><style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#08100e;color:#e9e1ce;font:16px/1.5 system-ui,sans-serif}main{max-width:1450px;margin:auto;padding:28px}h1{margin:0;color:#e8c381;font:34px Georgia,serif}p{max-width:1050px;color:#b8c5b7}.controls{display:flex;gap:8px;flex-wrap:wrap;margin:20px 0}button{padding:9px 13px;border:1px solid #617c70;background:#253934;color:#f4ecde;cursor:pointer}button[aria-pressed=true]{border-color:#d2ad73;background:#80623c}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px}.card{margin:0;padding:13px;border:1px solid #30443d;background:linear-gradient(#172521,#0e1714)}.card header{display:flex;justify-content:space-between;gap:10px}.card h2{margin:0;font:22px Georgia,serif;color:#f1dfb3}.card header span{color:#9cad9f;font-size:13px}.views{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}.views section{min-width:0;padding:7px;background:#050b0a;border:1px solid #24352f}.views h3{margin:0 0 6px;font:12px/1.3 system-ui;color:#94a697;text-transform:uppercase;letter-spacing:.08em}.source,.card canvas{display:block;width:100%;height:auto;aspect-ratio:2/1;object-fit:contain;background:#000}.source{aspect-ratio:1/1}.card p{margin:5px 0;color:#c2b58e;font-size:13px}.card small{display:block;color:#8fa093;overflow-wrap:anywhere}.note{padding:10px;border-left:3px solid #b9874d;background:#14201c}a{color:#e8c381}@media(max-width:1000px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){.grid{grid-template-columns:1fr}.views{grid-template-columns:1fr}}
</style></head><body><main><h1>Atelier des decors low-poly</h1><p>Trente-trois props CC0 sont rendus dans quatre orientations puis convertis localement en ASCII 64 x 32 : neuf sources de decor Quaternius, puis quatre vegetaux, quatre meubles, quatre ruines, quatre ponts, quatre arbres par biome et quatre elements de batiment construits pour Vaeloria. Cette revue conserve les sources rasterisees separees des donnees ASCII publiees dans le jeu.</p><div class="controls"><button data-facing="down" aria-pressed="true">Face</button><button data-facing="right" aria-pressed="false">Droite</button><button data-facing="up" aria-pressed="false">Dos</button><button data-facing="left" aria-pressed="false">Gauche</button></div><div class="grid">${cards}</div><p class="note">Le lot couvre la vegetation haute et basse, les arbres par biome, le mobilier, les ruines, les ponts, les auvents, porches, murs et portes. Les objets animes et les grandes maisons completes seront traites separement a cause de leur empreinte au sol et de l'occlusion.</p><p><a href="../">Revenir au jeu</a> · <a href="../../assets/lowpoly/props.json">Manifeste des decors</a></p></main><script type="module">
import {localAsciiStaticFrames} from '../../src/local-ascii-asset.mjs';
import {drawActor} from '../../src/pilot-actors.mjs';
const library=await (await fetch('../../assets/lowpoly/props.json')).json();let facing='down';const entries=[];
for(const [id,model] of Object.entries(library.assets)){const card=document.querySelector(\`[data-asset="\${id}"]\`);const manifest=await (await fetch('../../'+model.asciiManifest)).json();entries.push({id,model,card,image:card.querySelector('[data-source]'),canvas:card.querySelector('canvas'),frames:localAsciiStaticFrames(manifest)});}
function draw(){for(const entry of entries){entry.image.src=\`../../\${entry.model.renderDir}/frames/\${facing}.png\`;entry.image.alt=\`\${entry.model.label}, vue \${facing}\`;const frame=entry.frames[facing],canvas=entry.canvas,ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#050b0a';ctx.fillRect(0,0,canvas.width,canvas.height);drawActor(ctx,frame,6,6);canvas.setAttribute('aria-label',\`\${entry.model.label} en ASCII, vue \${facing}\`);}}
document.querySelectorAll('[data-facing]').forEach(button=>button.addEventListener('click',()=>{facing=button.dataset.facing;document.querySelectorAll('[data-facing]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));draw();}));draw();
</script></body></html>`;

const outputPath = resolve(webRoot, 'artifacts/prop-library-review-20261101/index.html');
await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, page, 'utf8');
console.log(outputPath);
