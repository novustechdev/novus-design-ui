#!/usr/bin/env python3
"""Build the design system's web site into site/ from the files in this folder.

    python3 build_site.py          build, and stop on anything that does not hold together
    python3 build_site.py --check  the same checks, without writing
    python3 build_site.py --pages  only pages/ and tools/pages.json, which tools/catalog.mjs reads next

The words come from DESIGN-LANGUAGE.md, COMPONENTS.md, README.md and guides/. The screens come from templates/.
The site is made of the kit's own public pages (Q13 to Q15): five sections in the header, the pages of a section
on the left, the heads of a page on the right, and a page of its own for each component.
It stops when a rule code points nowhere, a class is not in the kit, an icon is not drawn or a link is dead, so
the site cannot say something the kit does not do. The site is plain files: open site/index.html, or serve it
from any folder of any host. Nothing in it is loaded from another host.
"""
import html
import json
import pathlib
import re
import shutil
import subprocess
import sys
import urllib.parse

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE / "site"
VERSION = json.loads((HERE / "package.json").read_text())["version"]
REPO = "https://github.com/novustechdev/novus-design-ui"
ICONS = {p.stem: re.sub(r"\s*\n\s*", "", re.search(r"<svg[^>]*>(.*)</svg>", p.read_text(), re.S).group(1))
         for p in (HERE / "icons/svg").glob("*.svg")}
problems = []

DL, CO, RE = "DESIGN-LANGUAGE.md", "COMPONENTS.md", "README.md"
# The day this version came out, from its part of the changelog. The guides carry the day of the minor version only.
DATE = re.search(r"^## " + re.escape(VERSION) + r", (\d{1,2} \w+ \d{4})", (HERE / "CHANGELOG.md").read_text(), re.M).group(1)

# ---- What the site holds: five sections, as in the header. A section: its key, its name, its first page, what it is
# for, and its groups. A page: address, title, its sources, what it is for. A source is a file and, for a file that
# fills several pages, the heading it takes. The components are read from COMPONENTS.md, a page for each.
SECTIONS = [
    ("start", "Get started", "start", "Put the kit in a product, by hand or with an assistant, and keep it up to date.", [
        ("Start", [
            ("start", "Put it in a product", [(RE, "Put it in a product")], "Install it, copy a finished page, check it"),
            ("frameworks", "In your framework", [("guides/FRAMEWORKS.md", None)], "Plain HTML, React, Vue, Blazor, Tailwind, Keycloak, phones, Figma"),
            ("assistants", "Build with an assistant", [("guides/ASSISTANTS.md", None)], "The contract, the commands and the tool server"),
            ("delivery", "Delivery and speed", [("guides/DELIVERY.md", None)], "One file each, caching, where files come from, metadata, search engines")]),
        ("Upgrade", [
            ("move", "Move from the old kit", [("guides/MOVE.md", None)], "From 0.x, and from each 1.x"),
            ("changes", "What changed", [("CHANGELOG.md", None)], "Every version, the newest first")])]),
    ("foundations", "Foundations", "foundations", "The values every part is made of, and the rules that hold them together.", [
        ("Basics", [
            ("principles", "Principles", [(DL, "Principles")], "Seven, and the order they are weighed in"),
            ("consistency", "Consistency", [(DL, "Consistency")], "One name, one look, one place"),
            ("access", "For everyone", [("guides/ACCESS.md", None)], "Keys, names, contrast, touch, how to test"),
            ("conformance", "Conformance report", [("guides/ACR.md", None)], "WCAG 2.2 A and AA, each criterion and how it is known")]),
        ("Style", [
            ("colour", "Colour", [(DL, "Colour")], "Roles, states, the menu, both themes"),
            ("type", "Type", [(DL, "Type")], "Geist, eight sizes"),
            ("space", "Space and lines", [(DL, "Space"), (DL, "Lines, corners and layers")], "Five gaps, five paddings, three lines"),
            ("icons", "Icons and favicon", [("guides/ICONS.md", None)], "The set, drawing a new one, from a mark to a favicon"),
            ("motion", "Movement", [("guides/MOTION.md", None)], "Lengths, waits, page changes, every moment, and what a frame may cost")]),
        ("Writing", [
            ("words", "Words", [("guides/WORDS.md", None)], "Lengths, characters, numbers, dates")]),
        ("A product's own", [
            ("customise", "Make it a product's own", [("guides/CUSTOMISE.md", None)], "Accent, menu colour, cover light, a customer's brand"),
            ("checks", "Checks", [(DL, "Checks"), (DL, "Before a screen is done")], "The command, and the list before a screen is done")])]),
    ("components", "Components", "components", "Each part has one job, one markup and one look, in light and dark, at 1440 and 390 px.", None),
    ("patterns", "Patterns", "patterns", "Whole screens, what stands where on them, and the moments every product has.", [
        ("Screens", [
            ("placement", "Order and placement", [("guides/PLACEMENT.md", None)], "What stands where, and in which order"),
            ("screens", "Example screens", [("guides/SCREENS.md", None)], "Each kind of page, drawn and explained"),
            ("budgets", "How much a page holds", [("guides/BUDGETS.md", None)], "Its parts, its length, and the order to cut"),
            ("menu", "Navigation", [("guides/MENU.md", None)], "The menu, the way back, tabs, links"),
            ("sign-in", "Sign-in and its cover", [("guides/SIGN-IN.md", None)], "The card, the moving art, every state"),
            ("use", "Everyday use", [("guides/ENTERPRISE.md", None)], "Waiting, undo, approval, queues, failures")]),
        ("Beyond screens", [
            ("charts", "Charts and figures", [("guides/CHARTS.md", None)], "Which chart, how it is drawn, with which library"),
            ("public", "Public pages", [("guides/PUBLIC.md", None)], "Landing, documentation, status, not found"),
            ("documents", "Documents", [("guides/DOCUMENTS.md", None)], "PDF, slides, Word, Excel, letters, email")])]),
    ("resources", "Resources", "resources", "Every rule by its code, how the kit changes, what other systems do, and the files.", [
        ("Reference", [
            ("rules", "Every rule", [], "All the rules, by their codes"),
            ("compare", "Other systems", [("guides/COMPARE.md", None)], "What other design systems do, and what was taken")]),
        ("The kit itself", [
            ("versions", "Versions and changes", [("guides/GOVERNANCE.md", None)], "What a number means, and how the kit changes"),
            ("downloads", "Downloads", [("site-src/downloads.md", None)], "The package, the files for programs, the source")])]),
]

# The families of COMPONENTS.md: the address of the family's page, its name here, what it holds.
FAMILIES = {
    "Page": ("page", "Page and layout", "Page head, way back, section, layout, columns, settings rows, figures"),
    "Actions": ("actions", "Actions", "Buttons, the split button, menus of actions"),
    "Fields": ("fields", "Fields", "Every field and its states, the filter bar, chips"),
    "Moving around": ("moving", "Moving around", "Tabs, the shell and its menu, pages of a list"),
    "Data": ("data", "Data", "Table, tags, facts, record, tree, files"),
    "The form page": ("form", "The form page", "Index, path, empty part, save bar"),
    "Over the page": ("over", "Over the page", "Drawer, dialog, toast, selection bar"),
    "Messages and states": ("messages", "Messages and states", "Note, empty, loading, error, banner, steps"),
    "A model's work": ("model", "A model's work", "Draft, proposal, asking a model, conversation"),
    "Condition builder": ("conditions", "Condition builder", "When, and, or, then, and the field picker"),
    "Shared parts of a product": ("shared", "Shared parts", "Product name, tooltip, chart, person menu, sign-in"),
}
RULES_OF = {"Fields": (DL, "Fields"), "Condition builder": (DL, "Condition builders")}  # stand on the family's page
OWN_SLUG = {"Sign-in": "sign-in-card"}  # a component whose address another page already has
NAMES = "Names from other kits"


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", re.sub(r"<[^>]+>|[`']", "", text).lower()).strip("-")


def read_components():
    """The families and their components, in the order of COMPONENTS.md."""
    families, names = [], ""
    for piece in re.split(r"(?m)^(?=## )", (HERE / CO).read_text())[1:]:
        first, _, rest = piece.partition("\n")
        name = re.sub(r"^## (?:\d+\. )?", "", first).strip()
        if name == NAMES:
            names = rest
            continue
        if name not in FAMILIES:
            problems.append(f"{CO}: the family {name} has no page on the site")
            continue
        address, title, about = FAMILIES[name]
        bits = re.split(r"(?m)^(?=### )", rest)
        parts = []
        for bit in bits[1:]:
            head, _, body = bit.partition("\n")
            words = head[4:].strip()
            parts.append({"name": words, "slug": OWN_SLUG.get(words, slug(words)), "body": body.strip("\n"), "family": address})
        families.append({"name": name, "slug": address, "title": title, "about": about, "intro": bits[0].strip(), "parts": parts})
    return families, names


FAMILY_LIST, NAMES_TEXT = read_components()
PARTS = {p["slug"]: p for f in FAMILY_LIST for p in f["parts"]}


def components_groups():
    return ([("", [("components", "All components"), ("names", NAMES)])] +
            [((f["slug"], f["title"]), [(p["slug"], p["name"]) for p in f["parts"]]) for f in FAMILY_LIST])


def all_pages():
    """Every page but the first: (section, group, slug, title, sources, about, kind), in the order of the menu."""
    for key, name, first, about, groups in SECTIONS:
        if key == "components":
            yield key, "", "components", "Components", [], about, "overview"
            yield key, "", "names", NAMES, [(CO, NAMES)], "Modal, badge, snackbar: what each is here", "names"
            for f in FAMILY_LIST:
                yield key, f["title"], f["slug"], f["title"], [RULES_OF[f["name"]]] if f["name"] in RULES_OF else [], f["about"], "family"
                for p in f["parts"]:
                    yield key, f["title"], p["slug"], p["name"], [], "", "part"
            continue
        if first != groups[0][1][0][0]:
            yield key, "", first, name, [], about, "overview"
        for group, rows in groups:
            for s, t, sources, a in rows:
                yield key, group, s, t, sources, a, "rules" if s == "rules" else "guide"


# Icons that point, and turn in right to left (W17). components.css knows them by name in a <use>, and by s-flip once drawn.
FLIP = {"arrow-left", "arrow-right", "chevron-left", "chevron-right", "undo", "redo", "send", "sign-in", "sign-out", "external"}


def ico(name, cls="ico"):
    if name not in ICONS:
        problems.append(f"no icon named {name}")
        return ""
    return f'<svg class="{cls}{" s-flip" if name in FLIP else ""}" viewBox="0 0 24 24" aria-hidden="true">{ICONS[name]}</svg>'


def fill_icons(code):
    """{{i:name}} in a template, and <use href="/design/icons.svg#name"/> in an example, become the drawing."""
    code = re.sub(r"\{\{i:([\w-]+)\}\}", lambda m: ico(m.group(1)), code)

    def drawn(m):
        svg, name = m.group(1) or "", m.group(2)
        if svg and name in FLIP:
            svg = re.sub(r'class="([^"]*)"', r'class="\1 s-flip"', svg, count=1)
        return svg + (ICONS.get(name) or ico(name))
    return re.sub(r'(<svg\b[^>]*>)?<use href="/design/icons\.svg#([\w-]+)"\s*/>', drawn, code)


# ---- Markdown, only what these files use.
CODES, FILES, HEADS = {}, {}, {}


def inline(text, here=""):
    text = html.escape(text, quote=False)
    held = []

    def hold(value):
        held.append(value)
        return f"\0{len(held) - 1}\0"
    text = re.sub(r"`([^`]+)`", lambda m: hold(f"<code>{m.group(1)}</code>"), text)
    text = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", lambda m: hold(f'<a href="{address(m.group(2), here)}">{m.group(1)}</a>'), text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", text)

    def code(m):
        if m.group(0) not in CODES:
            problems.append(f"{here}: the rule {m.group(0)} is written nowhere")
            return m.group(0)
        return hold(f'<a class="ref-code-a" href="{CODES[m.group(0)]}">{m.group(0)}</a>')
    text = re.sub(r"\b[BCDEFGIKLMPQRSTUVWY]\d{1,2}\b", code, text)
    while "\0" in text:
        text = re.sub(r"\0(\d+)\0", lambda m: held[int(m.group(1))], text)
    return text


def address(link, here):
    """A link between the files becomes a link between the pages."""
    if link.startswith("#"):
        return HEADS.get((here.split("/")[-1], link[1:]), link)
    if link.startswith(("http:", "https:", "mailto:", "design/", "design.json", "tokens.json", "llms", "examples/")) or link.endswith(".md") and "/" not in link and link == link.lower():
        return link
    name, _, part = link.partition("#")
    name = name.split("/")[-1]
    if (name, part) in HEADS:
        return HEADS[name, part]
    if name in FILES:
        return FILES[name] + (f"#{part}" if part else "")
    problems.append(f"{here}: a link to {link}, which is not on the site")
    return link


def one(cell):
    """On a phone a cell is a line, its column's name and its value. A value of words and a link, or of two elements, is held in
    one span, so it stays together there (Table, in COMPONENTS)."""
    bare = re.sub(r"<(\w+)[^>]*>.*?</\1>", "\0", cell)
    parts = bare.count("\0") + (1 if bare.replace("\0", "").strip() else 0)
    return f"<span>{cell}</span>" if "\0" in bare and parts > 1 else cell


def table(lines, here):
    rows = [[c.strip() for c in re.split(r"(?<!\\)\|", line.strip().strip("|"))] for line in lines]
    head, body = rows[0], rows[2:]
    out = "".join(f"<th>{inline(c, here)}</th>" if c else "<td></td>" for c in head)
    out = f"<thead><tr>{out}</tr></thead><tbody>"
    for row in body:
        out += "<tr>" + "".join(f'<td data-label="{html.escape(head[i])}">{one(inline(c, here))}</td>'
                                for i, c in enumerate(row)) + "</tr>"
    return f'<section class="s-card"><div class="s-scroll"><table class="s-tbl doc-tbl">{out}</tbody></table></div></section>'


def demo(code):
    """An example is one part of this page, not a page: it has no landmark and no address of its own."""
    drawn = re.sub(r"(</?)main\b", r"\1div", fill_icons(code)).replace(' id="main"', "").replace('<nav class="s-nav" aria-label="Main"', '<nav class="s-nav" aria-label="Example menu"').replace('aria-label="Back to"', 'aria-label="Example, back to"')
    return re.sub(r'(<nav class="s-pub-nav" aria-label=")Main"', r'\1Example menu"', drawn)


def switch(label, key, options, on=None):
    return (f'<div class="s-viewsw" role="group" aria-label="{label}">' + "".join(
        f'<button class="s-viewsw-s{" s-viewsw-on" if v == on else ""}" type="button" aria-pressed="{str(v == on).lower()}" data-{key}="{v}">{w}</button>'
        for v, w in options) + "</div>")


def example(code, kinds):
    """A live example, with its theme, its width and its markup to copy (the GOV.UK and Carbon way)."""
    kind = " ref-demo--frame" if "frame" in kinds else ""
    kind += "".join(f" ref-demo--{k}" for k in ("tall", "narrow", "still") if k in kinds)
    bar = ('<div class="doc-ex-bar">' + switch("Theme of the example", "ex-theme", (("light", "Light"), ("dark", "Dark"))) +
           switch("Width of the example", "ex-width", (("wide", "Wide"), ("phone", "Phone")), "wide") +
           '<button class="s-btn s-btn3" type="button" data-copy-code>Copy markup</button></div>')
    return (f'<figure class="doc-ex">{bar}<div class="ref-demo doc-ex-stage{kind}">{demo(code)}</div>'
            f'<details class="s-det"><summary>Markup</summary>{code_block(code, copy=False)}</details></figure>')


def code_block(code, what="Markup", copy=True):
    button = '<button class="s-btn s-btn3" type="button" data-copy-code>Copy</button>' if copy else ""
    return (f'<div class="s-code"><div class="s-code-h"><span class="s-code-l">{what}</span>{button}</div>'
            f'<pre class="s-code-b s-code-b--scroll" tabindex="0">{html.escape(code)}</pre></div>')


def called():
    """What other kits call each component, as design.json has it from the table at the end of COMPONENTS.md."""
    made = HERE / "design.json"
    return {c["name"]: c.get("called", []) for c in json.loads(made.read_text())["components"]} if made.exists() else {}


def said(names):
    return names[0] if len(names) == 1 else ", ".join(names[:-1]) + " or " + names[-1]


def markdown(text, here):
    """The html of a file, and its headings: level, id, words."""
    lines, out, heads, i = text.split("\n"), [], [], 0
    while i < len(lines):
        line = lines[i]
        if m := re.match(r"(#{2,4}) (.+)", line):
            words = re.sub(r"^\d+\.\s*", "", m.group(2))
            level, mark = len(m.group(1)), slug(words)
            heads.append((level, mark, words))
            out.append(f'<h{level} id="{mark}">{inline(words, here)}</h{level}>')
        elif line.startswith("```"):
            kind, code = line[3:].strip(), []
            i += 1
            while not lines[i].startswith("```"):
                code.append(lines[i])
                i += 1
            code = "\n".join(code)
            live = kind.split()[:1] == ["html"]
            out.append(example(code, kind.split()) if live else code_block(code, {"bash": "In a terminal"}.get(kind, "Code")))
        elif line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append(lines[i])
                i += 1
            out.append(table(rows, here))
            continue
        elif re.match(r"(?:- |\d+\. )", line):
            tag, items = ("ol" if line[0].isdigit() else "ul"), []
            while i < len(lines) and re.match(r"(?:- |\d+\. |  +\S)", lines[i]):
                if re.match(r"(?:- |\d+\. )", lines[i]):
                    items.append(re.sub(r"^(?:- |\d+\. )", "", lines[i]))
                else:
                    items[-1] += " " + lines[i].strip()
                i += 1
            box = items[0].startswith("[ ] ")
            body = "".join(f"<li>{inline(x[4:] if box else x, here)}</li>" for x in items)
            out.append(f'<{tag} class="doc-list{" doc-list--check" if box else ""}">{body}</{tag}>')
            continue
        elif m := re.match(r"<!-- show: ([\w-]+)(?: (.+?))? -->", line):
            out.append(SHOW[m.group(1)](m.group(2)))
        elif line.startswith("<!--") or line.startswith("# "):
            pass
        elif line.strip():
            words = []
            while i < len(lines) and lines[i].strip() and not re.match(r"#|\||```|- |\d+\. |<!--", lines[i]):
                words.append(lines[i])
                i += 1
            words = " ".join(words)
            rule = re.match(r"\*\*([BCDEFGIKLMPQRSTUVWY]\d{1,2})\. ", words)
            mark = f' id="{rule.group(1)}" class="doc-rule"' if rule else ""
            body = inline(words, here)
            if rule:
                # The rule's own code is its address, not a link to itself.
                code = rule.group(1)
                body = re.sub(rf'^<b><a [^>]*>{code}</a>\. ', f'<b><span class="doc-no">{code}</span>', body)
            out.append(f"<p{mark}>{body}</p>")
            continue
        i += 1
    return "\n".join(out), heads


def raise_heads(text):
    """The heads of a piece stand straight under the page's title, so the first of them is a second level."""
    if re.search(r"(?m)^## ", text):
        return text
    blocks = re.split(r"(?ms)(^```.*?^```)", text)
    return "".join(b if n % 2 else re.sub(r"(?m)^#(#{2,3} )", r"\1", b) for n, b in enumerate(blocks))


def part(path, heading):
    """One file, or the piece of it under a `## ` heading."""
    if not (HERE / path).exists():
        problems.append(f"{path} is not written yet")
        return ""
    text = (HERE / path).read_text()
    if not heading:
        return text
    for piece in re.split(r"(?m)^(?=## )", text):
        first, _, rest = piece.partition("\n")
        if re.sub(r"^## (?:\d+\. )?", "", first) == heading:
            return raise_heads(rest)
    problems.append(f"{path} has no heading \"{heading}\"")
    return ""


# ---- Pieces the words cannot show by themselves: <!-- show: name -->
def show_colours(_):
    groups = [("Grounds and ink", ["bg", "surface", "bg-subtle", "bg-muted", "text", "text-secondary", "text-muted", "border", "border-strong"]),
              ("Action and choice", ["accent", "accent-hover", "accent-subtle", "accent-text", "chip", "chip-edge", "field-edge", "control-edge"]),
              ("States and a model", ["success", "success-subtle", "warning", "warning-subtle", "danger", "danger-subtle", "info-subtle", "ai-ink", "ai-wash"]),
              ("Menu and charts", ["rail", "rail-on", "rail-mark", "chart-1", "chart-2", "chart-3", "chart-4", "chart-other"])]
    return "".join(f'<h2 id="{slug(name)}">{name}</h2><div class="ref-sws">' + "".join(
        f'<div class="ref-sw"><i style="background:var(--{r})"></i><code>--{r}</code></div>' for r in roles) + "</div>" for name, roles in groups)


def show_type(_):
    rows = [("3xl", 600, "1,284"), ("2xl", 600, "Requests"), ("xl", 600, "Approve this request?"), ("md", 600, "Why it waits"),
            ("base", 500, "Waiting"), ("sm", 400, "It needs one more approver, who is away until Monday."), ("xs", 400, "Day, month, year: 14 03 2026")]
    return '<section class="s-card"><div class="s-pad">' + "".join(
        f'<div class="ref-ty"><span style="font-size:var(--text-{s});line-height:var(--lh-{s});font-weight:{w}">{t}</span><code>--text-{s}</code></div>'
        for s, w, t in rows) + "</div></section>"


def show_space(_):
    gaps = [("gap-join", "4 px, the parts of one thing"), ("gap-tight", "8 px, a thing and its parts"), ("gap-peer", "12 px, things side by side that act"),
            ("gap-field", "24 px, fields, cards, blocks"), ("gap-group", "48 px, groups of fields")]
    return '<section class="s-card"><div class="s-pad">' + "".join(
        f'<div class="ref-gap"><span style="width:var(--{g})"></span><code>--{g}</code><span>{w}</span></div>' for g, w in gaps) + "</div></section>"


def show_pad(_):
    pads = [("pad-list", "8 px, a list of rows or a menu"), ("pad-cell", "12 px, a table cell, the sides of a field"), ("pad-panel", "16 px, a note, a popover, a tile"),
            ("pad-section", "24 px, a section, a drawer"), ("pad-dialog", "32 px, a dialog, the sides of a page")]
    return '<section class="s-card"><div class="s-pad">' + "".join(
        f'<div class="ref-gap"><span style="width:var(--{g})"></span><code>--{g}</code><span>{w}</span></div>' for g, w in pads) + "</div></section>"


def show_icons(_):
    rows = [line.split("\t") for line in (HERE / "icons/names.tsv").read_text().strip().split("\n")[1:]]
    out, groups = "", []
    for row in rows:
        if row[1] not in groups:
            groups.append(row[1])
    for group in groups:
        tiles = "".join(
            f'<button class="ref-ic" type="button" data-icon="{n}" data-find="{html.escape(f"{n} {m} {w}".lower())}" title="{html.escape(m)}">{ico(n)}<span>{n}</span></button>'
            for n, g, m, w in rows if g == group)
        out += f'<div class="ref-ics-g"><h2>{group}</h2><div class="ref-ics">{tiles}</div></div>'
    return ('<div class="s-filterbar"><div class="s-filterbar-search"><label class="s-sr" for="icon-q">Search icons</label>'
            f'<input class="s-input" id="icon-q" type="search" placeholder="Search {len(rows)} icons by name or meaning">{ico("search")}</div></div>'
            f'<div id="icon-list">{out}</div><p id="icon-none" hidden>No icon by that name. Try what it stands for.</p>')


def show_screen(names):
    """A whole screen in a frame, at a desktop or a phone width, with its zones numbered on request."""
    names = names.split()
    first = names[0]
    tabs = ""
    if len(names) > 1:
        tabs = '<div class="s-viewsw" role="group" aria-label="Screen">' + "".join(
            f'<button class="s-viewsw-s{" s-viewsw-on" if n == first else ""}" type="button" aria-pressed="{str(n == first).lower()}" data-shot="screens/{n}.html">{SCREENS[n]["tab"]}</button>'
            for n in names) + "</div>"
    zones = '<label class="s-switch"><input type="checkbox" role="switch" data-shot-zones>Number the parts</label>' if SCREENS[first]["zones"] else ""
    says = html.escape(SCREENS[first]["says"])
    return (f'<figure class="doc-shot" data-width="wide"><div class="s-toolbar">{tabs}'
            '<div class="s-viewsw" role="group" aria-label="Width"><button class="s-viewsw-s s-viewsw-on" type="button" aria-pressed="true" data-shot-width="wide">Desktop</button>'
            '<button class="s-viewsw-s" type="button" aria-pressed="false" data-shot-width="phone">Phone</button></div>'
            f'{zones}<a class="doc-shot-a" href="screens/{first}.html">Open on its own</a></div>'
            f'<div class="doc-shot-f"><iframe src="screens/{first}.html" title="{html.escape(SCREENS[first]["title"])}" loading="lazy"></iframe></div>'
            f'<figcaption>{says}</figcaption></figure>')


def show_covers(_):
    return '<div class="doc-covers">' + "".join(
        f'<figure><div class="s-hero doc-cover">{p.read_text()}</div><figcaption><b>{p.stem}</b> '
        f'{html.escape(re.search(r": (.+?) -->", p.read_text()).group(1))}</figcaption></figure>' for p in sorted((HERE / "covers").glob("*.html"))) + "</div>"


def show_favicon(_):
    tile = lambda f, s, r="": f'<figure><img src="design/{f}" width="{s}" height="{s}" alt="" style="{r}"><figcaption>{f}</figcaption></figure>'
    return ('<section class="s-card"><div class="s-pad"><div class="doc-fav">' + tile("favicon.ico", 16) + tile("icon.svg", 32) + tile("icon-192.png", 64) +
            tile("apple-touch-icon.png", 60, "border-radius:14px") + tile("icon-mask.png", 64, "border-radius:50%") + "</div></div></section>")


MOMENTS = [
    ("menu", "A menu opens", '<div class="s-more"><div class="s-menu-pop is-static" data-mo hidden><button class="s-more-i" type="button">Copy the link</button><button class="s-more-i" type="button">Export</button></div></div>'),
    ("dialog", "A dialog opens", '<span class="s-muted">Over this page</span>'),
    ("toast", "A toast comes and goes", '<span class="s-muted">At the foot of this page</span>'),
    ("enter", "A row is added", '<ul class="s-rows" data-mo><li><span class="s-rows-i"><span class="s-rows-t">REQ-1047</span></span></li></ul>'),
    ("leave", "A row is taken away", '<ul class="s-rows" data-mo><li><span class="s-rows-i"><span class="s-rows-t">REQ-1042</span></span></li><li><span class="s-rows-i"><span class="s-rows-t">REQ-1047</span></span></li></ul>'),
    ("flash", "A value changed", '<span class="s-num" data-mo>1,284</span>'),
    ("select", "A dropdown opens", '<select class="s-select" data-mo aria-label="Team"><option>Facilities</option><option selected>Service desk</option><option>Design</option><option>Engineering</option></select>'),
    ("wait", "A wait, after 0.3 s", '<div class="s-card doc-mo-wait" data-mo><div class="s-pad s-stack"><p class="s-muted">Requests</p><div class="s-skel s-skel-title" hidden></div><div class="s-skel s-skel-line" hidden></div><div class="s-skel s-skel-line" style="--w:60%" hidden></div></div></div>'),
    ("tip", "A tooltip waits for the pointer", '<span class="s-info" data-mo tabindex="0" aria-describedby="mo-tip"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="design/icons.svg#info"/></svg><span class="s-info-tip" role="tooltip" id="mo-tip">After 0.3 s</span></span>'),
    ("fold", "A part opens", '<div class="s-fold" data-mo><div><p>Only the parts that are needed are shown.</p></div></div>'),
    ("draw", "A line is drawn", '<div data-mo data-chart="spark" style="width:100%"></div>'),
    ("caret", "A model is writing", '<span data-mo>It waits for one approver</span>'),
]


def show_motion(_):
    return '<div class="doc-mo">' + "".join(
        f'<div class="doc-mo-i"><div class="doc-mo-s">{stage}</div><div class="doc-mo-f"><span>{name}</span><button class="s-btn s-btn3" type="button" data-play="{key}" aria-label="Play: {name}">Play</button></div></div>'
        for key, name, stage in MOMENTS) + "</div>"


def show_charts(_):
    return "".join(f'<section class="s-card"><header><div class="s-card-head"><h3>{title}</h3></div></header><div class="s-pad"><div data-chart="{kind}"></div></div></section>'
                   for kind, title in (("line", "Requests by day"), ("bar", "Requests waiting by day"), ("stack", "Why requests waited"), ("rows", "Requests waiting by team")))


def show_marks(_):
    tiles = ""
    for path in sorted((HERE / "brand").glob("*.svg")):
        drawing = path.read_text().strip()
        name = re.search(r'aria-label="([^"]*)"', drawing).group(1)
        tiles += f'<figure><span class="doc-mark">{re.sub(chr(32) + "role=.*?>", " aria-hidden=" + chr(34) + "true" + chr(34) + ">", drawing, count=1)}</span><figcaption>{name}<small class="s-hint">{path.name}</small></figcaption></figure>'
    return f'<div class="doc-marks">{tiles}</div>'


MENUS = (("navy", "Navy"), ("deep", "Deep blue"), ("white", "White"), ("pale", "Pale blue"))
LIGHTS = (("blue", "Light blue"), ("orange", "Orange"), ("gold", "Gold"), ("green", "Green"), ("white", "White"))


def show_choice(screen, key, options, says):
    """One screen, with the choice a product makes once (T10, T11), to try on it."""
    label = {"menu": "Colour of the menu", "light": "Light of the cover"}[key]
    return (f'<figure class="doc-shot" data-width="wide"><div class="s-toolbar">{switch(label, "shot-" + key, options, options[0][0])}'
            + switch("Width", "shot-width", (("wide", "Desktop"), ("phone", "Phone")), "wide") +
            f'<a class="doc-shot-a" href="screens/{screen}.html">Open on its own</a></div>'
            f'<div class="doc-shot-f"><iframe src="screens/{screen}.html" title="{html.escape(SCREENS[screen]["title"])}, to try a {label.lower()} on" loading="lazy"></iframe></div>'
            f'<figcaption>{says}</figcaption></figure>')


def show_menus(_):
    return show_choice("list", "menu", MENUS, "Navy is the default. Deep blue takes the sign-in cover and the tooltips with it; white and pale blue are the menu alone (T10).")


def show_lights(_):
    return show_choice("sign-in", "light", LIGHTS, "Light blue is the default. The others are the logo's colours, seen on navy and deep blue only (T11).")


TOKEN_TABLES = [0]


def show_tokens(groups):
    """Every token of some groups: its name to copy, its value in light and in dark, and what it is for."""
    groups = (groups or "colour").split()
    tokens = [t for t in json.loads((HERE / "design.json").read_text())["tokens"] if t["group"] in groups]
    TOKEN_TABLES[0] += 1
    n, colour, said = TOKEN_TABLES[0], "light" in tokens[0], any(t.get("use") for t in tokens)
    head = ("<th>Token</th><th>Light</th><th>Dark</th>" if colour else "<th>Token</th><th>Value</th>") + ("<th>For</th>" if said else "")
    body = ""
    for t in tokens:
        name, use = t["name"], html.escape(t.get("use", ""))
        cell = f'<td><button class="doc-tok" type="button" data-copy-text="var({name})" aria-label="Copy var({name})"><code>{name}</code></button></td>'
        if colour:
            cell += "".join(f'<td data-label="{w}"><span class="doc-tok-v" data-theme="{k}"><i style="background:var({name})"></i><code>{html.escape(t.get(k, ""))}</code></span></td>'
                            for k, w in (("light", "Light"), ("dark", "Dark")))
        else:
            cell += f'<td data-label="Value"><code>{html.escape(t.get("value", ""))}</code></td>'
        body += f'<tr data-find="{html.escape((name + " " + t.get("use", "")).lower())}">{cell}' + (f'<td data-label="For">{use}</td>' if said else "") + "</tr>"
    return (f'<div class="doc-toks"><div class="s-filterbar"><div class="s-filterbar-search"><label class="s-sr" for="tok-q{n}">Find a token</label>'
            f'<input class="s-input" id="tok-q{n}" type="search" data-find-in="tok-{n}" placeholder="Find one of {len(tokens)} tokens by name or use">{ico("search")}</div></div>'
            f'<section class="s-card"><div class="s-scroll"><table class="s-tbl doc-tbl" id="tok-{n}"><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div></section></div>')


SHOW = {"example-head": lambda _: '<h2 class="s-sr" id="example">Example</h2>', "menus": show_menus, "lights": show_lights, "tokens": show_tokens, "marks": show_marks, "motion": show_motion, "charts": show_charts, "colours": show_colours, "type": show_type, "space": show_space, "pad": show_pad, "icons": show_icons, "screen": show_screen,
        "covers": show_covers, "favicon": show_favicon}


# ---- The example screens.
SCREENS = {}
TABS = {"loading": "Loading", "empty": "Empty", "no-match": "No match", "error": "Error", "not-allowed": "Not allowed", "not-found": "Not found",
        "sign-in": "Sign in", "sign-in-mistake": "Mistake", "sign-in-code": "Code", "signed-out": "Signed out", "choose": "Choose", "list": "List", "record": "Record",
        "dashboard": "Dashboard", "form": "Form", "settings": "Settings", "approve": "Decision",
        "roles": "Roles", "import": "File", "import-columns": "Columns", "import-check": "Check", "import-running": "Importing",
        "audit": "Audit log", "audit-entry": "One entry", "account": "Account", "notifications": "Notifications",
        "search": "Results", "search-none": "Nothing matches", "offline": "Offline", "offline-back": "Back online"}
ROWS = [("REQ-1047", "Supplier is not approved yet", "18,400.00", "bad", "Late", "Alex Morgan", "Today, 09:00"),
        ("REQ-1051", "Over the team's budget", "6,250.00", "wait", "Waiting", "Alex Morgan", "Today, 17:00"),
        ("REQ-1049", "Supplier is not approved yet", "1,840.00", "wait", "Waiting", "Mei Chen", "Today, 17:00"),
        ("REQ-1044", "Cost centre is closed", "227.50", "wait", "Waiting", "Nobody yet", "21 Dec, 12:00"),
        ("REQ-1053", "Over the team's budget", "7,100.00", "wait", "Waiting", "Nobody yet", "21 Dec, 12:00"),
        ("REQ-1040", "Over the team's budget", "5,020.00", "wait", "Waiting", "Mei Chen", "21 Dec, 12:00"),
        ("REQ-1036", "Supplier is not approved yet", "619.00", "wait", "Waiting", "Nobody yet", "21 Dec, 17:00"),
        ("REQ-1033", "Over the team's budget", "9,800.00", "info", "Asked the requester", "Alex Morgan", "21 Dec, 17:00"),
        ("REQ-1031", "Cost centre is closed", "1,402.50", "wait", "Waiting", "Nobody yet", "22 Dec, 12:00"),
        ("REQ-1028", "Supplier is not approved yet", "3,180.00", "wait", "Waiting", "Mei Chen", "22 Dec, 12:00")]


# The three reasons a request waits, each in its colour from the stack: blue at the base, teal, gold at the head (G4, G13).
REASON = {"Over the team's budget": "s-c1", "Supplier is not approved yet": "s-c2", "Cost centre is closed": "s-c4"}


def initials(name):
    return "".join(w[0] for w in name.split()[:2]).upper()


def states_of(why, state, who, due):
    """The states a row of the list is in, for its filter cards: late, due later today, over budget, with nobody yet."""
    return " ".join(k for k, yes in (("late", state == "Late"), ("today", due.startswith("Today") and state != "Late"),
                                     ("over-budget", why == "Over the team's budget"), ("unassigned", who == "Nobody yet")) if yes)


def filter_of(why, state, who, due):
    words = states_of(why, state, who, due)
    return f' data-filter="{words}"' if words else ""


def rows(some, owner=True, dash=False, states=False):
    """dash: the dashboard's rows, with who owns each request and each reason in its colour. states: each row says the
    states it is in, in data-filter, so a filter card keeps the rows in its state (filters.js)."""
    def owner_cell(who):
        if who == "Nobody yet":
            return f'<td data-label="Owner" class="s-muted">{who}</td>'
        return f'<td data-label="Owner"><span class="s-person"><span class="s-av s-av--sm" aria-hidden="true" data-name="{who}">{initials(who)}</span><span><b>{who}</b></span></span></td>'
    return "\n".join(
        f'        <tr tabindex="0"{filter_of(why, state, who, due) if states else ""}><td><a href="record.html">{p}</a></td>'
        + (owner_cell(who) if dash else "")
        + (f'<td data-label="Reason"><span class="s-cat {REASON[why]}">{why}</span></td>' if dash else f'<td data-label="Reason">{why}</td>')
        + f'<td class="s-num" data-label="Cost">USD {amount}</td>'
        f'<td data-label="State"><span class="s-tag s-tag--{tone}">{state}</span></td>'
        + (f'<td class="s-col-low" data-label="Owner">{who}</td>' if owner else "") + f'<td data-label="Due">{due}</td></tr>'
        for p, why, amount, tone, state, who, due in some)


def bars():
    """Requests by hour, stacked by reason: blue at the base, teal, gold at the head, 2 px apart, the head rounded (G4, G6)."""
    counts = [40, 96, 210, 388, 412, 301, 260, 334, 290, 150]
    out = '<line x1="0" y1="130" x2="400" y2="130" style="stroke:var(--chart-axis)"/><line x1="0" y1="70" x2="400" y2="70" style="stroke:var(--chart-grid)"/>'
    for n, c in enumerate(counts):
        x, base = 8 + n * 39, 130.0
        parts = [round(c * .55), round(c * .28)]
        parts.append(c - sum(parts))
        for k, (v, hue) in enumerate(zip(parts, (1, 2, 4))):
            tall = v / 412 * 115 - (2 if k else 0)
            top, r = base - tall, (3 if k == 2 else 0)
            out += (f'<path d="M{x} {base:.1f}V{top + r:.1f}Q{x} {top:.1f} {x + r} {top:.1f}H{x + 26 - r}Q{x + 26} {top:.1f} {x + 26} {top + r:.1f}V{base:.1f}Z" '
                    f'style="fill:var(--chart-{hue});stroke:var(--chart-{hue}-edge);stroke-width:1;paint-order:stroke"/>')
            base = top - 2
        if n % 2 == 0:
            out += f'<text x="{21 + n * 39}" y="146" text-anchor="middle" style="fill:var(--text-secondary);font-size:11px">{n + 7:02d}:00</text>'
    return out


def read_help():
    """What the Help panel of each screen holds, from templates/help.html (U18): 150 words at most, and every screen in the shell has one."""
    helps = {}
    for names, body in re.findall(r"<!-- help: ([\w -]+?) -->\n(.*?)(?=\n<!-- help:|\Z)", (HERE / "templates/help.html").read_text(), re.S):
        words = len(re.sub(r"<[^>]+>", " ", body).split())
        if words > 150:
            problems.append(f"help.html: the help of {names} has {words} words, and 150 is the most (U18)")
        for name in names.split():
            helps[name] = body.strip()
    return helps


def read_screens():
    helps = read_help()
    folders = [("pages", "shell.html"), ("states", "shell.html"), ("signin", "signin.html")]
    for folder, shell in folders:
        for path in sorted((HERE / "templates" / folder).glob("*.html")):
            head, _, body = path.read_text().partition("\n---\n")
            meta = dict(line.split(": ", 1) for line in head.strip().split("\n"))
            first_three = [("REQ-1047",), ("REQ-1051",), ("REQ-1049",)]
            by_id = {r[0]: r for r in ROWS}
            body = body.replace("{{rows-filter}}", rows(ROWS, states=True)).replace("{{rows}}", rows(ROWS)).replace("{{rows3}}", rows([by_id[r[0]] for r in first_three], False, True)).replace("{{bars}}", bars())
            # A banner is true on every page, so it stands before the app (Banner). A drawer and a dialog stand beside the page, after it.
            before, after = "", ""
            if body.lstrip().startswith('<div class="s-banner'):
                before, _, body = body.lstrip().partition("\n")
                before += "\n"
            cut = [i for i in (body.find('<aside class="s-drawer'), body.find("<dialog")) if i > -1]
            if cut:
                body, after = body[:min(cut)], body[min(cut):].rstrip()
            page = (HERE / "templates" / shell).read_text().replace("{{main}}", body.rstrip()).replace("{{after}}", after).replace("{{before}}", before)
            if after.startswith('<aside class="s-drawer'):
                # An open drawer: a sheet over the list (Drawer).
                page = page.replace('<div class="s-app" data-rail="open">', '<div class="s-app" data-rail="open" data-drawer="open">', 1)
            page = page.replace("{{title}}", meta["title"])
            # The page says its kind on s-view, so add writes it and the checks measure the page by it (R1).
            if "page" in meta:
                if meta["page"] not in ("list", "record", "decision", "dashboard", "form", "settings", "sign-in"):
                    problems.append(f"{path.name}: page: {meta['page']} is not one of the seven kinds (R1)")
                page = page.replace('<div class="s-view">', f'<div class="s-view" data-page="{meta["page"]}">', 1)
            if "{{help}}" in page:
                if path.stem not in helps:
                    problems.append(f"{path.name}: templates/help.html has no help for it (U18)")
                page = page.replace("{{help}}", helps.get(path.stem, ""))
            # An optional script the screen uses (N3) comes after kit.min.js, as a product loads it.
            for extra in meta.get("scripts", "").split():
                page = page.replace('<script src="/design/kit.min.js" defer></script>', f'<script src="/design/kit.min.js" defer></script>\n<script src="/design/{extra}" defer></script>', 1)
            if "cover" in meta:
                page = page.replace("{{cover}}", (HERE / "covers" / f'{meta["cover"]}.html').read_text().rstrip())
            nav = meta.get("nav") or {"not-allowed": "", "not-found": ""}.get(path.stem, "list.html" if folder == "states" else "")
            if nav:
                page, n = re.subn(rf'(<a class="s-navlink" href="{re.escape(nav)}")', r'\1 aria-current="page"', page)
                if n != 1:
                    problems.append(f"{path.name}: its menu row {nav} is marked {n} times")
            ready = re.sub(r"\{\{i:([\w-]+)\}\}", r'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#\1"/></svg>', page)
            page = fill_icons(page).replace('href="../', 'href="')
            if left := re.findall(r"\{\{[^}]*\}\}", page):
                problems.append(f"{path.name}: not filled in: {left}")
            SCREENS[path.stem] = {"title": meta["title"], "says": meta["says"], "page": page, "ready": ready, "tab": TABS[path.stem], "zones": folder == "pages"}


# ---- Checks that hold the kit and its words together.
def kit_classes():
    css = "".join(re.sub(r"/\*.*?\*/", "", (HERE / f).read_text(), flags=re.S) for f in ("components.css", "patterns.css", "public.css", "documents.css"))
    return set(re.findall(r"\.(-?[a-zA-Z_][\w-]*)", css))


HOOKS = {"code", "who", "w", "c-k", "c-f", "on"}  # plain words the kit styles inside one component


def check_classes(where, markup, known):
    for names in re.findall(r'class="([^"]*)"', markup):
        for name in names.split():
            if name not in known and name not in HOOKS:
                problems.append(f"{where}: the class {name} is not in the kit")


def token_use():
    """The tokens each class of the kit reads, from its stylesheets, so a component's page can list them."""
    uses = {}
    for name in ("components.css", "patterns.css"):
        css = re.sub(r"/\*.*?\*/", "", (HERE / name).read_text(), flags=re.S)
        for selector, body in re.findall(r"([^{}]+)\{([^{}]*)\}", css):
            tokens = set(re.findall(r"var\((--[\w-]+)", body))
            for cls in set(re.findall(r"\.(s-[\w-]+)", selector)):
                uses.setdefault(cls, set()).update(tokens)
    return uses


# ---- What every page shares: the header, the pages of its section, the heads of the page, its foot.
SECTION_OF, ORDER, TITLES, ABOUT = {}, {}, {}, {}
SECTION_NAME = {key: name for key, name, *_ in SECTIONS}


def header_links(section, current, cls=""):
    out = ""
    for key, name, first, *_ in SECTIONS:
        on = ' aria-current="page"' if current == first else (' aria-current="true"' if key == section else "")
        out += f'<a{cls} href="{first}.html"{on}>{name}</a>'
    return out


def groups_of(key):
    if key == "components":
        return components_groups()
    for k, name, first, about, groups in SECTIONS:
        if k == key:
            rows = [(group, [(s, t) for s, t, *_ in items]) for group, items in groups]
            return ([("", [(first, "Overview")])] if first != groups[0][1][0][0] else []) + rows
    return []


def current(s, here):
    return ' aria-current="page"' if s == here else ""


def side_nav(key, here):
    name, out = SECTION_NAME[key], ""
    for group, rows in groups_of(key):
        items = "".join(f'<li><a href="{s}.html"{current(s, here)}>{html.escape(t)}</a></li>' for s, t in rows)
        if not group:
            out += f"<ul>{items}</ul>"
            continue
        if isinstance(group, tuple):
            # A family of components: its name goes to its page, which shows them all.
            head = f'<h2><a href="{group[0]}.html"{current(group[0], here)}>{html.escape(group[1])}</a></h2>'
        else:
            head = f"<h2>{html.escape(group)}</h2>"
        out += f"<section>{head}<ul>{items}</ul></section>"
    return (f'<details class="s-pub-doc-nav"><summary>{name}, every page{ico("chevron-down")}</summary>'
            f'<nav class="s-pub-doc-g" aria-label="{name}">{out}</nav></details>')


def words_of(words):
    return html.escape(words.replace("`", "")) if "`" in words else inline(words)


def toc(heads):
    tops = [h for h in heads if h[0] in (2, 3)]
    if len(tops) < 3:
        return ""
    base = min(h[0] for h in tops)
    items = "".join(f'<li{" class=" + chr(34) + "is-sub" + chr(34) if lvl > base else ""}><a href="#{mark}">{words_of(words)}</a></li>'
                    for lvl, mark, words in tops if not (lvl > base and len(tops) > 26))
    return f'<nav class="s-pub-toc" aria-label="On this page"><b>On this page</b><ol>{items}</ol></nav>'


def page_head(page_slug, title, more="", text=True):
    acts = (f'<div class="doc-head-acts"><a class="s-btn s-btn3" href="{page_slug}.md">As text</a>'
            f'<button class="s-btn s-btn3" type="button" data-copy-page="{page_slug}.md">Copy as text</button></div>') if text else ""
    return f'<header class="doc-head"><h1>{html.escape(title)}</h1>{more}{acts}</header>'


def page_foot(page_slug, source=None):
    order = ORDER[SECTION_OF[page_slug]]
    at = order.index(page_slug)
    before = f'<a href="{order[at - 1]}.html">{ico("arrow-left")}{html.escape(TITLES[order[at - 1]])}</a>' if at else "<span></span>"
    after = f'<a href="{order[at + 1]}.html">{html.escape(TITLES[order[at + 1]])}{ico("arrow-right")}</a>' if at + 1 < len(order) else ""
    issue = f"{REPO}/issues/new?title=" + urllib.parse.quote(f"Site, {TITLES[page_slug]}: ")
    where = f' Its words are in <a href="{REPO}/blob/main/{source}">{source}</a>.' if source else ""
    return (f'<nav class="s-pub-next" aria-label="Pages beside this one">{before}{after}</nav>'
            f'<p class="s-hint doc-stamp">Version {VERSION}, {DATE}.{where} <a href="{issue}">Tell us what is wrong on this page</a>.</p>')


def doc_page(page_slug, article, heads=(), wide=False):
    aside = "" if wide else toc(heads)
    return (f'<div class="s-pub-in s-pub-doc doc-page{"" if aside else " doc-page--wide"}">{side_nav(SECTION_OF[page_slug], page_slug)}'
            f'<article class="doc-main">{article}</article>{aside}</div>')


TEMPLATE = (HERE / "site-src/page.html").read_text()


SITE = json.loads((HERE / "design.json").read_text())["site"]
FIRST_OF = {key: first for key, name, first, *_ in SECTIONS}
SHARE = "The look, the parts and the rules of every Novus product, for people and their assistants."


def head_of(page_slug, title, about):
    """What a public page says about itself (Q19, N9, N10): its one address, how it looks when shared, its colours
    before the style comes, where it stands, and the next page fetched before it is asked for. A page that is not
    there says noindex and nothing else."""
    if not page_slug:
        return '<meta name="robots" content="noindex">'
    url = SITE if page_slug == "index" else f"{SITE}{page_slug}.html"
    name = "Novus design system" if page_slug == "index" else f"{title} - Novus design system"
    tags = [f'<link rel="canonical" href="{url}">', '<meta name="color-scheme" content="light dark">',
            '<meta name="theme-color" content="#0A1E33" media="(prefers-color-scheme: light)">',
            '<meta name="theme-color" content="#0D1A28" media="(prefers-color-scheme: dark)">',
            '<meta property="og:type" content="website">', '<meta property="og:site_name" content="Novus design system">',
            f'<meta property="og:title" content="{html.escape(name)}">', f'<meta property="og:description" content="{html.escape(about or SHARE)}">',
            f'<meta property="og:url" content="{url}">', f'<meta property="og:image" content="{SITE}og.png">',
            '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
            '<meta property="og:image:alt" content="The first screen of the Novus design system site, with its name and headline">',
            '<meta name="twitter:card" content="summary_large_image">']
    if page_slug == "index":
        data = [{"@context": "https://schema.org", "@type": "WebSite", "name": "Novus design system", "url": SITE},
                {"@context": "https://schema.org", "@type": "Organization", "name": "Novus Technologies Pte Ltd", "url": "https://novustech.dev/", "logo": f"{SITE}design/apple-touch-icon.png"}]
    else:
        key = SECTION_OF.get(page_slug)
        trail = [("Novus design system", SITE)]
        if key and FIRST_OF.get(key) != page_slug:
            trail.append((SECTION_NAME[key], f"{SITE}{FIRST_OF[key]}.html"))
        trail.append((title, url))
        data = [{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(trail)]}]
    tags += [f'<script type="application/ld+json">{json.dumps(d, ensure_ascii=False, separators=(",", ":"))}</script>' for d in data]
    tags.append('<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"selector_matches":"[data-no-prefetch]"}}]},"eagerness":"moderate"}]}</script>')
    return "\n".join(tags)


def short(about):
    """At most 155 characters, as a search engine shows them (Q19): the first sentences that fit, or the words that fit."""
    about = re.sub(r"\s+", " ", about or SHARE).strip()
    if len(about) <= 155:
        return about
    fit = ""
    for sentence in re.findall(r"[^.]+\.", about):
        if len(fit + sentence) > 155:
            break
        fit += sentence
    return fit.strip() or about[:152].rsplit(" ", 1)[0].rstrip(",;:") + "..."


def wrap(page_slug, title, body, about=""):
    section = SECTION_OF.get(page_slug)
    page = TEMPLATE
    about = short(about)
    for key, value in {"title": html.escape(title), "about": html.escape(about), "head": head_of(page_slug, title, about),
                       "links": header_links(section, page_slug), "menulinks": header_links(section, page_slug, ' class="s-more-i"'), "body": body,
                       "version": VERSION, "date": DATE, "repo": REPO, "search": ico("search"), "down": ico("chevron-down"), "menu": ico("menu"), "close": ico("close")}.items():
        page = page.replace("{{" + key + "}}", value)
    return page


# ---- The components: a card for each in the lists, and a page for each.
DESIGN = {}


def lede_of(body):
    first, _, rest = body.partition("\n\n")
    if first.startswith(("```", "|", "- ", "<!--")):
        return "", body
    return " ".join(first.split("\n")), rest


def plain(text):
    """A sentence for a card: its code kept, its links and codes left as words, since the whole card is the link."""
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    return re.sub(r"`([^`]+)`", r"<code>\1</code>", html.escape(text, quote=False).replace("**", ""))


def first_example(body):
    found = re.search(r"(?ms)^```html[^\n]*\n(.*?)^```", body)
    return found.group(1) if found else ""


def thumb(code):
    if not code:
        return f'<div class="doc-card-pic doc-card-pic--none" aria-hidden="true">{ico("sliders")}</div>'
    # A picture of the part: nothing in it can be reached, named or pointed to from outside.
    drawn = re.sub(r'\s(?:id|for|name|href|aria-controls|aria-labelledby|aria-describedby|aria-activedescendant|list|form|data-pop|data-open|data-autofocus)="[^"]*"', "", demo(code))
    drawn = re.sub(r"\s(?:autofocus|open)(?=[\s>])", "", drawn)
    return f'<div class="doc-card-pic" aria-hidden="true" inert><div class="doc-card-in">{drawn}</div></div>'


def card(p):
    d = DESIGN.get(p["name"], {})
    first = re.split(r"(?<=[.!?])\s", lede_of(p["body"])[0], maxsplit=1)[0]
    find = " ".join([p["name"]] + d.get("called", []) + d.get("also", [])).lower()
    return (f'<li class="doc-card" id="{slug(p["name"])}" data-go="{p["slug"]}.html" data-find="{html.escape(find)}">{thumb(first_example(p["body"]))}'
            f'<a class="doc-card-a" href="{p["slug"]}.html">{html.escape(p["name"])}</a><span class="doc-card-s">{plain(first)}</span></li>')


def cards(parts):
    return f'<ul class="doc-cards">{"".join(card(p) for p in parts)}</ul>'


def with_use(rest):
    """The list after the example says how to use the part, so it gets that head. The example gets one too, unseen, so the
    heads inside it stand under a second level."""
    out, fence, done, shown = [], False, False, False
    for line in rest.split("\n"):
        if line.startswith("```html") and not fence and not shown and not done:
            out += ["<!-- show: example-head -->", ""]
            shown = True
        if line.startswith("```"):
            fence = not fence
        elif not fence and not done and line.startswith("- "):
            out += ["## How to use it", ""]
            done = True
        out.append(line)
    return "\n".join(out)


GROUP_NAMES = [("colour", "Colour"), ("gap", "Gaps"), ("padding", "Paddings"), ("space", "Space"), ("size", "Sizes"), ("height", "Heights"),
               ("type", "Type"), ("corner", "Corners"), ("line", "Lines"), ("layer", "Layers"), ("movement", "Movement")]


def part_page(p, family, uses, tokens):
    d = DESIGN.get(p["name"], {})
    lede, rest = lede_of(p["body"])
    made, heads = markdown(with_use(rest), CO)
    more = f'<p class="s-pub-lede">{inline(lede, CO)}</p>' if lede else ""
    if d.get("called"):
        more += f'<p class="doc-also">Other kits call it {html.escape(said(d["called"]))}.</p>'
    more += (f'<dl class="doc-facts"><div><dt>Family</dt><dd><a href="{family["slug"]}.html">{family["title"]}</a></dd></div>'
             f'<div><dt>In a terminal</dt><dd><code>npx novus-design-kit show {slug(p["name"])}</code></dd></div></dl>')
    extra = ""
    codes = [c for c in d.get("codes", []) if c in CODES]
    if codes:
        extra += ('<h2 id="rules">Rules it follows</h2><ul class="doc-rules">' + "".join(
            f'<li><a href="{CODES[c]}"><span class="doc-no">{c}</span>{plain(RULES[c]["title"]) if c in RULES else ""}</a></li>' for c in codes) + "</ul>")
    classes = d.get("classes", [])
    if classes:
        used = set().union(*(uses.get(c, set()) for c in classes))
        rows = f'<div><dt>Classes</dt><dd>{" ".join(f"<code>{c}</code>" for c in classes)}</dd></div>'
        for group, words in GROUP_NAMES:
            names = [t for t in tokens if t in used and tokens[t] == group]
            if names:
                rows += f'<div><dt>{words}</dt><dd>{" ".join(f"<code>{t}</code>" for t in names)}</dd></div>'
        extra += f'<h2 id="markup">Classes and tokens</h2><dl class="doc-facts doc-facts--list">{rows}</dl>'
    others = [q for q in family["parts"] if q is not p]
    if others:
        extra += (f'<h2 id="family">Also in {family["title"].lower() if family["title"] != "Shared parts" else "shared parts"}</h2><ul class="doc-links doc-links--small">' + "".join(
            f'<li><a href="{q["slug"]}.html"><b>{html.escape(q["name"])}</b></a></li>' for q in others) + "</ul>")
    article = page_head(p["slug"], p["name"], more) + made + extra + page_foot(p["slug"], CO)
    return doc_page(p["slug"], article, wide=True), heads


def family_page(f, texts):
    more = f'<p class="s-pub-lede">{len(f["parts"])} components. {f["about"]}.</p>'
    body, heads = "", []
    if f["intro"]:
        made, found = markdown(raise_heads(f["intro"]), CO)
        body, heads = body + made, heads + found
    body += cards(f["parts"])
    for src, text in texts:
        made, found = markdown(text, src)
        body += f'<h2 id="the-rules">The rules for {f["title"].lower()}</h2>' + made
        heads += [(2, "the-rules", f"The rules for {f['title'].lower()}")] + found
    return doc_page(f["slug"], page_head(f["slug"], f["title"], more) + body + page_foot(f["slug"], CO), heads, wide=not texts), heads


def components_page():
    count = sum(len(f["parts"]) for f in FAMILY_LIST)
    more = (f'<p class="s-pub-lede">{count} components in {len(FAMILY_LIST)} families. Each has one job, one markup and one look, in light and dark, '
            'at 1440 and 390 px. Copy the markup as it stands, then change the words.</p>')
    find = ('<div class="s-filterbar"><div class="s-filterbar-search"><label class="s-sr" for="comp-q">Find a component</label>'
            f'<input class="s-input" id="comp-q" type="search" placeholder="Find a component, also by the name another kit gives it">{ico("search")}</div></div>')
    body = "".join(f'<section class="doc-fam" aria-labelledby="f-{f["slug"]}"><div class="doc-fam-h"><h2 id="f-{f["slug"]}"><a href="{f["slug"]}.html">{f["title"]}</a></h2>'
                   f'<span class="s-hint">{f["about"]}</span></div>{cards(f["parts"])}</section>' for f in FAMILY_LIST)
    none = '<p id="comp-none" hidden>No component by that name. Try what it does, or the <a href="names.html">names other kits use</a>.</p>'
    heads = [(2, f"f-{f['slug']}", f["title"]) for f in FAMILY_LIST]
    return doc_page("components", page_head("components", "Components", more) + find + body + none + page_foot("components"), wide=True), heads


def overview_page(key):
    for k, name, first, about, groups in SECTIONS:
        if k == key:
            body = "".join(f'<h2 id="{slug(group)}">{group}</h2><ul class="doc-links">' + "".join(
                f'<li><a href="{s}.html"><b>{html.escape(t)}</b><span>{html.escape(a)}</span></a></li>' for s, t, _, a in rows) + "</ul>" for group, rows in groups)
            heads = [(2, slug(group), group) for group, _ in groups]
            return doc_page(first, page_head(first, name, f'<p class="s-pub-lede">{about}</p>') + body + page_foot(first), heads), heads


def rules_page():
    letters = []
    for line in re.search(r"(?ms)^\| Code \|.*?\n\n", (HERE / DL).read_text()).group(0).strip().split("\n")[2:]:
        code, words, _ = [c.strip() for c in line.strip("|").split("|")]
        letters.append(([c.strip() for c in code.split(",")], words))
    body, heads = "", []
    for codes, words in letters:
        mark = "rules-" + "-".join(c.lower() for c in codes)
        found = sorted((c for c in RULES if c[0] in codes), key=lambda c: (codes.index(c[0]), int(c[1:])))
        body += (f'<h2 id="{mark}">{html.escape(words[0].upper() + words[1:])}</h2><ul class="doc-rules">' + "".join(
            f'<li><a href="{CODES[c]}"><span class="doc-no">{c}</span>{plain(RULES[c]["title"])}</a></li>' for c in found if c in CODES) + "</ul>")
        heads.append((2, mark, words[0].upper() + words[1:]))
    more = f'<p class="s-pub-lede">{len(CODES)} rules. Each has a code, so a review, a test or a commit can point to it, and stands in one place.</p>'
    return doc_page("rules", page_head("rules", "Every rule", more) + body + page_foot("rules", DL), heads), heads


# Other names people look for a thing by, so the search finds it under the word they know.
ALSO = json.loads((HERE / "tools/also.json").read_text())
CALLED = called()
RULES = {}


def write_ready(pages):
    """pages/: every example as one finished page, for the package. No gaps to fill in, icons from the sprite."""
    (HERE / "pages").mkdir(exist_ok=True)
    for name, screen in SCREENS.items():
        note = f'<!-- {screen["says"]} From novus-design-kit: change the words and the rows, keep the order. -->\n'
        (HERE / "pages" / f"{name}.html").write_text(screen["ready"].replace("<html", note + "<html", 1))
    listed = [{"slug": s, "title": t, "about": a} for _, _, s, t, _, a, kind in pages if kind != "part"]
    (HERE / "tools/pages.json").write_text(json.dumps(listed, indent=1) + "\n")


def as_text(page_slug, title, words):
    return f"# {title}\n\nNovus design system {VERSION}\n\n{words.strip()}\n"


def main():
    read_screens()
    pages = list(all_pages())
    for key, group, s, t, sources, about, kind in pages:
        if s in SECTION_OF:
            problems.append(f"two pages have the address {s}.html")
        SECTION_OF[s], TITLES[s], ABOUT[s] = key, t, about
        ORDER.setdefault(key, []).append(s)
    if "--pages" in sys.argv:
        for words in problems:
            print(words)
        write_ready(pages)
        return bool(problems)

    made_json = json.loads((HERE / "design.json").read_text())
    DESIGN.update({c["name"]: c for c in made_json["components"]})
    RULES.update(made_json["rules"])
    tokens = {t["name"]: t["group"] for t in made_json["tokens"]}

    texts = {}
    for key, group, s, t, sources, about, kind in pages:
        texts[s] = [(src, part(src, head)) for src, head in sources]
        for src, head in sources:
            if head:
                HEADS[src.split("/")[-1], slug(head)] = f"{s}.html"
        for src, text in texts[s]:
            file = src.split("/")[-1]
            if file != CO:
                FILES.setdefault(file, f"{s}.html")
            for words in re.findall(r"(?m)^#{2,4} (.+)$", re.sub(r"(?ms)^```.*?^```", "", text)):
                mark = slug(re.sub(r"^\d+\. ", "", words))
                HEADS.setdefault((file, mark), f"{s}.html#{mark}")
            for code in re.findall(r"(?m)^\*\*([BCDEFGIKLMPQRSTUVWY]\d{1,2})\. ", text):
                if code in CODES:
                    problems.append(f"{src}: the rule {code} is written twice")
                CODES[code] = f"{s}.html#{code}"
    for f in FAMILY_LIST:
        HEADS[CO, slug(f["name"])] = f"{f['slug']}.html"
        for p in f["parts"]:
            HEADS[CO, slug(p["name"])] = f"{p['slug']}.html"
    FILES.update({DL: "principles.html", CO: "components.html", RE: "start.html"})

    known, built, search, words_of_page = kit_classes(), {}, [], {}
    for src in [CO] + sorted({src for _, _, _, _, sources, _, _ in pages for src, _ in sources}):
        for code in re.findall(r"(?ms)^```html[^\n]*\n(.*?)^```", (HERE / src).read_text()):
            check_classes(src, code, known)
    uses = token_use()
    for key, group, s, t, sources, about, kind in pages:
        heads = []
        if kind in ("guide", "names"):
            body = ""
            for src, text in texts[s]:
                made, found = markdown(text, src)
                body, heads = body + made, heads + found
            built[f"{s}.html"] = wrap(s, t, doc_page(s, page_head(s, t) + body + page_foot(s, sources[0][0]), heads, wide=s in ("screens", "icons")), about)
            words_of_page[s] = "\n\n".join(re.sub(r"(?m)^<!-- show: .*?-->\n?", "", re.sub(r"(?m)^# .+\n", "", text)).strip() for _, text in texts[s])
        elif kind == "part":
            p = PARTS[s]
            fam = next(f for f in FAMILY_LIST if f["slug"] == p["family"])
            page, heads = part_page(p, fam, uses, tokens)
            built[f"{s}.html"] = wrap(s, t, page, lede_of(p["body"])[0])
            words_of_page[s] = p["body"]
        elif kind == "family":
            fam = next(f for f in FAMILY_LIST if f["slug"] == s)
            page, heads = family_page(fam, texts[s])
            built[f"{s}.html"] = wrap(s, t, page, about)
            words_of_page[s] = re.sub(r"(?m)^<!-- show: .*?-->\n?", "", part(CO, fam["name"]) + "\n\n" + "\n\n".join(x for _, x in texts[s]))
        elif kind == "overview" and s == "components":
            page, heads = components_page()
            built["components.html"] = wrap(s, t, page, about)
            words_of_page[s] = "\n".join(f"## {f['title']}\n\n" + "\n".join(f"- [{p['name']}]({p['slug']}.html)" for p in f["parts"]) + "\n" for f in FAMILY_LIST)
        elif kind == "overview":
            page, heads = overview_page(key)
            built[f"{s}.html"] = wrap(s, t, page, about)
            words_of_page[s] = "\n".join(f"## {g}\n\n" + "\n".join(f"- [{rt}]({rs}.html): {ra}" for rs, rt, _, ra in rows) + "\n"
                                         for k, _, _, _, groups in SECTIONS if k == key for g, rows in groups)
        elif kind == "rules":
            page, heads = rules_page()
            built["rules.html"] = wrap(s, t, page, about)
            words_of_page[s] = "\n".join(f"- [{c}. {RULES[c]['title']}]({CODES[c]})" for c in sorted(CODES, key=lambda c: (c[0], int(c[1:]))) if c in RULES)
        marks = [h[1] for h in heads]
        for mark in {m for m in marks if marks.count(m) > 1}:
            problems.append(f"{s}: two headings make the address #{mark}")
        where = group or SECTION_NAME[key]
        search.append([t, where if kind != "part" else f"Components, {group}", f"{s}.html", "component" if kind == "part" else "page"])
        if kind != "part":
            search += [[re.sub("`", "", w), t, f"{s}.html#{mark}", "heading"] for lvl, mark, w in heads if lvl < 4]
        for code, w in re.findall(r"(?m)^\*\*([BCDEFGIKLMPQRSTUVWY]\d{1,2})\. ([^*]+)\*\*", "\n".join(x for _, x in texts[s])):
            search.append([f"{code} {w}", t, f"{s}.html#{code}", "rule"])
    for name, screen in SCREENS.items():
        check_classes(f"screen {name}", screen["page"], known)
        search.append([f"{screen['tab']} screen", "Example screens", f"screens/{name}.html", "screen"])

    for row in search:
        row.append(ALSO.get(row[0], ""))
    for name in set(ALSO) - {row[0] for row in search}:
        problems.append(f"search: nothing is called {name}")

    home = (HERE / "site-src/home.html").read_text()
    minor = ".".join(VERSION.split(".")[:2])
    for words in (f"New in {minor}", f"Everything in {minor}"):
        if words not in home:
            problems.append(f"site-src/home.html: it should say \"{words}\", the version this is")
    # One way to each place: no page is linked twice in the home page's body, so no two buttons or links compete (Q23).
    for link in {h for h in re.findall(r'href="([^"#][^"]*)"', home) if re.findall(r'href="([^"#][^"]*)"', home).count(h) > 1}:
        problems.append(f"site-src/home.html: {link} is linked twice; give each place one way in")
    # The weight of the kit, as a server sends it: Brotli, as N1 counts it.
    kb = subprocess.run(["node", "-e", "const z=require('zlib'),f=require('fs');let n=0;for(const p of process.argv.slice(1))n+=z.brotliCompressSync(f.readFileSync(p)).length;console.log(n)",
                         str(HERE / "kit.css"), str(HERE / "kit.min.js")], capture_output=True, text=True, check=True).stdout
    install = re.search(r"(?ms)^```bash\n(.*?)^```", part(RE, "Put it in a product")).group(1).rstrip()
    for key, value in {"components": str(len(PARTS)), "families": str(len(FAMILY_LIST)), "icons": str(len(ICONS)), "version": VERSION, "date": DATE,
                       "rules": str(len(CODES)), "screens": str(len(SCREENS)), "tokens": str(len(made_json["tokens"])),
                       "install": code_block(install, "In a terminal"), "pause": ico("pause", "ico is-pause"), "play": ico("play", "ico is-play"), "kb": str(round(int(kb) / 1024))}.items():
        home = home.replace("{{" + key + "}}", value)
    built["index.html"] = wrap("index", "Novus design system", fill_icons(home)).replace("<title>Novus design system - Novus design system<", "<title>Novus design system<")
    if left := re.findall(r"\{\{[^}]*\}\}", built["index.html"]):
        problems.append(f"index.html: not filled in: {left}")

    # Every link inside the site must land, and no address stands twice on a page.
    ids = {name: re.findall(r'\bid="([^"]+)"', page) for name, page in built.items()}
    for name, found in ids.items():
        for mark in {m for m in found if found.count(m) > 1}:
            problems.append(f"{name}: the address #{mark} stands twice")
    for name, page in built.items():
        for link in re.findall(r'href="([^"]+)"', re.sub(r"<pre.*?</pre>|<div class=\"ref-demo.*?<details", "", page, flags=re.S)):
            target, _, mark = link.partition("#")
            target = target or name
            if link.startswith(("http", "design/", "site.", "mailto:", "v0/", "public/", "documents/", "llms", "design.json", "tokens.json")) or link == "#" or link.endswith(".md"):
                continue
            if target.startswith("screens/"):
                if target[8:-5] not in SCREENS:
                    problems.append(f"{name}: a dead link to {link}")
            elif target not in built or (mark and mark not in ids[target]):
                problems.append(f"{name}: a dead link to {link}")

    for words in dict.fromkeys(problems):
        print(words)
    if problems:
        print(f"{len(set(problems))} to fix, nothing written")
        return True
    if "--check" in sys.argv:
        print(f"{len(built)} pages and {len(SCREENS)} screens hold together")
        return False

    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "design").mkdir(parents=True)
    (OUT / "screens").mkdir()
    for name in ("kit.css", "kit.min.js", "tokens.css", "components.css", "patterns.css", "public.css", "documents.css", "kit.js", "charts.js", "tables.js", "colour.js", "fields.js", "filters.js", "lines.js"):
        shutil.copy(HERE / name, OUT / "design" / name)
    for name in ("design.json", "tokens.json", "llms.txt"):
        shutil.copy(HERE / name, OUT / name)
    shutil.copytree(HERE / "platform", OUT / "platform")
    shutil.copytree(HERE / "templates/public", OUT / "public")
    shutil.copytree(HERE / "documents", OUT / "documents", ignore=shutil.ignore_patterns("*.mjs", "*.py", "__pycache__"))
    for path in list((OUT / "public").glob("*.html")) + list((OUT / "documents").glob("*.html")):
        text = path.read_text()
        if text.startswith("title: "):  # a template's head is for the catalogue, not the page: before <!doctype> it shows and makes the page quirky
            text = text.partition("\n---\n")[2]
        path.write_text(re.sub(r'href="\.\./(?=tokens|documents)', 'href="../design/', text.replace('href="/favicon.svg"', 'href="/design/icon.svg"').replace("/design/", "../design/")))
    shutil.copytree(HERE / "brand", OUT / "brand")
    # Each page as plain text, for assistants and for whoever prefers it. Links go to the text of the other pages.
    whole = []
    for key, group, s, t, sources, about, kind in pages:
        words = re.sub(r"\]\((?!https?:|mailto:)([^)\s]+)\)", lambda m: "](" + re.sub(r"\.html(?=#|$)", ".md", address(m.group(1), (sources[0][0] if sources else CO))) + ")", words_of_page[s])
        (OUT / f"{s}.md").write_text(as_text(s, t, words))
        if kind in ("guide", "names", "family"):
            whole.append(f"# {t}\n\n{words.strip()}\n")
    (OUT / "llms-full.txt").write_text(f"Novus design system {VERSION}. Every guide and every component, in one file.\n\n" + "\n\n".join(whole))
    (OUT / "versions.json").write_text((HERE / "site-src/versions.json").read_text().replace("{{version}}", VERSION))
    shutil.copytree(HERE / "fonts", OUT / "design/fonts")
    shutil.copy(HERE / "icons/icons.svg", OUT / "design/icons.svg")
    for path in (HERE / "site-src/favicon").iterdir():
        if path.name != "head.html":
            shutil.copy(path, OUT / "design" / path.name)
    for name in ("site.css", "site.js", "zones.js", "quote-2231-1.svg", "og.png"):
        shutil.copy(HERE / "site-src" / name, OUT / name)
    # Where search engines find every page, and the day this version came out as the day each last changed (N10).
    day = __import__("datetime").datetime.strptime(DATE, "%d %B %Y").strftime("%Y-%m-%d")
    addresses = [SITE] + [f"{SITE}{name}" for name in sorted(built) if name != "index.html"]
    (OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                     + "".join(f"<url><loc>{a}</loc><lastmod>{day}</lastmod></url>\n" for a in addresses) + "</urlset>\n")
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n")
    (OUT / ".nojekyll").write_text("")
    for name, page in built.items():
        (OUT / name).write_text(page)
    lost = wrap("", "Not found", '<div class="s-pub-in doc-lost"><div class="s-empty s-empty--page"><h1>This page does not exist</h1>'
                                 '<span>The address may be wrong, or the page has moved. It may be in the old version, 0.x.</span>'
                                 '<div class="s-cluster"><a class="s-btn" href="index.html">Go to the start</a><a class="s-btn s-btn3" href="v0/">See the old version</a></div></div></div>')
    # Any address can be the lost one, so this page finds its files from the top of the site.
    (OUT / "404.html").write_text(lost.replace("<head>", '<head>\n<base href="/">', 1))
    (OUT / "search.js").write_text("window.NOVUS_SEARCH=" + json.dumps(search, ensure_ascii=False, separators=(",", ":")) + ";\n")
    for name, screen in SCREENS.items():
        page = screen["page"].replace('href="/favicon.svg"', 'href="/design/icon.svg"').replace("/design/", "../design/").replace("</body>", '<script src="../zones.js"></script>\n</body>')
        (OUT / "screens" / f"{name}.html").write_text(page)
    size = sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file())
    print(f"site/: {len(built)} pages, {len(PARTS)} of them components, {len(SCREENS)} screens, {len(search)} search entries, {size // 1024} KB")
    return False


if __name__ == "__main__":
    sys.exit(main())
