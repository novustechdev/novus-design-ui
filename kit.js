/* Novus design system 1.15, behaviour. Optional: the components are HTML and CSS, and this file
   gives them the behaviour COMPONENTS.md describes, for a product that has no framework doing it.
   Load it at the end of the body. It listens on the document, so markup added later works too.
   It loads nothing, sends nothing, and stores five small choices in this browser. What a person does to a table
   is in tables.js, and the colour picker's check in colour.js, for the pages that have one. */
(function (global) {
  "use strict";
  var doc = document, root = doc.documentElement, KEY = "novus.", VERSION = "1.15.0";

  /* ---- Every word kit.js shows (W15). English unless the product gives its own: NovusKit.words({ nextMonth: "..." }),
     or <script type="application/json" id="novus-words"> in the page. {count} is a number, written in the page's
     language; a word that changes with the number is { "one": "{count} file chosen", "other": "{count} files chosen" }.
     The names of months and days are not here: they come from the page's language (W16). ---- */
  var WORDS = {
    lightTheme: "Use the light theme",
    darkTheme: "Use the dark theme",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    showPassword: "Show the password",
    hidePassword: "Hide the password",
    pauseCover: "Pause the moving background",
    playCover: "Play the moving background",
    playCoverAgain: "Play the moving background again",
    undo: "Undo",
    copied: "Copied",
    notCopied: "Not copied. Select the text and copy it",
    loading: "Loading",
    filesChosen: "{count} files chosen",
    rangeTo: "to",
    chooseFirst: "Choose the first day",
    chooseLast: "Choose the last day",
    yourZone: "Your time zone, {zone}",
    found: { one: "{count} result", other: "{count} results" },
    noneFound: "No results",
    picked: "selected"
  }, wordsRead = false;
  function readWords() {
    var el = doc.getElementById("novus-words");
    if (!el && doc.readyState === "loading") return;
    wordsRead = true;
    if (el) try { words(JSON.parse(el.textContent)); } catch (e) { console.error("Novus kit: #novus-words is not JSON."); }
  }
  /* words() gives the table, words({...}) changes some of it and says them again where they are already shown. */
  function words(more) {
    if (!wordsRead) readWords();
    if (more) { Object.assign(WORDS, more); paintChoices(); all(".s-hero").forEach(coverSays); }
    return Object.assign({}, WORDS);
  }
  function say(key, gaps) {
    if (!wordsRead) readWords();
    var w = WORDS[key] || key;
    gaps = gaps || {};
    if (typeof w === "object") w = w[intl("PluralRules").select(gaps.count)] || w.other;
    return w.replace(/\{(\w+)\}/g, function (gap, k) { return k in gaps ? (typeof gaps[k] === "number" ? number(gaps[k]) : gaps[k]) : gap; });
  }

  /* ---- The page's language (W16): <html lang>, through Intl. None, or "en", is the kit's own English, en-GB. ---- */
  var formats = {};
  function lang() { var l = root.lang; try { return l && !/^en$/i.test(l) ? Intl.getCanonicalLocales(l)[0] : "en-GB"; } catch (e) { return "en-GB"; } }
  function english() { return /^en\b/i.test(lang()); }
  // A date is always in the calendar the month is drawn in.
  function intl(kind, how) {
    var l = lang(), key = kind + " " + l + " " + JSON.stringify(how || {});
    if (kind === "DateTimeFormat") how = Object.assign({ calendar: "gregory" }, how);
    return formats[key] || (formats[key] = new Intl[kind](l, how));
  }
  function number(value, how) { return intl("NumberFormat", how).format(value); }
  function amount(value, currency) { return number(value, { style: "currency", currency: currency, currencyDisplay: "code" }); }

  function read(name) { try { return localStorage.getItem(KEY + name); } catch (e) { return null; } }
  function write(name, value) {
    // A private window may keep nothing.
    try { if (value === null) localStorage.removeItem(KEY + name); else localStorage.setItem(KEY + name, value); } catch (e) { }
  }
  function all(selector, within) { return Array.prototype.slice.call((within || doc).querySelectorAll(selector)); }
  function wide() { return matchMedia("(min-width:1101px)").matches; }

  /* ---- Theme and edges. "device" follows the device. The snippet in README.md sets both before the
     first paint; this keeps the controls and the page in step. ---- */
  function theme(value) {
    if (value === undefined) return read("theme") || "device";
    if (value === "light" || value === "dark") { root.setAttribute("data-theme", value); write("theme", value); }
    else { root.removeAttribute("data-theme"); write("theme", null); }
    paintChoices();
    return value;
  }
  function edges(value) {
    if (value === undefined) return read("edges") || "soft";
    if (value === "clear") { root.setAttribute("data-edges", "clear"); write("edges", "clear"); }
    else { root.removeAttribute("data-edges"); write("edges", null); }
    paintChoices();
    return value;
  }
  function isDark() {
    var set = root.getAttribute("data-theme");
    return set ? set === "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
  }
  function paintChoices() {
    all('[data-theme-set]').forEach(function (el) { if ("checked" in el) el.checked = el.getAttribute("data-theme-set") === theme(); });
    all('[data-edges-set]').forEach(function (el) { if ("checked" in el) el.checked = edges() === "clear"; });
    all('[data-theme-switch]').forEach(function (el) { el.setAttribute("aria-label", say(isDark() ? "lightTheme" : "darkTheme")); });
  }

  /* ---- The menu: fold, drawer, children, and the panel beside a folded rail (M3 to M13). ---- */
  function app() { return doc.querySelector(".s-app"); }
  function rail(state, remember) {
    var shell = app();
    if (!shell) return;
    shell.setAttribute("data-rail", state);
    all(".s-navp.is-fly").forEach(closeFly);
    all("[data-nav-toggle]").forEach(function (b) { b.setAttribute("aria-expanded", String(state === "open")); });
    if (remember && wide()) write("rail", state);
  }
  function folded() { var shell = app(); return !!shell && wide() && shell.getAttribute("data-rail") === "closed"; }
  function closeFly(item) { item.classList.remove("is-fly"); item.firstElementChild.setAttribute("aria-expanded", String(item.dataset.open === "true")); }
  function openFly(item) {
    all(".s-navp.is-fly").forEach(function (other) { if (other !== item) closeFly(other); });
    var button = item.firstElementChild, list = item.querySelector(".s-navsub"), box = button.getBoundingClientRect();
    if (!item.classList.contains("is-fly")) item.dataset.open = button.getAttribute("aria-expanded");
    list.setAttribute("data-name", (button.querySelector(".s-navlink-t") || button).textContent.trim());
    item.classList.add("is-fly");
    button.setAttribute("aria-expanded", "true");
    var room = innerHeight - list.offsetHeight - 8;
    item.style.setProperty("--fly-y", Math.max(8, Math.min(box.top, room)) + "px");
  }
  function startMenu() {
    var shell = app();
    if (!shell || !shell.querySelector(".s-nav")) return;
    rail(wide() ? (read("rail") || shell.getAttribute("data-rail") || "open") : "closed");
    var saved = (read("nav") || "").split(" ");
    all(".s-nav .s-navp>.s-navlink[aria-controls]").forEach(function (button) {
      var here = button.parentElement.querySelector('.s-navsub [aria-current="page"]');
      if (here || saved.indexOf(button.getAttribute("aria-controls")) > -1) button.setAttribute("aria-expanded", "true");
    });
    var current = shell.querySelector('.s-nav [aria-current="page"]');
    // The list is scrolled, not the row: scrollIntoView would move where the Tab key starts, past the skip link.
    var list = current && current.closest(".s-nav-list");
    if (list && !folded()) {
      var row = current.getBoundingClientRect(), box = list.getBoundingClientRect();
      if (row.bottom > box.bottom || row.top < box.top) list.scrollTop += row.top - box.top - box.height / 2;
    }
    matchMedia("(min-width:1101px)").addEventListener("change", function (e) { rail(e.matches ? (read("rail") || "open") : "closed"); });
  }
  /* ---- Tabs that do not fit (M20). The row scrolls, the side that hides more fades, and the open tab is
     in sight when the page opens. The row is scrolled, not the page. ---- */
  var seenTabs = new WeakSet(), tabSizes = typeof ResizeObserver === "function" ? new ResizeObserver(function (items) { items.forEach(function (i) { tabEdges(i.target); }); }) : null;
  function tabEdges(list) {
    var most = list.scrollWidth - list.clientWidth, at = Math.abs(list.scrollLeft);
    if (most < 2) { list.removeAttribute("data-more"); return; }
    var before = at > 1, after = at < most - 1;
    list.setAttribute("data-more", before && after ? "both" : before ? "start" : "end");
  }
  function startTabs() {
    all(".s-tabs-list").forEach(function (list) {
      if (seenTabs.has(list)) return;
      seenTabs.add(list);
      var on = list.querySelector('[aria-current="page"],.s-tab-on,[aria-selected="true"]');
      if (on) {
        var tab = on.getBoundingClientRect(), box = list.getBoundingClientRect();
        if (tab.right > box.right || tab.left < box.left) list.scrollLeft += tab.left - box.left - (box.width - tab.width) / 2;
      }
      tabEdges(list);
      if (tabSizes) tabSizes.observe(list);
    });
  }
  var placing = 0;
  doc.addEventListener("scroll", function (event) {
    var t = event.target;
    if (t.nodeType === 1 && t.matches(".s-tabs-list")) tabEdges(t);
    if (picked && !picked.list.contains(t) && !placing) placing = requestAnimationFrame(function () { placing = 0; placeSelect(); });
  }, true);
  global.addEventListener("resize", function () { closeSelect(); });
  doc.addEventListener("focusout", function (event) {
    if (picked && event.target === picked.key && !(event.relatedTarget && picked.list.contains(event.relatedTarget))) closeSelect();
  });
  // A press on a list keeps the focus on its field, so the field stays the one place the keys go.
  doc.addEventListener("mousedown", function (event) { if (event.target.closest && event.target.closest(".s-listbox")) event.preventDefault(); });
  // The pointer marks an answer only when it moves: a list that opens under a still pointer keeps the chosen one.
  doc.addEventListener("pointermove", function (event) {
    var cal = event.target.closest && event.target.closest(".s-cal-d"), panel = cal && cal.closest(".s-cal");
    if (panel && panel.dataset.start) markRange(panel, order(parseDate(panel.dataset.start), parseDate(cal.getAttribute("data-day"))));
    var row = picked && event.target.closest && event.target.closest(".s-opt");
    if (row && !picked.list.contains(row)) return;
    if (row && row.classList.contains("is-active")) return;
    if (row && row.getAttribute("aria-disabled") !== "true") activate(+row.dataset.index, true);
  });

  function tip(link, on) {
    all(".s-navlink.is-tip").forEach(function (l) { if (l !== link || !on) l.classList.remove("is-tip"); });
    if (!on || !folded() || link.hasAttribute("aria-expanded") || link.closest(".s-navsub")) return;
    link.style.setProperty("--fly-y", (link.getBoundingClientRect().top + 2) + "px");
    link.classList.add("is-tip");
  }

  /* ---- Anything that opens over the page. It opens toward the room (s-up, s-in), closes on Escape, on its close button (s-pop-x), on a
     click elsewhere and on a choice, and gives the focus back to its button. ---- */
  var open = null;
  function place(panel) {
    panel.classList.remove("s-up", "s-in");
    var box = panel.getBoundingClientRect(), host = (panel.offsetParent || panel.parentElement).getBoundingClientRect();
    if (box.bottom > innerHeight - 8 && host.top > innerHeight - host.bottom) panel.classList.add("s-up");
    if (box.left < 8 || box.right > innerWidth - 8) panel.classList.add("s-in");
    var now = panel.getBoundingClientRect(), room = panel.classList.contains("s-up") ? host.top - 16 : innerHeight - now.top - 8;
    panel.style.maxHeight = now.height > room ? Math.max(120, room) + "px" : "";
  }
  function show(button, panel) {
    hide();
    panel.hidden = false;
    button.setAttribute("aria-expanded", "true");
    open = { button: button, panel: panel };
    place(panel);
    var first = panel.querySelector('[role^="menuitem"],[data-autofocus]');
    if (first) first.focus();
  }
  function hide(giveBack) {
    if (!open) return;
    var was = open;
    open = null;
    was.panel.hidden = true;
    was.button.setAttribute("aria-expanded", "false");
    if (giveBack) was.button.focus();
  }

  /* ---- Dates (W16), in the page's language. In English typed as "14 03 2026", "14/3/26" or "14 Mar 2026", and written as
     "14 Mar 2026" (W11); in another language written as that language writes it, such as "14 mars 2026", and read back. ---- */
  /* A value written by the kit is told like one that was typed, so a framework that holds the value hears it too. */
  function give(field, value) {
    Object.getOwnPropertyDescriptor(global.HTMLInputElement.prototype, "value").set.call(field, value);
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.dispatchEvent(new Event("change", { bubbles: true }));
  }
  var LONG = { day: "numeric", month: "long", year: "numeric" }, DAY = { weekday: "long", day: "numeric", month: "long", year: "numeric" }, SHORT = { day: "numeric", month: "short", year: "numeric" }, NUMS = { day: "numeric", month: "numeric", year: "numeric" };
  function dateIn(how, date) { return intl("DateTimeFormat", how).format(date); }
  // Sunday is 0. Monday when the browser cannot say.
  function firstDay() {
    try { var l = new Intl.Locale(lang()), w = l.getWeekInfo ? l.getWeekInfo() : l.weekInfo; return w.firstDay % 7; } catch (e) { return 1; }
  }
  // The language's own digits become 0 to 9, and the marks that hold a direction go.
  function plain(text) {
    var key = "digits " + lang(), digit = formats[key];
    if (!digit) for (var i = 0, digit = formats[key] = {}; i < 10; i++) digit[number(i)] = "" + i;
    return String(text || "").replace(/\p{Cf}/gu, "").replace(/[^\s\x21-\x7E]/g, function (c) { return digit[c] || c; }).trim().toLowerCase();
  }
  // Each month as the language writes it, alone and in a date, long and short; the other letters its dates hold; and its order.
  function datesOf() {
    var key = "dates " + lang(), months = [], other = ".";
    if (formats[key]) return formats[key];
    for (var m = 0; m < 12; m++) {
      var at = new Date(2026, m, 15), ways = [];
      [{ month: "long" }, { month: "short" }, LONG, SHORT, NUMS].forEach(function (how) {
        intl("DateTimeFormat", how).formatToParts(at).forEach(function (p) {
          var v = plain(p.value);
          if (p.type === "literal" || (p.type === "month" && /\d/.test(v))) other += v.replace(/\d/g, "");
          else if (p.type === "month") ways.push(v.replace(/\.$/, ""));
        });
      });
      months.push(ways);
    }
    var order = intl("DateTimeFormat", NUMS).formatToParts(new Date(2026, 11, 18)).map(function (p) { return p.type.charAt(0); }).join("").replace(/[^dmy]/g, "");
    return (formats[key] = { months: months, other: other, order: order });
  }
  // The longest month's name in it, or a word of three letters or more that starts one. What is left is numbers and the letters around them.
  function parseDate(text) {
    var of = datesOf(), t = plain(text), w = (t.match(/[^\s\d,.\/-]{3,}/) || [""])[0], cut = "", month = -1;
    of.months.forEach(function (ways, i) {
      ways.forEach(function (n) { var hit = t.indexOf(n) > -1 ? n : n.indexOf(w) === 0 ? w : ""; if (hit.length > cut.length) { cut = hit; month = i; } });
    });
    var rest = t.replace(cut, " "), nums = rest.match(/\d+/g) || [], first = nums[0] && nums[0].length > 2;
    if (nums.length !== (month < 0 ? 3 : 2) || rest.replace(/[\d\s,\/-]/g, "").split("").some(function (c) { return of.other.indexOf(c) < 0; })) return null;
    var order = month > -1 ? (first ? "yd" : "dy") : first ? "ymd" : of.order, d = +nums[order.indexOf("d")], y = +nums[order.indexOf("y")];
    var m = month > -1 ? month : nums[order.indexOf("m")] - 1, date = new Date(y < 100 ? 2000 + y : y, m, d);
    return m >= 0 && m < 12 && date.getFullYear() > 999 && date.getDate() === d && date.getMonth() === m ? date : null;
  }
  function writeDate(date) {
    return english() ? date.getDate() + " " + dateIn({ month: "short" }, date).slice(0, 3) + " " + date.getFullYear() : dateIn(SHORT, date);
  }
  function same(a, b) { return !!a && !!b && a.toDateString() === b.toDateString(); }
  function day(date, by) { return new Date(date.getFullYear(), date.getMonth(), date.getDate() + by); }
  function intoWeek(date) { return (date.getDay() - firstDay() + 7) % 7; }
  // The same day some months on, or the last day of a shorter month.
  function months(date, by) { var last = new Date(date.getFullYear(), date.getMonth() + by + 1, 0); return day(last, Math.min(date.getDate() - last.getDate(), 0)); }
  /* ---- A period (F11). Its words are in WORDS, so they can be said in another language. Formatted text,
     mentions and time zones are in fields.js. A period is one field: "1 Dec 2026 to 31 Dec 2026", typed as
     "1 12 26 - 31 12 26" or picked. Its field holds the two days in data-from and data-to, as 2026-12-01. ---- */
  function order(a, b) { return a > b ? [b, a] : [a, b]; }
  function parseRange(text) {
    var p = String(text || "").split(RegExp("\\s+(?:" + say("rangeTo").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "|-)\\s+", "i")), a = parseDate(p[0]), b = parseDate(p[1]);
    return p.length === 2 && a && b ? order(a, b) : null;
  }
  function writeRange(r) { return writeDate(r[0]) + " " + say("rangeTo") + " " + writeDate(r[1]); }
  function iso(d) { return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
  function giveRange(field, r) { field.dataset.from = iso(r[0]); field.dataset.to = iso(r[1]); if (field.value !== writeRange(r)) give(field, writeRange(r)); }
  /* A ready period: a number of days up to today, this month so far, or the whole of last month. */
  function period(name) {
    var t = new Date(), y = t.getFullYear(), m = t.getMonth(), today = new Date(y, m, t.getDate());
    return name === "month" ? [new Date(y, m, 1), today] : name === "last-month" ? [new Date(y, m - 1, 1), new Date(y, m, 0)] : [day(today, 1 - name), today];
  }
  function markRange(panel, r) {
    all(".s-cal-d", panel).forEach(function (b) {
      var d = parseDate(b.getAttribute("data-day")), on = !!r && !b.classList.contains("is-out") && d >= r[0] && d <= r[1];
      if (on) b.parentElement.setAttribute("aria-selected", "true"); else b.parentElement.removeAttribute("aria-selected");
      b.setAttribute("aria-label", dateIn(DAY, d) + (on ? ", " + say("picked") : ""));
      b.classList.toggle("is-in", on && !same(d, r[0]) && !same(d, r[1]));
    });
  }
  /* One month, or two for a period: --cal-months says how many fit, and a phone has one. The week starts on the
     language's first day, and the names are the language's (W16). */
  function drawCalendar(panel, at) {
    var input = panel.parentElement.querySelector("input"), range = panel.classList.contains("s-cal--range"), today = new Date(), html = "";
    var n = range ? +getComputedStyle(panel).getPropertyValue("--cal-months") || 1 : 1, view = parseDate(panel.dataset.view);
    var min = parseDate(panel.getAttribute("data-min")), max = parseDate(panel.getAttribute("data-max"));
    var button = function (by, d) {
      return '<button class="s-icbtn" type="button" data-month="' + by + '" aria-label="' + say(by < 0 ? "previousMonth" : "nextMonth").replace(/"/g, "&quot;") +
        '"><svg class="ico s-flip" viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg></button>';
    };
    if (!view || at < view || at >= months(view, n)) view = months(day(at, 1 - at.getDate()), view && at > view ? 1 - n : 0);
    for (var k = 0; k < n; k++) {
      var month = new Date(view.getFullYear(), view.getMonth() + k, 1), start = day(month, -intoWeek(month)), rows = "", heads = [], id = panel.id + "-t" + k;
      for (var w = 0; w < 6; w++) {
        rows += "<tr>";
        for (var d = 0; d < 7; d++) {
          var date = day(start, w * 7 + d), out = date.getMonth() !== month.getMonth(), off = (min && date < min) || (max && date > max);
          rows += "<td>" + (out && range ? "" : '<button type="button" class="s-cal-d' + (out ? " is-out" : "") + '" data-day="' + writeDate(date) +
            '" tabindex="' + (same(date, at) ? "0" : "-1") + '"' + (same(date, today) ? ' aria-current="date"' : "") + (off ? " disabled" : "") +
            ">" + dateIn({ day: "numeric" }, date) + "</button>") + "</td>";
        }
        rows += "</tr>";
      }
      // The days' heads: two letters in English, the language's short names, or one letter where those are long.
      for (d = 0; d < 7; d++) heads.push(day(start, d));
      var head = english() ? "long" : heads.some(function (h) { return dateIn({ weekday: "short" }, h).replace(/\.$/, "").length > 3; }) ? "narrow" : "short";
      html += '<div class="s-cal-m"><div class="s-cal-h">' + (k ? "" : button(-1, "m15 6-6 6 6 6")) +
        '<span class="s-cal-t" id="' + id + '"' + (k ? "" : ' aria-live="polite"') + ">" + dateIn({ month: "long", year: "numeric" }, month) + "</span>" +
        (k < n - 1 ? "" : button(1, "m9 6 6 6-6 6")) + '</div><table role="grid" aria-labelledby="' + id + '"><thead><tr>' + heads.map(function (h) {
          return '<th scope="col" abbr="' + dateIn({ weekday: "long" }, h) + '">' + dateIn({ weekday: head }, h).slice(0, english() ? 2 : undefined) + "</th>";
        }).join("") + "</tr></thead><tbody>" + rows + "</tbody></table></div>";
    }
    var box = panel.querySelector(".s-cal-b"), first = parseDate(panel.dataset.start), one = parseDate(input.value), chosen = range ? parseRange(input.value) : one && [one, one];
    if (!box) { box = doc.createElement("div"); box.className = "s-cal-b"; panel.appendChild(box); }
    box.innerHTML = html;
    panel.dataset.at = writeDate(at);
    panel.dataset.view = writeDate(view);
    // Once the first day is picked, the period so far runs from it to the day in focus.
    markRange(panel, first ? order(first, at) : chosen);
    if (!range) return;
    if (!panel.querySelector(".s-cal-s")) panel.insertAdjacentHTML("beforeend", '<p class="s-cal-s" aria-live="polite"></p>');
    var says = panel.querySelector(".s-cal-s"), text = say(first ? "chooseLast" : "chooseFirst");
    if (says.textContent !== text) says.textContent = text;
  }
  function focusDay(panel, date) {
    drawCalendar(panel, date);
    var button = panel.querySelector('.s-cal-d:not(.is-out)[data-day="' + writeDate(date) + '"]');
    if (button) button.focus();
  }

  /* ---- Words. cleanText takes out of a product's own words, or a model's draft, the characters nobody
     types (W9, W10). Never run it on a person's name, a reference, a message a customer wrote, or evidence. ---- */
  function cleanText(text) {
    return String(text == null ? "" : text)
      .replace(/[\u200B-\u200D\u2060\uFEFF\u00AD\u202A-\u202E\u2066-\u2069]/g, "")
      .replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, " ")
      .replace(/(\d)\s*[\u2012-\u2014]\s*(\d)/g, "$1 to $2")
      .replace(/\s*[\u2014\u2015]\s*|\s+\u2013\s+/g, ", ")
      .replace(/[\u2010-\u2013]/g, "-")
      .replace(/[\u2018\u2019\u201A\u2032]/g, "'").replace(/[\u201C-\u201E\u2033\u00AB\u00BB]/g, '"')
      .replace(/\u2026/g, "...").replace(/\s*[\u2190-\u21FF\u27A1\u2B05-\u2B07]\s*/g, " ")
      .replace(/(?:[\u{1F000}-\u{1FAFF}\u2600-\u27BF]\uFE0F?)+\s?/gu, "")
      .replace(/^\s*[\u2022\u25CF\u25AA\u00B7]\s*/gm, "- ").replace(/\s+\u00B7\s+/g, ", ")
      .replace(/\*\*([^*]+)\*\*/g, "$1").replace(/^#{1,6}\s+/gm, "").replace(/`([^`]+)`/g, "$1")
      .replace(/,\s*,/g, ",").replace(/[ \t]{2,}/g, " ").replace(/ +$/gm, "").trim();
  }

  /* toast("Saved"), toast("Not saved. Try again", true), or toast("12 released", { undo: function () {} }): a way back stays for ten seconds (U3). */
  /* What a screen reader says once (Y8). A status waits in the page, in the open dialog when there is one, since a
     reader hears nothing outside it, and takes the words a moment later: a status put in with its words already in
     it is not heard by every reader. A failure is an alert. */
  // A status a reader hears is in the page before its words arrive: Safari's VoiceOver misses one made the moment it speaks (Y8).
  function ears(home) {
    return ["status", "alert"].map(function (kind) {
      var live = home.querySelector(":scope>.s-said[role=" + kind + "]");
      if (!live) { live = doc.createElement("div"); live.className = "s-sr s-said"; live.setAttribute("role", kind); live.made = Date.now(); home.appendChild(live); }
      return live;
    });
  }
  function announce(words, bad) {
    var live = ears(doc.querySelector("dialog[open]") || doc.body)[bad ? 1 : 0];
    live.textContent = "";
    setTimeout(function () { live.textContent = words; }, Date.now() - live.made < 600 ? 700 : 150);
    clearTimeout(live.ends);
    live.ends = setTimeout(function () { live.textContent = ""; }, 7000);
  }
  function toast(words, how) {
    var bad = how === true || (how && how.bad), undo = how && how.undo, left = undo ? 10000 : 5000, timer;
    all(".s-toast").forEach(function (t) { t.remove(); });
    var el = doc.createElement("div");
    el.className = "s-toast" + (bad ? " s-toast-bad" : "");
    el.textContent = words;
    announce(words, bad);
    if (undo) {
      var back = doc.createElement("button");
      back.type = "button";
      back.textContent = say("undo");
      back.addEventListener("click", function () { go(); undo(); });
      el.appendChild(back);
    }
    (doc.querySelector("dialog[open]") || doc.body).appendChild(el);
    function go() { clearTimeout(timer); el.classList.add("s-out"); setTimeout(function () { el.remove(); }, 260); }
    function wait() { timer = setTimeout(go, left); }
    // Somebody who is reading it or on its button is not hurried (WCAG 2.2.1).
    el.addEventListener("pointerenter", function () { clearTimeout(timer); });
    el.addEventListener("pointerleave", wait);
    el.addEventListener("focusin", function () { clearTimeout(timer); });
    el.addEventListener("focusout", wait);
    wait();
  }

  /* ---- The dropdown (C10). A select with s-select keeps its place in the form, out of sight, and stays the
     truth: the form sends it, and a value a framework sets is shown. A field drawn by the kit stands in for it
     and opens the kit's own list, the same in every browser and on every device. data-native keeps the
     browser's. The keys are the W3C's for a select-only combobox: the arrows, Home, End, Page Up and Down,
     Enter, Space, Escape, Tab, Alt with an arrow, and letters to jump to an answer. ---- */
  var SELECT = "select.s-select:not([multiple]):not([data-native])", TICK = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var drawn = new WeakMap(), owner = new WeakMap(), every = [], picked = null, made = 0, typed = "", typedAt = 0;
  var realIndex = Object.getOwnPropertyDescriptor(global.HTMLSelectElement.prototype, "selectedIndex");
  function nameOf(option) { return (option.label || option.textContent).trim(); }
  function drawSelect(select) {
    if (drawn.has(select) || select.size > 1) return;
    var box = doc.createElement("div"), list = doc.createElement("div"), id = select.id || "s-select-" + (++made);
    box.setAttribute("role", "combobox");
    box.setAttribute("aria-haspopup", "listbox");
    box.setAttribute("aria-expanded", "false");
    box.setAttribute("aria-controls", list.id = id + "-list");
    box.appendChild(doc.createElement("span"));
    list.className = "s-listbox s-select-list";
    list.setAttribute("role", "listbox");
    list.tabIndex = -1;
    if (list.showPopover) list.setAttribute("popover", "manual"); else list.hidden = true;
    drawn.set(select, { box: box, list: list });
    owner.set(box, select);
    every.push(select);
    select.insertAdjacentElement("afterend", box);
    box.insertAdjacentElement("afterend", list);
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");
    select.addEventListener("focus", function () { if (box.getAttribute("aria-disabled") !== "true") box.focus(); });
    // A value set by a script or a framework is shown at once.
    ["value", "selectedIndex"].forEach(function (name) {
      var real = Object.getOwnPropertyDescriptor(global.HTMLSelectElement.prototype, name);
      Object.defineProperty(select, name, { configurable: true, get: function () { return real.get.call(this); },
        set: function (v) { real.set.call(this, v); showSelect(this); } });
    });
    new MutationObserver(function () { showSelect(select); if (picked && picked.select === select) fillList(select); })
      .observe(select, { childList: true, subtree: true, characterData: true, attributes: true });
    if (select.form) select.form.addEventListener("reset", function () { setTimeout(function () { showSelect(select); }); });
    showSelect(select);
  }
  function showSelect(select) {
    var parts = drawn.get(select);
    if (!parts) return;
    var box = parts.box, list = parts.list, option = select.options[select.selectedIndex], off = select.matches(":disabled");
    var label = select.labels && select.labels[0], by = select.getAttribute("aria-labelledby"), name = select.getAttribute("aria-label");
    if (!select.hasAttribute("data-drawn")) select.setAttribute("data-drawn", "");
    box.className = select.className + (option && option.value === "" && (option.disabled || option.hidden) ? " is-empty" : "");
    box.firstChild.textContent = option ? nameOf(option) : "";
    box.tabIndex = off ? -1 : 0;
    if (off) box.setAttribute("aria-disabled", "true"); else box.removeAttribute("aria-disabled");
    if (select.required) box.setAttribute("aria-required", "true"); else box.removeAttribute("aria-required");
    ["aria-invalid", "aria-describedby"].forEach(function (a) { if (select.hasAttribute(a)) box.setAttribute(a, select.getAttribute(a)); else box.removeAttribute(a); });
    if (label) { if (!label.id) label.id = list.id.replace(/-list$/, "") + "-label"; by = label.id; }
    [box, list].forEach(function (el) {
      if (by) el.setAttribute("aria-labelledby", by); else el.removeAttribute("aria-labelledby");
      if (!by && name) el.setAttribute("aria-label", name); else el.removeAttribute("aria-label");
    });
  }
  function fillList(select) {
    var list = drawn.get(select).list, groups = 0;
    list.textContent = "";
    function add(option, into) {
      if (option.hidden) return;
      var row = doc.createElement("div"), words = doc.createElement("span"), hint = option.dataset.hint;
      row.className = "s-opt";
      row.id = list.id + "-" + option.index;
      row.dataset.index = option.index;
      row.setAttribute("role", "option");
      row.setAttribute("aria-selected", String(option.selected));
      if (option.matches(":disabled")) row.setAttribute("aria-disabled", "true");
      words.className = "s-opt-t";
      words.textContent = nameOf(option);
      row.appendChild(words);
      if (hint) { var d = doc.createElement("span"); d.className = "s-opt-d"; d.textContent = hint; row.appendChild(d); }
      if (option.selected) row.insertAdjacentHTML("beforeend", TICK);
      into.appendChild(row);
    }
    Array.prototype.forEach.call(select.children, function (child) {
      if (child.tagName === "OPTION") add(child, list);
      else if (child.tagName === "OPTGROUP") {
        var group = doc.createElement("div"), head = doc.createElement("div"), rows = doc.createElement("div");
        group.setAttribute("role", "group");
        head.className = "s-opt-h";
        head.id = list.id + "-g" + (++groups);
        head.textContent = child.label;
        group.setAttribute("aria-labelledby", head.id);
        rows.className = "s-opt-g";
        rows.setAttribute("role", "presentation");
        group.appendChild(head);
        group.appendChild(rows);
        Array.prototype.forEach.call(child.children, function (option) { add(option, rows); });
        list.appendChild(group);
      }
    });
  }
  function placeSelect() {
    if (!picked) return;
    var box = picked.box.getBoundingClientRect(), list = picked.list, gap = 4, edge = 8;
    if (box.bottom < 0 || box.top > innerHeight) { closeSelect(); return; }
    list.style.minWidth = box.width + "px";
    list.style.maxWidth = Math.max(box.width, Math.min(480, innerWidth - 2 * edge)) + "px";
    list.style.maxHeight = "";
    var want = list.offsetHeight, below = innerHeight - box.bottom - gap - edge, above = box.top - gap - edge;
    var up = want > below && above > below;
    list.style.maxHeight = Math.min(want, Math.max(120, up ? above : below)) + "px";
    var tall = list.offsetHeight, w = list.offsetWidth;
    // It starts where its field starts: on the right in right to left (W17). At the caret the box is a place, so the field says.
    var from = getComputedStyle(picked.box.nodeType === 1 ? picked.box : picked.key).direction === "rtl" ? box.right - w : box.left;
    list.style.left = Math.max(edge, Math.min(from, innerWidth - w - edge)) + "px";
    list.style.top = (up ? box.top - gap - tall : box.bottom + gap) + "px";
    list.classList.toggle("s-up", up);
  }
  function openSelect(select) {
    var parts = drawn.get(select);
    if (!parts || select.matches(":disabled")) return;
    closeSelect();
    hide();
    showSelect(select);
    fillList(select);
    if (parts.list.showPopover) parts.list.showPopover(); else parts.list.hidden = false;
    parts.box.setAttribute("aria-expanded", "true");
    picked = { select: select, box: parts.box, list: parts.list, key: parts.box };
    placeSelect();
    // A field off the screen closes its list at once.
    if (picked) activate(select.selectedIndex);
  }
  function closeSelect(choose) {
    if (!picked) return;
    var was = picked;
    picked = null;
    if (was.list.hidePopover) { if (was.list.matches(":popover-open")) was.list.hidePopover(); } else was.list.hidden = true;
    if (!was.pick) was.key.setAttribute("aria-expanded", "false");
    was.key.removeAttribute("aria-activedescendant");
    if (!was.select) { all(".s-opt.is-active", was.list).forEach(function (r) { r.classList.remove("is-active"); }); if (choose > -1) (was.pick || pickCombo)(was, choose); return; }
    if (choose > -1 && choose !== was.select.selectedIndex) {
      realIndex.set.call(was.select, choose);
      showSelect(was.select);
      was.select.dispatchEvent(new Event("input", { bubbles: true }));
      was.select.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }
  function choices() { return picked ? all('[role="option"]:not([aria-disabled="true"]):not([hidden])', picked.list) : []; }
  function activeIndex() { var row = picked && picked.list.querySelector(".s-opt.is-active"); return row ? +row.dataset.index : -1; }
  function activate(index, keep) {
    if (!picked) return;
    var rows = choices(), row = rows.filter(function (r) { return +r.dataset.index === index; })[0] || rows[0], list = picked.list;
    all(".s-opt.is-active", list).forEach(function (r) { r.classList.remove("is-active"); });
    if (!row) return;
    row.classList.add("is-active");
    picked.key.setAttribute("aria-activedescendant", row.id);
    if (keep) return;
    var top = row.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop - 4;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + row.offsetHeight + 8 > list.scrollTop + list.clientHeight) list.scrollTop = top + row.offsetHeight + 8 - list.clientHeight;
  }
  function step(by) {
    var rows = choices(), at = rows.map(function (r) { return +r.dataset.index; }).indexOf(activeIndex());
    var to = rows[Math.max(0, Math.min(rows.length - 1, at + by))];
    if (to) activate(+to.dataset.index);
  }
  // Letters jump to the answer that starts with them; the same letter again goes to the next one.
  function jump(select, letter) {
    var now = Date.now();
    typed = now - typedAt > 600 ? letter : typed + letter;
    typedAt = now;
    var one = typed.split("").every(function (c) { return c === typed[0]; }), word = (one ? typed[0] : typed).toLowerCase();
    var options = Array.prototype.filter.call(select.options, function (o) { return !o.hidden && !o.matches(":disabled"); });
    var from = picked ? activeIndex() : select.selectedIndex, at = options.map(function (o) { return o.index; }).indexOf(from) + (one ? 1 : 0);
    var order = options.slice(Math.max(0, at)).concat(options.slice(0, Math.max(0, at)));
    var hit = order.filter(function (o) { return nameOf(o).toLowerCase().indexOf(word) === 0; })[0];
    return hit ? hit.index : -1;
  }
  function keySelect(event, box) {
    var select = owner.get(box), key = event.key, alt = event.altKey, isOpen = !!picked && picked.box === box;
    if (!select || box.getAttribute("aria-disabled") === "true" || event.ctrlKey || event.metaKey) return;
    var letter = key.length === 1 && key !== " " ? key : key === " " && Date.now() - typedAt < 600 ? " " : "";
    if (!isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " ", "Home", "End"].indexOf(key) > -1 && !letter) {
        event.preventDefault();
        openSelect(select);
        var rows = choices();
        if (key === "Home" && rows[0]) activate(+rows[0].dataset.index);
        if (key === "End" && rows.length) activate(+rows[rows.length - 1].dataset.index);
      } else if (letter) {
        event.preventDefault();
        var found = jump(select, letter);
        openSelect(select);
        if (found > -1) activate(found);
      }
      return;
    }
    if (letter) { event.preventDefault(); var to = jump(select, letter); if (to > -1) activate(to); return; }
    var all_ = choices();
    switch (key) {
      case "ArrowDown": event.preventDefault(); if (!alt) step(1); break;
      case "ArrowUp": event.preventDefault(); if (alt) closeSelect(activeIndex()); else step(-1); break;
      case "PageDown": event.preventDefault(); step(10); break;
      case "PageUp": event.preventDefault(); step(-10); break;
      case "Home": event.preventDefault(); if (all_[0]) activate(+all_[0].dataset.index); break;
      case "End": event.preventDefault(); if (all_.length) activate(+all_[all_.length - 1].dataset.index); break;
      case "Enter": case " ": event.preventDefault(); closeSelect(activeIndex()); break;
      case "Escape": event.preventDefault(); event.stopPropagation(); closeSelect(); break;
      case "Tab": closeSelect(activeIndex()); break;
    }
  }
  /* ---- The combobox (C10): a field that is typed in, with the kit's list under it. The kit narrows the list to
     what is typed, unless the product fills it as it goes (data-filter="none" on s-combo), and keeps the W3C's keys
     for an editable combobox with a list: the arrows, Alt with an arrow, Enter, Escape, Tab. The answer picked is
     written in the field, its data-value in the field's data-value, and the field sends input and change.
     data-own on s-combo leaves it to the product's own script. ---- */
  var COMBO = '.s-combo:not([data-own]) input[role="combobox"]', combos = new WeakMap(), quiet = false;
  var realValue = Object.getOwnPropertyDescriptor(global.HTMLInputElement.prototype, "value");
  function drawCombo(input) {
    var list = doc.getElementById(input.getAttribute("aria-controls"));
    if (combos.has(input) || !list || list.classList.contains("is-static") || !list.showPopover) return;
    list.setAttribute("popover", "manual");
    list.hidden = false;
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("autocomplete", "off");
    combos.set(input, { select: null, box: input.closest(".s-ctl") || input, list: list, key: input });
  }
  function narrow(parts) {
    var input = parts.key, words = (parts.words || input.value || "").trim().toLowerCase(), holder = parts.list.closest(".s-combo"), every_ = holder && holder.getAttribute("data-filter") === "none";
    var shown = 0, exact = false;
    all('[role="option"]', parts.list).forEach(function (row, i) {
      if (!row.id) row.id = parts.list.id + "-" + i;
      row.dataset.index = i;
      if (row.classList.contains("s-opt-new")) return;
      var name = (row.querySelector(".s-opt-t") || row).textContent.trim().toLowerCase();
      // A list offered at the caret, such as people after @, matches the start of a word of the name.
      row.hidden = !(every_ || !words || (parts.pick ? " " + name : row.textContent.toLowerCase()).indexOf(parts.pick ? " " + words : words) > -1);
      if (!row.hidden) shown++;
      if (name === words) exact = true;
    });
    all(".s-opt-new", parts.list).forEach(function (row) {
      var say = row.getAttribute("data-new");
      row.hidden = !words || exact;
      if (say && !row.hidden) (row.querySelector(".s-opt-t") || row).textContent = say.replace("{}", input.value.trim());
      if (!row.hidden) shown++;
    });
    return shown;
  }
  function openCombo(input) {
    var parts = combos.get(input);
    if (!parts || input.disabled || input.readOnly) return;
    var open = !!picked && picked.key === input;
    if (!narrow(parts)) { if (open) closeSelect(); return; }
    if (!open) {
      closeSelect();
      hide();
      parts.list.showPopover();
      input.setAttribute("aria-expanded", "true");
      picked = parts;
    }
    placeSelect();
  }
  function pickCombo(parts, index) {
    var rows = all('[role="option"]', parts.list), row = rows[index], input = parts.key;
    if (!row) return;
    rows.forEach(function (r) { r.setAttribute("aria-selected", r === row ? "true" : "false"); });
    quiet = true;
    if (!row.classList.contains("s-opt-new")) realValue.set.call(input, (row.querySelector(".s-opt-t") || row).textContent.trim());
    input.dispatchEvent(new Event("input", { bubbles: true }));
    quiet = false;
    if (row.hasAttribute("data-value") && !row.classList.contains("s-opt-new")) input.dataset.value = row.getAttribute("data-value"); else delete input.dataset.value;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function keyCombo(event, input) {
    var key = event.key, open = !!picked && picked.key === input, rows;
    if (event.ctrlKey || event.metaKey) return;
    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      if (open && event.altKey && key === "ArrowUp") { closeSelect(); return; }
      if (!open) openCombo(input);
      if (!picked || (!open && event.altKey)) return;
      rows = choices();
      if (activeIndex() > -1) step(key === "ArrowDown" ? 1 : -1);
      else if (rows.length) activate(+rows[key === "ArrowDown" ? 0 : rows.length - 1].dataset.index);
      return;
    }
    if (!open) return;
    if (key === "Enter") { if (activeIndex() > -1) { event.preventDefault(); closeSelect(activeIndex()); } else closeSelect(); }
    else if (key === "Escape") { event.preventDefault(); event.stopPropagation(); closeSelect(); }
    else if (key === "Tab") closeSelect();
  }
  /* NovusKit.offer(field, list, words, pick, box): a field that is not a combobox, such as a text with mentions, opens the
     kit's list too. The rows of list that hold words show, the first is marked, the list stands under box (the field when
     left out, or anything with getBoundingClientRect, such as the caret), and the combobox's keys move it while the field has
     the focus. pick(row) is told the row picked. Words that match nothing, or none at all, close it. */
  function offer(field, list, words, pick, box) {
    var mine = !!picked && picked.key === field, parts = { key: field, list: list, words: words, box: box || field, pick: function (p, i) { pick(all('[role="option"]', list)[i]); } };
    if (!list.hasAttribute("popover") && list.showPopover) { list.setAttribute("popover", "manual"); list.hidden = false; }
    if (words == null || !list.showPopover || !narrow(parts)) { if (mine) closeSelect(); return false; }
    if (!mine) { closeSelect(); hide(); list.showPopover(); }
    picked = parts;
    placeSelect();
    if (picked) activate(+choices()[0].dataset.index);
    return !!picked;
  }

  /* A select drawn by a framework after the page is there is drawn as it arrives; a field left behind by a
     select the framework took away goes with it. */
  /* ---- A person's initials take blue, teal or light blue from their name, the same on every page (G14).
     The name is data-name, or the initials. s-c1, s-c2 or s-c3 on the initials keeps the colour given. ---- */
  var FACES = ["s-c1", "s-c2", "s-c3"];
  function face(av) {
    if (FACES.some(function (c) { return av.classList.contains(c); }) || /^\+/.test(av.textContent.trim())) return;
    var name = av.getAttribute("data-name") || av.textContent.trim(), sum = 0;
    if (!name) return;
    for (var i = 0; i < name.length; i++) sum = (sum * 31 + name.charCodeAt(i)) % 9973;
    av.classList.add(FACES[sum % FACES.length]);
  }
  function sweep() {
    all(".s-av").forEach(face);
    all(SELECT).forEach(drawSelect);
    all(COMBO).forEach(drawCombo);
    every = every.filter(function (select) {
      if (select.isConnected) return true;
      var parts = drawn.get(select);
      if (picked && picked.select === select) closeSelect();
      parts.box.remove();
      parts.list.remove();
      return false;
    });
  }

  /* ---- Files. A file dropped on a drop target or a file field is taken as if it were chosen, and the field says
     which. A file dropped anywhere else does not open in place of the page and lose what was typed. ---- */
  function filesSay(input) {
    var holder = input.closest(".s-drop,.s-file"), out = holder && holder.querySelector(".s-drop-t,.s-file-n");
    if (!out) return;
    if (out.dataset.none === undefined) out.dataset.none = out.textContent;
    var names = Array.prototype.map.call(input.files || [], function (f) { return f.name; });
    out.textContent = !names.length ? out.dataset.none : names.length < 3 ? names.join(", ") : say("filesChosen", { count: names.length });
    if (names.length) holder.dataset.chosen = ""; else delete holder.dataset.chosen;
  }
  function withFiles(event) { var dt = event.dataTransfer; return !!dt && Array.prototype.indexOf.call(dt.types || [], "Files") > -1; }
  function dropOf(event) { var t = event.target; return t && t.closest ? t.closest(".s-drop,.s-file") : null; }
  ["dragenter", "dragover"].forEach(function (kind) {
    doc.addEventListener(kind, function (event) {
      // A target of the product's own took it.
      if (!withFiles(event) || event.defaultPrevented) return;
      event.preventDefault();
      var target = dropOf(event), input = target && target.querySelector('input[type="file"]'), takes = !!input && !input.disabled;
      event.dataTransfer.dropEffect = takes ? "copy" : "none";
      all(".s-drop-over").forEach(function (d) { if (d !== target) d.classList.remove("s-drop-over"); });
      if (takes) target.classList.add("s-drop-over");
    });
  });
  doc.addEventListener("dragleave", function (event) {
    var target = dropOf(event);
    if (target && !target.contains(event.relatedTarget)) target.classList.remove("s-drop-over");
  });
  doc.addEventListener("drop", function (event) {
    if (!withFiles(event)) return;
    all(".s-drop-over").forEach(function (d) { d.classList.remove("s-drop-over"); });
    if (event.defaultPrevented) return;
    event.preventDefault();
    var target = dropOf(event), input = target && target.querySelector('input[type="file"]'), files = event.dataTransfer.files;
    if (!input || input.disabled || !files.length) return;
    if (!input.multiple && files.length > 1 && global.DataTransfer) { var one = new DataTransfer(); one.items.add(files[0]); files = one.files; }
    input.files = files;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });

  /* ---- Waiting (U1, V11, V12). NovusKit.wait("Loading the requests") when a page or a list is on its way and the old
     one stays in sight, NovusKit.wait(false) when it is there. The bar shows only after --wait and, once shown,
     stays at least as long, so it never flashes. The second argument is the region: s-main when left out. ---- */
  var waits = new WeakMap();
  function wait(on, where) {
    var region = where || doc.querySelector(".s-main") || doc.body, was = waits.get(region);
    if (on) {
      if (was) return;
      var bar = doc.createElement("div");
      bar.className = "s-loadbar";
      bar.setAttribute("role", "progressbar");
      bar.setAttribute("aria-label", typeof on === "string" ? on : say("loading"));
      region.insertBefore(bar, region.firstChild);
      region.setAttribute("aria-busy", "true");
      waits.set(region, { bar: bar, at: Date.now() });
      return;
    }
    if (!was) return;
    waits.delete(region);
    region.removeAttribute("aria-busy");
    var gone = Date.now() - was.at, ms = parseFloat(getComputedStyle(root).getPropertyValue("--wait")) || 300;
    // It was never seen.
    if (gone < ms) { was.bar.remove(); return; }
    setTimeout(function () {
      was.bar.dataset.done = "";
      setTimeout(function () { was.bar.remove(); }, 2 * ms);
    }, Math.max(0, 2 * ms - gone));
  }

  /* ---- A form or a dialog checks itself before it closes (F9). A button with data-check looks at every field in
     it. One that is required and empty, too short, or not what its type asks for, is marked: aria-invalid, the
     field's red edge, and its own sentence, the hidden s-field__error whose id is the field's and "-e". The first
     of them takes the focus, so a screen reader says the field, that it is wrong, and why. A field is checked
     again on every key while its mistake shows, and when it is left with something in it. A dialog that is left
     without saving forgets what was typed in it. */
  var marked = new WeakSet();
  function wrong(f) { var v = f.value.trim(); return (f.required && !v) || (!!v && f.minLength > 0 && v.length < f.minLength) || (!!v && !f.checkValidity()); }
  function mark(f, bad) {
    var field = f.closest(".s-field"), note = f.id && doc.getElementById(f.id + "-e"), by = (f.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
    if (bad) { f.setAttribute("aria-invalid", "true"); marked.add(f); } else { f.removeAttribute("aria-invalid"); marked.delete(f); }
    if (field) field.classList.toggle("s-field--error", bad);
    if (!note) return;
    note.hidden = !bad;
    by = by.filter(function (id) { return id !== note.id; });
    if (bad) by.push(note.id);
    if (by.length) f.setAttribute("aria-describedby", by.join(" ")); else f.removeAttribute("aria-describedby");
  }
  function sure(scope) {
    var bad = all("input,select,textarea", scope).filter(function (f) {
      if (f.disabled || f.type === "hidden" || f.type === "checkbox" || f.type === "radio") return false;
      var b = wrong(f); mark(f, b); return b;
    });
    if (bad.length) (drawn.has(bad[0]) ? drawn.get(bad[0]).box : bad[0]).focus();
    return !bad.length;
  }
  // What the page shows of a field that was saved: an element with data-from="<the field's id>" takes its new value.
  function put(scope) { all("[data-from]").forEach(function (t) { var f = doc.getElementById(t.getAttribute("data-from")); if (f && scope.contains(f)) t.textContent = f.value.trim(); }); }
  function checked(f) { var scope = f.closest && f.closest("dialog,form"); return scope && scope.querySelector("[data-check]") ? scope : null; }
  doc.addEventListener("input", function (event) { if (marked.has(event.target) && !wrong(event.target)) mark(event.target, false); }, true);
  doc.addEventListener("focusout", function (event) { var f = event.target; if (f.matches && f.matches("input,textarea") && f.value.trim() && checked(f)) mark(f, wrong(f)); }, true);
  doc.addEventListener("close", function (event) {
    if (event.target.tagName !== "DIALOG" || !checked(event.target.firstElementChild || event.target)) return;
    all("input,textarea", event.target).forEach(function (f) { if (f.type !== "checkbox" && f.type !== "radio") f.value = f.defaultValue; if (marked.has(f)) mark(f, false); });
  }, true);

  /* ---- A drawer (Y3): data-open with its id, on a row's link or button, opens it beside the list or over it, and the focus goes to its
     title, or to "to" when it is given. Back, Close (data-close) and Escape close it, and the focus goes back to what opened it, or to
     the first thing that opens it when it was open from the start. Over the page, the rest of the page waits inert. A drawer after
     the shell, such as the Help panel, marks the body, and the whole shell waits, dimmed. ---- */
  function drawer(box, from, to) {
    var home = box.closest(".s-app") || doc.body, back = box.from || doc.querySelector('[data-open="' + box.id + '"]') || doc.body;
    home.setAttribute("data-drawer", from ? "open" : "closed");
    all(":scope>*", home).forEach(function (part) { part.inert = !!from && !part.contains(box) && getComputedStyle(box).position === "fixed"; });
    if (from) box.from = from;
    (from ? to || box.querySelector(".s-drawer-title") : back).focus();
  }

  /* ---- One listener for each kind of act. ---- */
  doc.addEventListener("click", function (event) {
    var at = function (selector) { return event.target.closest ? event.target.closest(selector) : null; }, hit, panel;

    if ((hit = at(".s-opt")) && picked && picked.list.contains(hit)) {
      if (hit.getAttribute("aria-disabled") !== "true") { var back = picked.key; closeSelect(+hit.dataset.index); back.focus(); }
      return;
    }
    if (at(".s-select-list") || (picked && picked.list.contains(event.target))) return;
    if ((hit = at(COMBO))) { if (!(picked && picked.key === hit)) openCombo(hit); return; }
    if ((hit = at('div.s-select[role="combobox"]'))) {
      if (picked && picked.box === hit) closeSelect(); else openSelect(owner.get(hit));
      return;
    }
    if (picked) closeSelect();
    // A dropdown's label leads to the kit's field. Left alone, the browser would open its own list.
    if ((hit = at("label")) && hit.control && drawn.has(hit.control)) {
      event.preventDefault();
      if (!hit.control.matches(":disabled")) drawn.get(hit.control).box.focus();
      return;
    }

    if ((hit = at("[data-nav-toggle]"))) { rail(app().getAttribute("data-rail") === "open" ? "closed" : "open", true); return; }
    if (at(".s-navscrim")) { rail("closed"); return; }
    if ((hit = at(".s-nav .s-navp>.s-navlink[aria-expanded]"))) {
      var item = hit.parentElement;
      if (folded()) { if (item.classList.contains("is-fly")) closeFly(item); else openFly(item); return; }
      hit.setAttribute("aria-expanded", String(hit.getAttribute("aria-expanded") !== "true"));
      // The families left open are kept for the next page.
      write("nav", all(".s-nav .s-navp>.s-navlink[aria-expanded=true]").map(function (b) { return b.getAttribute("aria-controls"); }).join(" "));
      return;
    }
    if (!at(".s-navp.is-fly")) all(".s-navp.is-fly").forEach(closeFly);
    if (at(".s-nav a") && !wide()) rail("closed");

    // A row's details, under it (Row details).
    if ((hit = at(".s-expand-b[aria-controls]"))) {
      var more = doc.getElementById(hit.getAttribute("aria-controls")), on = hit.getAttribute("aria-expanded") !== "true";
      hit.setAttribute("aria-expanded", String(on));
      if (more) more.hidden = !on;
      return;
    }
    if ((hit = at("[data-pop]"))) {
      panel = doc.getElementById(hit.getAttribute("data-pop"));
      if (open && open.panel === panel) { hide(true); return; }
      if (panel.classList.contains("s-cal")) {
        var input = panel.parentElement.querySelector("input"), r = parseRange(input.value);
        delete panel.dataset.start;
        drawCalendar(panel, (r && r[0]) || parseDate(input.value) || new Date());
        show(hit, panel);
        panel.querySelector('.s-cal-d[tabindex="0"]').focus();
      } else show(hit, panel);
      return;
    }
    if ((hit = at(".s-cal [data-month]"))) {
      panel = hit.closest(".s-cal");
      var by = +hit.getAttribute("data-month");
      panel.dataset.view = writeDate(months(parseDate(panel.dataset.view), by));
      drawCalendar(panel, months(parseDate(panel.dataset.at), by));
      panel.querySelector('[data-month="' + by + '"]').focus();
      return;
    }
    if ((hit = at(".s-cal-d,.s-cal [data-period]"))) {
      panel = hit.closest(".s-cal");
      var field = panel.parentElement.querySelector("input"), on = parseDate(hit.getAttribute("data-day")), first = parseDate(panel.dataset.start);
      // A period takes two presses: the first day, then the last (F11). A ready period takes one.
      if (!on) giveRange(field, period(hit.getAttribute("data-period")));
      else if (!panel.classList.contains("s-cal--range")) give(field, writeDate(on));
      else if (!first) { panel.dataset.start = writeDate(on); focusDay(panel, on); return; }
      else { delete panel.dataset.start; giveRange(field, order(first, on)); }
      hide();
      field.focus();
      return;
    }
    if (open && !open.panel.contains(event.target)) hide();
    else if (open && at('[role="menuitem"],a,.s-pop-x')) hide(!at("a"));

    all(".s-fsel[open]").forEach(function (menu) { if (!menu.contains(event.target)) menu.open = false; });
    if ((hit = at(".s-fsel .s-chip"))) {
      var menu = hit.closest(".s-fsel"), chips = all(".s-chip", menu);
      chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === hit)); });
      var value = menu.querySelector(".s-fsel-v");
      if (value) value.textContent = hit.textContent.trim();
      menu.setAttribute("data-set", String(hit !== chips[0]));
      menu.open = false;
      menu.querySelector("summary").focus();
      return;
    }

    if ((hit = at("[data-eye]"))) {
      var secret = doc.getElementById(hit.getAttribute("data-eye")), shown = secret.type === "text";
      secret.type = shown ? "password" : "text";
      hit.setAttribute("aria-pressed", String(!shown));
      hit.setAttribute("aria-label", say(shown ? "showPassword" : "hidePassword"));
      return;
    }
    if ((hit = at("[data-cover-pause]"))) {
      var hero = hit.closest(".s-hero");
      if (hero.hasAttribute("data-rested")) coverAgain(hero); else cover(!hero.hasAttribute("data-paused"), true);
      return;
    }
    if (at("[data-theme-switch]")) { theme(isDark() ? "light" : "dark"); return; }
    if ((hit = at("[data-check]")) && !sure(hit.closest("dialog,form") || doc)) return;
    if ((hit = at("[data-open]"))) { var box = doc.getElementById(hit.getAttribute("data-open")); event.preventDefault(); if (box.matches(".s-drawer")) drawer(box, hit); else { box.showModal(); ears(box); } return; }
    if ((hit = at("[data-close]"))) {
      var shut = hit.closest("dialog,.s-drawer");
      if (!shut.close) { drawer(shut); return; }
      if (hit.hasAttribute("data-check")) { put(shut); all("input,textarea", shut).forEach(function (f) { f.defaultValue = f.type === "password" ? "" : f.value; }); }
      shut.close();
      if (hit.hasAttribute("data-toast")) toast(hit.getAttribute("data-toast"));
      return;
    }
    // A press on the dim page beside a drawer after the shell, such as the Help panel, closes it.
    if (event.target === doc.body && doc.body.getAttribute("data-drawer") === "open") { drawer(doc.querySelector("body>.s-drawer")); return; }
    // A press beside a dialog closes it, unless something was typed into it or it says data-keep.
    if (event.target.matches && event.target.matches("dialog[open]") && !event.target.hasAttribute("data-keep")) {
      var box = event.target.getBoundingClientRect(), typed = all("input,textarea,select", event.target).some(function (f) { return f.value !== f.defaultValue && f.type !== "checkbox" && f.type !== "radio" && f.tagName !== "SELECT"; });
      if (!typed && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) event.target.close();
      return;
    }
    if ((hit = at(".s-tree-i[aria-expanded]"))) { hit.setAttribute("aria-expanded", String(hit.getAttribute("aria-expanded") !== "true")); return; }
    if ((hit = at("[data-copy]"))) {
      var from = hit.getAttribute("data-copy"), source = from && doc.getElementById(from);
      navigator.clipboard.writeText(source ? source.textContent : from).then(function () { toast(say("copied")); }, function () { toast(say("notCopied"), true); });
      return;
    }
    if ((hit = at("[data-toast]"))) toast(hit.getAttribute("data-toast"));
  });

  function ranged(input) {
    var min = +(input.min || 0), max = +(input.max || 100), out = input.parentElement.querySelector("output");
    input.style.setProperty("--at", (input.value - min) / (max - min) * 100 + "%");
    if (out) out.textContent = number(+input.value) + (input.getAttribute("data-unit") || "");
  }
  doc.addEventListener("input", function (event) {
    var el = event.target;
    if (el.matches(".s-range>input")) ranged(el);
    if (!quiet && combos.has(el)) {
      delete el.dataset.value;
      openCombo(el);
      clearTimeout(el.says);
      el.says = setTimeout(function () { var n = all(".s-opt:not([hidden],.s-opt-new)", combos.get(el).list).length; announce(n ? say("found", { count: n }) : say("noneFound")); }, 700);
      if (picked && picked.key === el) { all(".s-opt.is-active", picked.list).forEach(function (r) { r.classList.remove("is-active"); }); el.removeAttribute("aria-activedescendant"); }
    }
  });
  doc.addEventListener("change", function (event) {
    var el = event.target;
    if (el.matches("[data-theme-set]")) theme(el.getAttribute("data-theme-set"));
    if (el.matches("[data-edges-set]")) edges(el.checked ? "clear" : "soft");
    if (el.matches(".s-date input")) {
      var date = parseDate(el.value), r = el.closest(".s-date").querySelector(".s-cal--range") && parseRange(el.value);
      if (r) giveRange(el, r);
      else if (date && el.value !== writeDate(date)) give(el, writeDate(date));
      else if (!date) { delete el.dataset.from; delete el.dataset.to; }
    }
    if (el.matches('.s-drop input[type="file"],.s-file input[type="file"]')) filesSay(el);
  });

  doc.addEventListener("keydown", function (event) {
    var key = event.key, active = doc.activeElement, day_ = active && active.closest && active.closest(".s-cal-d");
    if (active && owner.has(active)) { keySelect(event, active); return; }
    if (active && combos.has(active)) { keyCombo(event, active); return; }
    // A list a product's own field offered (NovusKit.offer) moves with the combobox's keys while that field has the focus.
    if (picked && picked.pick && picked.key === active && /^(Arrow(Down|Up)|Escape|Enter|Tab)$/.test(key) && (key.length > 5 || activeIndex() > -1)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (key.length > 6) step(key === "ArrowDown" ? 1 : -1); else closeSelect(key === "Escape" ? -1 : activeIndex());
      return;
    }
    if (key === "Escape") {
      var fly = doc.querySelector(".s-navp.is-fly");
      if (fly) { closeFly(fly); fly.firstElementChild.focus(); return; }
      if (open) { event.preventDefault(); hide(true); return; }
      var shut = active && active.closest(".s-drawer");
      if (shut) { drawer(shut); return; }
      all(".s-fsel[open]").forEach(function (menu) { menu.open = false; menu.querySelector("summary").focus(); });
      all(".s-info:hover,.s-info:focus").forEach(function (i) { i.classList.add("is-closed"); });
      if (!wide() && app() && app().getAttribute("data-rail") === "open") { rail("closed"); var t = doc.querySelector("[data-nav-toggle]"); if (t) t.focus(); }
      return;
    }
    if (day_) {
      // The arrows go the way they point: in right to left, the left arrow is the next day (Y12).
      var ahead = getComputedStyle(day_).direction === "rtl" ? -1 : 1, now = parseDate(day_.getAttribute("data-day"));
      var by = { ArrowLeft: -ahead, ArrowRight: ahead, ArrowUp: -7, ArrowDown: 7 }[key], to = by ? day(now, by) : null;
      if (key === "Home") to = day(now, -intoWeek(now));
      if (key === "End") to = day(now, 6 - intoWeek(now));
      // Page Up and Page Down go a month, and a year with Shift.
      if (key === "PageUp" || key === "PageDown") to = months(now, (key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1));
      if (to) { event.preventDefault(); focusDay(day_.closest(".s-cal"), to); }
      return;
    }
    // ? opens the Help panel at its keys, but not in a field, a dialog or another drawer (U8, U18).
    var help = key === "?" && active && !active.closest("input,textarea,select,dialog,.s-drawer,[contenteditable]") && doc.querySelector(".s-help");
    if (help) { drawer(help, active, help.querySelector("[data-keys]")); return; }
    var list = active && active.closest && active.closest('[role="menu"]');
    if (list && ["ArrowDown", "ArrowUp", "Home", "End"].indexOf(key) > -1) {
      var items = all('[role^="menuitem"]:not([disabled])', list), i = items.indexOf(active);
      event.preventDefault();
      items[key === "Home" ? 0 : key === "End" ? items.length - 1 : (i + (key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
    }
  });

  /* A folded rail names what is pointed at or reached by the keyboard. */
  ["mouseover", "focusin"].forEach(function (kind) {
    doc.addEventListener(kind, function (event) {
      var link = event.target.closest && event.target.closest(".s-nav .s-navlink");
      tip(link, !!link);
    });
  });

  /* Caps Lock, said once, under the password it would spoil. */
  doc.addEventListener("keyup", function (event) {
    var el = event.target, note = el.matches && el.matches("[data-caps]") && doc.getElementById(el.getAttribute("data-caps"));
    if (note && event.getModifierState) note.hidden = !event.getModifierState("CapsLock");
  });

  /* ---- The sign-in cover (S5). It stops when a person asks, remembers that, and rests by itself after
     about a minute and a half, because a sign-in page is often left open all day. Once it rests, its button
     offers to play it once more, so a still cover never looks stuck. ---- */
  var MOVING = ".s-hero-pulse,.s-hero-ring,.s-hero-tile";
  function coverSays(hero) {
    var label = say(hero.hasAttribute("data-rested") ? "playCoverAgain" : hero.hasAttribute("data-paused") ? "playCover" : "pauseCover");
    all("[data-cover-pause]", hero).forEach(function (b) { b.setAttribute("aria-label", label); });
  }
  function cover(paused, remember) {
    all(".s-hero").forEach(function (hero) {
      if (paused) hero.setAttribute("data-paused", ""); else hero.removeAttribute("data-paused");
      coverSays(hero);
    });
    if (remember) write("cover", paused ? "paused" : null);
  }
  function coverAgain(hero) {
    hero.removeAttribute("data-rested");
    hero.setAttribute("data-again", "");
    // The parts lose their runs here, and take new ones when the mark goes.
    void hero.offsetWidth;
    hero.removeAttribute("data-again");
    coverSays(hero);
  }
  // A part has run its last. When it was the last one moving, the cover rests.
  doc.addEventListener("animationend", function (event) {
    var el = event.target, hero = el.closest && el.matches(MOVING) && el.closest(".s-hero");
    if (!hero || !hero.getAnimations) return;
    var moving = hero.getAnimations({ subtree: true }).some(function (a) {
      var part = a.effect && a.effect.target;
      return a.playState !== "finished" && part && part.matches && part.matches(MOVING);
    });
    if (!moving) { hero.setAttribute("data-rested", ""); coverSays(hero); }
  });

  function start() {
    ears(doc.body);
    if (app()) startMenu();
    else {
      // A framework draws the page after this script has run. The menu is set up the moment it is there, before it is painted.
      var wait = new MutationObserver(function () { if (app()) { wait.disconnect(); startMenu(); paintChoices(); all(".s-range>input").forEach(ranged); } });
      wait.observe(doc.body, { childList: true, subtree: true });
    }
    if (!wordsRead) readWords();
    if (read("cover") === "paused") cover(true);
    // Tabs and dropdowns drawn later by a framework, on a new page, are set up as they arrive: once a frame.
    startTabs();
    sweep();
    var later = 0;
    new MutationObserver(function () {
      if (later) return;
      later = requestAnimationFrame(function () { later = 0; if (all(".s-tabs-list").some(function (l) { return !seenTabs.has(l); })) startTabs(); sweep(); });
    }).observe(doc.body, { childList: true, subtree: true });
    if (doc.fonts) doc.fonts.ready.then(function () { all(".s-tabs-list").forEach(tabEdges); });
    paintChoices();
    all(".s-range>input").forEach(ranged);
    if (doc.readyState === "complete") oneVersion(); else global.addEventListener("load", oneVersion);
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start); else start();

  /* Two versions on one page look like neither. Said once, to whoever is building it. */
  function oneVersion() {
    var css = getComputedStyle(root), has = css.getPropertyValue("--novus-kit").replace(/["'\s]/g, "");
    if (!has) console.error("Novus kit: tokens.css 1.x is not loaded, or novus-design-kit 0.x is loaded after it.");
    else if (has !== VERSION) console.error("Novus kit: kit.js is " + VERSION + " and tokens.css is " + has + ". Copy all the files of one version.");
    if (css.getPropertyValue("--doc-body") || /Carlito/.test(css.getPropertyValue("--font-sans"))) console.error("Novus kit: the 0.x design is on this page too. Remove its stylesheet.");
  }

  global.NovusKit = { version: VERSION, face: face, theme: theme, edges: edges, rail: rail, toast: toast, announce: announce, wait: wait, dropdown: drawSelect, cleanText: cleanText, parseDate: parseDate, writeDate: writeDate, place: place, start: start,
    words: words, word: say, number: number, amount: amount, offer: offer };
}(window));
