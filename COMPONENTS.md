# Components

Version 1.15, 27 December 2026. Each component has one job, one markup and one look. Copy the markup as it stands, then change the
words and the values. The web site (`python3 build_site.py`, then `site/index.html`) draws every example here. The rules are in
`DESIGN-LANGUAGE.md` and `guides/`, and a code such as F6 or L3 points to one of them. Whole screens are in `templates/`.

An inline `style` in an example is only there to fit this page, and is never part of the component: leave it out.

If nothing here fits, combine what is here before you invent. If that fails too, add the component to `components.css` or
`patterns.css` and to this file first, and then use it.

An icon is `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#bell"/></svg>`, where `/design/` is the folder the
product serves the kit from. The names are in `icons/names.tsv`. It is 18 px on its own, 16 px inside a field or a menu row, 14 px inside a
token, and no icon where the word is enough (I3).

`kit.js` gives the components their behaviour in a product without a framework: an attribute that begins with `data-` in an example is one it
reads. A product in React, Vue or Svelte does the same in its own code and leaves the file out. `fields.js` does the same for formatted text,
mentions and time zones, and `filters.js` for a filter bar that narrows what is already on the page. Each is loaded after `kit.js`
only on a page that has one of them.

## 1. Page

### Page head

Every page starts with one. The title is one or two words and matches the menu. The subtitle is one
line, and only where the title does not already say it. The page's one solid button stands here,
except on a form page, where it stands in the save bar.

```html
<div class="s-pg-head">
  <div class="s-pg-head-main">
    <div class="s-h1-row"><h1 class="s-h1">Alerts</h1></div>
    <div class="s-subtitle">Requests the rules or the model flagged</div>
  </div>
  <div class="s-pg-actions">
    <button class="s-btn s-btn3" type="button">Export</button>
    <button class="s-btn" type="button">Create rule</button>
  </div>
</div>
```

- Do not write a paragraph under the title. How a page works belongs in its help, one press away.
- Do not put a second solid button on the page (C2).

### Way back

The pages above this one, over the title, on a page that stands under another. Each step is a page that exists, in the words of its title. It does not
repeat the page's own name, because the title says it. On a phone only the nearest page is left, with an arrow back.

```html
<div class="s-pg-head"><div class="s-pg-head-main">
  <nav class="s-crumbs" aria-label="Back to"><ol><li><a href="#">Teams</a></li><li><a href="#">Field sales, North office</a></li></ol></nav>
  <div class="s-h1-row"><h1 class="s-h1">Terminal KDY-04</h1><span class="s-tag s-tag--good">Working</span></div>
</div></div>
```

- A page in the menu has none. A family of the menu is never a step, because it has no page (M17).
- Two steps, three at most, on one line. A step wider than 320 px, or one that does not fit, is cut with three dots (M18).
- The link back carries the list's filters, order and page, so it does what Back would do (M19).

### Section

A white sheet on the tinted page. The ground separates it, so it has no drawn frame, and nothing
inside it is framed again. Its title says what it holds, and its own actions sit on the title's line.

```html
<section class="s-card">
  <header>
    <div class="s-card-head"><h2>Linked suppliers</h2>
      <div class="s-card-meta"><span class="s-count">4</span></div></div>
    <div class="s-card-acts"><button class="s-btn s-btn3" type="button">Add supplier</button></div>
  </header>
  <div class="s-pad">Content sits 24 px from the edge.</div>
</section>
```

- Stack sections in `<div class="s-view">`, or in any plain `<div>` inside it. Both keep them 24 px
  apart, so never set a margin between two sections.
- Put a table straight inside the section, without `s-pad`. The table carries its own inset.
- Do not put a section inside a section to make a group. Use a group heading (`s-group`).
- A label that names a part of a section is `s-lbl`. The parent's gap stands it off what is above.

### Section that says what it is for

In a form, each section opens the same way: its title, one line under it that says what it is for,
then its content 24 px below (L7). The body is a stack, so its fields and blocks are 24 px apart.

```html
<section class="s-card">
  <header class="s-head2">
    <div class="s-head2-row"><h2>Scoring</h2><button class="s-btn s-btn3" type="button">Reset</button></div>
    <p class="s-card-desc">What the rule does to a request it fires on.</p>
  </header>
  <div class="s-card-body">
    <div class="s-field">
      <div class="s-field-q"><label for="sc-pts">Points</label><p class="s-hint" id="sc-pts-h">Added to the score, 0 to 1,000.</p></div>
      <div class="s-ctl s-w-unit"><input id="sc-pts" class="s-num" value="300" aria-describedby="sc-pts-h sc-pts-u"><span class="s-ctl-ad" id="sc-pts-u">points</span></div>
    </div>
  </div>
</section>
```

- The line under the title says what the section is for. It never explains how to use it (C3).
- A section that holds a list, a popover or a picker lets it out: the sheet never cuts a list that
  opened inside it. This happens by itself.

### Layout

Five parts carry every gap on a page, so a component never needs a margin (L2). `--gap` on
`s-stack` and `s-cluster` picks the step: `s-stack--tight` (8), `s-stack--peer` (12),
`s-stack--group` (48); a stack is 24 by default and a cluster 12.

| Part | What it is | Use it for |
|---|---|---|
| `s-stack` | a column with one gap | every list of blocks |
| `s-cluster` | a row that wraps, with one gap | buttons, tags, a label beside its control |
| `s-form` | the form's column: one field per row, 24 apart, at most 46rem wide | a form |
| `s-pair` | two short fields on one row, sharing the row's lines | category and type, from and to (L5) |
| `s-group` | fields under a small heading, inside a section | groups 48 apart: put them in `s-stack--group` |
| `s-toolbar` | a row of compact controls, 12 apart, 36 px tall | the actions above a table, inside a section |

```html
<section class="s-card"><div class="s-card-body">
  <div class="s-stack s-stack--group">
    <div class="s-group">
      <h3 class="s-group-h">Where it applies</h3>
      <div class="s-pair">
        <div class="s-field"><label for="ly-cat">Category</label><select class="s-select" id="ly-cat"><option>Purchases</option></select></div>
        <div class="s-field"><label for="ly-ev">Event type</label><select class="s-select" id="ly-ev"><option>New request</option></select></div>
      </div>
    </div>
    <div class="s-group">
      <h3 class="s-group-h">Who is told</h3>
      <label class="s-check"><input class="s-box" type="checkbox" checked><span class="s-check-t">Tell the team</span></label>
      <div class="s-cluster"><button class="s-btn s-btn3" type="button">Run the test</button><button class="s-btn s-btn3" type="button">Clear the result</button></div>
    </div>
  </div>
</div></section>
```

- Measure a gap from what you see to what you see (L1). A target that is bigger than its shape
  reaches out invisibly and never pushes its neighbours away (L3).
- `margin-left: auto` to push the last item of a row to its end is placement, not space, and is fine.

### Columns

`s-grid` with `s-g2`, `s-g3` or `s-g4` for equal columns, `s-split` for a main column and a side one.
They are 24 px apart and fold by themselves when the page is narrow.

```html
<div class="s-grid s-g2">
  <section class="s-card"><header><div class="s-card-head"><h2>Alerts by day</h2></div></header><div class="s-pad">A chart</div></section>
  <section class="s-card"><header><div class="s-card-head"><h2>Cases by queue</h2></div></header><div class="s-pad">A chart</div></section>
</div>
```

### Settings rows

One row for each setting: its name and what it does on the left, its control on the right. Under 640 px a field goes under its name, and a switch stays
at the right.

```html
<section class="s-card">
  <header class="s-head2"><div class="s-head2-row"><h2>Sign-in</h2></div></header>
  <div class="s-set">
    <div class="s-set-i"><div class="s-set-q"><label for="st-1">Sign out after no activity</label><p class="s-hint" id="st-1h">A person is warned two minutes before.</p></div><div class="s-set-a"><div class="s-ctl s-w-unit"><input class="s-num" id="st-1" value="15" inputmode="numeric" aria-describedby="st-1h st-1u"><span class="s-ctl-ad" id="st-1u">minutes</span></div></div></div>
    <div class="s-set-i"><div class="s-set-q"><b id="st-2">Second person above a limit</b><p class="s-hint">Off means one approver can approve any amount.</p></div><div class="s-set-a"><label class="s-switch"><input type="checkbox" role="switch" checked aria-labelledby="st-2"></label></div></div>
  </div>
</section>
```

- The page saves in one way: each control at once, or one bar for all. Never both.

### Figures

At most four, each a number somebody acts on, with a way to the list behind it. The note says what
the number is compared with.

```html
<div class="s-figures">
  <div class="s-figure"><a class="s-figure-a" href="#"><span class="s-figure-v">128</span><span class="s-figure-k"><span class="s-figure-i"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#inbox"/></svg></span>Open requests</span><span class="s-figure-n">14 past their deadline</span></a></div>
  <div class="s-figure"><a class="s-figure-a" href="#"><span class="s-figure-v">36</span><span class="s-figure-k"><span class="s-figure-i"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#check"/></svg></span>Waiting for approval</span><span class="s-figure-n">5 with nobody yet</span></a></div>
  <div class="s-figure"><span class="s-figure-v">USD 42.3K</span><span class="s-figure-k"><span class="s-figure-i"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#cash"/></svg></span>Value waiting</span><span class="s-figure-n">today</span></div>
</div>
```

- Do not show a figure nobody acts on, and do not colour its number to decorate it.
- `s-figure-i` puts what the figure counts as an icon on light blue before its name. Every figure in a row has one, or none has.
- Above a list, counts of work that filter it are [filter cards](#filter-cards), not figures.

## 2. Actions

### Button

Two looks. Solid is the one thing this page is for. Outlined is everything else, the assistant's
and the test's too: it has the field's soft edge and lift, and its bold label is what says it is a
button. Both are 40 px tall, 44 px on touch, and 36 px inside a table or a toolbar, which happens by
itself.

```html
<div class="s-cluster">
  <button class="s-btn" type="button">Assign to me</button>
  <button class="s-btn s-btn3" type="button">Export</button>
  <button class="s-btn s-btn3" type="button" disabled>Export</button>
  <button class="s-btn s-btn--danger" type="button">Delete rule</button>
</div>
```

- The label is a verb and its object: "Assign to me", "Save rule". Not "Submit", "OK" or "Yes".
- The red button appears only in the dialog that confirms the act. On the page the same act is an
  outlined button.
- A disabled button needs a reason somebody can read near it. If there is none, hide the button.
  The save button is never disabled to say a form is incomplete: pressing it shows what is missing (F9).
- While its act is running, the button says what it is doing ("Saving") and carries
  `aria-busy="true"`, which shows a small spinner and stops a second press.
- A link goes somewhere and a button does something. Use `<a>` and `<button>` that way (M21).

### Split button

The usual act, and the other ways to do it behind the chevron. Only when one way is right nine times in ten.

```html
<div class="s-btns">
  <button class="s-btn" type="button">Approve</button>
  <button class="s-btn" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Other ways to approve"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-down"/></svg></button>
</div>
```

- The menu behind it is a [menu of actions](#menu-of-actions). If the ways are equal, use two buttons.

### Add one more

The one button without a frame. It adds one more of the rows above it, so it stands where the new
row will appear: under them, on their left edge (L10). Blue words and a plus.

```html
<button class="s-add" type="button"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#plus"/></svg><span>Add condition</span></button>
```

- Use it only for a list that grows in place: conditions, values, people on a project. Anything else
  is an outlined button.

### Icon button

For an act everybody knows from its picture: close, menu, search, more. It always carries
`aria-label`. It is 40 px, 44 px on touch, and 36 px in a toolbar or a table row.

```html
<button class="s-icbtn" type="button" aria-label="Close"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button>
```

### Menu of actions

When a row or a page has more than two secondary acts, the rest go in one menu. Put `hidden` on
`s-more-menu` while it is closed, and keep `aria-expanded` on the button true to what is shown. An act
that removes something comes last, after a line, in red.

```html
<div class="s-more">
  <button class="s-btn s-btn3" type="button" aria-haspopup="menu" aria-expanded="true">More</button>
  <div class="s-more-menu" role="menu">
    <button class="s-more-i" type="button" role="menuitem"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#copy"/></svg>Duplicate</button>
    <button class="s-more-i" type="button" role="menuitem"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#arrow-up"/></svg>Move up</button>
    <button class="s-more-i" type="button" role="menuitem"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#arrow-down"/></svg>Move down</button>
    <hr class="s-more-sep">
    <button class="s-more-i s-more-i--danger" type="button" role="menuitem"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#trash"/></svg>Remove</button>
  </div>
</div>
```

- The arrows move through the items, Home and End go to the first and the last, Escape closes the
  menu and gives the focus back to its button. With `kit.js`: `data-pop` on the button names the menu's id.
- An item that is on or off is `role="menuitemcheckbox"` with `aria-checked`, and shows a tick, such as the columns of a list.
- The menu opens toward the room, not off it. Near the fold it turns above its button (`s-up`); near
  the edge of the window it aligns to the other side (`s-in`); taller than the room, it is capped
  and scrolled. A product that opens it measures it once it is shown and sets the class.

## 3. Fields

### Choosing a control

Choose the control by the answer (F10).

| The answer | The control |
|---|---|
| One line of text | Text field |
| Several lines | Long text, which grows as it is written |
| Several lines with bold, lists or links | Formatted text |
| A number, an amount or a duration | Number field, with its unit inside |
| One of two to four short answers | Radio buttons |
| One of two to four, each needing a sentence | Choice cards |
| One of five or more, or a list the organisation defines | Dropdown |
| One file, or a few, as part of a form | File field |
| Many files, or files as the page's main act | File drop |
| A colour others will see, chosen by an admin | Colour picker: a few swatches, and its code |
| One of many, or one that can be new | Combobox: type to narrow, a description on each |
| Several from a list | Checkboxes up to about six; values in a field beyond that |
| On or off, saved with the form | Checkbox |
| On or off, acting at once | Switch |
| A view or a mode, switched at once | Segmented control |
| A date | Date, which can be typed or picked |
| A period of time | Date range: a ready period, such as "Last 7 days", or two dates in one field |
| A time zone | Time zone: a combobox of cities, the person's own first |

### Field

A field is a soft frame (F1): a white well, one even 1 px edge of 3:1 the same all round, a 1 px lift
under it, 40 px tall on a desktop and 44 px on touch. Its question stands above it: the label, and
the hint between the label and the control, so it is read before typing and nothing covers it. The
error stands under the control and says what to change (F4, F5).

```html
<div class="s-form">
  <div class="s-field">
    <div class="s-field-q"><label for="f-name">Rule name</label><p class="s-hint" id="f-name-h">Reviewers see this on every request the rule flags.</p></div>
    <input class="s-input s-w-l" id="f-name" placeholder="Large order from a new supplier" aria-describedby="f-name-h">
  </div>
  <div class="s-field s-field--error">
    <label for="f-limit">Limit</label>
    <div class="s-ctl s-w-s"><span class="s-ctl-ad" id="f-limit-u">USD</span><input id="f-limit" class="s-num" value="-500" aria-invalid="true" aria-describedby="f-limit-u f-limit-e"></div>
    <p class="s-field__error" id="f-limit-e"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#alert"/></svg><span>Enter an amount above zero.</span></p>
  </div>
  <div class="s-field">
    <label for="f-code">Reason code <span class="s-optional">optional</span></label>
    <input class="s-input s-mono s-w-s" id="f-code" placeholder="NEW_SUPPLIER_01">
  </div>
</div>
```

States, the same on every control (F2, F3, C8):

| State | How it looks |
|---|---|
| At rest | white well, light edge, 1 px lift |
| Pointed at | the edge darkens |
| Working in it | the well turns the section's colour, a blue edge and a soft blue glow |
| A mistake | a red edge, a faint red glow, and the reason under it after an icon |
| Not now (`disabled`) | the well goes: a dashed outline is left, and the hint says why |
| Read only | it is not a field: write the value as text (`s-value`) |

Widths: a field is as wide as its answer (F6). The field fills its column unless it carries one of
these, on the control or on the whole `s-field`.

| Class | Width | For |
|---|---|---|
| `s-w-xs` | 7rem | a count |
| `s-w-unit` | 9rem | a count with its unit |
| `s-w-s` | 11rem | an amount, a code, a date |
| `s-w-m` | 20rem | a pick from a list |
| `s-w-l` | 30rem | a name, a long code, a list the organisation defines |
| `s-w-full` | the column | a sentence |

- Never use the placeholder as the label or the instructions. It is an example and it disappears.
- Mark the optional fields with "optional", not the required ones with a star (F8).
- Check when the person leaves the field, then on every key while its error shows, and everything
  again on save (F9). `kit.js` does it for a dialog or a form with a button that has `data-check`: see
  Checking below.
- A code a person copies or matches is in mono (`s-mono`). Everything else is in the body face.
- At phone width the 20rem and 30rem fields fill the column.

### Checking a form

The save button of a dialog or a form says `data-check` (F9). Pressing it looks at every field inside:
one that is `required` and empty, shorter than its `minlength`, or not what its `type` or `pattern`
asks for, gets `aria-invalid`, the red edge and its own sentence, and the first of them takes the
focus. The sentence is written ahead, hidden, with the field's id and `-e`. While a mistake shows,
each key checks the field again; a field left with something in it is checked then.

```html
<dialog class="s-dialog" id="name" aria-labelledby="name-h">
  <div class="s-dialog-head"><h2 id="name-h">Change your name</h2><button class="s-icbtn" type="button" data-close aria-label="Close"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></div>
  <div class="s-field">
    <label for="nm">Name</label>
    <input class="s-input" id="nm" value="Alex Morgan" autocomplete="name" required>
    <p class="s-field__error" id="nm-e" hidden><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#alert"/></svg><span>Enter your name.</span></p>
  </div>
  <div class="s-dialog-foot"><button class="s-btn s-btn3" type="button" data-close>Cancel</button><button class="s-btn" type="button" data-check data-close data-toast="Name changed">Save</button></div>
</dialog>
<p>Name: <span data-from="nm">Alex Morgan</span></p>
```

- With nothing wrong, the dialog closes, and the toast in `data-toast` says what was done.
- An element with `data-from` and a field's id shows the field's new value once it is saved.
- A dialog left without saving, by Cancel, Escape or a press beside it, forgets what was typed.
- Write each sentence for its field: what to type, not that it is wrong (W7). A field with no
  sentence is still marked, but a screen reader then hears only that it is wrong.
- The product checks again on its server, and shows what the server found the same way.

### Number with its unit

The unit is inside the field, so a person types the number only (F7). The field points to the unit
with `aria-describedby`, because a screen reader does not read it.

```html
<div class="s-cluster">
  <div class="s-ctl s-w-s"><span class="s-ctl-ad" id="n-amt-u">USD</span><input class="s-num" value="5,000" aria-label="Amount" aria-describedby="n-amt-u"></div>
  <div class="s-ctl s-w-unit"><input class="s-num" value="300" aria-label="Points" aria-describedby="n-pts-u"><span class="s-ctl-ad" id="n-pts-u">points</span></div>
  <div class="s-ctl s-w-unit"><input class="s-num" value="15" aria-label="Window" aria-describedby="n-min-u"><span class="s-ctl-ad" id="n-min-u">minutes</span></div>
</div>
```

- No number spinner (C10): use `type="number"` only inside `s-ctl`, which hides it, or a text input
  with `inputmode="decimal"`.

### Date

A date can always be typed, and a button at the end of the field opens the month. People who know the date type it. People who think "next Friday" press.
What is typed as "14 3 2026" or "14/03/26" is written back as "14 Mar 2026", and in another language as that language writes it (W16).

```html
<div class="s-field s-w-m">
  <div class="s-field-q"><label for="f-from">From</label><p class="s-hint" id="f-from-h">Day, month, year: 14 03 2026</p></div>
  <div class="s-date">
    <div class="s-ctl"><input id="f-from" autocomplete="off" aria-describedby="f-from-h"><button class="s-ctl-btn" type="button" data-pop="f-from-cal" aria-expanded="false" aria-label="Choose the date"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#calendar"/></svg></button></div>
    <div class="s-cal" id="f-from-cal" role="dialog" aria-label="From" data-min="1 Jan 2026" hidden></div>
  </div>
</div>
```

- `kit.js` draws the month in the page's language. `data-min` and `data-max` close the days outside them. The week starts on the
  language's first day: Monday in English (W16).
- The arrows move by a day and a week, Page Up and Page Down by a month, Home and End to the ends of the week, Enter picks, Escape closes.
  In right to left the left arrow is the next day (Y12).
- A screen reader hears the month open as a dialog named by the field, each day with its weekday, "Friday, 1 January 2027", the
  day chosen with "selected", today as the current date, and the month's name when Page Down turns it. Enter puts the date in the
  field and the focus back on it; Escape gives the focus back to the button.
- A date of birth, or any date years away, has no month to press: leave the button out.
- A period of time is a [date range](#date-range), never two date fields (F11). In the filter bar it is a choice of periods, such as "Last 7 days", and "Other dates" opens a date range.
- The browser's own date control is not used, because its look cannot be made the kit's (C10).

### Date range

A period is one field (F11). Most periods people want have a name, so the ready periods come first, beside the months. Other
periods are typed, "1 12 2026 to 31 12 2026", or picked on two months, one on a phone: the first press picks the first day, the
second the last. What is typed is written back as "1 Dec 2026 to 31 Dec 2026", as W11 writes a range.

```html
<div class="s-field s-w-m">
  <div class="s-field-q"><label for="dr-1">Period</label><p class="s-hint" id="dr-1-h">Day, month, year: 1 12 2026 to 31 12 2026</p></div>
  <div class="s-date">
    <div class="s-ctl"><input id="dr-1" autocomplete="off" aria-describedby="dr-1-h" value="1 Dec 2026 to 31 Dec 2026" data-from="2026-12-01" data-to="2026-12-31"><button class="s-ctl-btn" type="button" data-pop="dr-1-cal" aria-expanded="false" aria-label="Choose the dates"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#calendar"/></svg></button></div>
    <div class="s-cal s-cal--range" id="dr-1-cal" role="dialog" aria-label="Period" hidden>
      <div class="s-cal-q" role="group" aria-label="Ready periods">
        <button class="s-more-i" type="button" data-period="1">Today</button>
        <button class="s-more-i" type="button" data-period="7">Last 7 days</button>
        <button class="s-more-i" type="button" data-period="30">Last 30 days</button>
        <button class="s-more-i" type="button" data-period="month">This month</button>
        <button class="s-more-i" type="button" data-period="last-month">Last month</button>
      </div>
    </div>
  </div>
</div>
```

- It is the [Date](#date) with `s-cal--range` on its month. `kit.js` draws the months beside the ready periods, and one month under them
  where the page is narrower than 40rem.
- `data-period` is a number of days up to today (`1` is today), `month` for this month so far, or `last-month`. A product may leave the
  ready periods out, or write its own words for them.
- The keys are the W3C's for a date picker dialog: the arrows move by a day and a week, Home and End to the ends of the week, Page Up and
  Page Down by a month and with Shift by a year, Enter or Space picks, Escape closes and keeps the old period. Tab goes from the ready
  periods to the months.
- Between the two presses, the days up to the one in focus or under the pointer show as a band, and a line under the months says
  which day to choose.
- The field holds the two days in `data-from` and `data-to`, as `2026-12-01`, and sends `input` and `change`. A typed period the kit cannot
  read leaves them out: say so under the field (F9). `data-min` and `data-max` close the days outside them, as on a date.
- A period that runs into the future, such as leave, has ready periods of its own words, or none.

### Amount

Money is typed as plain digits and shown with commas when the person leaves the field. The currency stands inside the field, before the number, as its three letters (W11).

```html
<div class="s-field s-w-m">
  <div class="s-field-q"><label for="am-1">Amount</label><p class="s-hint" id="am-1h">At most USD 5,000 without a second person.</p></div>
  <div class="s-ctl"><span class="s-ctl-ad" id="am-1u">USD</span><input class="s-num" id="am-1" inputmode="decimal" autocomplete="off" value="1,250.00" aria-describedby="am-1u am-1h"></div>
</div>
```

- It takes what people paste: "USD 1 250", "1,250.00" and "1250" are the same amount. It never rounds.
- If the currency can be chosen, the dropdown stands before the amount as its own field, in an `s-pair`.

### Time, phone and other short formats

A short format is one field with an example in its hint. It is not split into boxes, and the product puts in the spaces.

```html
<div class="s-form">
  <div class="s-field s-w-s"><div class="s-field-q"><label for="tm-1">Cut-off time</label><p class="s-hint" id="tm-1h">24 hours: 16:30</p></div><input class="s-input" id="tm-1" inputmode="numeric" value="16:30" aria-describedby="tm-1h"></div>
  <div class="s-field s-w-m"><div class="s-field-q"><label for="ph-1">Mobile number</label><p class="s-hint" id="ph-1h">With or without the country code</p></div><div class="s-ctl"><span class="s-ctl-ad">+44</span><input id="ph-1" type="tel" autocomplete="tel-national" value="20 7946 0134" aria-describedby="ph-1h"></div></div>
  <div class="s-pair">
    <div class="s-field"><label for="fr-1">Opens at</label><input class="s-input" id="fr-1" inputmode="numeric" value="08:00"></div>
    <div class="s-field"><label for="to-1">Closes at</label><input class="s-input" id="to-1" inputmode="numeric" value="17:30"></div>
  </div>
</div>
```

- A code sent by message is one field of the length of the code (`s-otp`), never six boxes.
- Two dates that make a period are one [date range](#date-range), not a pair of fields (F11). A time whose zone matters says it, and the zone
  is chosen in a [time zone](#time-zone) field.

### Slider

A number people choose by feel, between two ends they know, such as a threshold they watch a result for. If the exact number matters, it is a field.

```html narrow
<div class="s-field"><label for="rg-1">Flag over this score</label>
  <div class="s-range"><input id="rg-1" type="range" min="0" max="100" value="70"><output for="rg-1">70</output></div></div>
```

- The number always stands beside it. `data-unit` adds what it is a number of. The arrows move it by one step.

### Value edited in place

One value on a record that people change often. Pressing it turns it into its field, with Save and Cancel beside it. Enter saves, Escape puts the old value back.

```html
<div class="s-cluster">
  <button class="s-edit" type="button" aria-label="Change the owner, Alex Morgan">Alex Morgan<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#edit"/></svg></button>
  <div class="s-cluster s-cluster--tight"><input class="s-input s-w-m" aria-label="Owner" value="Alex Morgan"><button class="s-btn s-btn3" type="button">Save</button><button class="s-btn s-btn3" type="button">Cancel</button></div>
</div>
```

- For one value at a time. Three or more on one record are an Edit page, and anything a second person must approve is never edited in place (U4).

In a table, a value people change in passing, such as the owner of each request, is edited in its cell. Enter or F2 opens its field,
Enter saves, Escape puts the old value back, and Tab saves and opens the next value in the table. Leaving the field saves it too. What
became of it stands under it, in words (U19).

```html
<section class="s-card"><div class="s-scroll"><table class="s-tbl" id="ve-requests">
  <thead><tr><th>Request</th><th>Owner</th><th class="s-num">Limit, USD</th></tr></thead>
  <tbody>
    <tr><td><a href="#">REQ-1061</a></td><td data-label="Owner"><button class="s-edit" type="button" data-edit="Owner of REQ-1061" aria-label="Change the owner of REQ-1061, Priya Shah">Priya Shah<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#edit"/></svg></button></td><td class="s-num" data-label="Limit, USD"><button class="s-edit" type="button" data-edit="Limit in USD of REQ-1061" data-required data-error="Enter a limit in USD." aria-label="Change the limit of REQ-1061, 5,000.00">5,000.00<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#edit"/></svg></button></td></tr>
    <tr><td><a href="#">REQ-1062</a></td><td data-label="Owner"><button class="s-edit" type="button" data-edit="Owner of REQ-1062" aria-label="Change the owner of REQ-1062, Daniel Ruiz">Daniel Ruiz<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#edit"/></svg></button></td><td class="s-num" data-label="Limit, USD"><button class="s-edit" type="button" data-edit="Limit in USD of REQ-1062" data-required data-error="Enter a limit in USD." aria-label="Change the limit of REQ-1062, 2,500.00">2,500.00<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#edit"/></svg></button></td></tr>
    <tr><td><a href="#">REQ-1063</a></td><td data-label="Owner"><button class="s-edit" type="button" data-edit="Owner of REQ-1063" aria-label="Change the owner of REQ-1063, Mei Chen">Mei Chen<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#edit"/></svg></button></td><td class="s-num" data-label="Limit, USD"><button class="s-edit" type="button" data-edit="Limit in USD of REQ-1063" data-required data-error="Enter a limit in USD." aria-label="Change the limit of REQ-1063, 750.00">750.00<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#edit"/></svg></button></td></tr>
  </tbody>
</table></div></section>
```

- `data-edit` names the field for a screen reader: "Owner of REQ-1061". The button's `aria-label` ends with the value, after a comma, and
  `tables.js` keeps it true.
- `data-required` refuses an empty value with the words in `data-error`, under the field, which keeps its red edge until it is right.
  A listener may set `detail.value` to the way the product writes it, such as 4,200.00 for 4200.
- The product hears `novus:edit` on the button, with `detail.value` and `detail.before`. `detail.wait(promise)` says Saving while it runs,
  then Saved. A promise refused with words shows them under the value, and the next press opens the field with what was typed (U2).
- Saved goes after 4 seconds. Saving, Saved and a refusal are said to a screen reader as they come (Y8).
- Only for a value one person decides. On a phone the row is a card, and the value is edited where it stands in it.

### Dropdown

Five or more fixed answers, or a list the organisation defines. For two to four, show them as radio
buttons or choice cards. Write a plain `select`: `kit.js` draws the field and the list in the kit's look,
the same in every browser and on every device, and the select stays in the form (C10).

```html
<div class="s-field s-w-m">
  <div class="s-field-q"><label for="f-team">Team</label><p class="s-hint" id="f-team-h">The team that answers the request.</p></div>
  <select class="s-select" id="f-team" aria-describedby="f-team-h">
    <optgroup label="Operations">
      <option>Facilities</option>
      <option selected>Service desk</option>
      <option data-hint="Requests over the limit">Finance approvals</option>
    </optgroup>
    <optgroup label="Product">
      <option>Design</option>
      <option>Engineering</option>
      <option disabled>Research, closed until March</option>
    </optgroup>
  </select>
</div>
```

- The list opens under its field, or above it when there is more room there, and is never cut by the
  section it stands in. The chosen answer has a tick as well as its tint.
- The keys are the W3C's for a dropdown: Enter, Space or the arrows open it; the arrows, Home, End,
  Page Up and Page Down move; Enter picks; Escape closes and keeps the old answer; Tab picks and goes on.
  Letters jump to the answer that starts with them.
- `data-hint` on an option adds a line under it. `optgroup` heads a group, and `disabled` shows an
  answer that cannot be picked now.
- The select stays the truth. The form sends it, `change` fires on it, and a value set by a script or a
  framework is shown at once. A select with `data-native` keeps the browser's own list, for a page that
  must work without the script.
- Over about fifteen answers, or when people know what they want by name, it is a combobox.

### Combobox

A long list, or one that takes a new value: type to narrow, a description on each answer. The list
is the kit's, under the field, as a dropdown's is. The first example shows it open, as a picture; the
second is a working one.

```html
<div class="s-field s-w-l">
  <label for="cb-cc">Cost centre</label>
  <div class="s-combo">
    <div class="s-ctl"><input id="cb-cc" role="combobox" aria-expanded="true" aria-controls="cb-cc-l" aria-autocomplete="list" value="Field"></div>
    <ul class="s-listbox is-static" id="cb-cc-l" role="listbox">
      <li class="s-opt is-active" role="option" aria-selected="false"><span class="s-opt-t">Field sales</span><span class="s-opt-c">CC-250</span><span class="s-opt-k">Yours</span></li>
      <li class="s-opt" role="option" aria-selected="false"><span class="s-opt-t">Field service</span><span class="s-opt-c">CC-240</span></li>
      <li class="s-opt s-opt-new" role="option" aria-selected="false"><span class="s-opt-t">Create "Field" as a new cost centre</span></li>
    </ul>
  </div>
</div>
```

```html
<div class="s-field s-w-l">
  <label for="cb-live">Cost centre</label>
  <div class="s-combo">
    <div class="s-ctl"><input id="cb-live" role="combobox" aria-expanded="false" aria-controls="cb-live-l" aria-autocomplete="list"></div>
    <ul class="s-listbox" id="cb-live-l" role="listbox" hidden>
      <li class="s-opt" role="option" aria-selected="false" data-value="CC-110"><span class="s-opt-t">Facilities</span><span class="s-opt-c">CC-110</span></li>
      <li class="s-opt" role="option" aria-selected="false" data-value="CC-250"><span class="s-opt-t">Field sales</span><span class="s-opt-c">CC-250</span></li>
      <li class="s-opt" role="option" aria-selected="false" data-value="CC-240"><span class="s-opt-t">Field service</span><span class="s-opt-c">CC-240</span></li>
      <li class="s-opt" role="option" aria-selected="false" data-value="CC-310"><span class="s-opt-t">Finance</span><span class="s-opt-c">CC-310</span></li>
      <li class="s-opt" role="option" aria-selected="false" data-value="CC-420"><span class="s-opt-t">People</span><span class="s-opt-c">CC-420</span></li>
      <li class="s-opt" role="option" aria-selected="false" data-value="CC-510"><span class="s-opt-t">Service desk</span><span class="s-opt-c">CC-510</span></li>
      <li class="s-opt s-opt-new" role="option" aria-selected="false" data-new="Create &quot;{}&quot; as a new cost centre"><span class="s-opt-t"></span></li>
    </ul>
  </div>
</div>
```

- Keys, the W3C's for an editable combobox with a list: Down and Up open the list and move through
  it, Alt with Down opens it where it is, Enter picks, Escape closes, Tab leaves. Letters are typed.
- kit.js narrows the list to the answers that hold what is typed, in their name or their code. A
  product that asks its server instead puts `data-filter="none"` on `s-combo`, fills the list as the
  words change, and the kit still opens it, moves through it and picks.
- The answer picked is written in the field and its `data-value` in the field's `data-value`; the
  field sends `input` and `change`. A new value leaves `data-value` empty.
- `s-opt-new`, with `{}` in its `data-new` for the words, shows while what is typed matches no answer.
- Once typing stops, a screen reader hears how many answers are left, "3 results" or "No results", and then each answer the arrows
  reach, with its place in the list (Y8). A product that fills the list from its server says the count with
  `NovusKit.announce(words)` when the answers arrive.
- Write the list with `hidden`, so it never shows before the script. `is-static` is for this page only.
- `data-own` on `s-combo` leaves the field to the product's own script.

### Time zone

A combobox of time zones, each by a city people know, its name and today's offset, with the person's own first (F12). Type a city, a
zone's name or an offset such as "+5:30" to narrow it. The offset of the zone picked stands inside the field.

```html
<div class="s-field s-w-l">
  <div class="s-field-q"><label for="tz-1">Time zone</label><p class="s-hint" id="tz-1-h">Times in the product are shown in this zone.</p></div>
  <div class="s-combo" data-zones>
    <div class="s-ctl"><input id="tz-1" role="combobox" aria-expanded="false" aria-controls="tz-1-l" aria-autocomplete="list" aria-describedby="tz-1-h tz-1-u" value="UTC" data-value="UTC"><span class="s-ctl-ad" id="tz-1-u">UTC+0</span></div>
    <ul class="s-listbox" id="tz-1-l" role="listbox" hidden>
      <li class="s-opt" role="option" aria-selected="true" data-value="UTC" data-offset="UTC+0"><span class="s-opt-t">UTC</span><span class="s-opt-d">Coordinated Universal Time</span><span class="s-opt-k">UTC+0</span></li>
      <li class="s-opt" role="option" aria-selected="false" data-value="America/New_York" data-offset="UTC-5"><span class="s-opt-t">New York</span><span class="s-opt-d">Eastern Time</span><span class="s-opt-k">UTC-5</span></li>
      <li class="s-opt" role="option" aria-selected="false" data-value="Europe/Paris" data-offset="UTC+1"><span class="s-opt-t">Paris</span><span class="s-opt-d">Central European Time</span><span class="s-opt-k">UTC+1</span></li>
      <li class="s-opt" role="option" aria-selected="false" data-value="Asia/Singapore" data-offset="UTC+8"><span class="s-opt-t">Singapore</span><span class="s-opt-d">Singapore Standard Time</span><span class="s-opt-k">UTC+8</span></li>
      <li class="s-opt" role="option" aria-selected="false" data-value="Australia/Sydney" data-offset="UTC+11"><span class="s-opt-t">Sydney</span><span class="s-opt-d">Eastern Australia Time</span><span class="s-opt-k">UTC+11</span></li>
    </ul>
  </div>
</div>
```

- It is the [Combobox](#combobox), with its keys, and `data-zones` on `s-combo`. `fields.js` fills the list the first time the field is used,
  with every zone the browser knows (`Intl.supportedValuesOf`): the person's own first, then from west to east. A browser without it keeps
  the rows the product wrote, so write the zones its people use most.
- The field's `data-value` is the zone's code, such as `Europe/Paris`, which is what the product keeps. The field shows the city, and
  its `s-ctl-ad` the offset.
- The offset is today's, in the form of W11: UTC+1, UTC+5:30, UTC-3. A zone that changes its clocks shows the other offset in the other
  half of the year.
- Load `fields.js` after `kit.js` on a page that has one.

### Values in a field

Several values from a list, each a token: a blue tint inside a blue edge, so it stands off a soft
or clear field in both themes (on a filled field the tint and its words carry it). Each token has its own remove button. The field still takes
a new value where its list allows one.

```html
<div class="s-field s-w-l">
  <label for="tv-ch">Regions</label>
  <div class="s-ctl s-tagin">
    <span class="s-tok s-mono">eu-west<button type="button" aria-label="Remove eu-west"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></span>
    <span class="s-tok s-mono">ap-south<button type="button" aria-label="Remove ap-south"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></span>
    <input id="tv-ch" placeholder="Add a value" role="combobox" aria-expanded="false" aria-autocomplete="list">
  </div>
</div>
```

- Blue means chosen. A token is never violet (that is a model's) and never a state colour.
- A value people match exactly stays a code, in mono. A value people read is in words.

### Long text

It grows as it is written, up to about twelve lines, and has no resize handle.

```html
<div class="s-field">
  <div class="s-field-q"><label for="f-note">Reason</label><p class="s-hint" id="f-note-h">What you checked and what you found.</p></div>
  <textarea class="s-input" id="f-note" aria-describedby="f-note-h"></textarea>
</div>
```

- Bold, a list or a link in it is [formatted text](#formatted-text). A note that names a person is a [mention](#mention).

### Formatted text

A longer text with five marks: bold, italic, a list, a numbered list and a link (F13). A bar of real buttons stands over the text, and the
text stays plain HTML. Nothing else is offered: no colour, size, heading or underline.

```html
<div class="s-field">
  <div class="s-field-q"><span class="s-field-l" id="rt-1-l">What the team needs</span><p class="s-hint" id="rt-1-h">Approvers read this first.</p></div>
  <div class="s-rich">
    <div class="s-rich-bar" role="toolbar" aria-label="Marks" aria-controls="rt-1">
      <button class="s-icbtn" type="button" data-mark="b" aria-pressed="false" aria-label="Bold" aria-keyshortcuts="Control+B Meta+B"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#bold"/></svg></button>
      <button class="s-icbtn" type="button" data-mark="i" aria-pressed="false" aria-label="Italic" aria-keyshortcuts="Control+I Meta+I" tabindex="-1"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#italic"/></svg></button>
      <button class="s-icbtn" type="button" data-mark="ul" aria-pressed="false" aria-label="List" tabindex="-1"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#list"/></svg></button>
      <button class="s-icbtn" type="button" data-mark="ol" aria-pressed="false" aria-label="Numbered list" tabindex="-1"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#list-numbered"/></svg></button>
      <button class="s-icbtn" type="button" data-mark="a" data-pop="rt-1-a" aria-haspopup="dialog" aria-expanded="false" aria-controls="rt-1-a" aria-label="Link" aria-keyshortcuts="Control+K Meta+K" tabindex="-1"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#link"/></svg></button>
    </div>
    <div class="s-rich-link" id="rt-1-a" role="dialog" aria-label="Link" hidden>
      <label for="rt-1-u">Address</label>
      <div class="s-cluster s-cluster--tight"><input class="s-input" id="rt-1-u" type="url" placeholder="https://example.com/rules" data-autofocus><button class="s-btn s-btn3" type="button">Add link</button></div>
    </div>
    <div class="s-rich-b" id="rt-1" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="rt-1-l" aria-describedby="rt-1-h" aria-placeholder="Two laptops for the new starters in Field sales"><p>Two laptops for the <b>new starters</b> in Field sales, who start on 4 January.</p><ul><li>One for Mei Chen</li><li>One for Daniel Ruiz</li></ul><p>The cost is inside the <a href="#">team's budget</a>.</p></div>
    <input type="hidden" name="need">
  </div>
</div>
```

- The buttons are a toolbar, as the W3C's: Tab reaches the one last used, the arrows, Home and End move along it, Enter or Space presses.
  Each mark shows it is on with `aria-pressed`. In the text, Ctrl or Cmd with B, I and K give bold, italic and a link: there Ctrl K
  makes a link and does not open the [command menu](#command-menu).
- Write `tabindex="-1"` on every button but the first. The link's button opens its panel as any panel of the kit (`data-pop`), with
  `data-autofocus` on the address. Enter adds the link and Escape closes the panel, and both give the focus back to the text. The
  address takes a web or an email address; an empty one takes the link away. A link in the text is underlined (M24).
- The marks a field offers are the `data-mark` buttons of its bar. What is pasted keeps its words, its lines and only those marks,
  and Ctrl with U makes nothing. A field without the bar takes plain text, as a [note with mentions](#mention) does.
- The text is `p`, `b`, `i`, `ul`, `ol`, `li` and `a`, and nothing else. A hidden field inside `s-rich` keeps it for the form; a product
  in a framework reads the `innerHTML` of `s-rich-b`. Clean it again on the server, as any text a person sends.
- Shown once saved, the same HTML stands in `s-rich-v`, as text (F3).
- A mistake puts `aria-invalid="true"` on `s-rich-b`, with the reason under the field. Not now is `contenteditable="false"` and
  `aria-disabled="true"` on it, and `disabled` on the buttons.
- `fields.js` gives it its behaviour. A product may use its own editor library instead, such as Tiptap, Lexical or ProseMirror, in the
  same look: the frame is `s-rich`, the bar `s-rich-bar` with `s-icbtn` buttons and `aria-pressed`, the text `s-rich-b`, the panel of a
  link `s-rich-link`, and the saved text `s-rich-v`. It offers the same five marks and no more.

### Mention

In a note, @ and the first letters of a name open the list of the people who may read it, with the keys of a combobox. Choosing one puts
the person's name in the note, in the chosen tint, as one piece. The first example shows the list open, as a picture; the second is a
working one.

```html
<div class="s-field s-w-l">
  <span class="s-field-l" id="mn-0-l">Add a note</span>
  <div class="s-combo">
    <div class="s-rich"><div class="s-rich-b" role="textbox" aria-multiline="true" aria-labelledby="mn-0-l" aria-autocomplete="list" aria-controls="mn-0-p" aria-activedescendant="mn-0-p1"><p>Quote received. @da</p></div></div>
    <ul class="s-listbox is-static" id="mn-0-p" role="listbox" aria-label="People">
      <li class="s-opt is-active" id="mn-0-p1" role="option" aria-selected="false"><span class="s-person"><span class="s-av s-av--sm" aria-hidden="true">DR</span><span><b class="s-opt-t">Daniel Ruiz</b><small>Finance approver</small></span></span></li>
      <li class="s-opt" role="option" aria-selected="false"><span class="s-person"><span class="s-av s-av--sm" aria-hidden="true">DA</span><span><b class="s-opt-t">Dana Adams</b><small>Service desk</small></span></span></li>
    </ul>
  </div>
</div>
```

```html
<div class="s-field s-w-l">
  <div class="s-field-q"><span class="s-field-l" id="mn-1-l">Add a note</span><p class="s-hint" id="mn-1-h">Type @ to name a person, who then sees the note.</p></div>
  <div class="s-rich">
    <div class="s-rich-b" id="mn-1" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="mn-1-l" aria-describedby="mn-1-h" aria-autocomplete="list" aria-controls="mn-1-p" data-mention="mn-1-p"></div>
    <input type="hidden" name="note">
  </div>
  <ul class="s-listbox" id="mn-1-p" role="listbox" aria-label="People" hidden>
    <li class="s-opt" role="option" aria-selected="false" data-value="p-101"><span class="s-person"><span class="s-av s-av--sm" aria-hidden="true">AM</span><span><b class="s-opt-t">Alex Morgan</b><small>Requester</small></span></span></li>
    <li class="s-opt" role="option" aria-selected="false" data-value="p-102"><span class="s-person"><span class="s-av s-av--sm" aria-hidden="true">MC</span><span><b class="s-opt-t">Mei Chen</b><small>Team lead</small></span></span></li>
    <li class="s-opt" role="option" aria-selected="false" data-value="p-103"><span class="s-person"><span class="s-av s-av--sm" aria-hidden="true">DR</span><span><b class="s-opt-t">Daniel Ruiz</b><small>Finance approver</small></span></span></li>
    <li class="s-opt" role="option" aria-selected="false" data-value="p-104"><span class="s-person"><span class="s-av s-av--sm" aria-hidden="true">PS</span><span><b class="s-opt-t">Priya Shah</b><small>Service desk</small></span></span></li>
  </ul>
</div>
```

- The note field is [formatted text](#formatted-text) without its bar, so it takes plain text, and `data-mention` names the list of people.
  The list holds only the people who may open the record: a note never names somebody who cannot read it.
- The keys are the W3C's for a combobox whose first answer is marked as it narrows: Down and Up move, Enter or Tab takes the person,
  Escape closes the list and keeps what was typed. A space after two words, or a name that matches nobody, closes it too.
- The list stands under the caret, or over it where there is no room, and narrows to the people with a word of their name that begins
  with what follows @: "da" finds Daniel Ruiz and Dana Adams. A product that asks its server fills the list as the words change.
- The mention is `<span class="s-at" contenteditable="false" data-value="p-103">Daniel Ruiz</span>`: the person's whole name (W12),
  never a handle, and their code for the product. Backspace takes it away whole.
- A saved note shows the same `s-at`, as in [Notes on a record](#notes-on-a-record). The product tells the person named, in their
  [work tray](#work-tray).
- A product with its own editor opens the same list at the caret with `NovusKit.offer(field, list, words, pick, caret)`.

### File field

One file, or a few, as part of a form: a statement, a photo of a receipt. The whole field opens the
chooser, a file dropped on it is taken, and it says which file was chosen, in the kit's words (C10).

```html
<div class="s-field s-w-l">
  <div class="s-field-q"><label for="ff-1">Statement</label><p class="s-hint" id="ff-1h">A PDF, up to 10 MB.</p></div>
  <div class="s-file">
    <input type="file" id="ff-1" accept=".pdf" title="" aria-describedby="ff-1h ff-1n">
    <span class="s-file-b" aria-hidden="true"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#upload"/></svg>Choose a file</span>
    <span class="s-file-n" id="ff-1n">No file chosen</span>
  </div>
</div>
```

- The browser's own button and its words never show: they differ in every browser, and they are in
  capitals. `title=""` keeps the browser's tooltip away.
- Once sent, the file stands under the field as a row of [Files](#files), with its size and a way to
  take it away. A mistake says what to send instead.
- Many files, or files as the main act of the page, are a [file drop](#file-drop).

### Colour picker

For an admin choosing a colour that other people will see: the product's main colour, or a label's. A few swatches, and the colour's code,
which is the answer the form sends. A colour that would not work is refused, and the field says why (T3, T4).

```html narrow
<fieldset class="s-fieldset s-colour" data-colour="accent">
  <legend>Main colour</legend>
  <div class="s-stack">
    <div class="s-swatches">
      <label class="s-swatch" style="--c:#0E70B3"><input type="radio" name="cp-main" value="#0E70B3"><span class="s-sr">Blue</span></label>
      <label class="s-swatch" style="--c:#1D4ED8"><input type="radio" name="cp-main" value="#1D4ED8"><span class="s-sr">Royal blue</span></label>
      <label class="s-swatch" style="--c:#1E3A8A"><input type="radio" name="cp-main" value="#1E3A8A"><span class="s-sr">Navy</span></label>
      <label class="s-swatch" style="--c:#0F766E"><input type="radio" name="cp-main" value="#0F766E" checked><span class="s-sr">Teal</span></label>
      <label class="s-swatch" style="--c:#0E7490"><input type="radio" name="cp-main" value="#0E7490"><span class="s-sr">Cyan</span></label>
      <label class="s-swatch" style="--c:#475569"><input type="radio" name="cp-main" value="#475569"><span class="s-sr">Slate</span></label>
      <label class="s-swatch" style="--c:#BE185D"><input type="radio" name="cp-main" value="#BE185D"><span class="s-sr">Magenta</span></label>
      <label class="s-swatch" style="--c:#DB2777"><input type="radio" name="cp-main" value="#DB2777"><span class="s-sr">Pink</span></label>
    </div>
    <div class="s-field">
      <div class="s-field-q"><label for="cp-main-code">Colour code</label><p class="s-hint" id="cp-main-code-h">Buttons, links and the chosen row take it.</p></div>
      <div class="s-ctl s-w-s"><span class="s-colour-well" aria-hidden="true"></span><input id="cp-main-code" class="s-mono" value="#0F766E" maxlength="7" spellcheck="false" autocomplete="off" aria-describedby="cp-main-code-h cp-main-code-e"></div>
      <p class="s-field__error" id="cp-main-code-e" hidden><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#alert"/></svg><span></span></p>
    </div>
  </div>
</fieldset>
```

```html narrow
<fieldset class="s-fieldset s-colour" data-colour="label">
  <legend>Colour of the label</legend>
  <div class="s-stack">
    <div class="s-swatches">
      <label class="s-swatch" style="--c:#3B82C4"><input type="radio" name="cp-label" value="#3B82C4"><span class="s-sr">Blue</span></label>
      <label class="s-swatch" style="--c:#13897F"><input type="radio" name="cp-label" value="#13897F" checked><span class="s-sr">Teal</span></label>
      <label class="s-swatch" style="--c:#3A8A3F"><input type="radio" name="cp-label" value="#3A8A3F"><span class="s-sr">Green</span></label>
      <label class="s-swatch" style="--c:#B7791F"><input type="radio" name="cp-label" value="#B7791F"><span class="s-sr">Amber</span></label>
      <label class="s-swatch" style="--c:#D9622B"><input type="radio" name="cp-label" value="#D9622B"><span class="s-sr">Orange</span></label>
      <label class="s-swatch" style="--c:#D64545"><input type="radio" name="cp-label" value="#D64545"><span class="s-sr">Red</span></label>
      <label class="s-swatch" style="--c:#C2418A"><input type="radio" name="cp-label" value="#C2418A"><span class="s-sr">Magenta</span></label>
      <label class="s-swatch" style="--c:#7A8899"><input type="radio" name="cp-label" value="#7A8899"><span class="s-sr">Grey</span></label>
    </div>
    <div class="s-field">
      <div class="s-field-q"><label for="cp-label-code">Colour code</label><p class="s-hint" id="cp-label-code-h">A dot of it stands beside the label's name.</p></div>
      <div class="s-ctl s-w-s"><span class="s-colour-well" aria-hidden="true"></span><input id="cp-label-code" class="s-mono" value="#13897F" maxlength="7" spellcheck="false" autocomplete="off" aria-describedby="cp-label-code-h cp-label-code-e"></div>
      <p class="s-field__error" id="cp-label-code-e" hidden><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#alert"/></svg><span></span></p>
    </div>
  </div>
</fieldset>
```

- `data-colour="accent"` checks a main colour as `npx novus-design-kit theme` does, with the same code: it refuses one near green, amber,
  red or violet, one that is nearly grey, and one whose family cannot be read in both themes (T4). `data-colour="label"` checks that a
  label's colour stands 3 to 1 on a section in both themes, so its dot can be seen. A label's name says what it is, never its colour alone.
- `colour.js` does it. Load it on the page that has one: `<script src="/design/colour.js" defer></script>`. It checks when a swatch is
  chosen and when the field is left, then on every key while the mistake shows (F9). It adds the # and writes three digits as six.
- The code field holds the answer. It sends `input` and `change`, and carries `aria-invalid="true"` while the colour is refused. The product
  checks it again when it saves, with `NovusColour.accent()` or `NovusColour.label()`.
- Offer six to ten swatches that pass, each named for a screen reader. The arrows move between them, as between radio buttons. The chosen
  one has a ring as well as its code in the field, so it is never told by colour alone.
- Not the browser's colour well, whose window is different in every browser (C10), and not for a person's own look: people choose light,
  dark and clearer edges, never a colour (T9).

### Checkbox

One fact that is on or off and saved with the form, its label on the right. The whole line is the
target. Checkboxes and radio buttons keep a firm edge in every look, because an empty one must still
be found. A bare `input type="checkbox"` takes the same look.

```html
<div class="s-stack s-stack--peer">
  <label class="s-check"><input class="s-box" type="checkbox" checked><span class="s-check-t">Tell the team</span></label>
  <label class="s-check"><input class="s-box" type="checkbox"><span class="s-check-t">The rule is on</span><span class="s-hint">A rule that is off stays in the set and never fires.</span></label>
</div>
```

### Radio buttons

Two to four short answers. The question is the legend.

```html
<fieldset class="s-fieldset">
  <legend>Fire when</legend>
  <div class="s-radios">
    <label class="s-check"><input class="s-dot-i" type="radio" name="rb-j" checked><span class="s-check-t">All of these</span></label>
    <label class="s-check"><input class="s-dot-i" type="radio" name="rb-j"><span class="s-check-t">Any of these</span></label>
  </div>
</fieldset>
```

### Choice cards

Two to four answers that each need a sentence to be chosen well. Two columns, one on a phone.

```html
<fieldset class="s-choices">
  <legend>Outcome</legend>
  <label class="s-choice"><input class="s-dot-i" type="radio" name="cc-o"><span class="s-choice-t">Add points only</span><span class="s-choice-d">The rules decide from the total score.</span></label>
  <label class="s-choice"><input class="s-dot-i" type="radio" name="cc-o" checked><span class="s-choice-t">Send it to review</span><span class="s-choice-d">A reviewer looks at it before it goes through.</span></label>
  <label class="s-choice"><input class="s-dot-i" type="radio" name="cc-o"><span class="s-choice-t">Ask the requester to confirm</span><span class="s-choice-d">The requester adds a reason before it goes through.</span></label>
  <label class="s-choice"><input class="s-dot-i" type="radio" name="cc-o"><span class="s-choice-t">Decline</span><span class="s-choice-d">The request is refused.</span></label>
</fieldset>
```

### Switch

On or off, acting at once, with no Save. In a form that is saved, use a checkbox.

```html
<label class="s-switch"><input type="checkbox" role="switch" checked>Live updates</label>
```

### Clearer edges

A person's setting, and on by itself when the device asks for more contrast. A field's edge is
3:1 or more always (WCAG 1.4.11): 3.5:1 in light and 3.9:1 in dark. The setting takes it to 5.4:1 and
6.3:1, and gives a secondary button, a chip and a filled field an edge of 3:1 too. Without it their
edge is soft, 1.6:1 and 1.8:1: their words or their sign say what they are.

Turn it on with `data-edges="clear"` on `<html>`. The button at the top of this page does the same.

- Set `data-edges="clear"` on `<html>` before the first paint and remember the choice, like the theme.
- `data-edges="soft"` keeps the soft edge even when the device asks for more contrast. Offer it only
  as the other half of the same setting.

### Filter bar

One line above a list: a search, then one menu for each question. The search and the menus are
filled, with a sign inside, because they stand in a toolbar and not in a form. A menu shows its
question and its answer together, and turns blue when it is narrowing the list. On a phone the
menus fold into one Filters button with a count, and the search stays (P6).

```html
<div class="s-filterbar">
  <div class="s-filterbar-search">
    <label class="s-sr" for="f-q">Search</label>
    <input class="s-input" id="f-q" type="search" placeholder="Request, person or supplier">
    <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#search"/></svg>
  </div>
  <details class="s-ffold"><summary><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#filter"/></svg>Filters<span class="s-ffold-n"></span></summary></details>
  <details class="s-filterbar-g s-fsel" data-set="true">
    <summary><span class="s-filterbar-l">Status</span><span class="s-fsel-v">Open</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-down"/></svg></summary>
    <div class="s-filterbar-c">
      <button class="s-chip" type="button" aria-pressed="false">Any</button>
      <button class="s-chip" type="button" aria-pressed="true">Open</button>
      <button class="s-chip" type="button" aria-pressed="false">Closed</button>
    </div>
  </details>
  <details class="s-filterbar-g s-fsel" data-set="false">
    <summary><span class="s-filterbar-l">Severity</span><span class="s-fsel-v">Any</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-down"/></svg></summary>
    <div class="s-filterbar-c">
      <button class="s-chip" type="button" aria-pressed="true">Any</button>
      <button class="s-chip" type="button" aria-pressed="false">High</button>
      <button class="s-chip" type="button" aria-pressed="false">Medium</button>
    </div>
  </details>
</div>
```

- Set `data-set="true"` while the menu is narrowing the list, and `"false"` on its "Any" answer.
- Close an open menu when somebody picks, clicks elsewhere or presses Escape.
- `s-ffold` stands after the search and before the menus, with nothing in it but its summary. It shows only on a phone,
  beside the search, and opens the menus one to a line. `s-ffold-n` stays empty: it shows how many menus and field filters
  narrow the list, from their `data-set`, in the bar and in More filters, and follows them as they change. While one narrows
  the list, the button is blue. A screen reader says the count with the word. No script does it.
- More than four questions: keep the four most used and put the rest behind "More filters"
  (`s-fmore`). Its summary stands at the end of the bar, in blue words, and opens a line of the other menus and fields.

```html
<div class="s-filterbar">
  <div class="s-filterbar-search">
    <label class="s-sr" for="fm-q">Search</label>
    <input class="s-input" id="fm-q" type="search" placeholder="Request, person or supplier">
    <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#search"/></svg>
  </div>
  <details class="s-ffold"><summary><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#filter"/></svg>Filters<span class="s-ffold-n"></span></summary></details>
  <details class="s-filterbar-g s-fsel" data-set="false">
    <summary><span class="s-filterbar-l">Status</span><span class="s-fsel-v">Any</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-down"/></svg></summary>
    <div class="s-filterbar-c"><button class="s-chip" type="button" aria-pressed="true">Any</button><button class="s-chip" type="button" aria-pressed="false">Open</button></div>
  </details>
  <details class="s-fmore" open><summary>More filters</summary>
    <div class="s-fmore-b">
      <details class="s-filterbar-g s-fsel" data-set="true">
        <summary><span class="s-filterbar-l">Team</span><span class="s-fsel-v">Field sales</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-down"/></svg></summary>
        <div class="s-filterbar-c"><button class="s-chip" type="button" aria-pressed="false">Any</button><button class="s-chip" type="button" aria-pressed="true">Field sales</button></div>
      </details>
      <div class="s-fpick" data-set="false"><label class="s-filterbar-l" for="fm-sent">Sent after</label><input class="s-input" id="fm-sent" placeholder="1 Dec 2026"></div>
    </div>
  </details>
</div>
```

- A field filter (`s-fpick`) says `data-set="true"` while its value narrows the list, as a menu does, so the Filters button
  counts it on a phone.
- A list with [named views](#named-views) has its Views menu first, before the search.
- Keep the filters in the address, so a filtered list can be shared and the back button works.
- A field the bar needs, such as a date, stands in it as `s-fpick`: its label and a filled field.
- Filled is only for a search and a toolbar filter. A field in a form is never filled.
- What is already on the page, such as search results, can be narrowed at once: `data-sift` on the bar
  names the part of the page, a chip says `data-show` (a kind, `""` for any) or `data-days`, a group
  says `data-kind` and has an `s-count`, and a row says `data-age` in days. A group with nothing left
  goes, `[data-none]` shows when nothing is left at all, and a status with `data-said` says how many
  results there are. `filters.js` does it: load it after `kit.min.js` on that page only,
  `<script src="/design/filters.js" defer></script>` (N3). A long list is narrowed by the server instead, from the address,
  and leaves the file out.

```html
<div class="s-filterbar" data-sift="main">
  <details class="s-filterbar-g s-fsel" data-set="false">
    <summary><span class="s-filterbar-l">Kind</span><span class="s-fsel-v">Any</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-down"/></svg></summary>
    <div class="s-filterbar-c"><button class="s-chip" type="button" aria-pressed="true" data-show="">Any</button><button class="s-chip" type="button" aria-pressed="false" data-show="files">Files</button></div>
  </details>
</div>
<p class="s-sr" role="status" data-said></p>
<section class="s-card" aria-labelledby="g-file" data-kind="files">
  <header><div class="s-card-head"><h2 id="g-file">Files</h2><div class="s-card-meta"><span class="s-count">1</span></div></div></header>
  <ul class="s-rows"><li data-age="1"><a class="s-rows-i" href="#"><span class="s-rows-m"><span class="s-rows-t">quote-2231.pdf</span></span></a></li></ul>
</section>
```

### Named views

A list's filters kept under a name, so a person opens the same rows in one press (U7). One Views menu holds them: the views
of the person's role first, then the person's own. It is the first part of the [filter bar](#filter-bar), before the search,
because it sets the others. It is a filter menu, so it needs no script of its own.

```html
<div class="s-filterbar">
  <details class="s-filterbar-g s-fsel">
    <summary><span class="s-filterbar-l">View</span><span class="s-fsel-v">Waiting for me</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-down"/></svg></summary>
    <div class="s-filterbar-c">
      <div role="group" aria-labelledby="nv-role"><span class="s-opt-h" id="nv-role">For approvers</span>
        <a class="s-more-i" href="#" aria-current="true">Waiting for me</a>
        <a class="s-more-i" href="#" aria-current="false">Late</a>
        <a class="s-more-i" href="#" aria-current="false">All requests</a>
      </div>
      <div role="group" aria-labelledby="nv-mine"><span class="s-opt-h" id="nv-mine">Yours</span>
        <a class="s-more-i" href="#" aria-current="false">Over USD 10,000</a>
        <a class="s-more-i" href="#" aria-current="false">Harbour Supplies Ltd</a>
      </div>
      <hr class="s-more-sep">
      <button class="s-more-i" type="button" data-open="nv-save">Save as a view</button>
    </div>
  </details>
  <div class="s-filterbar-search">
    <label class="s-sr" for="nv-q">Search requests</label>
    <input class="s-input" id="nv-q" type="search" placeholder="Request, team or supplier">
    <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#search"/></svg>
  </div>
  <details class="s-ffold"><summary><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#filter"/></svg>Filters<span class="s-ffold-n"></span></summary></details>
  <details class="s-filterbar-g s-fsel" data-set="false">
    <summary><span class="s-filterbar-l">Owner</span><span class="s-fsel-v">Anyone</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-down"/></svg></summary>
    <div class="s-filterbar-c"><button class="s-chip" type="button" aria-pressed="true">Anyone</button><button class="s-chip" type="button" aria-pressed="false">Me</button></div>
  </details>
</div>
<dialog class="s-dialog" id="nv-save" aria-labelledby="nv-save-h">
  <div class="s-dialog-head"><h2 id="nv-save-h">Name this view</h2><button class="s-icbtn" type="button" data-close aria-label="Close"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></div>
  <div class="s-field"><div class="s-field-q"><label for="nv-name">Name</label><p class="s-hint" id="nv-name-h">It keeps these filters, the order and the columns.</p></div><input class="s-input" id="nv-name" required aria-describedby="nv-name-h" autofocus><p class="s-field__error" id="nv-name-e" hidden><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#alert"/></svg><span>Enter a name for the view.</span></p></div>
  <div class="s-dialog-foot"><button class="s-btn s-btn3" type="button" data-close>Cancel</button><button class="s-btn" type="button" data-check data-close data-toast="View saved">Save view</button></div>
</dialog>
```

- Each view is a link with its filters in the address, so Back works and a colleague opens the same rows. The open one is
  `aria-current="true"` and ticked; the others say `aria-current="false"`, so they keep the tick's room.
- The views of a role are set up for it (R6). A person sees no view of a page they may not open, and the order never changes
  with use (M16). A person's own come under them, in the order they were saved.
- Save as a view asks one thing in a [dialog](#dialog): its name. The view keeps the filters, the order and the columns in sight,
  and opens under Yours. A person renames or deletes their views in their own settings.
- A list whose views are few and fixed shows them as [tabs](#tabs), and has no Views menu. Never both for the same rows.
- Escape closes the menu, and Tab moves through it, as through any filter menu.
- On a phone the Views menu has a line of its own, and the search and the Filters button share the next, so the search keeps
  its width (P6).
- Past about fifteen views, a search stands at the top of the menu (P1). `data-find` on it narrows the views as it is typed,
  and a group with none left goes. Once typing stops, a status says how many are left. `filters.js` does it, on that page only.

```html
<div class="s-filterbar">
  <details class="s-filterbar-g s-fsel">
    <summary><span class="s-filterbar-l">View</span><span class="s-fsel-v">Late</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-down"/></svg></summary>
    <div class="s-filterbar-c">
      <label class="s-sr" for="nv-find">Find a view</label>
      <input class="s-input" id="nv-find" type="search" placeholder="Find a view" data-find>
      <div role="group" aria-labelledby="nv-role2"><span class="s-opt-h" id="nv-role2">For supervisors</span>
        <a class="s-more-i" href="#" aria-current="false">Waiting for me</a>
        <a class="s-more-i" href="#" aria-current="true">Late</a>
        <a class="s-more-i" href="#" aria-current="false">Over a limit</a>
      </div>
      <div role="group" aria-labelledby="nv-mine2"><span class="s-opt-h" id="nv-mine2">Yours</span>
        <a class="s-more-i" href="#" aria-current="false">Field sales, this month</a>
        <a class="s-more-i" href="#" aria-current="false">North office, late</a>
      </div>
      <p class="s-opt-none" data-none hidden>No view is called that.</p>
    </div>
  </details>
</div>
```

### Filter cards

Up to four counts of work above a list, under the tabs and over the filter row. Each counts a state somebody acts on, such as Late
or Unassigned. A press shows only those rows and the card stays pressed. A second press shows every row again.

```html
<div class="s-stack">
  <div class="s-stack s-stack--peer">
    <div class="s-fcards" role="group" aria-label="Show only">
      <button class="s-fcard" type="button" aria-pressed="true" data-tone="danger" data-filter-for="fc-requests" data-filter="late"><span class="s-fcard-n">2</span><span class="s-fcard-k">Late</span></button>
      <button class="s-fcard" type="button" aria-pressed="false" data-filter-for="fc-requests" data-filter="today"><span class="s-fcard-n">1</span><span class="s-fcard-k">Due today</span></button>
      <button class="s-fcard" type="button" aria-pressed="false" data-filter-for="fc-requests" data-filter="unassigned"><span class="s-fcard-n">3</span><span class="s-fcard-k">Unassigned</span></button>
    </div>
    <div class="s-filterbar">
      <div class="s-filterbar-search">
        <label class="s-sr" for="fc-q">Search requests</label>
        <input class="s-input" id="fc-q" type="search" placeholder="Request, team or supplier">
        <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#search"/></svg>
      </div>
    </div>
  </div>
  <section class="s-card" aria-label="Requests waiting">
    <div class="s-scroll"><table class="s-tbl" id="fc-requests">
      <thead><tr><th>Request</th><th>Reason</th><th>State</th><th class="s-col-low">Owner</th><th>Due</th></tr></thead>
      <tbody>
        <tr data-filter="late"><td><a href="#">REQ-1047</a></td><td data-label="Reason">Supplier is not approved yet</td><td data-label="State"><span class="s-tag s-tag--bad">Late</span></td><td class="s-col-low" data-label="Owner">Alex Morgan</td><td data-label="Due">Today, 09:00</td></tr>
        <tr data-filter="late unassigned"><td><a href="#">REQ-1042</a></td><td data-label="Reason">Over the team's budget</td><td data-label="State"><span class="s-tag s-tag--bad">Late</span></td><td class="s-col-low" data-label="Owner">Nobody yet</td><td data-label="Due">Today, 11:00</td></tr>
        <tr data-filter="today"><td><a href="#">REQ-1051</a></td><td data-label="Reason">Over the team's budget</td><td data-label="State"><span class="s-tag s-tag--wait">Waiting</span></td><td class="s-col-low" data-label="Owner">Mei Chen</td><td data-label="Due">Today, 17:00</td></tr>
        <tr data-filter="unassigned"><td><a href="#">REQ-1044</a></td><td data-label="Reason">Cost centre is closed</td><td data-label="State"><span class="s-tag s-tag--wait">Waiting</span></td><td class="s-col-low" data-label="Owner">Nobody yet</td><td data-label="Due">21 Dec, 12:00</td></tr>
        <tr data-filter="unassigned"><td><a href="#">REQ-1053</a></td><td data-label="Reason">Over the team's budget</td><td data-label="State"><span class="s-tag s-tag--wait">Waiting</span></td><td class="s-col-low" data-label="Owner">Nobody yet</td><td data-label="Due">21 Dec, 12:00</td></tr>
        <tr><td><a href="#">REQ-1033</a></td><td data-label="Reason">Over the team's budget</td><td data-label="State"><span class="s-tag s-tag--info">Asked the requester</span></td><td class="s-col-low" data-label="Owner">Priya Shah</td><td data-label="Due">21 Dec, 17:00</td></tr>
      </tbody>
    </table></div>
    <div class="s-empty" data-none hidden><b>No request is in this state</b><span>Press the card again to show every request.</span></div>
  </section>
</div>
```

- At most four cards. Each counts work to do: a state a person acts on, such as Late, Unassigned, Waiting or Due today. A rate, a
  share or a trend is not work. It stays on the dashboard and in reports (R6).
- Every card filters the list. A card that filters nothing goes, and so does one that cannot count and would show "-" (R5).
- The number, then one or two words. The number takes a state's ink only when the count is a problem: `data-tone="danger"`, or
  `"warning"` for one that soon will be. The card itself is never coloured, and the others stay plain.
- They stand under the tabs and over the filter row (P1), with it in `s-stack s-stack--peer`, so the two are one group of
  filters and the parent sets the gap (L2). With tabs they fit in the first screen: 64 px, and 76 with the gap (P6). A
  list without tabs may have figures instead, never both.
- Each card is a toggle button with `aria-pressed`, in a group with a name. One is pressed at a time, and it stays pressed while
  the list shows its rows. Tab reaches each card, and Enter or Space presses it.
- A card counts the rows a press will show, so its number and the list agree.
- `filters.js` does it for rows already on the page. `data-filter-for` names the table's `id`, `data-filter` the state, and each
  row says the states it is in, in its own `data-filter`, such as `"late unassigned"`. The other rows hide, `[data-none]` in the
  section shows when none is left, its foot with the pages hides, and a screen reader hears how many rows are shown. Load it after
  `kit.min.js`, on that page only (N3). A list that filters on its server keeps the state in the address, draws the card pressed,
  and leaves the file out.
- On a phone the cards are two by two, and lower, so three rows still show in the first screen (P6).
- A [chip](#chip) turns one fact on or off and counts nothing. On a dashboard a count is a [figure](#figures) that opens its list.

### Chip

One fact about the list that is on or off. Round, so it is not read as a button or a field. A choice
out of several is a menu, not a row of chips.

```html
<div class="s-chipbar">
  <button class="s-chip" type="button" aria-pressed="true">Assigned to me</button>
  <button class="s-chip" type="button" aria-pressed="false">Past deadline</button>
</div>
```

## 4. Moving around

### Tabs

The parts of one page. One row on a page and never two. Each tab is a link with its own address.

```html
<nav class="s-tabs" aria-label="Sections of Rules">
  <ul class="s-tabs-list">
    <li class="s-tab-i"><a class="s-tab s-tab-on" href="#" aria-current="page"><span>Rules</span><span class="s-tab-n">46</span></a></li>
    <li class="s-tab-i"><a class="s-tab" href="#"><span>Performance</span></a></li>
    <li class="s-tab-i"><a class="s-tab" href="#"><span>Simulations</span></a></li>
  </ul>
</nav>
```

- Two to six tabs, one or two words each (M20, W2). No icons in them. Past six, join two, or make one a child in the menu (M2).
- The first tab holds what most people come for, and the page opens on it.
- What people compare stands on one tab, never split across two. Views of the same rows, such as a table or a chart, are a
  [segmented control](#segmented-control) inside the tab, not more tabs.
- A count stands in a tab only when it tells somebody where the work is.
- On a narrow window the row scrolls sideways, the side that hides more fades, and the open tab is in sight. `kit.js` does it (M20).
- The keys are the browser's for links: Tab reaches each tab, Enter opens it.

### Segmented control

Two to four ways of looking at the same rows, switched at once: table or chart, by day or by week, mine
or all (M20). It stands on a section's title line, or inside a tab, 36 px tall. It stands in the page head
only on a page without tabs. Views that answer different questions are tabs, not this. Inside a condition
or a sentence it may hold a saved answer of two or three single words, such as All or Any, Yes or No; it is
then built from radio buttons, so it is read as a choice (F10).

```html
<div class="s-cluster">
  <div class="s-viewsw" role="group" aria-label="View">
    <a class="s-viewsw-s s-viewsw-on" href="#" aria-current="true">Table</a>
    <a class="s-viewsw-s" href="#">Chart</a>
  </div>
  <div class="s-viewsw" role="radiogroup" aria-label="Fire when">
    <label class="s-viewsw-s"><input type="radio" name="sg-j" value="all" checked>All</label>
    <label class="s-viewsw-s"><input type="radio" name="sg-j" value="any">Any</label>
  </div>
</div>
```

- When a tab needs a second choice inside it, use this and not another row of tabs. Never beside the tabs in the page
  head: `check` finds it there (M20).
- A control built from buttons gives the chosen one `aria-checked="true"` (or `aria-pressed`), keeps
  only it in the tab order, and moves with the arrows, Home and End.

### Shell

The menu on the left, a header for search and the person, and the page. The menu is navy in both themes, or deep blue, white or pale blue when the product chooses one (T10). The whole page, with its head and its
scripts, is `templates/shell.html`. The rules of the menu are in [Navigation](guides/MENU.md).

```html
<div class="s-app">
  <nav class="s-nav" aria-label="Main">
    <div class="s-nav-head"><a class="s-logo" href="#" aria-label="novasample, dashboard"><svg class="s-logo-m" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15M13.5 10h3.5M13.5 14h3.5"/></svg><span class="s-logo-n"><b>nova</b>sample</span></a></div>
    <div class="s-nav-list">
      <div class="s-nav-landmarks"><a class="s-navlink" href="#"><span class="s-navlink-t">Dashboard</span></a></div>
      <div class="s-navgroup"><span class="s-navhead">Investigate</span>
        <a class="s-navlink" href="#" aria-current="page"><span class="s-navlink-t">Alerts</span><span class="s-badge-n">12</span></a>
        <a class="s-navlink" href="#"><span class="s-navlink-t">Cases</span></a>
      </div>
    </div>
  </nav>
  <header class="s-hdr">
    <button class="s-cmdbtn" type="button" aria-label="Search"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#search"/></svg><span class="s-cmdbtn-l">Search</span></button>
    <div class="s-hdr-sp"><button class="s-who" type="button"><span class="s-av">AM</span><span class="s-who-n">Reviewer</span></button></div>
  </header>
  <main class="s-main"><div class="s-view"><div class="s-pg-head"><div class="s-pg-head-main"><h1 class="s-h1">Alerts</h1></div></div></div></main>
</div>
```

- The real shell is the height of the window. Leave out the `height` in this example.
- Below 1100 px the menu becomes a drawer. Open it with `data-rail="open"` on `s-app`, give the
  header a menu button (`s-navtoggle`, with `data-nav-toggle`), and add `s-navscrim` behind it. `data-rail="closed"` folds a
  wide menu to its icons.
- The first thing in the body is `<a class="s-skip" href="#main">Skip to the page</a>`. It shows when the Tab key reaches it.
- `s-main` has `tabindex="0"`: it is the part that scrolls, so the arrows and Page Down must reach it without a mouse.
- On a phone the search is only its icon, so `s-cmdbtn` has an `aria-label`.
- `data-col="split"` on `s-app` gives the row drawer a column beside the page at 1100 px and wider.
- A new screen is a tab of the row that owns its job. A new row needs a decision (M14).
- Who is signed in and where they work is one button at the right of the header, and a person in more than one organisation
  changes it in that [person menu](#person-menu) (M25).

### Menu with children

A family of two to seven screens under one row (M3, M4). The row is a button and only opens. Put it in the menu's list like any other row.

```html frame
<div class="s-app" data-rail="open"><nav class="s-nav" aria-label="Example"><div class="s-nav-list">
  <ul class="s-navl">
    <li class="s-navp">
      <button class="s-navlink" type="button" aria-expanded="true" aria-controls="nc-1"><span class="s-navlink-ic"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#building"/></svg></span><span class="s-navlink-t">Organisation</span><svg class="ico s-navlink-ch" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-down"/></svg></button>
      <ul class="s-navsub" id="nc-1">
        <li><a class="s-navlink" href="#" aria-current="page"><span class="s-navlink-t">Teams</span></a></li>
        <li><a class="s-navlink" href="#"><span class="s-navlink-t">Offices</span><span class="s-badge-n">4</span></a></li>
      </ul>
    </li>
    <li><a class="s-navlink" href="#"><span class="s-navlink-ic"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#report"/></svg></span><span class="s-navlink-t">Reports</span></a></li>
  </ul></div></nav></div>
```

- Set `aria-expanded` and nothing else: it shows the children, turns the chevron and hides the family's own count.
- Folded, pressing the row adds `is-fly` to `s-navp` and the children open beside the icon, with `data-name` on `s-navsub` as their title and `--fly-y` as
  their height on the page. Pointing at a plain row adds `is-tip`. `kit.js` does all of it, remembers what is open, and opens the family of the current page.
- A menu without icons has `data-icons="none"` on `s-nav`, and is not folded.

### Product switcher

The other Novus products this person may open, behind a button at the left of the header. Only for people with more than one.

```html still
<div class="s-apps-panel">
  <div class="s-apps-h">Novus products</div>
  <ul class="s-apps-grid">
    <li><a class="s-apps-tile" href="#" aria-current="true"><span class="s-apps-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15M13.5 10h3.5M13.5 14h3.5"/></svg></span><span>novasample</span></a></li>
    <li><a class="s-apps-tile" href="#"><span class="s-apps-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#package"/></svg></span><span>novaother</span></a></li>
  </ul>
</div>
```

- In a product it stands in `s-apps` after its button, `s-apps-btn`, and floats. A product this person may not open is not shown.
- It changes the product, never the organisation the person works in: that is the [person menu](#person-menu).

### Workspace switcher

The workspaces, or organisations, a person works in are rows of their [person menu](#person-menu) (M25): `s-ws-i`, with the
workspace's two letters (`s-ws-m`), its name and the person's role there (`s-ws-t`). The one they are in is `aria-current="true"`,
ticked and tinted. The same rows list every workspace on the [Choose a workspace](#sign-in) page (S10).

```html narrow still
<div class="s-menu-pop">
  <div class="s-menu-ws" role="group" aria-labelledby="ws-h1">
    <div class="s-ws-h" id="ws-h1">Where you work</div>
    <div class="s-ws-i" aria-current="true"><span class="s-ws-m" aria-hidden="true">EL</span><span class="s-ws-t"><b>Example Ltd</b><small>Approver, United Kingdom, GBP</small></span></div>
    <a class="s-ws-i" href="#"><span class="s-ws-m s-c2" aria-hidden="true">ET</span><span class="s-ws-t"><b>Example Ltd training</b><small>Admin</small></span></a>
    <button class="s-ws-i" type="button" aria-busy="true"><span class="s-ws-m s-c3" aria-hidden="true">SG</span><span class="s-ws-t"><b>Sample Group</b><small>Opening Sample Group</small></span></button>
  </div>
</div>
```

- A row being opened is `aria-busy="true"`: it turns, says what it does, and cannot be pressed twice.
- `s-c1`, `s-c2` or `s-c3` on `s-ws-m` colours the two letters as a person's initials are coloured. Never gold (G14).
- Until 1.15 the workspace stood at the top of the side menu, as `s-ws` with `s-ws-btn` and `s-ws-pop`. That still works in 1.15,
  `check` says what replaces it, and it goes in 1.16.

### Pages of a list

The pages of a long list, at the right of its foot, with the count at the left. The first, the last, the one you are on and its neighbours.

```html
<div class="s-listfoot"><span class="s-listfoot-n">51 to 75 of 1,204</span>
  <nav class="s-pager" aria-label="Pages"><button class="s-icbtn" type="button" aria-label="Previous page"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-left"/></svg></button><a class="s-pager-i" href="#">1</a><a class="s-pager-i" href="#">2</a><a class="s-pager-i" href="#" aria-current="page">3</a><a class="s-pager-i" href="#">4</a><span class="s-pager-gap" aria-hidden="true">...</span><a class="s-pager-i" href="#">49</a><button class="s-icbtn" type="button" aria-label="Next page"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-right"/></svg></button></nav>
</div>
```

- On a phone only the page you are on is left, between the two arrows.
- Not shown for one page. "Show more" instead only where nobody needs to come back to a place in the list, such as a history.

### Show all

A few rows of a longer list, then the way to all of them (R5), such as a record's earlier requests. The link names the list
and its count. It opens the list's own page, filtered to these rows, so Back returns here.

```html
<section class="s-card">
  <header><div class="s-card-head"><h2>Earlier requests</h2></div><div class="s-card-acts"><a class="s-btn s-btn3" href="#">Show all 14</a></div></header>
  <div class="s-scroll"><table class="s-tbl">
    <thead><tr><th>Request</th><th>Sent</th><th class="s-num">Cost</th></tr></thead>
    <tbody>
      <tr><td><a href="#">REQ-1024</a></td><td data-label="Sent">2 Dec 2026</td><td class="s-num" data-label="Cost">USD 4,100.00</td></tr>
      <tr><td><a href="#">REQ-1019</a></td><td data-label="Sent">18 Nov 2026</td><td class="s-num" data-label="Cost">USD 964.00</td></tr>
      <tr><td><a href="#">REQ-1012</a></td><td data-label="Sent">7 Nov 2026</td><td class="s-num" data-label="Cost">USD 381.50</td></tr>
    </tbody>
  </table></div>
</section>
```

- One name everywhere: Show all and the count of the whole list, "Show all 14". Where the count already stands beside the
  title, "Show all requests". Never See all, View all or More (C5).
- It is an outlined link on the section's title line, at the right (P2). With no room, it goes under the title.
- Up to ten rows in a record, before it (SCREENS). A dashboard shows the rows that are due, and no more.
- It goes to a page. It never makes the section longer in place: that is a list's pages, or Show more in a history (Pages of
  a list).
- The address of the list it opens carries the filter, such as `requests.html?supplier=harbour`, so the same rows are there (U7).
- Not shown when every row is already in sight.

On a list page, a short table of what needs attention may stand above the list, where the page says what it waits for (P1).
It holds five rows at most, then Show all with the count (R2). Show all presses the [filter card](#filter-cards) of that state, so
the list below shows only those rows, and the focus goes to the card. A second press on the card shows every row.

```html
<div class="s-stack">
  <section class="s-card" aria-labelledby="na-h">
    <header><div class="s-card-head"><h2 id="na-h">Needs attention</h2></div><div class="s-card-acts"><button class="s-btn s-btn3" type="button" data-filter-for="na-requests" data-filter="late">Show all 6</button></div></header>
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
  <div class="s-fcards" role="group" aria-label="Show only">
    <button class="s-fcard" type="button" aria-pressed="false" data-tone="danger" data-filter-for="na-requests" data-filter="late"><span class="s-fcard-n">6</span><span class="s-fcard-k">Late</span></button>
    <button class="s-fcard" type="button" aria-pressed="false" data-filter-for="na-requests" data-filter="unassigned"><span class="s-fcard-n">2</span><span class="s-fcard-k">Unassigned</span></button>
  </div>
  <section class="s-card" aria-label="Requests waiting">
    <div class="s-scroll"><table class="s-tbl" id="na-requests">
      <thead><tr><th>Request</th><th>Reason</th><th>State</th><th class="s-col-low">Owner</th><th>Due</th></tr></thead>
      <tbody>
        <tr data-filter="late"><td><a href="#">REQ-1047</a></td><td data-label="Reason">Supplier is not approved yet</td><td data-label="State"><span class="s-tag s-tag--bad">Late</span></td><td class="s-col-low" data-label="Owner">Alex Morgan</td><td data-label="Due">Today, 09:00</td></tr>
        <tr data-filter="late unassigned"><td><a href="#">REQ-1042</a></td><td data-label="Reason">Over the team's budget</td><td data-label="State"><span class="s-tag s-tag--bad">Late</span></td><td class="s-col-low" data-label="Owner">Nobody yet</td><td data-label="Due">Today, 11:00</td></tr>
        <tr data-filter="late"><td><a href="#">REQ-1039</a></td><td data-label="Reason">Cost centre is closed</td><td data-label="State"><span class="s-tag s-tag--bad">Late</span></td><td class="s-col-low" data-label="Owner">Mei Chen</td><td data-label="Due">Today, 12:00</td></tr>
        <tr data-filter="late"><td><a href="#">REQ-1035</a></td><td data-label="Reason">Supplier is not approved yet</td><td data-label="State"><span class="s-tag s-tag--bad">Late</span></td><td class="s-col-low" data-label="Owner">Daniel Ruiz</td><td data-label="Due">Today, 14:00</td></tr>
        <tr data-filter="late"><td><a href="#">REQ-1030</a></td><td data-label="Reason">Over the team's budget</td><td data-label="State"><span class="s-tag s-tag--bad">Late</span></td><td class="s-col-low" data-label="Owner">Priya Shah</td><td data-label="Due">Today, 15:00</td></tr>
        <tr data-filter="late"><td><a href="#">REQ-1026</a></td><td data-label="Reason">Cost centre is closed</td><td data-label="State"><span class="s-tag s-tag--bad">Late</span></td><td class="s-col-low" data-label="Owner">Alex Morgan</td><td data-label="Due">Today, 16:00</td></tr>
        <tr><td><a href="#">REQ-1051</a></td><td data-label="Reason">Over the team's budget</td><td data-label="State"><span class="s-tag s-tag--wait">Waiting</span></td><td class="s-col-low" data-label="Owner">Mei Chen</td><td data-label="Due">Today, 17:00</td></tr>
        <tr data-filter="unassigned"><td><a href="#">REQ-1044</a></td><td data-label="Reason">Cost centre is closed</td><td data-label="State"><span class="s-tag s-tag--wait">Waiting</span></td><td class="s-col-low" data-label="Owner">Nobody yet</td><td data-label="Due">21 Dec, 12:00</td></tr>
      </tbody>
    </table></div>
  </section>
</div>
```

- One table of what needs attention, over one list, and only on a list page. A record keeps ten rows a table, and a dashboard its
  rows due today (R2).
- It shows the rows of one state, the most pressing first, and its Show all names that state's card. A list that filters on its
  server makes Show all a link to the list's address with that filter (U7).
- Not shown when nothing needs attention. Then the page starts with its filter cards.

### Previous and next

On a record opened from a list: the one before and the one after, in the order of that list, and where this one is (U6).

```html
<div class="s-cluster s-cluster--tight">
  <span class="s-muted">3 of 12 waiting</span>
  <button class="s-icbtn" type="button" aria-label="Previous request"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-left"/></svg></button>
  <button class="s-icbtn" type="button" aria-label="Next request"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-right"/></svg></button>
</div>
```

### List beside the record

For working down a pile on a wide window: the list stays, and each record opens beside it. Under 62rem the record takes the page, and the way back is the list.

```html
<div class="s-beside">
  <section class="s-card s-beside-l"><ul class="s-rows">
    <li><a class="s-rows-i" href="#" aria-current="true"><span class="s-rows-m"><span class="s-rows-t">REQ-1051</span><span class="s-rows-s">Over the team's budget</span></span><span class="s-rows-e">17:00</span></a></li>
    <li><a class="s-rows-i" href="#"><span class="s-rows-m"><span class="s-rows-t">REQ-1049</span><span class="s-rows-s">Supplier not approved</span></span><span class="s-rows-e">17:00</span></a></li>
  </ul></section>
  <section class="s-card s-beside-r"><header><div class="s-card-head"><h2>REQ-1051</h2><span class="s-tag s-tag--wait">Waiting</span></div></header><div class="s-card-body"><p>Over the team's budget by USD 1,250.</p></div></section>
</div>
```

A person may move the edge between the two, to read longer rows or a wider record. They drag it, or go to it and use the arrows, and it
is kept for them (U7).

```html
<div class="s-beside">
  <section class="s-card s-beside-l" id="lb-list" aria-label="Waiting requests"><ul class="s-rows">
    <li><a class="s-rows-i" href="#" aria-current="true"><span class="s-rows-m"><span class="s-rows-t">REQ-1051</span><span class="s-rows-s">Over the team's budget</span></span><span class="s-rows-e">17:00</span></a></li>
    <li><a class="s-rows-i" href="#"><span class="s-rows-m"><span class="s-rows-t">REQ-1049</span><span class="s-rows-s">Supplier not approved</span></span><span class="s-rows-e">17:00</span></a></li>
    <li><a class="s-rows-i" href="#"><span class="s-rows-m"><span class="s-rows-t">REQ-1044</span><span class="s-rows-s">Six requests in an hour</span></span><span class="s-rows-e">Tomorrow</span></a></li>
  </ul></section>
  <div class="s-beside-sep" role="separator" tabindex="0" aria-orientation="vertical" aria-label="Width of the list" aria-controls="lb-list" aria-valuenow="30" aria-valuemin="20" aria-valuemax="50"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#drag"/></svg></div>
  <section class="s-card s-beside-r"><header><div class="s-card-head"><h2>REQ-1051</h2><span class="s-tag s-tag--wait">Waiting</span></div></header><div class="s-card-body"><p>Over the team's budget by USD 1,250.00.</p></div></section>
</div>
```

- `s-beside-sep` stands between the two, with `aria-controls` naming the list, and its place as a share of the whole width, 0 to 100:
  `aria-valuenow`, and the least and most the list may take in `aria-valuemin` and `aria-valuemax`.
- The keys are the W3C's for a window splitter: Left and Right move it by 2, Home and End to the least and the most, and Enter makes the
  list as narrow as it may be, then puts it back. A press picks it up and the next press puts it down, for a person who cannot drag (Y10).
  A double press puts it back as it was made. `tables.js` moves it, keeps `aria-valuenow` true, and keeps the place in this browser, by
  the list's id.
- Under 62rem the record takes the page, so there is no edge.

## 5. Data

### Table

The first column identifies the row and opens it. Six columns is comfortable and eight is the limit.
Numbers are right aligned. `data-label` on every cell but the first is the column's name, which the
phone layout shows beside the value, or says with it on a small card.

```html
<section class="s-card">
  <header><div class="s-card-head"><h2>Flagged</h2></div></header>
  <div class="s-scroll s-scroll--page">
    <table class="s-tbl">
      <thead><tr><th>Request</th><th>Reason</th><th class="s-num">Cost</th><th>Priority</th><th class="s-col-low">Queue</th></tr></thead>
      <tbody>
        <tr tabindex="0"><td><a href="#">REQ-1047</a></td><td data-label="Reason">New supplier, then a large order</td><td class="s-num" data-label="Cost">USD 18,400</td><td data-label="Priority"><span class="s-tag s-tag--bad">High</span></td><td class="s-col-low" data-label="Queue">Suppliers</td></tr>
        <tr tabindex="0"><td><a href="#">REQ-1053</a></td><td data-label="Reason">Six requests in an hour</td><td class="s-num" data-label="Cost">USD 845</td><td data-label="Priority"><span class="s-tag s-tag--wait">Medium</span></td><td class="s-col-low" data-label="Queue">Purchases</td></tr>
      </tbody>
    </table>
  </div>
  <div class="s-listfoot"><span class="s-listfoot-n">26 to 50 of 128</span><nav class="s-pager" aria-label="Pages"><button class="s-icbtn" type="button" aria-label="Previous page"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-left"/></svg></button><a class="s-pager-i" href="#">1</a><a class="s-pager-i" href="#" aria-current="page">2</a><a class="s-pager-i" href="#">3</a><span class="s-pager-gap" aria-hidden="true">...</span><a class="s-pager-i" href="#">6</a><button class="s-icbtn" type="button" aria-label="Next page"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-right"/></svg></button></nav></div>
</section>
```

- A column the list can be sorted by has a button in its head (`s-sort`, with a chevron), and the
  head carries `aria-sort` while it is the order. Only one column at a time.
- To act on several rows, the first column is a checkbox and a [selection bar](#selection-bar) appears. The head has `<th class="s-sel" scope="col"><input type="checkbox" aria-label="Choose every row shown"></th>` and each row `<td class="s-sel"><input type="checkbox" aria-label="Choose REQ-1047"></td>`.
- `s-scroll` keeps a wide table inside its section. On a list page add `s-scroll--page`: the head then stays at the top of the page while the rows go
  by. `--h` on `s-scroll` caps its height, only inside a record or a drawer.
- `tabindex="0"` on a row makes it a row that opens. Enter opens the record and Space the drawer.
- On a phone a row that opens is a small card (P14). Its name and its state, the cell with an `s-tag`, stand on the first line,
  and the other values follow, three lines at most. Choose the columns so they fit, and mark the rest `s-col-low`. A row that does
  not open, such as a table of controls, keeps every value beside its column's name.
- On a phone each cell is one line, its column's name and its value. A value that mixes words with a link, a tag or a code is
  one element, such as a `<span>`, so it stays together. On a small card the column the list is sorted by keeps its name in
  sight, such as Due, from the head's `aria-sort`.
- `s-col-low`, on the head and on every cell of a column, lets that column step aside when the list
  is narrow, and on a phone. The drawer and the record still show it.
- `s-nowrap` keeps a short id on one line. Do not put it on a hash or a path, which have to wrap.
- Show a person's name, with the id in the tooltip. Shorten a long id in a list, never in the record.
- No stripes down the side of a row, and no coloured rows. One coloured tag in a row at most.
- `s-tbl--dense` has 36 px rows, for people who compare all day, chosen by each person in the Columns menu ([Compact rows](#compact-rows), U10).
- An empty cell is empty. No dash and no "N/A" (W11).
- A list people work in all day may let each person choose its [columns](#columns-a-person-chooses) and their [widths](#column-widths), open a row's
  [details](#row-details) under it, and change a value [in its cell](#value-edited-in-place). `tables.js` does these.

### Parts of a table

A total under its column, rows under a small heading, a first column that stays while the rest scrolls sideways, and an act at the end of a row.

```html
<section class="s-card"><div class="s-scroll"><table class="s-tbl">
  <thead><tr><th class="s-col-pin">Team</th><th class="s-num">Requests</th><th class="s-num">Cost</th><th class="s-end"><span class="s-sr">Acts</span></th></tr></thead>
  <tbody>
    <tr class="s-tbl-g"><th colspan="4" scope="rowgroup">North office</th></tr>
    <tr><td class="s-col-pin"><a href="#">Field sales</a></td><td class="s-num" data-label="Requests">412</td><td class="s-num" data-label="Cost">USD 182,045.00</td><td class="s-end"><button class="s-btn s-btn3" type="button">Review</button></td></tr>
    <tr><td class="s-col-pin"><a href="#">Support</a></td><td class="s-num" data-label="Requests">96</td><td class="s-num" data-label="Cost">USD 21,100.00</td><td class="s-end"><button class="s-btn s-btn3" type="button">Review</button></td></tr>
  </tbody>
  <tfoot><tr><td class="s-col-pin">Total</td><td class="s-num" data-label="Requests">508</td><td class="s-num" data-label="Cost">USD 203,145.00</td><td></td></tr></tfoot>
</table></div></section>
```

### Columns a person chooses

A list people use all day lets each of them hide the columns they do not need. The Columns menu stands on the section's
title line, and the choice is kept for that person (U7).

```html
<section class="s-card">
  <header>
    <div class="s-card-head"><h2>Requests</h2></div>
    <div class="s-card-acts"><div class="s-more">
      <button class="s-btn s-btn3" type="button" aria-haspopup="menu" aria-expanded="false" data-pop="cc-cols"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#columns"/></svg>Columns</button>
      <div class="s-more-menu" id="cc-cols" role="menu" aria-label="Columns shown" data-cols="cc-requests" hidden>
        <button class="s-more-i" type="button" role="menuitemcheckbox" aria-checked="true" aria-disabled="true">Request</button>
        <button class="s-more-i" type="button" role="menuitemcheckbox" aria-checked="true" data-col="owner">Owner</button>
        <button class="s-more-i" type="button" role="menuitemcheckbox" aria-checked="true" data-col="team">Team</button>
        <button class="s-more-i" type="button" role="menuitemcheckbox" aria-checked="true" data-col="cost">Cost</button>
        <button class="s-more-i" type="button" role="menuitemcheckbox" aria-checked="false" data-col="raised">Raised</button>
      </div>
    </div></div>
  </header>
  <div class="s-scroll">
    <table class="s-tbl" id="cc-requests">
      <thead><tr><th>Request</th><th data-col="owner">Owner</th><th data-col="team">Team</th><th class="s-num" data-col="cost">Cost</th><th data-col="raised">Raised</th></tr></thead>
      <tbody>
        <tr><td><a href="#">REQ-1047</a></td><td data-label="Owner">Alex Morgan</td><td data-label="Team">Field sales</td><td class="s-num" data-label="Cost">USD 18,400.00</td><td data-label="Raised">18 Dec</td></tr>
        <tr><td><a href="#">REQ-1053</a></td><td data-label="Owner">Mei Chen</td><td data-label="Team">Support</td><td class="s-num" data-label="Cost">USD 845.00</td><td data-label="Raised">17 Dec</td></tr>
        <tr><td><a href="#">REQ-1058</a></td><td data-label="Owner">Daniel Ruiz</td><td data-label="Team">Facilities</td><td class="s-num" data-label="Cost">USD 2,300.00</td><td data-label="Raised">16 Dec</td></tr>
      </tbody>
    </table>
  </div>
</section>
```

- `data-cols` on the menu names the table's `id`, and `data-col` names a column, on its item and on its head. Write the menu as it opens the
  first time: an item with `aria-checked="false"` starts hidden.
- The first column names the row, so it always stays: its item is ticked and `aria-disabled="true"`.
- Each item is a `menuitemcheckbox` (Menu of actions). Space or Enter ticks it and the menu stays open; Escape closes it.
- `tables.js` hides the column's cells, the rows that arrive later too, and keeps the choice in this browser, by the table's id. Load it after
  `kit.min.js`: `<script src="/design/tables.js" defer></script>`. A product with its own script keeps the choice for the person, not in the address.
- Offer only columns somebody needs. Eight shown is still the limit (Table).
- The same menu holds the person's choice of [compact rows](#compact-rows), after a line.

### Compact rows

Rows of 36 px instead of 52, for a person who compares rows all day (U10). The choice is the person's, in the list's Columns
menu, after its columns, and it is kept for them. Everybody starts roomy. The type stays 14 px in both.

```html
<section class="s-card">
  <header>
    <div class="s-card-head"><h2>Requests</h2></div>
    <div class="s-card-acts"><div class="s-more">
      <button class="s-btn s-btn3" type="button" aria-haspopup="menu" aria-expanded="false" data-pop="dn-cols"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#columns"/></svg>Columns</button>
      <div class="s-more-menu" id="dn-cols" role="menu" aria-label="Columns and rows" data-cols="dn-requests" hidden>
        <button class="s-more-i" type="button" role="menuitemcheckbox" aria-checked="true" aria-disabled="true">Request</button>
        <button class="s-more-i" type="button" role="menuitemcheckbox" aria-checked="true" data-col="owner">Owner</button>
        <button class="s-more-i" type="button" role="menuitemcheckbox" aria-checked="true" data-col="cost">Cost</button>
        <hr class="s-more-sep">
        <div role="group" aria-labelledby="dn-rows"><span class="s-opt-h" id="dn-rows">Rows</span>
          <button class="s-more-i" type="button" role="menuitemradio" aria-checked="true" data-dense="false">Roomy</button>
          <button class="s-more-i" type="button" role="menuitemradio" aria-checked="false" data-dense="true">Compact</button>
        </div>
      </div>
    </div></div>
  </header>
  <div class="s-scroll">
    <table class="s-tbl" id="dn-requests">
      <thead><tr><th>Request</th><th data-col="owner">Owner</th><th class="s-num" data-col="cost">Cost</th></tr></thead>
      <tbody>
        <tr><td><a href="#">REQ-1047</a></td><td data-label="Owner">Alex Morgan</td><td class="s-num" data-label="Cost">USD 18,400.00</td></tr>
        <tr><td><a href="#">REQ-1053</a></td><td data-label="Owner">Mei Chen</td><td class="s-num" data-label="Cost">USD 845.00</td></tr>
        <tr><td><a href="#">REQ-1058</a></td><td data-label="Owner">Daniel Ruiz</td><td class="s-num" data-label="Cost">USD 2,300.00</td></tr>
      </tbody>
    </table>
  </div>
</section>
```

- Rows is a group of two `menuitemradio`, Roomy and Compact, with `data-dense="false"` and `"true"`. The arrows reach them as any
  item of the menu, Space or Enter chooses one, and the menu stays open.
- `tables.js` puts `s-tbl--dense` on the table, ticks the choice and keeps it in this browser with the table's columns, by its
  id. A product with its own script keeps it for the person, not in the address (U7).
- Never compact to make a busy page fit: cut it in the order of R5. On a phone the table is cards, so the menu leaves Rows out
  there.
- In a list's filter row, the Columns menu stands last. On a phone it folds behind Filters with the menus. The list screen has
  one (`add list`).

### Column widths

A person makes a column wider to read a long reason, or narrower to see more. They drag the edge of its head, or go to
the edge and use the arrows. The widths are kept for that person (U7).

```html
<section class="s-card"><div class="s-scroll">
  <table class="s-tbl" id="cw-requests" data-resize>
    <thead><tr><th>Request</th><th>Reason</th><th>Owner</th><th class="s-num">Cost</th></tr></thead>
    <tbody>
      <tr><td><a href="#">REQ-1051</a></td><td data-label="Reason">Over the team's budget for the quarter</td><td data-label="Owner">Mei Chen</td><td class="s-num" data-label="Cost">USD 6,250.00</td></tr>
      <tr><td><a href="#">REQ-1049</a></td><td data-label="Reason">Supplier not approved yet</td><td data-label="Owner">Priya Shah</td><td class="s-num" data-label="Cost">USD 1,120.00</td></tr>
      <tr><td><a href="#">REQ-1044</a></td><td data-label="Reason">Six requests from one person in an hour</td><td data-label="Owner">Alex Morgan</td><td class="s-num" data-label="Cost">USD 940.00</td></tr>
    </tbody>
  </table>
</div></section>
```

- `data-resize` and an `id` on the table. `tables.js` puts an edge at the end of each head:
  `<span class="s-colsize" role="separator" aria-orientation="vertical" tabindex="0">`, named "Width of Reason", with its width in
  `aria-valuenow` and its least and most in `aria-valuemin` and `aria-valuemax`. A product that draws its own table writes the same.
- The keys are the W3C's for a window splitter: Left and Right move the edge by 16 px, Home makes the column as narrow as it may be,
  End as wide as the section. Without dragging, a press on the edge picks it up and the next press puts it down there (Y10); Escape
  puts it back. A double press puts the column back as it was made.
- A column is never narrower than 7rem (`--nt-w-xs`) or its longest word, and its words wrap, never cut. The last column takes what is
  left, so it has no edge, and the column of ticks has none either.
- The edge shows when the head is pointed at, and is blue while it moves. On a phone the table is cards, and there are no edges.
- A table that is too wide needs fewer columns (Columns a person chooses, `s-col-low`), not narrower ones.

### Row details

A row that opens to show more under it: what a person needs to decide from the list, without leaving it. The button in
its first cell opens and closes it; the name beside the button still opens the record.

```html
<section class="s-card"><div class="s-scroll"><table class="s-tbl">
  <thead><tr><th>Request</th><th>Reason</th><th class="s-num">Cost</th><th>Priority</th></tr></thead>
  <tbody>
    <tr><td><div class="s-cluster s-cluster--tight"><button class="s-icbtn s-expand-b" type="button" aria-expanded="true" aria-controls="rd-1047" aria-label="Details of REQ-1047"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-right"/></svg></button><a href="#">REQ-1047</a></div></td><td data-label="Reason">New supplier, then a large order</td><td class="s-num" data-label="Cost">USD 18,400.00</td><td data-label="Priority"><span class="s-tag s-tag--bad">High</span></td></tr>
    <tr class="s-expand" id="rd-1047"><td colspan="4"><dl class="s-kv"><dt>Requester</dt><dd>Alex Morgan</dd><dt>Supplier</dt><dd>Added today by Daniel Ruiz</dd><dt>Earlier orders</dt><dd>None from this supplier</dd></dl></td></tr>
    <tr><td><div class="s-cluster s-cluster--tight"><button class="s-icbtn s-expand-b" type="button" aria-expanded="false" aria-controls="rd-1053" aria-label="Details of REQ-1053"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-right"/></svg></button><a href="#">REQ-1053</a></div></td><td data-label="Reason">Six requests in an hour</td><td class="s-num" data-label="Cost">USD 845.00</td><td data-label="Priority"><span class="s-tag s-tag--wait">Medium</span></td></tr>
    <tr class="s-expand" id="rd-1053" hidden><td colspan="4"><dl class="s-kv"><dt>Requester</dt><dd>Priya Shah</dd><dt>Requests today</dt><dd>6, all under USD 200.00</dd></dl></td></tr>
  </tbody>
</table></div></section>
```

- The button is `s-expand-b` with `aria-expanded` and `aria-controls`, which names the row of details, and a name that says whose details. Enter or
  Space opens and closes it, as the W3C's disclosure does. `kit.js` turns the chevron and shows the row; a product's own script sets the same two.
- The row of details is `s-expand`, with one cell that spans every column. It holds facts, a few rows or a note: never a form, and never a second table.
- It is not a row that opens: a row with `tabindex="0"` opens the record or the drawer, and does not also open in place. One of the two in a list.
- On a phone the details are the end of the row's card.

### What changed

A change waiting for a second person: each value now and after, only the ones that differ. What goes is struck through and what comes is marked, so it reads
without colour. The whole screen is [Decision](guides/SCREENS.md#decision).

```html
<section class="s-card"><table class="s-tbl">
  <thead><tr><th>Value</th><th>Now</th><th>After approval</th></tr></thead>
  <tbody>
    <tr><th scope="row">Most without a second person</th><td data-label="Now"><del>USD 5,000</del></td><td data-label="After approval"><ins>USD 8,000</ins></td></tr>
    <tr><th scope="row">Told by email</th><td data-label="Now"></td><td data-label="After approval"><ins>North office</ins></td></tr>
  </tbody>
</table></section>
```

### Rows

A short list where each thing has a name and one line about it: linked records, files, people. Two columns or more of values are a table.

```html
<section class="s-card"><header><div class="s-card-head"><h2>Earlier requests</h2></div></header>
  <ul class="s-rows">
    <li><a class="s-rows-i" href="#"><span class="s-rows-m"><span class="s-rows-t">REQ-1024</span><span class="s-rows-s">2 Dec 2026, to Harbour Supplies Ltd</span></span><span class="s-rows-e">USD 4,100.00</span></a></li>
    <li><a class="s-rows-i" href="#"><span class="s-rows-m"><span class="s-rows-t">REQ-1019</span><span class="s-rows-s">18 Nov 2026, to Brightline Freight</span></span><span class="s-rows-e">USD 964.00</span></a></li>
  </ul></section>
```

### Tag

One word about state: an outcome, a severity, a status. The class says the meaning and the word says
it too, so colour is never the only signal. A tag is a state; a value somebody chose is a token
(Values in a field).

```html
<div class="s-cluster s-cluster--tight">
  <span class="s-tag s-tag--good">Approved</span>
  <span class="s-tag s-tag--wait">Waiting</span>
  <span class="s-tag s-tag--bad">Refused</span>
  <span class="s-tag s-tag--info">Asked the requester</span>
  <span class="s-tag">Draft</span>
  <span class="s-tag s-tag--ai">AI draft</span>
</div>
```

| Class | Meaning |
|---|---|
| `s-tag--good` | good, finished, passed |
| `s-tag--wait` | waiting for somebody, medium |
| `s-tag--bad` | refused, failed, late, high |
| `s-tag--info` | for information, in progress |
| `s-tag--ai` | a model wrote or proposed it |
| none | neutral |

- A stored value in capitals is shown as words (C4): the product turns `NEW_SUPPLIER` into
  "New supplier". `s-tag--caps` only lowers a single capitalised word, "DRAFT" to "Draft".
- The names in capitals (`s-APPROVE`, `s-REVIEW`, `s-DECLINE`, `s-HIGH`, `s-MEDIUM`, `s-CHALLENGE`, `s-AI`) draw the same tags for an older product. A new one uses
  the names above.

### Facts

The unchanging facts about one thing. `s-kv` inside a section, `s-props-l` in a record's side column.

```html
<dl class="s-kv">
  <dt>Requester</dt><dd>Daniel Ruiz</dd>
  <dt>Joined</dt><dd>14 Mar 2024</dd>
  <dt>Last login</dt><dd>15 Dec 2026, 07:12</dd>
</dl>
```

### Reasons

Why something was decided. The sentence and its points come first. The code it came from is small
print.

```html
<div>
  <div class="s-rc"><span class="code">MANY_1H</span><span>Six requests from one person in an hour</span><span class="w">+180</span></div>
  <div class="s-rc"><span class="code">NEW_SUPPLIER</span><span>The supplier was added today</span><span class="w">+95</span></div>
</div>
```

### Record

A page about one thing: title, state and actions on one line, then the answer, then the evidence. The
facts stand in a column on the right.

```html
<div class="s-record">
  <header class="s-record-head">
    <div class="s-record-t"><h1 class="s-h1">REQ-1051</h1><span class="s-record-pills"><span class="s-tag s-tag--wait">In review</span></span></div>
    <div class="s-record-acts"><button class="s-btn s-btn3" type="button">Reassign</button><button class="s-btn" type="button">Approve request</button></div>
  </header>
  <div class="s-record-grid">
    <div class="s-record-main"><section class="s-card"><header><div class="s-card-head"><h2>Why it was flagged</h2></div></header><div class="s-pad">Reasons, then evidence.</div></section></div>
    <aside class="s-record-props" aria-label="Properties"><dl class="s-props-l">
      <div class="s-props-r"><dt class="s-props-k">Owner</dt><dd class="s-props-v">Unassigned</dd></div>
      <div class="s-props-r"><dt class="s-props-k">Due</dt><dd class="s-props-v">Today, 17:00</dd></div>
    </dl></aside>
  </div>
</div>
```

- Only facts stand in the side column. A [conversation](#conversation), notes, a form or a chart is a section in the body, or a [drawer](#drawer) that opens from a button.

### Gate

A step a record waits at for a person: what it waits for, the note the step wrote, and the outcomes
this person may choose next, two to four of them (U25). When this person may not act, the sentence naming
who may stands in their place. It is drawn on a record and in the drawer beside a list.

```html
<div class="s-gate">
  <span class="s-tag s-tag--wait">Waiting for approval</span>
  <p class="s-gate-note">Alex Morgan asked for this rule to go live.</p>
  <div class="s-gate-acts"><button class="s-btn s-btn3" type="button">Send back</button><button class="s-btn s-btn3" type="button">Approve</button></div>
</div>
```

- Somebody who made a change never sees the button that approves it. Show `s-gate-who` instead:
  "Sam Okafor or another supervisor approves this."
- Each outcome is a button that names it. A second person's decision keeps Approve and Send back (U4). A fifth outcome, the
  rarest, goes in More: `check` finds more than four (U25).
- In a judgement with no usual answer the outcomes weigh the same: none solid, none focused first. In a queue each
  shows its key (`s-key`, U8).
- An outcome that ends the record without its act, such as Decline, asks for one reason in a [dialog](#dialog). One that cannot be
  undone asks first (U3), and stands apart (P5).
- Every way into the record, such as the work tray or a drawer, shows the same gate. Then the next one opens (U6).

### Journey line

The route one record took, station by station: what passed, where it is, what comes next. Each station says what it said itself
(approved, sent to review, declined, challenged, skipped), in a soft mark with its icon, never the colour of the final outcome. The one that
matters now, where the record is or what decided it, has a ring and a bold name. The way already travelled is light blue. Below 40rem of room
the line is a strip of marks with one caption under it.

```html
<div class="s-line-wrap">
  <ol class="s-line" aria-label="Where REQ-1047 is">
    <li class="s-line-st" data-state="passed"><a class="s-line-btn" href="#" tabindex="-1"><span class="s-line-ring"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#check"/></svg></span><span class="s-line-l">Sent</span><span class="s-line-sub">By Priya Shah, 18 Dec</span></a></li>
    <li class="s-line-st" data-state="passed" data-ink="approve"><a class="s-line-btn" href="#" tabindex="-1"><span class="s-line-ring"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#check"/></svg></span><span class="s-line-l">Budget</span><span class="s-line-sub">Within the team's budget</span><span class="s-sr">, approved</span></a></li>
    <li class="s-line-st" data-state="skipped"><a class="s-line-btn" href="#" tabindex="-1"><span class="s-line-ring"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#minus"/></svg></span><span class="s-line-l">Supplier</span><span class="s-line-sub">Not needed, an approved supplier</span><span class="s-sr">, skipped</span></a></li>
    <li class="s-line-st" data-state="current"><a class="s-line-btn" href="#" aria-current="step"><span class="s-line-ring"></span><span class="s-line-l">Manager</span><span class="s-line-sub">Waiting for Alex Morgan</span></a></li>
    <li class="s-line-st" data-state="next"><a class="s-line-btn" href="#" tabindex="-1"><span class="s-line-ring"></span><span class="s-line-l">Paid</span><span class="s-line-sub">Not yet</span></a></li>
  </ol>
  <p class="s-line-cap" aria-live="polite"><b>Manager</b>, 4 of 5. Waiting for Alex Morgan</p>
</div>
```

- A station's state is `data-state`: `passed`, `current`, `skipped` or `next`. What it said is `data-ink`: `approve` (`check` on green),
  `review` (`eye` on amber), `decline` (`close` on red) or `challenge` (`key` on blue); without one a passed station is a grey tick. A skipped
  station is `minus` on grey, and its line says why. Hidden words say what the mark shows (`s-sr`, ", approved").
- The station that matters now is `current`, with `aria-current="step"`: where a case is, or the step that decided. It carries its ink, or a
  blue dot when it has none. `data-burn="true"` rings it in red when its time has run out.
- `s-line-sub` is one short line, two at most. It is the station's own fact: "1 of 52 fired", "Not drafted yet".
- A station that opens something is a link, or a `button` with `data-href` for the way in and `data-go` for its words ("Open alert").
  The line is one Tab stop: every station but the current one has `tabindex="-1"`. `lines.js` gives the arrows, Home and End, and on a strip
  names a station in `s-line-cap` before it opens it. Write the caption for the current station, so it reads before any script has run.
- Seven stations at most. It shows where a record went; where a person is in their own work uses the marks ([Steps](#steps), the index).
- 1.13 markup, with `s-line-seg` between the stations and `s-line-dot` in the rings, still draws, without its segments and dots.

### Code

Code a person reads and copies, such as the expression a rule saves or a payload. Never edited here.
One frame: a strip with what it is and Copy, then the code, which wraps inside the frame
(`s-code-b--scroll` makes a wide payload scroll sideways instead). Highlight only what helps
reading: the fields, and the joining words.

```html
<div class="s-code">
  <div class="s-code-h"><span class="s-code-l">What the rule saves</span><button class="s-btn s-btn3" type="button">Copy</button></div>
  <pre class="s-code-b"><span class="c-f">feature.requester_count_1h</span> >= 3
<span class="c-k">and</span> <span class="c-f">request.team</span> in ["field_sales", "support"]</pre>
</div>
```

### Person

Who did it or whose it is: initials, the name and, if it helps, what they are. Several people overlap, and the rest are counted.

```html
<div class="s-cluster">
  <span class="s-person"><span class="s-av" aria-hidden="true">AM</span><span><b>Alex Morgan</b><small>Approver</small></span></span>
  <span class="s-person"><span class="s-av" aria-hidden="true">PS</span><span><b>Priya Shah</b><small>Requester</small></span></span>
  <span class="s-avs" role="img" aria-label="Alex Morgan, Mei Chen and 3 others"><span class="s-av s-av--sm">AM</span><span class="s-av s-av--sm">MC</span><span class="s-av s-av--sm">+3</span></span>
</div>
```

- Initials, not photographs and not a drawn face. In a table the name alone is enough.
- `kit.js` gives initials blue, teal or light blue from the name, so a person has the same colour on every page.
  `data-name` gives the full name when initials are shared; `s-c1`, `s-c2` or `s-c3` sets the colour. Never gold, which is near a warning (G14).
  The colour helps to find a person again; the name always says who it is.

### Tree

Things inside things: teams in an office, folders in a folder. A row with more inside opens, and a row without is the thing itself.

```html narrow
<ul class="s-tree">
  <li><button class="s-tree-i" type="button" aria-expanded="true"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-right"/></svg>North office<span class="s-tree-e">2</span></button>
    <ul><li><a class="s-tree-i" href="#" aria-current="true">Field sales<span class="s-tree-e">412</span></a></li><li><a class="s-tree-i" href="#">Support<span class="s-tree-e">96</span></a></li></ul></li>
  <li><button class="s-tree-i" type="button" aria-expanded="false"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-right"/></svg>Head office<span class="s-tree-e">6</span></button><ul><li><a class="s-tree-i" href="#">Finance</a></li></ul></li>
</ul>
```

- Three levels at most. It is for choosing a place in a structure, never the product's menu (M1).

### Notes on a record

What people wrote about a record, oldest first, and one field to add to it. What the product did by itself is in the [history](#history), not here.

```html
<ul class="s-remarks">
  <li><span class="s-av" aria-hidden="true">MC</span><div class="s-remarks-h"><b>Mei Chen</b><time datetime="2026-12-18T10:05">18 Dec, 10:05</time></div><p>Called the requester. The team needs the laptops and will send the quote.</p></li>
  <li><span class="s-av" aria-hidden="true">AM</span><div class="s-remarks-h"><b>Alex Morgan</b><time datetime="2026-12-18T11:20">18 Dec, 11:20</time></div><p>Quote received. It matches the cost. <span class="s-at" data-value="p-103">Daniel Ruiz</span>, it is yours to approve.</p></li>
</ul>
```

- A note cannot be changed after it is saved. A correction is a new note.
- The field to add one is a [note with mentions](#mention). A person named in a note shows as their name, in `s-at`.

### Files

Files on a record or on their way to it: the name, the size, how far it is, and what went wrong in words.

```html narrow
<ul class="s-files">
  <li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#file"/></svg><span><b>quote-2231.pdf</b><small>214 KB, added by Mei Chen</small></span><button class="s-icbtn" type="button" aria-label="Remove quote-2231.pdf"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></li>
  <li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#file"/></svg><span><b>statement-november.pdf</b><small>1.2 of 3.4 MB</small></span><button class="s-icbtn" type="button" aria-label="Stop statement-november.pdf"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button><div class="s-meter" role="progressbar" aria-valuenow="35" aria-valuemin="0" aria-valuemax="100" aria-label="Sending statement-november.pdf"><i style="--f:35"></i></div></li>
  <li data-state="bad"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#alert"/></svg><span><b>photo.heic</b><small>This kind of file cannot be opened. Send a PDF, PNG or JPG.</small></span><button class="s-icbtn" type="button" aria-label="Remove photo.heic"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></li>
</ul>
```

### Pictures

Photographs that belong to a record, small, in the order they came. Pressing one opens it whole in a [dialog](#dialog) or as a [document](#document).

```html
<ul class="s-pics">
  <li><button type="button" aria-label="Open front-bumper.jpg"><img src="quote-2231-1.svg" alt=""></button><span>front-bumper.jpg</span></li>
  <li><button type="button" aria-label="Open lamp.jpg"><img src="quote-2231-1.svg" alt=""></button><span>lamp.jpg</span></li>
</ul>
```

- The name is under it, or what it shows if somebody said so. A picture that did not load keeps its place and its name.

### Document

A file people must read to decide, shown where they decide. Its bar names it and gives the way to keep it. The page stays white in the dark theme, because it is paper.

```html
<div class="s-doc" style="--h:14rem">
  <div class="s-doc-h"><b>quote-2231.pdf</b><span class="s-muted">Page 1 of 2</span><button class="s-icbtn" type="button" aria-label="Download quote-2231.pdf"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#download"/></svg></button></div>
  <div class="s-doc-b" tabindex="0" role="region" aria-label="quote-2231.pdf, page 1"><img src="quote-2231-1.svg" alt="Quote 2231, page 1"></div>
</div>
```

## 6. The form page

### Form page

A long form is one page with an index, not a wizard, because the people who use it use it often
(L8). At desktop width the index stands beside the form, with the reading of what it will save under
it. At phone width the index stays at the top as a row of marks with the current part's name, and
the reading moves into the form. The save bar is docked to the bottom.

```html frame
<div class="s-formpage">
  <div class="s-formpage-main">
    <nav class="s-index-strip" aria-label="Parts of the form"><ol><li><a href="#" aria-current="step"><span class="s-mark" data-s="now">1</span></a></li><li><a href="#"><span class="s-mark">2</span></a></li></ol><span class="s-index-strip-t">Definition</span><span class="s-index-strip-n">1 of 2</span></nav>
    <section class="s-card">
      <header class="s-head2"><div class="s-head2-row"><h2>Definition</h2></div><p class="s-card-desc">What the rule is called and where it applies.</p></header>
      <div class="s-card-body"><div class="s-field"><label for="fp-n">Rule name</label><input class="s-input s-w-l" id="fp-n" value="Many requests at once"></div></div>
    </section>
    <div class="s-savebar"><span class="s-savebar-n"><b>Not saved yet.</b> Both parts are filled in.</span><button class="s-btn s-btn3" type="button">Cancel</button><button class="s-btn" type="button">Save rule</button></div>
  </div>
  <div class="s-formpage-aside">
    <nav aria-label="Parts of the form"><span class="s-aside-h">Parts</span>
      <ol class="s-index"><li><a href="#" aria-current="step"><span class="s-mark" data-s="now">1</span>Definition</a></li><li><a href="#"><span class="s-mark">2</span>Conditions</a></li></ol>
    </nav>
  </div>
</div>
```

- One column for the form, at most 46rem (L6). A section can be wider when what it holds is wider,
  such as a list of conditions or a chart; the fields in it keep their own widths.
- A part has one name: the same in the index, on its section and in the save bar (C5).

### Index and marks

One set of marks for where a person is, in the index, the strip, a path and steps (C6): a green tick
is done, a blue disc with its number is here, a ring with its number is to come, a red mark is a
problem. Each mark keeps its words for a screen reader.

```html
<ol class="s-index">
  <li><a href="#"><span class="s-mark" data-s="done"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#check"/></svg></span>Definition<span class="s-sr">, done</span></a></li>
  <li><a href="#" aria-current="step"><span class="s-mark" data-s="now">2</span>Conditions<span class="s-sr">, you are here</span></a></li>
  <li><a href="#"><span class="s-mark" data-s="bad">!</span>Scoring<span class="s-sr">, needs a change</span><span class="s-index-n">1 to fix</span></a></li>
  <li><a href="#"><span class="s-mark">4</span>Test<span class="s-sr">, to do</span></a></li>
</ol>
```

- Nothing looks like a spinner unless something is loading: no broken circles for "to do".

### Path

What happens to a record after it is saved, one line under each step.

```html
<ol class="s-path">
  <li><span class="s-mark" data-s="now">1</span><span class="s-path-t">Draft</span><span class="s-path-d">Saved into draft version 9.</span></li>
  <li><span class="s-mark">2</span><span class="s-path-t">Review</span><span class="s-path-d">A second person checks it.</span></li>
  <li><span class="s-mark">3</span><span class="s-path-t">Published</span><span class="s-path-d">It runs on new requests.</span></li>
  <li><span class="s-mark">4</span><span class="s-path-t">Watched</span><span class="s-path-d">Its alerts are measured daily.</span></li>
</ol>
```

### Empty part

A part of a form with nothing in it yet shows where its content will go, with the way to add it
(L10). Never a centred sentence in an empty band.

```html
<div class="s-slot"><span>No conditions yet. Add the first, or describe the rule and let the assistant propose them.</span><button class="s-add" type="button"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#plus"/></svg><span>Add condition</span></button></div>
```

### Save bar

Docked to the bottom edge of the page's column, never floating over it. It says whether there is anything to
save, and what is missing if something is (L9). The page keeps the bar's height free under the field
a person is in, so the bar never covers it (WCAG 2.4.11).

```html
<div class="s-savebar"><span class="s-savebar-n"><b>Not saved yet.</b> One condition is not finished.</span><button class="s-btn s-btn3" type="button">Cancel</button><button class="s-btn" type="button">Save rule</button></div>
```

- On a phone it runs the width of the screen, and its two buttons share it.

### Reading of the form

What the form will save, said in words, beside the form and under its index. Below 68rem it moves
into the form as `s-readback--inline`. It follows the form as
it changes. A word that stands for a field takes the person to that field. It cannot be edited.

```html
<div class="s-readback">
  <h3>The rule reads</h3>
  <p class="s-readback-t">When a request matches all of these: <span class="s-readback-v">at least 3 requests from the same person in the last hour</span>, and <span class="s-readback-v">the team is field_sales or support</span> <span class="s-readback-todo">(one more is not finished)</span>. Then <span class="s-readback-v">send it to review</span>.</p>
  <div class="s-readback-foot"><span>Last test: <b>4 of 4,326</b> requests in seven days</span><span>Saves into draft version 9</span></div>
</div>
```

## 7. Over the page

### Drawer

One row of a list at a glance, without leaving the list. It shows what decides the next step, and a
button to the full record. `data-drawer="open"` on `s-app` shows it: a column beside the list when
the shell has `data-col="split"` and the window is 1100 px or wider, a sheet over the page otherwise,
and the whole screen below 760 px, with Back.

```html frame
<aside class="s-drawer" id="req-1047" data-open="true" aria-labelledby="req-1047-h">
  <header class="s-drawer-head"><button class="s-btn s-btn3 s-drawer-back" type="button" data-close>Back</button><h2 class="s-drawer-title" id="req-1047-h" tabindex="-1">REQ-1047</h2><button class="s-icbtn" type="button" aria-label="Close" data-close><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></header>
  <div class="s-drawer-body"><dl class="s-kv"><dt>Priority</dt><dd><span class="s-tag s-tag--bad">High</span></dd><dt>Cost</dt><dd>USD 18,400</dd></dl></div>
  <div class="s-drawer-foot"><button class="s-btn" type="button">Open request</button></div>
</aside>
```

- Back shows only when the drawer covers the whole screen, and the close button hides then.
- The row's link or button opens it with `data-open` and the drawer's id, such as `data-open="req-1047"` on the link to the record.
  `kit.js` shows it and moves the focus to its title, so a screen reader says the drawer's name and its title. Back, Close and
  Escape close it (`data-close`), and the focus goes back to the row that opened it (Y3). The link still goes to the full record
  when the script is not there.
- Over the page, the rest of the page is inert while the drawer is open, so the focus and a screen reader stay in it. Beside the
  list, in a split view, the list stays in use.
- A drawer for every page, such as the [Help panel](#help-panel), stands after `s-app`, in the body. `kit.js` then marks the
  body, and the drawer is always a sheet over the page, which is dimmed. A press on the dim page closes it.
- The product fills the drawer with the row's record before it opens, or opens it with the row's words and fills the rest as they
  arrive (U1).
- Its solid button may show beside the page's, because it acts on the row, not on the page (C2).
- It holds what decides the next step, and no more (P16): the facts, the reasons, one table of five rows at most, one note and its
  acts. It may end in one closed [disclosure](#disclosure) for raw data, with nothing closed inside it. No tabs, and no form of more
  than three fields. More than that is the record's own page, behind its button.
- A drawer never opens a drawer or a dialog. Something that needs another step opens the record's page.

### Help panel

The help of one page, behind the help sign in the header, one press away on every page (U18). A [drawer](#drawer) over the page.
It holds what the page is for in one sentence, its keys, its words and a link to the guide, in 150 words at most. The `?` key
opens it at its keys (U8).

```html frame
<aside class="s-drawer s-help" id="help-ex" data-open="true" aria-labelledby="help-ex-h">
  <header class="s-drawer-head"><button class="s-btn s-btn3 s-drawer-back" type="button" data-close>Back</button><h2 class="s-drawer-title" id="help-ex-h" tabindex="-1">Help</h2><button class="s-icbtn" type="button" aria-label="Close help" data-close><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></header>
  <div class="s-drawer-body"><div class="s-stack">
    <p>The requests your teams sent that wait for a decision, the first due at the top.</p>
    <div class="s-stack s-stack--tight"><h3 data-keys tabindex="-1">Keys</h3>
      <dl class="s-kv"><dt><kbd>Enter</kbd></dt><dd>Open the request in focus</dd><dt><kbd>Esc</kbd></dt><dd>Close a menu, or this help</dd><dt><kbd>?</kbd></dt><dd>Show this help</dd></dl></div>
    <div class="s-stack s-stack--tight"><h3>Words</h3>
      <dl class="s-kv"><dt>Waiting</dt><dd>It needs a decision from you or your team.</dd><dt>Owner</dt><dd>Who decides it. Nobody yet means anyone may take it.</dd></dl></div>
    <p><a href="#">Guide to requests</a></p>
  </div></div>
</aside>
```

- It stands after `s-app`, as the last thing in the body, with `id="help"`. The help sign opens it:
  `<button class="s-icbtn" type="button" aria-label="Help" aria-controls="help" aria-keyshortcuts="?" data-open="help">`. Every
  finished page has one (`templates/shell.html`), filled from `templates/help.html`.
- `kit.js` opens it as it opens any drawer. The focus goes to its title, and the page under it waits inert and dimmed. Back,
  Close, Escape and a press on the dim page close it and give the focus back. `?` opens it with the focus on the heading marked `data-keys` and `tabindex="-1"`,
  unless the focus is in a field, a dialog or another drawer. Close is named "Close help", so it is not mistaken for a drawer's
  Close.
- At 1440 px it is a sheet over the right of the page, and the whole screen below 760 px, with Back.
- List only the keys that work on that page. A word is one the page uses and a person may not know, said in one line.
- Nothing a person must know before an act stands only here: that goes beside the act, in one line (R4).
- The guide is the product's own, in the same tab. No tour, no video and no second help sign.

### Dialog

A question that has to be answered before anything else. Use the browser's own `<dialog>` and open it
with `showModal()`, which holds the focus and closes on Escape. Its parts are 24 px apart.

```html frame
<dialog class="s-dialog" open>
  <div class="s-dialog-head"><h2>Delete this rule?</h2><button class="s-icbtn" type="button" aria-label="Close"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></div>
  <p>New requests will no longer be checked against it. Flags it already raised stay.</p>
  <div class="s-dialog-foot">
    <button class="s-btn s-btn3" type="button">Keep rule</button>
    <button class="s-btn s-btn--danger" type="button">Delete rule</button>
  </div>
</dialog>
```

- The title asks the question, and the buttons repeat the verb. Never "Are you sure?" with "Yes".
- Do not confirm an act that is easily undone. Do it and show a toast.
- One question (P16): no table, tabs or steps, three fields at most, and two acts in its foot. A list of up to five names is not a
  table. A dialog never opens a dialog. Work that needs more is a page.
- Never a dialog that only asks to be read, with one OK, Got it or Close (U26). That is a [toast](#toast), or a [note](#note) on
  the page.

An outcome that ends a record without its act, such as Decline, asks for one reason (U25). The reasons are a fixed list, six at
most: up to four are radio buttons, five or more a [dropdown](#dropdown) (F10). A note is asked only where the next person, a
policy or the law needs it, and has no hard limit.

```html frame
<dialog class="s-dialog" open aria-labelledby="dc-h">
  <div class="s-dialog-head"><h2 id="dc-h">Decline REQ-1047?</h2><button class="s-icbtn" type="button" aria-label="Close" data-close><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></div>
  <fieldset class="s-fieldset">
    <legend>Why</legend>
    <div class="s-radios">
      <label class="s-check"><input class="s-dot-i" type="radio" name="dc-why" required><span class="s-check-t">Not in the budget</span></label>
      <label class="s-check"><input class="s-dot-i" type="radio" name="dc-why"><span class="s-check-t">Supplier not approved</span></label>
      <label class="s-check"><input class="s-dot-i" type="radio" name="dc-why"><span class="s-check-t">Asked for twice</span></label>
      <label class="s-check"><input class="s-dot-i" type="radio" name="dc-why"><span class="s-check-t">Something else</span></label>
    </div>
  </fieldset>
  <div class="s-field"><div class="s-field-q"><label for="dc-note">Note for the requester</label><p class="s-hint" id="dc-note-h">Daniel Ruiz sees this on the request.</p></div><textarea class="s-input" id="dc-note" aria-describedby="dc-note-h"></textarea></div>
  <div class="s-dialog-foot">
    <button class="s-btn s-btn3" type="button" data-close>Keep request</button>
    <button class="s-btn" type="button" data-close data-toast="Declined. Daniel Ruiz is told">Decline request</button>
  </div>
</dialog>
```

- The reason is required, and the note is not, unless the reason is Something else. The product checks both before it declines (F9).
- The reasons are the same in the history and in the reports, so they can be counted later.
- Decline stands apart from the solid button of the record (P5), and the dialog's button says the same verb (W4).

### Toast

One line that confirms what a person just did. It goes away by itself, back down the edge it came
from (`s-out`), so it never carries an error somebody has to act on, or the only copy of anything.
Show it with `NovusKit.toast("Alert assigned to you")`, or `data-toast` on a button. `kit.js` has a
screen reader say it once, by a status that waits in the page (Y8), so the toast itself is not a status.
`s-toast-bad` says that the act just done did not happen and needs nothing more, such as "Not assigned:
somebody else took it"; it is said as an alert. A failure that needs a fix stays on the page as an error.

```html frame
<div class="s-toast">Alert assigned to you</div>
```

- Anything else a person should hear without moving, such as how many results a filter left, is said
  with `NovusKit.announce(words)`, or by a status written in the page before its words arrive.

### Selection bar

What is selected in a list, and what can be done to all of it. It stays in sight at the bottom of the
list while the list scrolls. It must sit outside the grid of the list: a sticky item in a grid stays
in its own cell.

```html
<div class="s-card s-selbar"><div class="s-card-foot"><span class="s-foot-n">3 alerts selected</span><div class="s-foot-acts"><button class="s-btn s-btn3" type="button">Assign</button><button class="s-btn s-btn3" type="button">Close as false positive</button></div></div></div>
```

## 8. Messages and states

### Note

Something true about this page that changes what the reader does: a consequence or a warning. One or
two lines. The line under a section title and a field's hint are not notes (C3).

```html
<div class="s-stack s-stack--peer">
  <div class="s-callout"><b class="s-callout-h">Figures run until midnight</b><div class="s-callout-b">Today's requests appear tomorrow.</div></div>
  <div class="s-callout s-callout--attention"><b class="s-callout-h">Two rules overlap</b><div class="s-callout-b">Both flag requests above USD 5,000.</div></div>
  <div class="s-callout s-callout--danger"><b class="s-callout-h">The feed stopped at 06:40</b><div class="s-callout-b">Requests since then have not been checked.</div></div>
</div>
```

- Do not use a note to explain how the page works.

What needs someone now, at the top of a dashboard or a list, is a note with its state's icon, and it may open the thing it is about.
Only when something has crossed a line: late, over a limit, stopped. At most two on a page.

```html
<div class="s-grid s-g2">
  <a class="s-callout s-callout--danger" href="#"><span class="s-callout-i"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#clock"/></svg></span><b class="s-callout-h">REQ-1047 is 40 minutes late</b><span class="s-callout-b">Supplier is not approved yet. USD 18,400.00.</span></a>
  <a class="s-callout s-callout--attention" href="#"><span class="s-callout-i"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#warning"/></svg></span><b class="s-callout-h">Field sales is over its budget</b><span class="s-callout-b">USD 1,250 over, so two requests wait.</span></a>
</div>
```

### Empty

A whole list or page with nothing in it: says what would be here and offers the one action that
fills it. An empty part of a form uses Empty part instead (L10).

```html
<div class="s-empty"><b>No flagged requests</b><span>New ones appear here as the rules flag them.</span><button class="s-btn s-btn3" type="button">See closed requests</button></div>
```

### Not allowed

A page or a part this person's role may not open: what it is, who may, and the way back. It never
shows the data it hides, not even a count. When the message is the whole page (not allowed, not found, down for work) it is `s-empty s-empty--page` with an `h1`.

```html
<div class="s-empty"><b>Only supervisors can see the audit log</b><span>Ask Sam Okafor or another supervisor if you need an entry from it.</span><a class="s-btn s-btn3" href="#">Back to requests</a></div>
```

### Loading

Holds the shape of what is coming, so the page does not jump when it comes (U1). The shapes show only
after 0.3 s, so a quick answer never flashes them, then breathe together for about ten seconds (V11, V12).

```html
<section class="s-card" aria-busy="true">
  <div class="s-pad s-stack" aria-hidden="true">
    <div class="s-cluster"><div class="s-skel s-skel-av"></div><div class="s-skel s-skel-title"></div></div>
    <div class="s-skel s-skel-line"></div>
    <div class="s-skel s-skel-line" style="--w:86%"></div>
    <div class="s-skel s-skel-line" style="--w:62%"></div>
    <div class="s-skel s-skel-panel"></div>
  </div>
  <p class="s-sr" role="status">Loading the request</p>
</section>
```

- Draw the shapes of what will come: a title, lines of text, a person, a panel. Not a spinner in the
  middle of an empty section.
- `--w` sets the width of a line. Make the last line of a paragraph shorter, as text is.
- The region says `aria-busy="true"` while it loads, and one line for screen readers says what is
  loading. The shapes themselves are hidden from them.

### Loading bar

A page or a list on its way while the old one stays in sight: after a filter changes, or when a
product moves to its next page without loading it again. A thin bar at the top of the region, which
shows only after 0.3 s and fills when the page is there (V11, V12).

```html narrow
<section class="s-card">
  <div class="s-loadbar" role="progressbar" aria-label="Loading the requests"></div>
  <div class="s-pad"><p>The list stays here, and can still be read, until the new one comes.</p></div>
</section>
```

- From a script: `NovusKit.wait("Loading the requests")` when it starts, `NovusKit.wait(false)` when it
  is there. It goes at the top of `s-main`, or of the region given second, and says `aria-busy`.
- When how far is known, give it `aria-valuenow` and `--f`, from 0 to 100. It only grows.
- One sign for one wait: never the bar and the shapes for the same list.

### Long work

Work that takes over ten seconds (U1): what it is doing, how far it is, what is left, and a way to stop. Over a minute, people go on working and the tray tells
them when it is done. Until how far is known, the bar is `s-meter s-meter--wait`, and a part goes across it.

```html narrow
<div class="s-job">
  <div class="s-job-h"><b>Reading the import file</b><span>1,240 of 3,600 rows</span></div>
  <div class="s-meter" role="progressbar" aria-valuenow="34" aria-valuemin="0" aria-valuemax="100" aria-label="Reading settlement file"><i style="--f:34"></i></div>
  <div class="s-job-f"><span>About 2 minutes left</span><button class="s-btn s-btn3" type="button">Stop</button></div>
</div>
```

### Error

What happened, what to do, and the reference to quote. Never a bare code and never a stack trace.

```html
<div class="s-err" role="alert">
  <div class="s-err-h">The list did not load</div>
  <p>The server took too long to answer. Try again, or narrow the dates.</p>
  <div class="s-err-c">Reference 7f3a-21c9</div>
  <button class="s-btn s-btn3" type="button">Try again</button>
</div>
```

### Steps

A process somebody goes through once, such as loading a file, in three to eight steps. The marks are the
index's marks. A form people use often is one page with an index, not steps (L8). First cut the fields
nobody needs; two steps left are one page.

```html
<ol class="s-steps">
  <li><span class="s-mark" data-s="done"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#check"/></svg></span>File</li>
  <li aria-current="step"><span class="s-mark" data-s="now">2</span>Columns</li>
  <li><span class="s-mark">3</span>Check</li>
</ol>
```

- `check` finds steps fewer than three or more than eight (L8). The step a person is on is `aria-current="step"`.

### Disclosure

Detail a few readers need. Closed at first, with a chevron that turns and never the browser's own
triangle (C10).

```html
<details class="s-det"><summary>Technical detail</summary><p class="s-muted">Rule set 14, published 2 December 2026.</p></details>
```

### Key to press

A key in a hint, such as the keys a list answers to. `s-key` is the same key on a button, shown only
when a keyboard is in use.

```html
<p class="s-hint"><kbd>Up</kbd> <kbd>Down</kbd> move, <kbd>Enter</kbd> choose, <kbd>Esc</kbd> close</p>
```

### Banner

One line across the top of the whole product, for what is true on every page: a test system, work planned for tonight, no connection. One at a time, the most serious (U26). The three kinds stand together here only to show them.

```html
<div class="s-stack s-stack--tight">
  <div class="s-banner">Test system. Nothing here moves money.</div>
  <div class="s-banner s-banner--attention" role="status">Requests stop for maintenance tonight, 23:00 to 01:00.</div>
  <div class="s-banner s-banner--danger" role="alert">No connection. What you type is kept and sent when it returns.</div>
</div>
```

- It is the first child of the body, before `s-app`. What concerns one page is a note on that page.
- When a second one is true, the more serious stays and the other waits until it goes. `check` finds two banners on a page
  that says its kind (U26).

### Session about to end

The person is warned two minutes before, and one press keeps them in (S11). It is an ordinary dialog that says how long is left.

```html frame still
<dialog class="s-dialog" open>
  <div class="s-dialog-head"><h2>Still there?</h2></div>
  <p>You will be signed out in <b>1 minute 40 seconds</b>. What you typed is kept.</p>
  <div class="s-dialog-foot"><button class="s-btn s-btn3" type="button">Sign out</button><button class="s-btn" type="button">Stay signed in</button></div>
</dialog>
```

### Spinner

Only where the shape of what is coming has no room: in a small panel, at the end of a list being added to. A button has its own (`aria-busy`).

```html
<div class="s-cluster s-cluster--tight" role="status"><span class="s-spinner" aria-hidden="true"></span>Looking up the supplier</div>
```

### New

Marks something new where it is, once, and goes when the person has used it (U18).

```html
<span class="s-new">New</span>
```

## 9. A model's work

### Draft

Violet means a model produced this, and nothing else is violet. The panel says so in words. Nothing
it wrote is saved, filed or sent until a person accepts it.

```html
<div class="s-ai-draft">
  <div class="s-ai-head2"><span class="s-tag s-tag--ai">AI draft</span>Summary of this request</div>
  <p class="s-ai-prose">Six requests came from one person within an hour, all for the same new supplier. Four of them are over the team's budget.</p>
  <div class="s-cluster"><button class="s-btn s-btn3" type="button">Use this text</button><button class="s-btn s-btn3" type="button">Discard</button></div>
</div>
```

### Proposed

When a model proposes parts of a form, a plain line on the section says so once, and each thing it
proposed carries the Proposed mark where it is, until a person changes it (C9, B6).

```html
<div class="s-stack s-stack--tight">
  <p class="s-ai-line"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#spark"/></svg><span><b>Assistant.</b> Proposed from your description. Check each condition; change or remove any that is wrong.</span></p>
  <span class="s-ai-mark"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#spark"/></svg><span>Proposed</span></span>
</div>
```

### Ask a model

The button that asks a model for something is outlined in violet.

```html
<button class="s-btn s-btn--ai" type="button">Draft a summary</button>
```

### Conversation

Asking the assistant, and its answer. The question stands at the right on a tint, the answer is plain text on the page, and what it used is listed under it and can be opened (U15).

```html narrow
<div class="s-chat">
  <div class="s-chat-q"><p>Why does REQ-1051 wait?</p></div>
  <div class="s-chat-a">
    <span class="s-ai-mark"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#spark"/></svg><span>Assistant</span></span>
    <p>It is over the team's budget by USD 1,250 <a class="s-ref" href="#src-1" aria-label="Source 1">1</a>. The supplier was added today <a class="s-ref" href="#src-2" aria-label="Source 2">2</a>.</p>
    <ul class="s-srcs"><li id="src-1"><span class="s-ref">1</span><a href="#">Budget, Field sales</a></li><li id="src-2"><span class="s-ref">2</span><a href="#">Supplier record, Harbour Supplies Ltd</a></li></ul>
    <div class="s-chat-acts"><button class="s-icbtn" type="button" aria-label="Copy the answer"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#copy"/></svg></button><button class="s-btn s-btn3" type="button">This is wrong</button></div>
  </div>
  <form class="s-chat-in" onsubmit="return false"><textarea aria-label="Ask about this request" rows="1" placeholder="Ask about this request"></textarea><div><span class="s-hint">It can be wrong. Check what it cites.</span><button class="s-btn" type="submit">Ask</button></div></form>
</div>
```

- While it answers, the text arrives with `s-caret` on its last line, and the button says Stop. The page does not scroll by itself if the person has scrolled up.
- An answer without a source says so: "Nothing in this record says why." It never fills the gap.
- How sure it is, is said in words with the reason, "Likely: two of three signs match", never as a percentage alone.
- What it offers to do is a [draft](#draft) or a [proposal](#proposed) that a person accepts. It has no name, no face and no jokes.

## 10. Condition builder

### Condition builder

A list of conditions that decides when something happens: a rule, a filter, an audience. One list,
joined by all or any, said once above it (B1). Each condition after the first starts with its joining
word, which follows that choice. Each condition is one control (B2): what it checks on the top line,
the test and the value on the line under it, in one frame, with its actions in one menu at the end of
the row (B5). The test fits the type of what is checked (B3).

```html
<div class="s-cb">
  <div class="s-cb-bar">
    <fieldset class="s-cb-join"><legend class="s-sr">Fire when</legend><span>Fire when</span>
      <span class="s-viewsw" role="radiogroup" aria-label="Fire when"><label class="s-viewsw-s"><input type="radio" name="cbj" value="all" checked>All</label><label class="s-viewsw-s"><input type="radio" name="cbj" value="any">Any</label></span>
      <span>of these are true</span></fieldset>
    <div class="s-viewsw" role="radiogroup" aria-label="Show"><label class="s-viewsw-s"><input type="radio" name="cbv" value="b" checked>Builder</label><label class="s-viewsw-s"><input type="radio" name="cbv" value="e">Expression</label></div>
  </div>
  <div class="s-cb-view">
    <ol class="s-cb-list" aria-label="Conditions">
      <li class="s-cb-row">
        <span class="s-cb-lead" aria-hidden="true">If</span>
        <div class="s-cb-box">
          <button class="s-select s-select--wrap s-cb-field" type="button" aria-haspopup="dialog" aria-expanded="false" aria-label="Condition 1, what it checks: requests from the same person in the last hour, proposed by the assistant"><svg class="ico s-cb-glyph" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#activity"/></svg><span class="s-cb-name">Requests from the same person in the last hour</span><span class="s-ai-mark"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#spark"/></svg><span>Proposed</span></span></button>
          <div class="s-cb-test">
            <select class="s-select s-cb-op" aria-label="Condition 1, test"><option selected>Is at least</option><option>Is at most</option><option>Is more than</option><option>Is less than</option></select>
            <div class="s-ctl s-cb-val"><input class="s-num" value="3" aria-label="Condition 1, value" aria-describedby="cb1-u"><span class="s-ctl-ad" id="cb1-u">requests</span></div>
          </div>
        </div>
        <button class="s-icbtn s-cb-more" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Condition 1 actions"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#more"/></svg></button>
      </li>
      <li class="s-cb-row">
        <span class="s-cb-lead" aria-hidden="true">and</span>
        <div class="s-cb-box">
          <button class="s-select s-select--wrap s-cb-field" type="button" aria-haspopup="dialog" aria-expanded="false" aria-label="Condition 2, what it checks: team"><svg class="ico s-cb-glyph" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#field"/></svg><span class="s-cb-name">Channel</span></button>
          <div class="s-cb-test">
            <select class="s-select s-cb-op" aria-label="Condition 2, test"><option selected>Is one of</option><option>Is not one of</option></select>
            <div class="s-ctl s-tagin s-cb-val"><span class="s-tok s-mono">field_sales<button type="button" aria-label="Remove field_sales"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></span><span class="s-tok s-mono">support<button type="button" aria-label="Remove support"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></span><input placeholder="Add a value" aria-label="Condition 2, values" role="combobox" aria-expanded="false"></div>
          </div>
        </div>
        <button class="s-icbtn s-cb-more" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Condition 2 actions"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#more"/></svg></button>
      </li>
      <li class="s-cb-row">
        <span class="s-cb-lead" aria-hidden="true">and</span>
        <div class="s-cb-box is-bool">
          <button class="s-select s-select--wrap s-cb-field" type="button" aria-haspopup="dialog" aria-expanded="false" aria-label="Condition 3, what it checks: supplier added this week"><svg class="ico s-cb-glyph" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#field"/></svg><span class="s-cb-name">Supplier added this week</span></button>
          <div class="s-cb-test">
            <span class="s-cb-is" aria-hidden="true">Is</span>
            <div class="s-cb-yn"><span class="s-viewsw" role="radiogroup" aria-label="Condition 3, value"><label class="s-viewsw-s"><input type="radio" name="cb3" value="yes" checked>Yes</label><label class="s-viewsw-s"><input type="radio" name="cb3" value="no">No</label></span></div>
          </div>
        </div>
        <button class="s-icbtn s-cb-more" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Condition 3 actions"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#more"/></svg></button>
      </li>
      <li class="s-cb-row is-todo">
        <span class="s-cb-lead" aria-hidden="true">and</span>
        <div class="s-cb-box">
          <button class="s-select s-select--wrap s-cb-field" type="button" aria-haspopup="dialog" aria-expanded="false" aria-label="Condition 4, what it checks: distinct suppliers for the team in the last 30 days" aria-describedby="cb4-need"><svg class="ico s-cb-glyph" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#activity"/></svg><span class="s-cb-name">Distinct suppliers for the team in the last 30 days</span></button>
          <div class="s-cb-test">
            <select class="s-select s-cb-op" aria-label="Condition 4, test"><option selected>Is at least</option></select>
            <div class="s-ctl s-cb-val"><input class="s-num" aria-label="Condition 4, value" aria-describedby="cb4-u cb4-need"><span class="s-ctl-ad" id="cb4-u">suppliers</span></div>
          </div>
        </div>
        <button class="s-icbtn s-cb-more" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Condition 4 actions"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#more"/></svg></button>
        <p class="s-cb-need" id="cb4-need"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#alert"/></svg><span>Needs a value</span></p>
      </li>
    </ol>
    <button class="s-add" type="button"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#plus"/></svg><span>Add condition</span></button>
  </div>
  <div class="s-cb-result"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#flask"/></svg><span class="s-cb-result-t" role="status"><span class="s-cb-count">3 of 4 conditions finished.</span>Changed since the last test, which matched <b>4 of 4,326</b> requests in seven days.</span><a class="s-cb-result-a" href="#">Test again</a></div>
</div>
```

The test by the type of what is checked (B3):

| Type | Tests | Value |
|---|---|---|
| A number | Is at least, Is at most, Is more than, Is less than, Is, Is not | a number with its unit inside |
| Yes or no | none: the line reads "Is" | Yes and No, as a segmented control |
| A list with known values | Is one of, Is not one of | tokens, picked from the known values only |
| Text | Is, Is not, Contains, Starts with | text |

How it behaves:

- **Picked, never typed (B4).** The top line opens the field picker. A person never types a code.
  Picking the same field again changes nothing.
- **One menu per row (B5).** Duplicate, Move up, Move down, then Remove, set apart and red. Moving keeps
  the focus on the row's menu button.
- **Proposed until owned (B6).** A condition a model proposed carries Proposed on its top line. Any
  change to it takes the mark away.
- **Words, builder and code are one rule (B7).** The reading beside the form and the Expression view
  follow the builder as it changes. Neither can be edited on its own. The Expression view is a Code
  block, with Copy.
- **No number that was not measured (B8).** A match count appears only after a test. A change to what
  the rule saves marks that result as old ("Changed since the last test") and the link reads "Test
  again"; it is never estimated.
- **Unfinished, said where it is.** A condition without a value carries an amber edge and "Needs a
  value" once the person leaves it (`is-todo`). If the person tries to save, it becomes a mistake:
  a red edge and the same words in red (`is-invalid`), like any field (F9). The reading and the expression leave it out and say
  so; the count says how many are finished; the index and the save bar say so too.
- **Groups inside groups are not offered.** Mixing and with or needs a second rule, or a change to how
  the rule is stored. Do not draw nesting the stored rule cannot hold.
- On a phone the condition is one column: what it checks, then the test, then the value, and the
  Proposed mark is its icon alone.

### Field picker

What a condition checks, picked from a searchable list grouped by subject (B4). The fields used most
by the organisation's live rules come first. Each item has its name, its code in small type under it,
a sign for what it is, and its type on the right. The current one is marked Chosen.

```html
<div class="s-pick is-static" role="dialog" aria-label="Choose what to check">
  <div class="s-pick-head"><div class="s-ctl s-filled"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#search"/></svg><input role="combobox" aria-expanded="true" aria-controls="pk-o" aria-autocomplete="list" placeholder="Search 163 fields and features" aria-label="Search fields and features"></div><span class="s-pick-count" aria-live="polite"></span></div>
  <div class="s-pick-body">
    <div class="s-pick-nav" role="group" aria-label="Groups">
      <button class="s-pick-cat is-on" type="button">Used most here<span class="s-pick-n">13</span></button>
      <span class="s-pick-nh">Features</span>
      <button class="s-pick-cat" type="button">Requester<span class="s-pick-n">37</span></button>
      <button class="s-pick-cat" type="button">Team<span class="s-pick-n">15</span></button>
      <span class="s-pick-nh">On the request</span>
      <button class="s-pick-cat" type="button">Request fields<span class="s-pick-n">19</span></button>
    </div>
    <ul class="s-pick-opts" id="pk-o" role="listbox">
      <li class="s-pick-opt is-act" role="option" aria-selected="true"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#field"/></svg><span class="s-pick-t"><span class="s-pick-l">Cost in USD</span><span class="s-pick-r">request.cost_usd</span></span><span class="s-pick-k">In 13 rules</span></li>
      <li class="s-pick-opt is-cur" role="option" aria-selected="false"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#field"/></svg><span class="s-pick-t"><span class="s-pick-l">Team</span><span class="s-pick-r">request.team</span></span><span class="s-pick-k">Chosen</span></li>
      <li class="s-pick-opt" role="option" aria-selected="false"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#activity"/></svg><span class="s-pick-t"><span class="s-pick-l">Requests from the same person in the last hour</span><span class="s-pick-r">feature.requester_count_1h</span></span><span class="s-pick-k">Number</span></li>
    </ul>
  </div>
  <div class="s-pick-foot"><span><kbd>Up</kbd> <kbd>Down</kbd> move</span><span><kbd>Enter</kbd> choose</span><span><kbd>Esc</kbd> close</span><span class="s-pick-legend"><span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#activity"/></svg>Feature</span><span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#field"/></svg>Request field</span></span></div>
</div>
```

- The search box keeps the focus while the arrows move through the list; Enter picks; Escape closes
  from anywhere in the picker and gives the focus back to the condition.
- It opens under its condition and scrolls into view above the save bar. On a phone it is the width
  of the page and its groups run across the top.
- `is-static` is for this page only. In a product the picker floats over the list.

## 11. Shared parts of a product

### Product name

The product's mark and name, on the menu, the sign-in cover and nowhere else. It is text, not a picture. On navy it takes the menu's colours by itself.

```html
<span class="s-logo"><svg class="s-logo-m" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15M13.5 10h3.5M13.5 14h3.5"/></svg><span class="s-logo-n"><b>nova</b>sample</span></span>
```

- How to draw a mark and make the favicon from it is in [the icon guide](guides/ICONS.md#the-products-mark).

### Count

One look for a count in a tab, a menu row or the tray (C7): a number in a soft pill. It turns blue
when the work it counts is waiting for this person (`data-mine`), and red when some of it is late
(`data-late`). The main menu's count, on navy, is `s-badge-n`, and follows the same two signals.

```html
<div class="s-cluster">
  <span class="s-tab-n">46</span>
  <span class="s-tab-n" data-mine>3</span>
  <span class="s-tab-n" data-late>2</span>
</div>
```

- A count of zero is not printed. Hide it.
- A count in a section's title line is plain text (`s-count`), not a pill.

### Tooltip

What an unlabelled thing is, in a few words. Navy in both themes, like the menu, and deep blue with a deep blue menu. A tooltip never
holds anything a person needs to do their work: that goes in a hint or on the page. It shows on
pointing and on focus, stays while the pointer is over it, and hides on Escape: the product adds
`is-closed` to `s-info` on Escape (WCAG 1.4.13). `s-tip` is the same tooltip placed by a script, for a
chart.

```html
<span class="s-info" tabindex="0" role="img" aria-label="How the score is made"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#info"/></svg><span class="s-info-tip" role="tooltip">Points from every rule that fired, plus the model's score.</span></span>
```

### Identifier

An id a person may copy: shortened in a list, whole in its title and in the record, with Copy when
pointed at.

```html
<span class="s-id" title="req_01M9XA4YS8ET1FC76K7SVA0NQX"><span class="s-id-t">req_01M9...0NQX</span><button class="s-icbtn s-id-copy" type="button" aria-label="Copy the request id"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#copy"/></svg></button></span>
```

### Meter

A share or a score as one bar, with the number in words beside it. `--f` on each fill is its share,
0 to 100. One fill is a share; several are the parts of a whole, 2 px apart, in the chart colours.
`data-tone` gives a fill a state only when the bar means one. `s-c1` to `s-c4` on the bar give a single fill the colour of its category, the same as in the chart and the table (G13).

```html narrow
<div class="s-stack s-stack--tight">
  <div class="s-cluster"><span>Reviewed</span><b>62%</b></div>
  <div class="s-meter s-meter--fill" role="progressbar" aria-valuenow="62" aria-valuemin="0" aria-valuemax="100" aria-label="Reviewed"><i style="--f:62"></i></div>
  <div class="s-meter" role="img" aria-label="Purchases 48%, access 30%, travel 22%"><i style="--f:48"></i><i style="--f:30"></i><i style="--f:22"></i></div>
  <div class="s-cluster"><span class="s-cat s-c2">Supplier not approved</span><b>3</b></div>
  <div class="s-meter s-c2" role="img" aria-label="Supplier not approved, 3 of 12"><i style="--f:25"></i></div>
</div>
```

### Category

A category's colour beside its name, where a page counts the same categories in a chart: in a table, a list or a meter's label. `s-c1` to `s-c4` are the stack's colours, and each category keeps one on the whole page (G13).

```html narrow
<div class="s-stack s-stack--tight">
  <span class="s-cat s-c1">Over the team's budget</span>
  <span class="s-cat s-c2">Supplier is not approved yet</span>
  <span class="s-cat s-c4">Cost centre is closed</span>
</div>
```

- It is not a tag: it is not a state and it is not clicked. A state is a tag in green, amber or red.

### Chart

`charts.js` draws it from numbers, with the legend, the tooltip, the arrow keys and the table. Which chart, and when none, is in [Charts and figures](guides/CHARTS.md).

```text
<section class="s-card"><header><div class="s-card-head"><h2>Requests by day</h2></div></header><div class="s-pad"><div id="by-day"></div></div></section>
<script src="/design/charts.js"></script>
<script>
  NovusChart(document.getElementById("by-day"), {
    type: "line",                       // line, bar, stack, rows or spark
    title: "Requests by day",           // read aloud. The section's title is the one people see
    x: ["1 Dec", "2 Dec", "3 Dec"],
    series: [{ name: "Approved", values: [301, 322, 318] }, { name: "Waiting", values: [42, 51, null] }],
    unit: "requests"
  });
</script>
```

In a framework, call it in the place that runs after the page is drawn, and again when the numbers change. A product with a chart library of its own uses these colours, and this frame:

| Token | For |
|---|---|
| `--chart-1` to `--chart-4` | up to four series, the stack from its base: blue, teal, light blue, gold. Fewer series drop the middle ones (G4) |
| `--chart-1-edge` to `--chart-4-edge` | the hairline round a mark that keeps it at 3:1, for light blue and gold on white (G6) |
| `--chart-other` | everything past the fourth, folded into "Other" |
| `--chart-seq-lo` to `--chart-seq-hi` | an amount, from light to dark in one hue |
| `--chart-grid`, `--chart-axis`, `--chart-track` | quiet lines, and the empty part of a bar |

```html narrow
<figure class="s-chart">
  <ul class="s-legend"><li><i></i>Rules</li><li><i></i>Model</li><li><i></i>Both</li></ul>
  <div class="s-chart-plot">
    <svg viewBox="0 0 300 120" role="img" aria-label="Alerts by day, by what raised them">
      <line x1="0" y1="110" x2="300" y2="110" stroke="var(--chart-axis)"/>
      <line x1="0" y1="60" x2="300" y2="60" stroke="var(--chart-grid)"/>
      <rect x="20" y="50" width="16" height="60" rx="3" fill="var(--chart-1)"/><rect x="38" y="80" width="16" height="30" rx="3" fill="var(--chart-2)"/><rect x="56" y="95" width="16" height="15" rx="3" fill="var(--chart-4)" stroke="var(--chart-4-edge)"/>
      <rect x="120" y="30" width="16" height="80" rx="3" fill="var(--chart-1)"/><rect x="138" y="70" width="16" height="40" rx="3" fill="var(--chart-2)"/><rect x="156" y="88" width="16" height="22" rx="3" fill="var(--chart-4)" stroke="var(--chart-4-edge)"/>
      <rect x="220" y="44" width="16" height="66" rx="3" fill="var(--chart-1)"/><rect x="238" y="76" width="16" height="34" rx="3" fill="var(--chart-2)"/><rect x="256" y="92" width="16" height="18" rx="3" fill="var(--chart-4)" stroke="var(--chart-4-edge)"/>
    </svg>
  </div>
  <details class="s-det"><summary>Show as a table</summary><p class="s-muted">Each day, each series, with its number.</p></details>
</figure>
```

- Green, amber and red mean states and violet means a model, so none of them is a series. A chart of
  outcomes uses the state colours with their words, not the series.
- Choose the chart by its job: bars to compare, a line for change over time, a meter for a share,
  one number when one number is the answer. One axis; never two scales on one chart.
- Two or more series need a legend. Up to four may be named at the end of their marks instead. The
  colour is never the only way to tell them apart: every chart has its table view.
- Marks are thin, with 2 px between neighbours and rounded ends. Write a number on a mark only where
  a person needs it, never on every one.
- Every chart has a tooltip on what the pointer is over, a focus ring, and a sentence for a screen
  reader. Tab reaches the value last reached, the first at the start, and a screen reader says "Requests by day, chart" and that
  value, "1 Dec: Done 301 requests, Waiting 42 requests", then the sentence and its keys. Left and Right move the focus through
  the values, Home and End go to the first and the last, and every reader says the value the focus reaches. The ring goes round
  the plot. A pointer moving over the chart says nothing (G9, Y1, Y8).
- The values are one row of a grid, said as a chart and hidden from sight, as the month of a date is a grid of its days: so
  NVDA and JAWS give it the arrow keys without being asked to, and VoiceOver names the chart as the focus comes in. The picture
  is not a stop. Its words are in the kit's table, so `NovusKit.words()` translates them, and its numbers follow the page's
  language (W15, W16).
- The four series were checked for colour blindness in both themes: neighbours stay apart for the
  three common kinds, and every mark meets 3:1 on its section, light blue and gold by their edge. Past three series, a scatter or a map
  cannot be told apart reliably: fold into Other or draw one small chart per series.

### Bars in rows

Amounts compared by name, drawn without a script. The longest is 100 and the others follow (`--f`).

```html narrow
<ul class="s-hbars" aria-label="Requests waiting by reason">
  <li><span>Over the budget</span><span><i style="--f:100"></i></span><b>46</b></li>
  <li><span>Supplier not approved</span><span><i style="--f:61"></i></span><b>28</b></li>
  <li><span>Other</span><span><i data-tone="other" style="--f:20"></i></span><b>9</b></li>
</ul>
```

### Heat map

An amount in two directions, such as the hour and the day. One hue, from light to dark. The number is in the cell's `title` and for a screen reader.

```html
<div class="s-scroll"><table class="s-heat"><caption class="s-sr">Requests waiting, by day and hour</caption>
  <tr><td data-none></td><th scope="col">09</th><th scope="col">10</th><th scope="col">11</th><th scope="col">12</th></tr>
  <tr><th scope="row">Mon</th><td style="--f:10"><span class="s-sr">4</span></td><td style="--f:55"><span class="s-sr">21</span></td><td style="--f:90"><span class="s-sr">35</span></td><td style="--f:30"><span class="s-sr">12</span></td></tr>
  <tr><th scope="row">Tue</th><td style="--f:5"><span class="s-sr">2</span></td><td style="--f:40"><span class="s-sr">15</span></td><td style="--f:100"><span class="s-sr">39</span></td><td data-none><span class="s-sr">No data</span></td></tr>
</table></div>
```

### History

What happened to one record, newest first: when, what, and who. The dot is neutral; it is blue for
where the record is now, and takes a state only when the entry was one (`data-tone`: `now`, `good`,
`bad`, `ai`).

```html
<ol class="s-timeline">
  <li data-tone="now"><time>15 Dec 2026, 09:40</time><b>Sent to a second person</b><p>Alex Morgan</p></li>
  <li data-tone="ai"><time>15 Dec 2026, 09:31</time><b>Summary drafted by the assistant</b><p>Accepted by Alex Morgan</p></li>
  <li><time>15 Dec 2026, 07:12</time><b>Assigned</b><p>Assigned to Alex Morgan by the queue</p></li>
</ol>
```

### Activity

A record's own changes as rows, with the audit entries for the same thing under them.

```html
<div class="s-activity">
  <ol class="s-activity-l">
    <li class="s-activity-i"><span class="s-activity-w">15 Dec, 09:40</span><span class="s-activity-who">Alex Morgan</span><span>Asked for this rule to go live</span></li>
    <li class="s-activity-i"><span class="s-activity-w">14 Dec, 16:05</span><span class="s-activity-who">Alex Morgan</span><span>Changed the limit to 3 requests</span><span class="s-activity-why">After the seven-day test.</span></li>
  </ol>
</div>
```

### File drop

A target that is also a button, because most people still choose a file. It says which files it
takes.

```html
<label class="s-drop">
  <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#upload"/></svg>
  <span class="s-drop-t">Drop a file here, or choose one</span>
  <span class="s-muted">CSV, JSON or Excel, up to 50 MB</span>
  <input type="file" class="s-sr">
</label>
```

- Dashed means "not here yet": a drop target, an empty part, a field that cannot be used now, the
  next stop on a journey line. A drop target is large, with an icon and words, so it is not mistaken
  for a field.

### Work tray

What waits for this person, behind the bell in the header: grouped by what they must do, newest
first, with a way to the full list. It opens at once with what it last read (V17).

```html frame still
<div>
  <div class="s-tray" aria-busy="true" role="dialog" aria-label="Your work">
    <div class="s-tray-h"><span>Your work</span><span class="s-tray-n" data-mine>3</span><button class="s-icbtn s-pop-x" type="button" aria-label="Close"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></div>
    <div class="s-tray-b">
      <div class="s-tray-sec-h"><span>To approve</span></div>
      <a class="s-tray-row" href="#"><span class="s-tray-row-t">Rule: many requests at once</span><span class="s-tray-row-m">Alex Morgan, 2 hours ago</span></a>
      <div class="s-tray-sec-h"><span>Your requests</span></div>
      <a class="s-tray-row" href="#"><span class="s-tray-row-t">REQ-1051, new laptops</span><span class="s-tray-row-m">Due today, 17:00</span></a>
    </div>
    <div class="s-tray-f"><a href="#">Open your work</a></div>
  </div>
</div>
```

- In the header it stands in `s-more` after its button, `s-icbtn s-tray-btn` with `data-pop` and the count `s-tray-n`. `kit.js`
  opens and closes it like every panel of the header (M26).
- It opens with what it read last, and reads again only when that is older than 30 seconds. While it reads, `aria-busy="true"`
  runs a line under its head; the rows change in place. A new row waits behind a button with its count (V8).
- The first time, before anything was read, each row is two `s-skel-line`, the size of a row's two lines. Never the word Loading.
- It starts to read when the pointer rests on the bell, when the bell takes the focus, or when a finger touches it.
- A read that failed keeps what was shown, with one line under the head and Try again.

The first time, before anything was read:

```html frame still
<div>
  <div class="s-tray" role="dialog" aria-label="Your work" aria-busy="true">
    <div class="s-tray-h"><span>Your work</span></div>
    <div class="s-tray-b">
      <div class="s-tray-row"><span class="s-skel s-skel-line" style="--w:70%"></span><span class="s-skel s-skel-line" style="--w:40%"></span></div>
      <div class="s-tray-row"><span class="s-skel s-skel-line" style="--w:60%"></span><span class="s-skel s-skel-line" style="--w:35%"></span></div>
    </div>
  </div>
</div>
```

### Person menu

Who is signed in and where they work, at the right of the header (M25), and the few settings that are theirs. A person in more than
one workspace changes it here, in one press.

```html frame still
<div class="s-menu-pop" role="dialog" aria-label="Alex Morgan">
  <div class="s-menu-id"><span class="s-av" aria-hidden="true">AM</span><span class="s-menu-idt"><span class="who">Alex Morgan</span><span class="s-menu-role">Approver</span></span><button class="s-icbtn s-pop-x" type="button" aria-label="Close"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></div>
  <div class="s-menu-ws" role="group" aria-labelledby="pm-ws">
    <div class="s-ws-h" id="pm-ws">Where you work</div>
    <div class="s-ws-i" aria-current="true"><span class="s-ws-m" aria-hidden="true">EL</span><span class="s-ws-t"><b>Example Ltd</b><small>Approver, United Kingdom, GBP</small></span></div>
    <a class="s-ws-i" href="#"><span class="s-ws-m s-c2" aria-hidden="true">ET</span><span class="s-ws-t"><b>Example Ltd training</b><small>Admin</small></span></a>
    <a class="s-ws-i" href="#"><span class="s-ws-m s-c3" aria-hidden="true">SG</span><span class="s-ws-t"><b>Sample Group</b><small>Reviewer</small></span></a>
  </div>
  <div class="s-menu-row"><span class="s-menu-rowt">Theme</span><span class="s-viewsw" role="radiogroup" aria-label="Theme"><label class="s-viewsw-s"><input type="radio" name="pm-t" checked>Light</label><label class="s-viewsw-s"><input type="radio" name="pm-t">Dark</label><label class="s-viewsw-s"><input type="radio" name="pm-t">Device</label></span></div>
  <label class="s-menu-row s-switch"><span class="s-menu-rowt">Clearer edges</span><input type="checkbox" role="switch"></label>
  <a class="s-btn s-btn3 s-menu-act" href="#">Your settings</a>
  <button class="s-btn s-btn3 s-menu-act" type="button">Sign out</button>
</div>
```

Its button names who and where. Press it:

```html frame
<header class="s-hdr">
  <div class="s-hdr-sp">
    <div class="s-more">
      <button class="s-icbtn s-tray-btn" type="button" data-pop="pm-tray" aria-expanded="false" aria-label="Your work, 2 waiting"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#bell"/></svg><span class="s-tray-n" data-mine>2</span></button>
      <div class="s-tray" id="pm-tray" role="dialog" aria-label="Your work" hidden>
        <div class="s-tray-h"><span>Your work</span><span class="s-tray-n" data-mine>2</span><button class="s-icbtn s-pop-x" type="button" aria-label="Close"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></div>
        <div class="s-tray-b"><div class="s-tray-sec-h"><span>To approve</span></div><a class="s-tray-row" href="#"><span class="s-tray-row-t">REQ-1062, office chairs</span><span class="s-tray-row-m">Daniel Ruiz, 1 hour ago</span></a><a class="s-tray-row" href="#"><span class="s-tray-row-t">REQ-1058, travel to the trade fair</span><span class="s-tray-row-m">Mei Chen, yesterday</span></a></div>
        <div class="s-tray-f"><a href="#">Open your work</a></div>
      </div>
    </div>
    <div class="s-more">
      <button class="s-who" type="button" data-pop="pm-who" aria-expanded="false" aria-label="Alex Morgan, in Example Ltd. Your menu"><span class="s-av" aria-hidden="true">AM</span><span class="s-who-t"><span class="s-who-n">Alex Morgan</span><span class="s-who-w">Example Ltd</span></span><span class="s-who-ch"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-down"/></svg></span></button>
      <div class="s-menu-pop" id="pm-who" role="dialog" aria-label="Alex Morgan" hidden>
        <div class="s-menu-id"><span class="s-av" aria-hidden="true">AM</span><span class="s-menu-idt"><span class="who">Alex Morgan</span><span class="s-menu-role">Approver</span></span><button class="s-icbtn s-pop-x" type="button" aria-label="Close"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></div>
        <div class="s-menu-ws" role="group" aria-labelledby="pm-ws2"><div class="s-ws-h" id="pm-ws2">Where you work</div><div class="s-ws-i" aria-current="true"><span class="s-ws-m" aria-hidden="true">EL</span><span class="s-ws-t"><b>Example Ltd</b><small>Approver, United Kingdom, GBP</small></span></div></div>
        <a class="s-btn s-btn3 s-menu-act" href="#">Your settings</a>
        <button class="s-btn s-btn3 s-menu-act" type="button">Sign out</button>
      </div>
    </div>
  </div>
</header>
```

- The button, `s-who`: the initials, then `s-who-t` with the name (`s-who-n`) and the workspace (`s-who-w`). Below 1,240 px it is
  the initials only, and the scope line's `s-scope-tn` names the workspace; wider, the kit hides that one, so the name is never
  there twice. Its `aria-label` says both.
- The menu: who and their role, then `s-menu-ws`, where they work. The workspace they are in is ticked, with its role, country and
  money. Up to four others follow, the one used last first. Past five, the last row is `s-menu-ws-all`, All 9 workspaces, which
  opens the [Choose a workspace](#sign-in) page. A person with one workspace sees the one row.
- Changing: the row turns (`aria-busy="true"`) while the product opens it. Work that is not saved asks first. The same screen
  opens in that workspace, or its list when a record of the old one was open.
- Then theme and clearer edges, then the person's own pages, and Sign out last.
- It opens like every panel of the header (M26): under its button, one at a time, and on a phone it drops from the header with its
  close button, `s-pop-x`. `data-pop` in `kit.js` opens it, closes it on Escape, outside, on a choice or on `s-pop-x`, and gives the
  focus back.
- Never a dropdown inside the menu, and never a second panel out of it: the workspaces are its rows.

### Command menu

Every screen and every record one search away, opened from the header's search or with Ctrl K. The
browser's own dialog holds the focus and Escape. Results are grouped by kind; the arrows move and
Enter opens.

```html frame still
<dialog class="s-cmd" open aria-label="Search">
  <div class="s-cmd-q"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#search"/></svg><input class="s-cmd-in" aria-label="Search screens and records" value="104"><button class="s-icbtn" type="button" aria-label="Close"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#close"/></svg></button></div>
  <div class="s-cmd-list" role="listbox" aria-label="Results">
    <div role="group" aria-labelledby="cmd-g-req"><div class="s-cmd-g" id="cmd-g-req">Requests</div>
      <button class="s-cmd-i on" type="button" role="option" aria-selected="true"><span class="s-cmd-ic"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#inbox"/></svg></span><span class="s-cmd-l"><span>REQ-<mark>104</mark>7</span><span class="s-cmd-s">A new supplier, Alex Morgan</span></span><span class="s-cmd-h"><kbd>Enter</kbd></span></button>
    </div>
    <div role="group" aria-labelledby="cmd-g-ord"><div class="s-cmd-g" id="cmd-g-ord">Orders</div>
      <button class="s-cmd-i" type="button" role="option" aria-selected="false"><span class="s-cmd-ic"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#package"/></svg></span><span class="s-cmd-l"><span>ORD-<mark>104</mark>87</span><span class="s-cmd-s">USD 18,400.00 to Harbour Supplies Ltd, over the team's budget since this morning and waiting for a second approver</span></span></button>
    </div>
  </div>
  <div class="s-cmd-foot"><span><kbd>Up</kbd> <kbd>Down</kbd> move</span><span><kbd>Esc</kbd> close</span></div>
</dialog>
```

- A result is a row: the icon of its kind in a tile, its name, one line under it, and a hint at the end if it helps. Each part but the name may be left out.
- The line under the name wraps to two lines at most. It is never cut short on one line, so a name or an amount is not lost in the middle.
- The letters that matched are a `<mark>`, in the accent's text colour.
- Each group is a `role="group"` named by its heading. Before anything is typed, show the places most people start from, not an empty list.
- When nothing matches, say what was looked for and one way to find it, such as `Nothing is called "zebra". Try another word.` It is a `<p class="s-cmd-none" role="status">` under the list, which is then hidden: a list of results holds only results.
- On a phone it fills the screen, so the keyboard covers no result. The keys at the foot are not shown where there is no keyboard.

### What the browser would draw

What the browser would otherwise draw in its own colours, the kit draws in its own: scrollbars, selected
text, the caret, a value the browser filled in, the arrows of a number, the cross of a search box, the
button of a file field, a colour well, a bar of progress, and a word found on the page (C10). It needs no
class: it is in the kit's style for every page.

```html narrow
<div class="s-stack">
  <div class="s-scroll" style="--h:6rem" tabindex="0" role="region" aria-label="Words that scroll"><p>A part that scrolls has a thin bar in the kit's colours. The page itself keeps the device's width, so it is easy to take hold of. Select these words to see the kit's colour for selected text.</p><p>The thumb is the edge colour of a field, and darker when it is pointed at. With clearer edges, it reaches 3:1 against the page.</p></div>
  <progress value="40" max="100" aria-label="Sent">40%</progress>
  <p>The search found <mark>shared reports</mark> twice.</p>
</div>
```

- A value the browser filled in, such as a saved address, looks typed: the browser's yellow or blue
  wash is held off.
- `progress` and `meter` take the look of the kit's [meter](#meter); `mark` takes the blue of selected
  text, never amber, which is a state.
- What the kit cannot style, it does not use: the browser's date and time pickers, `datalist`, and the
  list of a select with `data-native` in browsers that cannot style it yet.
- A part that scrolls and holds nothing to press takes `tabindex="0"`, a role and a name, so the keys
  can scroll it too.
- A phone draws its own thin bars over the page, which no page can colour, and `s-scroll` lets a table
  run down the page there instead of across.

### Sign-in

The menu's navy with a moving cover on one side, one card on the other; on a phone the navy is a band at the top. The whole page is
`templates/signin.html`, each card is in `templates/signin/`, and the rules are in [the sign-in guide](guides/SIGN-IN.md).

```html frame
<div class="s-signin">
  <section class="s-hero"><span class="s-logo"><svg class="s-logo-m" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15M13.5 10h3.5M13.5 14h3.5"/></svg><span class="s-logo-n"><b>nova</b>sample</span></span></section>
  <div class="s-signin-panel">
    <div class="s-signin-card">
      <div class="s-signin-head"><h1>Sign in</h1><p class="s-lede">Use your work account.</p></div>
      <div class="s-signin-sso"><a class="s-btn" href="#"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#key"/></svg>Sign in with SSO</a></div>
      <div class="s-signin-or"><span>or use a password</span></div>
      <form onsubmit="return false">
        <div class="s-field"><label for="si-u">Username or email</label><input class="s-input" id="si-u" autocomplete="username"></div>
        <div class="s-field"><label for="si-p">Password</label><div class="s-signin-pw"><input class="s-input" id="si-p" type="password" autocomplete="current-password"><button class="s-icbtn s-signin-eye" type="button" data-eye="si-p" aria-pressed="false" aria-label="Show the password"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#eye"/></svg></button></div></div>
        <button class="s-btn" type="submit">Sign in</button>
      </form>
      <div class="s-signin-row"><a href="#">Forgot your password?</a></div>
    </div>
  </div>
</div>
```

- The cover's parts are `s-hero-track`, `s-hero-pulse`, `s-hero-node`, `s-hero-ring` and `s-hero-tile`, in an `s-hero-flow` drawing of 800 by 900. `--t`
  is how long one run takes, `--d` where it starts, below zero, and `--loops` how many runs it makes: the whole number that ends it
  nearest to 85 seconds, so every part rests at about the same time. `s-hero-pause` is the button that stops it, and is never left out (S5).
  Once the cover rests, `kit.js` marks it `data-rested` and the same button plays it once more.
- `s-otp` is the field for a code. `s-signin-list` holds the rows to choose where to work (S10): each a `button.s-rows-i` with the
  workspace's mark (`s-ws-m`), its name and what the person is there, and `s-rows-go` for the way in. The one used last stands first.

## 12. Names from other kits

What people and assistants call things elsewhere, and what it is here. If a name is in the last part, the kit has none on purpose.

| They say | Here |
|---|---|
| Accordion, collapse, expander | [Disclosure](#disclosure) |
| Alert, inline message | [Note](#note), or [Error](#error) when something failed |
| App bar, navbar, top bar | the header in [Shell](#shell) |
| Autocomplete, typeahead | [Combobox](#combobox) |
| Avatar | [Person](#person) |
| Badge | [Tag](#tag) for a state, [Count](#count) for a number |
| Breadcrumb | [Way back](#way-back) |
| Button group, toggle group | [Segmented control](#segmented-control), or two buttons in `s-cluster` |
| Card, tile, panel | [Section](#section) |
| Chat, copilot | [Conversation](#conversation) |
| Comments | [Notes on a record](#notes-on-a-record) |
| Account switcher, organisation switcher, team switcher, tenant switcher | [Person menu](#person-menu), with its [workspace rows](#workspace-switcher) |
| Account menu, user menu, profile menu, avatar menu | [Person menu](#person-menu) |
| Chart.js, graph, histogram | [Chart](#chart), drawn by `charts.js` |
| Color picker, color input, swatch picker | [Colour picker](#colour-picker) |
| Column chooser, column picker, column visibility, column management | [Columns a person chooses](#columns-a-person-chooses) |
| Column resizing, resizable columns | [Column widths](#column-widths) |
| Data grid | [Table](#table) |
| Date picker, calendar | [Date](#date) |
| Date range picker, period picker | [Date range](#date-range) |
| Density, row height, compact mode, display density | [Compact rows](#compact-rows) |
| Description list, property list, key value, details list | [Facts](#facts) |
| Divider | nothing: sections are separated by space (E2) |
| Dropzone, uploader | [File drop](#file-drop) and [Files](#files) |
| Editable cell, inline edit, cell editing | [Value edited in place](#value-edited-in-place) |
| Expandable row, row expansion, detail row | [Row details](#row-details) |
| File input, file picker, file trigger | [File field](#file-field) |
| Gallery, photos, thumbnails, image list | [Pictures](#pictures) |
| Help drawer, help centre, keyboard shortcuts, shortcut sheet | [Help panel](#help-panel) |
| KPI, metric, stat | [Figures](#figures) |
| Mentions, @mention, tag a person | [Mention](#mention) |
| Loader | [Loading](#loading), [Spinner](#spinner), [Long work](#long-work) |
| Loading bar, top progress, linear progress | [Loading bar](#loading-bar) |
| Modal, popup, lightbox | [Dialog](#dialog) |
| Multi-select, tag input | [Values in a field](#values-in-a-field) |
| Navigation rail, sidebar | the menu in [Shell](#shell), and [Menu with children](#menu-with-children) |
| Notification centre, inbox | [Work tray](#work-tray) |
| Offcanvas, side sheet | [Drawer](#drawer) |
| Pagination | [Pages of a list](#pages-of-a-list) |
| Pill | [Tag](#tag), or [Chip](#chip) in a filter |
| Saved views, saved filters, saved searches, list views, variant management | [Named views](#named-views) |
| RTL, right to left, i18n, localisation, locale, translation | `lang` and `dir` on the page, and the table of the kit's own words: W15 to W17 |
| Rich text editor, WYSIWYG, text editor | [Formatted text](#formatted-text) |
| Popover | `s-menu-pop`, as in [Person menu](#person-menu) |
| Progress bar | [Meter](#meter), [Long work](#long-work), [Loading bar](#loading-bar) |
| Quick filters, status filters, count cards, icon tab filter | [Filter cards](#filter-cards) |
| Scrollbar, scroll area | [What the browser would draw](#what-the-browser-would-draw) |
| Select, picker, listbox | [Dropdown](#dropdown) |
| Skeleton, placeholder, shimmer | [Loading](#loading) |
| Rating, stars | none. Ask in words |
| Snackbar | [Toast](#toast) |
| Split view, splitter, resizable panes, split panel | [List beside the record](#list-beside-the-record) |
| Stepper, wizard | [Steps](#steps) for something done once, [Form page](#form-page) for daily work |
| Summary cards, KPI cards, stat cards | [Filter cards](#filter-cards) above a list, [Figures](#figures) on a dashboard |
| Textarea, multiline | [Long text](#long-text) |
| Time zone picker, time zone select | [Time zone](#time-zone) |
| Timeline, activity log | [History](#history) |
| Toggle | [Switch](#switch) |
| View all, see all | [Show all](#show-all) |

**None of these, on purpose:** a carousel, a floating action button, a mega menu, a tour with balloons, a ticker, a counter that runs up, a background video, a card that flips,
a menu that opens on pointing, an endless list, a captcha puzzle.
