# Conformance report

How far the kit meets WCAG 2.2 at levels A and AA, criterion by criterion, and how each answer is known. It has the form of a VPAT 2.5 for WCAG, the report a
large company asks for before it buys. A product starts its own from this one (Y13).

- **Product**: the Novus design system. Its components, the finished pages in `pages/`, the public templates, and this site.
- **Version**: 1.11.0, with the tests named below.
- **Date**: 23 Dec 2026.
- **Standard**: WCAG 2.2, levels A and AA.
- **Not covered**: documents, that is PDF, Word, Excel, slides and email. A product reports on its own words, pictures and flows.

## Summary

| | Level A | Level AA | All |
|---|---|---|---|
| Supports | 23 | 20 | 43 |
| Partially supports | 3 | 2 | 5 |
| Does not support | 0 | 0 | 0 |
| Not applicable | 5 | 2 | 7 |
| All | 31 | 24 | 55 |

VoiceOver and NVDA hear the kit on every pull request: the headings in their order, a dialog and its field with the label,
the hint and the mistake, the dropdown, the combobox, the month of a date, a drawer, a chart, a result said once, and the state of
a part. Orca listens too, and what it hears is kept.
Nobody has yet listened with JAWS, TalkBack or VoiceOver on an iPhone, and no person who uses a screen reader every day has done
the work of a finished page. The five criteria still partly supported have a known gap, named in their remarks. The next steps
are at the end.

## The evidence

Each remark names what shows the answer. The tests run again on every pull request. The last two rows were done once, by hand.

| Evidence | What it does |
|---|---|
| Axe on every page | `tests/browser/audit.mjs` opens all 199 pages of this site, this report too, in light and dark at 1440 and 390 px, and at 320 px in light: 995 views. It runs axe-core 4.10 with the A and AA rules of WCAG 2.0 to 2.2, and the best practices. It also stops on sideways scroll and text under 13 px. 0 found on 23 Dec 2026 |
| Keys and pointer | `tests/browser/behaviour.mjs`: 48 things a person does, by key and by pointer. The skip link, search, popovers, dialogs, the date, the slider, the tree, a chart, a family of the menu, every Tab stop of a list, tabs, the dropdown, the combobox, the file field, waiting, the tooltip, a form that checks itself, and filters that narrow a page |
| Screen readers | `tests/screen-readers`, on every pull request: VoiceOver on macOS 15 with Safari's engine, NVDA 2026.3 with Chrome on Windows Server 2025, and Orca with Firefox on Ubuntu 26.04, driven by Guidepup. Nine tests act as a person does and hold what the reader said to what it must say; what each reader said is kept with the run, on its summary page. VoiceOver and NVDA decide. Orca on a runner does not follow every focus move yet, so its run is kept, not held: it hears a result once, and misses the rest. First run 23 Dec 2026; the combobox, the date, the drawer and a chart since 24 Dec 2026 |
| Focus and edges | `tests/browser/behaviour.mjs` presses Tab through five pages in light and dark and measures the mark at each stop against its ground, and the edge of every field: 3 to 1 or more |
| Contrast from tokens | `npm test` measures 140 pairs of ink and ground, in light and dark, from the tokens themselves: text at 4.5 to 1, a control's edge and a chart's colours at 3 to 1. Also each menu colour and each cover light |
| Movement | `tests/browser/motion.mjs`: with reduce motion on, only the spinner and the loading bar move, and every part still opens and closes. The behaviour test pauses the cover and sees it rest by itself |
| Clearer edges | A person's setting, and on by itself when the device asks for more contrast. A field's edge, 3 to 1 always, goes to 5.4 and 6.3 to 1, and secondary buttons, chips and filled fields get 3 to 1 too (F1) |
| The checker | `npx novus-design-kit check` stops a picture without `alt`, a button without a name, a field without a label, a page without its language or title, a link that does not say where it goes, and a click on something no key can reach |
| Words read once | The visible words of the finished pages and the public templates were searched once for a pointer to a shape, a place or a colour. None was found |
| Text spacing once | Every page of this site but the documents, at 1440 and 390 px, once, with the text spacing of 1.4.12. 336 views. What it found is under 1.4.12 |

The terms:

- **Supports**: the kit meets the criterion, and the remark says how that is known: a test, a measure, or the code that does it.
- **Partially supports**: part of the kit does not meet it yet, or it needs a check that has not been done. "Needs a screen reader check" marks the second.
- **Does not support**: most of the kit fails it.
- **Not applicable**: the kit has nothing the criterion is about.

## Level A

| Criterion | Conformance | Remarks |
|---|---|---|
| 1.1.1 Non-text Content | Supports | A picture needs `alt` and a button without words an `aria-label`: the checker stops otherwise (Y2, Y5), and axe finds none missing. An icon beside its word is hidden. A chart has a sentence and a table (behaviour test). VoiceOver and NVDA hear a chart by its name, "Requests by day", and the value its arrow keys reach (screen reader tests). The words of each `alt` are the product's |
| 1.2.1 Audio-only and Video-only (Prerecorded) | Not applicable | The kit has no sound and no video. The moving cover is decoration and carries no fact (Q9) |
| 1.2.2 Captions (Prerecorded) | Not applicable | No video |
| 1.2.3 Audio Description or Media Alternative (Prerecorded) | Not applicable | No video |
| 1.3.1 Info and Relationships | Supports | VoiceOver and NVDA hear a heading with its level, a dialog with its name, and a field with its label and hint (screen reader tests). Headings, lists, tables with heads, labels tied with `for`, hints and mistakes tied with `aria-describedby` (F4, F5). Axe finds no fault on any page. The checker stops a field without a label, and a cell that has no head on a phone (Y7) |
| 1.3.2 Meaningful Sequence | Supports | VoiceOver and NVDA hear the headings of a page in the order it is written (screen reader tests). Each page is written in the order it is read, and Tab follows that order (Y1). Nothing is moved by the layout out of that order |
| 1.3.3 Sensory Characteristics | Supports | The kit's words name a thing by its label, never by its shape, place or colour alone (W4, Y4). Searched once in the finished pages and public templates: none |
| 1.4.1 Use of Color | Supports | A state is a word in a tag, a mistake has a sign and a sentence, and the lines of a chart have names (Y4). Axe finds no link that only its colour marks |
| 1.4.2 Audio Control | Not applicable | No sound |
| 2.1.1 Keyboard | Supports | Every part has its keys (Y1). The behaviour test does the work by key in each part named above. The slider and the file field are the browser's own controls under the kit's look |
| 2.1.2 No Keyboard Trap | Supports | Escape closes what is over the page and gives the focus back to what opened it: dialogs, popovers, the dropdown, the combobox and the menu (behaviour test). A dialog keeps the focus inside on purpose, and Escape leaves it |
| 2.1.4 Character Key Shortcuts | Partially supports | The kit's parts use a key with Ctrl, as Ctrl K for the command menu, or act only while they have the focus, as letters in a dropdown. This site also opens its search with "/" alone, and that cannot be turned off: a fault of the site, to repair |
| 2.2.1 Timing Adjustable | Partially supports | A session says 2 minutes before it ends, with a button to stay (S11, Y9). A toast stops its clock while it is pointed at or has the focus. A toast with Undo still goes after 10 seconds if nobody reaches it, so the same way back must stand elsewhere too (U3). Not tested |
| 2.2.2 Pause, Stop, Hide | Supports | The cover has a pause button, rests by itself after about 90 seconds, and stands still with reduce motion (S5, V7; behaviour and motion tests). A sign of waiting moves only while the work goes on (V11) |
| 2.3.1 Three Flashes or Below Threshold | Supports | Nothing flashes. A movement takes 120 to 260 ms. What repeats, the signs of waiting and the cover's lights, is slow and never in step (V12, S4) |
| 2.4.1 Bypass Blocks | Supports | The first Tab reaches "Skip to the page", which goes to the page (behaviour test). Axe holds the page to its landmarks |
| 2.4.2 Page Titled | Supports | The checker stops a page without a title (N9). The title is the page first, then the product (Y6), and the delivery test reads it on every guide and component page of this site |
| 2.4.3 Focus Order | Supports | Tab goes in the order the page is read. The focus goes into a dialog and back when it closes, and to a drawer's title and back to its row; over the page, the rest of the page is inert while a drawer is open (Y3; behaviour test). VoiceOver and NVDA hear the drawer's title when it opens and the row when it closes (screen reader tests) |
| 2.4.4 Link Purpose (In Context) | Supports | The checker stops "click here", "read more" and a bare address (M23). Axe finds no link without a name |
| 2.5.1 Pointer Gestures | Supports | Nothing needs a path drawn or two fingers (Y10) |
| 2.5.2 Pointer Cancellation | Supports | The kit acts on a click, which comes when the button of the pointer is let go. Nothing acts when it is pressed down |
| 2.5.3 Label in Name | Partially supports | Needs a check of each name against its words. A name begins with the words on the screen (Y2), and the examples keep to it. No test compares them yet |
| 2.5.4 Motion Actuation | Not applicable | Nothing is done by moving or shaking the device (Y10) |
| 3.1.1 Language of Page | Supports | The checker stops a page without `lang` (Y6). Axe checks that it is there and valid |
| 3.2.1 On Focus | Supports | Nothing changes the page when it gets the focus. A tooltip shows, which is not a change of place |
| 3.2.2 On Input | Supports | Choosing a value changes no page by itself. A filter changes the list under it, and a theme changes at once, which is what was asked |
| 3.2.6 Consistent Help | Supports | Help is a button in the same place of the header on every finished page with the menu. A public page has its contact in the foot (Q14) |
| 3.3.1 Error Identification | Supports | A field with a mistake has a red edge, a sign, a sentence tied with `aria-describedby`, and `aria-invalid` (F2, F5). A save button with `data-check` marks every mistake and takes the focus to the first (F9; behaviour test). VoiceOver and NVDA then say that the field is invalid, and its sentence (screen reader tests) |
| 3.3.2 Labels or Instructions | Supports | Every field has a label above it (F4): the checker stops one without, and axe finds none missing |
| 3.3.7 Redundant Entry | Supports | No finished page asks for the same thing twice. A product's own steps are its own |
| 4.1.2 Name, Role, Value | Supports | The kit's own dropdown, combobox and tree say their role, state and value with ARIA, and the behaviour test reads `aria-expanded`, `aria-activedescendant` and `aria-disabled` as the keys move. VoiceOver and NVDA hear the dropdown's name, role and value and the answer the arrows reach, a tab that is the page open, a tree item that opens and closes, the combobox's name, role and the answer the arrows reach, a chart's name and each value its arrows move the focus to, and each day of a month with its weekday and the day chosen as selected (screen reader tests). The day chosen was `aria-selected` on its button, which no reader said; it is now on its cell and in its name. Axe finds no fault on any page |

## Level AA

| Criterion | Conformance | Remarks |
|---|---|---|
| 1.2.4 Captions (Live) | Not applicable | No sound and no video |
| 1.2.5 Audio Description (Prerecorded) | Not applicable | No video |
| 1.3.4 Orientation | Supports | Nothing is held to one orientation. Every page is opened at 1440, 390 and 320 px wide (audit) |
| 1.3.5 Identify Input Purpose | Supports | The sign-in fields say what they hold: `username`, `current-password` and `one-time-code`. The finished pages ask nothing else about the person |
| 1.4.3 Contrast (Minimum) | Supports | Text is 4.5 to 1 on its ground, measured from the tokens in both themes (`npm test`), and axe finds no text under it on any page in either theme |
| 1.4.4 Resize Text | Supports | Sizes are in `rem`. Doubled by the browser's zoom, a 1440 px window is 720 px wide, and every page holds from 1440 down to 320 px with no sideways scroll and no text under 13 px (audit) |
| 1.4.5 Images of Text | Supports | Text is text, the product name too. Icons and covers are drawings with no words |
| 1.4.10 Reflow | Supports | At 320 px no page scrolls sideways (audit), and a table becomes cards (Y7). Documents are paper and are not covered |
| 1.4.11 Non-text Contrast | Supports | The edge of a field, a checkbox, a radio button and a switch is 3 to 1 or more: 3.5 to 1 in light and 3.9 to 1 in dark (F1). So are the blue of a button, the focus line and the chart colours (`npm test`). The behaviour test measures the mark of the focus at every Tab stop of five pages, and the edge of every field, in both themes. A secondary button and a chip have a softer edge, 1.6 to 1, because their words say what they are; Clearer edges gives them 3 to 1. A search box in a filter bar is a filled well with a magnifier inside (F1) |
| 1.4.12 Text Spacing | Partially supports | Checked once by hand on 336 views. Nothing scrolls sideways, but 7 texts are cut short: a file's name in the file field and in the document part, a field's code in the field picker, two example frames and a picture of this site. Not yet in the audit |
| 1.4.13 Content on Hover or Focus | Supports | A tooltip waits for the pointer and shows at once for the keys (V14; behaviour test). It stays while it is pointed at, and the pointer can move onto it. Escape closes it (`kit.js`). Escape and moving onto it are not tested yet |
| 2.4.5 Multiple Ways | Supports | The kit gives three ways to a page: the menu, the command menu that finds any page by name, and the way back. A product chooses which it uses |
| 2.4.6 Headings and Labels | Supports | A title names the page and a heading answers a question (W5). The checker holds a page to one `h1`, and axe to headings that skip no level (Y6) |
| 2.4.7 Focus Visible | Supports | The focus is a 2 px line of 3 to 1 or more, light blue on navy, and never taken away (Y3, C8). A soft glow may sit around it; it is never the only sign. The behaviour test presses Tab 50 times on a list and sees one at each stop, and measures the line at every stop of five pages in both themes |
| 2.4.11 Focus Not Obscured (Minimum) | Supports | In the same test, every stop is in sight. The page keeps room under the header and above the save bar when it scrolls to the focus (L9) |
| 2.5.7 Dragging Movements | Supports | What can be dragged can be done without: a file drop has a button, and the slider moves to a press on its track or by key (Y10) |
| 2.5.8 Target Size (Minimum) | Supports | Nothing is under 24 px, and on a touch screen a control is 44 px (Y10). Axe checks the size on every page, and `look` measures it at 390 px |
| 3.1.2 Language of Parts | Partially supports | A part in another language carries its own `lang` (Y6), and a language is offered in its own words (Q22). The guide to public pages on this site shows two names of languages without their `lang`: to repair |
| 3.2.3 Consistent Navigation | Supports | Every finished page has the same menu, in the same order, from one source |
| 3.2.4 Consistent Identification | Supports | The same act has the same word everywhere (W4), and each job has one part (C5) |
| 3.3.3 Error Suggestion | Supports | A mistake says what to enter: "Enter an amount above zero." (W7). The checker stops "invalid" and the like (W8) |
| 3.3.4 Error Prevention (Legal, Financial, Data) | Supports | An act that cannot be undone asks first, with what follows, and the rest can be undone (U3). An approval asks for a reason before it sends a request back |
| 3.3.8 Accessible Authentication (Minimum) | Supports | A password can be pasted and shown, a code can be filled in by the phone, and there is no puzzle (Y11). The behaviour test shows the password |
| 4.1.3 Status Messages | Supports | A result is `role="status"` and a failure `role="alert"` (Y8): a toast, a wait, a banner, the count of search results. The status waits in the page before its words arrive, inside the open dialog when there is one. VoiceOver and NVDA hear a toast once, the count when a filter changes, and how many answers a combobox has left once typing stops (screen reader tests). A chart's value is said by the focus moving to it, so a pointer moving over the chart says nothing |

## Next steps

1. **Hear it with more readers.** JAWS with Chrome, TalkBack, and VoiceOver on an iPhone. And the parts the tests do not reach yet:
   the menu, the sign-in, a date range and the table's own controls. Write who listened, with what, and when.
2. A screen reader test sends its keys to the page. It does not prove that a reader passes them on; the roles of the dropdown, the
   combobox, the month and a chart are the ones readers pass the arrows to, and a value is said by the focus moving to it. Press
   the keys through the reader too.
3. Let the text spacing of 1.4.12 cut nothing, and add it to the audit.
4. Take "/" off this site's search, or let it be turned off (2.1.4).
5. Put `lang` on the names of languages in the guide to public pages (3.1.2).
6. Test with keys alone that an Undo toast can be reached in time, and that Escape closes a tooltip (2.2.1, 1.4.13).
7. Compare each name with its words in a test (2.5.3), and open every page with forced colours.
8. Ask people who use these tools every day to do the work of a finished page, and write what they found.
