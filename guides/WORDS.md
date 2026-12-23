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
| A tab, a column head, a tag | 3 words | Waiting |
| A button | 4 words, a verb first | Send for approval |
| A label | 5 words | Most in one day |
| A hint | 12 words | Approvers see this on every request it flags. |
| A mistake under a field | 10 words | Enter an amount above zero. |
| A note, a dialog | a title of 6 words, and 2 sentences | Send this request back? |
| A toast | 6 words | Sent to a supervisor |
| A page that is only a message | a title of 7 words, and 1 sentence | No requests yet |
| A tooltip | 12 words | Points from every rule that fired. |
| A cell of a table | 6 words, 2 lines | Over the team's budget |
| A sentence anywhere | 20 words | |

**W3. One idea in a sentence, the important word first.** "The feed stopped at 06:40", not "We would like to let you know that an issue occurred
with the feed". Who does what: "A supervisor approves it", not "It will be approved by a supervisor". Now, not the future: "This removes 214
requests".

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
| enhance, streamline, empower, unlock, delve, elevate | say what it does |
| comprehensive, holistic, crucial, pivotal, vital | nothing |
| Moreover, Additionally, Furthermore | start the sentence |
| It is important to note that | nothing |
| e.g., i.e., etc. | for example, that is, and stop the list |
| and/or | or |
| click, tap | choose, open, press |
| the user | the person: approver, reviewer, requester |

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
the product is. Cut them.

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

## More than one language

**W14. Every text can grow and turn around.** Words in most languages are longer than in English, and some scripts are taller.

- Leave 40% more width than the English needs, on buttons, tabs, labels and heads. Let them wrap; do not fix a width around a word.
- Scripts such as Devanagari, Thai, Sinhala or Tamil need a taller line: 1.6 times the size for reading. Geist does not hold them, so serve
  the Noto Sans of that script from the product when it offers the language.
- Keep whole sentences in the language file, with named gaps: "{count} of {total} shown". Never build one from pieces.
- Numbers, dates and money keep the forms in W11 in every language.
- Put the language on the page (`lang`), and write each choice of language in its own letters.
- Word for word is not a translation. A person who does the work in that language reads it first.

## Cut it down: an example

Before, 46 words:

> Welcome to the Requests Dashboard! Here you can seamlessly view, manage, and track all of your purchase and access requests in one centralized location.
> Please use the filters below in order to refine your search results, and click on any row to view additional details.

After: the title "Requests". The filters and the rows say the rest.
