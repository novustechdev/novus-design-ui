/* Novus design system 1.13, charts. Optional. Draws the five charts of guides/CHARTS.md from numbers, as SVG, in the
   kit's colours, with the legend, the tooltip, the table and the sentence for a screen reader that each one needs.

     NovusChart(element, {
       type: "line",                       // line, bar, stack, rows, spark
       title: "Requests by day",           // what it shows, for people who cannot see it
       x: ["1 Dec", "2 Dec", "3 Dec"],
       series: [{ name: "Approved", values: [12, 18, 9] }, { name: "Waiting", values: [3, 4, 2], tone: "warning" }],
       unit: "requests",                   // said in the tooltip and the table
       target: { value: 15, name: "Limit" }, // a dashed line, if there is one
       height: 220
     });

   A value that is missing is null: the line breaks there, and the table says "No data". It loads nothing. */
(function (global) {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", TONES = { good: "--success", warning: "--warning", danger: "--danger", other: "--chart-other" };

  function make(tag, attrs, parent, text) {
    var svg = /^(svg|g|line|path|rect|circle|text|title)$/.test(tag), el = svg ? document.createElementNS(NS, tag) : document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    if (text !== undefined) el.textContent = text;
    if (parent) parent.appendChild(el);
    return el;
  }
  /* Which of the four a series takes. Blue is always the base and gold the head, so two series are blue and gold,
     three are blue, teal and gold (G4). A series with a tone takes that state instead (G5). */
  var STACK = { 1: [1], 2: [1, 4], 3: [1, 2, 4], 4: [1, 2, 3, 4] };
  function hue(o, s) { var plain = o.series.filter(function (x) { return !x.tone; }); return (STACK[Math.min(4, plain.length)] || STACK[4])[plain.indexOf(s)] || 4; }
  function ink(o, s) { return "var(" + (TONES[s.tone] || "--chart-" + hue(o, s)) + ")"; }
  function edge(o, s) { return s.tone ? ink(o, s) : "var(--chart-" + hue(o, s) + "-edge)"; }
  /* A bar with its small corner at the free end only (G6). */
  function bar(x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h)); return "M" + x + " " + (y + h) + "V" + (y + r) + "Q" + x + " " + y + " " + (x + r) + " " + y + "H" + (x + w - r) + "Q" + (x + w) + " " + y + " " + (x + w) + " " + (y + r) + "V" + (y + h) + "Z"; }
  /* Its words and numbers are the page's (W15, W16): kit.js's table holds them, so NovusKit.words() changes them with the rest.
     Without kit.js they are English. */
  var made = 0, EN = { noData: "No data", chart: "chart", chartTable: "Show as a table", chartWhen: "When", chartTop: "{name}: highest {top} at {at}, last {last}.",
    chartKeys: "Left and Right move through the values, Home and End go to the first and the last." };
  function word(key, gaps) {
    var kit = global.NovusKit, w = (kit && kit.words && kit.words()[key]) || EN[key];
    return w.replace(/\{(\w+)\}/g, function (m, k) { return gaps && k in gaps ? gaps[k] : m; });
  }
  function num(v) { var kit = global.NovusKit; return kit && kit.number ? kit.number(v, { maximumFractionDigits: 2 }) : v.toLocaleString("en-GB", { maximumFractionDigits: 2 }); }
  function say(v, unit) { return v === null || v === undefined ? word("noData") : num(v) + (unit ? " " + unit : ""); }
  function short(v) { return v >= 1e9 ? num(v / 1e9) + " bn" : v >= 1e6 ? num(v / 1e6) + " m" : num(v); }

  /* Round steps a person would choose: 1, 2 or 5 times a power of ten, three to five of them. */
  function steps(max) {
    if (!(max > 0)) return [0, 1];
    var raw = max / 4, power = Math.pow(10, Math.floor(Math.log10(raw))), unit = [1, 2, 5, 10].find(function (n) { return n * power >= raw; }) * power, out = [], v = 0;
    while (v < max) { out.push(+v.toFixed(10)); v += unit; }
    out.push(+v.toFixed(10));
    return out;
  }

  function table(o) {
    var more = make("details", { "class": "s-det" }), wrap, t, row;
    make("summary", {}, more, word("chartTable"));
    wrap = make("div", { "class": "s-scroll" }, more); t = make("table", { "class": "s-tbl s-tbl--dense" }, wrap);
    row = make("tr", {}, make("thead", {}, t));
    make("th", {}, row, o.across || word("chartWhen"));
    o.series.forEach(function (s) { make("th", { "class": "s-num" }, row, s.name); });
    var body = make("tbody", {}, t);
    o.x.forEach(function (x, i) {
      var r = make("tr", {}, body);
      make("td", {}, r, x);
      o.series.forEach(function (s) { make("td", { "class": "s-num", "data-label": s.name }, r, say(s.values[i], "")); });
    });
    return more;
  }

  /* What it shows in one sentence: where each series ends, and its highest point. */
  function sentence(o, bare) {
    return (bare ? "" : o.title + ". ") + o.series.map(function (s) {
      var known = s.values.filter(function (v) { return v !== null && v !== undefined; }), top = Math.max.apply(null, known), at = s.values.indexOf(top);
      return word("chartTop", { name: s.name, top: say(top, o.unit), at: o.x[at], last: say(known[known.length - 1], o.unit) });
    }).join(" ");
  }

  function spark(el, o) {
    var v = o.series[0].values, max = Math.max.apply(null, v), min = Math.min.apply(null, v), wide = 96, high = 24;
    var svg = make("svg", { "class": "s-spark", viewBox: "0 0 " + wide + " " + high, role: "img", "aria-label": sentence(o) });
    make("path", { d: v.map(function (n, i) { return (i ? "L" : "M") + (i * wide / (v.length - 1)).toFixed(1) + " " + (high - 2 - (n - min) / (max - min || 1) * (high - 4)).toFixed(1); }).join("") }, svg);
    el.replaceChildren(svg);
  }

  function rows(el, o) {
    var s = o.series[0], max = Math.max.apply(null, s.values), list = make("ul", { "class": "s-hbars", "aria-label": o.title });
    o.x.forEach(function (x, i) {
      var li = make("li", {}, list);
      make("span", {}, li, x);
      make("i", { style: "--f:" + (s.values[i] / max * 100).toFixed(1), "data-tone": x === "Other" ? "other" : "" }, make("span", {}, li));
      make("b", {}, li, say(s.values[i], o.unit));
    });
    el.replaceChildren(list);
  }

  function draw(el, o) {
    if (!o || !o.series || !o.x || !o.title) throw new Error("NovusChart needs title, x and series");
    if (o.series.length > 4 && !o.series.every(function (s) { return s.tone; })) throw new Error("NovusChart draws four series at most. Put the rest in one called Other (G4)");
    if (o.type === "spark") return spark(el, o);
    if (o.type === "rows") return rows(el, o);

    var stacked = o.type === "stack", bars = stacked || o.type === "bar", high = o.height || 220, wide = Math.max(280, el.clientWidth || 600);
    var totals = o.x.map(function (_, i) { return o.series.reduce(function (a, s) { return a + (s.values[i] || 0); }, 0); });
    var all = stacked ? totals : [].concat.apply([], o.series.map(function (s) { return s.values; }));
    var marks = steps(Math.max.apply(null, all.concat(o.target ? o.target.value : 0))), top = marks[marks.length - 1];
    var left = Math.max.apply(null, marks.map(function (m) { return short(m).length; })) * 8 + 12, right = 8, foot = 24, head = 8, plot = wide - left - right, tall = high - head - foot;
    var slot = plot / (bars ? o.x.length : Math.max(1, o.x.length - 1));
    function X(i) { return left + (bars ? slot * (i + .5) : slot * i); }
    function Y(v) { return head + tall * (1 - v / top); }

    var fig = make("figure", { "class": "s-chart" });
    if (o.series.length > 1) {
      var legend = make("ul", { "class": "s-legend" }, fig);
      o.series.forEach(function (s, i) { var li = make("li", {}, legend); make("i", { style: "background:" + ink(o, s) + ";box-shadow:inset 0 0 0 1px " + edge(o, s) }, li); li.appendChild(document.createTextNode(s.name)); });
    }
    // The picture is not read (G9). Its values are a row of a grid said as a chart, named by its title and described by its sentence
    // and its keys, as the month of a date is a grid of its days: Tab reaches the value last reached, the arrows move the focus
    // from value to value, every reader says the chart's name as the focus comes in and each value it reaches, and NVDA and JAWS
    // give it the arrows without being asked to (Y1).
    var id = "s-chart-" + ++made, box = make("div", { "class": "s-chart-plot", style: "position:relative;min-height:0" }, fig);
    make("p", { "class": "s-sr", id: id }, fig, sentence(o, true) + " " + word("chartKeys"));
    var svg = make("svg", { viewBox: "0 0 " + wide + " " + high, width: "100%", "aria-hidden": "true" }, box);
    marks.forEach(function (m) {
      make("line", { x1: left, x2: wide - right, y1: Y(m), y2: Y(m), style: "stroke:var(" + (m ? "--chart-grid" : "--chart-axis") + ")" }, svg);
      make("text", { x: left - 8, y: Y(m) + 4, "text-anchor": "end", style: "fill:var(--text-secondary);font-size:13px;font-variant-numeric:tabular-nums" }, svg, short(m));
    });
    var every = Math.ceil(o.x.length / Math.max(2, Math.floor(plot / 72)));
    o.x.forEach(function (x, i) { if (i % every === 0) make("text", { x: X(i), y: high - 6, "text-anchor": bars ? "middle" : i === 0 ? "start" : i === o.x.length - 1 ? "end" : "middle", style: "fill:var(--text-secondary);font-size:13px" }, svg, x); });
    var here = make("line", { y1: head, y2: head + tall, style: "stroke:var(--chart-axis);visibility:hidden" }, svg);

    if (bars) {
      var group = Math.min(slot * .7, stacked ? 28 : 28 * o.series.length), one = stacked ? group : group / o.series.length - 2;
      o.x.forEach(function (_, i) {
        var base = 0;
        o.series.forEach(function (s, n) {
          var v = s.values[i]; if (!v) return;
          var x = X(i) - group / 2 + (stacked ? 0 : n * (one + 2)), y = Y(base + v), h = Math.max(1, Y(base) - y - (stacked && base ? 2 : 0));
          // In a stack only the part at the head is rounded; every part keeps a 2 px gap and its edge (G6).
          var head1 = !stacked || o.series.slice(n + 1).every(function (t) { return !t.values[i]; });
          make("path", { "class": "s-rise", d: bar(+x.toFixed(1), +y.toFixed(1), +Math.max(2, one).toFixed(1), +h.toFixed(1), head1 ? 4 : 0), style: "fill:" + ink(o, s) + ";stroke:" + edge(o, s) + ";stroke-width:1;paint-order:stroke" }, svg);
          if (stacked) base += v;
        });
      });
    } else {
      o.series.forEach(function (s, n) {
        var d = "", pen = false;
        s.values.forEach(function (v, i) { if (v === null || v === undefined) { pen = false; return; } d += (pen ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1); pen = true; });
        make("path", { d: d, pathLength: 1, "class": s.values.indexOf(null) < 0 ? "s-draw" : "", style: "fill:none;stroke:" + edge(o, s) + ";stroke-width:2;stroke-linecap:round;stroke-linejoin:round" }, svg);
      });
    }
    if (o.target) {
      make("line", { x1: left, x2: wide - right, y1: Y(o.target.value), y2: Y(o.target.value), "stroke-dasharray": "4 4", style: "stroke:var(--text-secondary)" }, svg);
      // Its name stands at the end where the data is furthest from it: right or left, above or below. The ground behind it keeps it readable when there is no such place.
      var words = o.target.name + " " + say(o.target.value), long = words.length * 7, line = Y(o.target.value), best = null;
      [[1, -6], [0, -6], [1, 16], [0, 16]].forEach(function (c) {
        var from = c[0] ? wide - right - long : left, high1 = line + c[1] - 12, low1 = line + c[1] + 3, room = 99;
        if (high1 < 0 || low1 > head + tall) return;
        for (var px = from; px <= from + long; px += 6) {
          if (bars) { var b = Math.min(o.x.length - 1, Math.max(0, Math.floor((px - left) / slot))), most = stacked ? totals[b] : Math.max.apply(null, o.series.map(function (s) { return s.values[b] || 0; })); room = Math.min(room, Y(most) - low1); }
          else o.series.forEach(function (s) {
            var at = (px - left) / slot, i = Math.min(o.x.length - 2, Math.max(0, Math.floor(at))), v = s.values[i], w = s.values[i + 1]; if (v == null || w == null) return;
            var y = Y(v + (w - v) * (at - i)); room = Math.min(room, y > low1 ? y - low1 : y < high1 ? high1 - y : -1);
          });
        }
        if (!best || room > best.room && best.room < 4) best = { room: room, end: c[0], y: line + c[1] };
      });
      best = best || { end: 1, y: line - 6 };
      make("text", { "class": "s-chart-target", x: best.end ? wide - right : left, y: best.y, "text-anchor": best.end ? "end" : "start", style: "fill:var(--text-secondary);font-size:13px;paint-order:stroke;stroke:var(--surface);stroke-width:4px;stroke-linejoin:round" }, svg, words);
    }

    // The tooltip is for the eye; a value the focus reaches says itself, and a pointer moving over the chart says nothing (Y8).
    var tip = make("div", { "class": "s-tip", "aria-hidden": "true", hidden: "", style: "position:absolute;pointer-events:none" }, box), now = -1;
    // A table does not clip itself, so a box that does holds it out of sight.
    var row = make("tr", {}, make("table", { role: "grid", "aria-roledescription": word("chart"), "aria-label": o.title, "aria-describedby": id }, make("div", { "class": "s-sr" }, box)));
    var values = o.x.map(function (at, i) { return make("td", { tabindex: i ? "-1" : "0" }, row, at + ": " + o.series.map(function (s) { return s.name + " " + say(s.values[i], o.unit); }).join(", ")); });
    function point(i) {
      now = Math.max(0, Math.min(o.x.length - 1, i));
      tip.replaceChildren(make("b", {}, null, o.x[now]));
      o.series.forEach(function (s) { make("div", {}, tip, s.name + " " + say(s.values[now], o.unit)); });
      tip.hidden = false;
      here.setAttribute("x1", X(now)); here.setAttribute("x2", X(now)); here.style.visibility = bars ? "hidden" : "visible";
      var scale = box.clientWidth / wide, x = X(now) * scale;
      tip.style.left = Math.max(0, Math.min(box.clientWidth - tip.offsetWidth, x + (x > box.clientWidth / 2 ? -tip.offsetWidth - 10 : 10))) + "px";
      tip.style.top = "8px";
    }
    function off() { tip.hidden = true; here.style.visibility = "hidden"; now = -1; }
    box.addEventListener("pointermove", function (e) { var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * wide; point(bars ? Math.floor((x - left) / slot) : Math.round((x - left) / slot)); });
    box.addEventListener("pointerleave", function () { if (!box.contains(document.activeElement)) off(); });
    box.addEventListener("focusout", function (e) { if (!box.contains(e.relatedTarget)) off(); });
    box.addEventListener("keydown", function (e) {
      // The arrows go the way they point (Y12): the chart is drawn left to right in every language, so Right is the next value.
      var by = { ArrowRight: 1, ArrowLeft: -1 }[e.key], last = o.x.length - 1, on = values.indexOf(e.target), to = by ? (on < 0 ? (by > 0 ? 0 : last) : Math.max(0, Math.min(last, on + by))) : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
      if (to > -1) { e.preventDefault(); values[to].focus(); }
      if (e.key === "Escape") off();
    });
    box.addEventListener("focusin", function (e) { var i = values.indexOf(e.target); if (i < 0) return; values.forEach(function (v) { v.tabIndex = v === e.target ? 0 : -1; }); point(i); });
    fig.appendChild(table(o));
    el.replaceChildren(fig);
    if (!el.novusWidth) {
      el.novusWidth = el.clientWidth;
      new ResizeObserver(function () { if (Math.abs(el.clientWidth - el.novusWidth) > 8) { el.novusWidth = el.clientWidth; draw(el, el.novusChart); } }).observe(el);
    }
    el.novusChart = o;
  }

  global.NovusChart = draw;
}(window));
