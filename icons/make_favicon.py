#!/usr/bin/env python3
"""Make every icon file a product needs from its mark, and the lines for its <head> (I9 to I14).

    python3 make_favicon.py mark.svg --name novatrace --out path/to/public
    python3 make_favicon.py mark.svg --name novatrace --small mark-16.svg --out path/to/public

mark.svg is the product's mark: a 24 unit square, strokes only, `stroke="currentColor"`, 2 wide. --small is
an optional simpler drawing for 16 px, for a mark with more than about four parts.

It writes icon.svg (the browser tab, light and dark), favicon.ico (16 and 32), apple-touch-icon.png (180),
icon-192.png, icon-512.png, icon-mask.png (512, for a phone that crops), manifest.webmanifest and head.html.
Chromium draws the pictures, so what is saved is what a browser shows. Nothing leaves this computer.
"""
import argparse
import base64
import json
import pathlib
import re
import shutil
import struct
import subprocess
import sys
import tempfile

HERE = pathlib.Path(__file__).resolve().parent


def token(name):
    """A colour from tokens.css, light theme: the one place a colour is decided."""
    css = (HERE.parent / "tokens.css").read_text()
    block = re.search(r'\[data-theme="light"\]\{(.*?)\}', css, re.S).group(1)
    return re.search(r"--%s:(#[0-9A-Fa-f]{6})" % name, block).group(1)


def inner(path):
    text = path.read_text()
    if not re.search(r'viewBox="0 0 24 24"', text):
        sys.exit(f"{path}: draw the mark on a 24 unit square, viewBox=\"0 0 24 24\"")
    if re.search(r'(?:fill|stroke)="#', text):
        sys.exit(f"{path}: take the colours out; the mark is drawn in currentColor")
    body = re.search(r"<svg[^>]*>(.*)</svg>", text, re.S).group(1)
    body = re.sub(r"<(title|desc|style)\b.*?</\1>", "", body, flags=re.S)
    return re.sub(r"\s*\n\s*", "", body).strip()


def picture(body, size, ground, ink, share, corner, weight=2.0, extra=""):
    """The mark on its ground. `share` is how much of the square the 24 unit drawing takes."""
    scale = 64 * share / 24
    at = (64 - 24 * scale) / 2
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="{size}" height="{size}">{extra}'
            f'<rect class="g" width="64" height="64" rx="{corner}" fill="{ground}"/>'
            f'<g class="m" transform="translate({at:.3f} {at:.3f}) scale({scale:.3f})" fill="none" stroke="{ink}" '
            f'stroke-width="{weight:g}" stroke-linecap="round" stroke-linejoin="round">{body}</g></svg>')


def browser():
    found = [str(p) for p in sorted((pathlib.Path.home() / ".cache/ms-playwright").glob("chromium*/*/*"))
             if p.name in ("chrome-headless-shell", "headless_shell", "chrome")]
    found += [p for p in map(shutil.which, ("chromium", "chromium-browser", "google-chrome")) if p]
    if not found:
        sys.exit("no Chromium found: install one, or run `npx playwright install chromium`")
    return found[-1] if "headless" in found[-1] else next((p for p in found if "headless" in p), found[0])


def draw(svg, size, out):
    with tempfile.TemporaryDirectory(dir=pathlib.Path.home()) as folder:
        page = pathlib.Path(folder) / "p.html"
        page.write_text('<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block}</style>' + svg)
        subprocess.run([browser(), "--headless", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                        "--default-background-color=00000000", f"--window-size={size},{size}", f"--user-data-dir={folder}/u",
                        f"--screenshot={out}", page.as_uri()], check=True, capture_output=True)
    if struct.unpack(">II", out.read_bytes()[16:24]) != (size, size):
        sys.exit(f"{out.name} came out the wrong size")


def ico(pngs, out):
    """An .ico that holds PNG pictures, which every browser in use reads."""
    data, offset, head = [p.read_bytes() for p in pngs], 6 + 16 * len(pngs), struct.pack("<HHH", 0, 1, len(pngs))
    for blob in data:
        size = struct.unpack(">I", blob[16:20])[0]
        head += struct.pack("<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32, len(blob), offset)
        offset += len(blob)
    out.write_bytes(head + b"".join(data))


def main():
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("mark", type=pathlib.Path)
    args.add_argument("--name", required=True, help="the product's name as it is written, lower case")
    args.add_argument("--small", type=pathlib.Path, help="a simpler mark for 16 px")
    args.add_argument("--out", type=pathlib.Path, required=True)
    args = args.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)

    ground, ink, dark = token("rail"), "#FFFFFF", token("accent")
    body, small = inner(args.mark), inner(args.small or args.mark)
    style = f"<style>@media (prefers-color-scheme:dark){{.g{{fill:{dark}}}}}</style>"
    (args.out / "icon.svg").write_text(picture(body, 64, ground, ink, .74, 14, 2.25, style) + "\n")

    with tempfile.TemporaryDirectory(dir=pathlib.Path.home()) as folder:
        tiny = [pathlib.Path(folder) / "16.png", pathlib.Path(folder) / "32.png"]
        draw(picture(small, 16, ground, ink, .82, 12, 2.6), 16, tiny[0])
        draw(picture(body, 32, ground, ink, .78, 13, 2.35), 32, tiny[1])
        ico(tiny, args.out / "favicon.ico")
    draw(picture(body, 180, ground, ink, .62, 0), 180, args.out / "apple-touch-icon.png")
    draw(picture(body, 192, ground, ink, .70, 14), 192, args.out / "icon-192.png")
    draw(picture(body, 512, ground, ink, .70, 14), 512, args.out / "icon-512.png")
    draw(picture(body, 512, ground, ink, .50, 0), 512, args.out / "icon-mask.png")

    (args.out / "manifest.webmanifest").write_text(json.dumps({
        "name": args.name, "short_name": args.name, "start_url": "/", "display": "standalone",
        "background_color": token("bg"), "theme_color": ground,
        "icons": [{"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"},
                  {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"},
                  {"src": "/icon-mask.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}, indent=2) + "\n")
    (args.out / "head.html").write_text(
        f'<title>Page name - {args.name}</title>\n'
        '<link rel="icon" href="/favicon.ico" sizes="32x32">\n<link rel="icon" href="/icon.svg" type="image/svg+xml">\n'
        '<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="manifest" href="/manifest.webmanifest">\n'
        f'<meta name="theme-color" content="{ground}">\n')
    for path in sorted(args.out.iterdir()):
        print(f"{path.name:24}{path.stat().st_size:>8} bytes")


if __name__ == "__main__":
    main()
