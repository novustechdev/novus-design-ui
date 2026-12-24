# Words

People read a screen to act, not for pleasure. Say the one thing they need, in the words they use, and stop. Most text on a screen is
better shorter, and much of it is better gone.

## Before writing anything

Ask three questions. Would somebody do something different after reading this? Is it already said by the title, the label or the value? Can
a label and a value say it instead of a sentence? If the first is no, or one of the others is yes, leave it out.

## How it is written

**W1. Sentence case, everywhere.** "Create request", not "Create Request" or "CREATE REQUEST". A name keeps its own capitals. No full stop after
a title, a label, a button, a tag or a line that is not a sentence.

**W2. Every text has a length.** If it does not fit, the idea is too big for the place, so move it or cut it.

| Text | At most | Example |
|---|---|---|
| A row of the menu | 2 words, 18 characters | Requests |
| A page title | 3 words, 30 characters | Requests |
| The line under it | 12 words | Requests your teams sent, and who decides each |
| A section title | 5 words | Why it waits |
| The line under a section title | 12 words | How much a team may spend before a request waits. |
| A tab | 2 words | Waiting |
| A column head, a tag | 3 words | Waiting |
| A button | 4 words, a verb first | Send for approval |
| A label | 5 words | Most in one day |
| A hint | 12 words | Approvers see this on every request it flags. |
| A mistake under a field | 10 words | Enter an amount above zero. |
| A note, a dialog | a title of 6 words, and 2 sentences | Send this request back? |
| A paragraph on a product screen | 2 sentences; a model's summary 3 (W13) | |
| A toast | 6 words | Sent to a supervisor |
| A page that is only a message | a title of 7 words, and 1 sentence | No requests yet |
| A tooltip | 12 words | Points from every rule that fired. |
| A cell of a table | 6 words, 2 lines | Over the team's budget |
| A sentence anywhere | 20 words | |
| The prose of a product screen: lines under titles, notes and paragraphs | 80 words | |

Hints, mistakes and the lines of settings rows keep their own caps, and are not in the 80. `check` counts the words and sentences
of each text in the markup, and `look` the prose of the page in sight. No cell of a table is checked: data never is.

**W3. One idea in a sentence, the important word first.** "The feed stopped at 06:40", not "We would like to let you know that an issue occurred
with the feed". Who does what: "A supervisor approves it", not "It will be approved by a supervisor". Now, not the future: "This removes 214
requests". `check` finds a sentence that starts There is, There are or Note that: start with the thing.

**W4. A button is a verb and its thing.** It says what happens, so it can be understood without the title. The same act has the same word
everywhere: if the button says Approve, so do the dialog, the toast and the history.

| Use | For | Not |
|---|---|---|
| Create | something new, from the beginning | New, Add new |
| Add | one more of something to what is here | Insert, Append |
| Save | keep what was typed | Submit, Update, OK |
| Edit | open something to change it | Modify, Amend |
| Delete | gone from the product | Remove, Purge |
| Remove | taken off this list, still exists elsewhere | Delete |
| Send for approval, Approve, Send back | the three steps of a second person | Escalate, Reject, Return |
| Export | a file to keep | Download data, Extract |
| Cancel | leave without saving | Close, Back, Discard |

**W5. A title names the page, a heading answers a question.** "Requests". "Why it waits". Not "Overview", "Details", "Information" or
"General", which name nothing.

**W6. Say what is true for the reader.** "No alerts in the last 30 days", not "The query returned no rows". Not how the product did it, not what
the product is proud of.

## Messages

**W7. Each kind has a shape.**

| Kind | Shape | Example |
|---|---|---|
| A mistake in a field | what to do | Enter an amount above zero. |
| A failure | what did not happen. What to do. Reference | The list did not load. Try again, or look at fewer days. Reference 7f3a-21c9 |
| Nothing yet | what will be here. When or how | No requests yet. Requests appear here within a minute. |
| Nothing matches | what was looked for. What to try | No request matches "Harbur Supplies". Check the spelling. |
| A question that has to be answered | the act and the thing? What follows, and if it can be undone | Send this request back? Alex Morgan sees it again today. It cannot be undone. |
| Done | the thing and what became of it | Request approved |
| Waiting | who, for what | Waits for Sam Okafor |
| Not allowed | who may | Only supervisors can open the audit log |
| A step of work | an -ing word and the thing | Reading the file |

Nobody is blamed and nobody apologises. Not "you entered an invalid amount", not "Oops", not "Sorry". Say sorry only when the company has really
caused harm, and then a person writes it.

**W8. Words that are not used.** The plain one is always there.

| Not this | This |
|---|---|
| utilise, leverage | use |
| prior to, subsequently | before, then |
| in order to | to |
| please, kindly | nothing, just say it |
| invalid, illegal, bad | say what to enter |
| successfully | nothing: "Saved", not "Saved successfully" |
| error occurred, something went wrong | what did not happen |
| seamless, robust, powerful, effortless, cutting-edge | nothing |
| enhance, streamline, empower, unlock, delve, elevate, showcase, foster, boast | say what it does |
| serves as, stands as | is |
| a wide range of, a variety of | the number, or nothing |
| comprehensive, holistic, crucial, pivotal, vital | nothing |
| Moreover, Additionally, Furthermore | start the sentence |
| In summary, In conclusion, Overall, at the start of a sentence | nothing: the last line is not a summary |
| It is important to note that, It is worth noting | leave it out |
| Here you can, Welcome to, Use this page to, On this page you can, This page shows, This page lets, This page helps | leave it out: the page's help says it (U18) |
| e.g., i.e., etc. | for example, that is, and stop the list |
| and/or | or |
| click, tap | choose, open, press |
| the user | the person: approver, reviewer, requester |

`check` finds these in any file, and the words that open a sentence only at its start. The list is read again once a year
([Versions and changes](GOVERNANCE.md)).

## Characters

**W9. Only characters people type.** Letters, digits, and `. , : ; ? ! ' " ( ) - / % & + =` and the sign of a currency. A text that holds any of these
was pasted or written by a machine, and is cleaned:

| Not this | This |
|---|---|
| A long dash in a sentence | a full stop, a comma, or "to" between two numbers |
| Curly quotes | straight quotes |
| The single character for three dots | nothing. "Loading", not "Loading" with dots |
| A middle dot between facts | a comma, or two labels with two values |
| An arrow in text, such as "Set-up to Limits" drawn with arrows | `>` in a path, "to" in a sentence |
| An emoji, a tick or a star as a character | an icon from the set, or nothing |
| A space that cannot be seen | an ordinary space, or none |
| Two spaces, two exclamation marks, one exclamation mark | one space, a full stop |
| Bold in the middle of a sentence | plain, unless it is the one value that matters |

And the habits that give machine writing away even in plain characters: three things in a row where one would do, a heading over every two
lines, the same point made again at the end, "not only this but also that", a question that answers itself, a sentence that says how good
the product is. Cut them. `check` finds "not only" and "but also" in one sentence: say both. Three things in a row and reading grades
are not checked.

**W10. Clean the product's own words, never people's.** `cleanText()` in `kit.js` does this for a text a model wrote and for text pasted into the product's
own pages. `npx novus-design-kit check src` finds it in the source. Neither is ever used on a person's name, a reference, a message a
customer wrote, a document or any evidence: those are shown exactly as they are.

## Numbers, dates, names

**W11. One way to write each.**

| What | Write | Not |
|---|---|---|
| Money | USD 6,250.00 | $6250, 6.25k |
| Money in a figure | USD 84.2M, with the whole number in its tooltip | USD 84,213,900.55 |
| Less than zero | -USD 4,200.00 | (4,200.00), red alone |
| A number | 1,250 | 1250 |
| A share | 62%, 0.4% | 62.00 %, .4% |
| A range | 50 to 100 | 50-100 |
| A date | 18 Dec 2026 | 12/18/26, 18.12.2026 |
| In a list, this year | 18 Dec | |
| A date with its time | 18 Dec 2026, 09:12 | 9:12 AM |
| Today | Today, 17:00 | |
| How long ago, under a day | 5 minutes ago, with the exact time in its tooltip | a few moments ago |
| Between two countries | 18 Dec 2026, 09:12 (UTC+1) | 09:12 CET |
| How long it takes | 15 minutes, 2 hours | 00:15:00 |
| A count | 12 requests, 1 request, no requests | 12 request(s) |
| A value nobody has | an empty cell in a table, "Not given" in facts | N/A, null, -, 0 |

A time is in the company's own time zone, and the page says so once where two zones can meet. Anything that is evidence shows the exact time, never
"ago". Amounts in one column have the same decimals.

**W12. People by name, things by what people call them.** "Alex Morgan", not "usr_0192". A code is shown only where somebody matches or copies it,
in mono. A stored value is turned into words: `NEW_SUPPLIER` is "New supplier". A name is never shortened, joined with others or put in
capitals.

## Text a model wrote

**W13. A model's text obeys the same lengths.** Ask for it short and check what comes back: at most three sentences for a summary, at most five points
for a list, no headings, no bold, no greeting, no "I hope this helps". Numbers come from the record, not from the model. Run `cleanText()`, show it as
plain text, mark it (C9), and say what it was made from: "From 6 requests and 2 notes". When it is cut, it is cut at the end of a sentence.
`look` finds a summary of more than three sentences, or a list of more than five points.

## More than one language

**W14. Every text can grow and turn around.** Words in most languages are longer than in English, and some scripts are taller.

- Leave 40% more width than the English needs, on buttons, tabs, labels and heads. Let them wrap; do not fix a width around a word.
- Scripts such as Devanagari, Thai, Sinhala or Tamil need a taller line: 1.6 times the size for reading. Geist does not hold them, so serve
  the Noto Sans of that script from the product when it offers the language.
- Keep whole sentences in the language file, with named gaps: "{count} of {total} shown". Never build one from pieces.
- Numbers, dates and money keep the parts W11 asks for in every language, in the order that language writes them (W16).
- Put the language on the page (`lang`), and write each choice of language in its own letters.
- Word for word is not a translation. A person who does the work in that language reads it first.

**W15. The kit's own words are in one table, and the product translates them.** `kit.js` and its optional scripts say a few things themselves: the names of
the buttons it draws, Undo, Copied, Loading. They are English until the product gives its own, in the page or from a script. A word
left out stays English.

```html
<script type="application/json" id="novus-words">
{ "previousMonth": "Mois précédent", "nextMonth": "Mois suivant", "undo": "Annuler" }
</script>
```

```js
NovusKit.words({ undo: "Annuler" });  // changes these, and says them again where they are shown
NovusKit.words();                     // the whole table, to give to a translator
NovusKit.word("found", { count: 3 }); // one of them, as the page's language says it: "3 results"
```

| Key | English |
|---|---|
| `lightTheme`, `darkTheme` | Use the light theme, Use the dark theme |
| `previousMonth`, `nextMonth` | Previous month, Next month |
| `showPassword`, `hidePassword` | Show the password, Hide the password |
| `pauseCover`, `playCover`, `playCoverAgain` | Pause the moving background, Play the moving background, Play the moving background again |
| `undo`, `copied`, `notCopied` | Undo, Copied, Not copied. Select the text and copy it |
| `loading` | Loading |
| `filesChosen` | {count} files chosen |
| `rangeTo`, `chooseFirst`, `chooseLast` | to, Choose the first day, Choose the last day |
| `picked` | selected: said after the day chosen in a month |
| `found`, `noneFound` | {count} result or {count} results, No results: said when a combobox or a filter narrows the answers |
| `yourZone` | Your time zone, {zone} (`fields.js`) |
| `chart`, `chartTable`, `chartWhen`, `noData` | chart, Show as a table, When, No data (`charts.js`) |
| `chartTop`, `chartKeys` | {name}: highest {top} at {at}, last {last}. Left and Right move through the values, Home and End go to the first and the last. (`charts.js`) |

`{count}` is a number, written as the language writes it. A text that changes with the number has one form for each the language
has: `{ "one": "{count} fichier choisi", "other": "{count} fichiers choisis" }`, and `few` and `many` where the language uses them.
The names of months and days are not in the table: they come from the language (W16).

**W16. Dates and numbers follow the page's language.** `kit.js` reads `<html lang>` and writes with the browser's own `Intl`: the
months and days of a date field, the first day of the week, a count, the number beside a slider. English, or no language, is the
kit's English: "18 Dec 2026", "1,250", and Monday first, as W11 writes them. In another language a date is written, and read back,
as that language writes it: "18 déc. 2026", "18. Dez. 2026", "18 ديسمبر 2026".

- The product's own numbers and money take the same forms: `NovusKit.number(1250.5)` and `NovusKit.amount(6250, "USD")`.
- The tag says the digits too: `lang="ar-u-nu-latn"` keeps 0 to 9 in Arabic, and `lang="ar-u-nu-arab"` takes the Arabic ones.
- The month drawn is always in the Gregorian calendar. A date typed as numbers is read in the language's order: day first in
  English, year first in Japanese.

**W17. Right to left turns the page around.** Put the direction on the page with the language: `<html lang="ar" dir="rtl">`, and the
same for Hebrew, Persian or Urdu. The kit's sides are the start and the end of a line, never left and right, so the menu stands on the
right, words start on the right, a drawer comes in from the left, and a bar fills from the right.

- What points turns with the page: the icons `arrow-left`, `arrow-right`, `chevron-left`, `chevron-right`, `undo`, `redo`, `send`,
  `sign-in`, `sign-out` and `external`, by their names in `icons.svg`. A drawing of one in the product's own markup carries `s-flip`.
  A clock, a tick, a play button and a product's mark do not turn.
- Code and identifiers stay left to right, and so does a number with its sign: `code`, `s-mono`, `s-num` in a table, a figure.
- The product's own style says `margin-inline-start`, `inset-inline-end` and `text-align: start`, never left or right.
- A part in the other direction carries its own `dir`: an English quote in an Arabic page is `<p dir="ltr" lang="en">`.

## Cut it down: an example

Before, 46 words:

> Welcome to the Requests Dashboard! Here you can seamlessly view, manage, and track all of your purchase and access requests in one centralized location.
> Please use the filters below in order to refine your search results, and click on any row to view additional details.

After: the title "Requests". The filters and the rows say the rest.
