# Move from the old kit

For a product on `novus-design-kit` (Carlito, `btn`, `vlogo`) or on version 1.2 of this one. A product moves when its owner decides to, and it moves whole: two looks on
one screen are worse than either.

## What changes for people

| The old kit | This one |
|---|---|
| Carlito | Geist, and Geist Mono for codes |
| An accent colour for each product | one blue for action in every product. A product is known by its mark and its cover |
| A menu along the top in some products, at the side in others | one menu at the side, two levels |
| White page, sections in frames | tinted page, white sections, no frames |
| A primary button per section | one solid button on a page |
| Labels, badges and heads in capitals in places | sentence case everywhere |
| Green, amber, red and violet as decoration | only as states, and violet for a model |
| A tour of the product in the empty pages | one sentence and one button |

## In what order

1. Copy `kit.css`, `kit.min.js`, `fonts/` and `icons/icons.svg` into one folder of the product, with the readable `tokens.css`, `components.css`, `patterns.css` and `kit.js` beside them (`init` does it). Pages load `kit.css` and `kit.min.js`. Do not load the old and the new stylesheets on one page: both
   define `--space-5`, `--accent` and `--text-sm`, with different values.
2. Make the shell: the menu (the steps in [Navigation](MENU.md)), the header, the person's menu.
3. Change the shared components, with the tables below. Most screens are then nearly right.
4. Go screen by screen: which of the seven kinds is it, and are its zones in order? Start with the screen used most.
5. The sign-in page and the favicon.
6. Take the old kit out of `package.json` and delete what is left of it. `npx novus-design-kit check` finds the rest.

A product of twenty screens is moved on a branch and released in one day.

## Names

| Old | New |
|---|---|
| `btn btn--primary` | `s-btn` |
| `btn btn--secondary`, `btn--ghost` | `s-btn s-btn3` |
| `btn--sm` | nothing: a button in a table or a `s-toolbar` is small by itself |
| `btn--danger` | `s-btn s-btn--danger`, only in the dialog that asks |
| `linkbtn` | `s-add` when it adds a row, otherwise a link |
| `field`, `field__help`, `field__error` | `s-field`, `s-hint` (above the field), `s-field__error` |
| `input`, `textarea` | `s-input` |
| `selectwrap` with `select` | `s-select`, with nothing around it |
| `chk` | `s-check` with `s-box` |
| `pwgroup`, `pwtoggle` | `s-signin-pw`, `s-signin-eye` |
| `card`, `cardhead` | `s-card` with a `header` |
| `card--flush` with a table | `s-card` with the table straight inside |
| `pagehead` | `s-pg-head` |
| `crumbs` | `s-crumbs`, only on a page under another |
| `tabs`, `tablist`, `tab` | `s-tabs`, `s-tabs-list`, `s-tab` |
| `tablewrap`, `table`, `num` | `s-scroll`, `s-tbl`, `s-num` |
| `table--stack` | nothing: every `s-tbl` becomes cards on a phone, from `data-label` |
| `cell-stack` | `s-rows-t` and `s-rows-s` in a list of rows, or two columns |
| `paginator`, `listfooter` | `s-pager` in `s-listfoot` |
| `filterbar`, `filterchip`, `filtermenu` | `s-filterbar`, `s-chip`, `s-fsel` |
| `badge`, `badge--success`, `--warning`, `--danger`, `--accent` | `s-tag`, `s-tag--good`, `--wait`, `--bad`, `--info` |
| `chip`, `chk` as a choice | a token in a field (`s-tok`), or `s-chip` in a filter |
| `alert`, `alert--info`, `--warning`, `--danger` | `s-callout`, `s-callout--attention`, `s-callout--danger` |
| `emptystate` | `s-empty` |
| `modal`, `vdialog`, `modal-close` | `s-dialog` on a `dialog`, `s-icbtn` |
| `stat`, `statgrid` | `s-figure`, `s-figures` |
| `disclosure` | `s-det` |
| `timeline` | `s-timeline` |
| `appbar`, `appnav`, `adminnav`, `topnav` | `s-hdr`, `s-nav` |
| `navgroup`, `navlink` | `s-navgroup`, `s-navlink` |
| `authsplit`, `authbrand`, `authcard` | `s-signin`, `s-hero`, `s-signin-card` |
| `signedout` | the signed-out card in `templates/signin/` |
| `userdd` | `s-menu-pop` |
| `themetoggle` | `data-theme-set`, with `kit.js` |
| `vlogo`, `vmark`, `wm`, `nm`, `sf` | `s-logo`, `s-logo-m`, `s-logo-n` |
| `novus-console.js` | `kit.js` |
| `theme-novabank` and the others | nothing |
| `sr-only`, `muted` | `s-sr`, `s-muted` |

| Old token | New |
|---|---|
| `--space-1` to `--space-9` between two things | one of the five gaps (L1) |
| `--space-*` inside an edge | one of the five paddings (L11) |
| `--text-4xl`, `--text-display` | `--text-3xl`: a screen has no larger type |
| `--blue-500` and other steps | a role: `--accent`, `--chart-1` |
| `--radius-xl` | `--radius-lg` |
| `--logo-*`, `--doc-*` | stay with decks and documents |

## From 1.2

`tokens.css`, `components.css` and `patterns.css` are copied over the old ones. The names 1.1 left behind are gone in 1.3, so run the check first:

```bash
npx novus-design-kit check path/to/product/css path/to/product/src
```

| What 1.3 took away or changed | Do |
|---|---|
| `vlogo`, `vmark`, `wm`, `nm`, `sf` for the product's name | `s-logo`, `s-logo-m`, `s-logo-n` |
| `num` in a table | `s-num` |
| `s-note`, `s-kpi`, `s-btn2`, `s-pill`, `vdialog` and the rest of 1.1 | the [names above](#names), and what `check` prints |
| Menu rows 40 px | 36 px, so fourteen rows and a family fit |
| `s-scroll` capped a table at 28rem | no cap. Set `--h` where one is wanted |
| The cover ran for ever | it can be paused and comes to rest (S5): add the button |
| A field's text 14 px everywhere | 16 px on touch |

## From 1.3

Nothing has to change. Copy the files again with `npx novus-design-kit init`, then run `check`: it sees more than the two scripts it replaces, such as classes and icons that do not exist.

| New in 1.4 | Look for |
|---|---|
| `s-enter`, `s-leave`, `s-flash`, `s-fold`, `s-live`, `s-caret`, `s-draw`, `s-rise` | a class of your own that does the same, or has the same name |
| `s-banner`, `s-tree`, `s-chat`, `s-files`, `s-remarks`, `s-beside`, `s-doc`, `s-range` | the same |
| A press beside a dialog closes it, unless something was typed | a dialog that must be answered: give it `data-keep` |
| `NovusKit.toast(words, { undo })` | acts that can be undone (U3) |

## From 1.12

Nothing has to change. Copy the files again with `npx novus-design-kit init`. A list may now have filter cards with its tabs, and
a table of what needs attention over it.

| New in 1.13 | Look for |
|---|---|
| [Filter cards](../COMPONENTS.md#filter-cards): up to four counts of work under the tabs, each filters the list on a press. They stand with the filter row in `s-stack s-stack--peer` (P6) | a row of figures or cards over a list. A count of work becomes a filter card; a rate or a trend goes to the dashboard |
| A table of what needs attention over a list, five rows at most, then Show all, which filters the list ([Show all](../COMPONENTS.md#show-all), R2) | a second table on a list that `check` stopped at: five rows over the list may stay |
| `check` finds filter cards with no `filters.js`, on a page that loads `kit.min.js` (N3) | `<script src="/design/filters.js" defer></script>` after it, or cards that the server filters |

## From 1.11

Nothing has to change. `data-page` is optional, and a page that does not say its kind is not counted by `check`. Copy the files
again with `npx novus-design-kit init`. Then see what is over the budgets ([How much a page holds](BUDGETS.md)):

1. Run `npx novus-design-kit look --budget` with the product's pages, such as `public/list.html` or
   `http://localhost:5173/requests`. Pages behind a sign-in need `--storage-state` and a saved sign-in.
2. Keep what is over the budget today with `--write`. It goes in `novus-budget.json`, beside the product's code. A count may fall
   and never rise, and `check` passes over the page while none rises (R7). Put the line `npx novus-design-kit look --budget` in the
   product's checks ([Governance](GOVERNANCE.md)).
3. Say each page's kind in `data-page` on `s-view`, when it is next changed. Then `check` counts it too.

| New in 1.12 | Look for |
|---|---|
| `check` finds more in the words: a tab of more than two words, a paragraph of more than two sentences, a note's title of more than six words, There is, There are and Note that at the start, the machine words of W8, not only ... but also (W2, W3, W8, W9) | what it finds: cut the words, or start with the thing |
| `check` finds fewer than three or more than eight steps (L8), and more than four radio buttons in one group (F10) | a wizard of two steps: one page. Five answers: a dropdown |
| On a phone the filter menus fold into one Filters button with a count, `s-ffold` (P6) | a filter bar of your own: add the button, as [Filter bar](../COMPONENTS.md#filter-bar) shows |
| A table row that opens is a small card on a phone, its name and state first, and `s-col-low` steps aside there too (P14) | a column you hid with `s-col-low` that a phone must show: take the class off |
| "See all" is "Show all", with its count: Show all 46 (R5, C5) | See all, View all or More under a few rows: write Show all |
| The header's help sign opens the Help panel, and `?` opens it at its keys (U18, U8) | a help sign of your own: give it the page's help, as [Help panel](../COMPONENTS.md#help-panel) shows |
| `kit.js` removes a toast before it shows the next (U26) | nothing: it did already |

## From 1.10

One thing changes on a page that narrows what is already on it with `data-sift`: load `filters.js` after `kit.min.js` there
(N3). `data-sift` came in 1.10.0, the day before, so few pages have it, and `npx novus-design-kit check` finds one without the
script. Copy the files again with `npx novus-design-kit init`. The rest works differently by itself.

| New in 1.11 | Look for |
|---|---|
| The narrowing of a filter bar, `data-sift`, is in `filters.js`, so the main script stays within its budget (N1, N3) | a page with `data-sift`: add `<script src="/design/filters.js" defer></script>` after `kit.min.js` |
| A drawer opens from its row with `data-open`, and Back, Close and Escape close it with `data-close` (Y3) | a script of your own that opens the drawer: keep it, or give the row `data-open` and the buttons `data-close` |
| The day chosen in a month is `aria-selected` on its cell, and "selected" in the day's name | a rule of your own on `.s-cal-d[aria-selected]`: write `[aria-selected="true"]>.s-cal-d` |
| A combobox says how many answers are left once typing stops (Y8) | a count of your own said by a live region: remove it, or keep the kit's |
| A chart's values are a row of a grid said as a chart, Tab reaches a value and the arrows move the focus between them; the plot is not a stop; its words are in the kit's table (G9, Y1, W15) | a test of your own that focused `s-chart-plot`, read `role="group"` on it, read the tooltip as a status, or its English words |
| A heading the focus is moved to, with `tabindex="-1"`, has no ring (Y3) | nothing |
| `hidden` hides every part of the kit, also one whose class gave it a display before | something you hid with `hidden` that still showed, and that you meant to show: take `hidden` off |

## From 1.9

Nothing has to change. Copy the files again with `npx novus-design-kit init`. A few things look or work differently by themselves.

| New in 1.10 | Look for |
|---|---|
| A field's edge is 3:1, darker than before (F1) | a rule of your own that set `--field-edge` back to the soft grey: remove it |
| Secondary buttons and chips take `--button-edge` | a rule of your own on `--field-edge` meant for a button: use `--button-edge` |
| A toast is no longer a status itself; `kit.js` speaks it through a status that waits in the page (Y8) | a test of your own that read `.s-toast[role=status]`: read the words of `.s-toast` |
| A save button may check its dialog or form, `data-check` (F9) | a check of your own in script: keep it, or let the kit's do it |

## From 1.8

Nothing has to change. Copy the files again with `npx novus-design-kit init`. A few things work differently by themselves.

| New in 1.9 | Look for |
|---|---|
| `kit.js` writes its words, dates and numbers in the language of `<html lang>`, and works right to left with `dir="rtl"` (W15 to W17, Y12) | words of your own over the kit's: give them with `NovusKit.words({...})` |
| The kit's sides are start and end, not left and right | a rule of your own that moved a kit part with `left` or `right`: use `inset-inline` |
| A date field may hold a period, `s-cal--range` (F11) | two date fields for from and to: one field |
| `tables.js`, `colour.js` and `fields.js` are new optional scripts (N3) | nothing, unless a page uses one of their parts: load it there |
| A sheet drawer fills a phone, a split shell is one column under 1100 px, and a table foot stacks on a phone | a rule of your own that fixed one of these: remove it |

## From 1.7

Nothing has to change. Copy the files again with `npx novus-design-kit init`. The charts and the documents look different by themselves.

| New in 1.8 | Look for |
|---|---|
| The chart stack is blue, teal, light blue and gold, from the base; fewer series drop the middle ones (G4) | a legend or a chart of your own coloured by position: use `var(--chart-n)` and let the kit choose, or follow the table in G4. Pictures kept by a test: take them again |
| Light blue and gold marks have an edge, `--chart-3-edge` and `--chart-4-edge` (G6) | a chart library of your own: give its marks a 1 px stroke in the edge colour |
| A category keeps its colour on the page: `s-cat`, `s-c1` to `s-c4` (G13) | reasons or kinds coloured by hand: use the classes |
| Initials take blue, teal or light blue from the name (G14) | initials coloured by hand: remove it, or set `s-c1` to `s-c3` |
| A figure may have an icon, `s-figure-i`; a note may have its state's icon, `s-callout-i`, and open what it is about | nothing, unless the page wants them |
| Slides carry the full logo on every slide, words left in the middle, light blue highlights, parts in the stack's colours, and move once in a browser (D6, D26 to D29) | a deck of your own made from 1.7's `slides.html`: copy the new one and move its words in |
| Paper uses the full logo, 40 mm wide (D6) | `novus-wordmark-*.png` in a document: use `novus-logo-*.png` |

## From 1.6

Copy the files again with `npx novus-design-kit init`, then run `check`. Load `kit.css` and `kit.min.js` in place of the three stylesheets and `kit.js` (N2): the
readable files are still there, the same kit. What a product may have done by itself before:

| New in 1.7 | Look for |
|---|---|
| A `select` with `s-select` opens the kit's own list (C10) | a script of your own that draws a list over a select: remove it, or put `data-native` on the select |
| An `s-combo` field narrows, opens and picks by itself | a script of your own for it: remove it, or put `data-own` on `s-combo` |
| Scrollbars, selected text, the file button, a filled-in value and the search cross have the kit's colours | rules of your own for `::-webkit-scrollbar` and the like: remove them |
| `s-file`, `s-loadbar`, `s-skel-line`, `s-skel-title`, `s-skel-av`, `s-meter--wait`, `NovusKit.wait` | a class of your own with the same name |
| A sign of waiting shows only after 0.3 s, and stays at least 0.3 s (V11) | a spinner of your own that shows at once: let the kit's show it |
| One page fades into the next, in browsers that can (V13) | nothing; `@view-transition { navigation: none }` in your style turns it off |
| `check` finds the browser's date pickers, `datalist`, a bare file field (C10), and a page without a title or viewport (N9) | `type="date"`: use `s-date` |

## From 1.5

Nothing has to change. Copy the files again with `npx novus-design-kit init`. Three things look different by themselves, and two are new choices.

| New in 1.6 | Look for |
|---|---|
| The main colour is a lighter blue, `#0E70B3`, made from the Novus light blue by the theme command (T3) | pictures kept by a test: take them again. A product with its own accent: nothing |
| The fourth chart colour is navy, light blue in the dark theme (G4) | a legend coloured by hand: use `var(--chart-4)` |
| A product's name keeps its colours whatever the accent (T2) | a rule of your own that coloured "nova": remove it |
| The menu may be deep blue, white or pale blue (T10) | nothing, unless the product chooses one |
| The cover's light is its own colour, and may be orange, gold, green or white (T11) | a rule of your own that set `--rail-mark` to colour a cover: use `data-light` |

## From 1.4

Nothing has to change. Copy the files again with `npx novus-design-kit init`, then run `check`: it now finds links that do not say where they go,
new tabs that are not needed, and places that open on a press but are not links (M21 to M23).

| New in 1.5 | Look for |
|---|---|
| The way back holds only pages (M17) | a family of the menu as a step: take it out |
| The way back stays on one line and cuts a long step (M18) | nothing |
| Tabs that do not fit fade on the side that hides more (M20) | a script of your own that scrolls tabs: remove it |
| `check` finds M21, M22 and M23 | a `div` with a click, `target="_blank"` inside the product, "click here" |

## Documents and the group's logos

Documents, slides and letters made before stay as they are. A new one starts from the files in [Documents](DOCUMENTS.md). The group's own logo does not change.
The shared `novus` Keycloak theme moves when the products that use it have moved. Until then the old package is not deleted: it lives on as 0.x.
