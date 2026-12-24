"""Build modular low-poly ruins for shrines, crypts and the Citadel."""

import argparse
import hashlib
import json
import math
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_vaeloria_ground_models import add_disc, add_mesh, material
from build_vaeloria_town_models import add_box


def blender_args():
    return sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def parse_args():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--id", action="append", default=[])
    return parser.parse_args(blender_args())


def add_stone(name, center, size, rotation=0.0, light=False):
    shader = material("Ruin pale stone" if light else "Ruin stone",
                      "#7e8177" if light else "#555d59")
    return add_box(name, center, size, shader, rotation)


def add_moss(name, center, size, rotation=0.0):
    return add_box(name, center, size, material("Ruin moss", "#4d623f"), rotation)


def build_broken_wall():
    course = .30
    width = .58
    for row in range(3):
        count = 4 - row
        offset = row * .12
        for index in range(count):
            if row == 2 and index == 1:
                continue
            x = -width * 1.5 + index * width + offset
            z = .16 + row * course
            add_stone(f"wall-{row}-{index}", (x, 0, z),
                      (width * .94, .30, course * .92), (index - 1) * .025,
                      light=(row + index) % 3 == 0)
    add_moss("wall moss a", (-.40, -.05, .90), (.42, .24, .018), .02)
    add_moss("wall moss b", (.72, .02, .60), (.24, .22, .018), -.03)
    add_stone("wall footing", (0, 0, .045), (2.25, .38, .09), .015, light=True)


def build_ruined_corner():
    for index in range(4):
        add_stone(f"corner-long-{index}", (-.72 + index * .48, .30, .16),
                  (.42, .32, .27), (index - 2) * .02, light=index % 2 == 0)
    for index in range(3):
        add_stone(f"corner-short-{index}", (-.95, -.18 + index * .45, .16),
                  (.32, .40, .27), (index - 1) * .025, light=index == 1)
    add_stone("corner upper", (-.72, .30, .47), (.42, .30, .27), .04, light=True)
    add_stone("corner cap", (-.34, .30, .76), (.34, .30, .22), -.03, light=True)
    add_moss("corner moss", (-.95, .17, .65), (.22, .22, .016))
    add_stone("corner rubble", (-1.15, -.62, .10), (.32, .26, .18), .4)


def build_broken_arch():
    for side, x in (("left", -.72), ("right", .72)):
        for row in range(4):
            add_stone(f"arch-{side}-{row}", (x, 0, .16 + row * .28),
                      (.30, .34, .25), (row - 1) * .018, light=row % 2 == 0)
    add_stone("arch lintel left", (-.48, 0, 1.18), (.62, .36, .24), -.025, light=True)
    add_stone("arch lintel right", (.52, 0, 1.18), (.48, .36, .24), .03)
    add_stone("arch fallen block", (.30, .46, .12), (.34, .28, .20), .38)
    add_moss("arch moss", (-.72, -.16, .80), (.26, .18, .016))


def build_rubble():
    seed = 0x51A7
    for index in range(11):
        seed = (seed * 1664525 + 1013904223) & 0xffffffff
        x = ((seed >> 5) % 101) / 100 * 1.2 - .6
        seed = (seed * 1664525 + 1013904223) & 0xffffffff
        y = ((seed >> 7) % 101) / 100 * .8 - .4
        seed = (seed * 1664525 + 1013904223) & 0xffffffff
        size = .13 + ((seed >> 9) % 100) / 100 * .20
        add_stone(f"rubble-{index}", (x, y, size * .55),
                  (size, size * .8, size * .65), (index % 5) * .33,
                  light=index % 4 == 0)
    add_moss("rubble moss", (-.22, .12, .12), (.28, .22, .018), .25)


BUILDERS = {
    "broken-wall": build_broken_wall,
    "ruined-corner": build_ruined_corner,
    "broken-arch": build_broken_arch,
    "rubble-pile": build_rubble,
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
        raise SystemExit("Unknown ruin props: " + ", ".join(unknown))
    print("RUIN_MODEL_RESULT=" + json.dumps(
        [export_model(identifier, args.output_dir) for identifier in selected]
    ))


if __name__ == "__main__":
    main()
