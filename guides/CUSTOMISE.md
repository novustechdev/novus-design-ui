# Make it a product's own

Two Novus products should look like one family, and each should still be known at a glance. A little changes, and it changes in one place. The rest is what makes the family.

**T1. Seven things belong to the product.**

| What | Where | By |
|---|---|---|
| Its name and mark | `s-logo`, the favicon | [from a mark to a favicon](ICONS.md) |
| Its accent | one stylesheet, made by a command | T3 |
| Its cover | the sign-in page | one of the four in `covers/`, or a new one from the same parts (S3 to S5) |
| Its words | its language file | [Words](WORDS.md) |
| Its menu | the shell | [Navigation](MENU.md) |
| Its menu's colour | `data-menu` on `<html>`: navy, deep blue, white or pale blue | T10 |
| Its cover's light | `data-light` on `<html>`: light blue, orange, gold, green or white | T11 |

**T2. The rest does not change.** The state colours, violet, the colours of a product's name, the typefaces, the sizes, the spaces, the corners, the shadows, the length of a movement and the order of a page are the same in every product. A
product that needs one of these to be different has found a fault in the kit, or does not need it.

## The accent

**T3. One colour in, the whole family out.** The accent is eleven colours in each theme: the button and its two pressed states, links, the tint of a chosen row, a chosen value and the mark in the menu. Nobody picks them by hand.

```text
npx novus-design-kit theme --accent "#0F766E" --name novabranch --out src/accent.css
```

Load the file after `patterns.css`. It sets light and dark, and has checked 110 pairs of colours. If the colour you gave is too light for white text, it is made darker until it can be read.

An admin who chooses the colour in the product itself uses the [colour picker](../COMPONENTS.md#colour-picker), which runs the same check as the command, from `colour.js` (U20).

**T4. An accent must not mean something already.** Green means done, amber means waiting, red means danger and violet means a model. The command refuses a colour near one of them. Blue, teal, cyan, navy, magenta and brown
are free. If the brand is red, the mark is red and the buttons stay blue.

The charts keep their four colours. They were checked against each other, and a series that changes colour between two products cannot be compared.

The name keeps its colours too: "nova" and the mark are `--logo` on a light ground and `--rail-logo` on the menu, whatever the accent. A product is known by its word and its mark, not by a tint.

## The menu and the cover

**T10. The menu is navy, or one of three.** The menu, which other kits call the sidebar, is navy unless the product chooses deep blue, white or pale blue, once, with `data-menu` on `<html>`. Each has a dark version, and each passes the same contrast checks as the navy. Navy is the default and says Novus most clearly. A person does not choose it (T9).

```text
<html lang="en" data-menu="deep">     deep blue: the sign-in cover and the tooltips are deep blue too
<html lang="en" data-menu="white">    white: the menu alone; the cover and the tooltips stay navy
<html lang="en" data-menu="pale">     pale blue: the menu alone; the cover and the tooltips stay navy
```

<!-- show: menus -->

- A dark menu, navy or deep blue, takes the sign-in cover and the tooltips with it, so the sign-in page matches the menu.
- A light menu, white or pale blue, is the menu alone. A line parts it from the page, which is nearly the same colour.
- No other colour. Bright blue competes with the main button (5.0 apart from it), and grey or black drops the Novus navy.

**T11. The cover's light is light blue, or one of the logo's colours.** The moving light of the sign-in cover, the public home page and a slide is light blue. A slide keeps light blue (D27). A product's own screens may choose orange, gold, green or white instead, with `data-light` on `<html>`. These are seen on navy and deep blue (3.4 to 1 or more), and are never used on a light ground, where they cannot be seen and where green and amber mean a state.

```text
<html lang="en" data-light="orange">
```

<!-- show: lights -->

## A customer's brand

**T5. A customer gets their name, their mark and an accent, and nothing else.** Read the three from the customer's record when the page is served, not from a copy of the stylesheet per customer.

```text
<html lang="en" style="--accent:#0369A1; ...">      made by the theme command, kept with the customer
<span class="s-logo">... their mark, 24 px tall, one colour ...</span>
```

- Their mark stands where the product's mark stands. "By Novus" may stand in the foot of the sign-in page, and nowhere else.
- A wide logo is cut to its mark in the menu, and is shown whole on the sign-in page and on documents.
- Their typeface is not used. Their photograph is not a cover.

## Add a part

**T6. A product's own part has the product's own prefix.** The kit is `s-` for screens and `d-` for documents. A product takes two or three letters of its name: `nb-route-map`. Then everyone sees whose it is, and the next version of the kit cannot break it.

It is made from the kit: tokens for every value, kit components inside it, a gap set by its parent, no outer margin, both themes, 40 and 44 px, and its name read aloud.

```text
.nb-route-map{display:grid;gap:var(--gap-peer);padding:var(--pad-section);background:var(--surface);border-radius:var(--radius-lg)}
```

**T7. Never write over the kit.** A rule in the product for `.s-btn` or `.s-card` changes it everywhere, and breaks with the next version. `check` finds these. If a screen needs a component to be different, it
is either another component, or the kit should change for everyone.

**T8. The second product decides.** When another product needs the same part, it moves into the kit with its markup, its states and its rule, by the way in [Versions and changes](GOVERNANCE.md). Until then it stays where it is.

## What a person may set

**T9. Four settings, kept on the device.** The theme: light, dark or as the device. Clearer edges. The menu folded or open. How a list is laid out: the columns of a table, their widths, and the width of a list beside its record. Nothing else: no font size, because the browser has it, and no colours.

```html
<div class="s-cluster">
  <span class="s-viewsw" role="radiogroup" aria-label="Theme"><label class="s-viewsw-s"><input type="radio" name="cu-th" data-theme-set="light">Light</label><label class="s-viewsw-s"><input type="radio" name="cu-th" data-theme-set="dark">Dark</label><label class="s-viewsw-s"><input type="radio" name="cu-th" data-theme-set="device" checked>Device</label></span>
  <label class="s-switch"><input type="checkbox" role="switch" data-edges-set>Clearer edges</label>
</div>
```
