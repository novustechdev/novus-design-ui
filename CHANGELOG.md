# Changelog

Version 1.x is the new Novus design system. Version 0.x is the design before it, and its history is on the branch
[`0.x`](https://github.com/novustechdev/novus-design-ui/blob/0.x/CHANGELOG.md). Numbers follow [semantic versioning](https://semver.org/): the first one changes when a product must change its markup.

## 1.15.0, 27 December 2026

Who is signed in and where they work are one button at the right of the header, and a person in more than one organisation changes
it in their menu. Everything the header opens behaves the same, and opens at once. A product is made simple by arranging, never by
removing. novatrace, which has the most features of the Novus products, was the pilot for all three.

### Person menu and workspaces

- The person's button names the person and, under the name, the workspace: `s-who-t` with `s-who-n` and `s-who-w`. Below 1,240 px it
  is the initials, and the scope line's `s-scope-tn` names the workspace; wider, the kit hides that one (M25).
- The person menu holds where they work, `s-menu-ws`: the workspace they are in, ticked, with role, country and money; up to four
  others in one press, the one used last first; past five, `s-menu-ws-all` opens the Choose a workspace page (S10). It replaces
  `s-menu-kv` for the company.
- A workspace being opened is `aria-busy="true"` on its `s-ws-i`: it turns and cannot be pressed twice. `s-c1` to `s-c3` colour the
  two letters of `s-ws-m`.
- The workspace at the top of the side menu (`s-ws`, `s-ws-btn`, `s-ws-pop`, `s-ws-n`, `s-ws-ch`) still draws in 1.15, `check` says
  what replaces it, and it goes in 1.16.

### Header panels

- The person menu, the work tray and the product switcher behave the same (M26): under their button, one at a time, closed by
  Escape, a press outside, a second press, a choice or their close button. On a phone, below 520 px, each drops from the header at the
  whole width and scrolls inside itself. The person menu is no longer a sheet from the foot of the screen.
- New `s-pop-x`, the close button of a header panel, shown on a phone. `kit.js` closes the panel it is in and gives the focus back.
- The work tray reads again in place: `aria-busy="true"` runs a line under its head. Its first read shows rows of `s-skel-line`.
- The shell template's bell opens a real work tray, and its person menu says where Alex Morgan works.

### Rules

- M25 is rewritten: who and where are one button, at the right of the header, and the workspace changes in the person's menu.
- New M26: what the header opens behaves the same, and drops from the header.
- New V17: a panel opens at once, with what it last read; it reads again in place, shows shapes only the first time, and starts to
  read when the pointer rests on its button.
- New R9: simplify by arranging, never by removing. `look --budget` keeps what each page holds under `holds`, open or closed, and
  stops when a chart, table, column or tab is on no page any more, unless `--why` keeps the cut as a decision.
- R5's first step takes out only what is not a part: a line that repeats the title, a second copy, a filter card that filters nothing.

## 1.14.0, 27 December 2026

The journey line says what each step said, quietly, and works on a phone. A person in more than one organisation chooses one on a calm
page after signing in, and changes it from the top of the menu.

### Journey line

- Stations stand in equal columns, each a soft mark with its icon: `check` on green for approve, `eye` on amber for review, `close` on red
  for decline, `key` on blue for challenge, a grey tick for a step without an outcome, `minus` for a skipped one. Each station says what it
  said itself, never the colour of the final outcome (C6).
- The station that matters now has a ring and a bold name, and `aria-current="step"`. The way travelled is light blue (`--line-done`), the
  way ahead grey. No dashed rings or segments.
- Below 40rem of room the line is a strip of marks with one caption, `s-line-cap`, under it. The new optional `lines.js` makes the line one
  Tab stop that the arrows ride, and on a strip names a station before it opens it.
- New tokens: `--nt-mark` and `--nt-mark-ico` (also used by the marks of steps), and `--line-done`.
- 1.13 markup still draws: its `s-line-seg` items and `s-line-dot` spans are hidden.

### Choose a workspace

- A new sign-in page, `screens/choose.html` (S10): one row for each organisation in `s-signin-list`, with its mark, what the person is
  there, and the one used last first. The whole row is the press.
- `s-rows-i` and `s-ws-i` may be buttons, for a product that takes a seat with its own act.
- The workspace switcher's list stays the width of the menu, which may scroll, and a long name wraps there.

## 1.13.0, 25 December 2026

A list may count its work over the table and filter by it in one press, and may show the few rows that need attention first.
Tabs and filter cards fit together in the first screen (P6, R2).

### Filter cards

- [Filter cards](COMPONENTS.md#filter-cards), new: up to four slim cards over a list, each a count of work to do, such as Late or
  Unassigned. A press shows only the rows in that state and the card stays pressed. A second press shows every row. One is pressed
  at a time. A rate or a trend is not work: it stays on the dashboard and in reports. A card that filters nothing, or cannot
  count, goes. A count that is a problem takes the state's ink, never the card.
- They stand under the tabs, with the filter row in `s-stack s-stack--peer`, so the two are one group of filters. 64 px tall, 76
  with the gap. On a phone they are two by two, and three rows still show in the first screen.
- Each card is a toggle button with `aria-pressed`, in a named group. Tab reaches each, Enter or Space presses it, and the pressed
  one has a firmer blue edge on a light blue ground, an outline in high contrast, and the focus mark of every control.
- `filters.js` filters the rows on the page: `data-filter-for` names the table, `data-filter` the state, and each row lists its
  states in its own `data-filter`. It shows `[data-none]` when no row is left, hides the section's foot and pages while it
  filters, and says how many rows are shown once the presses stop. A card pressed in the markup filters as the page opens. A list
  that filters on its server leaves the file out.
- Other kits call them quick filters (Jira), an icon tab bar used as a filter (Fiori), or summary, KPI, stat and count cards.
  `find` knows these names.

### A table of what needs attention

- A list may hold a short table over its list, where the page says what it waits for: five rows at most, the most pressing first,
  then Show all, which presses the filter card of that state, so the list shows those rows and the focus goes to the card
  ([Show all](COMPONENTS.md#show-all)). The list screens guide shows one. A record and a dashboard keep their own limits.

### Rules that change

- P1: zone 5 may hold a list's table of what needs attention, and zone 6 is figures or filter cards. P6: tabs, filter cards, or
  both. Figures only on a list without tabs, and never with filter cards. Filter cards take 76 px, and with tabs the first row
  starts by 64 + 84 + 72 + 76 + 64 + 42 = 402 px, inside 420. New rows in I have this, where does it go, and in Often wrong.
- R1: filter cards tell a list. R2: a list holds one table, and a table of what needs attention over it, of five rows at most, then
  Show all, with a section for it. The filter cards count once among the acts. R5: step 1 takes out a filter card that filters
  nothing. A new line for the five rows in the sources.
- Principle 2: what stands above the list is a title, one row of filters, and tabs, filter cards, or both. G11: a count of work
  over a list that filters it is a filter card, not a figure.

### What check and look count

- `check` and `look` let a list hold two tables when the first stands before the other and has five rows at most. A second table
  after the list, or a short one of six rows, is still R2, and the fix says what may stay. The filter cards count as one act, and
  tell a list, not a dashboard.
- `look` names the filter cards and the table of what needs attention in what stands over the first row, and leaves that table's
  rows out of the list's 25.
- `check` finds filter cards with no `filters.js` on a page that loads `kit.min.js` (N3).
- The behaviour test presses each card, Show all and the keys, and hears the count. The pictures hold the Filter cards part.

### The list screen

- List: four filter cards under the tabs, Late, Due today, Over budget and Unassigned, each counting its rows, Late in red. The
  first row is at 402 px at 1440 by 900, was 326, and three rows show at 390 by 844, was four. It loads `filters.js`.

### No heavier

- `kit.min.js` changes only its version number, and stays within its 14 KB (N1). The cards are CSS, and their filtering is in
  `filters.js`, which stays under 2 KB.

## 1.12.0, 24 December 2026

A product with many features still has simple pages. New rules say how much each kind of page holds, how long it is and how many
words it has, and checks hold every page to them. Every feature stays in the product, one press away (R1 to R8, U25, U26).

### How much a page holds

- A new guide, [How much a page holds](guides/BUDGETS.md), with a new family of rules, R. A page is one of seven kinds and does
  that kind's job (R1). Each kind holds a few sections, tables, charts, saved fields and notes, and ten acts on its face at most
  (R2). Each kind has a length in screens at 1440 by 900 and at 390 by 844 (R3). What a page does not show is one press away, and a
  disclosure never holds the state, a reason, a required field or the solid button (R4). A busy page is cut in one order, and the
  way to the rest is Show all with its count (R5). Each list, count, setting and decision has one page that owns it (R6). A count
  over the budget may fall and never rise (R7), and a cut never costs a top task a press (R8). The guide shows a busy record cut in
  that order, and one top task counted.
- Two new rules for work: a record closes with two to four outcomes, and one asked for without its act asks for one reason (U25).
  Repeats are one row, and one banner and one toast stand at a time (U26).
- Rules that change: More holds two acts or more (P4). The first screen of each kind, three rows on a phone, and groups (P6). A
  row that opens is a small card on a phone (P14). A drawer holds what decides the next step, and a dialog asks one question (P16).
  Nothing moves because of what a person used last (M16). Two to six tabs, and a segmented control never beside them (M20). A tab
  of two words, a paragraph of two sentences and 80 words of prose on a screen (W2). Openers and words that read like a machine
  (W3, W8, W9). A model's text on the drawn page (W13). Steps are three to eight, after the fields nobody needs are cut (L8). Five
  answers are a dropdown (F10). The Help panel (U18). One line each for C1, C3, U7, U8, U10 and K6. Principle 1 is one page, one
  job.
- A page may say its kind in `data-page` on `s-view`. It is optional: without it the checks tell the kind from the page's parts.
  `add` writes it, and `add decision` is the approve page.

### The checks

- `tools/budget.mjs`, new: one counter of what a page holds, over its markup, with no browser. The checker, `look`, the kit's
  audit and a product's own tests all use it. A product imports it as `novus-design-kit/budget`.
- `check`, on a whole page that says its kind: what is over its budget (R2), a disclosure that holds what it must not (R4), the
  acts in each place (P4), what a drawer and a dialog hold (P16), more than six tabs or a segmented control beside them (M20), more
  than four outcomes (U25) and two banners (U26). On every file: a `data-page` off the seven kinds (R1), the length of a tab, a
  note, a mistake, a tooltip and a dialog's paragraph (W2), a sentence that starts There is, There are or Note that (W3), the new
  words of W8, not only ... but also (W9), fewer than three or more than eight steps (L8), more than four radio buttons (F10), and
  a search in a menu with no `filters.js` (N3). A second row of tabs is M20 now. Data, people's words, a model's text, documents
  and public pages are passed over.
- `look` names the kind it measured and what told it, and presses every tab. It finds what is over the budget, a page longer
  than its kind (R3), a first screen that does not hold what P6 asks, more than 80 words of prose, a dialog or a tooltip that is
  too long (W2), a model's summary of more than three sentences (W13), two banners or two toasts in sight, and a dialog that only
  asks to be read (U26). It says the page's own words too.
- `look --budget` draws every page in one browser at both widths, and keeps what is over the budget in `novus-budget.json`, beside
  the product's code. `--write` keeps lower counts, and `--why` gives the reason a count rose. `--storage-state` reaches pages
  behind a sign-in, and `--tasks` holds the presses of each top task. It says a figure or a list title that stands on two pages,
  for a person to decide (R6, R7, R8). On a page the file keeps, `check` and the edit hook pass over a count while it does not
  rise. The other findings still stand.
- The audit holds every screen to its budget at 1440 and 390, in light. The behaviour test shows one toast at a time, and the Help
  panel.

### Screens that moved

- 22 screens say their kind in `data-page`: list, audit, audit-entry, roles, search, search-none, empty, loading, no-match,
  offline and offline-back are lists, record a record, approve a decision, dashboard a dashboard, form and the four import screens
  forms, settings, account and notifications settings.
- On a phone the filter menus fold into one Filters button with a count, `s-ffold`, beside the search: on list, audit,
  audit-entry, search and search-none. A row that opens is a small card, its name and state on the first line, and `s-col-low`
  steps aside on a phone too. Rows in the first screen at 390: list 4, was 1; audit and audit-entry 4, was 2; offline and
  offline-back 5, was 2 (P6, P14). The comment in `components.css` that said every value is on the card says what is.
- Record and approve: Send back asks What has to change, and does not send until it is written (U4, U25).
- List: the Columns menu, last in the filter row, chooses Roomy or Compact rows. On a phone it folds behind Filters (U10).
- Account and import-check: the line under a section title is 12 words. Dashboard: the note's title is 6 words, and so is the
  Note example's (W2).
- The dashboard says Show all 12 waiting, not See all. Search shows every match, so it needs no Show all (R5, C5).
- The offline banner keeps its height when it wraps on a phone, so the header no longer cuts it (U24).

### New parts

- [Help panel](COMPONENTS.md#help-panel): the header's help sign opens it, a drawer with what the page is for, its keys, its words
  and a link to the guide, 150 words at most. `?` opens it at its keys (U18, U8). A press outside closes it and gives the focus
  back. Every finished screen has one, and the build stops when one is missing or longer.
- [Show all](COMPONENTS.md#show-all): a few rows, then Show all with the count, one name everywhere (R5, C5).
- [Named views](COMPONENTS.md#named-views): the role's views, then the person's own, Save as a view, and a search past about
  fifteen, `data-find` in `filters.js` (U7).
- [Compact rows](COMPONENTS.md#compact-rows): Roomy or Compact in the list's Columns menu, kept for each table by `tables.js`
  (U10).
- Changed: Tabs are two to six, Segmented control stands inside a tab or on a section's title line, Drawer and Dialog hold what
  P16 says, Dialog shows how to close with one reason, Banner is one at a time, Gate has two to four outcomes, and Steps are three
  to eight. Filter bar and Table say what they do on a phone.

### Still within 14 KB

- The `?` key is paid for by comments the minifier kept, so `kit.min.js` is smaller than in 1.11 and within its 14 KB (N1). The
  Filters button and the phone card are CSS.

## 1.11.0, 24 December 2026

Four more parts heard by real screen readers: the combobox, the date, the drawer and charts. Each now gives a reader what it needs,
and VoiceOver and NVDA check it on every pull request (Y3, Y8, G9, Y13).

### Four more parts heard

- `tests/screen-readers` has four more tests, nine in all. The combobox says its name and role, how many answers are left once
  typing stops, and the answer the arrows reach. The month of a date says each day with its weekday, the day chosen, and the month
  it turns to. A drawer takes the focus to its title and gives it back to its row. A chart says its name and what it shows, and the
  value the arrows reach.
- The [Conformance report](guides/ACR.md) says what the readers heard for each of them.

### What the parts needed

- Combobox: once typing stops, a status says "3 results" or "No results" (Y8). Before, a reader heard only the letters typed.
- `hidden` hides every part now. 267 of the kit's 604 classes gave themselves a display that outweighed it, so the answers a
  combobox left out still showed, and a reader counted them: "Field sales, 2 of 7" with four in sight. One rule at the base,
  `[hidden]:not([hidden="until-found"]){display:none!important}`, and a browser test holds every class to it.
- Date: the day chosen was `aria-selected` on its button, where ARIA does not allow it, so no reader said it. It is now on the day's
  cell, and "selected" is in the day's name. Each day says its weekday: "Friday, 1 January 2027". The new word `picked` is in the
  kit's table (W15).
- Drawer: `kit.js` now opens it from its row with `data-open` and the drawer's id, and moves the focus to its title. Back, Close and
  Escape close it with `data-close`, and the focus goes back to the row, or to the row that opens it when it was open from the start.
  Over the page, the rest of the page is inert while it is open (Y3). The audit screen does it.
- A heading the focus is moved to, with `tabindex="-1"`, has no ring: it is read, not pressed (Y3).
- Chart: the tooltip was a status, hidden until it was used, and every move of a pointer over the chart was said. Now the values are
  one row of a grid, said as a chart, named by its title and described by its sentence and its keys, as the month of a date is a grid
  of its days. Tab reaches the value last reached, and Left and Right move the focus from value to value, so every reader names the
  chart as the focus comes in and says each value reached, and NVDA and JAWS give it the arrows. Home and End go to the first and
  the last value. The tooltip is for the eye, and a pointer says nothing. Two first tries, the plot as an `application` and as a
  list, had VoiceOver say nothing when Tab came to the plot. Its words are in the kit's table and its numbers follow the page's
  language (G9, Y1, W15, W16).
- The words table in [Words](guides/WORDS.md) now lists every word the kit and its optional scripts say.

### Lighter

- The narrowing of a filter bar, `data-sift`, moves from `kit.js` to a new optional script, `filters.js`, 1.0 KB, loaded only on a
  page that narrows what is already on it. With the drawer in, `kit.min.js` stays within its 14 KB (N1, N3). The search screen
  loads it. A finished screen names the optional scripts it uses with `scripts:` in its template.

## 1.10.0, 23 December 2026

The three gaps 1.9.0 left open. Real screen readers now hear the kit on every pull request. A field's edge and every focus mark are
3:1. The account and search screens do what they show (F1, F9, C8, Y8, Y13).

### Heard by screen readers

- `tests/screen-readers` runs on every pull request with VoiceOver and Safari's engine on macOS, NVDA and Chrome on Windows, and Orca
  and Firefox on Linux (Guidepup). Five tests act as a person does and hold what the reader said to what it must say: the headings
  in the order they are read, a dialog and its field with the label, the hint and the mistake, the dropdown's name, role, value and
  the answer the arrows reach, a result said once, and a part that says its state and the state it changes to. What each reader said
  is kept with the run (Y13).
- What the first runs found, now repaired: a toast was a status put in with its words already in it, which not every reader hears.
  `kit.js` now puts a polite and an urgent status in the page when it starts, and in a dialog it opens, and gives them the words a
  moment later: VoiceOver missed one made the moment it spoke. `NovusKit.announce(words)` does it for a product (Y8). A toast's own
  markup has no `role` now, so it is not said twice.
- `.s-view>:empty` hid an empty status as well, and a status that is not drawn is never heard: the count of search results was lost.
  A live region now stays drawn while it waits. The count also waits until the focus is back on its menu, so it is not cut off.
- VoiceOver and NVDA decide the run. Orca on a hosted Linux runner misses most focus moves, so what it hears is kept, not held.
- The [Conformance report](guides/ACR.md) says who listened, with what and when, and what is still to do: JAWS, TalkBack, VoiceOver
  on an iPhone, and people who use these tools every day.

### Contrast

- A field's edge is 3:1 by default: 3.5:1 in light and 3.9:1 in dark, the grey of a checkbox's edge (F1). Clearer edges takes it to
  5.4:1 and 6.3:1. Secondary buttons and chips keep their soft edge, the new `--button-edge`, because their words say what they are.
- Focus in the menu and on navy is the menu's light blue again (C8). A rule with a child selector in `:is()` outweighed it, and the
  line was 2.8:1 on navy.
- A browser test holds the focus mark at every Tab stop, and the edge of every field, to 3:1 on its ground, in both themes.
- The report's "1.5 to 1 ring on a button" was the soft glow; the mark is the 2 px line, 5.4:1 and more. It now says so.

### Screens that do what they show

- Checking a form (F9), a new part: a save button with `data-check` checks the fields of its dialog or form. A wrong one gets
  `aria-invalid`, the red edge and its own sentence, written ahead and hidden, and the first takes the focus. It is checked again on
  every key while its mistake shows. `data-from` shows a saved value on the page. A dialog left without saving forgets what was typed.
- A button with `data-close` now shows its `data-toast` too; before, the dialog closed and the toast was lost.
- Your settings: the name, the email, the password and the phone each open a dialog that checks itself before it saves.
- Search: the filters narrow the results at once and a status says how many are left. `data-sift` on a filter bar does it for what is
  on the page, with `data-show` and `data-days` on its chips and `data-kind` and `data-age` on the results.

## 1.9.0, 23 December 2026

Everything the kit was still missing. The screens most products need, the kit in other languages and right to left, tables a person
shapes, panes, a colour picker, a date range, time zones, a workspace switcher, mentions and formatted text. Pictures of every finished
page are now held by a test, and the kit says what it was tested for (U19 to U24, F11 to F13, M25, W15 to W17, Y12, Y13, Q23).
The heavier parts are in optional scripts a page loads only where it uses them (N3): `tables.js`, `colour.js` and `fields.js`.

### Screens most products need

The screens most products need are drawn once, from the components there are, with four rules behind them (U21 to U24). Each is in
[Example screens](guides/SCREENS.md#screens-most-products-need), in both themes and at both widths, and `novus add` copies it.

- Roles: `roles`. One table of what each role allows and who holds it, open to everybody, so a person without a right finds who has it (U21, U13).
- Import a file: `import`, `import-columns`, `import-check`, `import-running`. File, columns, check and importing, in steps. Nothing is written
  before the check; each row with a mistake says what to change; the import is long work that can be left (U22, U1).
- Audit log: `audit`, `audit-entry`. Who did what and when, at the exact time, with filters and export. A row opens its entry, with What changed
  (U5, W11).
- Your settings: `account`, `notifications`. Name, email, password, two-step sign-in, signed-in devices and language and time; and for each kind
  of event, in the product and by email, at once, in a daily summary or never. Work that waits for the person always reaches them (U23, M15).
- Search results: `search`, `search-none`. Grouped by kind, the matched words marked, filters by kind and time, and what to do when nothing
  matches (W7, U7).
- Offline: `offline`, `offline-back`, two states. A banner over the page that is open, not a page of its own; on return, a toast says what was
  sent (U24, U2).
- U21 to U24 in [Everyday use](guides/ENTERPRISE.md): rights come with a role; an import checks before it writes; people choose how they are
  told, not whether; a lost connection is said once and the page stays.
- The example menu: Roles and Audit log open their screens, and the person menu has Your settings (M15).
- A screen template may start with a banner, which stands before the app, and may end with a drawer or a dialog, which stands after the page.
  A drawer there opens over the list as a sheet.

### Other languages and right to left

The kit works in other languages and in scripts read right to left. Its own words are in one table a product translates, dates and numbers
follow the page's language, and with `dir="rtl"` every page turns around (W15 to W17, Y12).

- `kit.js` keeps every word it shows in one table at its top. A product replaces them with `NovusKit.words({...})` or with
  `<script type="application/json" id="novus-words">` in the page. A word with a number takes the language's plural (W15).
- Dates and numbers follow `<html lang>`, through `Intl`: the month and its days, the first day of the week, the date written in the field and read
  back, a count, the number beside a slider. English, or no language, stays as W11 writes it: "18 Dec 2026", Monday first. `NovusKit.number()`
  and `NovusKit.amount()` write the product's own figures the same way. W14 no longer asks for the English forms in every language (W16).
- Right to left: every side in `components.css`, `patterns.css` and `public.css` is the start or the end of a line. The menu stands on the right and
  slides in from there on a phone, a drawer comes from the left, a bar fills from the right, the chevrons and the icons that point turn, a
  dropdown's list opens from its field's right edge, and code, identifiers and a number with its sign stay left to right. `s-flip` turns a
  drawing of an icon that points (W17).
- In right to left the arrows in a month go the way they point: the left arrow is the next day (Y12).
- A new browser test, `tests/browser/languages.mjs`, opens every finished page and public page in Arabic, right to left, in both themes at 1440
  and 390 px. It stops on anything wider than the screen or past its edge, a menu not on the right, a title that does not start on the right, an
  icon that does not turn, a word not taken from the table, and a date or a number not written as the language writes it.

### Tables, panes and colours

A person can lay out a list for their own work, and change a value where it stands. An admin chooses a colour and is told at once
whether it will work (U7, U19, U20, Y10).

- Columns a person chooses, new: a Columns menu of ticks on a table's section, `data-cols` and `data-col`. The first column always stays,
  and the choice is kept on the device, by the table's id.
- Column widths, new: `data-resize` on a table puts an edge, `s-colsize`, in each head. It is dragged, pressed then pressed again, or moved
  with the W3C's keys for a splitter; a double press puts it back. 7rem at least, and words wrap, never cut. Kept like the columns.
- Row details, new: `s-expand-b`, a button in the first cell with `aria-expanded` and `aria-controls`, opens `s-expand`, a row under it.
- Value edited in place, in a table: `data-edit` on `s-edit`. Enter or F2 opens it, Enter saves, Escape puts it back, Tab saves and opens the
  next. Saving, Saved or why not stands under the value, and a refused value opens again with what was typed. `novus:edit` tells the product.
- List beside the record: `s-beside-sep`, the edge between the two, with `role="separator"` and the W3C's keys, Enter included. Kept on the
  device; on a phone there is none. At exactly 62rem the list and the record stood one above the other with neither shown well: the list
  now shows from 62rem.
- Colour picker, new: `s-colour`, `s-swatches`, `s-swatch` and `s-colour-well`. A main colour near green, amber, red or violet, one nearly grey,
  and one that cannot be read are refused in words; a label's colour must stand 3 to 1 in both themes.
- `tables.js` and `colour.js`, new and optional, so `kit.min.js` stays within N1. The colour check is one piece of code: `colour.js` holds the
  pairs and the arithmetic, and `npx novus-design-kit theme` and `check` run it too, with the same results as before.
- Rules: U19, a value changed where it stands says what became of it, and U20, a colour people choose is checked where they choose it. T9 counts
  the widths and the edge among what a person may set. Keys for the new parts in ACCESS.md, and a table of what other systems do in COMPARE.md.
- In the examples on the site, a menu on a section's title line opens toward its end, as in a product.

### Fields and people

Five parts for fields and people: a period, a time zone, the workspace, a mention and formatted text (F11 to F13, M25).

- Date range (`s-cal--range` on the Date's month): one field for a period, typed as "1 12 2026 to 31 12 2026" or picked on two months, one on a
  phone, beside ready periods such as "Last 7 days" (`s-cal-q`, `data-period`). The days between are marked as they are chosen. It keeps the
  Date's keys, the W3C's for a date picker dialog, and Page Up and Page Down now take Shift for a year. It writes `data-from` and `data-to` (F11).
- Time zone (`data-zones` on `s-combo`): every zone the browser knows, by its city, its name and today's offset, the person's own first (F12).
- Workspace switcher (`s-ws`): the organisation a person works in, under the product's name at the top of the menu, with their role in each.
  Folded, it is the workspace's mark (M25). It is not the product switcher.
- Mention (`data-mention`, `s-at`): @ in a note opens the people who may read it, with the combobox's keys, and puts in their name as one piece.
  Notes on a record shows one.
- Formatted text (`s-rich`, `s-rich-bar`, `s-rich-b`, `s-rich-link`, `s-rich-v`): bold, italic, a list, a numbered list and a link, on a toolbar
  with the W3C's keys and Ctrl or Cmd with B, I and K. The text stays plain HTML and a paste keeps only those marks. A product may use its own
  editor library in the same classes (F13).
- `fields.js`, optional beside `kit.js`, gives formatted text, mentions and time zones their behaviour, so a page without them loads none of it
  (N3). Its budget is 5 KB (N1). `NovusKit.offer` opens the kit's list at the caret of a product's own field.
- Three icons: `bold`, `italic` and `list-numbered`.
- Choosing a control, Date, Time and short formats, Long text, Product switcher and Notes on a record point to the new parts. Each has its
  names in other kits and a row in the comparison.

### Proof

- Pictures: `tests/browser/pictures.mjs` holds every finished page and the examples of 12 components, in light and dark at 1440 and 390 px, to the pictures in
  `tests/pictures/`. A view fails when more than 0.1% of it changed, and a picture of the difference goes to `.novus-pictures/`. `--update` makes them again
  on purpose; CONTRIBUTING.md says how. Chrome Headless Shell draws them with font hinting off, so builds 149 to 161 drew every view the same. A light
  `--accent` of another blue failed 35 views, and a field gap 4 px smaller failed 67. CI runs it, with the build of Chrome that playwright-core names.
- The tooltip test (V14) no longer fails on a busy machine. It opens the page in a tab of its own, since Chrome sometimes skips the first transition after a
  page change in the same tab, and it stops the page's clock to read each step at its time. 60 of 60 runs held, against 46 of 60 before.
- Conformance report, new: `guides/ACR.md` takes each WCAG 2.2 criterion of levels A and AA, says whether the kit meets it, and how that is known. 37
  supported, 11 partly, 0 not, 7 not applicable. Nobody has heard the kit with a screen reader yet, and the report says so where it matters. Y13: a product
  says what was tested and what was not, starting from it.
- Q23, new: a public page's body links to each place once. The header, the foot and a nav may repeat a link. `check` finds the second way in.

### Fixes and budget

- A sheet drawer fills the screen below 760 px, `data-col="split"` drops to one column below 1100 px, and a table foot stacks like its body
  on a phone. Each was found while drawing the new screens.
- `kit.min.js` may be 14 KB, from 12, for the kit's words in every language, right to left and the period in the date field. Each optional
  script may be 5 KB (N1).

## 1.8.0, 23 December 2026

The best of the old Novus design and the new one. Charts, slides and dashboards take more colour, in a fixed stack, and the documents keep
the logo as it is drawn (G4, G6, G13, G14, D6, D26 to D29).

- The chart stack is blue, teal, light blue and gold, from the base. Each is lighter than the one before, so a stacked bar is heavy where
  it stands and light at its head, as in the old charts. Fewer series drop the middle ones: two are blue and gold, three are blue, teal and
  gold. `charts.js`, the legend and the meter do it by themselves. Gold is clearly apart from the warning amber, and teal takes the place
  of green, which means success. The closest pair of three series is 1.4 times further apart than the old charts' for the most common
  colour blindness, and 2.7 times for weak red (G4).
- Light blue and gold marks carry a hairline edge, `--chart-3-edge` and `--chart-4-edge`, that meets 3:1 on white. The check now tests
  the edges, and keeps gold apart from the warning (G6).
- A category keeps its colour on the page: `s-cat` beside its name, `s-c1` to `s-c4` on a meter, a legend or a mark (G13).
- Initials take blue, teal or light blue from the name, the same on every page, never gold (G14). `NovusKit.face` does it for markup
  drawn later.
- A figure may have an icon on light blue, `s-figure-i`. A note may carry its state's icon, `s-callout-i`, and open what it is about,
  for what needs someone now.
- The dashboard has two such notes, figure icons, who owns each request, reasons in their colours, and requests by hour stacked by reason.
- Slides: the full Novus Technologies logo on every slide, at the top of the first and the last and in the foot of the others (D6). The
  words of the title, a section and the closing stand at the left, in the middle of the slide (D26). What a slide points to is light
  blue, never orange (D27). A deck in parts shows its part above the title and a track in its foot, in the stack's colours (D28). In a
  browser the cover's lights run and rest, and a slide's parts arrive once; a PDF and less movement get the still slide (D29).
- The report, the letter, the page of one sheet and the Word file use the full logo, 40 mm wide. The PowerPoint layouts carry it on
  every slide, and their title words stand in the middle. The check finds the word alone used as a document's logo (D6).
- The home page says what is new in 1.8.

## 1.7.1, 23 December 2026

Every example is of no particular trade or country. They were a bank's payments in one country's money; now they are a company's requests, teams
and approvals. The home page says what is new in 1.7, and the build stops when it names another version (W11, W14).

- Components, guides, finished pages, public pages, documents, the PDFs and the Office files: requests such as REQ-1051, suppliers, teams and offices
  in place of payments, payees, branches and cities. The people have names from many places. Money, where it is the point, is in US dollars as
  W11 writes it, and the rest counts requests, days or hours.
- W11 writes money as "USD 6,250.00". W14 names no country: words in most languages are longer than in English, and some scripts are taller.
- A quote stands where the invoice stood: `quote-2231-1.svg`. The cover captions and the sign-in examples name no trade.
- The menu example is Requests, Budgets and Suppliers; the way back goes from a team's budget to Teams.
- The landing page's pictures are taken again from the new list and record.
- The home page's "New in" still said 1.6, and so did the first line of the components, the design language and the source files. They say 1.7.
  `tools/version.mjs` keeps them in step; `npm test` and the build stop when they do not.
- `npm test` keeps the examples neutral: it stops on one country's money, a city of the old examples or a payment.
- The example public pages and documents on the site began with their template's head, before `<!doctype html>`: it showed as text at the top
  and the browser drew them in quirks mode. The head is gone from the copy, and a test holds every page to `<!doctype html>` first (Q19).

## 1.7.0, 22 December 2026

The browser's own look is gone from every control. Movement and waiting have rules that a test holds them to. The kit is two light files, and a new
guide says how a product is delivered, cached and found (C10, V11 to V16, N1 to N12).

Controls, in the kit's own look in every browser (C10):

- Dropdown: `kit.js` draws the field and the list of a `select` with `s-select`, with the W3C's keys, groups, hints, answers that cannot be chosen, and a
  list that opens upwards when the room is there. The select stays in the form as the truth, so a value a framework sets is shown. `data-native` keeps
  the browser's.
- Combobox: `kit.js` now narrows the list to what is typed, opens it, moves through it with the keys and picks. `data-filter="none"` when the server
  narrows it, `data-new` for the row that makes a new value, `data-own` to leave it to the product. Its examples are of no particular trade.
- File field, new: `s-file`, a field with the kit's button and the name of the file chosen, which takes a file dropped on it. A file drop takes files
  dropped on it too, and a file dropped beside one no longer opens in place of the page.
- Scrollbars are thin in the parts that scroll and in the kit's colours everywhere, darker with clearer edges. Selected text, the caret, a value the
  browser filled in, the file button, a colour well, `progress`, `meter`, `mark` and `hr` take the kit's look. The cross of a search box and the
  arrows of a number are gone. A new page, What the browser would draw, shows them. Tokens: `--selection`, `--scroll-thumb`, `--scroll-thumb-hover`,
  `--scroll-track`.
- `check` finds the browser's date and time pickers, `datalist` and a bare file field (C10).
- The rows of a list kept their height only while the list was short. Now a long list scrolls and its rows stay whole.

Movement and waiting (V11 to V16, U1):

- A sign of waiting shows only after `--wait`, 0.3 s, and stays at least that long once shown (V11). The loading shapes fade in after it, breathe
  slowly and stop after about ten seconds (V12). New shapes: `s-skel-line`, `s-skel-title`, `s-skel-av`.
- Loading bar, new: `s-loadbar` at the top of the part that waits, while the old one stays in sight. `NovusKit.wait("Loading the requests")` and
  `NovusKit.wait(false)` show it and take it away at the right times. `s-meter--wait` is a bar for work whose end is not known.
- A tooltip waits 0.3 s for the pointer, and shows at once for the keys (V14).
- A dialog opens with a short fade and rise, and its backdrop fades. The guide said so before; the style did not do it.
- One page fades into the next in 180 ms, in browsers that can, while the header and the menu stand still (V13). On by itself; a product turns it off
  with `@view-transition { navigation: none }`.
- With reduce motion on, only the spinner and the moving part of a bar still move (V7).
- Every frame fits in 33 ms on a laptop slowed four times, with the cover, a wait, a list, a dialog and a toast at once (V15). `tests/browser/motion.mjs`
  measures it (V16).
- Avatars in a group overlap less, so their initials show.

Delivery (N1 to N12), in the new guide [Delivery and speed](guides/DELIVERY.md), under the new letter N:

- `kit.css` is one file, made small: 22 KB with Brotli, where the three files it imported were 29 KB and asked for four requests. `kit.min.js` is the
  behaviour in 10.5 KB. The readable files are still there. The finished pages and `init` load the two, the script with `defer` (N2).
- Budgets for every file, held by `npm test` (N1). Versioned addresses kept for a year, no public CDN, fonts, pictures, the security policy, the head
  of every page, search engines, the four numbers a person feels and fetching the next page early (N3 to N12).
- `check` finds a page without a title or a viewport (N9).
- If a list's field is off the screen when it is opened, the list closes. Before, that threw an error.

The web site:

- Every page has its one address, a picture and words for sharing, its colours for the browser, structured data and a breadcrumb for search engines,
  and fetches the next page when the pointer rests on a link. `sitemap.xml` and `robots.txt` are new; the pages of the old version say `noindex`.
- One stylesheet of the kit, and no script holds the page.
- Movement has three more moments to play: a dropdown, a wait and a tooltip. Its examples, the type scale and the charts are of no particular trade.
- [Other systems](guides/COMPARE.md) compares how fifteen systems draw controls, move, wait and deliver their files, and why the kit chose as it did.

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
