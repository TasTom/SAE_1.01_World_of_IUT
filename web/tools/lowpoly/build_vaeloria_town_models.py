"""Build the small Vaeloria town furniture props without external assets."""

import argparse
import hashlib
import json
import math
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_vaeloria_ground_models import add_cylinder, add_disc, add_mesh, material


def blender_args():
    return sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def parse_args():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--id", action="append", default=[])
    return parser.parse_args(blender_args())


def add_box(name, center, size, shader, rotation=0.0):
    cx, cy, cz = center
    sx, sy, sz = (value / 2 for value in size)
    cosine, sine = math.cos(rotation), math.sin(rotation)
    points = []
    for x, y, z in (
        (-sx, -sy, -sz), (sx, -sy, -sz), (sx, sy, -sz), (-sx, sy, -sz),
        (-sx, -sy, sz), (sx, -sy, sz), (sx, sy, sz), (-sx, sy, sz),
    ):
        points.append((cx + x * cosine - y * sine,
                       cy + x * sine + y * cosine,
                       cz + z))
    faces = [
        (0, 3, 2, 1), (4, 5, 6, 7),
        (0, 1, 5, 4), (1, 2, 6, 5),
        (2, 3, 7, 6), (3, 0, 4, 7),
    ]
    return add_mesh(name, points, faces, shader)


def build_barrel():
    wood = material("Barrel wood", "#6d482d")
    wood_light = material("Barrel light wood", "#8b613c")
    iron = material("Barrel iron", "#4d5251")
    add_cylinder("barrel body", (0, 0, .025), .275, .54, 10, wood, .245)
    add_cylinder("barrel top", (0, 0, .565), .23, .018, 10, wood_light)
    for index, height in enumerate((.10, .33, .51)):
        add_cylinder(f"barrel band-{index}", (0, 0, height), .292, .035, 10, iron)
    for index in range(5):
        angle = index * math.tau / 5
        add_box(f"barrel stave-{index}", (math.cos(angle) * .255, math.sin(angle) * .255, .30),
                (.018, .07, .48), wood_light, angle)


def build_crate():
    wood = material("Crate wood", "#785237")
    dark = material("Crate dark", "#4d3525")
    light = material("Crate light", "#a17a4d")
    add_box("crate body", (0, 0, .25), (.58, .58, .50), wood)
    for index, x in enumerate((-.255, -.085, .085, .255)):
        add_box(f"crate top slat-{index}", (x, 0, .505), (.135, .54, .025), light if index % 2 else wood)
    for index, y in enumerate((-.255, .255)):
        add_box(f"crate rail x-{index}", (0, y, .25), (.61, .035, .055), dark)
    for index, x in enumerate((-.255, .255)):
        add_box(f"crate rail y-{index}", (x, 0, .25), (.035, .61, .055), dark)
    add_box("crate brace", (0, 0, .515), (.44, .035, .012), dark, .65)


def build_bench():
    wood = material("Bench wood", "#7d5837")
    light = material("Bench light", "#9b754a")
    iron = material("Bench iron", "#4a4c48")
    add_box("bench seat", (0, 0, .28), (.82, .30, .075), wood)
    add_box("bench seat lip", (0, .145, .30), (.82, .035, .045), light)
    add_box("bench back low", (0, -.18, .43), (.82, .055, .12), wood)
    add_box("bench back high", (0, -.18, .59), (.82, .055, .12), light)
    for index, x in enumerate((-.32, .32)):
        add_box(f"bench leg front-{index}", (x, .08, .12), (.075, .075, .24), iron)
        add_box(f"bench leg back-{index}", (x, -.08, .16), (.075, .075, .32), iron)
        add_box(f"bench post-{index}", (x, -.18, .46), (.065, .065, .42), iron)


def build_signpost():
    post = material("Signpost post", "#5d412b")
    board = material("Signpost board", "#8d673f")
    grain = material("Signpost grain", "#b18a56")
    iron = material("Signpost iron", "#444a47")
    add_cylinder("signpost post", (0, 0, 0), .075, .92, 8, post, .06)
    add_cylinder("signpost cap", (0, 0, .91), .095, .05, 8, iron)
    add_box("signpost north", (.22, -.02, .72), (.46, .055, .17), board, .18)
    add_box("signpost east", (-.15, .03, .50), (.38, .055, .15), board, -.48)
    add_box("signpost north lip", (.22, -.052, .72), (.40, .012, .025), grain, .18)
    add_box("signpost east lip", (-.15, .006, .50), (.32, .012, .022), grain, -.48)
    add_disc("signpost nail", (.03, -.06, .72), .025, 6, iron)


BUILDERS = {
    "barrel": build_barrel,
    "crate": build_crate,
    "bench": build_bench,
    "signpost": build_signpost,
}


def export_model(identifier, output_dir):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    BUILDERS[identifier]()
    path = output_dir / f"{identifier}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        use_selection=False,
        export_apply=True,
        export_yup=True,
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
        raise SystemExit("Unknown town props: " + ", ".join(unknown))
    results = [export_model(identifier, args.output_dir) for identifier in selected]
    print("TOWN_MODEL_RESULT=" + json.dumps(results))


if __name__ == "__main__":
    main()
