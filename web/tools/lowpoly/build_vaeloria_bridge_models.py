"""Build modular low-poly bridge pieces for coastal and marsh maps."""

import argparse
import hashlib
import json
import math
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_vaeloria_ground_models import add_mesh, material
from build_vaeloria_town_models import add_box


def blender_args():
    return sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def parse_args():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--id", action="append", default=[])
    return parser.parse_args(blender_args())


def wood_material(name, color):
    return material(name, color, .88)


def build_plank_bridge():
    beam = wood_material("Bridge beam", "#4a3123")
    plank = wood_material("Bridge plank", "#87603b")
    plank_light = wood_material("Bridge pale plank", "#a67c4d")
    for index in range(10):
        x = -1.12 + index * .25
        add_box(f"plank-{index}", (x, 0, .12), (.225, .80, .075),
                plank if index % 3 else plank_light, (index % 2 - .5) * .012)
    for y in (-.47, .47):
        add_box(f"beam-{y}", (0, y, .06), (2.48, .09, .13), beam)
        add_box(f"rail-{y}", (0, y, .49), (2.36, .045, .06), plank_light)
        for index, x in enumerate((-1.04, -.02, 1.0)):
            add_box(f"post-{y}-{index}", (x, y, .29), (.075, .075, .50), beam)
    add_box("bridge brace", (0, 0, .02), (2.32, .06, .05), beam, .015)


def build_stone_bridge():
    stone = material("Bridge stone", "#626a65")
    stone_light = material("Bridge pale stone", "#868b80")
    seam = material("Bridge seam", "#404743")
    add_box("stone deck", (0, 0, .09), (2.55, .96, .15), stone)
    for index in range(6):
        add_box(f"stone seam-{index}", (-1.10 + index * .44, 0, .171),
                (.035, .92, .012), seam)
    for y in (-.43, .43):
        add_box(f"parapet-{y}", (0, y, .25), (2.42, .14, .20), stone_light)
        for index, x in enumerate((-1.06, 0, 1.06)):
            add_box(f"parapet block-{y}-{index}", (x, y, .25),
                    (.22, .18, .26), stone if index % 2 else stone_light)
    add_box("bridge keystone", (0, .49, .20), (.26, .12, .18), stone_light, .04)


def build_rope_bridge():
    rope = wood_material("Bridge rope", "#b09a6b")
    post = wood_material("Bridge rope post", "#473021")
    plank = wood_material("Rope plank", "#785537")
    plank_light = wood_material("Rope pale plank", "#937049")
    for index in range(9):
        x = -1.08 + index * .27
        add_box(f"rope plank-{index}", (x, 0, .12), (.22, .72, .06),
                plank if index % 2 else plank_light, (index % 3 - 1) * .02)
    for y in (-.42, .42):
        for index in range(4):
            x = -1.08 + index * .70
            add_box(f"rope segment-{y}-{index}", (x, y, .40),
                    (.70, .025, .025), rope)
        for index, x in enumerate((-1.15, 1.15)):
            add_box(f"rope post-{y}-{index}", (x, y, .30),
                    (.075, .075, .58), post)
    add_box("rope support", (0, 0, .03), (2.28, .27, .06), post)


def build_broken_bridge():
    beam = wood_material("Broken bridge beam", "#453022")
    plank = wood_material("Broken bridge plank", "#765235")
    light = wood_material("Broken bridge pale", "#957049")
    stone = material("Broken bridge stone", "#646963")
    for side in (-1, 1):
        for index in range(4):
            x = side * (1.10 - index * .23)
            add_box(f"broken plank-{side}-{index}", (x, 0, .12),
                    (.205, .75, .065), plank if index % 2 else light,
                    side * index * .018)
        add_box(f"broken beam-{side}", (side * .77, 0, .055),
                (1.00, .11, .12), beam)
    add_box("broken rail left", (-.62, .42, .40), (1.05, .04, .05), beam, -.08)
    add_box("broken rail right", (.62, .42, .32), (.72, .04, .05), beam, .13)
    add_box("broken rail post", (.45, .42, .24), (.07, .07, .40), beam, .18)
    add_box("fallen plank", (-.10, 0, .20), (1.0, .16, .055), light, .52)
    for index in range(3):
        add_box(f"bridge rubble-{index}", (-.30 + index * .30, .05 - index * .09, .08),
                (.23, .18, .13), stone, index * .35)


BUILDERS = {
    "plank-bridge": build_plank_bridge,
    "stone-bridge": build_stone_bridge,
    "rope-bridge": build_rope_bridge,
    "broken-bridge": build_broken_bridge,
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
        raise SystemExit("Unknown bridge props: " + ", ".join(unknown))
    print("BRIDGE_MODEL_RESULT=" + json.dumps(
        [export_model(identifier, args.output_dir) for identifier in selected]
    ))


if __name__ == "__main__":
    main()
