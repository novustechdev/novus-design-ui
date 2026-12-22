/* Novus design system 1.5, behaviour. Optional: the components are HTML and CSS, and this file
   gives them the behaviour COMPONENTS.md describes, for a product that has no framework doing it.
   Load it at the end of the body. It listens on the document, so markup added later works too.
   It loads nothing, sends nothing, and stores five small choices in this browser. */
(function (global) {
  "use strict";
  var doc = document, root = doc.documentElement, KEY = "novus.", VERSION = "1.6.2";

  function read(name) { try { return localStorage.getItem(KEY + name); } catch (e) { return null; } }
  function write(name, value) {
    try { if (value === null) localStorage.removeItem(KEY + name); else localStorage.setItem(KEY + name, value); } catch (e) { /* a private window */ }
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
    all('[data-theme-switch]').forEach(function (el) { el.setAttribute("aria-label", isDark() ? "Use the light theme" : "Use the dark theme"); });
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
  function parentOf(button) { return button.parentElement; }
  function rememberOpen() {
    write("nav", all(".s-nav .s-navp>.s-navlink[aria-expanded=true]").map(function (b) { return b.getAttribute("aria-controls"); }).join(" "));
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
      var here = parentOf(button).querySelector('.s-navsub [aria-current="page"]');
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
  doc.addEventListener("scroll", function (event) { var t = event.target; if (t.nodeType === 1 && t.matches(".s-tabs-list")) tabEdges(t); }, true);

  function tip(link, on) {
    all(".s-navlink.is-tip").forEach(function (l) { if (l !== link || !on) l.classList.remove("is-tip"); });
    if (!on || !folded() || link.hasAttribute("aria-expanded") || link.closest(".s-navsub")) return;
    link.style.setProperty("--fly-y", (link.getBoundingClientRect().top + 2) + "px");
    link.classList.add("is-tip");
  }

  /* ---- Anything that opens over the page. It opens toward the room (s-up, s-in), closes on Escape, on a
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

  /* ---- Dates. Typed as "14 03 2026", "14/3/26" or "14 Mar 2026"; written as "14 Mar 2026". ---- */
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  /* A value written by the kit is told like one that was typed, so a framework that holds the value hears it too. */
  function give(field, value) {
    Object.getOwnPropertyDescriptor(global.HTMLInputElement.prototype, "value").set.call(field, value);
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function parseDate(text) {
    var m = String(text || "").trim().match(/^(\d{1,2})[\s./-]+([A-Za-z]{3,}|\d{1,2})[\s./-]+(\d{2}|\d{4})$/);
    if (!m) return null;
    var month = /^\d/.test(m[2]) ? +m[2] - 1 : MONTHS.findIndex(function (n) { return n.toLowerCase().indexOf(m[2].toLowerCase()) === 0; });
    var year = +m[3] < 100 ? 2000 + +m[3] : +m[3], date = new Date(year, month, +m[1]);
    return month >= 0 && month < 12 && date.getDate() === +m[1] && date.getMonth() === month ? date : null;
  }
  function writeDate(date) { return date.getDate() + " " + MONTHS[date.getMonth()].slice(0, 3) + " " + date.getFullYear(); }
  function same(a, b) { return !!a && !!b && a.toDateString() === b.toDateString(); }
  function day(date, by) { return new Date(date.getFullYear(), date.getMonth(), date.getDate() + by); }
  function drawCalendar(panel, at) {
    var input = panel.parentElement.querySelector("input"), chosen = parseDate(input.value), today = new Date();
    var first = new Date(at.getFullYear(), at.getMonth(), 1), start = day(first, -((first.getDay() + 6) % 7)), rows = "";
    var min = parseDate(panel.getAttribute("data-min")), max = parseDate(panel.getAttribute("data-max"));
    for (var w = 0; w < 6; w++) {
      rows += "<tr>";
      for (var d = 0; d < 7; d++) {
        var date = day(start, w * 7 + d), off = (min && date < min) || (max && date > max);
        rows += '<td><button type="button" class="s-cal-d' + (date.getMonth() === at.getMonth() ? "" : " is-out") + '" data-day="' + writeDate(date) +
          '" tabindex="' + (same(date, at) ? "0" : "-1") + '"' + (same(date, today) ? ' aria-current="date"' : "") + (off ? " disabled" : "") +
          ' aria-selected="' + same(date, chosen) + '" aria-label="' + date.getDate() + " " + MONTHS[date.getMonth()] + " " + date.getFullYear() + '">' + date.getDate() + "</button></td>";
      }
      rows += "</tr>";
    }
    var chevron = function (d) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    panel.innerHTML = '<div class="s-cal-h"><button class="s-icbtn" type="button" data-month="-1" aria-label="Previous month">' + chevron("m15 6-6 6 6 6") +
      '</button><span class="s-cal-t" aria-live="polite">' + MONTHS[at.getMonth()] + " " + at.getFullYear() +
      '</span><button class="s-icbtn" type="button" data-month="1" aria-label="Next month">' + chevron("m9 6 6 6-6 6") + "</button></div>" +
      '<table role="grid"><thead><tr>' + ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(function (n) {
        return '<th scope="col" abbr="' + n + '">' + n.slice(0, 2) + "</th>";
      }).join("") + "</tr></thead><tbody>" + rows + "</tbody></table>";
    panel.dataset.at = writeDate(at);
  }
  function focusDay(panel, date) {
    drawCalendar(panel, date);
    var button = panel.querySelector('[data-day="' + writeDate(date) + '"]');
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
  function toast(words, how) {
    var bad = how === true || (how && how.bad), undo = how && how.undo, left = undo ? 10000 : 5000, timer;
    all(".s-toast").forEach(function (t) { t.remove(); });
    var el = doc.createElement("div");
    el.className = "s-toast" + (bad ? " s-toast-bad" : "");
    el.setAttribute("role", "status");
    el.textContent = words;
    if (undo) {
      var back = doc.createElement("button");
      back.type = "button";
      back.textContent = "Undo";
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

  /* ---- One listener for each kind of act. ---- */
  doc.addEventListener("click", function (event) {
    var at = function (selector) { return event.target.closest ? event.target.closest(selector) : null; }, hit, panel;

    if ((hit = at("[data-nav-toggle]"))) { rail(app().getAttribute("data-rail") === "open" ? "closed" : "open", true); return; }
    if (at(".s-navscrim")) { rail("closed"); return; }
    if ((hit = at(".s-nav .s-navp>.s-navlink[aria-expanded]"))) {
      var item = parentOf(hit);
      if (folded()) { if (item.classList.contains("is-fly")) closeFly(item); else openFly(item); return; }
      hit.setAttribute("aria-expanded", String(hit.getAttribute("aria-expanded") !== "true"));
      rememberOpen();
      return;
    }
    if (!at(".s-navp.is-fly")) all(".s-navp.is-fly").forEach(closeFly);
    if (at(".s-nav a") && !wide()) rail("closed");

    if ((hit = at("[data-pop]"))) {
      panel = doc.getElementById(hit.getAttribute("data-pop"));
      if (open && open.panel === panel) { hide(true); return; }
      if (panel.classList.contains("s-cal")) {
        var input = panel.parentElement.querySelector("input");
        drawCalendar(panel, parseDate(input.value) || new Date());
        show(hit, panel);
        panel.querySelector('.s-cal-d[tabindex="0"]').focus();
      } else show(hit, panel);
      return;
    }
    if ((hit = at(".s-cal [data-month]"))) {
      panel = hit.closest(".s-cal");
      var by = +hit.getAttribute("data-month"), now = parseDate(panel.dataset.at), to = new Date(now.getFullYear(), now.getMonth() + by + 1, 0);
      drawCalendar(panel, new Date(to.getFullYear(), to.getMonth(), Math.min(now.getDate(), to.getDate())));
      panel.querySelector('[data-month="' + by + '"]').focus();
      return;
    }
    if ((hit = at(".s-cal-d"))) {
      var field = hit.closest(".s-cal").parentElement.querySelector("input");
      give(field, hit.getAttribute("data-day"));
      hide();
      field.focus();
      return;
    }
    if (open && !open.panel.contains(event.target)) hide();
    else if (open && at('[role="menuitem"],a')) hide(!at("a"));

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
      hit.setAttribute("aria-label", shown ? "Show the password" : "Hide the password");
      return;
    }
    if ((hit = at("[data-cover-pause]"))) {
      var hero = hit.closest(".s-hero");
      if (hero.hasAttribute("data-rested")) coverAgain(hero); else cover(!hero.hasAttribute("data-paused"), true);
      return;
    }
    if (at("[data-theme-switch]")) { theme(isDark() ? "light" : "dark"); return; }
    if ((hit = at("[data-open]"))) { doc.getElementById(hit.getAttribute("data-open")).showModal(); return; }
    if ((hit = at("[data-close]"))) { hit.closest("dialog").close(); return; }
    // A press beside a dialog closes it, unless something was typed into it or it says data-keep.
    if (event.target.matches && event.target.matches("dialog[open]") && !event.target.hasAttribute("data-keep")) {
      var box = event.target.getBoundingClientRect(), typed = all("input,textarea,select", event.target).some(function (f) { return f.value !== f.defaultValue && f.type !== "checkbox" && f.type !== "radio" && f.tagName !== "SELECT"; });
      if (!typed && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) event.target.close();
      return;
    }
    if ((hit = at(".s-tree-i[aria-expanded]"))) { hit.setAttribute("aria-expanded", String(hit.getAttribute("aria-expanded") !== "true")); return; }
    if ((hit = at("[data-copy]"))) {
      var from = hit.getAttribute("data-copy"), source = from && doc.getElementById(from);
      navigator.clipboard.writeText(source ? source.textContent : from).then(function () { toast("Copied"); }, function () { toast("Not copied. Select the text and copy it", true); });
      return;
    }
    if ((hit = at("[data-toast]"))) toast(hit.getAttribute("data-toast"));
  });

  function ranged(input) {
    var min = +(input.min || 0), max = +(input.max || 100), out = input.parentElement.querySelector("output");
    input.style.setProperty("--at", (input.value - min) / (max - min) * 100 + "%");
    if (out) out.textContent = (+input.value).toLocaleString("en-GB") + (input.getAttribute("data-unit") || "");
  }
  doc.addEventListener("input", function (event) { if (event.target.matches(".s-range>input")) ranged(event.target); });
  doc.addEventListener("change", function (event) {
    var el = event.target;
    if (el.matches("[data-theme-set]")) theme(el.getAttribute("data-theme-set"));
    if (el.matches("[data-edges-set]")) edges(el.checked ? "clear" : "soft");
    if (el.matches(".s-date input")) { var date = parseDate(el.value); if (date && el.value !== writeDate(date)) give(el, writeDate(date)); }
  });

  doc.addEventListener("keydown", function (event) {
    var key = event.key, active = doc.activeElement, day_ = active && active.closest && active.closest(".s-cal-d");
    if (key === "Escape") {
      var fly = doc.querySelector(".s-navp.is-fly");
      if (fly) { closeFly(fly); fly.firstElementChild.focus(); return; }
      if (open) { event.preventDefault(); hide(true); return; }
      all(".s-fsel[open]").forEach(function (menu) { menu.open = false; menu.querySelector("summary").focus(); });
      all(".s-info:hover,.s-info:focus").forEach(function (i) { i.classList.add("is-closed"); });
      if (!wide() && app() && app().getAttribute("data-rail") === "open") { rail("closed"); var t = doc.querySelector("[data-nav-toggle]"); if (t) t.focus(); }
      return;
    }
    if (day_) {
      var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[key], now = parseDate(day_.getAttribute("data-day")), to = step ? day(now, step) : null;
      if (key === "Home") to = day(now, -((now.getDay() + 6) % 7));
      if (key === "End") to = day(now, 6 - ((now.getDay() + 6) % 7));
      if (key === "PageUp" || key === "PageDown") to = new Date(now.getFullYear(), now.getMonth() + (key === "PageUp" ? -1 : 1), Math.min(now.getDate(), 28));
      if (to) { event.preventDefault(); focusDay(day_.closest(".s-cal"), to); }
      return;
    }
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
    var label = hero.hasAttribute("data-rested") ? "Play the moving background again" : hero.hasAttribute("data-paused") ? "Play the moving background" : "Pause the moving background";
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
    void hero.offsetWidth; // the parts lose their runs here, and take new ones when the mark goes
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
    if (app()) startMenu();
    else {
      // A framework draws the page after this script has run. The menu is set up the moment it is there, before it is painted.
      var wait = new MutationObserver(function () { if (app()) { wait.disconnect(); startMenu(); paintChoices(); all(".s-range>input").forEach(ranged); } });
      wait.observe(doc.body, { childList: true, subtree: true });
    }
    if (read("cover") === "paused") cover(true);
    // Tabs drawn later by a framework, on a new page, are set up as they arrive.
    startTabs();
    new MutationObserver(function () { if (all(".s-tabs-list").some(function (l) { return !seenTabs.has(l); })) startTabs(); }).observe(doc.body, { childList: true, subtree: true });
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

  global.NovusKit = { version: VERSION, theme: theme, edges: edges, rail: rail, toast: toast, cleanText: cleanText, parseDate: parseDate, writeDate: writeDate, place: place, start: start };
}(window));
