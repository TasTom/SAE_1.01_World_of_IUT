"""Build small modular town-building pieces for Vaeloria."""

import argparse
import hashlib
import json
import math
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_vaeloria_ground_models import add_cylinder, material
from build_vaeloria_town_models import add_box


def blender_args():
    return sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def parse_args():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--id", action="append", default=[])
    return parser.parse_args(blender_args())


def build_market_awning():
    wood = material("Build wood", "#5d4027", .9)
    wood_light = material("Build light wood", "#8e663c", .88)
    plaster = material("Build plaster", "#c7b78c", .92)
    roof = material("Build cloth rust", "#934d3f", .94)
    roof_alt = material("Build cloth gold", "#c5944f", .94)
    iron = material("Build iron", "#4b504c", .8)
    for index, (x, y) in enumerate(((-.82, -.42), (.82, -.42), (-.82, .42), (.82, .42))):
        add_box(f"awning post-{index}", (x, y, .42), (.075, .075, .84), wood)
        add_box(f"awning foot-{index}", (x, y, .035), (.16, .16, .07), iron)
    add_box("awning counter back", (0, -.30, .40), (1.55, .16, .36), wood)
    add_box("awning counter top", (0, -.30, .60), (1.65, .23, .08), wood_light)
    for index in range(4):
        add_box(f"awning cloth-{index}", (-.72 + index * .48, 0, .92),
                (.46, 1.02, .045), roof if index % 2 else roof_alt)
    add_box("awning valence", (0, .50, .82), (1.70, .035, .17), roof if len("awning") % 2 else roof_alt)
    add_box("awning ridge", (0, 0, .97), (1.70, .055, .035), wood_light)
    add_cylinder("awning post cap", (0, -.42, .86), .055, .04, 6, iron)


def build_porch_roof():
    wood = material("Porch wood", "#593d27", .9)
    wood_light = material("Porch light wood", "#956c40", .88)
    roof = material("Porch roof", "#505c4d", .95)
    roof_light = material("Porch roof rim", "#74806a", .9)
    for index, x in enumerate((-.72, .72)):
        add_box(f"porch post-{index}", (x, .10, .55), (.09, .09, 1.04), wood)
        add_box(f"porch foot-{index}", (x, .10, .04), (.18, .18, .08), wood_light)
    add_box("porch beam", (0, .10, 1.08), (1.64, .10, .09), wood)
    add_box("porch roof slab", (0, -.02, 1.15), (1.95, 1.08, .10), roof)
    add_box("porch roof front", (0, .51, 1.10), (1.95, .05, .04), roof_light)
    add_box("porch roof back", (0, -.55, 1.10), (1.95, .05, .04), roof_light)
    add_box("porch rafter left", (-.70, -.02, 1.09), (.06, .98, .06), wood_light)
    add_box("porch rafter right", (.70, -.02, 1.09), (.06, .98, .06), wood_light)
    add_box("porch step", (0, .20, .04), (1.35, .42, .08), wood_light)


def build_timber_wall():
    stone = material("Wall stone", "#686c64", .94)
    plaster = material("Wall plaster", "#b9aa82", .94)
    timber = material("Wall timber", "#553a25", .9)
    roof = material("Wall cap", "#3f4b43", .9)
    add_box("wall base", (0, 0, .16), (2.35, .38, .32), stone)
    add_box("wall infill", (0, 0, .67), (2.22, .27, .74), plaster)
    for index, x in enumerate((-1.02, -.34, .34, 1.02)):
        add_box(f"wall stud-{index}", (x, 0, .67), (.09, .32, .76), timber)
    add_box("wall top beam", (0, 0, 1.04), (2.34, .32, .10), timber)
    add_box("wall belt", (0, 0, .55), (2.28, .33, .07), timber)
    add_box("wall brace", (-.68, -.02, .66), (.72, .035, .07), timber, .52)
    add_box("wall cap", (0, 0, 1.12), (2.46, .42, .07), roof)
    add_box("wall window", (.68, -.16, .72), (.34, .035, .28), roof)


def build_town_gate():
    wood = material("Gate wood", "#5b3d26", .9)
    wood_light = material("Gate light wood", "#967047", .88)
    iron = material("Gate iron", "#454c49", .8)
    for index, x in enumerate((-.62, .62)):
        add_box(f"gate post-{index}", (x, 0, .80), (.15, .17, 1.60), wood)
        add_box(f"gate foot-{index}", (x, 0, .055), (.24, .24, .11), wood_light)
        add_box(f"gate cap-{index}", (x, 0, 1.64), (.22, .22, .08), iron)
    add_box("gate lintel", (0, 0, 1.52), (1.42, .17, .16), wood)
    add_box("gate sign", (0, -.12, 1.38), (.58, .055, .15), wood_light)
    add_box("gate door", (.18, 0, .80), (.56, .065, 1.30), wood_light, -.32)
    add_box("gate threshold", (0, 0, .035), (1.50, .33, .07), wood)
    add_box("gate hinge", (-.35, 0, .75), (.055, .12, .08), iron)


BUILDERS = {
    "market-awning": build_market_awning,
    "porch-roof": build_porch_roof,
    "timber-wall": build_timber_wall,
    "town-gate": build_town_gate,
}


def export_model(identifier, output_dir):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    BUILDERS[identifier]()
    path = output_dir / f"{identifier}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(path), export_format="GLB", use_selection=False,
        export_apply=True, export_yup=True,
    )
    return {
        "id": identifier,
        "file": path.name,
        "bytes": path.stat().st_size,
        "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
    }


def main():
    args = parse_args()
    args.output_dir = args.output_dir.resolve()
    args.output_dir.mkdir(parents=True, exist_ok=True)
    selected = args.id or list(BUILDERS)
    unknown = sorted(set(selected) - set(BUILDERS))
    if unknown:
        raise SystemExit("Unknown building props: " + ", ".join(unknown))
    print("BUILDING_MODEL_RESULT=" + json.dumps(
        [export_model(identifier, args.output_dir) for identifier in selected]
    ))


if __name__ == "__main__":
    main()
