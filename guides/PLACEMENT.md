# Order and placement

Where everything stands on a page, and in which order. A person who has learned one Novus screen should find the same thing in
the same place on the next one, in any product.

Two questions decide most of it. **What does this person need first?** It goes higher. **What does this thing act on?** It stands
beside that.

## The fixed order

**P1. One order, from top to bottom, on every page.** A page leaves out the zones it does not need. It never moves one. Turn on
"Number the parts" to see them.

<!-- show: screen list record dashboard form approve -->

| No | Zone | What stands there | Leave it out when |
|---|---|---|---|
| 1 | Way back | the pages above this one, as links | the page is in the menu |
| 2 | Title and state | the title; the state as a tag to its right; one quiet line under it | never. The state and the line only when they say something |
| 3 | Acts on the page | at the right end of the title's line | nothing acts on the whole page |
| 4 | Tabs | the parts of this page | there is one part |
| 5 | What it waits for | the one thing that changes what the reader does: a step that waits for a person, or a warning. On a list, a table of what needs attention, five rows at most (R2) | nothing is waiting or wrong |
| 6 | Figures, or filter cards | at most four numbers. Above a list, filter cards: each counts work to do and filters the list | nobody acts on them |
| 7 | Filters | search, then at most four menus | the list is under about fifteen rows |
| 8 | Content | the list, or the sections | never |
| 9 | Foot | how many rows and the pages; on a form, the save bar | the list is short |
| 10 | Facts beside it | a narrow column on the right with what does not change | the page is a list or a dashboard |

## Acts

**P2. An act stands at the level of what it acts on.** Read from the outside in, and stop at the first that fits.

| It acts on | It stands |
|---|---|
| The whole product, from any page | in the header: search, help, your work, your own menu. Nothing else goes there |
| The page, or the one record the page is about | on the title's line, right end |
| One section | on that section's title line, right end |
| The rows that are ticked | in the bar that appears at the foot of the list |
| One row | at the end of that row: one act, the rest in its menu |
| A list that grows by one | under the last row, on the left edge, where the new row will appear |
| One field | inside the field, at its end: show, copy, choose a date |
| The whole form | in the bar at the foot |

An act that stands one level too high makes people ask "save what?". One level too low, and they do not find it.

**P3. The solid button is at the outer end of its row.** Where the row is set to the right (the title's line, the save bar, a
dialog, a drawer's foot) it is the last one, at the right end, and the quiet one stands just before it. Where the row is set to
the left (inside a section, in an empty page, on the sign-in card) it is the first one. So it is always at the edge, and the
eye and the pointer find it without reading the others.

**P4. How many.** More than these, and the rest go behind More.

| Where | At most |
|---|---|
| The title's line | one solid, two outlined, More |
| A section's title line | two outlined |
| The end of a row | one act, and its menu |
| A save bar on a form, a dialog | two |
| The outcomes of a record or a decision, in its gate, title line or bar | four (U25) |
| The bar for ticked rows | three, and More |

More holds two acts or more. When only one would go there, the last outlined act goes with it. `check` and `look` count the acts
in each place, on a page that says its kind (R1). A split button and a segmented control count once each. A section's title line
is its head with the acts beside it (`s-card-acts`), or the row of its title (`s-head2-row`).

**P5. What cannot be undone stands apart.** It is last in the menu, after a line, in red words. It is never beside the solid button
and never the solid button of a page. The red solid button exists only in the dialog that asks (U3).

## The first screenful

**P6. The first row of a list starts within 420 px of the top**, on a window of 1440 by 900. So at least eight rows are seen, or all
of them when there are fewer. In a list in groups, each group's head counts as a row. That is the header, the title, one row of
filters, and tabs, filter cards, or both. Figures take 144 px, so they stand only on a list without tabs, and never with filter
cards. With tabs and filter cards the first row starts by 64 + 84 + 72 + 76 + 64 + 42 = 402 px, inside the 420.

| Part | Takes |
|---|---|
| Header | 64 px |
| Title and its line | 84 px |
| Tabs | 72 px |
| Filter cards | 76 px |
| Figures, only on a list without tabs | 144 px |
| Filters | 64 px |
| The table's head | 42 px |

Filter cards are 64 px tall, and stand with the filter row in `s-stack s-stack--peer`, 12 px apart, so the two read as one group
of filters. A table of what needs attention over the list starts the rows: its first row is the one that counts.

On a phone, 390 by 844, the first three rows are in the first screen. There the filter menus fold into one Filters button with a
count, and the search stays. Filter cards are two by two. A row is a small card (P14).

At 1440 by 900, more is in the first screen. On a record, on every tab: the state, what it waits for, the reasons and the acts. On
a decision: who asked, why, and the bar, which stays in sight. On a dashboard: the figures and the rows due today. On a phone: the
record's state and next act, the decision's who asked and its bar, the dashboard's figures.

When something does not fit, cut in the order of R5. On a list, that is the line under the title first, then the figures. `look`
measures each kind at both widths.

## Order inside the content

**P7. A record reads from the answer to the detail.** Where it is now and what it waits for. Why. The thing itself. What it is linked
to. What happened before. Raw data, closed. Put first what decides the next step, not what was stored first.

**P8. The column on the right holds facts only.** Up to eight, each a label and a few words: who owns it, when it is due, the requester, the
office. No button, no chart, no form, no sentence. On a phone the column goes under the content, so nothing a decision needs may
stand only there.

**P9. The columns of a table go from what it is to what to do.** What names the row, and opens it. What it is about. The amount. Its
state. Who has it. When. The act. Six is comfortable and eight is the most.

| Column | Set | Width |
|---|---|---|
| What names the row | left, a link | fits the longest |
| What it is about | left, the widest | takes what is left |
| An amount, a count, a rate | right, same decimals all the way down | fits the longest |
| State | left, one tag | fits the longest |
| Who | left | fits a name, steps aside first when it is narrow |
| When | left | fits, never wraps |
| Act | right end | fits |

A list that is work opens with the most pressing row on top: late first, then by when it is due. A list that is a log opens with the
newest. The head shows which column the order comes from.

**P10. The fields of a form go in the order a person would say it aloud.** What it is called. Where it applies. How much. From when. What
happens then. Who is told. A note. Three more tests:

- An answer that changes later questions comes before them.
- What the person has in hand (a card, a document) goes in the order it is printed there.
- In a group, the fields that can be left empty are last.

Five fields or more are split into sections of two to six, each named for its subject.

**P11. A dashboard goes from what to do to what to know.** Figures that each open a list, then the few rows that are due, then change over
time, then how a total divides. The top left corner is read most, so it holds the number people act on most.

**P12. In a row, left says what it is and right says what it comes to.** Sign, name, its line, then the amount or the state, then the act.
The right ends line up, so a column of amounts can be read down.

## Near and far

**P13. Things that belong together stand together.** Distance is read before words. A label is nearer to its own field than to the field
above. A heading is nearer to its section than to the section before. A mistake is under its field, not at the top alone. A
filter is above the list it narrows, and a total is under the column it adds.

**P14. The order on a phone is the same order.** One column, the zones of P1 from top to bottom, nothing moved ahead of the title. The two
buttons of a bar share its width. A list's row that opens a record or a drawer becomes a small card. Its name and its state are on
the first line, three lines at most. A column marked `s-col-low` steps aside, as it does on a narrow window. The drawer and the
record still show it. A table of controls keeps every control. Anything hidden at this width can still be reached in one press.

**P15. Nothing floats.** No round button in the corner, no chat bubble over the list, no banner that slides in. What is always there is in
the header or the bar at the foot, and both keep their own room.

## Where detail opens

**P16. Choose the place by how long a person stays there.**

| They need | Open it |
|---|---|
| To know what an unlabelled thing is | a tooltip |
| To look at a row while going down the list, and go on | a drawer beside the list |
| To answer one question before anything else | a dialog |
| To change up to three values of a row | the drawer, or the dialog |
| To work on it, change more, or send someone its address | its own page |
| To compare two or more | its own page, side by side |

A drawer never opens a drawer, and a dialog never opens a dialog. Nothing closed opens something closed. A drawer holds what
decides the next step. That is the facts, the reasons, one table of five rows at most, one note and its acts. It may end in one
disclosure for raw data, with nothing closed inside it. More than that is the record's page. A dialog asks one question: no table,
tabs or steps, three fields at most and two acts (P4). A list of up to five names is not a table. A Tree and the filter menus are
not disclosures here. Work that needs more is a page.

`check` and `look` find a disclosure inside another, tabs or a table in a dialog, and a drawer or a dialog that holds more.

## I have this, where does it go

| I have | It goes |
|---|---|
| A button that makes a new one of these | title's line, solid, right end (P2) |
| Export, print, share | title's line, outlined; the third one on goes behind More |
| Delete | last in More, red words, and a dialog that asks (P5) |
| Approve and Send back | the bar at the foot of the decision page, Approve at the right end (P3) |
| Refresh | nowhere: the list updates itself and says when. A failed one has Try again |
| Help for this page | behind the help sign in the header |
| How to fill in one field | its hint, between the label and the field |
| A warning about everything on the page | one note under the title and tabs (zone 5) |
| A warning about one section | a note at the top of that section |
| That a save worked | a toast, or nothing when the result is already in sight |
| That a save failed | a note above the save bar, and under each field |
| The total of a column | the last row of the table, under its column |
| How many rows | the foot of the list, left. Beside the title only for a short section |
| How many rows are in each state that needs work | filter cards, under the tabs and over the filter row (P6) |
| The few rows that need attention now | a table of five rows over the list, then Show all (P1, R2) |
| When the data is from | the quiet line under the title: "Updated 09:40" |
| A choice of days for the whole page | right end of the title's line on a dashboard; the first filter on a list |
| Table or chart | a segmented control on the section's title line |
| A setting for me only | my own menu in the header |
| A setting for everyone | the Settings page |
| Who made it and when | the facts on the right, or the history |
| A long id nobody reads | the facts on the right, shortened, with Copy |
| Raw data | a closed disclosure at the end of the page |
| A model's summary | at the top of the content, under what it waits for, marked (C9) |
| The law's words that must be shown | beside the act they are about, not at the foot of the page |
| A link to a related record | in "what it is linked to"; not in the title's line |

## Often wrong

| Not this | This |
|---|---|
| Save on the left in one screen and on the right in the next | always the outer end of its row (P3) |
| Two solid buttons because both matter | one is what the page is for, the other is outlined (C2) |
| A chart above the list people came to work on | the list first; the chart on the dashboard (P6) |
| Cards with a rate or a trend above a list | filter cards that count work and filter the list; the rate on the dashboard (P6, R6) |
| Filters in a left column beside the menu | one row above the list, More filters for the rest |
| A search box in the section, and another in the header for the same list | one search above the list; the header finds anything in the product |
| Tabs inside a tab | tabs for the page, a segmented control inside it |
| A column on the right with buttons and a form | facts only (P8) |
| An act in the page's head that needs rows to be ticked first | the bar that appears when they are (P2) |
| The state of a record only in the facts column | a tag beside the title, where it is read first |
| A dialog with a table, tabs and a form in it | a page (P16) |
