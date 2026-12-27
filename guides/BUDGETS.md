# How much a page holds

A product with many features still has simple pages. Each page does one job, holds a few parts and fits in a screen or two.
Everything else stays in the product, one press away. These rules are for product screens. Public pages follow Q1 and Q2, and
slides D15.

| Rule | In short | Checked by |
|---|---|---|
| R1 | one of seven kinds for each page, said in `data-page` | `check`, `look` |
| R2 | a few parts for each kind, and ten acts on the face | `check`, `look` |
| R3 | one to three screens, by kind and width | `look` |
| R4 | the rest one press away, and nothing a person needs behind a disclosure | `check`, `look` |
| R5 | a busy page is cut in this order | review |
| R6 | one home for each list, count, setting and decision | `look --budget`, then a person |
| R7 | a count over the budget only falls | `look --budget`, `check` |
| R8 | a cut never costs a top task a press | the product's own test, then `look --budget` |
| R9 | simplify by arranging, never by removing | `look --budget` |

## How the numbers are set

Where the evidence is moderate or better, a kit page that breaks the number moves. A number taken from the kit's own pages is
marked weak, and is looked at again once a product with many features uses it. Each number and its source are at the
[end of this page](#where-the-numbers-come-from).

## The kind of page

**R1. One page, one kind, one job.** Every screen is one of seven kinds, and does that kind's job only
([Example screens](SCREENS.md)). The kinds are list, record, decision, dashboard, form, settings and sign-in.

A page may say its kind in `data-page`, on `s-view`, or on `main` where there is no `s-view`. `add` writes it. Without it, the
checks tell the kind from the page's parts. A page for one of its states keeps the kind it stands in. A page that is only a
message, whose one part is `s-empty` or `s-err`, is held to R3 alone.

A part that does a second job is a tab, a drawer or a page of its own. A list beside the record is a record, and its list counts
as one part. A search a person builds is a list. Its filter row may hold a condition builder. Its result is a table or a chart,
one at a time (M20).

`check` finds a `data-page` on `s-view` or `main` that is not one of the seven. A `data-page` anywhere else, such as on a pager's
button, is not the page's. `look` names the kind it measured, and what told it. Figures with a filter row or pages, and no chart,
tell a list. Filter cards are not figures: they tell a list too.

## Its parts and its length

**R2. Each kind holds a few parts.** More than this, and the page is cut in the order of R5. On a record or a settings page, the
numbers are for each tab.

| Kind | Sections | Tables | Charts | Saved fields | Notes |
|---|---|---|---|---|---|
| List | one, or one for each group of results, and one for what needs attention | one, and over it a table of what needs attention, five rows at most, then Show all | none, unless it is the table's other view (M20) | none outside the filter row | two |
| Record, each tab | six, with the facts column | two, and four in the whole record, each of ten rows, then Show all ([Example screens](SCREENS.md)) | two, on a later tab; the first may hold a small trend that shows the state | one, for a note | one |
| Decision | four | one: what changes | none | none: a reason is asked in the dialog | one |
| Dashboard | four, after the figures | one: the rows due today | three | none | two |
| Form | three, of two to six fields (P10); more with an index (L8) | one | none | what its sections hold | one |
| Settings, each tab | six, and fifteen rows in all; more rows go to tabs ([Example screens](SCREENS.md)) | one | none | one a row | one |

- Sign-in follows S6 and S8.
- Ten acts on the face at most, on every kind. An act is a button, a button link or the head of a disclosure.
- A segmented control, the filter row, the row of figures, the filter cards and a split button each count once. Plain links,
  tabs, pages, and what sits in a row, a field or a chart's menu are not acts.
- A list's table of what needs attention is the first table on the page, over the list, and holds five rows at most. A record
  and a dashboard keep their own limits.
- A saved field is a control whose value is kept, outside a table. A switch that only changes what is shown is not one.
- A chart, a condition builder and a formatted-text editor are heavy. A page holds only the heavy part its kind is for: a list
  its table or chart, and one builder behind More filters; a record two charts, on a later tab; a dashboard its charts; a form
  or a settings page one builder or one editor.
- Elsewhere a builder shows its reading (B7) and links to its set-up page (R6).
- A record tab that holds one table and nothing else is measured as a list. The facts column beside every tab does not count.

`check` counts these on a page that says its kind, and `look` on the drawn page, with each tab pressed. `look` also adds up the
tables of a whole record, over its tabs.

**R3. Each kind has a length.** A screen is the window's height, with the header. A page past its length is cut in the order of
R5. What the first screen holds is in P6.

| Kind | At 1440 by 900 | At 390 by 844 |
|---|---|---|
| List | opens at 25 rows a page, the person's choice kept ([Example screens](SCREENS.md)), and nothing after the foot | the same |
| Record, each tab | two screens | three |
| Decision | one and a half | two |
| Dashboard | one and a half | three |
| Form | two, three with an index | three, five with an index |
| Settings, each tab | two | three |
| A page that is only a message, of any kind | one | one |
| Sign-in | one ([Sign-in](SIGN-IN.md)) | one |

On a decision, rows of what changes past the tenth do not count. The approver sees every change, and the bar stays in sight
(P6). Lengths are measured in English. The sample data fills each list to its page and each record table to its cap. A print
view or a report draft is a document ([Documents](DOCUMENTS.md)), not a screen.

`look` measures each kind at both widths, with every tab pressed.

## The rest, one press away

**R4. Everything stays one press away.** Every feature stays in the product, and what a page does not show is one press away.
That is a tab, a drawer, More, Show all, or a disclosure at the end. A disclosure never holds the page's own state, its reasons,
a required field or its solid button.

What a person must know before an act stands beside it, in one line. It says, for example, that the act cannot be undone, or
that a second person checks it. That line is not help, and W2's page prose does not count it. What the first screen holds is P6.
The face is chosen for the role, and stays where it is (M16).

`check` and `look` find the page's state, a reason, a required field or the solid button inside a disclosure.

**R5. A busy page is cut in this order.** Stop as soon as the page fits R2 and R3.

1. Take out only what is not a part: a line that repeats the title, a second copy of something that has a home (R6), a filter card
   that filters nothing. A figure, a column, a chart or an act that some role uses is arranged, never cut (R9).
2. On a record, move what does not change to the facts column (P8).
3. Close raw data at the end (P7). Past six sections, history moves to its own tab.
4. Move a second table or a chart to a tab, to Show all, or to the dashboard.
5. Split by the question each part answers: tabs (M20), or two pages (R1). Never split what one decision, one comparison or a
   top task needs (R8).
6. A form: L8.

Never smaller type, tighter gaps, a disclosure inside a disclosure (P16), or compact rows to start with (U10). The way to the
rest is called Show all, with its count: Show all 46 (C5).

`look` names the step that fits in each finding of R2, R3 and P6.

## Across the product

**R6. Everything has one home.** Each list, count, setting and decision has one page that owns it.

- Other pages show its count or its reading, with a link to that page. They never hold a second copy with its own filters or
  fields.
- A kind of thing has one row, one drawer and one record, wherever it shows.
- Rules and limits are set on their set-up page, at the end of the menu (M5). A record links to the rule that made it.
- A daily page may offer one act that starts a set-up change, such as Add an exception. It opens filled in, in a dialog of
  three fields or on the set-up page, and comes back.
- The views a role opens on are set-up. A person saves their own views from the list (U7). C1 says the same for one page.

`look --budget` finds a figure or a list title that stands on two pages. A person decides, because two pages may use one word
for two things. A state with an address of its own, such as an empty list, is named with its page under `states` in
`novus-budget.json`, so it is not a second page.

Add an exception, from a row of a daily list:

1. The row's menu holds Add an exception, with the row's other acts (P4).
2. A dialog opens, filled in from the row: the rule, and the date the exception ends. Three fields at most (P16).
3. Add exception closes it. The toast says what was added, and the focus goes back to the row.
4. The rule's set-up page lists the exception, and the record links to it.

```html frame
<dialog class="s-dialog" open aria-labelledby="exc-h">
  <div class="s-dialog-head"><h2 id="exc-h">Add an exception for Example Ltd</h2><button class="s-icbtn" type="button" aria-label="Close"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></div>
  <p>Requests to Example Ltd skip this rule until the date below. The rule's page lists it.</p>
  <div class="s-field"><label for="exc-rule">Rule</label><input class="s-input" id="exc-rule" value="Large order"></div>
  <div class="s-field"><label for="exc-to">Until</label><input class="s-input s-w-s" id="exc-to" value="31 Jan 2027"></div>
  <div class="s-dialog-foot"><button class="s-btn s-btn3" type="button">Cancel</button><button class="s-btn" type="button">Add exception</button></div>
</dialog>
```

**R7. A count over budget only falls.** A product keeps the counts that `look --budget` takes in `novus-budget.json`, beside its
code. A page over its kind's budget may stay while it is worked on. A count over the budget may fall, never rise. Under the
budget, a count may rise as far as the budget. Lengths and prose are held to the budget, never to the last count. A kept count
rises only with a reason written in the file, which review reads.

Only counts are kept. What is not a count is held on every page, kept or not, as lengths and prose are: a disclosure that holds
what it must not (R4), too many acts in one place (P4), a drawer or a dialog that holds more than one step (P16), a fifth outcome
(U25), a segmented control beside tabs (M20) and a second banner (U26).

`look --budget` stops when a kept count rose with no reason, or when a new page is over its kind's budget. `--write` keeps the
counts, and lowers those that fell. A count rises only with `--write --why "the reason"`. `--storage-state` reaches pages behind a
sign-in, and keeps them for that role. For a page that is a file, it also keeps what `check` counts in the file, under `static`,
so `check` and the edit hook compare the file with the file.

**R8. A cut never costs a top task a press.** Each role names its three most frequent tasks. The product scripts them, and
counts the presses and page changes each takes. A change may not add a press or a page change to one of them. Before and after a
page moves, about five people of that role try them.

The product's own browser test runs the scripts, and writes the presses and page changes of each, such as
`{ "Approve a request": { "presses": 3, "pages": 2 } }`. `look --budget --tasks` keeps them, and they may fall and never rise (R7).

**R9. Simplify by arranging, never by removing.** A product with many features is made simple by where things stand and how much
shows first, not by taking features away. Every chart, table, column, tab, figure and act a role uses stays in the product, one
press away (R4): the most used on the face, the rest in a tab, behind Show all, in the row's drawer, or in a closed part at the end.

- Before a page changes, list what it holds, and after the change find each item a place. `look --budget` keeps what each page
  holds under `holds` in `novus-budget.json`, open or closed, and stops when a chart, table, column or tab is on no page any more.
- A part leaves the product only by a decision written down: who uses it, the evidence that nobody does, and who decided. It goes
  into `--why`, and into the product's own record of decisions.
- Never take out a chart because the dashboard is long, a column because the table is wide, or a tab because there are many. Move
  them (R5), and keep a top task's presses (R8).
- Never hide or reorder by use: what a person used last does not climb, and what they did not use does not sink (M16).
- Never two ways to the same hidden part: one place, named in the words of the part.

People use different parts of a large product, and most of them want what they do not use tucked away, not removed: in a study of 53
people using a word processor, each used about a quarter of its functions, and only one in four wanted the rest taken out (McGrenere
and Moore, 2000). Menus that shortened themselves to what each person used were withdrawn, because one person's short list was the
wrong list for the next. NN/g puts it as reducing clutter without reducing capability.

## A busy record, cut

REQ-1062 is a request from Daniel Ruiz to buy from Example Ltd. Its page grew one part at a time, and now runs 3.4 screens at
1440 by 900. These are the steps of R5 that cut it. The cutting stops once it fits R2 and R3. Its parts, from the top, before
and after:

```html
<div class="s-grid s-g2">
  <section class="s-card" aria-labelledby="cut-before">
    <header><div class="s-card-head"><h3 id="cut-before">Before</h3><div class="s-card-meta"><span class="s-tag s-tag--bad">3.4 screens</span></div></div></header>
    <div class="s-pad"><dl class="s-kv">
      <dt>Title line</dt><dd>7 buttons and More</dd>
      <dt>Figures</dt><dd>4, that open nothing</dd>
      <dt>Notes</dt><dd>Use this page to approve, and Needs a second person</dd>
      <dt>Requester</dt><dd>a section</dd>
      <dt>Supplier</dt><dd>a section</dd>
      <dt>Why it waits</dt><dd>a section</dd>
      <dt>Approvals</dt><dd>a table</dd>
      <dt>Earlier requests</dt><dd>a table of 14 rows</dd>
      <dt>Spend by month</dt><dd>a chart</dd>
      <dt>Attachments</dt><dd>a section</dd>
      <dt>Comments</dt><dd>a section</dd>
      <dt>History</dt><dd>a table</dd>
      <dt>Raw data</dt><dd>open</dd>
      <dt>Facts column</dt><dd>2 facts</dd>
    </dl></div>
  </section>
  <section class="s-card" aria-labelledby="cut-after">
    <header><div class="s-card-head"><h3 id="cut-after">After</h3><div class="s-card-meta"><span class="s-tag s-tag--good">1.7 screens</span></div></div></header>
    <div class="s-pad"><dl class="s-kv">
      <dt>Title line</dt><dd>Approve request, Reassign and More</dd>
      <dt>Tabs</dt><dd>Request, History</dd>
      <dt>Note</dt><dd>Needs a second person</dd>
      <dt>Why it waits</dt><dd>a section</dd>
      <dt>Approvals</dt><dd>a table</dd>
      <dt>Earlier requests</dt><dd>10 rows, then Show all 14</dd>
      <dt>Attachments</dt><dd>a section</dd>
      <dt>Comments</dt><dd>a section</dd>
      <dt>Raw data</dt><dd>closed, at the end</dd>
      <dt>Facts column</dt><dd>8 facts, with the requester and the supplier</dd>
    </dl></div>
  </section>
</div>
```

1. **Take out what nobody acts on.** Four figures that open nothing go, and so does the line under the title that says its
   number again. The note "Use this page to approve or send back the request" goes too (W8).
2. **Move what does not change to the facts column.** The sections Requester and Supplier become facts: the requester, the team,
   the office, the manager, the supplier and its contact. With the owner and the date due, that is eight (P8).
3. **Close raw data at the end.** It was open, and is now a closed disclosure. Nine sections are more than six, so History moves
   to a tab of its own.
4. **Move a chart, and cap a table.** Spend by month is the team's, not this request's, so it goes to the dashboard, which owns
   it (R6). Earlier requests shows ten of its 14 rows, then Show all 14.

The page fits now, so the cut stops before step 5. On the title line, seven buttons and More became Approve request, Reassign and
More, which holds the other five (P4). Send back stays last in More, after a line and in red, because it cannot be undone (P5). The state, the note "Needs a second person", Why it waits and the acts are all in the
first screen (P6).

| | Before | After | At most |
|---|---|---|---|
| Tabs | none | Request, History | six (M20) |
| Sections on the first tab | 11, with the facts column | 6, with the facts column | six (R2) |
| Tables on the first tab | 3 | 2: Earlier requests, with Show all 14, and Approvals | two (R2) |
| Charts | 1, on the first tab | none: on the dashboard | two, on a later tab (R2) |
| Acts on the face | 13 | 6 | ten (R2) |
| Notes | 2 | 1 | one (R2) |
| Length at 1440 by 900 | 3.4 screens | 1.7 | two (R3) |
| Length at 390 by 844 | 6.2 screens | 2.8 | three (R3) |

Nothing was lost (R4). History is a tab away, and the other requests are behind Show all. The chart is on the dashboard, and
Print is in More.

## A top task, scripted

The kit's sample role is an approver, such as Alex Morgan. Its three most frequent tasks are to approve a request, to send one
back and to find one. The first, as a script counts it:

| Step | Presses | Page changes |
|---|---|---|
| Open Requests in the menu | 1 | 1 |
| Open REQ-1062 | 1 | 1 |
| Approve request, on the title line | 1 | none |
| In all | 3 | 2 |

The cut above kept Approve request on the title line. The task takes 3 presses and 2 page changes, before and after (R8). Send
back was last in More before the cut and after it, so the second task keeps its presses too. Print moved into More and takes one
press more. That is allowed: printing is not one of the role's three tasks.

## Where the numbers come from

| Rule | Number | How sure | From |
|---|---|---|---|
| R1 | one kind for each page | moderate | [SAP Fiori](https://www.sap.com/design-system/fiori-design-web/v1-142/discover/sap-products/sap-s4hana-only/best-practices-for-designing-sap-fiori-apps) builds apps from a few floorplans, [Stripe](https://docs.stripe.com/stripe-apps/patterns/full-page-apps) from overview, list and detail pages, [Salesforce](https://developer.salesforce.com/blogs/2020/02/designing-lightning-pages-for-scale) lays out pages by type, [GOV.UK](https://www.gov.uk/service-manual/design/form-structure) asks one thing a page |
| R2 | one table and no chart on a list | moderate | the list report of [SAP Fiori](https://www.sap.com/design-system/fiori-design-web/v1-142/discover/sap-products/sap-s4hana-only/best-practices-for-designing-sap-fiori-apps): a filter bar and a table or a chart, no form |
| R2 | a table of five rows that need attention over a list | weak | the kit: five rows, as a drawer's table (P16), keep the list's first screen (P6) |
| R2 | four tables in a record | moderate | the [object page of SAP Fiori](https://www.sap.com/design-system/fiori-design-web/v1-154/page-types/floorplans/object-page/usage) |
| R2 | two tables on a record tab | weak | the kit, so that two tables of ten rows fit R3 |
| R2 | three charts on a dashboard | moderate | [Tableau](https://help.tableau.com/current/pro/desktop/en-us/dashboards_best_practices.htm), [Stephen Few](https://www.perceptualedge.com/articles/Whitepapers/Common_Pitfalls.pdf) |
| R2 | six sections, ten acts, the notes | weak | the kit's own pages and components |
| R2 | counting parts at all | | the count of blocks shaped first impressions most: [Reinecke and others, 2013](https://kgajos.seas.harvard.edu/papers/reinecke13aesthetics.pdf) |
| R3 | one and a half screens for a dashboard and a decision | weak | the kit. [Few](https://www.perceptualedge.com/articles/Whitepapers/Common_Pitfalls.pdf), [Power BI](https://learn.microsoft.com/en-us/power-bi/create-reports/service-dashboards-design-tips) and [Tableau](https://help.tableau.com/current/pro/desktop/en-us/dashboards_best_practices.htm) ask one screen of a dashboard that is watched, and P6 keeps that part in the first screen |
| R3 | two screens for a record, a form and settings | weak | 57% of viewing time is in the first screen and 74% in the first two: [NN/g](https://www.nngroup.com/articles/scrolling-and-attention/). An index buys one screen, never more |
| R4 | everything one press from the face | moderate | [NN/g on progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/), [GOV.UK accordion](https://design-system.service.gov.uk/components/accordion/): never hide what everyone needs |
| R4 | the line before an act | moderate | [GOV.UK warning text](https://design-system.service.gov.uk/components/warning-text/) |
| R5 | an order, not a number | | [NN/g on progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/), [NN/g on links inside a page](https://www.nngroup.com/articles/in-page-links-content-navigation/), the [object page of SAP Fiori](https://www.sap.com/design-system/fiori-design-web/v1-154/page-types/floorplans/object-page/usage) |
| R6 | set-up apart, with one act that starts a change | moderate | products for security and operations agree: [Elastic](https://www.elastic.co/docs/solutions/security/detect-and-alert/reduce-noise-and-false-positives), [Sift](https://siftscience.zendesk.com/hc/en-us/articles/224221688-Understanding-Review-Queues), [Microsoft Sentinel](https://learn.microsoft.com/azure/sentinel/create-analytics-rules), [Splunk](https://help.splunk.com/en/splunk-enterprise-security-8/user-guide/8.9/mission-control/respond-to-investigations-with-response-plans-in-splunk-enterprise-security). No study |
| R6 | one home, and one look for a kind of thing | weak | no study |
| R7 | none: how a product with many old pages takes the budgets without stopping | | counting is sound: [Reinecke and others, 2013](https://kgajos.seas.harvard.edu/papers/reinecke13aesthetics.pdf). A design system that checks by program: [the Lightning linter](https://www.lightningdesignsystem.com/2e1ef8501/p/012d73-slds-linter) |
| R8 | no added press or page change on a top task | weak | each press and each page load is a cost: [NN/g](https://www.nngroup.com/articles/interaction-cost-definition/). No study gives zero |
| R8 | about five people a round, then another round | moderate | [Nielsen](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/) |
| R9 | arrange, never remove | moderate | [McGrenere and Moore, 2000](https://www.dgp.toronto.edu/~joanna/papers/gi_2000_bloat.pdf): 53 people, each used 27% of the functions, 24.5% wanted the rest removed and 45.3% wanted it tucked away. Office's adaptive menus were dropped: [Harris](https://learn.microsoft.com/en-us/archive/blogs/jensenh/combating-the-perception-of-bloat-why-the-ui-part-3). [NN/g on complex applications](https://www.nngroup.com/articles/complex-application-design/) |
