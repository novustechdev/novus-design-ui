# Public pages

The pages people read before they sign in: landing, product, documentation, status, legal, not found, and down for work. A product's screens help somebody act. These pages help somebody decide whether to go on.

They use the kit as it is, and one file more. Load `public.css` after `patterns.css` and put `s-pub` on the body. A console never loads it.

Source: `public.css` for the look, `templates/public/` for three whole pages to copy: `landing.html`, `document.html`, `not-found.html`.

## The landing page

**Q1. One order, and five bands at most after the first screenful.** A reader asks these questions in this order, so the page answers them
in this order. Leave out a band that has nothing true to say.

| | Band | The question it answers |
|---|---|---|
| 1 | The first screenful | What is this, and is it for me? |
| 2 | What it does | What would I do with it? |
| 3 | One thing close up | Is it real? |
| 4 | How it is run | Can my organisation allow it? |
| 5 | Where to start, or proof | What do I do first? Who else does? |
| 6 | Contact | Who answers me? |

**Q2. The first screenful says what the product does.** It holds a headline, one or two sentences, two buttons and one picture. Nothing above the headline:
no small line in capitals, no tag that says "new".

| Text | At most | Example |
|---|---|---|
| The headline | 8 words, 44 characters, two lines | Every request of the company, in one place |
| The sentences under it | 2, with 25 words together | Ask, approve, track and report from one screen. |
| The head of a band | 5 words | What it does |
| The line under that head | 30 words, and better none | The answers a buyer asks for first. |
| A row | a name and one sentence | Each day closes by itself. |

A headline that would fit another company's product is the wrong one. Cover the logo and read it again.

**Q3. One act.** The page has one solid button, in the first screenful. It says what happens: "Ask for a demo", "Open the design kit".
Beside it stands one quiet button for people who are not ready. The same act comes back at the end as plain contact details. A page for developers may
add one line to copy, `s-pub-line`.

**Q23. One way to each place.** The body of a public page links to each place once, so no two buttons or links compete for the same click. The header, the foot
and a `nav`, such as the pages of a document, may repeat a link: people look for it there (Q13, Q14). So the act at the top leads to the contact band, and
the band holds the address (Q3). A link to a part of the same page is not counted. `check` finds the second way in.

**Q4. A band is ground and space.** White and tinted ground take turns, over the full width. No line between them, no frame around them.
In `s-pub-band--side` the head stands on the left and stays there while its rows pass on the right. Use it when there are three rows or more, and the full
width when there is a picture.

**Q5. Rows before cards.** What a product does is a list with words to compare, so it is `s-pub-rows`: the name on the left, the work on the right. Three equal cards with an icon
on top say less and look like everybody's page. Tiles are for places to go (`s-pub-links`) and for parts that are only a name (`s-pub-parts`).

## Type and width

**Q6. Three sizes that only a public page has.** They grow with the window, so a phone needs no second rule.

| Token | Size | For |
|---|---|---|
| `--text-hero` | 36 to 60 px | the headline, once on a page |
| `--text-head` | 26 to 36 px | the head of a band, the title of a page to read |
| `--text-lead` | 17 to 19 px | the sentence under either |

Everything else is the product's own scale, with 16 px for reading and 13 px as the least. The typeface, the weights and sentence case stay the same.

**Q7. Two widths.** A page is 1200 px wide at most (`s-pub-in`). A column of reading is 688 px at most (`s-pub-prose`), which is about 75 letters on a line. The sides
keep 16 px on a phone and 48 px on a desktop.

## Pictures

**Q8. Show the product, not a drawing of it.** A picture of the product is a true screen of it. Its data is made up, and a line under it says so.
Take it in light and dark, and again at 390 px for a phone. `s-pub-shot` shows the right one. No laptop or phone is drawn around it, and it is not tilted.
No invented dashboard, and no screen of a version that is not out yet.

**Q9. The moving art is the sign-in page's cover.** Pick the product's cover from `covers/` and keep the rules S3 to S5. One colour, the cover's light (T11), at most seven lights,
each with its own time. It has a pause button, and it rests after a fixed number of runs. It stands in the first screenful only. A page that explains how things are built may draw that instead,
from the same five parts, with `s-pub-art`. The art never carries a fact that the words leave out.

**Q10. Nothing else moves.** Sections do not fade in as the page is read: they are empty for whoever prints it, searches it or scrolls fast. Figures do not count up.
Nothing slides by itself.

## Proof

**Q11. Proof is what can be checked.** In this order: the product itself, the documentation, an audit with its date, the status page, a figure with its source.
A client's name, logo or words need that client's written agreement, kept on file with its date. Without it, say what kind of client:
"A retailer in Europe".

**Q12. No fact without an owner.** For every number, place and promise, somebody in the company can show where it comes from. Review the page twice a year, and
take out what nobody can show.

## Header and foot

**Q13. The header is navy, 64 px tall, and stays.** The name is on the left and goes to the first page. At most five links stand on the right, then "Sign in" as a quiet button.
The page that is open is marked with `aria-current="page"`. Below 900 px the links move into one menu button. No menu opens on hover.

**Q14. The foot is navy too, and complete.** It holds the name and two or three groups of links. Then the address, the legal pages, the copyright and the theme. A site with an older version
has a version switch there. A link that people look for in a foot is not only in the header.

```html
<header class="s-pub-hdr">
  <div class="s-pub-in">
    <a class="s-pub-co" href="/"><span class="s-logo"><span class="s-logo-n"><b>nova</b>sample</span></span></a>
    <nav class="s-pub-nav" aria-label="Main"><a href="#" aria-current="page">Documentation</a><a href="#">Status</a><a class="s-btn s-btn3" href="#">Sign in</a></nav>
  </div>
</header>
```

## The other pages

**Q15. A page to read has one job.** All the pages are on the left, the text is in the middle, and its heads are on the right. On a phone the set folds into one row
on top. The text opens with what the reader will have at the end. It closes with the page before, the page after, and the date it last changed. Each head has an address
that does not change.

**Q16. A legal text is a page to read, without the menu.** Use `s-pub-doc--plain`. It starts with the date it applies from and what changed since the last one. Each section has a number,
so it can be quoted. Older texts stay reachable.

**Q17. A status page answers in its first line.** "Everything works", or what does not work and since when. Then each part with its state as a tag, then what happened in the last 90 days.
It stands on another host than the product, or it is down when it is needed.

**Q18. A page that is only a message.** What happened in seven words at most, one sentence, and one way on.

| Page | Title | Sentence | Button |
|---|---|---|---|
| Not found (404) | This page does not exist | The address may be wrong, or the page has moved. | Go to the start |
| Down for work (503) | We are back at 06:00 | The work began at 02:00, and requests sent now will wait. | none |
| A mistake on our side (500) | This page did not load | Nothing you did was lost. | Load it again |

Send the true status code with it. A page that is not there and answers 200 is kept by search engines. Say a time with its time zone when readers are in more than one.

## Being found

**Q19. Six things in the head of every page.**

| What | How |
|---|---|
| Title | the page, then the product: "Send a first request - novasample". At most 60 characters |
| Description | one true sentence, at most 155 characters |
| Canonical address | one for each page, without what stands after a question mark |
| Sharing | `og:title`, `og:description`, `og:url`, and a picture 1200 by 630 px with the name and the headline |
| Icons | the set from `icons/make_favicon.py` |
| Language | `lang` on the page |

At the root stand `sitemap.xml`, `robots.txt` and `llms.txt`, a short plain list of the pages an assistant should read first. A test site and an older version carry `noindex`.

**Q20. It is light.** Under 500 KB for the first view with its picture, and no script needed to read it. Pictures are WebP, carry their width and height, and load late
below the first screenful. The largest thing on the screen is there within 2.5 seconds on a phone. Every file comes from the product's own host.

**Q21. No cookie without a reason, and then a fair question.** A page that only informs needs none, so it has no banner. If something must be counted, count without a cookie first.
If consent is needed, "Accept" and "Refuse" have the same size and colour. Nothing loads before the answer, and the foot has a link to change it. The theme choice stays
on the reader's own device and needs no question.

**Q22. A language is a link with its own name.** "Bahasa Indonesia", "සිංහල", "English". No flags. Each language has its own address, and `hreflang` ties them together.
Never change the language because of where somebody is. Only offer a language if the whole way through it is translated.

## Never on a public page

- Glass, or a colour that fades into another behind words or on a button.
- A carousel, a figure that counts up, or a countdown.
- A stock photograph, a quote nobody gave, or a wall of logos without agreement.
- A chat window or a newsletter that opens by itself.
- "Trusted by leading companies", or a button that only says "Learn more".

## Before it goes out

- [ ] Read only the headline and the heads of the bands. They tell the whole story.
- [ ] Every fact has an owner (Q12), and every name of a client has its agreement (Q11).
- [ ] 1440, 768, 390 and 320 px, light and dark: nothing scrolls sideways.
- [ ] With the keyboard only, with reduced motion, with forced colours, and with scripts off.
- [ ] Paste the address in a chat and look at the picture and the words that appear.
- [ ] An address that does not exist shows the page for it, and answers 404.
