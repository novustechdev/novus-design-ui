# Everyday use

These products are open eight hours a day, by people who are paid to decide, are watched while they do it, and cannot afford a wrong press. A screen that
impresses in a meeting and tires people by noon has failed. These are the rules for how a screen behaves over a day.

## Waiting

**U1. Say what is happening, according to how long it takes.**

| It takes | Show |
|---|---|
| Under 0.3 s | nothing. A sign that flashes is worse than none |
| 0.3 to 10 s | the shape of what is coming, or a small spinner where it will appear. When the old page or list stays in sight while the new one comes, a loading bar at its top instead. The button that was pressed says it is working. Once shown, it stays for 0.3 s. How each moves is V11 and V12 |
| Over 10 s | a bar, what it is doing, how far it is, and a way to stop |
| Over a minute | it runs by itself, people go on working, and the tray says when it is done |

A list that is loading, or that failed, never says it is empty. New rows never push away the row somebody is about to press: they wait behind "4 new requests".

```html narrow
<div class="s-job">
  <div class="s-job-h"><b>Reading the import file</b><span>1,240 of 3,600 rows</span></div>
  <div class="s-meter" role="progressbar" aria-valuenow="34" aria-valuemin="0" aria-valuemax="100" aria-label="Reading the import file"><i style="--f:34"></i></div>
  <div class="s-job-f"><span>About 2 minutes left. You can leave this page.</span><button class="s-btn s-btn3" type="button">Stop</button></div>
</div>
```

**U2. Nothing typed is lost.** A form keeps what was typed when the session ends, the network drops or the save fails. Leaving with changes asks once, in a dialog
that names them: "Leave without saving this limit?". If nothing changed, it does not ask. A long form saves a draft by itself and says when.

## Deciding

**U3. Let people undo, and ask only when they cannot.** A question before every act is pressed without being read.

| The act | Do |
|---|---|
| Can be undone | do it at once, and offer Undo in the toast for 10 seconds |
| Can be undone, and touches many | do it, say how many, offer Undo |
| Cannot be undone | a dialog that names the thing, says what follows and has the act on its button |
| Cannot be undone, and touches money already spent or many people | the same dialog, and they type the name of the thing |
| Needs a second person | send it to them (U4). The first person is not asked twice |

The dialog opens with the focus on the safe answer. A dialog never says "Are you sure?".

**U4. A second person sees what the first one did.** The one who asks and the one who answers are two people, and the product holds to it, not the screen. The
second sees who, when, why, and now and after. They answer Approve or Send back, and Send back has a reason. While it waits, the record says so, and to whom. It
can be taken back by the one who asked until it is answered. A change that arrives in the meantime stops the answer.

**U5. Everything leaves a trace, and people can read it.** Who, what, when, from which value to which. It stands in the record's history in plain words, not only in
a log for auditors. Looking at something sensitive is also written down, and the page says that it is.

**U25. A record closes with two to four outcomes.** A record a person works through to close ends with two to four outcomes. They
stand in its gate, on its title line, or in the bar of a decision. Each is a button that names it. In a queue, each shows its key
(U8). A second person's decision keeps Approve and Send back (U4). An outcome that ends the record without its act, such as
Decline, asks for one reason. The reasons are a fixed list, six at most for each outcome. Up to four are radio buttons, and more a
dropdown (F10). A note is asked where the next person, the product's policy or the law needs it. It has no hard limit. In a
judgement with no usual answer, the outcomes weigh the same: none solid, none focused first. An outcome that cannot be undone asks
first (U3), and stands apart from the solid button (P5): on a title line it is last in More, after a line, in red words. In a
queue its key still works (U8). The bar stands with what changes and what it would do. Every other way
in, such as the tray or a drawer, shows the same summary and bar. Then the next one opens (U6). `check` and `look` find more than
four outcomes.

## Working down a pile

**U6. From one to the next without going back.** After a decision the next one opens, and a line says what became of the last, with Undo. A record opened from a list
has Previous and Next, in the order of that list. On a window over 1,100 px the list can stay beside it.

**U7. The page remembers.** The filters, the order, the page and the tab are in the address, so Back works and a link shows a colleague the same thing. The columns, the
rows on a page and the folded menu are kept for the person. Two people never open one record without knowing: it says who else has it open.
A person may save a filtered list as a named view, under the role's views, in one Views menu. Past about fifteen views, the menu has a search (P1).
The views a role opens on are set-up (R6), shown as M16 says.

**U8. Keys for what is done a hundred times a day.** Ctrl K finds anything. Up and Down go through a list, Enter opens, Escape closes. One for each outcome of
a queue, four at most (U25), shown on the button. The key `?` opens the Help panel at its keys (U18). Never a key that decides something by itself without a way
back, and never one that a browser or a screen reader already uses.

**U9. Many at once, carefully.** The bar says how many are ticked and adds up their amount. It offers only what can be done to all of them, and says which it skipped and
why: "9 released. 3 were not: they need a second person." One that failed never undoes the others without saying so.

**U10. Two densities, and the choice is the person's.** Rows are 52 px tall. Compact rows are 36 px (`s-tbl--dense`), for those who compare all day. The type stays at 14 px in both. It is kept
for the person, and the roomy one is where everybody starts. The switch is in the list's Columns menu.

**U26. Repeats are one row, and one message interrupts at a time.** The same alert, failure or request raised again is one row. It
shows a count and the time of the last. One banner and one toast at a time, the most serious first. No dialog only asks to be
read: that is a toast, or a note on the page. `check` finds two banners on a page that says its kind (R1). `look` also finds two
toasts in sight, and a dialog that only asks to be read.

## Trust

**U11. Old numbers say so.** Every figure and list says when it is from, if it is not from this minute. When a source stops, the last value stays with its time and a note,
not a zero. A number that could not be read is "Not available", never 0.

**U12. When a part fails, the rest works.** The part that failed says what did not happen, offers to try again and gives a reference to quote. The page, the menu and the other
sections stay. No code, no stack trace, no page with only an error unless the whole product is down.

**U13. A closed door says who has the key.** An act a person may not use is left out. If they would look for it, it is named with who may do it. A page they may not see says what it is, who may open it,
and nothing it holds, not even a count.

**U14. Sensitive values are covered.** A phone number shows the last four digits, an identity number the last three. Showing more takes a press, is written down (U5), and covers
itself again when they leave. Nothing sensitive is in an address, a tab's title or a notice on a locked phone.

## A model's help

**U15. A model proposes, a person decides.** Its work is violet and says so in words (C9). It stands beside the evidence it used, which can be opened. It can be corrected in place. It never
presses the button: an act it suggests goes the same way as one a person thought of, with the same second person. When it does not know, it says that. When it is off, the screen still does
its job. People can say it was wrong in one press, and that is kept.

## For everyone

**U16. Built for the desk it is used at.** A second-hand 1366 by 768 screen, Chrome or Edge two versions back, a network that drops. The first screen is there in 2.5 seconds, a press answers in 0.2,
and nothing jumps while it loads, for three people out of four.

**U17. WCAG 2.2 level AA, tested with people who need it.** What section 10 of the design language lists, and: help is in the same place on every page, what was already typed is not asked for again, a time limit
can be made longer, signing in needs no puzzle, dragging has another way.

**U18. First days.** No tour of eight balloons. The first empty page says what to do first. Every page has its help behind the same sign in the header, one press
away. It opens the Help panel, a drawer. It holds what the page is for in one sentence, its keys, its words and a link to the guide, in 150 words at most. The key
`?` opens it at its keys (U8). A getting-started list shows only to the person who sets up. It is kept for that person, and closes for good. A new thing is shown
once, where it is, and closes for good. What a person must know before an act is never only in help (R4).

## Changing in place

**U19. A value changed where it stands says what became of it.** Under the value itself: Saving while it goes, Saved once it is kept, or what did not
happen and what to do. Not only in a toast at the far side of the screen, and never a Save button for the whole list. A value that was refused opens
again with what was typed (U2). A value a second person approves is never changed in place (U4). [Value edited in place](../COMPONENTS.md#value-edited-in-place) does it in a table.

**U20. A colour people choose is checked where they choose it.** An admin who sets the main colour or a label's colour sees at once whether it will
work, and why not, in words. A main colour near a state or a model's violet is refused (T4), and so is one that cannot be read. A label's colour
must stand 3 to 1 on a section in both themes, and its name still says what it is. The [colour picker](../COMPONENTS.md#colour-picker) and
`npx novus-design-kit theme` share one check, so they always agree.

## Rights, notices, files, connection

The screens most products share are in [Example screens](SCREENS.md#screens-most-products-need). These are the rules behind them.

**U21. Rights come with a role, and anyone can see who holds them.** A person gets a right by holding a role, never one by one. Each role says in words
what it allows and who holds it. Everybody may read that page, so a person without a right finds who has it (U13). A change to what a role allows goes
to a second person (U4). Who gave which role, and when, is in the audit log (U5).

**U22. An import checks the whole file before it writes anything.** It says what it will do, in numbers: how many it creates, changes and leaves out.
A row with a mistake names its row, its column and what to write instead, and those rows can be exported, fixed and imported again. Nothing is written
until a person presses Import, and the rows that are right can go in without the others. A large file is long work (U1): people may leave, and the
tray says when it is done.

**U23. People choose how they are told, not whether their work reaches them.** For each kind of event: in the product or not, and email at once, in a
daily summary, or never. Work that waits for this person is always in the product, so the page shows that as a fact, not as a switch that cannot move.
A notice says what happened and opens it. It holds nothing sensitive (U14), and an email says no more than the product would show.

**U24. A lost connection is said once, and the page stays.** One banner across the top says since when, and what happens to what is typed (U2).
Nothing empties: lists and figures stay, with the time they are from (U11). An act that needs the server says so when it is pressed. A decision is
never sent later without being read again (U4). When the connection returns, the banner goes, a toast says what was sent, and new rows wait behind
their count (U1).

## What the good products of today have in common

Not a colour or a style that will be old next year. These are the parts that last:

- one calm surface, with colour left for what needs attention;
- type that is 14 px and quiet, with size and weight doing the ordering;
- everything reachable in one search, and from the keyboard;
- answers at once, with the server catching up behind;
- each list remembers how somebody works;
- dark and light drawn with the same care;
- empty, waiting and broken states as finished as the full one;
- plain words.

What to leave to others: glass and blur, gradients on buttons, huge rounded cards, purple for everything a model touches, figures that count up, illustrations of people with laptops, a greeting by name.
