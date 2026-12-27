# Design language

Version 1.14, 27 December 2026. How a Novus product screen looks, reads and moves. This file holds the rules every screen
follows. `COMPONENTS.md` holds the parts, and `guides/` goes deeper into one subject at a time. Each rule has a code, so a
review, a test or a commit can point to it.

| Code | Rules for | Written in |
|---|---|---|
| L, E | space, lines, corners and layers | this file |
| F | fields | this file |
| C | consistency | this file |
| B | condition builders | this file |
| P | what stands where, and in which order | [guides/PLACEMENT.md](guides/PLACEMENT.md) |
| R | how much a page holds: its parts, its length, and how a product with many features stays simple | [guides/BUDGETS.md](guides/BUDGETS.md) |
| M | the menu and its children, the way back, tabs, links | [guides/MENU.md](guides/MENU.md) |
| S | the sign-in pages and their cover | [guides/SIGN-IN.md](guides/SIGN-IN.md) |
| I | icons, the product's mark, the favicon | [guides/ICONS.md](guides/ICONS.md) |
| W | words: length, characters, numbers, dates, other languages and right to left | [guides/WORDS.md](guides/WORDS.md) |
| U | everyday use: waiting, undo, approval, queues, failures | [guides/ENTERPRISE.md](guides/ENTERPRISE.md) |
| V | movement | [guides/MOTION.md](guides/MOTION.md) |
| G | charts and figures | [guides/CHARTS.md](guides/CHARTS.md) |
| Y | keyboard, names, contrast, touch | [guides/ACCESS.md](guides/ACCESS.md) |
| T | what a product or a customer may change | [guides/CUSTOMISE.md](guides/CUSTOMISE.md) |
| D | documents: PDF, slides, Word, Excel, email | [guides/DOCUMENTS.md](guides/DOCUMENTS.md) |
| Q | public pages | [guides/PUBLIC.md](guides/PUBLIC.md) |
| K | how an assistant works with the kit | [guides/ASSISTANTS.md](guides/ASSISTANTS.md) |
| N | delivery: weight, caching, where files come from, what a page says about itself | [guides/DELIVERY.md](guides/DELIVERY.md) |

Whole screens to start from are in [guides/SCREENS.md](guides/SCREENS.md).

## 1. Principles

1. **One page, one job.** A page opens on the thing its reader came to do, and holds a few parts (R1,
   R2). Every feature stays in the product, and the rest is one press away (R4).
2. **The list is the page.** People work down a list. It starts in the first screenful, and what stands
   above it is a title, one row of filters, and tabs, filter cards, or both.
3. **Show the answer, then the evidence.** A record opens on its state and the reasons for it. Raw
   values and history come after.
4. **Say it once, and say it short.** The screen carries labels, values and actions. How the screen works
   is in its help, one press away.
5. **Space and ground separate, lines do not.** A section is a white sheet on a tinted page. It has no
   drawn frame, and nothing inside it is framed again. The space between things is set by what holds
   them, from five sizes only.
6. **Colour means something.** Blue is an action, the place you are, a value chosen into a field or
   a filter, or what a slide points to. Green, amber and red are states. Violet is a model's work. The
   chart stack, blue, teal, light blue and gold, marks what kind of thing something is, and keeps that
   colour on the whole page (G4, G13). Nothing is coloured to decorate.
7. **A control looks like a control.** It has a soft frame you can find, it is tall enough to hit, and
   its label is a word. Each kind of control has one look, everywhere.

## 2. Colour

Use a role from `tokens.css`. Never use a ramp step such as `--blue-500` in a component, and never a
literal colour. Every role exists in light and in dark.

<!-- show: colours -->

| Role | Use |
|---|---|
| `--bg`, `--surface`, `--surface-raised` | the page, a section, a menu or dialog over it |
| `--bg-subtle`, `--bg-muted` | a hovered row, a tint behind something inside a section |
| `--text`, `--text-secondary`, `--text-muted` | reading, supporting text, the quietest label |
| `--border`, `--border-strong` | a rule between rows, a rule under a head |
| `--field`, `--field-edge`, `--field-edge-hover`, `--field-split`, `--field-lift`, `--field-off` | a field: its well, its soft edge, the edge when pointed at, the line inside a condition, the lift under it, the dashed edge of a field that cannot be used now |
| `--field-filled`, `--field-filled-hover` | a search box or a toolbar filter, which is filled instead of framed |
| `--control-edge` | the firm edge of a checkbox, a radio button and a switch |
| `--chip`, `--chip-edge`, `--chip-ink`, `--chip-x` | a chosen value inside a field, and a filter that is on |
| `--accent`, `--accent-hover`, `--accent-subtle`, `--accent-text` | the action, the open tab, the chosen answer, a link |
| `--success`, `--warning`, `--danger`, `--info` | a state: `-subtle` is the ground and `-text` the ink on it; `--danger-hover` is the red button pointed at, `--on-success` the tick on a done mark |
| `--error-ring`, `--error-ring-focus` | the faint red glow around a field with a mistake |
| `--ai-*` | a model wrote or proposed this, and nothing else; `--ai-edge` is the edge of the button that asks a model |
| `--rail-*` | the menu and tooltips: navy in both themes, or deep blue, white or pale blue (T10) |
| `--logo`, `--rail-logo` | the first word of a product's name and its mark, on a light ground and on the menu; the same in every product (T2) |
| `--cover-light` | the moving light of a cover and a slide: light blue, or a logo colour the product chooses (T11) |
| `--chart-*` | the stack of four series from the base, blue, teal, light blue and gold, their edges, Other, an amount's ramp, and a chart's quiet lines (G4); a category's colour (G13) |
| `--rail-accent`, `--rail-chart-*` | on navy: what a slide points to, and the parts of a talk (D27, D28) |

Text is at least 4.5:1 on every ground it is set on. Colour never carries a meaning alone, so a state is
a word in a tag. A stripe down one side of a row, a panel or a message is not used.

**Field edges.** A field's edge is 3:1 against its section, 3.5:1 in light and 3.9:1 in dark, the same
grey as the edge of a checkbox, a radio button and a switch (WCAG 1.4.11). It stays calm because it is
one even 1 px line on a white well. A secondary button and a chip keep a softer edge, 1.6:1 and 1.8:1,
because their words say what they are. The **Clearer edges** setting takes a field to 5.4:1 and 6.3:1
and gives a secondary button, a chip and a filled field an edge of 3:1. It turns on by itself when the
device asks for more contrast, and a person can turn it on in their menu.

**Charts.** Four series stacked from the base: blue, teal, light blue, gold, then Other in grey. Fewer
series drop the middle ones, so blue stays the base and gold the head (G4). Light blue and gold carry a
hairline edge that meets 3:1 on white (G6). They were checked for the three common kinds of colour
blindness in both themes. Green, amber, red and violet are never a series, because they already mean a
state or a model, and gold never colours a tag, a text or a person (G14).

The kit's own chevron and tick are drawn in data URIs, which cannot read a token: they are the only
literal colours, and they exist once.

A product that needs its own accent makes it with one command, which writes the whole family for both themes and
checks the contrast (T3). Nothing else is rebranded.

### Every colour token

Each role, with its value in light and in dark. Use the role, never the value: press a name to copy it.

<!-- show: tokens colour -->

## 3. Type

Geist, with Geist Mono for an identifier read character by character and for code. Serve both from the
product itself. Do not load a font from another host, because a company's network may not reach it.

<!-- show: type -->

| Token | Size | Use |
|---|---|---|
| `--text-3xl` | 34 px | one large number, or the headline of a sign-in page |
| `--text-2xl` | 28 px | the page title, a figure |
| `--text-xl` | 22 px | a dialog or drawer title |
| `--text-md` | 17 px | a section title |
| `--text-base` | 16 px | tabs, an empty page's headline |
| `--text-sm` | 14 px | everything that is read: rows, fields, labels, buttons, body |
| `--text-xs` | 13 px | a column head, a hint, a tag, a count. Nothing is smaller |

On a phone a field's own text is 16 px, because an iPhone zooms the page into anything smaller.

Three weights: 400 to read, 500 for a label, 600 for a title, a button and a value that matters. Nothing
is set in capitals, in italics or underlined, apart from a link that is pointed at. Numbers in a column are tabular and right
aligned.

On one page: one `h1`, which is the title; a section is an `h2`, a group inside it an `h3`. No level is skipped and none is
chosen for its size. A line of reading is at most 72 characters wide. How long each text may be is in
[the guide to words](guides/WORDS.md).

### Every type token

<!-- show: tokens type -->

## 4. Space

**L1. Five spaces.** Every space between two things is one of five. Measure from what you see to what
you see: a target bigger than its shape reaches out invisibly and does not count.

<!-- show: space -->

| Token | Size | Between |
|---|---|---|
| `--gap-join` | 4 px | the parts of one thing: a label and its hint, a title and its subtitle |
| `--gap-tight` | 8 px | a thing and its parts: a label and its control, an icon and its words |
| `--gap-peer` | 12 px | things side by side that act: buttons, chips, a field and its unit |
| `--gap-field` | 24 px | fields, cards, the blocks of a section |
| `--gap-group` | 48 px | groups of fields inside one section |

Some things are not spacing and may use other values: 2 px between rows of one list or between the fills
of a bar; `margin: auto` to push an item to the end of its row or to centre it; a negative margin that
lets a bar run to the edge of its section; and, inside the kit's own components, a margin that lines one
part up with another, such as the add button under a condition's leading word. A screen never needs one.

**L2. The parent sets the space.** A component never has an outer margin. What holds it sets the gap:
`s-stack`, `s-cluster`, `s-form`, `s-pair`, `s-group`, a section body, a dialog, the view. A heading, a
paragraph and a list start with no margin of their own.

**L3. Nothing touches.** Two things that can be told apart are at least 8 px apart. A button after a
field stands in its own row, 24 px below it, never against the field's edge.

**L4. One left edge.** Everything in a section starts on the same line, 24 px in from its edge. A list
that grows (conditions) puts its joining word in a narrow column on that edge, and its rows and its add
button line up after it.

**L5. Two fields share a row only when both are short.** Category and type, from and to. Never a long
field beside a short one, and never three in a row.

**L6. The form column.** A form is one column at most 46rem wide. A section may be wider when what it
holds is wider; the fields in it keep their own widths.

**L7. A section opens the same way every time.** Its title; under it, 4 px away, one line that says what
it is for; then its content, 24 px below.

**L8. A long form is one page with an index.** First cut what is not needed: a field nobody reads, a value
the product knows, a default nearly always right. Then, for work people do often, one page with an index, not
a wizard. Steps only for what is done once or rarely, three to eight of them. The index stands beside the form
on a desktop and becomes a strip of marks at the top on a phone. `check` finds steps of fewer than three or more
than eight.

**L9. The save bar is docked.** It sits at the bottom of the page, the width of the form, and the page
keeps its height free so it never covers the field a person is in (WCAG 2.4.11).

**L10. An empty part of a form shows where its content will go.** With the way to add it, on the same
left edge, never a centred sentence in an empty band. A whole list or page with nothing in it uses Empty.

**L11. Five paddings.** The space between an edge and what is inside it depends on what kind of thing it is, and on nothing else.
The same on all four sides, apart from a table cell and a field, which are tighter top and bottom.

<!-- show: pad -->

| Token | Size | For |
|---|---|---|
| `--pad-list` | 8 px | a list of rows, a menu, a popover that holds rows |
| `--pad-cell` | 12 px | a table cell and the sides of a field |
| `--pad-panel` | 16 px | a note, a tile, a popover that holds words or fields |
| `--pad-section` | 24 px | a section, a drawer, a figure |
| `--pad-dialog` | 32 px | a dialog, and the two sides of a page |

**How to choose a space.** Ask how the two belong together, in this order, and stop at the first yes.

1. Are they one thing read together, such as a title and its line? 4 px.
2. Does one name or mark the other, such as a label and its field? 8 px.
3. Do they stand side by side and act, such as two buttons? 12 px.
4. Are they two things of one kind, such as two fields or two sections? 24 px.
5. Are they two subjects inside one section? 48 px.

A heading is always nearer to what it names than to what came before it. If two spaces look equal and mean different things,
one of them is wrong.

| | Size |
|---|---|
| A control: button, field, dropdown | 40 px tall on a desktop, 44 px on touch, 10 px corner |
| A compact control: in a table row or `s-toolbar`, the index, the segmented control | 36 px tall, and 44 px on touch |
| An icon button | 40 px, 36 px in a table row or a toolbar, 44 px on touch |
| A section | 14 px corner |
| A tag, a row of a menu | 6 px corner |
| A chip, a count | round |
| An icon | 18 px at 1.75 stroke; 16 px inside a field or a menu row |

### Every space token

<!-- show: tokens gap padding space -->

## 5. Lines, corners and layers

**E1. Three lines.** 1 px for a rule and an edge (`--line`). 1.5 px for a mark that must be found when it is empty: a checkbox, a
radio button, a chevron (`--line-firm`). 2 px for focus (`--line-focus`). Nothing is thicker.

**E2. A line separates rows, not sections.** Between the rows of a table or a list, under a table's head, under tabs, and
between the parts of one split control. Sections are separated by the ground. Never a line and a space that both separate the
same two things, and never a line down one side of anything.

**E3. Corners follow size.** 6 px on something inside a control (`--radius-sm`), 10 px on a control (`--radius-md`), 14 px on
a section or a dialog (`--radius-lg`), round for a chip, a count and a person (`--radius-pill`). A thing inside another has the
smaller corner. An edge that meets the side of the screen has none.

**E4. Three heights.** On the page, a section has the faintest shadow (`--shadow-1`). Over the page, a menu, a popover and a
drawer have the middle one (`--shadow-2`). A dialog has the deepest, with the page dimmed behind it (`--shadow-3`). A shadow
says that something is above something else, so a section never gets one for effect, and nothing lifts when it is pointed at.

**E5. One ground inside another, once.** A white section on the tinted page. Inside the section a tint may mark one part, such
as a total or code. Nothing is drawn inside that.

**E6. Layers come from a list.** `--z-head`, `--z-bar`, `--z-header`, `--z-pop`, `--z-tip`, `--z-scrim`, `--z-sheet`, `--z-menu`,
`--z-toast`, lowest first. No screen sets a `z-index` number of its own.

### Every line, corner, height and layer token

<!-- show: tokens line corner height layer -->

## 6. Fields

**F1. A field is a soft frame.** A white well, one even 1 px edge of 3:1 the same on all four sides,
and a 1 px lift under it. Never only a bottom line, and never a darker bottom edge. Clearer edges makes
the edge firmer still. A field without an edge, only a fill, is used for a search box and a toolbar filter only,
and always has a sign inside: the magnifier or the chevron.

**F2. Every field shows its state the same way.** Pointed at: the edge darkens. Working in it: the well
turns the section's colour, with a blue edge and a soft blue glow. A mistake: a red edge, a faint red
glow, and the reason under it after an icon.

**F3. Not now and read only are different.** A field that cannot be used now loses its well and keeps a
dashed outline, and its hint says why. A value that can never be changed here is not a field: it is
written as text.

**F4. The label stands above.** 14 px, weight 500. Only a checkbox, a radio button and a switch have their
label on the right. In a list of rows that repeat, such as conditions, the row's leading word (If, and,
or) stands where the label would.

**F5. The hint goes before the field, the mistake after it.** So the hint is read before typing and
nothing covers it. A placeholder is an example of an answer, never the label or the instructions. A
search box, and a field that collects several values, may instead name what to type: "Search 163 fields",
"Add a value".

**F6. A field is as wide as its answer.**

| Width | For |
|---|---|
| 7rem | a count |
| 9rem | a count with its unit |
| 11rem | an amount, a code, a date |
| 20rem | a pick from a list |
| 30rem | a name, a long code, a list the organisation defines |
| the column | a sentence |

At phone width the 20rem and 30rem fields fill the column.

**F7. The unit is inside the field.** "USD" before an amount, "minutes" after a duration. The field points
to it with `aria-describedby`, because a screen reader does not read it.

**F8. Mark the optional fields.** With the word "optional". Not the required ones with a star.

**F9. Check when it helps.** When a person leaves a field; then on every key while its mistake shows; then
everything again on save. Never grey out the save button to say the form is incomplete: pressing it says
what is missing and takes the person to the first. Something not yet filled in is amber, "to do", until
the person tries to save; then it is a mistake, in red.

**F10. Choose the control by the answer.** The table is in `COMPONENTS.md`, "Choosing a control". A
segmented control switches a view at once. Inside a condition or a sentence it may also hold a saved
answer of two or three single words, such as All or Any, Yes or No; it is then built from radio buttons.
`check` finds more than four radio buttons in one group: from five, a dropdown.

**F11. A period is one field.** Its two days are typed or picked in one place, never in two date fields
that can disagree. The periods most people want, such as "Last 7 days", are offered first and take one
press. The calendar shows two months on a wide screen and one on a phone, and the days between are marked.

**F12. A time zone is chosen by a city.** People know where they are, not their offset. Each zone shows a
city, its name and today's offset, and the person's own comes first. Never a list of offsets alone, and
never a time without its zone when people work in more than one.

**F13. Formatted text takes five marks.** Bold, italic, a list, a numbered list and a link, with a mention
in a note. Nothing that changes the product's look: no colour, size, font, heading or underline. What is
pasted keeps its words and only the marks the field offers, and the text stays plain HTML.

## 7. Consistency

**C1. One value, one control.** A value is set in one place on a page. Anywhere else it is shown, it is
text, with a way to the place where it is set. Across the product, each list, count, setting and decision has
one home (R6).

**C2. One solid button.** A page, a dialog and a drawer each have one solid button at most: the thing it is
for. Everything else is outlined. A page's solid button stands in its head, or in the save bar on a form
page. A drawer beside a list may show its own, because it acts on the row.

**C3. Each kind of help has one look.** The line under a section title says what it is for. A hint says how
to answer one field. A note (`s-callout`) says something true that changes what the reader does. A
tooltip names an unlabelled thing. None of them explains how the screen works (W8).

**C4. Sentence case for everything a person reads.** Titles, buttons, tabs, columns, tags, labels. A code
appears only where a person matches or copies it exactly, in mono. A stored value in capitals or with
underscores is shown as words.

**C5. A part has one name.** The same in the menu, the title, the index, the save bar, a message and the
help.

**C6. One set of marks for where a person is.** A green tick is done, a blue disc with its number is here, a
ring with its number is to come, a red mark is a problem. The index, the strip, a path and steps all use
them. A journey line shows where a record went: each station says what it said itself, in a soft mark with its icon,
the one that matters now has a ring and a bold name, and the way already travelled is light blue.

**C7. One size for each kind of thing.** The sizes in section 4. A count has one look, a tile one look
(`s-figure`), a banner one look (`s-callout`), a key one look (`kbd`, and `s-key` for the same key on a
button), a tooltip one look.

**C8. Every control has the states that apply to it, drawn the same way.** At rest, pointed at, focused,
a mistake, not now. Focus is always a 2 px outline in the accent, and the system's highlight in forced
colours; a field also turns its edge blue. Not now is faded for a button-like control and dashed for a
field. A mistake is the red edge.

**C9. A model's work is marked where it is.** Violet, and a word: "AI draft", "Proposed". The mark stays
until a person accepts or changes it.

**C10. The browser's own look never shows.** No default triangle on a disclosure, no number spinner, no
grey select arrow, no blue default checkbox, no dotted focus line. Nor the open list of a dropdown, the
scrollbars, the button and words of a file field, the yellow of a value the browser filled in, the cross in
a search box, or the colour of selected text. Each has the kit's own. What the kit cannot style, it does
not use: the browser's date and time pickers, and `datalist`.

## 8. Condition builders

A list of conditions that decides when something happens: a rule, a filter, an audience.

**B1. One list, one joining word, no numbers.** All or any is chosen once above the list. Each condition
after the first starts with that word. Numbers would make the list look ordered.

**B2. A condition is one control.** What it checks on the top line, the test and the value under it,
in one frame, with a thin line between them.

**B3. The test fits the type.** A number gets at least, at most, more than, less than, is, is not, with its
unit inside. Yes or no gets Yes and No, with no test. A known list gets is one of and is not one of, with
values picked from it.

**B4. Picked, never typed.** What a condition checks comes from a searchable picker grouped by subject,
with the most used first. A person never types a field's code.

**B5. The same actions in the same menu.** Duplicate, Move up, Move down, then Remove, set apart and red,
in the menu at the end of every row. The focus stays on the row's menu button after a move.

**B6. Proposed is marked until a person changes it.** A condition a model proposed carries the Proposed mark
on its top line. Any change takes the mark away.

**B7. Words, builder and code are one rule.** The reading beside the form and the expression view follow the
builder as it changes. Neither is edited on its own.

**B8. No number that was not measured.** A match count appears only after a real test. A change marks it as
old. An unfinished condition is flagged where it is, in the reading, in the index and in the save bar.
Groups inside groups are not drawn unless the stored rule can hold them.

## 9. Kinds of page

A screen is one of seven, each with one order of parts and an example to copy: a list, a record, a decision, a dashboard, a
form, settings, or sign-in. [The example screens](guides/SCREENS.md) show each one and say which to choose. A screen does its
kind's job only (R1). It holds what its kind allows (R2), and is as long as its kind allows (R3).

Every page also has its other states, designed and not left over: loading, empty, nothing matches, error, and not allowed.

## 10. Motion and access

**Motion.** It confirms what a person did: a menu opens, a drawer arrives, a toast leaves the way it came. It takes 120, 180 or 260 ms, eases out, and moves opacity and transform only. Four things may
repeat, and each stops with its reason. With "reduce motion" on there is none. The rules are V1 to V10 in [Movement](guides/MOTION.md).

**Access.** The target is WCAG 2.2, level AA. Every act has a key, everything has a name, the focus can be seen, colour is never alone, and nothing is lost at 320 px or with the text doubled. The rules are in
[For everyone](guides/ACCESS.md), and the [Conformance report](guides/ACR.md) says how far the kit meets the target, criterion by criterion.

## 11. Checks

```bash
npx novus-design-kit check path/to/src    # classes, tokens, icons, literals, solid buttons, labels, words
npx novus-design-kit doctor               # which version, and is the copy still the kit's
```

The checker reads code. It knows every class, token and icon of the kit, and says what to write in place of what it does not know. It cannot see a page: somebody looks at it.

A line it is wrong about carries `novus-ok` in a comment, with the reason. That is a person's decision (K5).

## 12. Before a screen is done

- [ ] It is one of the seven kinds of page, and it has a place in the menu (M2).
- [ ] Its zones stand in the fixed order, and every act stands at the level of what it acts on (P1, P2).
- [ ] It has one solid button, or none, at the outer end of its row (C2, P3).
- [ ] It holds what its kind allows (R2), its first screen holds what P6 asks, and it is as long as R3 allows: `look` finds
  nothing over.
- [ ] Nothing on it explains how it works, and its prose is 80 words at most (W8, W2).
- [ ] Every gap is one of the five and every padding one of the five, set by the parent, and nothing touches (L1 to L3, L11).
- [ ] Every field has its label above, its width, its unit inside and all its states (F1 to F9).
- [ ] Every part has one name, and every help has its one look (C3, C5).
- [ ] Every text is as short as the list allows, and `check` finds nothing (W2).
- [ ] It is right in light and dark, with soft and clearer edges, at 1440 and 390 px wide.
- [ ] Loading, empty, nothing matches, error and not allowed are designed.
- [ ] What cannot be undone is confirmed, and everything else can be undone (U3).
- [ ] It works from the keyboard, and the touch targets are 44 px.
- [ ] `npx novus-design-kit check <paths>` finds nothing.
- [ ] You looked at it. A passing check is not a design review.

## 13. Which system is which

| | This one, 1.x | The old one, 0.x |
|---|---|---|
| Typeface | Geist and Geist Mono | Carlito |
| Package | `novus-design-kit@1` | `novus-design-kit@0` |
| Address | `ui-kit.novustech.dev` | `ui-kit.novustech.dev/v0/` |
| Tokens look like | `--surface`, `--field-edge`, `--gap-field` | `--doc-*`, `--logo-*` |
| Class names look like | `s-btn`, `s-logo`, `d-page` | `btn--primary`, `modal__foot`, `vlogo` |

This one is for screens, documents, slides, letters and emails. Never take a value, a token, a font or a component from the old one into any of them. `check` finds the old one's typeface, tokens, class names
and paths in a product. [Move from the old kit](guides/MOVE.md) says what replaces each of its parts.
