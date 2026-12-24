"""Build complete small-house prefabs for footprint review.

These sources remain preview-only until their logical footprints and save-safe
clearances are approved. They are not packaged into the live prop library.
"""

import argparse
import hashlib
import json
import sys
from pathlib import Path

import bpy
from mathutils import Vector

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


def add_roof_slope(name, width, ridge_y, ridge_z, eave_y, eave_z, thickness, shader):
    half_width = width / 2
    points = [
        (-half_width, ridge_y, ridge_z), (half_width, ridge_y, ridge_z),
        (half_width, eave_y, eave_z), (-half_width, eave_y, eave_z),
        (-half_width, ridge_y, ridge_z - thickness), (half_width, ridge_y, ridge_z - thickness),
        (half_width, eave_y, eave_z - thickness), (-half_width, eave_y, eave_z - thickness),
    ]
    faces = [
        (0, 1, 2, 3), (7, 6, 5, 4),
        (0, 4, 5, 1), (1, 5, 6, 2),
        (2, 6, 7, 3), (3, 7, 4, 0),
    ]
    from build_vaeloria_ground_models import add_mesh
    return add_mesh(name, points, faces, shader)


def roof_pair(prefix, width, depth, eave_z, ridge_z, thickness, shader):
    add_roof_slope(prefix + " slope-left", width, 0, ridge_z,
                   -depth / 2, eave_z, thickness, shader)
    add_roof_slope(prefix + " slope-right", width, 0, ridge_z,
                   depth / 2, eave_z, thickness, shader)
    add_box(prefix + " ridge", (0, 0, ridge_z + .015),
            (width + .04, .075, .055), shader)
    add_box(prefix + " eave-front", (0, -depth / 2, eave_z - .015),
            (width + .05, .055, .045), shader)
    add_box(prefix + " eave-back", (0, depth / 2, eave_z - .015),
            (width + .05, .055, .045), shader)


def add_window(prefix, x, y, z, width=.30, height=.33, shutter=True):
    glass = material("House glass", "#304347", .45)
    frame = material("House window frame", "#50351f", .9)
    add_box(prefix + " glass", (x, y, z), (width, .035, height), glass)
    add_box(prefix + " sill", (x, y + .01, z - height / 2 - .025),
            (width + .09, .06, .045), frame)
    if shutter:
        add_box(prefix + " shutter-left", (x - width / 2 - .035, y, z),
                (.055, .045, height + .05), frame)
        add_box(prefix + " shutter-right", (x + width / 2 + .035, y, z),
                (.055, .045, height + .05), frame)


def house_materials():
    return {
        "stone": material("House stone", "#686d65", .94),
        "plaster": material("House plaster", "#c7b78e", .94),
        "timber": material("House timber", "#543824", .9),
        "roof": material("House roof", "#46514b", .95),
        "roof_edge": material("House roof edge", "#667066", .9),
        "thatch": material("House thatch", "#866d3c", .95),
        "thatch_edge": material("House thatch edge", "#aa8a4e", .9),
        "door": material("House door", "#543521", .9),
        "window": material("House window", "#27383b", .55),
    }


def build_cottage():
    colors = house_materials()
    width, depth = 2.25, 1.80
    add_box("cottage stone base", (0, 0, .14), (width + .12, depth + .12, .28), colors["stone"])
    add_box("cottage walls", (0, 0, .57), (width, depth, .86), colors["plaster"])
    add_box("cottage timber low", (0, -depth / 2 - .015, .34),
            (width + .06, .045, .09), colors["timber"])
    add_box("cottage timber high", (0, -depth / 2 - .015, .88),
            (width + .06, .045, .09), colors["timber"])
    for x in (-.78, 0, .78):
        add_box(f"cottage stud {x}", (x, -depth / 2 - .012, .68),
                (.085, .04, .57), colors["timber"])
    roof_pair("cottage roof", width + .30, depth + .30, .96, 1.52, .08, colors["thatch"])
    add_box("cottage roof rim", (0, -depth / 2 - .16, .92),
            (width + .38, .055, .05), colors["thatch_edge"])
    add_box("cottage door", (0, -depth / 2 - .045, .48),
            (.38, .055, .62), colors["door"])
    add_box("cottage door lintel", (0, -depth / 2 - .075, .84),
            (.49, .07, .08), colors["timber"])
    add_window("cottage window-left", -.68, -depth / 2 - .035, .62)
    add_window("cottage window-right", .68, -depth / 2 - .035, .62)
    add_box("cottage chimney", (.72, .26, 1.48), (.20, .24, .56), colors["stone"])
    add_box("cottage chimney cap", (.72, .26, 1.78), (.27, .30, .07), colors["roof"])


def build_townhouse():
    colors = house_materials()
    width, depth = 2.55, 2.05
    add_box("townhouse stone base", (0, 0, .16), (width + .14, depth + .14, .32), colors["stone"])
    add_box("townhouse ground floor", (0, 0, .68), (width, depth, 1.04), colors["plaster"])
    add_box("townhouse upper floor", (0, 0, 1.42), (width, depth, .54), colors["plaster"])
    add_box("townhouse belt", (0, -depth / 2 - .015, 1.16),
            (width + .08, .05, .09), colors["timber"])
    add_box("townhouse timber top", (0, -depth / 2 - .015, 1.70),
            (width + .08, .05, .09), colors["timber"])
    for x in (-.92, -.31, .31, .92):
        add_box(f"townhouse stud {x}", (x, -depth / 2 - .012, .67),
                (.09, .04, 1.10), colors["timber"])
    for x in (-.74, .74):
        add_box(f"townhouse upper stud {x}", (x, -depth / 2 - .012, 1.43),
                (.085, .04, .57), colors["timber"])
    add_box("townhouse brace left", (-.64, -depth / 2 - .055, .85),
            (.72, .045, .065), colors["timber"], .55)
    add_box("townhouse brace right", (.64, -depth / 2 - .055, .85),
            (.72, .045, .065), colors["timber"], -.55)
    roof_pair("townhouse roof", width + .34, depth + .34, 1.78, 2.36, .10, colors["roof"])
    add_box("townhouse roof rim", (0, -depth / 2 - .19, 1.73),
            (width + .42, .06, .055), colors["roof_edge"])
    add_box("townhouse door", (0, -depth / 2 - .05, .57),
            (.44, .06, .76), colors["door"])
    add_box("townhouse door lintel", (0, -depth / 2 - .08, .98),
            (.56, .075, .09), colors["timber"])
    add_window("townhouse window-lower-left", -.78, -depth / 2 - .04, .70)
    add_window("townhouse window-lower-right", .78, -depth / 2 - .04, .70)
    add_window("townhouse window-upper-left", -.70, -depth / 2 - .04, 1.48)
    add_window("townhouse window-upper-right", .70, -depth / 2 - .04, 1.48)
    add_box("townhouse chimney", (.80, .42, 2.30), (.22, .25, .72), colors["stone"])
    add_box("townhouse chimney cap", (.80, .42, 2.68), (.29, .31, .08), colors["roof"])


def build_forge():
    """Stone smithy with a glowing furnace, iron-banded doors and a yard anvil."""
    stone = material("Forge stone", "#6a6257", .96)
    stone_dark = material("Forge stone dark", "#47413a", .96)
    soot = material("Forge soot", "#2e2a25", .98)
    iron = material("Forge iron", "#3b3f42", .5)
    iron_edge = material("Forge iron edge", "#767d81", .45)
    wood = material("Forge wood", "#4a301d", .9)
    fire = material("Forge fire", "#e08a37", .5)
    slate = material("Forge slate", "#414a4e", .95)
    slate_edge = material("Forge slate edge", "#6a757a", .9)
    width, depth = 2.35, 1.85

    add_box("forge stone base", (0, 0, .15),
            (width + .10, depth + .10, .30), stone_dark)
    add_box("forge walls", (0, 0, .70), (width, depth, 1.10), stone)
    for sx in (-1, 1):
        for sy in (-1, 1):
            add_box(
                f"forge quoin {sx} {sy}",
                (sx * (width / 2 - .10), sy * (depth / 2 - .08), .70),
                (.18, .14, 1.06), stone_dark)
    add_box("forge band", (0, -depth / 2 - .02, 1.10),
            (width + .05, .05, .08), iron)
    roof_pair("forge roof", width + .32, depth + .32, 1.24, 1.86, .10, slate)
    add_box("forge roof rim", (0, -depth / 2 - .17, 1.19),
            (width + .40, .06, .055), slate_edge)

    add_box("forge chimney", (-.86, .30, 1.90), (.40, .34, 1.10), stone_dark)
    add_box("forge chimney soot", (-.86, .30, 2.44), (.44, .38, .10), soot)
    add_box("forge chimney cap", (-.86, .30, 2.52), (.50, .44, .08), iron)

    add_box("forge door left", (-.24, -depth / 2 - .04, .55),
            (.50, .06, .80), wood)
    add_box("forge door right", (.24, -depth / 2 - .04, .55),
            (.50, .06, .80), wood)
    for z in (.28, .58, .88):
        add_box(f"forge door band {z}", (0, -depth / 2 - .075, z),
                (1.02, .04, .05), iron_edge)
    add_box("forge door lintel", (0, -depth / 2 - .08, 1.01),
            (1.10, .07, .09), stone_dark)

    add_box("forge glow", (.70, -depth / 2 - .03, .70),
            (.52, .04, .36), fire)
    add_box("forge glow bar vertical", (.70, -depth / 2 - .065, .70),
            (.05, .03, .38), iron)
    add_box("forge glow bar horizontal", (.70, -depth / 2 - .065, .70),
            (.54, .03, .05), iron)

    add_box("forge sign board", (0, -depth / 2 - .12, 1.30),
            (.64, .05, .30), wood)
    add_box("forge sign anvil base", (0, -depth / 2 - .15, 1.26),
            (.26, .03, .05), iron)
    add_box("forge sign anvil top", (0, -depth / 2 - .15, 1.34),
            (.30, .03, .06), iron)
    add_box("forge sign bracket", (-.34, -depth / 2 - .06, 1.44),
            (.06, .10, .06), iron)

    add_box("forge yard anvil base", (.95, -depth / 2 - .38, .18),
            (.26, .18, .36), wood)
    add_box("forge yard anvil", (.95, -depth / 2 - .38, .40),
            (.34, .16, .12), iron)
    add_box("forge yard anvil horn", (1.13, -depth / 2 - .38, .42),
            (.12, .12, .07), iron)
    add_cylinder("forge barrel", (-1.02, -depth / 2 - .30, 0), .13, .34, 8, wood)
    add_cylinder("forge barrel hoop", (-1.02, -depth / 2 - .30, .34), .14, .03, 8,
                 iron_edge)


def build_herbalist():
    """Mossy-roofed herb shop with hanging bundles, planters and a leaf sign."""
    plaster = material("Herbalist plaster", "#cdd1ab", .94)
    stone = material("Herbalist stone", "#6f6d60", .95)
    timber = material("Herbalist timber", "#4c5c33", .9)
    roof = material("Herbalist roof", "#6b7438", .96)
    roof_edge = material("Herbalist roof edge", "#8d9749", .92)
    door = material("Herbalist door", "#3f542b", .9)
    leaf = material("Herbalist leaf", "#4f7433", .85)
    leaf_dark = material("Herbalist leaf dark", "#365322", .9)
    terracotta = material("Herbalist pot", "#9b6040", .92)
    flower = material("Herbalist flower", "#d3ae4a", .8)
    width, depth = 2.30, 1.80

    add_box("herbalist stone base", (0, 0, .13),
            (width + .10, depth + .10, .26), stone)
    add_box("herbalist walls", (0, 0, .66), (width, depth, 1.06), plaster)
    for x in (-.78, 0, .78):
        add_box(f"herbalist stud {x}", (x, -depth / 2 - .012, .66),
                (.085, .04, 1.06), timber)
    add_box("herbalist timber low", (0, -depth / 2 - .015, .30),
            (width + .06, .045, .08), timber)
    add_box("herbalist timber high", (0, -depth / 2 - .015, 1.06),
            (width + .06, .045, .08), timber)
    roof_pair("herbalist roof", width + .32, depth + .32, 1.16, 1.74, .11, roof)
    add_box("herbalist roof rim", (0, -depth / 2 - .17, 1.11),
            (width + .40, .06, .05), roof_edge)

    add_box("herbalist door", (0, -depth / 2 - .045, .52),
            (.42, .055, .72), door)
    add_box("herbalist door lintel", (0, -depth / 2 - .075, .92),
            (.52, .07, .08), timber)
    add_box("herbalist door window", (0, -depth / 2 - .08, .74),
            (.14, .02, .14), roof_edge)
    add_window("herbalist window-left", -.72, -depth / 2 - .035, .64)
    add_window("herbalist window-right", .72, -depth / 2 - .035, .64)

    for x in (-.72, .72):
        add_box(f"herbalist planter {x}", (x, -depth / 2 - .10, .44),
                (.42, .13, .10), terracotta)
        add_box(f"herbalist planter soil {x}", (x, -depth / 2 - .10, .50),
                (.36, .09, .04), leaf_dark)
        for index in (-1, 0, 1):
            add_box(f"herbalist tuft {x} {index}",
                    (x + index * .11, -depth / 2 - .12, .56),
                    (.05, .05, .08), leaf)

    for index, x in enumerate((-.92, -.55, .55, .92)):
        add_box(f"herbalist string {index}", (x, -depth / 2 - .13, 1.02),
                (.02, .02, .16), timber)
        add_box(f"herbalist bundle {index}", (x, -depth / 2 - .13, .86),
                (.11, .09, .22), leaf)
        add_box(f"herbalist bundle tip {index}", (x, -depth / 2 - .13, .73),
                (.07, .07, .10), leaf_dark)

    add_box("herbalist sign board", (0, -depth / 2 - .13, 1.28),
            (.58, .05, .26), timber)
    add_box("herbalist sign leaf", (0, -depth / 2 - .17, 1.28),
            (.13, .03, .13), leaf, .785)

    add_box("herbalist chimney", (.78, .30, 1.70), (.26, .26, .72), stone)
    add_box("herbalist chimney cap", (.78, .30, 2.08), (.34, .32, .08), roof_edge)

    add_cylinder("herbalist yard pot", (1.02, -depth / 2 - .30, 0), .15, .26, 8,
                 terracotta)
    add_cylinder("herbalist yard pot rim", (1.02, -depth / 2 - .30, .26), .16, .04,
                 8, terracotta)
    add_cylinder("herbalist yard plant", (1.02, -depth / 2 - .30, .30), .11, .22, 6,
                 leaf)
    add_box("herbalist yard flowers", (1.02, -depth / 2 - .30, .54),
            (.14, .14, .06), flower)


BUILDERS = {
    "cottage": build_cottage,
    "townhouse": build_townhouse,
    "forge": build_forge,
    "herbalist": build_herbalist,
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
        raise SystemExit("Unknown house prefabs: " + ", ".join(unknown))
    print("HOUSE_MODEL_RESULT=" + json.dumps(
        [export_model(identifier, args.output_dir) for identifier in selected]
    ))


if __name__ == "__main__":
    main()
