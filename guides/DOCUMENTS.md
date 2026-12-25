# Documents

A report, a deck, a letter, a workbook, an email. They leave the product, are read without us, and are often all a customer sees. They use the same
typeface, colours and words as a screen. What changes is the page.

Everything here has a file to start from, in `documents/`. Nobody starts from an empty page.

## Which file

**D1. Choose the file by what the reader does with it.** Not by what is easiest to make.

| The reader | Make | Start from |
|---|---|---|
| reads it, signs it, keeps it | a PDF report | `documents/report.html` |
| decides on one thing | a paper of one page | `documents/one-page.html` |
| gets it as a person, with a name and a date | a letter | `documents/letter.html` |
| hears somebody speak to it | slides | `documents/slides.html`, or `documents/novus.pptx` |
| changes the words, or adds to them | Word | `documents/novus.docx` |
| sorts, filters or adds up | Excel | `documents/novus.xlsx` |
| has to act now, and is not in the product | an email | `documents/email.html` with `documents/email.txt` |
| works on the code | Markdown | `documents/README-template.md` |
| has to see how parts meet | a diagram | `documents/diagram.svg` |

Two people who need two things get two files. A deck that is also the report is too full to show and too thin to read.

**D2. Use HTML for what is only read, Office for what is changed.** The HTML files become a PDF that is the same every time, and can be checked.
Office files are for people who go on working in them. Never send an Office file as the final form of something that is signed.

## What all of them share

**D3. One typeface, and few sizes.** Geist: regular for text, medium for a name or a value that is looked up, semibold for titles. Nothing under 13 px, which is 9.75 pt on paper.

| | Paper | Slides | Word | PowerPoint | Excel | Email |
|---|---|---|---|---|---|---|
| Title of the whole | 34 px, 42 on a cover | 76 px | 26 pt | 48 pt | 16 pt | 22 px |
| Title of a part | 22 px | 42 px | 16.5 pt | 32 pt | | |
| Title inside a part | 17 px | 26 px | 13 pt | 20 pt | | |
| Text | 14 px | 24 px | 10.5 pt | 18 pt | 11 pt | 16 px |
| Table, note, source | 13 px | 20 px | 10 pt | 14 to 16 pt | 11 pt | 13 to 14 px |

Geist is not on other people's computers. A PDF and the Word file carry it with them. PowerPoint and Excel do not, so install the files in `fonts/ttf`, or make
the files in Arial when people outside will edit them: `python3 make_office.py --font Arial`.

**D4. A colour means what it means on a screen.** Paper is white and has no dark theme.

| For | Token | In the Office theme |
|---|---|---|
| Text, quiet text | `--text`, `--text-muted` | Text 1, Accent 5 |
| The cover, the first and last slide | `--rail` | Text 2 |
| What is asked, what is new, what a slide points to | `--accent-subtle` ground, `--accent` ink; `--rail-accent` on navy | Accent 1, lighter 90% |
| A link, a number of a step | `--accent-text` | Hyperlink, Accent 6 |
| The series of a chart, and the parts of a talk | `--chart-1` to `--chart-4`: blue, teal, light blue, gold; `--rail-chart-1` to `-4` on navy | Accent 1 to 4 |
| Approved, waiting, sent back | `--success`, `--warning`, `--danger` | not in the theme, so that nobody uses them for anything else |
| A model's work | `--ai-wash` with `--ai-badge-ink` | not in the theme |

**D5. The page is A4, with 22 mm around it.** The foot has the document's name and who may read it on the left, and the page on the right: "3 of 5". The cover
has neither. A slide is 1280 by 720 px with 72 px at its sides, and its foot has the deck's name and its number.

**D6. The logo is the file as it is drawn.** It is `novus-logo-colour.png` on white and `novus-logo-white.png` on navy, from `documents/logos`, with Technologies under the word. Never the word alone, never drawn again, never recoloured or stretched.
On paper it stands once: on the cover, and at the top of a letter or a paper, 40 mm wide. On slides it stands on every slide: at the top left of the first and the last, 52 px high, and at the left of the foot of every other, 30 px high. A product's own name is written in text.

**D7. A document says what it is.** For whom, who wrote it, the date, the version and who may read it. On the cover of a report, at the top of a paper, on
the About sheet of a workbook. The same title goes into the file's own properties, because that is what a reader's window shows.

**D8. The answer comes first.** A reader who stops after the first page still knows what is asked of them. A report has this order:

| Part | Holds | Length |
|---|---|---|
| Cover | the title, what it covers, the five facts of D7 | 1 page |
| Contents | only from five pages up | a third of a page |
| Summary | what was found in one sentence, up to four figures, what is asked | half a page |
| What was found | the facts, in a table or a chart, each with its source | 1 or 2 pages |
| Why | the reasons, the most common first | 1 page |
| What to change | now and after, on the same rows | half a page |
| Risks | what could go wrong, what is done about it, who | half a page |
| Decision | one sentence, and who has decided | a third of a page |
| How it was counted | what was left out, the time zone, how to repeat it | a third of a page |

Leave out a part that has nothing to say. Do not write an introduction, a background or a conclusion.

**D9. A title says what was found.** "The budget check stops the most and slows the least", not "Analysis of waits". A slide's title is a full sentence of at
most 12 words. A section of a report may be shorter. Rules W2 to W11 hold for the rest, and the same number is written the same way in every file.

**D10. A table is read across, so it has lines across.** Thin lines between rows, none between columns, no filled head on paper, no stripes.
Words stand on the left and numbers on the right. The unit is in the head, not in every row. The total is the last row, in semibold. A table that goes on
to another page repeats its head. The title stands above it, and the source under it with the date it was read.

**D11. A chart follows the rules of the product.** They are in [Charts](CHARTS.md). Paper has no table one press away (G9), so the number stands on the bar, or the table stands beside
the chart. In PowerPoint and Excel it is a real chart and not a picture of one, so that a person can correct it.

**D12. One kind of box, for what must not be missed.** Blue ground for what is asked, amber for what waits, red for what has gone wrong. At most one on a page. On a slide, what is asked stands on navy, the strongest ground a slide has.
A state is a word with its colour, never a colour alone.

**D13. A model's work is marked.** Text that a model drafted stands on violet ground, with a line that says who checked it: "A model's draft, checked by Mei
Chen". What it read is written under it. A file that a model made from start to end and nobody read is not sent.

**D14. Everybody can read it.**

- Titles are real titles, in order: one first level, then second, then third.
- Each picture, chart and diagram has a text that says what it shows, with its numbers. One that is only decoration is marked as that.
- The order in the file is the order on the page.
- The language is set, and a part in another language has its own.
- A link is words that say where it goes. On paper, the address is written out too.
- A PDF is tagged, so that its titles and tables are still titles and tables. `make_pdf.mjs` does that. A scan or a picture of a page is not.

## Each kind

**D15. Slides: one idea to a slide.** If the title needs "and", it is usually two slides. At most 30 words under the title, or 50 when a decision is asked. Or one chart, or a table of six rows
and five columns. Text is never made smaller to fit. Plan two minutes for a slide. Movement follows D29: nothing comes in line by line.

| Layout | Use it for | Not for |
|---|---|---|
| Title | what it is about, who speaks, when | a list of names |
| Agenda | a talk over 20 minutes | a deck of eight slides |
| Section | a deck over 15 slides | a slide that only says "Background" |
| Statement | the one thing to remember, at most 20 words | a quotation to fill a gap |
| Figures | two to four numbers, each with what it is against | a number on its own |
| Two columns | two things of the same weight, four short lines each | one list cut in half |
| Table | exact values that are compared | anything over six rows |
| Chart | a change, or the parts of a whole | two charts |
| Process | three or four steps, the new one on light blue | a list that has no order |
| Comparison | now and after, the same rows on both sides | three choices, which are a table |
| Decision | what is asked, from when, and what happens if not | "Next steps" |
| Closing | who to ask, and where the rest is | "Thank you" |

**D26. Left aligned, held in the middle.** Words on a slide are never centred. On the title, a section, a statement and the closing, the block of words stands at the left, in the middle of the slide's height: never at its foot and never at its top. On the title and the closing the logo stands above it, and the cover's lines run behind it on the right.

**D27. What a slide points to is light blue.** The number that matters in a statement, the figures, the side of two columns the title is about, the row of a table it is about, the new step and the new side of a comparison: `--accent` ink on `--accent-subtle` ground, and `--rail-accent` on navy. The rest stands on quiet grey. Orange is never a highlight, and neither is a part's colour. One thing to a slide is light blue.

**D28. A deck in parts says where it is.** Three or four parts, each with a colour from the chart stack in its order: blue, teal, light blue, gold, and with three parts blue, teal and gold (G4). A content slide shows its part above the title, "Part 2. Why most budget flags are approved", with a dot in the part's colour, and a track across its foot with one piece for each part, the current one full. The agenda puts each part's number on a disc in its colour, and a section slide shows the track under its title. A deck of one part has neither.

**D29. In a browser the cover moves once and the parts arrive once.** The lights on the title, section and closing slides run along the lines and rest by themselves, as a product's cover does (S rules). On a content slide its figures, steps, panels, rows or bars arrive once, one after another, as the slide comes into view: half a second, never on every slide twice, and never an effect between slides. Printing, a PDF, and a person who asks for less movement get the still slide. The deck's script adds `is-live`, so without it nothing is hidden.

**D16. A letter says its news in the subject.** Then what the reader has to know, what it means for them, what they have to do and by when, and whom to call.
One page, one name at the end. A paper of one page for a decision has the question first, the choices compared on the same rows, the risks, and
what happens if the answer is yes.

**D17. Word: use the styles, and nothing else.** Title, Subtitle, Heading 1 to 3, Normal, Lead, List Bullet, List Number, Caption, Source, Quote, Note, Model
draft, and Novus table for a table. No size, colour or empty line by hand: space belongs to the style. The foot takes the title from the file's
properties, so change it in File, Info. From five pages up, add References, Table of Contents.

**D18. Excel: one table to a sheet.** The data starts in the first cell, with one row for each thing and one head row that stays in view.

- A number is a number and a date is a date. The unit is in the head: "Cost, USD". A reference such as an order number is text, so its zeros stay.
- Nothing is merged, and there is no empty row or title above the data.
- Filters are on. Columns are as wide as what they hold. Money has two decimals.
- Totals stand on their own sheet, as formulas. Under the data they would be sorted away.
- The last sheet is About: what it is, where it came from and with which filter, when, by whom, the time zone, what was left out, who may read it.
- It prints: one page wide, the head on every page, the name and the page in the foot.
- An export from a product has the columns the person sees, in that order, and all the rows that match, not only the page they were on.

Text from a person that begins with `=`, `+`, `-` or `@` is written as text, or the workbook runs it as a formula. In a CSV file an apostrophe stands before it.

**D19. An email asks for one thing.** The subject says what happened, in at most 50 characters: "A change waits for your approval". Then one sentence, the facts a person
needs to decide if it can wait, one button, and why they got it. The button's words are the page's words.

- 600 px wide, in tables, with every value written on the element. Mail programs read no stylesheet of ours, and this is the one place where values are written out.
- No picture carries a word. The email is complete with pictures off.
- The dark values are in one style block, for the programs that read it. The plain colours are safe in both.
- The plain text part goes with it, with the same facts and the full address.
- No password and no full account number. The link opens the product, which asks who they are.

**D20. Markdown: what it is, how to start it, what to do when it fails.** A README opens with one sentence, a picture if it helps, and a small table with the
state and who looks after it. Then start, use, set, check, when something is wrong. Each command can be copied and works. No badges, no emoji, no list of
features. `npx novus-design-kit check README.md` reads it.

**D21. A diagram has three shapes and one colour of line.** A rectangle does something. A pill begins or ends it. Blue is the part the picture is about, and there is
only one. Violet is a model.

- Left to right, then down. Lines are straight, turn once, and do not cross.
- A line has a word when it could mean two things: "Approve", "Send back".
- At most nine shapes. More is two diagrams.
- Text is 13 px or more at the size it is shown.
- It is an SVG with its text as text, a title and a description. Each colour is a token with its value behind it, so it is right in a product, in a README and in the dark.

**D22. A product's screen prints as a page.** `components.css` takes away the menu, the bars and the buttons. The product adds three things at the top, for print only:
the product's name, who printed it and when, and the filter that was on. A list prints all its rows up to 500, and above that the person gets an export.

**D23. A file's name sorts itself.** Date, what it is, version: `2026-12-04 Requests waiting v1.0.pdf`. No "final", no "new", no name of a person. An export adds its range: `Requests
waiting 2026-11-23 to 2026-11-30.xlsx`. The name never holds a person's name or number.

## Make one

**D24. Five steps, in this order.** They are the same for a person and for an assistant.

1. Write what the reader should do after reading, in one sentence. That is the Decision slide, the note in the summary or the button in the email.
2. Choose the file (D1) and copy the one to start from. Do not write one from nothing.
3. Write the titles alone, and read them in order. If they do not tell the story, the rest will not.
4. Fill in the words and the numbers. Take each number from its source, not from memory, and write the source down. Never invent one: leave it out and say what is missing.
5. Make the file, check it, and look at each page (D25).

### PDF and slides from HTML

```bash
npm install https://github.com/novustechdev/novus-design-ui/releases/download/v1.13.0/novus-design-kit-1.13.0.tgz
npx novus-design-kit add report docs/report.html
npx novus-design-kit pdf docs/report.html
```

`add` writes the file with its stylesheets found and the logos beside it. Only the classes in
`documents.css` are used, and they all begin with `d-`. The script needs Chrome, Chromium or Edge, and nothing else. It stops and says where when a slide or a paper
holds too much, a table is wider than the page, a text is under 13 px, or a picture has no text. Then take words away. `--check` only checks.

| To get | Write |
|---|---|
| The line at the foot of each page | `--d-name` on `<html>` |
| A new page before a section | `class="d-break"` on it |
| The page number in the contents | `<span data-page-of="risks"></span>`, with the section's id |
| A paper that may not go over one page | `<html data-pages="1">` and `class="d-sheet"` |
| A name or an amount that stays on one line | `class="d-nowrap"` on it |

### PowerPoint

A person opens `novus.pptx`, deletes the sample slides, and chooses a layout for each new one. The deck's name in the foot is on the slide master, once. A script does the same:

```python
from pptx import Presentation

deck = Presentation("novus.pptx")
for item in list(deck.slides._sldIdLst):          # take the samples out
    deck.part.drop_rel(item.rId)
    deck.slides._sldIdLst.remove(item)
for shape in deck.slide_master.shapes:
    if shape.name == "Deck name":
        shape.text_frame.paragraphs[0].runs[0].text = "Limits in 2027"

layout = {one.name: one for one in deck.slide_layouts}
slide = deck.slides.add_slide(layout["Figures"])
slide.shapes.title.text = "One request in 167 waited"
figure = slide.placeholders[11].text_frame        # 11 to 14, from the left
figure.text = "1,284"
for level, words in ((1, "Requests that waited"), (2, "0.6% of those sent")):
    line = figure.add_paragraph()
    line.level, line.text = level, words
for spare in (12, 13, 14):                        # what is not used is taken out
    gone = slide.placeholders[spare]._element
    gone.getparent().remove(gone)
deck.save("limits.pptx")
```

| Layout | Places, by number |
|---|---|
| Title, Agenda, Section, Statement, Closing | 1 the line or the list |
| Figures | 11 to 14, each with three levels: the number, what it is, what it is against |
| Two columns | 11 and 13 the headings, 12 and 14 the text |
| Table | 11, filled with `insert_table`. The look comes by itself when `first_row` and `last_row` are set |
| Chart | 11, filled with `insert_chart`, and 12 the source |
| Process | 11 to 14, each with three levels: the number, the step, who |
| Comparison | 11 and 12, each with a head, then a number on level 2 and its words on level 3 |
| Decision | 11 what is asked, 12 and 14 the headings, 13 and 15 the text |

A place takes no size and no colour from the script. If the words do not fit, there are too many.

### Word

Write the text in Markdown and let pandoc put it into the Novus file. Then change the foot, which still names the sample's readers.

```bash
pandoc report.md --reference-doc=novus.docx -o report.docx
```

Titles, lists, tables, captions, quotes and code come out in the right styles. Note and Model draft are written as `::: {custom-style="Note"}` around a paragraph.

### Excel

Load `novus.xlsx` with openpyxl. It has three sheets: Requests for the data, By reason for the totals, About. Replace the rows and the words, and keep the widths, the number formats,
the frozen head and the print settings. Set the range of the table to the new last row. Formulas are written as formulas. Open the file once in Excel or LibreOffice before it is sent, so that each has its result.

**D25. Look at it before it is sent.** A check finds what is too long, and not what is ugly or wrong. Turn it into pictures and look at each page.

```bash
pdftoppm -r 80 -png report.pdf page
soffice --headless --convert-to pdf novus.pptx
```

- Does each title say something, and do they tell the story in order?
- Is there a page with two lines on it, a title at the foot of a page, or a table cut in two?
- Do the numbers add up, and is each the same everywhere?
- Is a name, an account or an address there that the reader may not see?

## Before it goes out

- [ ] The first page says what is asked, or what was found.
- [ ] Title, date, version, who wrote it and who may read it are there, and in the file's properties.
- [ ] Each number has a source and a date, and agrees with the other files.
- [ ] No sample text, no "novasample", no empty place is left. Comments and tracked changes are gone.
- [ ] A model's text is marked, and a person has checked it.
- [ ] Titles are in order, pictures have their text, and the PDF is tagged.
- [ ] It was looked at, page by page, also in black and white if it will be printed.
- [ ] Dates, money and names are written as in W11.
- [ ] The file's name follows D23.
- [ ] An email was sent to yourself first, and opened on a phone in the dark.
