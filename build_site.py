#!/usr/bin/env python3
"""Build the design system's web site into site/ from the files in this folder.

    python3 build_site.py          build, and stop on anything that does not hold together
    python3 build_site.py --check  the same checks, without writing
    python3 build_site.py --pages  only pages/ and tools/pages.json, which tools/catalog.mjs reads next

The words come from DESIGN-LANGUAGE.md, COMPONENTS.md, README.md and guides/. The screens come from templates/.
It stops when a rule code points nowhere, a class is not in the kit, an icon is not drawn or a link is dead, so
the site cannot say something the kit does not do. The site is plain files: open site/index.html, or serve it
from any folder of any host. Nothing in it is loaded from another host.
"""
import html
import json
import pathlib
import re
import shutil
import sys

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE / "site"
VERSION = json.loads((HERE / "package.json").read_text())["version"]
ICONS = {p.stem: re.sub(r"\s*\n\s*", "", re.search(r"<svg[^>]*>(.*)</svg>", p.read_text(), re.S).group(1))
         for p in (HERE / "icons/svg").glob("*.svg")}
problems = []

# ---- What the site holds. A page: address, name in the menu, title, its sources. A source is a file and, for a
# file that fills several pages, the heading it takes.
DL, CO, RE = "DESIGN-LANGUAGE.md", "COMPONENTS.md", "README.md"
MENU = [
    (None, [("Start", "package", [
        ("start", "Put it in a product", [(RE, "Put it in a product")], "Install it, copy it, check it"),
        ("frameworks", "In your framework", [("guides/FRAMEWORKS.md", None)], "Plain HTML, React, Vue, Blazor, Tailwind, Keycloak, phones, Figma"),
        ("assistants", "Build with an assistant", [("guides/ASSISTANTS.md", None)], "The contract, the commands and the tool server"),
        ("move", "Move from the old kit", [("guides/MOVE.md", None)], "From 0.x, and from each 1.x"),
        ("versions", "Versions and changes", [("guides/GOVERNANCE.md", None), ("CHANGELOG.md", None)], "What a number means, and what changed")])]),
    ("Guidelines", [
        ("Foundations", "sliders", [
            ("principles", "Principles", [(DL, "Principles")], "Seven, and the order they are weighed in"),
            ("colour", "Colour", [(DL, "Colour")], "Roles, states, both themes"),
            ("type", "Type", [(DL, "Type")], "Geist, eight sizes"),
            ("space", "Space and lines", [(DL, "Space"), (DL, "Lines, corners and layers")], "Five gaps, five paddings, three lines"),
            ("consistency", "Consistency", [(DL, "Consistency")], "One name, one look, one place"),
            ("motion", "Movement", [("guides/MOTION.md", None)], "Four lengths, every moment, how to make a new one"),
            ("access", "For everyone", [("guides/ACCESS.md", None)], "Keys, names, contrast, touch, how to test"),
            ("customise", "Make it a product's own", [("guides/CUSTOMISE.md", None)], "Accent, mark, a customer's brand, own parts"),
            ("checks", "Checks", [(DL, "Checks"), (DL, "Before a screen is done")], "The command, and the list before a screen is done")]),
        ("Screens", "table", [
            ("placement", "Order and placement", [("guides/PLACEMENT.md", None)], "What stands where, and in which order"),
            ("screens", "Example screens", [("guides/SCREENS.md", None)], "Each kind of page, drawn and explained"),
            ("menu", "Navigation", [("guides/MENU.md", None)], "The menu, the way back, tabs, links"),
            ("sign-in", "Sign-in and its cover", [("guides/SIGN-IN.md", None)], "The card, the moving art, every state"),
            ("use", "Everyday use", [("guides/ENTERPRISE.md", None)], "Waiting, undo, approval, queues, failures"),
            ("public", "Public pages", [("guides/PUBLIC.md", None)], "Landing, documentation, status, not found")]),
        ("Content", "report", [
            ("words", "Words", [("guides/WORDS.md", None)], "Lengths, characters, numbers, dates"),
            ("icons", "Icons and favicon", [("guides/ICONS.md", None)], "The set, drawing a new one, from a mark to a favicon"),
            ("charts", "Charts and figures", [("guides/CHARTS.md", None)], "Which chart, how it is drawn, with which library"),
            ("documents", "Documents", [("guides/DOCUMENTS.md", None)], "PDF, slides, Word, Excel, letters, email")]),
        ("Other systems", "globe", "compare", [("guides/COMPARE.md", None)], "What other design systems do, and what was taken")]),
    ("Components", [
        ("The page", "columns", [
            ("page", "Page and sections", [(CO, "Page")], "Section, stack, cluster, shell"),
            ("moving", "Moving around", [(CO, "Moving around")], "Tabs, way back, pages of a list, list beside the record"),
            ("data", "Data", [(CO, "Data")], "Table, facts, figures, history, files, tree"),
            ("shared", "Shared parts", [(CO, "Shared parts of a product")], "Product name, switcher, person menu, sign-in")]),
        ("Asking", "edit", [
            ("actions", "Actions", [(CO, "Actions")], "Buttons, links, menus of actions"),
            ("fields", "Fields", [(DL, "Fields"), (CO, "Fields")], "Every field, with its states"),
            ("form", "The form page", [(CO, "The form page")], "Index, parts, save bar"),
            ("conditions", "Condition builder", [(DL, "Condition builders"), (CO, "Condition builder")], "When, and, or, then")]),
        ("Telling", "comment", [
            ("over", "Over the page", [(CO, "Over the page")], "Dialog, drawer, toast, tip"),
            ("messages", "Messages and states", [(CO, "Messages and states")], "Tag, note, error, empty, loading, banner"),
            ("model", "A model's work", [(CO, "A model's work")], "Draft, proposal, sources, conversation")]),
        ("Names from other kits", "search", "names", [(CO, "Names from other kits")], "Modal, badge, snackbar: what each is here")]),
]


def pages():
    for group, rows in MENU:
        for row in rows:
            if len(row) == 5:
                yield group, None, (row[2], row[0], row[3])
            else:
                for child in row[2]:
                    yield group, row[0], child[:3]


def abouts():
    return {child[0]: child[3] for _, rows in MENU for row in rows for child in (row[2] if len(row) == 3 else [(row[2], row[0], row[3], row[4])])}


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", re.sub(r"<[^>]+>|[`']", "", text).lower()).strip("-")


def ico(name, cls="ico"):
    if name not in ICONS:
        problems.append(f"no icon named {name}")
        return ""
    return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true">{ICONS[name]}</svg>'


def fill_icons(code):
    """{{i:name}} in a template, and <use href="/design/icons.svg#name"/> in an example, become the drawing."""
    code = re.sub(r"\{\{i:([\w-]+)\}\}", lambda m: ico(m.group(1)), code)
    return re.sub(r'<use href="/design/icons\.svg#([\w-]+)"\s*/>', lambda m: ICONS.get(m.group(1)) or ico(m.group(1)), code)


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
    text = re.sub(r"\b[BCDEFGIKLMPQSTUVWY]\d{1,2}\b", code, text)
    while "\0" in text:
        text = re.sub(r"\0(\d+)\0", lambda m: held[int(m.group(1))], text)
    return text


def address(link, here):
    """A link between the files becomes a link between the pages."""
    if link.startswith("#"):
        return HEADS.get((here.split("/")[-1], link[1:]), link)
    if link.startswith(("http:", "https:", "mailto:")):
        return link
    name, _, part = link.partition("#")
    name = name.split("/")[-1]
    if (name, part) in HEADS:
        return HEADS[name, part]
    if name in FILES:
        return FILES[name] + (f"#{part}" if part else "")
    problems.append(f"{here}: a link to {link}, which is not on the site")
    return link


def table(lines, here):
    rows = [[c.strip() for c in re.split(r"(?<!\\)\|", line.strip().strip("|"))] for line in lines]
    head, body = rows[0], rows[2:]
    out = "".join(f"<th>{inline(c, here)}</th>" if c else "<td></td>" for c in head)
    out = f"<thead><tr>{out}</tr></thead><tbody>"
    for row in body:
        out += "<tr>" + "".join(f'<td data-label="{html.escape(head[i])}">{inline(c, here)}</td>'
                                for i, c in enumerate(row)) + "</tr>"
    return f'<section class="s-card"><div class="s-scroll"><table class="s-tbl doc-tbl">{out}</tbody></table></div></section>'


def example(code, kinds):
    kind = " ref-demo--frame" if "frame" in kinds else ""
    kind += "".join(f" ref-demo--{k}" for k in ("tall", "narrow", "still") if k in kinds)
    # An example is one part of this page, not a page: it has no landmark and no address of its own.
    drawn = re.sub(r"(</?)main\b", r"\1div", fill_icons(code)).replace(' id="main"', "").replace('<nav class="s-nav" aria-label="Main"', '<nav class="s-nav" aria-label="Example menu"').replace('aria-label="Back to"', 'aria-label="Example, back to"')
    drawn = re.sub(r'(<nav class="s-pub-nav" aria-label=")Main"', r'\1Example menu"', drawn)
    return (f'<div class="ref-demo{kind}">{drawn}</div><details class="s-det"><summary>Markup</summary>'
            f'{code_block(code)}</details>')


def code_block(code, what="Markup"):
    return (f'<div class="s-code"><div class="s-code-h"><span class="s-code-l">{what}</span>'
            f'<button class="s-btn s-btn3" type="button" data-copy-code>Copy</button></div>'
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
            if here == CO and level in (2, 3) and CALLED.get(words):
                out.append(f'<p class="doc-also">Other kits call it {html.escape(said(CALLED[words]))}.</p>')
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
            rule = re.match(r"\*\*([BCDEFGIKLMPQSTUVWY]\d{1,2})\. ", words)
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
    rows = [("3xl", 600, "LKR 84.2M"), ("2xl", 600, "Payments"), ("xl", 600, "Release this payment?"), ("md", 600, "Why it is on hold"),
            ("base", 500, "On hold"), ("sm", 400, "The amount is above the limit for one officer."), ("xs", 400, "Day, month, year: 14 03 2026")]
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
    ("enter", "A row is added", '<ul class="s-rows" data-mo><li><span class="s-rows-i"><span class="s-rows-t">PAY-204397</span></span></li></ul>'),
    ("leave", "A row is taken away", '<ul class="s-rows" data-mo><li><span class="s-rows-i"><span class="s-rows-t">PAY-204418</span></span></li><li><span class="s-rows-i"><span class="s-rows-t">PAY-204397</span></span></li></ul>'),
    ("flash", "A value changed", '<span class="s-num" data-mo>LKR 1,250,000.00</span>'),
    ("fold", "A part opens", '<div class="s-fold" data-mo><div><p>Only the parts that are needed are shown.</p></div></div>'),
    ("draw", "A line is drawn", '<div data-mo data-chart="spark" style="width:100%"></div>'),
    ("caret", "A model is writing", '<span data-mo>It is over the daily limit</span>'),
]


def show_motion(_):
    return '<div class="doc-mo">' + "".join(
        f'<div class="doc-mo-i"><div class="doc-mo-s">{stage}</div><div class="doc-mo-f"><span>{name}</span><button class="s-btn s-btn3" type="button" data-play="{key}" aria-label="Play: {name}">Play</button></div></div>'
        for key, name, stage in MOMENTS) + "</div>"


def show_charts(_):
    return "".join(f'<section class="s-card"><header><div class="s-card-head"><h3>{title}</h3></div></header><div class="s-pad"><div data-chart="{kind}"></div></div></section>'
                   for kind, title in (("line", "Payments by day"), ("bar", "Payments held by day"), ("stack", "Why payments were held"), ("rows", "Held payments by branch")))


def show_marks(_):
    tiles = ""
    for path in sorted((HERE / "brand").glob("*.svg")):
        drawing = path.read_text().strip()
        name = re.search(r'aria-label="([^"]*)"', drawing).group(1)
        tiles += f'<figure><span class="doc-mark">{re.sub(chr(32) + "role=.*?>", " aria-hidden=" + chr(34) + "true" + chr(34) + ">", drawing, count=1)}</span><figcaption>{name}<small class="s-hint">{path.name}</small></figcaption></figure>'
    return f'<div class="doc-marks">{tiles}</div>'


SHOW = {"marks": show_marks, "motion": show_motion, "charts": show_charts, "colours": show_colours, "type": show_type, "space": show_space, "pad": show_pad, "icons": show_icons, "screen": show_screen,
        "covers": show_covers, "favicon": show_favicon}


# ---- The example screens.
SCREENS = {}
TABS = {"loading": "Loading", "empty": "Empty", "no-match": "No match", "error": "Error", "not-allowed": "Not allowed", "not-found": "Not found",
        "sign-in": "Sign in", "sign-in-mistake": "Mistake", "sign-in-code": "Code", "signed-out": "Signed out", "list": "List", "record": "Record",
        "dashboard": "Dashboard", "form": "Form", "settings": "Settings", "approve": "Decision"}
ROWS = [("PAY-204391", "Over the daily limit", "5,400,000.00", "bad", "Late", "Nuwan Perera", "Today, 09:00"),
        ("PAY-204418", "Over the daily limit", "6,250,000.00", "wait", "On hold", "Nuwan Perera", "Today, 17:00"),
        ("PAY-204397", "Name does not match the account", "184,000.00", "wait", "On hold", "Ishara Mendis", "Today, 17:00"),
        ("PAY-204366", "Account is closed", "22,750.00", "wait", "On hold", "Nobody yet", "21 Dec, 12:00"),
        ("PAY-204352", "Over the daily limit", "7,100,000.00", "wait", "On hold", "Nobody yet", "21 Dec, 12:00"),
        ("PAY-204340", "Over the daily limit", "5,020,000.00", "wait", "On hold", "Ishara Mendis", "21 Dec, 12:00"),
        ("PAY-204318", "Name does not match the account", "61,900.00", "wait", "On hold", "Nobody yet", "21 Dec, 17:00"),
        ("PAY-204307", "Over the daily limit", "9,800,000.00", "info", "Asked the customer", "Nuwan Perera", "21 Dec, 17:00"),
        ("PAY-204299", "Account is closed", "140,250.00", "wait", "On hold", "Nobody yet", "22 Dec, 12:00"),
        ("PAY-204281", "Name does not match the account", "318,000.00", "wait", "On hold", "Ishara Mendis", "22 Dec, 12:00")]


def rows(some, owner=True):
    return "\n".join(
        f'        <tr tabindex="0"><td><a href="record.html">{p}</a></td><td data-label="Reason">{why}</td><td class="s-num" data-label="Amount">LKR {amount}</td>'
        f'<td data-label="State"><span class="s-tag s-tag--{tone}">{state}</span></td>'
        + (f'<td class="s-col-low" data-label="Owner">{who}</td>' if owner else "") + f'<td data-label="Due">{due}</td></tr>'
        for p, why, amount, tone, state, who, due in some)


def bars():
    counts = [40, 96, 210, 388, 412, 301, 260, 334, 290, 150]
    out = '<line x1="0" y1="130" x2="400" y2="130" style="stroke:var(--chart-axis)"/><line x1="0" y1="70" x2="400" y2="70" style="stroke:var(--chart-grid)"/>'
    for n, c in enumerate(counts):
        tall = round(c / 412 * 115, 1)
        out += f'<rect x="{8 + n * 39}" y="{130 - tall}" width="26" height="{tall}" rx="3" style="fill:var(--chart-1)"/>'
        if n % 2 == 0:
            out += f'<text x="{21 + n * 39}" y="146" text-anchor="middle" style="fill:var(--text-secondary);font-size:11px">{n + 7:02d}:00</text>'
    return out


def read_screens():
    folders = [("pages", "shell.html"), ("states", "shell.html"), ("signin", "signin.html")]
    for folder, shell in folders:
        for path in sorted((HERE / "templates" / folder).glob("*.html")):
            head, _, body = path.read_text().partition("\n---\n")
            meta = dict(line.split(": ", 1) for line in head.strip().split("\n"))
            first_three = [("PAY-204391",), ("PAY-204418",), ("PAY-204397",)]
            by_id = {r[0]: r for r in ROWS}
            body = body.replace("{{rows}}", rows(ROWS)).replace("{{rows3}}", rows([by_id[r[0]] for r in first_three], False)).replace("{{bars}}", bars())
            after = ""
            if "<dialog" in body:
                body, _, rest = body.partition("<dialog")
                after = "<dialog" + rest.rstrip()
            page = (HERE / "templates" / shell).read_text().replace("{{main}}", body.rstrip()).replace("{{after}}", after)
            page = page.replace("{{title}}", meta["title"])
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


# ---- The pages.
def nav_html(current):
    out, n = "", 0
    for group, items in MENU:
        body = ""
        for item in items:
            if len(item) == 5:
                on = ' aria-current="page"' if item[2] == current else ""
                body += (f'<li><a class="s-navlink" href="{item[2]}.html"{on}><span class="s-navlink-ic">{ico(item[1])}</span>'
                         f'<span class="s-navlink-t">{item[0]}</span></a></li>')
                continue
            n += 1
            kids = "".join(f'<li><a class="s-navlink" href="{s}.html"{" aria-current=" + chr(34) + "page" + chr(34) if s == current else ""}>'
                           f'<span class="s-navlink-t">{t}</span></a></li>' for s, t, *_ in item[2])
            here = current in [c[0] for c in item[2]]
            body += (f'<li class="s-navp"><button class="s-navlink" type="button" aria-expanded="{str(here).lower()}" aria-controls="m{n}">'
                     f'<span class="s-navlink-ic">{ico(item[1])}</span><span class="s-navlink-t">{item[0]}</span>{ico("chevron-down", "ico s-navlink-ch")}</button>'
                     f'<ul class="s-navsub" id="m{n}">{kids}</ul></li>')
        if group:
            out += f'<div class="s-navgroup"><span class="s-navhead" id="g-{slug(group)}">{group}</span><ul class="s-navl" aria-labelledby="g-{slug(group)}">{body}</ul></div>'
        else:
            on = ' aria-current="page"' if current == "index" else ""
            out += (f'<ul class="s-navl"><li><a class="s-navlink" href="index.html"{on}><span class="s-navlink-ic">{ico("home")}</span>'
                    f'<span class="s-navlink-t">Home</span></a></li>{body}</ul>')
    return out


def wrap(page_slug, title, body, heads):
    aside = ""
    tops = [h for h in heads if h[0] in (2, 3)]
    if len(tops) > 2:
        base = min(h[0] for h in tops)
        items = "".join(f'<li{" class=" + chr(34) + "is-sub" + chr(34) if lvl > base else ""}><a href="#{mark}">{inline(words) if "`" not in words else html.escape(words.replace("`", ""))}</a></li>'
                        for lvl, mark, words in tops if not (lvl > base and len(tops) > 26))
        aside = f'<aside class="doc-toc" aria-label="On this page"><span class="s-aside-h">On this page</span><ol>{items}</ol></aside>'
    page = (HERE / "site-src/page.html").read_text()
    # Every page of this site is in its menu, so none has a way back (M17).
    for key, value in {"title": html.escape(title), "nav": nav_html(page_slug), "body": body, "toc": aside, "version": VERSION,
                       "text": f'<a class="s-btn s-btn3" href="{page_slug}.md">As text</a>' if page_slug not in ("index", "") else "", "search": ico("search"), "down": ico("chevron-down"), "menu": ico("menu"), "close": ico("close")}.items():
        page = page.replace("{{" + key + "}}", value)
    return page


# Other names people look for a thing by, so the search finds it under the word they know.
ALSO = json.loads((HERE / "tools/also.json").read_text())
CALLED = called()


def write_ready():
    """pages/: every example as one finished page, for the package. No gaps to fill in, icons from the sprite."""
    (HERE / "pages").mkdir(exist_ok=True)
    for name, screen in SCREENS.items():
        note = f'<!-- {screen["says"]} From novus-design-kit: change the words and the rows, keep the order. -->\n'
        (HERE / "pages" / f"{name}.html").write_text(screen["ready"].replace("<html", note + "<html", 1))
    about = abouts()
    (HERE / "tools/pages.json").write_text(json.dumps([{"slug": s, "title": t, "about": about[s]} for _, _, (s, t, _) in pages()], indent=1) + "\n")


def main():
    read_screens()
    if "--pages" in sys.argv:
        for words in problems:
            print(words)
        write_ready()
        return bool(problems)
    texts = {}
    for group, parent, (page_slug, title, sources) in pages():
        texts[page_slug] = [(src, part(src, head)) for src, head in sources]
        for src, head in sources:
            if head:
                HEADS[src.split("/")[-1], slug(head)] = f"{page_slug}.html"
        for src, text in texts[page_slug]:
            file = src.split("/")[-1]
            FILES.setdefault(file, f"{page_slug}.html")
            for words in re.findall(r"(?m)^#{2,4} (.+)$", re.sub(r"(?ms)^```.*?^```", "", text)):
                mark = slug(re.sub(r"^\d+\. ", "", words))
                HEADS.setdefault((file, mark), f"{page_slug}.html#{mark}")
            for code in re.findall(r"(?m)^\*\*([BCDEFGIKLMPQSTUVWY]\d{1,2})\. ", text):
                if code in CODES:
                    problems.append(f"{src}: the rule {code} is written twice")
                CODES[code] = f"{page_slug}.html#{code}"
    FILES.update({DL: "principles.html", CO: "page.html", RE: "start.html"})

    known, built, search = kit_classes(), {}, []
    for group, parent, (page_slug, title, sources) in pages():
        body, heads = "", []
        for src, text in texts[page_slug]:
            made, found = markdown(text, src)
            body, heads = body + made, heads + found
            for code in re.findall(r"(?ms)^```html[^\n]*\n(.*?)^```", text):
                check_classes(src, code, known)
        marks = [h[1] for h in heads]
        for mark in {m for m in marks if marks.count(m) > 1}:
            problems.append(f"{page_slug}: two headings make the address #{mark}")
        built[f"{page_slug}.html"] = wrap(page_slug, title, body, heads)
        search.append([title, parent or group or "", f"{page_slug}.html", ""])
        search += [[re.sub("`", "", words), title, f"{page_slug}.html#{mark}", ""] for lvl, mark, words in heads if lvl < 4]
        for code, words in re.findall(r"(?m)^\*\*([BCDEFGIKLMPQSTUVWY]\d{1,2})\. ([^*]+)\*\*", "\n".join(t for _, t in texts[page_slug])):
            search.append([f"{code} {words}", title, f"{page_slug}.html#{code}", "rule"])
    for name, screen in SCREENS.items():
        check_classes(f"screen {name}", screen["page"], known)
        search.append([f"{screen['tab']} screen", "Example screens", f"screens/{name}.html", "screen"])

    for row in search:
        row.append(ALSO.get(row[0], ""))
    for name in set(ALSO) - {row[0] for row in search}:
        problems.append(f"search: nothing is called {name}")

    home = (HERE / "site-src/home.html").read_text()
    home = home.replace("{{components}}", str(len(re.findall(r"(?m)^### ", (HERE / CO).read_text())))).replace("{{icons}}", str(len(ICONS))).replace("{{version}}", VERSION)
    home = home.replace("{{rules}}", str(len(CODES))).replace("{{screens}}", str(len(SCREENS)))
    built["index.html"] = wrap("index", "Novus design system", fill_icons(home), []).replace("<title>Novus design system - Novus design system<", "<title>Novus design system<")

    # Every link inside the site must land.
    ids = {name: set(re.findall(r'\bid="([^"]+)"', page)) for name, page in built.items()}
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
    for name in ("tokens.css", "components.css", "patterns.css", "public.css", "documents.css", "kit.js", "charts.js"):
        shutil.copy(HERE / name, OUT / "design" / name)
    for name in ("design.json", "tokens.json", "llms.txt"):
        shutil.copy(HERE / name, OUT / name)
    shutil.copytree(HERE / "platform", OUT / "platform")
    shutil.copytree(HERE / "templates/public", OUT / "public")
    shutil.copytree(HERE / "documents", OUT / "documents", ignore=shutil.ignore_patterns("*.mjs", "*.py", "__pycache__"))
    for path in list((OUT / "public").glob("*.html")) + list((OUT / "documents").glob("*.html")):
        path.write_text(re.sub(r'href="\.\./(?=tokens|documents)', 'href="../design/', path.read_text().replace('href="/favicon.svg"', 'href="/design/icon.svg"').replace("/design/", "../design/")))
    shutil.copytree(HERE / "brand", OUT / "brand")
    # Each page as plain text, for assistants and for whoever prefers it. Links go to the text of the other pages.
    whole = []
    for group, parent, (page_slug, title, sources) in pages():
        words = "\n\n".join(re.sub(r"(?m)^<!-- show: .*?-->\n?", "", re.sub(r"(?m)^# .+\n", "", text)).strip() for _, text in texts[page_slug])
        words = re.sub(r"\]\((?!https?:|mailto:)([^)\s]+)\)", lambda m: "](" + re.sub(r"\.html(?=#|$)", ".md", address(m.group(1), sources[0][0])) + ")", words)
        (OUT / f"{page_slug}.md").write_text(f"# {title}\n\nNovus design system {VERSION}\n\n{words}\n")
        whole.append(f"# {title}\n\n{words}\n")
    (OUT / "llms-full.txt").write_text(f"Novus design system {VERSION}. Every guide and every component, in one file.\n\n" + "\n\n".join(whole))
    (OUT / "versions.json").write_text((HERE / "site-src/versions.json").read_text().replace("{{version}}", VERSION))
    shutil.copytree(HERE / "fonts", OUT / "design/fonts")
    shutil.copy(HERE / "icons/icons.svg", OUT / "design/icons.svg")
    for path in (HERE / "site-src/favicon").iterdir():
        if path.name != "head.html":
            shutil.copy(path, OUT / "design" / path.name)
    for name in ("site.css", "site.js", "zones.js", "invoice-2231-1.svg"):
        shutil.copy(HERE / "site-src" / name, OUT / name)
    (OUT / ".nojekyll").write_text("")
    for name, page in built.items():
        (OUT / name).write_text(page)
    lost = (wrap("", "Not found", '<div class="s-empty s-empty--page"><h1>This page does not exist</h1>'
                                      '<span>It may be in the old version, 0.x.</span>'
                                      '<div class="s-cluster"><a class="s-btn" href="index.html">Go to the first page</a><a class="s-btn s-btn3" href="v0/">See the old version</a></div></div>', []))
    # Any address can be the lost one, so this page finds its files from the top of the site.
    (OUT / "404.html").write_text(lost.replace("<head>", '<head>\n<base href="/">', 1))
    (OUT / "search.js").write_text("window.NOVUS_SEARCH=" + json.dumps(search, ensure_ascii=False, separators=(",", ":")) + ";\n")
    for name, screen in SCREENS.items():
        page = screen["page"].replace('href="/favicon.svg"', 'href="/design/icon.svg"').replace("/design/", "../design/").replace("</body>", '<script src="../zones.js"></script>\n</body>')
        (OUT / "screens" / f"{name}.html").write_text(page)
    size = sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file())
    print(f"site/: {len(built)} pages, {len(SCREENS)} screens, {len(search)} search entries, {size // 1024} KB")
    return False


if __name__ == "__main__":
    sys.exit(main())
