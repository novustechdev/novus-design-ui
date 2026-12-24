/* Novus design system 1.12, filters. Optional, beside kit.js. A filter bar with data-sift narrows what is already in
   the page, here and now, and says how many are left (Y8). A search with data-find narrows the long menu it stands in,
   such as Views. A product that filters on its server leaves this file out: its filter bar sends the choice and the
   server sends the rows. The markup is in COMPONENTS.md, Filter bar and Named views. It loads nothing and sends
   nothing. Load it after kit.js: <script src="/design/filters.js" defer></script> */
(function (global) {
  "use strict";
  var doc = document;
  function all(selector, within) { return Array.prototype.slice.call((within || doc).querySelectorAll(selector)); }

  /* ---- A filter bar with data-sift="<id>" narrows that part of the page, here and now. A chip with data-show keeps the
     groups of that data-kind, "" keeps all; a chip with data-days keeps the rows whose data-age is that many days
     or fewer. A group's s-count says how many of its rows are left and a group with none goes. [data-none] shows
     when nothing is left, and [data-said], a status, says how many there are. ---- */
  function sift(bar, quiet) {
    var box = bar && doc.getElementById(bar.getAttribute("data-sift")), kind = "", days = Infinity, n = 0;
    if (!box) return;
    all(".s-chip[aria-pressed=true]", bar).forEach(function (c) {
      if (c.hasAttribute("data-show")) kind = c.getAttribute("data-show");
      if (c.hasAttribute("data-days")) days = Number(c.getAttribute("data-days")) || Infinity;
    });
    all("[data-kind]", box).forEach(function (g) {
      var left = all("[data-age]", g).filter(function (r) { r.hidden = Number(r.getAttribute("data-age")) > days; return !r.hidden; }).length, count = g.querySelector(".s-count");
      if (count) count.textContent = left;
      g.hidden = !left || (!!kind && g.getAttribute("data-kind") !== kind);
      if (!g.hidden) n += left;
    });
    all("[data-none]", box).forEach(function (e) { e.hidden = n > 0; });
    // Said a moment later: the chip gives the focus back to its menu first, and what a reader says of the focus would cut it off.
    if (!quiet) all("[data-said]", box).forEach(function (e) { var words = n ? global.NovusKit.word("found", { count: n }) : global.NovusKit.word("noneFound"); e.textContent = ""; setTimeout(function () { e.textContent = words; }, 300); });
  }


  /* ---- A search at the top of a long menu, such as Views past about fifteen (U7). data-find on its field keeps the
     items of each group (role="group") that hold what is typed; a group with none left goes, [data-none] shows when
     nothing is left, and once typing stops a screen reader hears how many there are (Y8). ---- */
  function find(field) {
    var menu = field.closest(".s-filterbar-c,.s-more-menu"), words = field.value.trim().toLowerCase(), n = 0;
    all("[role=group]", menu).forEach(function (g) {
      var left = all(".s-more-i", g).filter(function (i) { i.hidden = i.textContent.toLowerCase().indexOf(words) < 0; return !i.hidden; }).length;
      g.hidden = !left;
      n += left;
    });
    all("[data-none]", menu).forEach(function (e) { e.hidden = n > 0; });
    clearTimeout(field.says);
    field.says = setTimeout(function () { global.NovusKit.announce(n ? global.NovusKit.word("found", { count: n }) : global.NovusKit.word("noneFound")); }, 700);
  }
  doc.addEventListener("input", function (event) { if (event.target.matches("[data-find]")) find(event.target); });

  // kit.js marks the chip that was pressed first, then this narrows the page.
  doc.addEventListener("click", function (event) {
    var chip = event.target.closest && event.target.closest("[data-sift] .s-fsel .s-chip");
    if (chip) sift(chip.closest("[data-sift]"));
  });
  function start() { all("[data-sift]").forEach(function (bar) { sift(bar, true); }); }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start); else start();
}(window));
