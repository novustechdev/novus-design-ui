# Example screens

A screen is one of seven kinds. Find what the person came to do, and copy that screen: its source is in `templates/`.

| They want to | Kind | Its first zone to get right |
|---|---|---|
| Find one of many, or work down a pile | List | the filters and the first row |
| Understand one thing and move it on | Record | its state and the reason |
| Say yes or no to what someone else did | Decision | what changes, before and after |
| See how things stand this morning | Dashboard | four figures that open a list |
| Make something, or change it | Form | the first three fields |
| Set how the product behaves | Settings | the name and the effect of each row |
| Get in | Sign-in | one button |

A screen does one kind's job only (R1). What each kind holds and how long it is are R2 and R3, in
[How much a page holds](BUDGETS.md). A wizard is not a kind: work that people do every day is one form with an index
(L8), and something done once, such as loading a file, is a form with steps.

## List

<!-- show: screen list -->

- Title, tabs if there are different piles, filter cards, one row of filters, the table, its foot. In that order (P1).
- Open with the pile that needs work, already filtered, not with everything. The tab or the filter says so.
- Up to four filter cards count the work in the list, such as Late or Unassigned, and a press shows only those rows. A rate or a
  trend stays on the dashboard (P6, [Filter cards](../COMPONENTS.md#filter-cards)).
- What needs attention now may stand over the list as a short table: five rows at most, the most pressing first, then Show all,
  which shows the list filtered to them (R2).
- A row opens the record. Where people glance at many, it opens the drawer first (P16).
- 25 rows a page to start with, and the choice is kept. Pages, not endless scrolling: people say "it was on page 3", and the foot can be reached.
- On a phone a row is a small card, with its name and its state on the first line (P14).
- Ticking a row brings the bar of acts. The tick in the head ticks this page only, and the bar offers the rest: "All 12 waiting".
  Changing a filter, the order or the page clears the ticks.
- Two answers to one filter widen the list, and two filters narrow it. "Clear filters" stands after the last one when any is on.
- One coloured tag in a row at most. What is finished is plain, so what is open stands out.
- Nothing yet and nothing matches are two different messages (W7).

What needs attention, over the list. Its Show all presses the Late card, or opens the list's address with that filter:

```html
<section class="s-card" aria-labelledby="sc-na">
  <header><div class="s-card-head"><h2 id="sc-na">Needs attention</h2></div><div class="s-card-acts"><a class="s-btn s-btn3" href="#">Show all 6</a></div></header>
  <div class="s-scroll"><table class="s-tbl">
    <thead><tr><th>Request</th><th>Reason</th><th>Due</th></tr></thead>
    <tbody>
      <tr><td><a href="#">REQ-1047</a></td><td data-label="Reason">Supplier is not approved yet</td><td data-label="Due">Today, 09:00</td></tr>
      <tr><td><a href="#">REQ-1042</a></td><td data-label="Reason">Over the team's budget</td><td data-label="Due">Today, 11:00</td></tr>
      <tr><td><a href="#">REQ-1039</a></td><td data-label="Reason">Cost centre is closed</td><td data-label="Due">Today, 12:00</td></tr>
      <tr><td><a href="#">REQ-1035</a></td><td data-label="Reason">Supplier is not approved yet</td><td data-label="Due">Today, 14:00</td></tr>
      <tr><td><a href="#">REQ-1030</a></td><td data-label="Reason">Over the team's budget</td><td data-label="Due">Today, 15:00</td></tr>
    </tbody>
  </table></div>
</section>
```

## Record

<!-- show: screen record -->

- The title is what people call it: its number, or its name. The tag beside it is the state.
- What it waits for stands under the title, with who can act. A person who cannot act sees who can, not a button that does not work.
- Why comes before what. Then the thing itself, then what it is linked to, then history, then raw data (P7).
- Four or more kinds of evidence become tabs. The state, the acts and the facts stay above and beside every tab.
- A table inside a record shows up to ten rows and "Show all 46", which opens the list, filtered.
- A record a person works through to close ends with two to four outcomes. One that ends it without its act asks for a reason
  from a fixed list (U25).

## Decision

<!-- show: screen approve -->

A second person answers for what the first one did, so this screen shows what will change and nothing else.

- Who asked, when and why, in the first screenful.
- Now and after, side by side, only the values that differ, with a way to see every value. What was removed is struck through and
  what is new is marked, so it can be read without colour.
- What it would do, where that can be measured, with the days it was measured over.
- The two answers are in the bar at the foot and stay in sight (U25). Send back always asks what has to change (U4).
- The person who asked never gets these buttons (U4).
- If it changed since it was opened, the bar says so and the answer is held until it is read again.

## Dashboard

<!-- show: screen dashboard -->

- At most four figures. Each one says what it is compared with and opens the list behind it. A number nobody acts on is left out.
- Then the few rows that are due today, then charts (P11). A dashboard that only shows charts is a report.
- The figures and the rows due today are in the first screen (P6). The rows end with "Show all" and their count (R5).
- One choice of days for the whole page, at the right end of the title's line, and the time it was last updated.
- Bars to compare, a line for change over time, a bar in parts for a share. No pie, no dial, no 3D, no two scales.
- What a person sees first depends on their role. Choose it for them. Do not give them an empty board to arrange.

## Form

<!-- show: screen form -->

- One column. The order is the order of P10. Sections of two to six fields, each with a name and a line.
- More than three sections get the index beside them, with a mark for what is done and what needs a change.
- What will be saved is said in words beside it, where a wrong answer is costly.
- The bar at the foot says what is missing. The button always works (F9). With two or more things to fix, a note above the first section
  lists them, "To save this limit, change 2 things", and each line goes to its field.
- Changing something uses the same screen as making it, with the values filled in and the same order.

## Settings

<!-- show: screen settings -->

- One row for each: its name and what it does on the left, its control on the right. Grouped by what it affects, the most used first.
- Under seven, no groups. Seven to fifteen, sections. More, tabs, or children of one row in the menu.
- The page saves in one way only. Either each control acts at once and says so, or there is one bar that saves them all. Never both.
- A setting that others depend on says what happens when it is off.
- What removes data stands alone, in the last section.

## Sign-in

<!-- show: screen sign-in sign-in-mistake sign-in-code choose signed-out -->

The whole recipe is in [Sign-in and its cover](SIGN-IN.md).

## Screens most products need

Each of these is one of the seven kinds, drawn once so that no product draws it again. The rules behind them are U21 to U24 in
[Everyday use](ENTERPRISE.md).

### Roles

<!-- show: screen roles -->

- A list: one table, the rights down the side in groups, the roles across, and who holds each role in the last row. Past six roles, it is a
  list of roles, each opening its own page.
- Everybody may open it (U21). A person without a right reads along its row to the role, and down that column to who holds it (U13).
- An administrator sees Create role on the title line, and each role's name opens its page, where its rights and its people change.
  Everybody else sees who changes roles, in the line under the title.
- A tick, and "Yes" for a screen reader. No is an empty cell. On a phone each right lists only the roles that have it.
- Past about fifteen rights, a search above the table finds one by what it lets a person do (P1).

### Import a file

<!-- show: screen import import-columns import-check import-running -->

- Done once, so a form with steps: File, Columns, Check (Steps). It is reached from the list it fills, and the way back goes there.
  The save bar names the next step.
- File: what the file must hold, a file to start from, and the imports before this one.
- Columns: each column of the file, its first value and the field it fills, matched by name where it can be. A column that matches
  nothing says so in its own row, and the save bar counts them (F9).
- Check: nothing is written yet. Figures say what the import will do. Each row with a mistake names its row and column, shows what the
  file holds exactly as it is, and says what to change (U22, W10).
- Importing: long work (U1). People may leave. The tray says when it is done, and this page then shows what it did, with the rows left
  out as a file to fix.

### Audit log

<!-- show: screen audit audit-entry -->

- A list that is a log: newest first, at the exact time, never "ago" (W11). The filters a reviewer asks with: when, who, what was done,
  and to what.
- Who is a person by name, or the part of the product that did it, such as "The queue" (W12).
- A row opens its entry in a drawer: the time to the second, who, from where, who approved it, a reference to quote, and What changed,
  before and after (U5).
- Nobody edits or deletes an entry, and the line under the title says so. Export takes the list as it is filtered.
- A person who may not open it does not see it in the menu, and an old link gets Not allowed, with who may (U13, M16).

### Your settings

<!-- show: screen account notifications -->

- One person's own settings, opened from their menu in the header, never from the main menu (M15). Two tabs: Account and Notifications.
- Account: name and email, password and two-step sign-in, the devices signed in, and language and time zone. Each row acts at once.
- A new password asks for the one it replaces and signs out the other devices. A new email address is used once its link is opened.
- Notifications: the kinds of event, grouped by whose they are, with a switch for the product and a choice for email: at once, a daily
  summary or never (U23).
- Work that waits for this person always reaches them in the product, so its cell says Always.

### Search results

<!-- show: screen search search-none -->

- The header's search finds as it is typed (Command menu). Enter opens this page with every result.
- Results are grouped by kind, the best match first in each, with the words that matched marked. A group shows a few and "Show all
  requests", which opens that list with the same words (U7).
- The filters narrow by kind and by time, at once, and a status says how many are left. The words stay in the search before them.
  `data-sift` on the filter bar does it on the page: `data-show` and `data-days` on the chips, `data-kind` on a group, `data-age` on a row.
- Nothing matches says what was looked for, and offers each way out in one press: the nearest word, and the filter that narrowed it (W7).

## The other states

Design these with the screen, not after it.

<!-- show: screen loading empty no-match error not-allowed not-found offline offline-back -->

| State | Says | Offers |
|---|---|---|
| Loading | nothing for a third of a second, then the shape of what is coming | nothing |
| Empty | what will be here, and when | the act that fills it, if this person may do it |
| Nothing matches | what was looked for | clear the search or the filters |
| Error | what failed and what to do, with a reference to quote | try again, in the part that failed |
| Not allowed | what the page is and who may open it | the way back, and who to ask |
| Not found | that the address leads nowhere | the way back |
| Offline | in one banner across the top, since when, and that what is typed is kept | nothing: it says so when the connection is back |

Offline is not a page of its own. The connection is lost for every page at once, so it is a [banner](../COMPONENTS.md#banner) over whichever page is
open, and that page keeps what it showed, with the time it is from. When the connection returns, the banner goes and a toast says what was sent
(U24).
