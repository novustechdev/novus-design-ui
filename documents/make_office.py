#!/usr/bin/env python3
"""Makes the Office files of the Novus design system: novus.pptx, novus.docx and novus.xlsx.

    python3 make_office.py                     all three, in Geist
    python3 make_office.py pptx                only one of them
    python3 make_office.py --font Arial        novus-arial.pptx and so on, for files people outside will edit
    python3 make_office.py --out some/folder   somewhere else
    python3 make_office.py fonts               ../fonts/ttf again, from the web fonts. Needs fontTools

The colours come from ../tokens.css and the typeface from ../fonts/ttf, so run it again after a token changes.
It needs python-pptx and openpyxl. The Word file is written here, part by part, and needs nothing.

PowerPoint and Excel show Geist only where it is installed: the files are in fonts/ttf. The Word file carries it.
"""
import argparse, datetime as dt, random, re, sys, uuid, zipfile
from pathlib import Path
from xml.sax.saxutils import escape

HERE = Path(__file__).resolve().parent
KIT = HERE.parent
WHEN = dt.datetime(2026, 12, 20, 9, 0)

# ---- Tokens: the light theme, which is the first block of tokens.css ----
_css = (KIT / "tokens.css").read_text(encoding="utf-8")


def token(name):
    """The light value of a colour token, as Office writes it: 0B5FB8."""
    found = re.search(r"--%s:\s*#([0-9A-Fa-f]{6})\b" % re.escape(name), _css)
    if not found:
        sys.exit(f"tokens.css has no --{name}")
    return found[1].upper()


TEXT, SECOND, MUTED, WHITE = token("text"), token("text-secondary"), token("text-muted"), token("surface")
PAGE, BORDER, STRONG = token("bg"), token("border"), token("border-strong")
ACCENT, SOFT = token("accent"), token("accent-subtle")
NAVY, NAVY_LINE, NAVY_TEXT, NAVY_MARK = token("rail"), token("rail-on"), token("rail-text"), token("rail-mark")
AI_WASH, AI_INK = token("ai-wash"), token("ai-badge-ink")


class Face:
    """Geist has a file for each weight, so a title names the weight. Any other face uses its own bold."""

    def __init__(self, name):
        self.geist = name == "Geist"
        self.body = name
        self.head = "Geist SemiBold" if self.geist else name
        self.mono = "Geist Mono" if self.geist else "Courier New"
        self.b = "0" if self.geist else "1"


def theme(face, kind="a"):
    """One theme for all three. Accents 1 to 4 are the chart colours in their order, 5 is the quiet grey, 6 the blue."""
    slot = lambda tag, value: f'<a:{tag}><a:srgbClr val="{value}"/></a:{tag}>'
    colours = "".join(slot(*pair) for pair in [
        ("dk1", TEXT), ("lt1", WHITE), ("dk2", NAVY), ("lt2", PAGE), ("accent1", token("chart-1")), ("accent2", token("chart-2")),
        ("accent3", token("chart-3")), ("accent4", token("chart-4")), ("accent5", MUTED), ("accent6", ACCENT),
        ("hlink", token("accent-text")), ("folHlink", SECOND)])
    font = lambda tag, name: f'<a:{tag}><a:latin typeface="{name}"/><a:ea typeface=""/><a:cs typeface=""/></a:{tag}>'
    fill = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'
    line = lambda w: f'<a:ln w="{w}" cap="flat" cmpd="sng" algn="ctr">{fill}<a:prstDash val="solid"/></a:ln>'
    none = "<a:effectStyle><a:effectLst/></a:effectStyle>"
    shape = (f'<a:spDef><a:spPr><a:solidFill><a:schemeClr val="bg2"/></a:solidFill><a:ln><a:noFill/></a:ln></a:spPr>'
             f'<a:bodyPr rtlCol="0" anchor="ctr"/><a:lstStyle><a:defPPr algn="l"><a:defRPr sz="1600"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill></a:defRPr></a:defPPr></a:lstStyle></a:spDef>'
             f'<a:lnDef><a:spPr><a:ln w="19050"><a:solidFill><a:schemeClr val="accent5"/></a:solidFill></a:ln></a:spPr><a:bodyPr/><a:lstStyle/></a:lnDef>')
    return (f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Novus">'
            f'<a:themeElements><a:clrScheme name="Novus">{colours}</a:clrScheme>'
            f'<a:fontScheme name="Novus">{font("majorFont", face.head)}{font("minorFont", face.body)}</a:fontScheme>'
            f'<a:fmtScheme name="Novus"><a:fillStyleLst>{fill * 3}</a:fillStyleLst><a:lnStyleLst>{line(9525)}{line(19050)}{line(25400)}</a:lnStyleLst>'
            f'<a:effectStyleLst>{none * 3}</a:effectStyleLst><a:bgFillStyleLst>{fill * 3}</a:bgFillStyleLst></a:fmtScheme></a:themeElements>'
            f'<a:objectDefaults>{shape if kind == "p" else ""}</a:objectDefaults><a:extraClrSchemeLst/></a:theme>').encode()


APP = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">'
       "<Application>Novus design system</Application><Company>Novus Technologies</Company></Properties>")


def settle(path, change=None):
    """Writes the file again with one date on every part and no folder entries, so the same input makes the same file."""
    with zipfile.ZipFile(path) as old:
        parts = [(i.filename, old.read(i)) for i in old.infolist() if not i.is_dir()]
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as new:
        for name, data in parts:
            info = zipfile.ZipInfo(name, (2026, 12, 20, 9, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            new.writestr(info, change(name, data) if change else data)


# ---- What the samples say. All of it is made up, and the same as in report.html and slides.html. ----
WEEKS = ["1 to 7 Nov", "8 to 14 Nov", "15 to 21 Nov", "22 to 30 Nov"]
REASONS = [("Over the team's budget", (148, 162, 171, 221), 702, 671, 22, "3%"), ("Supplier is not approved yet", (79, 82, 77, 93), 331, 268, 52, "16%"),
           ("Cost centre is closed", (36, 34, 41, 37), 148, 58, 86, "58%"), ("New supplier", (22, 27, 24, 30), 103, 96, 4, "4%")]


# ======================================================================== The typeface, one file for each weight
def make_fonts():
    """The same letters as the web font. Every digit has one width, because Office cannot ask for that by itself."""
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    folder = KIT / "fonts" / "ttf"
    folder.mkdir(exist_ok=True)
    (folder / "GEIST-LICENSE.txt").write_bytes((KIT / "fonts" / "GEIST-LICENSE.txt").read_bytes())
    for family, source, weights in (("Geist", "geist.woff2", {"Regular": 400, "Medium": 500, "SemiBold": 600, "Bold": 700}), ("Geist Mono", "geist-mono.woff2", {"Regular": 400, "SemiBold": 600})):
        for weight, number in weights.items():
            font = instantiateVariableFont(TTFont(KIT / "fonts" / source, recalcTimestamp=False), {"wght": number})
            font.flavor = None
            swaps = {}
            for feature in font["GSUB"].table.FeatureList.FeatureRecord:
                if feature.FeatureTag == "tnum":
                    for index in feature.Feature.LookupListIndex:
                        for part in font["GSUB"].table.LookupList.Lookup[index].SubTable:
                            swaps.update(getattr(getattr(part, "ExtSubTable", part), "mapping", {}))
            for table in font["cmap"].tables:
                for code in range(ord("0"), ord("9") + 1):
                    if code in table.cmap:
                        table.cmap[code] = swaps.get(table.cmap[code], table.cmap[code])
            own = weight in ("Regular", "Bold")  # Office knows four styles to a family, so the others are families
            names, file = font["name"], f"{family.replace(' ', '')}-{weight}"
            for number_id in (16, 17, 21, 22, 25):
                names.removeNames(nameID=number_id)
            say = {1: family if own else f"{family} {weight}", 2: weight if own else "Regular", 3: f"1.4;Novus;{file}", 4: f"{family} {weight}" if weight != "Regular" or own else family, 6: file}
            if not own:
                say.update({16: family, 17: weight})
            for number_id, words in say.items():
                names.removeNames(nameID=number_id)
                names.setName(words, number_id, 3, 1, 0x409)
            os2 = font["OS/2"]
            os2.usWeightClass, os2.fsType = number, 0
            os2.fsSelection = (os2.fsSelection & ~0b1100001) | (0b100000 if weight == "Bold" else 0b1000000)
            font["head"].macStyle = 1 if weight == "Bold" else 0
            font.save(folder / f"{file}.ttf")
            print(f"{folder / file}.ttf: {(folder / (file + '.ttf')).stat().st_size // 1024} KB")


# ======================================================================== PowerPoint
def make_pptx(path, face):
    from pptx import Presentation
    from pptx.chart.data import CategoryChartData
    from pptx.dml.color import RGBColor
    from pptx.enum.chart import XL_CHART_TYPE, XL_LEGEND_POSITION
    from pptx.enum.dml import MSO_THEME_COLOR
    from pptx.enum.text import PP_ALIGN
    from pptx.opc.constants import CONTENT_TYPE as CT, RELATIONSHIP_TYPE as RT
    from pptx.opc.packuri import PackURI
    from pptx.oxml import parse_xml
    from pptx.parts.slide import SlideLayoutPart
    from pptx.util import Emu, Pt

    PX = 9525  # A slide is 1280 by 720 px, as in slides.html, so every place below can be read in pixels.
    NS = ('xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
          'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"')
    TITLE, BODY, SMALL, FOOT, BIG, HUGE = 3200, 1800, 1600, 1400, 3800, 4800
    LEFT, WIDE = 72, 1136

    scheme = lambda name, extra="": f'<a:solidFill><a:schemeClr val="{name}">{extra}</a:schemeClr></a:solidFill>'
    rgb = lambda value: f'<a:solidFill><a:srgbClr val="{value}"/></a:solidFill>'
    soft = scheme("accent1", '<a:lumMod val="10000"/><a:lumOff val="90000"/>')
    tx, quiet, second, blue, on_navy = scheme("tx1"), scheme("accent5"), rgb(SECOND), scheme("accent6"), rgb(NAVY_TEXT)
    MAJOR = '<a:latin typeface="+mj-lt"/>'

    def level(n, size, fill=tx, head=False, after=0, bullet="", line=110, before=0):
        """One level of a text style. bullet: '', 'dot' or 'number'."""
        indent = {"": 'marL="0" indent="0"', "dot": 'marL="257175" indent="-257175"', "number": 'marL="571500" indent="-571500"'}[bullet]
        mark = {"": "<a:buNone/>", "dot": f'<a:buClr><a:schemeClr val="accent5"/></a:buClr><a:buFont typeface="Arial"/><a:buChar char="&#8226;"/>',
                "number": f'<a:buClr><a:schemeClr val="accent6"/></a:buClr><a:buFont typeface="+mj-lt"/><a:buAutoNum type="arabicPlain"/>'}[bullet]
        return (f'<a:lvl{n}pPr {indent} algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:lnSpc><a:spcPct val="{line * 1000}"/></a:lnSpc>'
                f'<a:spcBef><a:spcPts val="{before}"/></a:spcBef><a:spcAft><a:spcPts val="{after}"/></a:spcAft>{mark}'
                f'<a:defRPr sz="{size}" b="{face.b if head else 0}" i="0" kern="1200" spc="{-15 if head else 0}">{fill}{MAJOR if head else "<a:latin typeface=%s+mn-lt%s/>" % (chr(34), chr(34))}</a:defRPr></a:lvl{n}pPr>')

    ids = iter(range(2, 100000))
    xfrm = lambda x, y, w, h: f'<a:xfrm><a:off x="{round(x * PX)}" y="{round(y * PX)}"/><a:ext cx="{round(w * PX)}" cy="{round(h * PX)}"/></a:xfrm>'
    prompt_text = lambda levels: "".join(f'<a:p><a:pPr lvl="{n}"/><a:r><a:rPr lang="en-GB"/><a:t>{escape(words)}</a:t></a:r></a:p>' for n, words in enumerate(levels))

    def hold(name, kind, idx, box, prompt, levels="", anchor="t", fill="", pad=0):
        """A placeholder. The prompt says what belongs there, one line for each level."""
        what = f'type="{kind}" ' if kind else ""
        where = f'idx="{idx}"' if idx else ""
        shape = f'<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val {round(14 / min(box[2:]) * 100000)}"/></a:avLst></a:prstGeom>' if fill else '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>'
        inset = round(pad * PX)
        return (f'<p:sp><p:nvSpPr><p:cNvPr id="{next(ids)}" name="{name}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph {what}{where}/></p:nvPr></p:nvSpPr>'
                f'<p:spPr>{xfrm(*box)}{shape}{fill}</p:spPr><p:txBody><a:bodyPr lIns="{inset}" tIns="{inset}" rIns="{inset}" bIns="{inset}" anchor="{anchor}"><a:noAutofit/></a:bodyPr>'
                f'<a:lstStyle>{levels}</a:lstStyle>{prompt_text([prompt] if isinstance(prompt, str) else prompt)}</p:txBody></p:sp>')

    def words(name, box, body, size, fill, align="l"):
        """A fixed line of text on the master: the deck's name and the slide's number."""
        return (f'<p:sp><p:nvSpPr><p:cNvPr id="{next(ids)}" name="{name}"/><p:cNvSpPr txBox="1"/><p:nvPr userDrawn="1"/></p:nvSpPr><p:spPr>{xfrm(*box)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr>'
                f'<p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="ctr"><a:noAutofit/></a:bodyPr><a:lstStyle/><a:p><a:pPr algn="{align}"/>'
                + body.replace("RPR", f'<a:rPr lang="en-GB" sz="{size}">{fill}<a:latin typeface="+mn-lt"/></a:rPr>') + '</a:p></p:txBody></p:sp>')

    # -- The line art of the covers, in shapes: it stays on the right, clear of the words.
    def art():
        def split(p, t):
            rows = [p]
            while len(rows[-1]) > 1:
                rows.append([tuple(a + (b - a) * t for a, b in zip(m, n)) for m, n in zip(rows[-1], rows[-1][1:])])
            return [r[0] for r in rows], [r[-1] for r in rows][::-1]

        def cut(p, a, b):
            return split(split(p, b)[0], a / b)[1] if a else split(p, b)[0]

        place = lambda pts: [(x * 1.6, y * 1.6 - 360) for x, y in pts]
        down = place([(600, -40), (560, 200), (700, 360), (620, 560)])
        end = place([(620, 560), (520, 820), (640, 940), (640, 940)])
        across = place([(470, 260), (640, 360), (720, 380), (860, 240)])
        top = place([(300, 216), (360, 204), (420, 230), (470, 260)])
        rise = place([(480, 640), (660, 520), (760, 460), (860, 540)])

        def inside(p):
            ok = [i / 400 for i in range(401) if 0 <= (q := split(p, i / 400)[0][-1])[0] <= 1280 and 0 <= q[1] <= 720]
            return cut(p, ok[0], ok[-1])

        def curve(p, colour, width):
            xs, ys = [x for x, _ in p], [y for _, y in p]
            x0, y0, w, h = min(xs), min(ys), max(max(xs) - min(xs), 1), max(max(ys) - min(ys), 1)
            at = lambda q: f'<a:pt x="{round((q[0] - x0) * PX)}" y="{round((q[1] - y0) * PX)}"/>'
            return (f'<p:sp><p:nvSpPr><p:cNvPr id="{next(ids)}" name="Line"/><p:cNvSpPr/><p:nvPr userDrawn="1"/></p:nvSpPr><p:spPr>{xfrm(x0, y0, w, h)}<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/>'
                    f'<a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="{round(w * PX)}" h="{round(h * PX)}" fill="none"><a:moveTo>{at(p[0])}</a:moveTo><a:cubicBezTo>{"".join(map(at, p[1:]))}</a:cubicBezTo></a:path></a:pathLst></a:custGeom>'
                    f'<a:noFill/><a:ln w="{width}" cap="rnd">{rgb(colour)}<a:round/></a:ln></p:spPr></p:sp>')

        def node(p):
            return (f'<p:sp><p:nvSpPr><p:cNvPr id="{next(ids)}" name="Point"/><p:cNvSpPr/><p:nvPr userDrawn="1"/></p:nvSpPr><p:spPr>{xfrm(p[0] - 8, p[1] - 8, 16, 16)}<a:prstGeom prst="ellipse"><a:avLst/></a:prstGeom>'
                    f'{scheme("tx2")}<a:ln w="19050">{rgb(NAVY_TEXT)}</a:ln></p:spPr></p:sp>')

        # The rising line starts where it meets the one that comes down, clear of the words.
        far = lambda pair: sum((a - b) ** 2 for a, b in zip(split(rise, pair[0])[0][-1], split(down, pair[1])[0][-1]))
        rise = cut(rise, min(((i / 200, j / 200) for i in range(1, 200) for j in range(100, 201)), key=far)[0], 1)
        seen = inside(down)
        shapes = [curve(inside(p), NAVY_LINE, 19050) for p in (top, across, down, end, rise)]
        shapes += [curve(cut(seen, 0, .34), NAVY_MARK, 25400), curve(cut(seen, .66, 1), NAVY_MARK, 25400)]
        shapes += [node(split(seen, .34)[0][-1]), node(rise[0]), node(across[0])]
        gid = next(ids)
        full = f'<a:off x="0" y="0"/><a:ext cx="{1280 * PX}" cy="{720 * PX}"/>'
        return (f'<p:grpSp><p:nvGrpSpPr><p:cNvPr id="{gid}" name="Line art"><a:extLst><a:ext uri="{{C183D7F6-B498-43B3-948B-1728B52AA6E4}}"><adec:decorative xmlns:adec="http://schemas.microsoft.com/office/drawing/2017/decorative" val="1"/></a:ext></a:extLst></p:cNvPr>'
                f'<p:cNvGrpSpPr/><p:nvPr userDrawn="1"/></p:nvGrpSpPr><p:grpSpPr><a:xfrm>{full}{full.replace("a:off", "a:chOff").replace("a:ext ", "a:chExt ")}</a:xfrm></p:grpSpPr>{"".join(shapes)}</p:grpSp>')

    # D6: the logo as it is drawn, with Technologies under the word. 52 px high at the top of the title and the closing, 30 px in every foot.
    mark = lambda rid, box=(LEFT, 48, 52 * 900 / 279, 52): (f'<p:pic><p:nvPicPr><p:cNvPr id="{next(ids)}" name="Novus Technologies" descr="Novus Technologies"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr userDrawn="1"/></p:nvPicPr>'
                        f'<p:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>{xfrm(*box)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>')
    FOOT_LOGO = (LEFT, 643, 30 * 900 / 279, 30)

    title = lambda prompt="Say the finding in one sentence": hold("Title", "title", None, (LEFT, 56, WIDE, 104), prompt)
    tree = lambda shapes: ('<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'
                           + "".join(shapes) + "</p:spTree>")
    back = lambda fill: f"<p:bg><p:bgPr>{fill}<a:effectLst/></p:bgPr></p:bg>"
    navy_title = lambda size, box, prompt: hold("Title", "title", None, box, prompt, level(1, size, scheme("bg1"), True, line=100), "b")
    navy_line = lambda prompt: hold("Line under the title", "body", 1, (LEFT, 424, 1000, 64), prompt, level(1, BODY, on_navy))

    quarter = (WIDE - 3 * 24) / 4
    half = (WIDE - 48) / 2
    figure = level(1, HUGE, tx, True, line=95) + level(2, BODY, tx, True, before=200) + level(3, SMALL, second, before=200)
    step = level(1, BODY, blue, True, after=600) + level(2, BODY, tx, True, after=400, line=105) + level(3, SMALL, second)
    versus = level(1, BODY, tx, True, after=800) + level(2, 2800, tx, True, line=100, before=1400) + level(3, SMALL, second)
    heading, dots = level(1, 2000, tx, True), level(1, BODY, tx, after=800, bullet="dot") + level(2, SMALL, second, after=600, bullet="dot")
    four = lambda: [(LEFT + i * (quarter + 24)) for i in range(4)]

    LAYOUTS = [
        ("Title", True, lambda: [art(), "MARK", navy_title(HUGE, (LEFT, 200, 860, 208), "What the deck is about"), navy_line("What it is for. Who speaks, and the date")]),
        ("Agenda", False, lambda: [title("What we cover today"), hold("Lines", "body", 1, (LEFT, 208, WIDE, 400), "At most five lines", level(1, 2000, tx, after=1800, bullet="number"))]),
        ("Section", True, lambda: [navy_title(BIG, (LEFT, 232, 1000, 176), "The name of the part"), navy_line("Part 1 of 4"), "FOOTMARK"]),
        ("Statement", False, lambda: [hold("Title", "title", None, (LEFT, 200, 960, 216), "The one thing to remember, in at most 20 words", level(1, BIG, tx, True, line=105), "b"), hold("Where it comes from", "body", 1, (LEFT, 440, 960, 40), "Where it comes from", level(1, BODY, second))]),
        ("Figures", False, lambda: [title()] + [hold(f"Figure {i + 1}", "body", 11 + i, (x, 248, quarter, 200), ["0", "What it is", "What it is against"], figure) for i, x in enumerate(four())]),
        ("Two columns", False, lambda: [title()] + [piece for i in range(2) for piece in (
            hold(f"Heading {i + 1}", "body", 11 + 2 * i, (LEFT + i * (half + 48), 228, half, 36), "A heading", heading),
            hold(f"Text {i + 1}", "body", 12 + 2 * i, (LEFT + i * (half + 48), 280, half, 320), "At most four short lines", dots))]),
        ("Table", False, lambda: [title(), hold("Table", "tbl", 11, (LEFT, 200, WIDE, 400), "At most six rows and five columns", level(1, BODY, quiet))]),
        ("Chart", False, lambda: [title("Say what the chart shows"), hold("Chart", "chart", 11, (LEFT, 176, WIDE, 416), "One chart", level(1, BODY, quiet)), hold("Note", "body", 12, (LEFT, 604, WIDE, 28), "What it counts, and from when to when", level(1, FOOT, quiet))]),
        ("Process", False, lambda: [title()] + [hold(f"Step {i + 1}", "body", 11 + i, (x, 220, quarter, 236), [str(i + 1), "What happens", "Who does it, or what to know"], step, fill=scheme("bg2"), pad=20) for i, x in enumerate(four())]),
        ("Comparison", False, lambda: [title()] + [hold(("Before", "After")[i], "body", 11 + i, (LEFT + i * (half + 48), 184, half, 420), [("Now", "After")[i], "0", "What it is, the same rows on both sides"], versus, fill=(scheme("bg2"), soft)[i], pad=28) for i in range(2)]),
        ("Decision", False, lambda: [title("What we ask for today"), hold("What we ask", "body", 11, (LEFT, 184, WIDE, 124), ["The decision in one sentence", "From when, and what stays as it is"], level(1, 2000, tx, True, after=500) + level(2, BODY), "ctr", soft, 24)] + [piece for i in range(2) for piece in (
            hold(f"Heading {i + 1}", "body", 12 + 2 * i, (LEFT + i * (half + 48), 356, half, 36), ("If yes", "If not now")[i], heading),
            hold(f"Text {i + 1}", "body", 13 + 2 * i, (LEFT + i * (half + 48), 404, half, 200), "What happens next", level(1, BODY, after=800)))]),
        ("Closing", True, lambda: [art(), "MARK", navy_title(BIG, (LEFT, 232, 1000, 176), "Who to ask"), navy_line("How to reach them, and where the rest is")]),
    ]

    prs = Presentation()
    prs.slide_width, prs.slide_height = Emu(1280 * PX), Emu(720 * PX)
    package, master = prs.part.package, prs.slide_master
    for rel in master.part.rels.values():
        if rel.reltype == RT.THEME:
            rel.target_part._blob = theme(face, "p")

    # -- The master: the foot of every white slide, and the text styles everything inherits.
    levels = level(1, BODY, tx, after=800, bullet="dot") + level(2, SMALL, second, after=600, bullet="dot") + "".join(level(n, SMALL, second, after=600) for n in range(3, 10))
    foot_rid = master.part.get_or_add_image_part(str(HERE / "logos" / "novus-logo-colour.png"))[1]
    new = parse_xml(f'<p:sldMaster {NS}><p:cSld>{back(scheme("bg1"))}' + tree([
        hold("Title", "title", None, (LEFT, 56, WIDE, 104), "Say the finding in one sentence"),
        hold("Text", "body", 1, (LEFT, 208, WIDE, 400), ["At most four short lines", "A detail"]),
        mark(foot_rid, FOOT_LOGO),
        words("Deck name", (390, 644, 500, 28), "<a:r>RPR<a:t>Fewer waits, same checks</a:t></a:r>", FOOT, quiet, "ctr"),
        words("Slide number", (1108, 656, 100, 28), '<a:fld id="{B6F15528-21DE-4FAA-801E-634DDDAF4B2B}" type="slidenum">RPR<a:t>1</a:t></a:fld>', FOOT, quiet, "r"),
    ]) + f'</p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>'
        f'<p:txStyles><p:titleStyle>{level(1, TITLE, tx, True, line=102)}</p:titleStyle><p:bodyStyle>{levels}</p:bodyStyle><p:otherStyle>{"".join(level(n, BODY) for n in range(1, 10))}</p:otherStyle></p:txStyles></p:sldMaster>')
    old = master.part._element
    new.find("{*}clrMap").addnext(old.find("{*}sldLayoutIdLst"))
    for child in list(old):
        old.remove(child)
    for child in list(new):
        old.append(child)

    # -- The layouts. The file python-pptx starts from has eleven, and the twelfth is added beside them.
    blank = f'<p:sldLayout {NS} preserve="1" userDrawn="1"><p:cSld name="x">{tree([])}</p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>'
    while len(prs.slide_layouts) < len(LAYOUTS):
        n = len(prs.slide_layouts) + 1
        part = SlideLayoutPart.load(PackURI(f"/ppt/slideLayouts/slideLayout{n}.xml"), CT.PML_SLIDE_LAYOUT, package, blank.encode())
        part.relate_to(master.part, RT.SLIDE_MASTER)
        listing = old.find("{*}sldLayoutIdLst")
        last = max(int(i.get("id")) for i in listing)
        listing.append(parse_xml(f'<p:sldLayoutId {NS} id="{last + 1}" r:id="{master.part.relate_to(part, RT.SLIDE_LAYOUT)}"/>'))
    for layout, (name, navy, shapes) in zip(prs.slide_layouts, LAYOUTS):
        rid = layout.part.get_or_add_image_part(str(HERE / "logos" / "novus-logo-white.png"))[1] if navy else ""
        drawn = [mark(rid) if piece == "MARK" else mark(rid, FOOT_LOGO) if piece == "FOOTMARK" else piece for piece in shapes()]
        made = parse_xml(f'<p:sldLayout {NS} preserve="1" userDrawn="1"{" showMasterSp=%s0%s" % (chr(34), chr(34)) if navy else ""}><p:cSld name="{name}">{back(scheme("tx2")) if navy else ""}{tree(drawn)}</p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>')
        node = layout.part._element
        for key in list(node.attrib):
            del node.attrib[key]
        for key, value in made.attrib.items():
            node.set(key, value)
        for child in list(node):
            node.remove(child)
        for child in list(made):
            node.append(child)

    # -- The look of a table, and the one a new table gets.
    style = "{6E6F7675-7320-4B69-7431-2E3400000001}"
    edge = lambda tag, colour, w=9525: f'<a:{tag}><a:ln w="{w}" cmpd="sng">{rgb(colour)}</a:ln></a:{tag}>'
    bare = lambda *tags: "".join(f"<a:{t}><a:ln><a:noFill/></a:ln></a:{t}>" for t in tags)
    table_styles = (f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<a:tblStyleLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" def="{style}"><a:tblStyle styleId="{style}" styleName="Novus">'
                    f'<a:wholeTbl><a:tcTxStyle><a:fontRef idx="minor"/><a:schemeClr val="tx1"/></a:tcTxStyle><a:tcStyle><a:tcBdr>{bare("left", "right", "top", "bottom")}{edge("insideH", BORDER)}{bare("insideV")}</a:tcBdr><a:fill><a:noFill/></a:fill></a:tcStyle></a:wholeTbl>'
                    f'<a:lastRow><a:tcTxStyle b="on"><a:fontRef idx="minor"/><a:schemeClr val="tx1"/></a:tcTxStyle><a:tcStyle><a:tcBdr>{edge("top", STRONG)}</a:tcBdr></a:tcStyle></a:lastRow>'
                    f'<a:firstRow><a:tcTxStyle><a:fontRef idx="minor"/><a:schemeClr val="accent5"/></a:tcTxStyle><a:tcStyle><a:tcBdr>{edge("bottom", STRONG)}</a:tcBdr></a:tcStyle></a:firstRow></a:tblStyle></a:tblStyleLst>')
    for rel in prs.part.rels.values():
        if rel.reltype.endswith("/tableStyles"):
            rel.target_part._blob = table_styles.encode()

    # -- One slide for each layout.
    by_name = {layout.name: layout for layout in prs.slide_layouts}

    def slide(layout, texts):
        made = prs.slides.add_slide(by_name[layout])
        for holder in made.placeholders:
            lines = texts.get(holder.placeholder_format.idx)
            if lines is None:
                continue
            frame = holder.text_frame
            for n, line in enumerate([lines] if isinstance(lines, str) else lines):
                deep, line = line if isinstance(line, tuple) else (0, line)
                para = frame.paragraphs[0] if n == 0 else frame.add_paragraph()
                para.level = deep
                para.add_run().text = line
        return made

    def table(made, rows, widths, total=False):
        holder = next(h for h in made.placeholders if h.placeholder_format.idx == 11)
        frame = holder.insert_table(len(rows), len(rows[0]))
        grid = frame.table
        grid.last_row = total
        grid.horz_banding = False
        frame._element.find(".//{*}tableStyleId").text = style
        for column, width in zip(grid.columns, widths):
            column.width = Emu(round(width * PX))
        for r, row in enumerate(rows):
            grid.rows[r].height = Emu(52 * PX)
            for c, value in enumerate(row):
                cell = grid.cell(r, c)
                cell.margin_left, cell.margin_right = Emu(0), Emu(16 * PX if c < len(row) - 1 else 0)
                cell.vertical_anchor = 3
                run = cell.text_frame.paragraphs[0].add_run()
                run.text, run.font.size = value, Pt(16)
                cell.text_frame.paragraphs[0].alignment = PP_ALIGN.RIGHT if c else PP_ALIGN.LEFT
        return frame

    def describe(frame, text):
        frame._element.find(".//{*}cNvPr").set("descr", text)

    levels3 = lambda *rows: [(i % 3, row) for i, row in enumerate(rows)]
    slide("Title", {0: "Fewer waits, same checks", 1: "A new budget for known suppliers. Alex Morgan, 4 Dec 2026"})
    slide("Agenda", {0: "What we cover today", 1: ["What was flagged in November", "Why most budget flags are approved", "What a new budget would do", "The decision we need"]})
    slide("Section", {0: "What was flagged in November", 1: "Part 1 of 4"})
    slide("Statement", {0: "Approvers let through 96 of every 100 requests flagged for the budget.", 1: "671 of 702 requests, November 2026"})
    slide("Figures", {0: "One request in 167 was flagged", 11: levels3("1,284", "Requests flagged", "0.6% of those sent"), 12: levels3("1,093", "Approved", "85% of those flagged"), 13: levels3("164", "Sent back", "13% of those flagged"), 14: levels3("27", "Still waiting", "All from after 26 Nov")})
    slide("Two columns", {0: "The budget is old, and orders have grown", 11: "The budget", 12: ["USD 5,000 a day for every team", "Set in 2021 and not changed since", "One budget for new and known suppliers"], 13: "The requests it flags", 14: ["Monthly contracts, 288", "A supplier used before, 241", "Laptops and desks, 97"]})
    shown = table(slide("Table", {0: "The budget check flags the most and stops the least"}),
                  [["Reason", "Flagged", "Approved", "Sent back", "Sent back, share"]] + [[r[0], str(r[2]), str(r[3]), str(r[4]), r[5]] for r in REASONS] + [["All", "1,284", "1,093", "164", "13%"]],
                  [416, 160, 180, 180, 200], total=True)
    describe(shown, "Requests flagged in November 2026 by reason, with how many were approved and sent back.")

    made = slide("Chart", {0: "Budget flags grew every week of November", 12: "Requests flagged each week. The last bar is nine days, not seven."})
    data = CategoryChartData()
    data.categories = WEEKS
    for name, values, *_ in REASONS:
        data.add_series(name, values)
    frame = next(h for h in made.placeholders if h.placeholder_format.idx == 11).insert_chart(XL_CHART_TYPE.COLUMN_STACKED, data)
    describe(frame, "Requests flagged each week of November, by reason. It rises from 285 to 381, and the team's budget is the largest part every week.")
    chart = frame.chart
    chart.font.size, chart.font.color.theme_color = Pt(14), MSO_THEME_COLOR.ACCENT_5
    chart.has_title, chart.has_legend = False, True
    chart.legend.position, chart.legend.include_in_layout = XL_LEGEND_POSITION.TOP, False
    plot = chart.plots[0]
    plot.gap_width, plot.overlap = 90, 100
    for n, series in enumerate(plot.series):
        series.format.fill.solid()
        series.format.fill.fore_color.theme_color = MSO_THEME_COLOR.ACCENT_1 + n
        series.format.line.color.theme_color = MSO_THEME_COLOR.BACKGROUND_1
        series.format.line.width = Pt(1)
    value, names = chart.value_axis, chart.category_axis
    value.major_gridlines.format.line.color.rgb = RGBColor.from_string(BORDER)
    value.major_gridlines.format.line.width = Pt(.75)
    value.format.line.fill.background()
    value.major_unit, value.maximum_scale = 100, 400
    names.format.line.color.rgb = RGBColor.from_string(STRONG)
    from pptx.enum.chart import XL_TICK_MARK
    value.major_tick_mark = names.major_tick_mark = XL_TICK_MARK.NONE

    made = slide("Process", {0: "One question is added before the budget", 11: levels3("1", "Request arrives", "From the app, an email or a file"), 12: levels3("2", "Is the supplier known?", "USD 8,000 if used over two years"), 13: levels3("3", "Four checks", "Budget, supplier and cost centre"), 14: levels3("4", "Approver decides", "Only for what a check flags")})
    changed = next(h for h in made.placeholders if h.placeholder_format.idx == 12)  # the step that is new stands on blue
    changed.fill.solid()
    changed.fill.fore_color.theme_color, changed.fill.fore_color.brightness = MSO_THEME_COLOR.ACCENT_1, .9
    both = lambda head, *rows: [(0, head)] + [(1 + i % 2, row) for i, row in enumerate(rows)]
    slide("Comparison", {0: "A new budget saves 62 hours a month", 11: both("Now", "702", "requests flagged for the budget", "22 of 22", "requests sent back still caught", "105 hours", "of approvers' time in a month"),
                         12: both("New budget", "291", "requests flagged for the budget", "22 of 22", "requests sent back still caught", "44 hours", "of approvers' time in a month")})
    slide("Decision", {0: "We ask for one decision today", 11: [(0, "Raise the team's budget to USD 8,000 for suppliers used over two years."), (1, "From 4 Jan 2027. All other suppliers stay at USD 5,000.")],
                       12: "If yes", 13: "Teams hear one week before. We count cancelled orders each week.", 14: "If not now", 15: "About 400 requests a month go on waiting for an approver."})
    slide("Closing", {0: "Questions to Alex Morgan", 1: "alex.morgan@example.com. The full report is in novasample, under Reports."})

    for made in prs.slides:  # a screen reader needs the language of every run
        for run in made._element.iter("{http://schemas.openxmlformats.org/drawingml/2006/main}rPr"):
            run.set("lang", "en-GB")
    about = prs.core_properties
    about.title, about.author, about.last_modified_by, about.subject, about.keywords, about.comments = "Fewer waits, same checks", "Novus Technologies", "Novus Technologies", "The Novus slide layouts, with one sample slide for each", "", ""
    about.language, about.created, about.modified, about.revision = "en-GB", WHEN, WHEN, 1
    # The file it starts from is 4:3, remembers a printer and has a picture of an empty slide. None of it belongs here.
    for rels in (prs.part.rels, package._rels):
        for rid in [rid for rid, rel in rels.items() if rel.reltype.endswith(("/printerSettings", "/thumbnail"))]:
            rels.pop(rid)
    for rel in package._rels.values():
        if rel.reltype.endswith("/extended-properties"):
            rel.target_part._blob = APP.encode()
    prs.save(path)
    settle(path, lambda name, data: re.sub(rb' type="screen4x3"', b"", data) if name == "ppt/presentation.xml" else data)


# ======================================================================== Word
def make_docx(path, face):
    W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
    TOP = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    AREA = 9412  # What is left of A4, 11906, between two margins of 22 mm, in twentieths of a point.
    bold = "" if face.geist else "<w:b/>"
    body_font = f'<w:rFonts w:asciiTheme="minorHAnsi" w:hAnsiTheme="minorHAnsi" w:eastAsiaTheme="minorEastAsia" w:cstheme="minorBidi"/>'
    head_font = f'<w:rFonts w:asciiTheme="majorHAnsi" w:hAnsiTheme="majorHAnsi" w:eastAsiaTheme="majorEastAsia" w:cstheme="majorBidi"/>{bold}'

    def style(kind, sid, name, ppr="", rpr="", based="Normal", after="", more="", quick=True):
        return (f'<w:style w:type="{kind}"{" w:default=%s1%s" % (chr(34), chr(34)) if sid in ("Normal", "TableNormal", "NoList", "DefaultParagraphFont") else ""} w:styleId="{sid}"><w:name w:val="{name}"/>'
                + (f'<w:basedOn w:val="{based}"/>' if based and sid != based else "") + (f'<w:next w:val="{after}"/>' if after else "") + "<w:uiPriority w:val=\"1\"/>" + ("<w:qFormat/>" if quick else "")
                + (f"<w:pPr>{ppr}</w:pPr>" if ppr else "") + (f"<w:rPr>{rpr}</w:rPr>" if rpr else "") + more + "</w:style>")

    room = lambda before, after, line=0: f'<w:spacing w:before="{before}" w:after="{after}"' + (f' w:line="{line}" w:lineRule="auto"' if line else "") + "/>"
    ink = lambda colour, size: f'<w:color w:val="{colour}"/><w:sz w:val="{size}"/><w:szCs w:val="{size}"/>'

    def note(fill):  # ground behind the words, with an edge of the same colour for room around them
        sides = "".join(f'<w:{s} w:val="single" w:sz="48" w:space="4" w:color="{fill}"/>' for s in ("top", "left", "bottom", "right"))
        return f'<w:keepLines/><w:pBdr>{sides}</w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="{fill}"/>{room(240, 240)}<w:ind w:left="200" w:right="200"/>'

    mono = f'<w:rFonts w:ascii="{face.mono}" w:hAnsi="{face.mono}" w:cs="{face.mono}"/>'
    rule = lambda tag, colour, size=4: f'<w:{tag} w:val="single" w:sz="{size}" w:space="0" w:color="{colour}"/>'
    table_style = (f'<w:tblPr><w:tblStyleRowBandSize w:val="1"/><w:tblBorders>{rule("insideH", BORDER)}</w:tblBorders><w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tblCellMar></w:tblPr>'
                   f'<w:tblStylePr w:type="firstRow"><w:rPr><w:color w:val="{SECOND}"/></w:rPr><w:tcPr><w:tcBorders>{rule("bottom", STRONG)}</w:tcBorders><w:vAlign w:val="bottom"/></w:tcPr></w:tblStylePr>'
                   f'<w:tblStylePr w:type="lastRow"><w:rPr>{head_font}</w:rPr><w:tcPr><w:tcBorders>{rule("top", STRONG)}</w:tcBorders></w:tcPr></w:tblStylePr>')
    styles = (f'{TOP}<w:styles {W}><w:docDefaults><w:rPrDefault><w:rPr>{body_font}{ink(TEXT, 21)}<w:lang w:val="en-GB" w:eastAsia="en-US" w:bidi="ar-SA"/></w:rPr></w:rPrDefault>'
              f'<w:pPrDefault><w:pPr>{room(0, 160, 288)}</w:pPr></w:pPrDefault></w:docDefaults>'
              + style("paragraph", "Normal", "Normal", "<w:widowControl/>")
              + style("character", "DefaultParagraphFont", "Default Paragraph Font", based="", quick=False)
              + style("table", "TableNormal", "Normal Table", based="", quick=False, more='<w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr>')
              + style("numbering", "NoList", "No List", based="", quick=False)
              + style("paragraph", "Title", "Title", f'<w:keepNext/>{room(480, 80, 240)}', head_font + '<w:spacing w:val="-8"/>' + ink(TEXT, 52), after="Subtitle")
              + style("paragraph", "Subtitle", "Subtitle", room(0, 360, 264), ink(SECOND, 27), after="Normal")
              + style("paragraph", "Heading1", "heading 1", f'<w:keepNext/><w:keepLines/>{room(600, 160, 252)}<w:outlineLvl w:val="0"/>', head_font + '<w:spacing w:val="-4"/>' + ink(TEXT, 33), after="Normal")
              + style("paragraph", "Heading2", "heading 2", f'<w:keepNext/><w:keepLines/>{room(360, 120, 252)}<w:outlineLvl w:val="1"/>', head_font + ink(TEXT, 26), after="Normal")
              + style("paragraph", "Heading3", "heading 3", f'<w:keepNext/><w:keepLines/>{room(280, 80, 252)}<w:outlineLvl w:val="2"/>', head_font + ink(TEXT, 21), after="Normal")
              + style("paragraph", "Lead", "Lead", room(0, 240, 276), ink(TEXT, 27), after="Normal")
              + style("paragraph", "ListBullet", "List Bullet", f'<w:numPr><w:numId w:val="1"/></w:numPr>{room(0, 100)}')
              + style("paragraph", "ListNumber", "List Number", f'<w:numPr><w:numId w:val="2"/></w:numPr>{room(0, 100)}')
              + style("paragraph", "Caption", "caption", f'<w:keepNext/>{room(320, 100, 252)}', head_font + ink(TEXT, 21), after="Normal")
              + style("paragraph", "Source", "Source", room(120, 320, 252), ink(MUTED, 20), after="Normal")
              + style("paragraph", "Quote", "Quote", f'{room(200, 240)}<w:ind w:left="480" w:right="480"/>', ink(SECOND, 21), after="Normal")
              + style("paragraph", "Note", "Note", note(SOFT), after="Normal")
              + style("paragraph", "ModelDraft", "Model draft", note(AI_WASH), after="Normal")
              + style("paragraph", "TableText", "Table text", room(0, 0, 252), ink(TEXT, 20))
              + style("paragraph", "TableNumber", "Table number", "<w:jc w:val=\"right\"/>", based="TableText")
              + style("paragraph", "TableHead", "Table head", "<w:keepNext/>", ink(SECOND, 20), based="TableText")
              + style("paragraph", "Label", "Label", f"<w:keepNext/>{room(0, 20, 252)}", ink(MUTED, 20), after="Normal")
              + style("paragraph", "Header", "header", room(0, 0, 252), ink(MUTED, 20), quick=False)
              + style("paragraph", "Footer", "footer", f'<w:tabs><w:tab w:val="right" w:pos="{AREA}"/></w:tabs>{room(0, 0, 252)}', ink(MUTED, 20), quick=False)
              + style("paragraph", "TOCHeading", "TOC Heading", f"<w:keepNext/>{room(0, 160, 252)}", head_font + ink(TEXT, 33), after="Normal")
              + style("paragraph", "TOC1", "toc 1", f'<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="5" w:color="{BORDER}"/><w:between w:val="single" w:sz="4" w:space="5" w:color="{BORDER}"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="{AREA}"/></w:tabs>{room(0, 0)}', quick=False)
              + style("paragraph", "TOC2", "toc 2", f'<w:tabs><w:tab w:val="right" w:pos="{AREA}"/></w:tabs>{room(0, 40)}<w:ind w:left="360"/>', ink(SECOND, 21), quick=False)
              + style("character", "Strong", "Strong", rpr=head_font if face.geist else "<w:b/>", based="DefaultParagraphFont")
              + style("character", "Hyperlink", "Hyperlink", rpr=f'<w:color w:val="{token("accent-text")}"/><w:u w:val="single"/>', based="DefaultParagraphFont", quick=False)
              + style("character", "ModelName", "Model name", rpr=head_font + f'<w:color w:val="{AI_INK}"/>', based="DefaultParagraphFont")
              # The names pandoc writes, so "pandoc text.md --reference-doc=novus.docx" comes out in the same look.
              + "".join(style("paragraph", sid, name, based=on, quick=False) for sid, name, on in (("BodyText", "Body Text", "Normal"), ("FirstParagraph", "First Paragraph", "Normal"), ("Compact", "Compact", "TableText"), ("BlockText", "Block Text", "Quote"),
                                                                                                  ("TableCaption", "Table Caption", "Caption"), ("ImageCaption", "Image Caption", "Source"), ("Author", "Author", "Subtitle"), ("Date", "Date", "Subtitle")))
              + style("paragraph", "SourceCode", "Source Code", f'<w:shd w:val="clear" w:color="auto" w:fill="{PAGE}"/>{room(160, 240, 264)}<w:ind w:left="120" w:right="120"/>', mono + ink(TEXT, 19), quick=False)
              + style("character", "VerbatimChar", "Verbatim Char", rpr=mono, based="DefaultParagraphFont", quick=False)
              + style("table", "Table", "Table", room(0, 0, 252), based="TableNormal", more=table_style, quick=False)
              + style("table", "NovusTable", "Novus table", room(0, 0, 252), based="TableNormal", more=table_style)
              + style("table", "Facts", "Novus facts", room(0, 0, 252), based="TableNormal", more='<w:tblPr><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="160" w:type="dxa"/><w:right w:w="240" w:type="dxa"/></w:tblCellMar></w:tblPr>')
              + "</w:styles>")

    def listing(n, kind, sign, colour, font=""):
        return (f'<w:abstractNum w:abstractNumId="{n}"><w:multiLevelType w:val="hybridMultilevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="{kind}"/><w:lvlText w:val="{sign}"/><w:lvlJc w:val="left"/>'
                f'<w:pPr><w:ind w:left="360" w:hanging="360"/></w:pPr><w:rPr>{font}<w:color w:val="{colour}"/></w:rPr></w:lvl></w:abstractNum>')
    numbering = (f'{TOP}<w:numbering {W}>' + listing(0, "bullet", "&#8226;", MUTED, '<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>') + listing(1, "decimal", "%1.", MUTED)
                 + "".join(f'<w:num w:numId="{n + 1}"><w:abstractNumId w:val="{n}"/></w:num>' for n in (0, 1)) + "</w:numbering>")

    # -- The words. A run is text, or (style, text). A paragraph is (style, run, run ...).
    def run(piece):
        sid, text = piece if isinstance(piece, tuple) else ("", piece)
        if sid == "break":
            return "<w:r><w:br/></w:r>"
        return f'<w:r>{f"<w:rPr><w:rStyle w:val={chr(34)}{sid}{chr(34)}/></w:rPr>" if sid else ""}<w:t xml:space="preserve">{escape(text)}</w:t></w:r>'

    para = lambda sid, *runs, extra="": f'<w:p><w:pPr>{f"<w:pStyle w:val={chr(34)}{sid}{chr(34)}/>" if sid else ""}{extra}</w:pPr>{"".join(map(run, runs))}</w:p>'

    def grid(rows, widths, sid="NovusTable", total=False, numbers=True, about=""):
        out = (f'<w:tbl><w:tblPr><w:tblStyle w:val="{sid}"/><w:tblW w:w="{sum(widths)}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblLook w:val="{"0460" if total else "0420"}" w:firstRow="{int(sid == "NovusTable")}" w:lastRow="{int(total)}" w:firstColumn="0" w:lastColumn="0" w:noHBand="1" w:noVBand="1"/>'
               + (f'<w:tblCaption w:val="{escape(about)}"/>' if about else "") + "</w:tblPr><w:tblGrid>" + "".join(f'<w:gridCol w:w="{w}"/>' for w in widths) + "</w:tblGrid>")
        for r, row in enumerate(rows):
            head = "<w:tblHeader/>" if r == 0 and sid == "NovusTable" else ""
            out += f"<w:tr><w:trPr><w:cantSplit/>{head}</w:trPr>"
            for c, (cell, w) in enumerate(zip(row, widths)):
                body = cell if cell.startswith("<w:p") else para("TableHead", cell, extra='<w:jc w:val="right"/>' if numbers and c else "") if head else para("TableNumber" if numbers and c else "TableText", cell)
                edge = '<w:tcMar><w:right w:w="0" w:type="dxa"/></w:tcMar>' if c == len(row) - 1 else ""
                out += f'<w:tc><w:tcPr><w:tcW w:w="{w}" w:type="dxa"/>{edge}</w:tcPr>{body}</w:tc>'
            out += "</w:tr>"
        return out + "</w:tbl>"

    fact = lambda label, value: para("Label", label) + para("TableText", ("Strong", value))
    amounts = ["4,212.6", "364.1", "59.2", "154.5"]
    rows = [["Reason", "Flagged", "Cost, USD K", "Approved", "Sent back"]] + [[r[0], str(r[2]), a, str(r[3]), str(r[4])] for r, a in zip(REASONS, amounts)] + [["All", "1,284", "4,790.4", "1,093", "164"]]
    content = "".join([
        para("Title", "Requests waiting"),
        para("Subtitle", "What was flagged in November 2026, why, and what to change"),
        grid([[fact("For", "Sam Okafor, head of finance"), fact("Written by", "Alex Morgan, operations")],
              [fact("Date", "4 Dec 2026, version 1.0"), fact("Who may read it", "Example Ltd staff only")]], [AREA // 2, AREA // 2], "Facts", about="For whom, by whom, when, and who may read it"),
        para("Heading1", "Summary"),
        para("Lead", "More than half of all flags in November came from one check. Approvers let 96 of every 100 of those requests through without a change."),
        para("Note", ("Strong", "What we ask"), ("break", ""), "Raise the team's budget from USD 5,000 to USD 8,000 for suppliers used over two years. Start on 4 Jan 2027."),
        para("ListBullet", "The team's budget flagged 702 requests. Only 22 of them were sent back."),
        para("ListBullet", "With the new budget, November would have had 411 fewer flags."),
        para("ListBullet", "That gives approvers back 62 hours a month."),
        para("Heading1", "What was flagged"),
        para("", "novasample flags a request when one of four checks finds something. An approver then approves it or sends it back."),
        para("Caption", "Requests flagged in November 2026, by reason"),
        grid(rows, [3412, 1300, 1800, 1500, 1400], total=True, about="Requests flagged in November 2026, by reason"),
        para("Source", "From the novasample request record, 1 to 30 Nov 2026, read on 2 Dec 2026."),
        para("Heading2", "Why budget flags are approved"),
        para("", "The budget of USD 5,000 a day was set in 2021. Prices, teams and regular orders have grown since, and the budget has not. One approver wrote:"),
        para("Quote", "The same supplier, the same contract, the same day each month. I have approved this request nine times this year."),
        para("ModelDraft", ("ModelName", "A model's draft, checked by Mei Chen"), ("break", ""), "In the 22 requests sent back, the supplier was under one year old in 19 of them. In the other 3, the supplier had been added on the same day."),
        para("Heading2", "What happens next"),
        para("Heading3", "If the answer is yes"),
        para("ListNumber", "Teams get the new budget and one example on 28 Dec 2026."),
        para("ListNumber", "The budget changes on 4 Jan 2027, with a second person's approval in novasample."),
        para("ListNumber", "Alex Morgan reports cancelled orders each Monday until 5 Apr 2027."),
        para("Caption", "Decision"),
        grid([["Name", "Role", "Decision", "Date"], ["Mei Chen", "Purchasing", "Approved", "4 Dec 2026"], ["Sam Okafor", "Head of finance", "Waiting", ""]], [2900, 2900, 1900, 1712], numbers=False, about="Who decides, and what they decided"),
    ])
    mm = lambda v: round(v * 1440 / 25.4)
    document = (f'{TOP}<w:document {W}><w:body>{content}<w:sectPr><w:headerReference w:type="first" r:id="rId6"/><w:headerReference w:type="default" r:id="rId7"/><w:footerReference w:type="first" r:id="rId8"/><w:footerReference w:type="default" r:id="rId8"/>'
                f'<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="{mm(24)}" w:right="1247" w:bottom="{mm(24)}" w:left="1247" w:header="{mm(16)}" w:footer="{mm(12)}" w:gutter="0"/><w:titlePg/></w:sectPr></w:body></w:document>')
    field = lambda code, shown: f'<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> {code} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>{shown}</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>'
    say = lambda text: f'<w:r><w:t xml:space="preserve">{text}</w:t></w:r>'
    footer = f'{TOP}<w:ftr {W}><w:p><w:pPr><w:pStyle w:val="Footer"/></w:pPr>{field("TITLE", "Requests waiting, November 2026")}{say(". For Example Ltd staff only")}<w:r><w:tab/></w:r>{field("PAGE", "1")}{say(" of ")}{field("NUMPAGES", "2")}</w:p></w:ftr>'
    cx, cy = round(40 * 36000), round(40 * 36000 * 279 / 900)
    logo = (f'<w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="{cx}" cy="{cy}"/><wp:docPr id="1" name="Novus" descr="Novus Technologies"/>'
            f'<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="novus-logo-colour.png" descr="Novus Technologies"/><pic:cNvPicPr/></pic:nvPicPr>'
            f'<pic:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>')
    header = lambda inner: f'{TOP}<w:hdr {W}><w:p><w:pPr><w:pStyle w:val="Header"/></w:pPr>{inner}</w:p></w:hdr>'

    # -- The typeface goes with the file: Word keeps it lightly scrambled with a key that the file itself names.
    fonts, font_files = "", {}
    if face.geist:
        for n, (family, files) in enumerate({"Geist": [("Regular", "Geist-Regular"), ("Bold", "Geist-Bold")], "Geist SemiBold": [("Regular", "Geist-SemiBold")], "Geist Mono": [("Regular", "GeistMono-Regular")]}.items()):
            inner = ""
            for slot, file in files:
                data = bytearray((KIT / "fonts" / "ttf" / f"{file}.ttf").read_bytes())
                key = uuid.uuid5(uuid.NAMESPACE_URL, f"novus-design-system/{file}")
                for i, byte in enumerate(key.bytes[::-1] * 2):
                    data[i] ^= byte
                rid = f"rId{len(font_files) + 1}"
                font_files[rid] = (f"word/fonts/font{len(font_files) + 1}.odttf", bytes(data))
                inner += f'<w:embed{slot} r:id="{rid}" w:fontKey="{{{str(key).upper()}}}"/>'
            fonts += f'<w:font w:name="{family}"><w:altName w:val="{"Consolas" if "Mono" in family else "Arial"}"/><w:charset w:val="00"/><w:family w:val="swiss"/><w:pitch w:val="variable"/>{inner}</w:font>'
    else:
        fonts = f'<w:font w:name="{face.body}"><w:charset w:val="00"/><w:family w:val="swiss"/><w:pitch w:val="variable"/></w:font>'

    R, OD = "http://schemas.openxmlformats.org/package/2006/relationships", "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
    rels = lambda items: f'{TOP}<Relationships xmlns="{R}">' + "".join(f'<Relationship Id="{i}" Type="{t if t.startswith("http") else OD + "/" + t}" Target="{target}"/>' for i, t, target in items) + "</Relationships>"
    WM = "application/vnd.openxmlformats-officedocument.wordprocessingml"
    kinds = {"word/document.xml": f"{WM}.document.main+xml", "word/styles.xml": f"{WM}.styles+xml", "word/settings.xml": f"{WM}.settings+xml", "word/numbering.xml": f"{WM}.numbering+xml", "word/fontTable.xml": f"{WM}.fontTable+xml",
             "word/header1.xml": f"{WM}.header+xml", "word/header2.xml": f"{WM}.header+xml", "word/footer1.xml": f"{WM}.footer+xml", "word/theme/theme1.xml": "application/vnd.openxmlformats-officedocument.theme+xml",
             "docProps/core.xml": "application/vnd.openxmlformats-package.core-properties+xml", "docProps/app.xml": "application/vnd.openxmlformats-officedocument.extended-properties+xml"}
    parts = {
        "[Content_Types].xml": f'{TOP}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="odttf" ContentType="application/vnd.openxmlformats-officedocument.obfuscatedFont"/>'
                               + "".join(f'<Override PartName="/{name}" ContentType="{kind}"/>' for name, kind in kinds.items()) + "</Types>",
        "_rels/.rels": rels([("rId1", "officeDocument", "word/document.xml"), ("rId2", "http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties", "docProps/core.xml"), ("rId3", "extended-properties", "docProps/app.xml")]),
        "word/document.xml": document,
        "word/_rels/document.xml.rels": rels([("rId1", "styles", "styles.xml"), ("rId2", "settings", "settings.xml"), ("rId3", "numbering", "numbering.xml"), ("rId4", "fontTable", "fontTable.xml"), ("rId5", "theme", "theme/theme1.xml"), ("rId6", "header", "header1.xml"), ("rId7", "header", "header2.xml"), ("rId8", "footer", "footer1.xml")]),
        "word/styles.xml": styles, "word/numbering.xml": numbering, "word/theme/theme1.xml": theme(face, "w"),
        "word/header1.xml": header(logo), "word/header2.xml": header(""), "word/footer1.xml": footer,
        "word/_rels/header1.xml.rels": rels([("rId1", "image", "media/novus-logo-colour.png")]),
        "word/media/novus-logo-colour.png": (HERE / "logos" / "novus-logo-colour.png").read_bytes(),
        "word/settings.xml": f'{TOP}<w:settings {W}><w:zoom w:percent="100"/>' + ("<w:embedTrueTypeFonts/>" if face.geist else "") + '<w:defaultTabStop w:val="720"/><w:characterSpacingControl w:val="doNotCompress"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat><w:themeFontLang w:val="en-GB"/><w:clrSchemeMapping w:bg1="light1" w:t1="dark1" w:bg2="light2" w:t2="dark2" w:accent1="accent1" w:accent2="accent2" w:accent3="accent3" w:accent4="accent4" w:accent5="accent5" w:accent6="accent6" w:hyperlink="hyperlink" w:followedHyperlink="followedHyperlink"/></w:settings>',
        "word/fontTable.xml": f'{TOP}<w:fonts {W}>{fonts}</w:fonts>',
        "docProps/core.xml": f'{TOP}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>Requests waiting, November 2026</dc:title><dc:creator>Novus Technologies</dc:creator><cp:lastModifiedBy>Novus Technologies</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">{WHEN:%Y-%m-%dT%H:%M:%SZ}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">{WHEN:%Y-%m-%dT%H:%M:%SZ}</dcterms:modified><dc:language>en-GB</dc:language></cp:coreProperties>',
        "docProps/app.xml": APP,
    }
    if font_files:
        parts["word/_rels/fontTable.xml.rels"] = rels([(rid, "font", name[5:]) for rid, (name, _) in font_files.items()])
        parts.update(dict(font_files.values()))
    with zipfile.ZipFile(path, "w") as out:
        for name, data in parts.items():
            out.writestr(name, data)
    settle(path)


# ======================================================================== Excel
def make_xlsx(path, face):
    from openpyxl import Workbook
    from openpyxl.formatting.rule import CellIsRule
    from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
    from openpyxl.utils import get_column_letter as letter
    from openpyxl.worksheet.datavalidation import DataValidation
    from openpyxl.worksheet.table import Table, TableStyleInfo

    font = lambda colour=TEXT, size=11, bold=False: Font(name=face.head if bold else face.body, size=size, color=colour, bold=bold and not face.geist)
    fill = lambda colour: PatternFill("solid", start_color=colour, end_color=colour)
    under, firm = Side(style="thin", color=BORDER), Side(style="thin", color=STRONG)
    MONEY, COUNT, SHARE, MOMENT = "#,##0.00", "#,##0", "0.0%", "d mmm yyyy, hh:mm"

    # -- Forty made-up requests. The same seed gives the same forty.
    dice, rows = random.Random(2999), []
    people = ["Daniel Ruiz", "Grace Kim", "Lena Novak", "Omar Haddad", "Priya Shah", "Sam Okafor", "Tom Becker", "Yuki Tanaka"]
    suppliers = ["Harbour Supplies Ltd", "Brightline Freight", "Larkspur Stationery", "Tidewell Software", "Fernmoor Travel", "Willowmere Cleaning", "Inkbridge Print", "Oakhollow Furniture"]
    moment = dt.datetime(2026, 11, 23, 8, 4)
    for n in range(40):
        moment += dt.timedelta(minutes=dice.randint(20, 210))
        if moment.hour > 18 or moment.hour < 8:
            moment = (moment + dt.timedelta(days=1)).replace(hour=8, minute=dice.randint(1, 50))
        reason = dice.choices([r[0] for r in REASONS], [55, 26, 12, 8])[0]
        amount = dice.randrange(5_050, 9_900, 5) + dice.choice([0, .25, .5]) if reason == REASONS[0][0] else dice.randrange(120, 4_800, 5) + dice.choice([0, 0, .5])
        state = "Waiting" if n > 35 else "Sent back" if dice.random() < (.5 if reason == "Cost centre is closed" else .1) else "Approved"
        done = None if state == "Waiting" else moment + dt.timedelta(minutes=dice.randint(25, 410))
        rows.append([f"REQ-{1001 + n}", moment, dice.choice(people), dice.choice(suppliers), reason, amount, state, None if done is None else dice.choice(["Mei Chen", "Alex Morgan"]), done])

    book = Workbook()
    book.loaded_theme = theme(face, "x")
    book._fonts[0] = font()  # the default font, which also sets how wide a column of 1 is
    book._named_styles["Normal"].font = font()

    def head(sheet, row, names, right=(), buttons=False):  # a filter button needs room beside a word on the right
        for c, name in enumerate(names, 1):
            cell = sheet.cell(row, c, name)
            cell.font, cell.fill, cell.border = font(SECOND, bold=True), fill(PAGE), Border(bottom=firm)
            cell.alignment = Alignment(horizontal="right" if c in right else "left", vertical="center", wrap_text=True, indent=2 if c in right and buttons else 1)
        sheet.row_dimensions[row].height = 24

    def page(sheet, wide):
        sheet.sheet_view.showGridLines = False
        setup = sheet.page_setup
        setup.paperSize, setup.orientation, setup.fitToWidth, setup.fitToHeight = 9, "landscape" if wide else "portrait", 1, 0
        sheet.sheet_properties.pageSetUpPr.fitToPage = True
        margins = sheet.page_margins
        margins.left = margins.right = margins.top = margins.bottom = .7
        sheet.oddFooter.left.text, sheet.oddFooter.right.text = "Requests waiting, 23 to 30 Nov 2026. For Example Ltd staff only", "&P of &N"
        for side in (sheet.oddFooter.left, sheet.oddFooter.right):
            side.size, side.color = 10, MUTED

    from openpyxl.worksheet.properties import PageSetupProperties
    # -- The data: one table, one row for each request, nothing above it and nothing under it.
    data = book.active
    data.title, data.sheet_properties.pageSetUpPr, data.sheet_properties.tabColor = "Requests", PageSetupProperties(), ACCENT
    names = ["Request", "Arrived", "From", "Supplier", "Reason", "Cost, USD", "State", "Decided by", "Decided"]
    head(data, 1, names, right=(6,), buttons=True)
    for r, row in enumerate(rows, 2):
        data.row_dimensions[r].height = 20
        for c, value in enumerate(row, 1):
            cell = data.cell(r, c, value)
            cell.font, cell.border, cell.alignment = font(), Border(bottom=under), Alignment(horizontal="right" if c == 6 else "left", vertical="center", indent=1)
            if c in (2, 9):
                cell.number_format = MOMENT
            if c == 6:
                cell.number_format = MONEY
    last = len(rows) + 1
    for c, width in enumerate([16, 23, 23, 23, 31, 19, 14, 19, 23], 1):
        data.column_dimensions[letter(c)].width = width
    data.freeze_panes = "B2"
    table = Table(displayName="Requests", ref=f"A1:{letter(len(names))}{last}")
    table.tableStyleInfo = TableStyleInfo(name=None, showRowStripes=False)
    data.add_table(table)
    states = DataValidation(type="list", formula1='"Approved,Sent back,Waiting"', allow_blank=False, showErrorMessage=True, errorTitle="State", error="Choose Approved, Sent back or Waiting.")
    states.add(f"G2:G{last}")
    data.add_data_validation(states)
    for word, tone in (("Approved", "success"), ("Sent back", "danger"), ("Waiting", "warning")):
        data.conditional_formatting.add(f"G2:G{last}", CellIsRule(operator="equal", formula=[f'"{word}"'], font=Font(color=token(f"{tone}-text")), fill=PatternFill(bgColor=token(f"{tone}-subtle"))))
    page(data, True)
    data.print_title_rows = "1:1"

    # -- The totals stand on their own sheet, so a person can sort and filter the data without breaking them.
    totals = book.create_sheet("By reason")
    totals.sheet_properties.pageSetUpPr = PageSetupProperties()
    head(totals, 1, ["Reason", "Flagged", "Share of flagged", "Cost, USD", "Approved", "Sent back", "Waiting"], right=range(2, 8))
    known, end = {}, len(REASONS) + 2
    why, money, what = (f"Requests!${c}$2:${c}${last}" for c in "EFG")
    count = lambda reason=None, state=None: sum((reason is None or r[4] == reason) and (state is None or r[6] == state) for r in rows)
    for r in range(2, end + 1):
        reason = REASONS[r - 2][0] if r < end else None
        total = lambda c: f"=SUM({c}2:{c}{end - 1})"
        cells = [(reason or "All", None, None),
                 (f"=COUNTIF({why},A{r})" if reason else total("B"), count(reason), COUNT),
                 (f"=IF(B${end}=0,0,B{r}/B${end})", count(reason) / len(rows), SHARE),
                 (f"=SUMIF({why},A{r},{money})" if reason else total("D"), sum(x[5] for x in rows if reason in (None, x[4])), MONEY)]
        for c, state in zip("EFG", ("Approved", "Sent back", "Waiting")):
            cells.append((f'=COUNTIFS({why},$A{r},{what},{c}$1)' if reason else total(c), count(reason, state), COUNT))
        totals.row_dimensions[r].height = 20
        for c, (value, result, shape) in enumerate(cells, 1):
            cell = totals.cell(r, c, value)
            cell.font, cell.alignment = font(bold=not reason), Alignment(horizontal="right" if c > 1 else "left", vertical="center", indent=1)
            cell.border = Border(top=firm) if not reason else Border(bottom=under) if r < end - 1 else Border()
            if shape:
                cell.number_format, known[cell.coordinate] = shape, result
    for c, width in enumerate([31, 12, 18, 20, 13, 13, 13], 1):
        totals.column_dimensions[letter(c)].width = width
    totals.freeze_panes = "B2"
    page(totals, True)

    # -- What this file is. A workbook is sent on without its message, so it says so itself.
    about = book.create_sheet("About")
    about.sheet_properties.pageSetUpPr = PageSetupProperties()
    about["A1"] = "Requests waiting, 23 to 30 Nov 2026"
    about["A1"].font, about["A1"].alignment = font(size=16, bold=True), Alignment(vertical="center", indent=1)
    about.row_dimensions[1].height = 30
    facts = [("What it is", "40 requests that novasample flagged, one row for each"), ("Where it comes from", "novasample, Requests, Waiting. Filter: arrived 23 to 30 Nov 2026"), ("Taken out", dt.datetime(2026, 12, 2, 9, 12)), ("By", "Alex Morgan, operations"),
             ("Times", "UTC"), ("Money", "US dollars, in full. Not rounded"), ("Left out", "Staff numbers and cost centre codes"), ("Who may read it", "Example Ltd staff only")]
    for r, (label, value) in enumerate(facts, 3):
        about.row_dimensions[r].height = 20
        a, b = about.cell(r, 1, label), about.cell(r, 2, value)
        a.font, b.font = font(MUTED), font()
        a.alignment = b.alignment = Alignment(horizontal="left", vertical="center", indent=1)
        a.border = b.border = Border(bottom=under)
        if isinstance(value, dt.datetime):
            b.number_format = MOMENT
    start = 3 + len(facts) + 1
    head(about, start, ["Column in Requests", "What it holds"])
    for r, (label, value) in enumerate([("Request", "The request's number in novasample"), ("Arrived", "When novasample received it"), ("From, Supplier", "Who asked, and the supplier it is for"), ("Reason", "The first check that found something"),
                                        ("Cost, USD", "What it would cost"), ("State", "Approved, Sent back or Waiting, at the time it was taken out"), ("Decided by, Decided", "The approver and the time. Empty while it waits")], start + 1):
        about.row_dimensions[r].height = 20
        for c, text in enumerate((label, value), 1):
            cell = about.cell(r, c, text)
            cell.font, cell.border, cell.alignment = font(), Border(bottom=under), Alignment(horizontal="left", vertical="center", indent=1)
    about.column_dimensions["A"].width, about.column_dimensions["B"].width = 26, 74
    page(about, False)

    says = book.properties
    says.title, says.creator, says.lastModifiedBy, says.created, says.modified, says.language = "Requests waiting, 23 to 30 Nov 2026", "Novus Technologies", "Novus Technologies", WHEN, WHEN, "en-GB"
    book.calculation.fullCalcOnLoad = True
    book.save(path)

    def results(name, raw):
        """Writes the result beside each formula, so a preview that cannot count shows the number."""
        if name == "docProps/core.xml":
            return re.sub(rb"(<dcterms:modified[^>]*>)[^<]*", rb"\g<1>" + f"{WHEN:%Y-%m-%dT%H:%M:%SZ}".encode(), raw)
        if name != "xl/worksheets/sheet2.xml":
            return raw
        text = raw.decode()
        for cell, value in known.items():
            text, n = re.subn(rf'(<c r="{cell}"[^>]*><f>[^<]*</f>)<v\s*/>|(<c r="{cell}"[^>]*><f>[^<]*</f>)<v></v>', lambda m: f"{m[1] or m[2]}<v>{value!r}</v>", text)
            assert n == 1, f"No formula in {cell}"
        return text.encode()
    settle(path, results)


if __name__ == "__main__":
    ask = argparse.ArgumentParser(description="Makes novus.pptx, novus.docx and novus.xlsx.")
    ask.add_argument("what", nargs="*", metavar="pptx docx xlsx", help="which of them, or nothing for all three")
    ask.add_argument("--font", default="Geist", help="the typeface, for example Arial")
    ask.add_argument("--out", default=str(HERE), help="the folder to write to")
    wants = ask.parse_args()
    makers = {"pptx": make_pptx, "docx": make_docx, "xlsx": make_xlsx}
    if wants.what == ["fonts"]:
        make_fonts()
        sys.exit()
    if unknown := [w for w in wants.what if w not in makers]:
        ask.error(f"{unknown[0]} is not one of pptx, docx, xlsx and fonts")
    face, folder = Face(wants.font), Path(wants.out)
    folder.mkdir(parents=True, exist_ok=True)
    for kind in wants.what or makers:
        target = folder / f"novus{'' if face.geist else '-' + wants.font.lower().replace(' ', '-')}.{kind}"
        makers[kind](str(target), face)
        print(f"{target}: {target.stat().st_size // 1024} KB")
