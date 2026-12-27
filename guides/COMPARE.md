# Other systems

The Novus system is its own. It contains no code, colour or component from any other. Its typeface, Geist, is Vercel's, free for anyone to use. What it
takes from others is what they learned about how people work, because the best of them have tested it with thousands of people and written it down.

Fifteen were read in December 2026, and read again for the controls, movement and delivery of 1.7, and for how much a page holds in 1.12. This page says what each is best at, what was taken, and what was decided where they disagree, so nobody has to argue it again.

## What each one is best at

| System | Best at | Taken | Left |
|---|---|---|---|
| Cloudscape, Amazon | consoles with many resources: list, detail, delete, unsaved work | a delete that gets harder with the harm, ticks cleared when the list changes, one label for AI output | date and time in the long American form |
| Fiori, SAP | business records and drafts | the order of a record, at most a few facts in the head, decisions in the bar at the foot, a capped table inside a record with "Show all" | green and red buttons for yes and no, three levels of menu |
| Primer, GitHub | small honest rules | one save button that is never greyed out, no message when the result is in sight, no empty page for data that failed | a menu four levels deep |
| GOV.UK | words, and forms anybody can finish | short sentences, a mistake says what to do, a summary that links to each mistake, dates that can always be typed | one question to a page, which is too slow for daily work |
| Polaris, Shopify | the order of a page | list: title, act, filters, rows. Record: two thirds and one third, facts at the side. One coloured sign in a row | |
| Lightning, Salesforce | working down a queue | the list and the record side by side on a wide window, two densities | endless lists with no pages |
| Fluent 2, Microsoft | the menu with families | a family opens and is not a link, icons only on the first level, the parent is marked when closed | |
| Carbon, IBM | writing a rule down precisely | no third level in the menu, the quiet button then the main one at the right of a dialog, the most important at the top of a dashboard | square corners, buttons that fill half a dialog |
| Atlassian | the length of texts, depth | titles of three or four words, a short list of heights and layers | |
| Ant Design | closeness and order | a few fixed steps of space, settings grouped when there are seven or more, states that never wrap | labels to the left of fields, "OK" as a button |
| PatternFly, Red Hat | filters and empty pages | two answers widen, two filters narrow; "Clear filters" after them; the folded menu names what it shows | |
| Elastic EUI | what a failure may break | 25 rows to a page, a failure keeps what was typed | |
| Human Interface Guidelines, Apple | restraint | a side menu of two levels at most, a question only for what cannot be undone, one weight for all icons | capitals on every word of a button |
| Geist, Vercel | calm and speed | the typeface, 14 px as the working size, a wait that is not shown until it is one, fields of 16 px on a phone | three dots after the name of an act, a black main button |
| Material 3, Google | movement | longer for what travels further, and quicker out than in | floating buttons, large round shapes, a bar of icons along the bottom |

Two more shaped it without being systems: the W3C's patterns for menus and dialogs, and the Nielsen Norman Group's studies of tables, menus and dashboards.

## Subject by subject

| Subject | What they say | Ours |
|---|---|---|
| Levels in the menu | two: Apple, Carbon, Fluent. Three: Fiori. Four: Primer | two, then tabs (M1) |
| Does a family open a page? | no: Fluent, Primer | no, it only opens (M3) |
| The way back | only pages, not groups that have none: Nielsen Norman Group. Never on two lines: Carbon, Nielsen Norman Group. The page itself left out: GOV.UK, Carbon | the same, two steps and three at most (M17, M18) |
| The way back on a phone | first and last: GOV.UK. The last levels: Nielsen Norman Group | the nearest page, with an arrow (M18) |
| A link to another site | avoid a new tab, and say so when it is one: GOV.UK | a new tab only to leave the product, and it says so (M22) |
| Width of the menu | 256: Carbon. 260: Fluent. 80 folded: Material | 248 open, 76 folded |
| Rows of the menu | 32: Carbon. 60 and more: Material | 36, and 44 on touch |
| Where the main button stands | right in dialogs: Carbon, Apple, Primer. Left under a form: Primer, GOV.UK | the outer end of its row (P3) |
| Main buttons on a page | one: Primer, Ant Design, Fiori | one (C2) |
| Order of a list page | title, act, filters, rows: Cloudscape, Polaris, Fiori | the same, with tabs above the filters (P1) |
| Columns in a record | two thirds and one third: Polaris, Lightning | facts of 304 px on the right, the rest is content (P8) |
| Rows to a page | 20: Primer. 25: Elastic. 50: Polaris | 25 |
| Density | comfortable first, compact by choice: Cloudscape, Lightning | the same (U10) |
| Deleting | harder with the harm: Cloudscape | the same, in five steps (U3) |
| When a wait is shown | after 0.3 s: Lightning, Vercel. After 1 s: Fluent, Primer | after 0.3 s (U1) |
| When a field is checked | only on sending: GOV.UK | on leaving it, then everything on save (F9) |
| Working type size | 14: Atlassian, Carbon, Fluent, Geist | 14, and nothing under 13 |
| Steps of space | a long ladder on 4 px (Fluent) or 8 px (Atlassian). 8, 16 and 24: Ant Design | five between things, five inside edges (L1, L11) |
| Corners | none: Carbon. 4: Fluent. 16 on panels: Material | 6, 10, 14 by size (E3) |
| Heights | four: Atlassian | three (E4) |
| Movement | 50 to 1,000 ms: Material | 120, 180, 260 ms |
| Icons | 1.5 wide at 16: Atlassian. 2 wide at 24: Lucide | 1.75 wide at 24 (I6) |
| What a model made | a label and a sign close to it: Cloudscape | the same, in violet, until a person owns it (C9) |
| Words | sentence case: nearly all. Capitals: Apple | sentence case (W1) |

## Where they disagree, and why we chose

**Save at the left or at the right.** GOV.UK and Primer put it at the left under a form, because on a wide page the eye is there when the last field ends. Our forms have a bar
docked at the foot, so the button is in sight the whole time, and in the same corner as in a dialog and in the page's head. One corner to learn won.

**One question to a page, or one page.** GOV.UK tests with people who fill in a form once in their life, and is right for them. Its own manual says to join pages for staff who do it
all day. Ours do.

**Check a field on leaving it, or on sending.** Checking early can interrupt. Finding out at the end of twenty fields is worse for somebody who enters forty a day. So: not before they
leave the field, and never while they are still typing the first time.

**Pages or an endless list.** Lightning scrolls. At work people say "page 3" to each other, print, and need to reach the foot. Pages.

**A sign on a link that leaves.** GOV.UK writes "opens in new tab" in the link's words and uses no icon. Its readers are on one site that
seldom sends them away. Ours work in tables and narrow columns, where those words would double a link, and they need to see at a glance that
a link takes them out of the product. So the `external` icon shows it, and the same words are there for a screen reader (M22).

**An empty cell.** Ant Design writes a dash, Primer nothing. Nothing is calmer, and a dash beside amounts reads as a minus. In a list of facts, where a gap looks like a fault, "Not given".

**Soft edges or 3 to 1.** Several systems draw a faint edge and some a firm one. Ours are soft by default and firm by choice, or when the device asks (F1). A strict reading of WCAG 1.4.11 asks for
the firm one, so a product sold on its audit turns it on for everybody.

## Controls, movement, waiting and delivery

Read again in December 2026, for 1.7: how each system draws the parts a browser would otherwise draw, how things move and wait, and how the files
reach a screen. Where a system publishes no rule, the cell says so.

### The parts a browser draws

| Part | What they do | Ours |
|---|---|---|
| Dropdown | the browser's select, restyled, and a drawn list beside it: Carbon, Fluent, Primer, Lightning. Only a drawn list: Atlassian, Material. A drawn list over a hidden select: Spectrum. The browser's: GOV.UK | a drawn list over a hidden select, which stays the truth for the form and for frameworks; `data-native` keeps the browser's (C10) |
| Combobox | drawn, with the W3C's keys: Carbon, Fluent, Spectrum, Lightning, Atlassian | the same, and it narrows by itself unless the server does |
| Date | a drawn month: Carbon, Fluent, Spectrum, Atlassian, Polaris. Three typed fields: GOV.UK | typed first, a drawn month on a button ([Date](../COMPONENTS.md#date)) |
| File | a button or a drop zone, then a list of files: Carbon, Spectrum, Polaris, Lightning. The browser's, and a drop zone on top: GOV.UK | a field with the kit's button, a drop zone for many, the list of files (C10) |
| Scrollbars | thin, in a token colour: Polaris, Primer. Optional: Atlassian. Hidden: Carbon | thin in the parts that scroll, in token colours everywhere, darker with clearer edges (C10) |
| Selected text, a filled-in value, the search cross, number arrows | seldom written down | all in the kit's colours, or gone (C10) |

`appearance: base-select`, which lets a page style the browser's own list, is in Chrome 135 and Safari 27 but not yet in Firefox, so a drawn list is still
the only way to the same look everywhere. When Firefox has it, the kit can draw less.

### Tables, panes and colours

Read in December 2026. Where a system publishes no keys, the cell says so.

| Part | What they do | Ours |
|---|---|---|
| Columns a person chooses | a dialog of ticks, some of which cannot be cleared, often with an order to drag: Cloudscape, Fiori, PatternFly. None in Carbon or Primer | a menu of ticks on the section's title line, the first column always kept, the choice kept on the device (U7) |
| Column widths | an edge to drag: Cloudscape, Lightning (50 to 1,000 px), Spectrum, Fluent. Keys through a menu on the head, then the arrows: Spectrum, Fluent. None in Carbon | an edge in every head that takes the focus, with the W3C's keys for a splitter, a press then a press for those who cannot drag, and 7rem at least (Y10) |
| Row details | a chevron button at the start of the row: Carbon, Cloudscape, PatternFly | the same, a button with `aria-expanded`, and never in a list whose rows open the record |
| A value edited in a cell | a field with a tick and a cross, Enter saves and Escape cancels: Atlassian, Cloudscape. A bar at the foot that saves all the cells changed: Lightning. A save that waits for the server: Atlassian, Cloudscape | Enter and F2, Enter, Escape and Tab, no tick or cross, and Saving, Saved or why not under the value, one value at a time (U19) |
| Panes that can be resized | the W3C's window splitter: arrows, Enter folds and restores, Home and End. Cloudscape's split panel, Atlassian's side menu | the list beside the record, with the W3C's keys, kept on the device, and no edge on a phone |
| Colour picker | swatches and a field for the code: Lightning, Spectrum. A drawn square of hue and shade: Polaris, Lightning, Spectrum. None in Carbon. None of them refuses a colour that cannot be read | a few swatches and the code, and a colour near a state, a model's violet or one that cannot be read is refused, in words (U20, T4) |

### Fields and people

| Part | What they do | Ours |
|---|---|---|
| Date range | one field, ready periods such as "Last 7 days" and two months: Cloudscape. Two months: Polaris. One field with a start and an end: Spectrum. Two fields over one month: Carbon. Two date fields: GOV.UK, Lightning | one field, the ready periods first, two months on a wide screen and one on a phone ([Date range](../COMPONENTS.md#date-range), F11) |
| Time zone | a select of zones beside the time: Carbon. None in most systems | a combobox of cities with today's offset, the person's own first ([Time zone](../COMPONENTS.md#time-zone), F12) |
| Workspace | with the person, in the avatar menu at the top right: Azure's Switch directory, the AWS account menu, SAP Fiori's user menu, Google. As the container's name at the top left: Slack, Linear, Stripe, Vercel, Shopify. Carbon's header panel is for products, not workspaces | in the person's menu, under who they are: the one they are in ticked with its role, up to four others in one press, the one used last first, then all of them on a page with a search ([Person menu](../COMPONENTS.md#person-menu), M25) |
| Header panels on a phone | Apple: a popover becomes a sheet. Material: menus may become bottom sheets. SAP UI5: a dialog. Primer: an anchored menu, a select panel full screen. Polaris: a dropdown nearly the screen's width. NN/g: a panel far from its button costs the eye and the thumb | one kind for all: it drops from the header at the whole width, under the button that opened it, with a close button, one open at a time ([M26](MENU.md)) |
| A panel that loads | a skeleton for a whole page, a spinner for one part: NN/g. Serve what is cached, then read again: stale-while-revalidate | it opens at once with what it read last, reads again in place under a line, shapes only the first time, and starts to read when the pointer rests on its button (V17) |
| Mention | a list at the caret after @: Atlassian, Primer | the same, with the combobox's keys, and the whole name as one piece ([Mention](../COMPONENTS.md#mention)) |
| Formatted text | a full editor: Atlassian, Lightning. Markdown with a bar: Primer. Plain text only: GOV.UK, Carbon, Polaris | five marks on a bar of real buttons, plain HTML, and a product's own editor in the same classes ([Formatted text](../COMPONENTS.md#formatted-text), F13) |

### Movement

| System | Lengths | Easing | Under reduce motion |
|---|---|---|---|
| Material 3 | 50 to 1,000 ms | standard (0.2, 0, 0, 1) | not set by the system |
| Carbon | 70, 110, 150, 240, 400, 700 ms | productive and expressive | not set |
| Fluent 2 | 50 to 500 ms | a set of named curves | fades in place of moves |
| Polaris | 50 to 500 ms | ease, ease-in, ease-out | not set |
| Atlassian | 50 to 600 ms; what happens often under 150 ms; leaving 50 to 100 ms shorter than coming | a set of curves | the spinner keeps going |
| Spectrum 2 | 100 to 300 ms, at most 500; in 220 ms, out 190 ms | ease-out in, ease-in out | fades and nothing travels |
| Primer | 0 to 1,000 ms | a set of curves | the spinner keeps going |
| Lightning | 75 to 600 ms | not set | not set |
| Ours | 120, 180, 260 ms, and 300 ms before a wait shows | ease-out, and ease-in-out for what repeats | everything at once, but the spinner and the bar's part (V7) |

Only opacity and transform are drawn without the page doing the work, and `will-change` is a last resort (web.dev, MDN). A frame has 16 ms and an
answer 100 ms (web.dev's RAIL). So the kit moves only those two, puts `will-change` only on the cover, and a test holds every frame to 33 ms on a laptop
slowed four times (V15, V16).

### Waiting

| | When a sign shows | Skeleton | A bar for the page |
|---|---|---|---|
| Lightning | after 300 ms | a slow fade in and out | no |
| Polaris | after 500 ms | still | at the top |
| Primer | after 1 s; its code waits 300 ms and 1 s | a slow fade | no |
| Fluent 2, Atlassian | after 1 s | a wave or a fade; Atlassian a shimmer only for long waits | no |
| Carbon | a spinner after 3 s | a fade | a progress bar |
| Ours | after 0.3 s, and stays 0.3 s once shown (V11) | a slow fade that stops after about 10 s, never a wave (V12) | at the top of the part that waits, while the old one stays (V12) |

A tooltip waits before it shows: Fluent 250 ms, Atlassian 300 ms, Carbon 100 to 300 ms, Spectrum 1.5 s. Ours waits 0.3 s for the pointer and
nothing for the keys, which ask for it on purpose (V14). One page fades into the next: Fluent does the same, Atlassian moves in 400 ms; ours fades
in 180 ms and nothing slides (V13).

### Delivery

| System | Style, compressed | Script, compressed | Served from |
|---|---|---|---|
| Carbon | 110 KB | per component | npm, or a public CDN |
| Primer | 157 KB, 24 KB for the core | per component | npm |
| Bootstrap 5.3 | 31 KB | 24 KB | npm, or a public CDN |
| Fluent 2, web components | in the script | 66 KB | npm |
| USWDS | 60 KB | 23 KB | npm, then built by the product |
| GOV.UK Frontend 6 | 16 KB | 11 KB | the product's own host, the version in the file's name |
| Pico | 12 KB | none | npm, or a public CDN |
| Ours | 26 KB with gzip, 22 KB with Brotli | 12 KB with gzip, 10.5 KB with Brotli | the product's own host, the version in the address (N6, N7) |

What a public page says about itself, and the four numbers a person feels, come from Google's and the Open Graph's own pages, not from another system
(N9 to N11). GOV.UK is the one system that says not to use a public CDN; ours says the same, for privacy, for uptime and for the security policy (N7).

### Where they disagree on these

**A drawn list, or the browser's.** GOV.UK keeps the browser's, which every device knows and which is never wrong. Its readers fill in a form once.
Ours open a dropdown a hundred times a day, on Windows, Mac and phones, and the browser's list there is three different things, none in the kit's
colours. So the kit draws it, as Spectrum does, and keeps the browser's select under it as the truth, so a form, a framework and a test that set it
still work. `data-native` gives the browser's back where it is wanted.

**After 0.3 s or after 1 s.** Fluent, Primer and Atlassian wait a second, so a quick answer never blinks. Lightning waits 0.3 s, so a slow one never
feels broken. Ours waits 0.3 s, and once a sign has shown it stays 0.3 s, which takes the blink away too (V11).

**A wave or a fade.** A wave moves across the whole page, all the time, and draws the eye to what is not there yet. A slow fade says the same and
stops after ten seconds, when a wait that long should say so in words (U1, V12).

## How much a page holds

Read in December 2026, for 1.12: how systems, products and studies keep a product with many features simple to use. The numbers,
and how sure each is, are in [How much a page holds](BUDGETS.md#where-the-numbers-come-from).

| Subject | What they say | Ours |
|---|---|---|
| Kinds of page | a few floorplans: Fiori. Overview, list and detail: Stripe. Pages laid out by type: Salesforce. One thing to a page: GOV.UK | seven kinds, each with one job (R1) |
| A list page | a filter bar, then a table or a chart, no form: Fiori | one table, a table of five rows that need attention over it, and a chart only as its other view (R2, M20) |
| Counts over a list | buttons over a board that narrow it, with no count: Jira's quick filters. Tabs that filter the list below, each with its count, and an All tab: Fiori's icon tab bar. Open and Closed with their counts over a list of issues: GitHub | up to four filter cards, each a count of work, one pressed at a time. A rate or a trend stays on the dashboard (P6, R6) |
| Tables in a record | a few, each capped, then Show all: Fiori | two a tab, four in all, ten rows each (R2) |
| Charts on a dashboard | few, and the part that is watched in one screen: Few, Tableau, Power BI | three, with the figures and the rows due today in the first screen (R2, P6) |
| Length | 57% of viewing time in the first screen, 74% in the first two: Nielsen Norman Group | a length for each kind (R3) |
| Detail out of sight | shown on demand: Nielsen Norman Group. Never hide what everyone needs: GOV.UK | one press away, never two, and never the state or the solid button (R4, P16) |
| Tabs | 6: Apple. 4 or 5: Material, Spectrum, Lightning. 8: Carbon | two to six (M20) |
| Acts on a page | one main act: 7 of 11 systems read | one solid, two outlined, More (P4) |
| Outcomes of a review | 3: Stripe. 4: Linear. 2: Oracle. 4: Microsoft Sentinel | two to four (U25) |
| Interruptions | one snackbar at a time: Material. One notification banner: GOV.UK. A reminder is followed less each time it repeats: Ancker and others | one banner and one toast, and repeats as one row (U26) |
| Menus that change with use | fixed menus were faster: Findlater and McGrenere. Microsoft Office turned its own off | nothing moves with use (M16) |
| Steps | three to eight: Fiori, Nielsen Norman Group. Three at least: Carbon, Lightning, USWDS | three to eight, and fields cut first (L8) |
| Machine words | the words and habits that give it away: Wikipedia, Kobak and others, Juzek and Ward | a list in W8, read again each year |
| Testing with people | about five a round, then another round: Nielsen | about five of each role, before and after a page moves (R8) |

**One screen, or one and a half, for a dashboard.** Few, Power BI and Tableau ask one screen of a dashboard that is watched. A
dashboard of one screen would shrink its charts, and R5 never makes a part smaller. So the part that is watched, the figures and the
rows due today, is in the first screen (P6), and the page is one and a half screens (R3).

## What is ours alone

None of the pages read gives a rule for these, and a product at work needs them.

- The screen where a second person answers for what the first one did (U4, and [Decision](SCREENS.md#decision)).
- A moving cover that says what the product does, is drawn from five parts, can be paused and comes to rest (S3 to S5).
- Rules a program can check: gaps, paddings, names, characters and the length of a text.
- Room for longer words and taller scripts (W14), and one way to write money (W11).
- Conditions built as one sentence (B1 to B8).
- A budget for each kind of page, counted by a program, that may fall and never rise (R2, R7).

## What was read

Read in December 2026. Some of these sites are drawn by scripts, so their published sources were read instead.

- Cloudscape: [table view](https://cloudscape.design/patterns/resource-management/view/table-view/), [details page](https://cloudscape.design/patterns/resource-management/details/details-page/), [delete](https://cloudscape.design/patterns/resource-management/delete/), [unsaved changes](https://cloudscape.design/patterns/general/unsaved-changes/), [AI output label](https://cloudscape.design/patterns/genai/output-label/)
- Fiori: [object page](https://github.com/SAP-docs/sapui5/blob/main/docs/06_SAP_Fiori_Elements/object-page-645e27a.md), [draft handling](https://github.com/SAP-docs/sapui5/blob/main/docs/06_SAP_Fiori_Elements/draft-handling-b0eb3cc.md), and a 2020 copy of the object page guide. SAP's own site refuses automatic readers
- Primer: [saving](https://primer.style/product/ui-patterns/saving/), [loading](https://primer.style/product/ui-patterns/loading/), [degraded experiences](https://primer.style/product/ui-patterns/degraded-experiences/), [data table](https://primer.style/product/components/data-table/guidelines/)
- GOV.UK: [error summary](https://design-system.service.gov.uk/components/error-summary/), [check answers](https://design-system.service.gov.uk/patterns/check-answers/), [dates](https://design-system.service.gov.uk/patterns/dates/), [structuring forms](https://www.gov.uk/service-manual/design/form-structure)
- Polaris: the [archived source](https://github.com/Shopify/polaris-react) of its patterns. The site now sends readers elsewhere
- Lightning: [layout](https://v1.lightningdesignsystem.com/guidelines/layout/), [loading](https://v1.lightningdesignsystem.com/guidelines/loading/), of its first version
- Fluent 2: [layout](https://fluent2.microsoft.design/layout), [shapes](https://fluent2.microsoft.design/shapes), [typography](https://fluent2.microsoft.design/typography), [waiting](https://fluent2.microsoft.design/wait-ux), and its navigation page
- Carbon: [left panel](https://carbondesignsystem.com/components/UI-shell-left-panel/usage/), [dialogs](https://carbondesignsystem.com/patterns/dialog-pattern/), and its dashboard page
- Atlassian: [spacing](https://atlassian.design/foundations/spacing), [typography](https://atlassian.design/foundations/typography), [elevation](https://atlassian.design/foundations/elevation), [icons](https://atlassian.design/foundations/iconography)
- Ant Design: the [source of its specification](https://github.com/ant-design/ant-design/tree/master/docs/spec)
- PatternFly: [table](https://www.patternfly.org/components/table/design-guidelines/), [filters](https://www.patternfly.org/patterns/filters/design-guidelines/), [empty state](https://www.patternfly.org/components/empty-state/design-guidelines/)
- Elastic: [error messages](https://eui.elastic.co/docs/patterns/error-messages/), [table pagination](https://eui.elastic.co/docs/patterns/tables/table-pagination/)
- Apple: [sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars), [alerts](https://developer.apple.com/design/human-interface-guidelines/alerts), [writing](https://developer.apple.com/design/human-interface-guidelines/writing)
- Vercel: [interface guidelines](https://github.com/vercel-labs/web-interface-guidelines), [Geist type](https://vercel.com/geist/typography)
- Material 3: the [navigation rail](https://github.com/material-components/material-components-android/blob/master/docs/components/NavigationRail.md) and [motion](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md) notes of its Android library
- The way back and links: [Carbon's breadcrumb](https://carbondesignsystem.com/components/breadcrumb/usage/), [GOV.UK's breadcrumbs](https://design-system.service.gov.uk/components/breadcrumbs/) and [links](https://design-system.service.gov.uk/styles/links/), [Nielsen Norman Group on breadcrumbs](https://www.nngroup.com/articles/breadcrumbs/). Cloudscape's page could not be read
- W3C: [menus that open](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/), [a combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), [pause, stop, hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- For 1.7, controls: Carbon's [dropdown](https://carbondesignsystem.com/components/dropdown/usage/), [select](https://carbondesignsystem.com/components/select/accessibility/), [date picker](https://carbondesignsystem.com/components/date-picker/usage/) and [file uploader](https://carbondesignsystem.com/components/file-uploader/usage/); Spectrum's [Picker](https://react-spectrum.adobe.com/Picker.md), [DropZone](https://react-spectrum.adobe.com/DropZone.md) and [DatePicker](https://react-spectrum.adobe.com/DatePicker.md); Fluent's [select](https://fluent2.microsoft.design/components/web/react/core/select/usage) and [dropdown](https://fluent2.microsoft.design/components/web/react/core/dropdown/usage); Primer's [select](https://primer.style/product/components/select/guidelines/); Atlassian's [select](https://atlassian.design/components/select/usage), [date and time picker](https://atlassian.design/components/datetime-picker/usage) and [scrollbars](https://unpkg.com/@atlaskit/css-reset@8.4.11/dist/scrollbars.css); Material's [select](https://material-web.dev/components/select/); Polaris's [select](https://shopify.dev/docs/api/app-home/latest/web-components/forms/select) and [drop zone](https://shopify.dev/docs/api/app-home/latest/web-components/forms/drop-zone); Lightning's [select](https://github.com/salesforce-ux/design-system/blob/main/ui/components/select/docs.mdx), [combobox](https://github.com/salesforce-ux/design-system/blob/main/ui/components/combobox/docs.mdx) and [file selector](https://github.com/salesforce-ux/design-system/blob/main/ui/components/file-selector/docs.mdx); GOV.UK's [select](https://design-system.service.gov.uk/components/select/) and [file upload](https://design-system.service.gov.uk/components/file-upload/)
- For 1.7, movement and waiting: [Carbon](https://carbondesignsystem.com/elements/motion/overview/), [Fluent](https://fluent2.microsoft.design/motion), [Atlassian](https://atlassian.design/foundations/motion), [Spectrum](https://spectrum.adobe.com/foundations/motion/motion-fundamentals), [Primer's tokens](https://github.com/primer/primitives/tree/main/src/tokens/base/motion), [Polaris's tokens](https://github.com/Shopify/polaris-react-archive/blob/main/polaris-tokens/src/themes/base/motion.ts), [Apple](https://developer.apple.com/design/human-interface-guidelines/motion); Atlassian's [spinner](https://atlassian.design/components/spinner/usage), Carbon's [progress bar](https://carbondesignsystem.com/components/progress-bar/usage/), Fluent's [skeleton](https://fluent2.microsoft.design/components/web/react/core/skeleton/usage), [Nielsen Norman Group on skeleton screens](https://www.nngroup.com/articles/skeleton-screens/); web.dev on [the compositor](https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count) and [RAIL](https://web.dev/articles/rail), MDN on [will-change](https://developer.mozilla.org/en-US/docs/Web/CSS/will-change)
- For 1.7, delivery: web.dev on [caching](https://web.dev/articles/http-cache), [fonts](https://web.dev/articles/font-best-practices), [Core Web Vitals](https://web.dev/articles/vitals) and [their thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds); Google on [titles](https://developers.google.com/search/docs/appearance/title-link); [the Open Graph protocol](https://ogp.me/); MDN on [theme-color](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/theme-color) and [color-scheme](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/color-scheme); the files of [GOV.UK Frontend](https://unpkg.com/govuk-frontend/dist/govuk/govuk-frontend.min.css), [Primer](https://unpkg.com/@primer/css/dist/primer.css), [Lightning](https://unpkg.com/@salesforce-ux/design-system/assets/styles/salesforce-lightning-design-system.min.css), [Polaris](https://unpkg.com/@shopify/polaris@13.9.5/build/esm/styles.css), [Bootstrap](https://getbootstrap.com/docs/5.3/getting-started/introduction/), [USWDS](https://designsystem.digital.gov/documentation/getting-started/developers/phase-two-compile/) and [Pico](https://picocss.com/docs)
- For 1.12, how much a page holds: SAP Fiori's [best practices](https://www.sap.com/design-system/fiori-design-web/v1-142/discover/sap-products/sap-s4hana-only/best-practices-for-designing-sap-fiori-apps), [object page](https://www.sap.com/design-system/fiori-design-web/v1-154/page-types/floorplans/object-page/usage), [wizard](https://www.sap.com/design-system/fiori-design-web/v1-154/ui-elements/wizard/usage) and [where acts stand](https://www.sap.com/design-system/fiori-design-web/v1-154/foundations/best-practices/global-patterns/action-placement); [Stripe apps](https://docs.stripe.com/stripe-apps/patterns/full-page-apps) and [Stripe Radar reviews](https://docs.stripe.com/radar/reviews); [Salesforce Lightning pages](https://developer.salesforce.com/blogs/2020/02/designing-lightning-pages-for-scale); GOV.UK's [form structure](https://www.gov.uk/service-manual/design/form-structure), [accordion](https://design-system.service.gov.uk/components/accordion/), [warning text](https://design-system.service.gov.uk/components/warning-text/), [tabs](https://design-system.service.gov.uk/components/tabs/), [notification banner](https://design-system.service.gov.uk/components/notification-banner/), [question pages](https://design-system.service.gov.uk/patterns/question-pages/) and [writing for interfaces](https://www.gov.uk/service-manual/design/writing-for-user-interfaces); [Tableau](https://help.tableau.com/current/pro/desktop/en-us/dashboards_best_practices.htm), [Power BI](https://learn.microsoft.com/en-us/power-bi/create-reports/service-dashboards-design-tips) and [Stephen Few](https://www.perceptualedge.com/articles/Whitepapers/Common_Pitfalls.pdf) on dashboards; tabs in [Apple](https://developer.apple.com/design/human-interface-guidelines/tab-views), [Material](https://m3.material.io/components/tabs/guidelines), [Spectrum](https://spectrum.adobe.com/web/rsp/components/tabs) and [Carbon](https://carbondesignsystem.com/components/tabs/usage/); acts in [Carbon](https://carbondesignsystem.com/components/button/usage/), [Atlassian](https://atlassian.design/components/button/usage), [Apple](https://developer.apple.com/design/human-interface-guidelines/toolbars), [Material](https://m3.material.io/components/dialogs/guidelines) and [Spectrum](https://spectrum.adobe.com/foundations/attention-hierarchy); [Linear's triage](https://linear.app/docs/triage), [Oracle's alert decisions](https://docs.oracle.com/en/industries/financial-services/ofs-analytical-applications/customer-screening/8.1.2.10.0/csoug/alert-decision.html), [Microsoft Sentinel closing an incident](https://techcommunity.microsoft.com/t5/azure-sentinel/what-s-new-improved-incident-closing-experience-is-now-available/ba-p/1278807), [Material's snackbar](https://m3.material.io/components/snackbar/guidelines); set-up apart in [Elastic](https://www.elastic.co/docs/solutions/security/detect-and-alert/reduce-noise-and-false-positives), [Sift](https://siftscience.zendesk.com/hc/en-us/articles/224221688-Understanding-Review-Queues), [Microsoft Sentinel](https://learn.microsoft.com/azure/sentinel/create-analytics-rules) and [Splunk](https://help.splunk.com/en/splunk-enterprise-security-8/user-guide/8.9/mission-control/respond-to-investigations-with-response-plans-in-splunk-enterprise-security); [the Lightning linter](https://www.lightningdesignsystem.com/2e1ef8501/p/012d73-slds-linter)
- For 1.13, counts over a list: Jira's [quick filters](https://confluence.atlassian.com/jirasoftware/configuring-quick-filters-1688898438.html), and SAP Fiori's [icon tab bar](https://www.sap.com/design-system/fiori-design-web/v1-154/ui-elements/icontabbar/usage), whose site refuses automatic readers, so a summary of it was read
- For 1.12, studies: Nielsen Norman Group on [scrolling and attention](https://www.nngroup.com/articles/scrolling-and-attention/), [progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/), [accordions](https://www.nngroup.com/articles/accordions-complex-content/), [complex applications](https://www.nngroup.com/articles/complex-application-design/), [tabs](https://www.nngroup.com/articles/tabs-used-right/), [wizards](https://www.nngroup.com/articles/wizards/), [dialogs](https://www.nngroup.com/articles/modal-nonmodal-dialog/), [the cost of a press](https://www.nngroup.com/articles/interaction-cost-definition/), [how little people read](https://www.nngroup.com/articles/how-little-do-users-read/), [the first two words](https://www.nngroup.com/articles/first-2-words-a-signal-for-scanning/), [text to cut](https://www.nngroup.com/articles/blah-blah-text-keep-cut-or-kill/) and [testing with five people](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/); [Reinecke and others, 2013](https://kgajos.seas.harvard.edu/papers/reinecke13aesthetics.pdf); [Findlater and McGrenere, 2004](https://www.cs.ubc.ca/labs/edapt/papers/findlater2004.pdf) and [the end of menus that change themselves](https://learn.microsoft.com/en-us/archive/blogs/jensenh/the-end-of-personalized-menus); [Larson and Czerwinski, 1998](https://www.microsoft.com/en-us/research/publication/web-page-design-implications-memory-structure-scent-information-retrieval/); Baymard on [items loaded at first](https://baymard.com/blog/number-of-items-loaded-by-default) and [fields in a form](https://baymard.com/blog/checkout-flow-average-form-fields); [Ancker and others, 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5387195/); [Chernev and others, 2015](https://www.kellogg.northwestern.edu/faculty/research/detail/2015/when-product-assortment-leads-to-choice-overload-a-conceptual); on machine writing, [Wikipedia's signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing), [Kobak and others, 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12219543/), [Juzek and Ward, 2025](https://aclanthology.org/2025.coling-main.426.pdf), [Reinhart and others, 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC11874169/), [Russell and others, 2025](https://arxiv.org/abs/2501.15654), [Jakesch and others, 2019](https://s.tech.cornell.edu/assets/papers/aimc.pdf) and [Google's word list](https://developers.google.com/style/word-list)
- Browser support, from [webstatus.dev](https://webstatus.dev): [customisable select](https://webstatus.dev/features/customizable-select), [scrollbar-color](https://webstatus.dev/features/scrollbar-color), [scrollbar-width](https://webstatus.dev/features/scrollbar-width), [the file button](https://webstatus.dev/features/file-selector-button), [popover](https://webstatus.dev/features/popover), [starting style](https://webstatus.dev/features/starting-style), [page transitions](https://webstatus.dev/features/cross-document-view-transitions), [content-visibility](https://webstatus.dev/features/content-visibility)

Adobe's Spectrum was tried too, but only its page on error messages could be read, so nothing here rests on it.
