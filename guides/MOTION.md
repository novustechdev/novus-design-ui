# Movement

Movement answers one question: what just happened? A menu shows which button it came from. A new row shows where it landed. If a movement answers nothing, it is
left out. People here press the same button two hundred times a day, and the two hundredth time must not be slower than the first.

## The rules

**V1. One movement says one thing.** It starts from what was pressed, or ends where the thing now is. Nothing moves because it can, and nothing moves by itself after
the page is there.

**V2. Four lengths, by how far it goes.**

| Token | Length | For |
|---|---|---|
| `--dur-fast` | 120 ms | a colour, an edge, a button giving under the press, something leaving |
| `--dur` | 180 ms | a menu, a popover, a row that opens |
| `--dur-slow` | 260 ms | a drawer, a dialog, a chart's bars |
| 1.6 s, `s-flash` only | | a tint that fades from what changed |

**V3. Quick in, quicker out.** What arrives uses `--ease-out`: fast at first, then settling. What leaves takes `--dur-fast`. What moves from one place to another uses `--ease-in-out`.
No bounce, no spring past the end.

**V4. Only opacity and transform move.** Not width, height, top or a shadow, because they make the browser measure the page again at every step. A row that opens is the one exception, with
`s-fold`.

**V5. Nothing waits for it.** A press works while something is still moving. A list does not arrive one row after another. If the answer is there before the movement ends, the movement is cut.

**V6. Four things may repeat.** A dot beside a live feed, a spinner, the caret of a model that is writing, and the cover of the sign-in page. Each stops when its reason does, and the cover can be
paused (S5).

**V7. Less, when asked.** With "reduce motion" on, everything above happens at once. The durations become 0 by themselves and the kit's classes stop. If a movement is the only sign of something, it
was wrong before.

**V8. Never move what is being read.** New rows wait behind a button (U1). A toast comes from the edge. Nothing pushes the line somebody is on.

## The moments

Press Play to see each one. These are all there are.

<!-- show: motion -->

| Moment | Class or token | Note |
|---|---|---|
| A menu or popover opens | built into `s-menu-pop`, `s-more-menu`, `s-listbox` | it comes 8 px from its button |
| A dialog or drawer opens | built into `s-dialog`, `s-drawer` | the page dims behind it at the same time |
| A toast comes and goes | built into `s-toast` | it leaves the way it came |
| A row is added | `s-enter` | on the row, once |
| A row is taken away | `s-leave`, then remove it after 120 ms | the rest closes up at once |
| A value changed under the person's eyes | `s-flash` | on the cell or the row. Take the class off after |
| A part of a form opens | `s-fold`, with `data-open` | the only height that moves |
| A line or bars are drawn | `s-draw`, `s-rise` | once, when the chart first arrives, not when a filter changes |
| A button is working | `aria-busy="true"` | |
| Something is live | `s-live` | with the word "Live" beside it |
| A model is writing | `s-caret` | on the last line |
| One page gives way to the next | below | only where the browser can |

```html
<div class="s-cluster">
  <span class="s-cluster s-cluster--tight"><span class="s-live" aria-hidden="true"></span>Live</span>
  <span class="s-flash">LKR 1,250,000.00</span>
  <span class="s-caret">It is over the daily limit</span>
</div>
```

**From page to page.** Two lines in the product's own stylesheet make one page fade into the next, in browsers that can. The menu and the header stay still, which is the point of it.

```text
@view-transition { navigation: auto }
.s-nav, .s-hdr { view-transition-name: none }
```

## The cover

The moving art of a sign-in page, and of a public page, has its own rules: S3 to S5 in [the sign-in guide](SIGN-IN.md). It is drawn from five parts, a run takes 6 to 14 seconds,
and it rests after about a minute and a half. No video, no particles that follow the pointer, no 3D.

## Make a new one

**V9. Ask first.** Which moment in the table is it? Nearly always one fits. If none does:

1. Write what it answers, in one sentence. If the sentence says "delight" or "modern", stop.
2. Take a length from V2 and an easing from V3. Never a number of your own.
3. Write it as `@keyframes` from the first state to nothing, so the thing is right when the movement is off.
4. Put it inside `@media (prefers-reduced-motion:no-preference)`, or stop it inside `reduce`.
5. Watch it twenty times in a row. If it tires you, halve it.
6. If a second product needs it, it moves into `patterns.css` and the table above.

**V10. In a framework.** The same classes, and the same tokens for a library: 0.12, 0.18 and 0.26 seconds, and `[0.2, 0.6, 0.2, 1]`. On Android `FastOutSlowInEasing` with the same lengths, on iOS
`.easeOut`. The phone's own movement between screens is kept.

## Not here

Sections that fade in while scrolling. Numbers that count up. Cards that lift or tilt under the pointer. Buttons that shine. Confetti. Skeletons that shimmer: ours are still, because ten
of them moving at once is the loudest thing on the page.
