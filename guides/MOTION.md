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
| `--wait` | 300 ms | not a movement: how long a wait is hidden, and how long its sign stays once shown (V11) |

**V3. Quick in, quicker out.** What arrives uses `--ease-out`: fast at first, then settling. What leaves takes `--dur-fast`. What moves from one place to another uses `--ease-in-out`.
No bounce, no spring past the end.

**V4. Only opacity and transform move.** Not width, height, top or a shadow, because they make the browser measure the page again at every step. Colours of an edge or a ground may
change in `--dur-fast`, because that repaints only the thing itself. Two exceptions move a size, and both are measured by the frame test (V16): a row that opens, with `s-fold`,
and the menu when it folds.

**V5. Nothing waits for it.** A press works while something is still moving. A list does not arrive one row after another. If the answer is there before the movement ends, the movement is cut.

**V6. Six things may repeat.** A dot beside a live feed, a spinner, the part that goes across a loading bar, the shapes of a page that is loading, the caret of a model that is writing,
and the cover of the sign-in page. Each stops when its reason does. The shapes stop by themselves after about ten seconds, when U1 asks for words instead, and the cover can be paused (S5).

**V7. Less, when asked.** With "reduce motion" on, everything above happens at once. The durations become 0 by themselves and the kit's classes stop. Two keep going: the spinner and the
part that goes across a loading bar, because they are the only sign the page has not stopped (WCAG 2.2.2). If any other movement is the only sign of something, it was wrong before.

**V8. Never move what is being read.** New rows wait behind a button (U1). A toast comes from the edge. Nothing pushes the line somebody is on.

## Waiting

What to show for a wait, by how long it takes, is U1 in [everyday use](ENTERPRISE.md). These say how it moves.

**V11. A wait is seen only when it is one.** Every sign of waiting stays hidden for `--wait`, 300 ms, so an answer that comes quickly never flashes one. Once shown, it stays at least
`--wait`, so it never blinks. The kit does both by itself: the shapes and the bar carry the delay in their style, and `NovusKit.wait()` keeps the bar long enough. One wait has one
sign: never shapes and a spinner and a bar for the same thing.

**V12. Each sign of waiting has one movement.**

| Sign | How it moves | Class |
|---|---|---|
| The shapes of what is coming | they fade in, then breathe together, 1.6 s each way, six times, and stand still | `s-skel`, `s-skel-line`, `s-skel-title`, `s-skel-av` |
| A page or a list on its way, the old one in sight | a 3 px bar at the top of the region; a part goes across in 1.2 s; it fills and fades when the page is there | `s-loadbar`, `NovusKit.wait()` |
| Work whose end is known | the bar only grows, and never goes back | `s-meter` with `--f` |
| Work whose end is not known yet | a part goes across, as above | `s-meter s-meter--wait` |
| No room for a shape | it turns, once in 0.8 s, at an even speed | `s-spinner` |
| The button that was pressed | its own small spinner, and it cannot be pressed twice | `aria-busy="true"` |
| A panel that reads again what it already shows | a line under its head fills and fades, over and over, until the read is done | `aria-busy="true"` on `s-tray` |
| A workspace being opened from the person's menu | its row's own small spinner, and it cannot be pressed twice | `aria-busy="true"` on `s-ws-i` |

The shapes move together, not in a wave, and never shimmer: a wave across ten blocks is the loudest thing on a page, and it repaints them all at every step. Breathing changes
only their opacity.

**V17. A panel opens at once, with what it last read.** A press on a header button, a row or a tab shows its panel within 100 ms,
the time a person takes for at once (Nielsen). A panel never waits for the network to open, and never empties itself to say it is
loading.

1. It opens with what it read last time, and reads again in the background only when that is older than 30 seconds. While it reads,
   `aria-busy="true"` runs a line under its head (V12). The rows change in place when the answer comes; a row that is new waits
   behind a button that says how many, and nothing moves under the pointer (V8).
2. The first time, before anything was read, it shows the shapes of its rows (`s-skel-line`), in the size the rows will have, so
   nothing jumps when they come. Never a word like Loading.
3. It starts to read before the press: when the pointer rests on the button, when the button takes the focus, or when a finger
   touches it. That is 100 to 300 ms that nobody waits for.
4. The panel's frame is in the page from the start, hidden, so opening it draws nothing new but its rows.
5. A read that failed keeps what was shown, says so in one line, and offers Try again.

The product's own test presses the button and measures. `behaviour.mjs` checks the kit's panels open within one frame of the press.

## From page to page

**V13. One page gives way to the next with a fade.** Of `--dur`, and nothing slides. The header and the menu stand still, which is the point of it: the eye stays on the part that
changed. The kit turns it on between the pages of a product, in browsers that can (`@view-transition { navigation: auto }`); elsewhere the next page simply shows. A product
that does not want it writes this in its own style:

```text
@view-transition { navigation: none }
```

A page made by a script (a single-page product) does the same with `document.startViewTransition()`. If its next page takes longer than `--wait`, the old one stays, with the
loading bar (V12).

**V14. A tooltip waits for the pointer, not for the keys.** Pointed at, it shows after `--wait`, so a pointer on its way somewhere else does not flash it. Reached with Tab, it is
there at once. It goes at once in both cases, and Escape closes it.

## Cost

**V15. Every frame fits.** A frame has 16 ms. A movement is drawn by the compositor, from opacity and transform (V4), so it costs the page nothing while the page works.

- No frame over 33 ms while anything moves, on a laptop slowed four times. The test below measures it.
- At most one large thing moves at a time: a dialog, a drawer or a page. The small ones of V6 may run beside it.
- `will-change` only on what repeats (the cover), never on a list of rows.
- No script moves anything frame by frame. Script only adds and removes a class; style does the movement.
- What cannot be seen does not move: a part off the screen, in a closed tab, behind a dialog. The browser stops style movements there by itself; a script that draws must stop
  too.
- A list does not move its rows one after another (V5), and nothing moves while a person scrolls.

**V16. A movement ships only after it is tested.** `tests/browser/behaviour.mjs` and the frame test in `tests/browser/motion.mjs` check, in a real browser:

1. Each moment in the table below plays, and ends where it began.
2. With reduce motion on, nothing moves but V7's two, and the page is still right.
3. No frame over 33 ms on the four-times-slower laptop, with the cover, a dialog, a list opening and a wait at once.
4. Waits under `--wait` never show a sign, and a sign once shown stays `--wait`.

## The moments

Press Play to see each one. These are all there are.

<!-- show: motion -->

| Moment | Class or token | Note |
|---|---|---|
| Something is pointed at or pressed | built into every control | colours only, `--dur-fast`. Focus is there at once and never moves |
| A switch or a checkbox changes | built into `s-switch`, `s-box` | the knob slides, the tick appears, `--dur-fast` |
| A menu or popover opens | built into `s-menu-pop`, `s-more-menu`, `s-listbox`, `s-cal` | it comes 8 px from its button |
| A dropdown opens | built into the dropdown `kit.js` draws | as a menu; it opens toward the room, above its field if there is more there |
| A tooltip shows | built into `s-info` | after `--wait` when pointed at, at once by the keys (V14) |
| A dialog or drawer opens | built into `s-dialog`, `s-drawer` | the page dims behind it at the same time |
| A toast comes and goes | built into `s-toast` | it leaves the way it came |
| A row is added | `s-enter` | on the row, once |
| A row is taken away | `s-leave`, then remove it after 120 ms | the rest closes up at once |
| A value changed under the person's eyes | `s-flash` | on the cell or the row. Take the class off after |
| A part of a form opens | `s-fold`, with `data-open` | the only height that moves |
| A line or bars are drawn | `s-draw`, `s-rise` | once, when the chart first arrives, not when a filter changes |
| A button is working | `aria-busy="true"` | |
| A page or a list is loading | `s-skel`, `s-loadbar` | V11, V12 |
| A file is carried over a target | `s-drop-over`, built into `s-drop` and `s-file` | its edge and ground turn blue, nothing moves |
| Something is live | `s-live` | with the word "Live" beside it |
| A model is writing | `s-caret` | on the last line |
| One page gives way to the next | below | only where the browser can |

```html
<div class="s-cluster">
  <span class="s-cluster s-cluster--tight"><span class="s-live" aria-hidden="true"></span>Live</span>
  <span class="s-flash">USD 1,250.00</span>
  <span class="s-caret">It is over the team's budget</span>
</div>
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

**V10. In a framework.** The same classes, and the same tokens for a library: 0.12, 0.18 and 0.26 seconds, 0.3 seconds for a wait, and `[0.2, 0.6, 0.2, 1]`. On Android `FastOutSlowInEasing` with
the same lengths, on iOS `.easeOut`. The phone's own movement between screens is kept.

## Not here

Sections that fade in while scrolling. Numbers that count up. Cards that lift or tilt under the pointer. Buttons that shine. Confetti. Pages that slide. Skeletons that shimmer in a
wave (V12).
