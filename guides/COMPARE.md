# Other systems

The Novus system is its own. It contains no code, colour or component from any other. Its typeface, Geist, is Vercel's, free for anyone to use. What it
takes from others is what they learned about how people work, because the best of them have tested it with thousands of people and written it down.

Fifteen were read in December 2026. This page says what each is best at, what was taken, and what was decided where they disagree, so nobody has to argue it again.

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

**Pages or an endless list.** Lightning scrolls. In a bank people say "page 3" to each other, print, and need to reach the foot. Pages.

**A sign on a link that leaves.** GOV.UK writes "opens in new tab" in the link's words and uses no icon. Its readers are on one site that
seldom sends them away. Ours work in tables and narrow columns, where those words would double a link, and they need to see at a glance that
a link takes them out of the product. So the `external` icon shows it, and the same words are there for a screen reader (M22).

**An empty cell.** Ant Design writes a dash, Primer nothing. Nothing is calmer, and a dash beside amounts reads as a minus. In a list of facts, where a gap looks like a fault, "Not given".

**Soft edges or 3 to 1.** Several systems draw a faint edge and some a firm one. Ours are soft by default and firm by choice, or when the device asks (F1). A strict reading of WCAG 1.4.11 asks for
the firm one, so a product sold on its audit turns it on for everybody.

## What is ours alone

None of the pages read gives a rule for these, and a bank needs them.

- The screen where a second person answers for what the first one did (U4, and [Decision](SCREENS.md#decision)).
- A moving cover that says what the product does, is drawn from five parts, can be paused and comes to rest (S3 to S5).
- Rules a program can check: gaps, paddings, names, characters and the length of a text.
- Room for Sinhala and Tamil (W14), and one way to write a rupee (W11).
- Conditions built as one sentence (B1 to B8).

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
- W3C: [menus that open](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/), [pause, stop, hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)

Adobe's Spectrum was tried too, but only its page on error messages could be read, so nothing here rests on it.
