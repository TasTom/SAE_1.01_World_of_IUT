"""Extract ASCII characters and RGB colors from an Image to ASCII HTML export."""

import argparse
import hashlib
import json
import re
from html.parser import HTMLParser
from pathlib import Path


def read_color(style, default):
    match = re.search(r"(?:^|;)\s*color\s*:\s*(#[0-9a-fA-F]{6}|rgb\([^)]*\))", style)
    if not match:
        return default
    value = match[1]
    if value.startswith("#"):
        return value.lower()
    components = re.fullmatch(r"rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)", value)
    if not components or any(int(v) > 255 for v in components.groups()):
        raise ValueError("Invalid RGB color in export.")
    return "#" + "".join(f"{int(v):02x}" for v in components.groups())


class ExportParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.active = False
        self.found = False
        self.colors = []
        self.characters = []
        self.stack = []

    def handle_starttag(self, tag, attrs):
        style = dict(attrs).get("style", "")
        if tag == "pre":
            if self.found:
                raise ValueError("Expected one ASCII artwork, found multiple pre elements.")
            self.found = self.active = True
            self.stack = [read_color(style, "#ffffff")]
        elif self.active and tag == "span":
            self.stack.append(read_color(style, self.stack[-1]))
        elif self.active and tag == "br":
            self.handle_data("\n")

    def handle_endtag(self, tag):
        if self.active and tag == "span" and len(self.stack) > 1:
            self.stack.pop()
        elif tag == "pre":
            self.active = False

    def handle_data(self, data):
        if self.active:
            self.characters.extend(data)
            self.colors.extend([self.stack[-1]] * len(data))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("--source-image", type=Path)
    args = parser.parse_args()
    source = args.input.resolve()
    parsed = ExportParser()
    parsed.feed(source.read_text(encoding="utf-8"))
    text = "".join(parsed.characters)
    if not parsed.found or not text.strip():
        parser.error("No artwork in HTML export.")
    if any(char != "\n" and not 32 <= ord(char) <= 126 for char in text):
        parser.error("Export contains non-ASCII characters or controls. Select an ASCII charset.")
    lines = text.rstrip("\n").split("\n")
    width = len(lines[0])
    if not width or any(len(line) != width for line in lines):
        parser.error("Export has inconsistent row widths; no cropping or padding performed.")
    color_rows, row = [], []
    for char, color in zip(parsed.characters, parsed.colors):
        if char == "\n":
            color_rows.append(row)
            row = []
        else:
            row.append(color)
    if row:
        color_rows.append(row)
    data = {
        "format": "vaeloria-ascii-rgb-v1", "provider": "https://imagetoascii.app/",
        "export": str(source), "width": width, "height": len(lines),
        "lines": lines, "colors": color_rows[:len(lines)],
        "visualReview": "pending", "approvedForGame": False,
    }
    if args.source_image:
        data["source"] = str(args.source_image.resolve())
        data["sourceSha256"] = hashlib.sha256(args.source_image.read_bytes()).hexdigest()
    source.with_suffix(".txt").write_text("\n".join(lines) + "\n", encoding="ascii", newline="\n")
    source.with_suffix(".json").write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    print(f"ASCII {width}x{len(lines)} and RGB colors: {source.with_suffix('.json')}")


if __name__ == "__main__":
    main()
