"""Build a side-by-side animated review of the traveler outfit studies."""

import hashlib
import html
import json
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[2]
ARTIFACTS = ROOT / "artifacts" / "real-assets" / "quaternius"
OUTPUT = ARTIFACTS / "variants-review-20261101" / "index.html"

VARIANTS = (
    ("original", "Voyageur actuel", "Capuche et cape bleu pétrole", "man-fixed-final-20261101"),
    ("scout", "Éclaireur", "Silhouette fine, cape courte", "variant-scout-full-20261101"),
    ("guard", "Garde", "Corps large, cape moyenne", "variant-guard-full-20261101"),
    ("mystic", "Mystique", "Silhouette haute, cape longue", "variant-mystic-full-20261101"),
)
DIRECTIONS = ("down", "right", "up", "left")


def verify_render(folder: Path, variant: str) -> dict:
    report = json.loads((folder / "report.json").read_text(encoding="utf8"))
    if report.get("variant") not in ({None, "original"} if variant == "original" else {variant}):
        raise ValueError(f"Variante inattendue dans {folder.name}: {report.get('variant')}")
    if report.get("previewOnly") or len(report.get("outputs", [])) != 36:
        raise ValueError(f"Rendu incomplet dans {folder.name}")
    for entry in report["outputs"]:
        image_path = folder / "frames" / entry["file"]
        if hashlib.sha256(image_path.read_bytes()).hexdigest() != entry["sha256"]:
            raise ValueError(f"Hash incohérent: {image_path}")
        with Image.open(image_path) as image:
            if image.size != (384, 512):
                raise ValueError(f"Dimensions inattendues: {image_path}")
    return report


def build_page() -> str:
    cards = []
    for variant, title, subtitle, folder_name in VARIANTS:
        folder = ARTIFACTS / folder_name
        verify_render(folder, variant)
        figure_id = html.escape(variant)
        cards.append(
            f'<figure class="card" data-variant="{figure_id}">'
            f'<figcaption><strong>{html.escape(title)}</strong>'
            f'<span>{html.escape(subtitle)}</span></figcaption>'
            f'<img data-frame alt="Voyageur {html.escape(title.lower())}">'
            f'<small>{html.escape(folder_name)}</small></figure>'
        )
    frames = {
        variant: f"../{folder_name}/frames"
        for variant, _, _, folder_name in VARIANTS
    }
    return f"""<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="data:,">
<title>Vaeloria - silhouettes du voyageur</title>
<style>
:root{{color-scheme:dark}}
*{{box-sizing:border-box}}
body{{margin:0;background:#09110f;color:#e9e1ce;font:16px/1.5 system-ui,sans-serif}}
main{{max-width:1480px;margin:auto;padding:28px}}
h1{{margin:0;color:#e8c381;font:34px Georgia,serif}}
p{{max-width:1050px;color:#bdc8b9}}
.controls{{display:flex;gap:8px;flex-wrap:wrap;margin:20px 0}}
button{{padding:9px 13px;border:1px solid #617c70;background:#263934;color:#f3ecdd;cursor:pointer}}
button[aria-pressed="true"]{{background:#80643e;border-color:#c7a46d}}
.grid{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}}
.card{{margin:0;padding:12px;background:linear-gradient(#1b2925,#111b18);border:1px solid #30443c}}
.card img{{display:block;width:100%;height:auto;background:#000;image-rendering:auto}}
figcaption{{display:flex;flex-direction:column;min-height:54px}}
figcaption span,.card small{{color:#9fb1a3;font-size:13px}}
.card small{{display:block;margin-top:8px;overflow-wrap:anywhere}}
.note{{padding:12px;border-left:3px solid #b9874d;background:#17231f}}
a{{color:#e8c381}}
@media(max-width:900px){{.grid{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}
@media(max-width:520px){{.grid{{grid-template-columns:1fr}}}}
</style>
</head>
<body>
<main>
<h1>Le voyageur : quatre silhouettes d'équipement</h1>
<p>Même modèle Quaternius, même caméra et mêmes 36 images par variante. Ces essais explorent la silhouette et les proportions ; ils ne définissent pas des classes jouables et ne remplacent aucun asset sélectionné.</p>
<div class="controls">
  <button data-facing="down" aria-pressed="true">Face</button>
  <button data-facing="right" aria-pressed="false">Droite</button>
  <button data-facing="up" aria-pressed="false">Dos</button>
  <button data-facing="left" aria-pressed="false">Gauche</button>
  <button id="toggle" aria-pressed="true">Mettre la marche en pause</button>
  <button id="step">Image suivante</button>
  <span id="status" role="status"></span>
</div>
<div class="grid">{''.join(cards)}</div>
<p class="note">Les dix images de contrôle par variante ne sont pas affichées ici : cette page anime la pose de repos et les huit phases de marche. Les PNG et les rapports restent des sources locales, ignorées par Git. La cape est rigide et son intersection avec les bras doit encore être validée visuellement.</p>
<p><a href="../../../../traveler-review.html">Comparer les candidats ASCII</a> ·
<a href="../../../../">Revenir au jeu</a></p>
</main>
<script>
const roots={json.dumps(frames)};
let facing='down',index=1,playing=true;
const status=document.querySelector('#status');
function draw(){{
  document.querySelectorAll('[data-variant]').forEach(card=>{{
    const variant=card.dataset.variant;
    const action=index?'walk':'idle';
    const number=String(index).padStart(2,'0');
    card.querySelector('img').src=`${{roots[variant]}}/${{facing}}-${{number}}-${{action}}.png`;
  }});
  status.textContent=index?`Marche : image ${{index}} / 8`:'Repos';
}}
document.querySelectorAll('[data-facing]').forEach(button=>button.addEventListener('click',()=>{{
  facing=button.dataset.facing;
  document.querySelectorAll('[data-facing]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  draw();
}}));
document.querySelector('#toggle').addEventListener('click',event=>{{
  playing=!playing;
  index=playing?1:0;
  event.currentTarget.setAttribute('aria-pressed',String(playing));
  event.currentTarget.textContent=playing?'Mettre la marche en pause':'Reprendre la marche';
  draw();
}});
document.querySelector('#step').addEventListener('click',()=>{{
  playing=false;
  const toggle=document.querySelector('#toggle');
  toggle.setAttribute('aria-pressed','false');
  toggle.textContent='Reprendre la marche';
  index=(index+1)%9;
  draw();
}});
setInterval(()=>{{if(playing){{index=index%8+1;draw();}}}},180);
draw();
</script>
</body>
</html>
"""


def main() -> None:
    page = build_page()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(page, encoding="utf8")
    print(OUTPUT)


if __name__ == "__main__":
    main()
