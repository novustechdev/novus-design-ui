# Icons and favicon

An icon helps when people know it at sight and it saves them reading. Otherwise a word is better. One hand draws all of them, so a screen
looks like one thing.

<!-- show: icons -->

Press an icon to copy its markup. The files are in `icons/svg/`, one drawing each, and `icons/names.tsv` says what each one means.

## Use

**I1. One set.** Every icon on a Novus screen comes from this set. Not one from another library, not an emoji, not a picture. If one is missing,
draw it (below) and add it here, so the next product has it.

**I2. One meaning, one icon.** The same thing has the same icon in every product, and an icon never means two things. The bell is the work that
waits. The flag is marked for attention. The spark is a model's work and nothing else (C9). Check `names.tsv` before choosing.

**I3. Where icons stand.**

| Place | Icon |
|---|---|
| The first level of the menu | yes, on every row (M8) |
| A button that is only an icon | close, menu, search, more, show, copy, choose a date, previous, next. It always has an `aria-label` and a tooltip |
| A menu of acts | yes, on every item or on none |
| Inside a search, a dropdown, a message | yes, to say what it is |
| A button with words | only when the picture is known faster than the word: Export, Print. Not on the solid button |
| Titles, tabs, column heads, children of the menu, tags | no |

**I4. Three sizes.**

| Size | Where |
|---|---|
| 18 px | on its own, in the menu, in a button |
| 16 px | inside a field, a row of a menu, a message |
| 14 px | inside a token, beside a sorted column |

The drawing is never scaled up to fill a space. An empty page needs good words, not a big icon. What is pressed is 40 px, or 44 px on touch,
whatever the size of the drawing.

```html
<div class="s-cluster">
  <button class="s-icbtn" type="button" aria-label="Copy the address"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#copy"/></svg></button>
  <button class="s-btn s-btn3" type="button"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#print"/></svg>Print</button>
</div>
```

`icons.svg` is served by the product itself. The drawing takes the colour of the words around it. An icon beside words is hidden from a screen
reader (`aria-hidden`), because the words say it.

In a page read right to left, an icon that points turns by itself: the arrows, the chevrons, undo, redo, send, sign-in, sign-out and
external. A drawing of one that is not a `<use>` of `icons.svg` carries `s-flip` (W17).

## Draw a new one

**I5. The grid.** 24 by 24 units. The drawing stays between 2 and 22. So that different shapes look the same size, a circle is 18 across, a square 16,
a wide shape 18 by 14, a tall one 14 by 18. Points stand on whole or half units.

**I6. The line.** 1.75 wide, round ends, round joins, no fill, `currentColor`. Corners of 1 to 2 units. At least 2 units between two lines, so they
do not close up at 16 px. A dot is a line of no length, or a small circle.

**I7. The idea.** One object, seen straight from the front, in as few parts as possible: five at most. The object people would draw on paper: a
calendar, a lock, a folder. Nothing that only a programmer knows, no letters, no hands, no flags of countries. If it needs explaining, use a word.

**I8. The test.** Put it among twenty others at 18 px. Can somebody who has not seen it say what it is? Is it as heavy as the ones beside it? Is it
different from every other at 16 px? Then:

```bash
python3 icons/build_icons.py     # checks the grid, the stroke and the names, and writes icons.svg
```

Add a line to `names.tsv`: its name, its group, what it means, and the words people would search for. The name is what it shows or what it means, in
one or two plain words: `calendar`, `sign-out`.

## The product's mark

**I9. A mark is one idea in four parts or fewer.** Same 24 unit grid, a 2 unit line, no fill, one colour. It shows what the product does, not the letter
it starts with, and it still reads at 16 px. The mark of novatrace is two points on a line that lead up to a diamond: a trail that ends in a finding. Draw it
in `currentColor` so it can stand on white, on navy and in print.

The name is written beside it as `nova` and the product's own word, joined and in lower case, the first in blue. It is text in Geist, not a picture, so it
is sharp at every size and a screen reader reads it as one word.

```html
<div class="s-cluster">
  <span class="s-logo"><svg class="s-logo-m" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15M13.5 10h3.5M13.5 14h3.5"/></svg><span class="s-logo-n"><b>nova</b>sample</span></span>
</div>
```

| Where | How |
|---|---|
| The menu, the sign-in cover | the mark and the name, on navy |
| The folded menu, a tile in the product switcher | the mark alone |
| A browser tab, a phone's home screen | the mark on its ground (below) |
| Around it | free space as wide as a quarter of the mark |

### The marks there are

**I15. A mark that exists is used as it is.** Never draw one again, and never set another icon in its place. These are in `brand/`, each in one colour that follows the text. The group's own logo is in
`documents/logos/`: the coloured one on white, the white one on navy, and never typed as a word.

<!-- show: marks -->

## From the mark to the favicon

<!-- show: favicon -->

**I10. The favicon is the mark on navy.** White lines on the menu's navy, with corners, so it holds on a light tab and on a dark one. In a dark browser the
ground turns to the action blue, because navy would disappear. No letters, no shadow, no thin detail. Two of our products side by side must be told apart by
shape.

**I11. One command makes all of them.**

```bash
python3 icons/make_favicon.py path/to/mark.svg --name novasample --out path/to/public
```

| File | Size | For |
|---|---|---|
| `icon.svg` | any | the tab, in every current browser. Follows light and dark |
| `favicon.ico` | 16 and 32 | older browsers, and anything that asks for `/favicon.ico` |
| `apple-touch-icon.png` | 180 | an iPhone's home screen, which rounds the corners itself |
| `icon-192.png`, `icon-512.png` | 192, 512 | installed as an app |
| `icon-mask.png` | 512 | a phone that cuts icons to its own shape: the mark stays inside the middle 80% |
| `manifest.webmanifest` | | the product's name and colours for an installed app |
| `head.html` | | the lines to paste |

The line gets thicker and the mark larger as the icon gets smaller, so 16 px is its own drawing and not a small copy. If a mark has more than four parts, draw a
simpler one for that size and pass it with `--small`.

**I12. In the page's head, in this order.**

```text
<title>Requests - novasample</title>
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#0A1E33">
```

**I13. The tab says the page first.** "Requests - novasample", "REQ-1051 - novasample". People with twenty tabs open see the first twelve letters. The name
changes with every page, and it is the page's own title (C5). Where work waits, a count may stand in front: "(3) Approvals - novasample". The icon itself
never blinks or changes.

**I14. Look at it before it goes out.** In a light and a dark browser, at 16 px, between other tabs. On an iPhone's and an Android phone's home screen. In the product
switcher beside the other products. In grey, as it will be in print.
