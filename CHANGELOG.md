# Changelog

Version 1.x is the new Novus design system. Version 0.x is the design before it, and its history is on the branch
[`0.x`](https://github.com/novustechdev/novus-design-ui/blob/0.x/CHANGELOG.md). Numbers follow [semantic versioning](https://semver.org/): the first one changes when a product must change its markup.

## 1.6.2, 22 December 2026

The cover comes to rest in one piece, and never looks stuck (S5).

- Every moving part of the four covers stopped after its own number of runs, so they went out one by one between 41 and 96 seconds, and the last light
  moved alone for up to half a minute. Each part now runs `--loops` times, the whole number that ends it nearest to 85 seconds: a cover's parts rest within
  ten seconds of each other.
- Once a cover rests, `kit.js` marks it `data-rested`, and its button says "Play the moving background again" and plays it once more. Before, the
  button still offered to pause a cover that no longer moved.

The web site:

- The cards on the first screen are a product of no particular trade or country: a request with a note and its steps, what a model drafted about it,
  a week's figure with its bars, and a list of requests by state. No currency, no bank.
- On a wide window the cover's lines run where nothing stands: in the band over the cards, in the band under them, and down the gap between the words
  and the cards. Before, the cards hid most of the lines, so a light showed for a moment and was gone.

## 1.6.1, 21 December 2026

The command menu, repaired.

- A result whose icon was left out put its words in the icon's narrow column, one word to a line, and cut the line under it short. A result is now a
  row that holds whatever parts it has: the icon in a tile, the name, one line under it, a hint.
- The line under a name wraps to two lines at most and is never cut short on one.
- The letters that matched are a `<mark>`, in the accent's text colour. Groups are `role="group"`, named by their heading.
- On a phone the menu fills the screen, so the keyboard covers no result. The keys at the foot are not shown where there is no keyboard.

The web site:

- Search has groups by kind, an icon for each, the letters that matched, the places most people start from before a word is typed, and what to try
  when nothing matches. A name from another kit says so: "modal" finds Dialog, which other kits call a modal. The search in the header is wider.
- The first screenful shows the kit's own parts on a phone too, under the words.
- The home page shows each part of the kit as a tile with a picture made of the kit itself: foundations, components, patterns, icons and rules. The
  checker's own words show what an assistant is told.

## 1.6.0, 21 December 2026

The Novus colours, kept inside the rules.

- The main colour is a lighter blue, `#0E70B3`, made by the theme command from the Novus light blue `#338ACE`. It is the lightest blue that still
  carries white words at 4.5 to 1, and it is 2.1 apart from the logo blue. Its whole family, light and dark, passes the 110 pairs (T3).
- The menu may be navy, deep blue, white or pale blue, chosen by the product with `data-menu` on `<html>` (T10). Navy stays the default. A dark menu
  takes the sign-in cover and the tooltips with it; a light one is the menu alone and gets a line.
- The cover's light is a token of its own, `--cover-light`: light blue, or orange, gold, green or white with `data-light` (T11). It no longer
  changes with the accent.
- A product's name keeps its colours whatever the accent: `--logo` and `--rail-logo` (T2).
- The fourth chart colour is navy, light blue in the dark theme. The magenta it replaces came within 0.7 of teal for red-green colour blindness in
  the dark theme; navy is 13.8 apart.
- `check` finds a menu colour or a cover light the kit does not have (T10, T11).

The web site, rebuilt after the documentation of ten other design systems, from the kit's own public pages (Q13 to Q15).

- Five sections in the header: Get started, Foundations, Components, Patterns and Resources, with search (Ctrl K or /), the version and the theme.
  The pages of a section are on the left, and the heads of a page on the right.
- Each of the 101 components has a page of its own: what it is, the names other kits give it, a live example with its theme and a phone's width to
  try and its markup to copy, how to use it, the rules it follows, its classes and the tokens they read, and the others of its family. A family's old
  address, such as `actions.html#split-button`, goes on to the component.
- The components are listed as cards with a small drawing of each, and filter by any name, also another kit's.
- Every colour, type, space, line, corner, height and layer token is in a table, with its value in light and in dark, to copy.
- Every rule is listed by its code on one page. Each page can be copied as text, and says where its words come from.
- The menu colours and the cover lights can be tried on a screen. The pictures of the public landing page are retaken in the new colours.

## 1.5.0, 21 December 2026

The ways around a product besides the menu: the way back, tabs and links.

- Rules M17 to M24 in [Navigation](guides/MENU.md), the guide that was called The menu: the way back holds only pages, two steps and three at most, on one line, and it returns
  to the list as it was left. Tabs that do not fit show it. A place to go is a link, a new tab only to leave the product, a link's words say where it goes,
  and a link in a sentence is underlined.
- `check` finds a link that says "click here" or a bare address (M23), a new tab inside the product or one that does not say so (M22), and a press on a
  `div`, `span` or cell (M21).
- Each component says what other kits call it, on the site, in `show` and in `design.json` (`called`). "Way back" is the breadcrumb.
- The way back never wraps onto a second line. A step wider than 320 px, or one that does not fit, is cut with three dots.
- Tabs that do not fit fade on the side that hides more, and the open tab is scrolled into sight. `kit.js` does it, also for tabs a framework draws later.
- A link that leaves the product ends with the `external` icon at the size of its words.
- The example of the way back had a family of the menu as a step, which has no page.
- The table's example ended in "Show more". A list has pages.
- The site's own pages showed their group as a step back. They are all in its menu, so they have none.
- [Other systems](guides/COMPARE.md) said no typeface came from another. Geist is Vercel's.

## 1.4.1, 20 December 2026

What a small model could not find while it built two pages with 1.4.0.

- `show` answers for a class (`s-sel`), a guide (`charts`), a script (`charts.js`) and a token written as it is (`--gap-peer`). A component comes before a token of the same name.
- The name of a target line in a chart stands where the data is not.
- `look` takes a page with a query, such as `medicine.html?id=12`, and no longer measures what is folded away.
- `look` keeps its pictures out of commits.
- Output cut short, as with `| head`, no longer ends in an error.
- The chart's example has no `style` on its parts.
- The table says how a column of checkboxes is written.

## 1.4.0, 20 December 2026

The first 1.x release that is published. Versions 1.0 to 1.3 were used inside one product.

### Added

- The command `novus-design-kit`: `init`, `add`, `find`, `show`, `list`, `check`, `theme`, `doctor`, and `mcp`, a tool server for assistants.
- A checker that knows every class, token and icon, and says what to write in place of what does not exist.
- `design.json`, `tokens.json`, `llms.txt`, `llms-full.txt` and each page as plain text. Rules K1 to K10 for assistants.
- Guides: movement (V), charts (G), access (Y), customising (T), documents (D), public pages (Q), frameworks, versions.
- Documents: report, one page, letter, slides, email, and files for PowerPoint, Word and Excel.
- Public pages, with `public.css`.
- `charts.js`, which draws lines, bars, stacked bars, bars in rows and small lines, with a table and arrow keys.
- Colours and sizes as files for Android, iOS, Flutter, TypeScript and Tailwind 4.
- Components: split button, amount, time and other short formats, slider, value edited in place, person, tree, notes on a record, files, document, list beside the record, previous and next, banner,
  session about to end, spinner, new, conversation, bars in rows, heat map.
- A table of the names other kits use, and what each is here.
- A toast can offer Undo.

### Changed

- A press beside a dialog closes it, unless something was typed or it has `data-keep`.
- `kit.js` warns in the console when two versions of the kit are on one page.
- The two Python checkers are gone. `npx novus-design-kit check` does what they did, and more.

## 1.3, 20 December 2026

- Guides for placement, whole screens, the menu, sign-in, words, icons and everyday use, and a comparison with other systems.
- The menu takes rows with children, and folds.
- Five paddings, three lines, three heights and a list of layers join the five gaps.
- Product name, product switcher, way back, pages of a list, date with a month, settings rows, rows, parts of a table, what changed, long work, whole-page messages.
- 114 icons, a maker of favicons, four covers that can be paused and come to rest.
- `kit.js`, page templates, and the web site.
- Gone: the 1.1 names.

## 1.2, 19 December 2026

- Fields are a soft frame, with "Clearer edges" as a setting. 40 px on a desktop, 44 px on touch.
- Space comes from five gaps set by the parent. No component has an outer margin.
- The form page, the condition builder and its field picker.
- Four chart colours that never borrow a state's or a model's colour.
- Rules carry codes.

## 1.1, 15 December 2026

- A popover turns, is capped and is aligned when there is no room. A bar of what is selected stays in sight.

## 1.0, 15 December 2026

- First version.
