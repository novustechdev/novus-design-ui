#!/usr/bin/env python3
"""Check every icon in svg/ against the drawing rules (I1 to I8) and write the sprite.

    python3 build_icons.py          check, then write icons.svg
    python3 build_icons.py --check  check only
"""
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
HEAD = ('viewBox="0 0 24 24"', 'fill="none"', 'stroke="currentColor"', 'stroke-width="1.75"',
        'stroke-linecap="round"', 'stroke-linejoin="round"')
ARGS = {"M": 2, "L": 2, "H": 1, "V": 1, "C": 6, "S": 4, "Q": 4, "T": 2, "A": 7, "Z": 0}


def numbers(text, arc):
    """The numbers of one path command. An arc's two flags may be written with nothing between them."""
    out, i = [], 0
    while i < len(text):
        if text[i] in " ,\n\t":
            i += 1
            continue
        if arc and len(out) % 7 in (3, 4):
            out.append(float(text[i]))
            i += 1
            continue
        m = re.match(r"[-+]?(?:\d+\.?\d*|\.\d+)", text[i:])
        out.append(float(m.group()))
        i += m.end()
    return out


def bounds(d):
    """The box of a path's end points and control points: never smaller than the drawing, bar an arc's bulge."""
    x = y = sx = sy = 0.0
    xs, ys = [], []
    for cmd, body in re.findall(r"([MLHVCSQTAZmlhvcsqtaz])([^MLHVCSQTAZmlhvcsqtaz]*)", d):
        up, rel, size = cmd.upper(), cmd.islower(), ARGS[cmd.upper()]
        if up == "Z":
            x, y = sx, sy
            continue
        nums = numbers(body, up == "A")
        for i in range(0, len(nums), size):
            part = nums[i:i + size]
            if up == "H":
                x = part[0] + (x if rel else 0)
            elif up == "V":
                y = part[0] + (y if rel else 0)
            else:
                if up in "CSQ":
                    for j in range(0, size - 2, 2):
                        xs.append(part[j] + (x if rel else 0))
                        ys.append(part[j + 1] + (y if rel else 0))
                x, y = part[-2] + (x if rel else 0), part[-1] + (y if rel else 0)
            xs.append(x)
            ys.append(y)
            if up == "M" and i == 0:
                sx, sy = x, y
    return min(xs), min(ys), max(xs), max(ys)


def check(path):
    text, wrong = path.read_text(), []
    head = re.search(r"<svg[^>]*>", text).group()
    wrong += [f"the <svg> needs {part}" for part in HEAD if part not in head]
    body = text[text.index(head) + len(head):]
    if re.search(r"\b(?:fill|stroke|style|class|transform|opacity)\s*=", body):
        wrong.append("a colour, a class or a transform inside the drawing; the drawing inherits all of it")
    if re.search(r"<(?!path|/svg|circle|rect|line|polyline|/)", body):
        wrong.append("something other than paths and simple shapes")
    if not re.fullmatch(r"[a-z]+(?:-[a-z]+)*\.svg", path.name):
        wrong.append("the file name is lower case words joined by hyphens")
    for d in re.findall(r'\bd="([^"]+)"', body):
        x1, y1, x2, y2 = bounds(d)
        if min(x1, y1) < 2 or max(x2, y2) > 22:
            wrong.append(f"a point outside the 2 to 22 drawing area: {x1:g},{y1:g} to {x2:g},{y2:g}")
    return wrong


def rows():
    lines = (HERE / "names.tsv").read_text().strip().split("\n")[1:]
    return [line.split("\t") for line in lines]


def main():
    files = {p.stem: p for p in sorted((HERE / "svg").glob("*.svg"))}
    listed, bad = [row[0] for row in rows()], 0
    for name, path in files.items():
        wrong = check(path) + ([] if name in listed else ["not in names.tsv: say what it means"])
        for words in wrong:
            print(f"{name}: {words}")
        bad += len(wrong)
    for name in listed:
        if name not in files:
            print(f"{name}: in names.tsv and not drawn")
            bad += 1
    print(f"{len(files)} icons, {bad} to fix")
    if bad or "--check" in sys.argv:
        return bool(bad)
    out = ['<svg xmlns="http://www.w3.org/2000/svg">']
    for name in listed:
        body = re.sub(r"\s*\n\s*", "", re.search(r"<svg[^>]*>(.*)</svg>", files[name].read_text(), re.S).group(1))
        out.append(f'<symbol id="{name}" viewBox="0 0 24 24">{body}</symbol>')
    (HERE / "icons.svg").write_text("\n".join(out + ["</svg>"]) + "\n")
    print("icons.svg written")
    return False


if __name__ == "__main__":
    sys.exit(main())
