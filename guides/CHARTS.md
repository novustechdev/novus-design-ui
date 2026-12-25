# Charts and figures

A chart is for seeing a shape: more, less, earlier, later. If people need the exact number, it is a table. If there is one number, it is a figure. Most screens here need no chart.

## Which one

**G1. The question chooses the chart.**

| The question | Use |
|---|---|
| How much is it? | a [figure](../COMPONENTS.md#figures), with what it was before |
| Which is biggest? | [bars in rows](../COMPONENTS.md#bars-in-rows), longest first |
| How did it change over time? | a line |
| How many on each day, and few days? | upright bars |
| How is the total made up, over time? | stacked bars, two to four parts |
| How full is it, or how close to a limit? | a [meter](../COMPONENTS.md#meter) |
| When is it busy? | a [heat map](../COMPONENTS.md#heat-map) of days and hours |
| Is it going up, beside a number in a table? | a small line with no axis |
| Who, where, or anything with more than about eight names | a table, sorted |
| Share of a whole, at one moment | bars in rows with the percentage. Not a pie: people cannot compare slices |

**G2. One chart answers one question, and its title is the answer's name.** "Requests waiting by day", not "Analytics". If there are two questions there are two charts.

## How it is drawn

<!-- show: charts -->

**G3. The axis starts at zero for bars.** Cutting it makes a small difference look large. A line may start higher if the section says so. One axis, never two scales. Three to five round
marks: 0, 20, 40, 60.

**G4. The stack: blue at the base, gold on top.** The four colours are `--chart-1` blue, `--chart-2` teal, `--chart-3` light blue and `--chart-4` gold. Each is lighter than the one before, so a stacked bar is heavy where it stands and light at its head, and the first series, the one that matters most, is the base. With fewer series the middle ones drop out, so blue stays the base and gold the head: two series are blue and gold, three are blue, teal and gold. `charts.js`, the legend and the meter do this by themselves. The fifth and the rest are added up as Other, in grey, last. More than four lines that matter are small charts side by side with the same axis.

| Series | One | Two | Three | Four |
|---|---|---|---|---|
| Colours, from the base | blue | blue, gold | blue, teal, gold | blue, teal, light blue, gold |

**G5. State colours mean states.** Approved, waiting and refused may be green, amber and red, because that is what those colours mean. No other series is. Violet is a model's, so "found by the model" beside "found by a rule" is
blue and teal, and the words say which.

**G6. Quiet lines, thin marks.** A hair of a grid, no frame, no ground. Lines 2 px. Bars with 2 px between them and a small corner at the free end only: in a stack, only the part at its head is rounded. Light blue and gold are under 3:1 on white, so their marks carry a hairline edge, `--chart-3-edge` and `--chart-4-edge`, that reaches it (WCAG 1.4.11), and a line in those colours is drawn in its edge colour. In the dark theme every colour passes and its edge is itself. No shadow, no gradient, no 3D, no pattern unless it is printed.

**G7. The words are close.** A legend over the chart for two series or more, in the order of the lines. A limit is a dashed line with its name on it. A day with a reason has a short note. Labels are level,
never turned: if they do not fit, show every second one.

**G8. What is missing is missing.** A gap in the line and "No data" in the table. Never a line drawn across it, and never a zero. Today, which is not over, is drawn lighter or left out, and it says so.

**G9. Nobody needs to see it.** Every chart has a sentence that says what it shows, its numbers as a table one press away, and an answer to the arrow keys. Colour is never the only difference.

**G10. It says where the numbers are from.** The period, the time they are from, and what is counted, in one line under the title if it is not plain. A figure and a chart on one page add up to the same total.

## With the kit's drawer

`charts.js` draws the first five from numbers, with all of the above done. A product with its own library uses that, with the colours below.

```text
<div id="waiting"></div>
<script src="/design/charts.js"></script>
<script>
  NovusChart(document.getElementById("waiting"), {
    type: "line",
    title: "Requests by day",
    x: ["1 Dec", "2 Dec", "3 Dec", "4 Dec"],
    series: [{ name: "Approved", values: [120, 141, 133, 150] }, { name: "Waiting", values: [12, 18, 9, 14] }],
    unit: "requests",
    target: { value: 160, name: "Limit" }
  });
</script>
```

`type` is `line`, `bar`, `stack`, `rows` or `spark`. A series may have a `tone`: `good`, `warning`, `danger` or `other`.

## With a library

Read the tokens when the chart is drawn, and draw again when the theme changes. Never copy their values.

```text
const t = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const look = () => ({
  series: [1, 2, 3, 4].map(n => t(`--chart-${n}`)),
  grid: t("--chart-grid"), axis: t("--chart-axis"), words: t("--text-secondary"),
  font: t("--font-sans"), size: 13
});
new MutationObserver(redraw).observe(document.documentElement, { attributeFilter: ["data-theme"] });
```

| Library | Where it goes |
|---|---|
| ECharts | `color`, `textStyle`, `splitLine.lineStyle.color`, `animationDuration: 260` |
| Chart.js | `Chart.defaults.color`, `.font.family`, `.font.size`, `.borderColor` |
| Recharts, Visx, d3 | `stroke` and `fill` take `var(--chart-1)` as they are |
| Power BI, Excel | the theme colours in [the documents guide](DOCUMENTS.md) |

**G13. A category keeps its colour on the whole page.** When a page counts the same categories in a chart, in bars, in a meter and in a table, each category has one colour everywhere: its key in the legend, `s-cat` beside its name in a table, its part of a meter. `s-c1` to `s-c4` name the colour. One group of categories has one set of colours in the whole product. The word always stands beside the colour (G9).

**G14. Gold is for charts and the parts of a talk.** Gold sits near the amber of a warning, so it never colours a tag, a text, a button or a person's initials, and a warning always has its icon and its word. People's initials take blue, teal or light blue (see Person).

## Figures

**G11. A figure has three parts.** What it is, the number, and what makes it mean something: "Waiting today, 46, 12 more than yesterday". Without the third it is decoration. Three or four on a page at most, and each opens the list it counts. A count of work over a list that filters it is a [filter card](../COMPONENTS.md#filter-cards), not a figure, and needs nothing to compare with.

**G12. Up is not always good.** The arrow says the direction and the words say what it is compared with. Only a limit that was passed takes a state colour.
