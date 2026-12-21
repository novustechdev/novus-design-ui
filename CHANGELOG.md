# Changelog

Version 1.x is the new Novus design system. Version 0.x is the design before it, and its history is on the branch
[`0.x`](https://github.com/novustechdev/novus-design-ui/blob/0.x/CHANGELOG.md). Numbers follow [semantic versioning](https://semver.org/): the first one changes when a product must change its markup.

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
