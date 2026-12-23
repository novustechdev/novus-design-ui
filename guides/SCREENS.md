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

A screen that answers two of these is two screens. A wizard is not a kind: work that people do every day is one form with an index
(L8), and something done once, such as loading a file, is a form with steps.

## List

<!-- show: screen list -->

- Title, tabs if there are different piles, one row of filters, the table, its foot. In that order (P1).
- Open with the pile that needs work, already filtered, not with everything. The tab or the filter says so.
- A row opens the record. Where people glance at many, it opens the drawer first (P16).
- 25 rows a page to start with, and the choice is kept. Pages, not endless scrolling: people say "it was on page 3", and the foot can be reached.
- Ticking a row brings the bar of acts. The tick in the head ticks this page only, and the bar offers the rest: "All 12 waiting".
  Changing a filter, the order or the page clears the ticks.
- Two answers to one filter widen the list, and two filters narrow it. "Clear filters" stands after the last one when any is on.
- One coloured tag in a row at most. What is finished is plain, so what is open stands out.
- Nothing yet and nothing matches are two different messages (W7).

## Record

<!-- show: screen record -->

- The title is what people call it: its number, or its name. The tag beside it is the state.
- What it waits for stands under the title, with who can act. A person who cannot act sees who can, not a button that does not work.
- Why comes before what. Then the thing itself, then what it is linked to, then history, then raw data (P7).
- Four or more kinds of evidence become tabs. The state, the acts and the facts stay above and beside every tab.
- A table inside a record shows up to ten rows and "Show all 46", which opens the list, filtered.

## Decision

<!-- show: screen approve -->

A second person answers for what the first one did, so this screen shows what will change and nothing else.

- Who asked, when and why, in the first screenful.
- Now and after, side by side, only the values that differ, with a way to see every value. What was removed is struck through and
  what is new is marked, so it can be read without colour.
- What it would do, where that can be measured, with the days it was measured over.
- The two answers are in the bar at the foot and stay in sight. Send back always asks what has to change.
- The person who asked never gets these buttons (U4).
- If it changed since it was opened, the bar says so and the answer is held until it is read again.

## Dashboard

<!-- show: screen dashboard -->

- At most four figures. Each one says what it is compared with and opens the list behind it. A number nobody acts on is left out.
- Then the few rows that are due today, then charts (P11). A dashboard that only shows charts is a report.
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

<!-- show: screen sign-in sign-in-mistake sign-in-code signed-out -->

The whole recipe is in [Sign-in and its cover](SIGN-IN.md).

## The other states

Design these with the screen, not after it.

<!-- show: screen loading empty no-match error not-allowed not-found -->

| State | Says | Offers |
|---|---|---|
| Loading | nothing for a third of a second, then the shape of what is coming | nothing |
| Empty | what will be here, and when | the act that fills it, if this person may do it |
| Nothing matches | what was looked for | clear the search or the filters |
| Error | what failed and what to do, with a reference to quote | try again, in the part that failed |
| Not allowed | what the page is and who may open it | the way back, and who to ask |
| Not found | that the address leads nowhere | the way back |
