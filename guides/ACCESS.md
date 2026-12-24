# For everyone

The target is WCAG 2.2, level AA. It is also what makes a screen quick: a clear name, an order that makes sense and a key for everything help the person who does this all day.

**Y1. Every act has a key.** Tab goes through the page in the order it is read. Enter presses. Space ticks. Escape closes what is over the page. Arrows move inside a part: the rows of a menu, the tabs, a list of answers, the days of a month.

| Part | Tab | Arrows | Enter or Space | Escape |
|---|---|---|---|---|
| Button, link | goes to it | | presses | |
| Tabs, segmented control | goes to the chosen one | move | | |
| Menu, popover | goes into it when open | move | does it | closes, and goes back to its button |
| Dropdown, combobox, date | goes to the field | move in the list | takes it | closes, and keeps the old value |
| Table row | goes to the row | | opens the record | |
| A row's details | goes to its button | | opens or closes them | |
| A value edited in a cell | goes to the value; while open, saves and opens the next | | Enter or F2 opens it, Enter saves | puts the old value back |
| The edge of a column or a pane | goes to the edge | moves it; Home and End to its ends | a pane's: makes the list narrow, and puts it back | puts back an edge picked up by a press |
| Swatches of a colour | goes to the chosen one | move and choose | | |
| Dialog, drawer | stays inside | | | closes, unless something was typed |
| Slider | goes to it | one step | | |
| Chart | goes to it | the next point | | |

**Y2. Everything has a name.** A button without a word has an `aria-label` that says what it does and to what: "Remove quote-2231.pdf", not "Remove". A field has its label, and its hint and error are tied to it
with `aria-describedby`. A dialog is named by its title. The name begins with the words on the screen.

**Y3. The focus can be seen, and goes where the work goes.** It is a 2 px line, never taken away from anything a person can press or type in. A title the focus is moved to, so that it is read, has none. When a dialog opens it goes into the first field, and when a drawer opens to its title. When either closes it goes back to what opened it. When a row is taken away it goes to the next row.
When a form is refused it goes to the list of mistakes.

**Y4. Colour is never alone.** A state is a word in a tag. A mistake has a sign and a sentence. Lines in a chart have names. Text is 4.5 to 1 on its ground, and the edge of a control that has no other sign is 3 to 1. **Clearer edges** is
there for everyone who needs more (F1).

**Y5. A picture says what it shows, or says nothing.** `alt="Front of the ID card, name and number covered"` when it carries something. `alt=""` when it only decorates. An icon beside its word is `aria-hidden`.

**Y6. The page says its language and its title.** `<html lang="en">`, with `dir="rtl"` for a language read right to left (W17), and `lang="fr"` or `lang="de"` on a part in another one. The title is the page first and the product after it: "REQ-1051 - novasample". One `h1`, and headings that do not skip a level.

**Y7. It holds together when it is made big or narrow.** At 320 px wide, and with the text doubled, nothing is lost and nothing scrolls sideways. A table becomes cards, and each cell brings its head along in `data-label`.

**Y8. What arrives by itself is said.** A result of what the person did is `role="status"`. A failure is `role="alert"`. Nothing that counts or ticks is announced each time. The status is in the page before its words arrive, and inside the open dialog when there is one: a status put in with its words already in it, or one behind a dialog, is not heard by every reader. `NovusKit.announce(words)` does this, and a toast uses it.

**Y9. Time is given.** Nobody is signed out without a warning and a way to stay (S11). Nothing that must be read goes away by itself, so a toast never carries the only copy.

**Y10. Touch has room.** 44 px in each direction on a touch screen, and never under 24 px anywhere. What can be dragged can also be done with buttons. Nothing needs two fingers, a long press or a shake.

**Y11. Signing in asks for no puzzle.** A password can be pasted. A code can be filled in by the phone. No picture puzzle and no sum.

**Y12. The arrows go the way they point.** In a page that reads right to left (W17), the left arrow goes to what stands on the left: in a
month, the next day, and the right arrow the day before. Up and down do not change, and Tab follows the order the page is read, from the right.
A part with keys of the product's own does the same.

## Test it

1. Put the mouse away. Do the whole job with keys.
2. Turn on the screen reader: VoiceOver on a Mac with Safari, NVDA on Windows with Firefox or Chrome, TalkBack on Android. Listen with your eyes closed: what is this page, what state is it in, what can I do?
3. Make the window 320 px wide, then make the text 200%.
4. Turn on "more contrast", "reduce motion" and forced colours, one at a time.
5. Run axe on every page, in both themes. It finds about a third of what is wrong. Steps 1 to 4 find the rest.
6. Hold what a screen reader says in a test, as the kit does in `tests/screen-readers`. It keeps what step 2 found from coming back.
   It does not replace step 2: a test hears only what it was told to listen for.

**Y13. Say what was tested, and what was not.** A product sold to a large company is asked for a conformance report. It gives each criterion of WCAG 2.2,
whether it is met, and how that is known. Start from the kit's own [Conformance report](ACR.md): a product keeps what its parts were tested for, and answers for
its own words, pictures and flows. A criterion nobody has checked with a screen reader says so. Write who checked, with what, and when.
