# Delivery

How the kit and a product reach a person's screen: how much they weigh, how long they are kept, where they come from, and what a page says about
itself to a browser and a search engine. A screen opened two hundred times a day must open as fast the two hundredth time as the first, and on a
second-hand laptop as on the one it was built on.

## Weight

**N1. A budget for every file, checked on every build.** Sizes are compressed with Brotli, as a server sends them.

| File | Budget | Version 1.9.0 |
|---|---|---|
| `kit.css`, the whole look | 30 KB | 23.3 KB |
| `kit.min.js`, the behaviour, in every language | 14 KB | 12.9 KB |
| Geist and Geist Mono | 2 files, 60 KB | 52 KB |
| `icons.svg`, every icon | 5 KB | 3 KB |
| `charts.js`, `tables.js`, `colour.js`, `fields.js`, `filters.js`, each only where it is used (N3) | 5 KB each | 4.1, 4.6, 3.8, 4.4 KB; `filters.js` 1.0 KB in 1.11.0 |
| A product's own stylesheet and script for its first screen | 100 KB | |
| The first view of a public page, with its picture | 500 KB (Q20) | |

`tests/kit.test.mjs` fails a build whose `kit.css`, `kit.min.js` or an optional script is over its budget. A part that would push the kit over is taken out of it, into
an optional script, or written smaller, before it is added. In 1.9 the budget of `kit.min.js` grew from 12 to 14 KB, once, for the kit's words in every language,
right to left and the period in the date field, which every screen with a date uses. In 1.11 the drawer's behaviour came in and the
narrowing of a filter bar went out, into `filters.js`, so the budget stayed 14 KB. For comparison, compressed with gzip: Bootstrap's stylesheet is 31 KB, GOV.UK's 16 KB, Carbon's 110 KB.

**N2. One stylesheet and one script.** A page loads `kit.css`, then the product's own stylesheet; then `kit.min.js` and the product's own script,
both with `defer`. Nothing is loaded with `@import`, because each import waits for the file before it. `tokens.css`, `components.css`,
`patterns.css` and `kit.js` are the same kit to read, and for a bundler: `import "novus-design-kit/kit.css"` makes one file of everything.

```text
<link rel="preload" href="/design/1.7.0/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/design/1.7.0/kit.css">
<link rel="stylesheet" href="/app.css">
<script src="/design/1.7.0/kit.min.js" defer></script>
<script src="/app.js" defer></script>
```

**N3. Only what the screen uses.** `charts.js` only on a page with a chart, `tables.js` only on a page where a person changes a table or moves an edge,
`colour.js` only beside a colour picker, `fields.js` only on a page with formatted text, a mention or a time zone, `filters.js` only
on a page whose filter bar narrows what is already on it, or whose Views menu has a search, `public.css` only on a public page,
`documents.css` only for paper.
A long page may give its sections below the first screen `content-visibility: auto`, so they are drawn when they come near.

**N4. Two fonts, there before they are needed.** Geist and Geist Mono, each one variable file in woff2 that holds every weight. Geist is
preloaded, with `crossorigin`; Geist Mono is not, because few screens need it first. `kit.css` sets `font-display: swap`, so words are read at
once in the device's own face and change to Geist when it comes. No other face, and no font from another host.

**N5. Pictures carry their size.** `width` and `height` on every picture, so nothing moves when it arrives. WebP or AVIF. `loading="lazy"` below
the first screen, and `fetchpriority="high"` on the largest picture in it. Icons come from the one sprite, never from an icon font.

## Keeping and serving

**N6. A file's address says its version, so it is kept for a year.** The kit is served from an address with its version in it, such as
`/design/1.7.0/kit.css`, or with a hash of its contents in the name, and with `Cache-Control: public, max-age=31536000, immutable`. The page
itself is served with `Cache-Control: no-cache` and an ETag, so a new version is seen on the next visit. A query such as `?v=1.7.0` is not enough
alone: some caches leave it out.

**N7. Files come from the product's own host.** Or from a CDN the organisation runs for it, which counts as its own host. Never from a public
CDN such as unpkg, jsDelivr, cdnjs or Google Fonts: it learns who uses the product, it is down when it is down, and the product's security policy
would have to trust it. A file that must come from another host carries `integrity` and `crossorigin`. The server compresses with Brotli, and
gzip for the rest, over HTTP/2 or HTTP/3. `npx novus-design-kit check` finds a file from another host (C10).

**N8. The kit asks little of a Content Security Policy.** It needs `style-src 'self'` and `script-src 'self'`: it has no `eval` and no script
written into the page by itself. Three things are allowed by name. The one-line script in the head that sets the theme before the first paint, by its
hash. The speculation rules of N12, by `'inline-speculation-rules'` in `script-src`. And the `style` attribute the kit's markup uses for a value,
such as `--f` on a meter: `style-src-attr 'unsafe-inline'`, or set the value from a script, which a policy allows. `kit.js` itself writes no
`style` attribute: it sets what it places, such as a list under its field, through the style of the element, which a policy allows.

## What a page says about itself

**N9. Every page carries its head.**

| In the head | A product, behind sign-in | A public page |
|---|---|---|
| `<html lang>`, `charset`, `viewport` | yes | yes |
| Title | the page, then the product: "Requests - Service desk" | the same, at most 60 characters (Q19) |
| Icons | the set from [icons](ICONS.md) | the same |
| `color-scheme` | `light dark` | `light dark` |
| `theme-color` | one for light and one for dark, the colour of the header | the same |
| Robots | `noindex, nofollow`, and the header `X-Robots-Tag: noindex` | indexed |
| Description, canonical address, sharing | no | yes (Q19) |

A screen behind a sign-in is never in a search engine, and nor is the sign-in page. `noindex` keeps a page out; `robots.txt` only asks a crawler
not to come. So do not also shut those pages in `robots.txt`, or the crawler never reads their `noindex`.

**N10. A public site is found, and understood.** Q19's six things on every page, and:

- `sitemap.xml` with every page and the day it last changed, named in `robots.txt`.
- Structured data in JSON-LD: `WebSite` and `Organization` on the first page, `BreadcrumbList` on every page that has a way back.
- `og:type`, `og:image` at 1200 by 630 px, and `og:image:alt`, beside Q19's sharing tags.
- The page is written in HTML by the server, so it is read whole without a script (Q20).

## Speed a person feels

**N11. Four numbers, on a phone, for three people out of four.** The largest thing on the screen is there within 2.5 s (LCP). A press is answered
within 200 ms (INP). Nothing jumps by more than 0.1 (CLS). A page opened again from the cache is there within 1 s. The kit itself moves nothing
while a page loads: the fonts swap in place, a wait holds the shape of what comes (V11), and a part that its script draws, such as the dropdown,
is the same size before and after.

**N12. The next page may be fetched before it is asked for.** Between the pages of a product, speculation rules fetch a link when the pointer rests on
it, in browsers that can. Never one that changes something when it is opened: Sign out is a button that sends a form, and a link that must not be
fetched early says `data-no-prefetch`.

```text
<script type="speculationrules">
{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"selector_matches":"[data-no-prefetch]"}}]},"eagerness":"moderate"}]}
</script>
```

## How the kit is held to these

- `npm test` measures `kit.css` and `kit.min.js` against N1 on every build.
- `tests/browser/delivery.mjs` opens the built site and checks that `kit.css` holds every rule of the three files it is made from, that a page asks
  for one stylesheet of the kit and one script, that every page has the head of N9 and N10, that `sitemap.xml` lists every page, and that a page
  with dropdowns does not jump (N11).
- This site is a public site, and follows N9 and N10 itself. It is served by GitHub Pages, which keeps every file for ten minutes and cannot be
  told otherwise, so N6 is for products, which choose their own server.
