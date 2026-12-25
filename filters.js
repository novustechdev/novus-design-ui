/* Novus design system 1.13, filters. Optional, beside kit.js. A filter bar with data-sift narrows what is already in
   the page, here and now, and says how many are left (Y8). A search with data-find narrows the long menu it stands in,
   such as Views. A filter card with data-filter-for keeps the rows of a table in its state. A product that filters on its
   server leaves this file out: its filter bar and its cards send the choice and the server sends the rows. The markup is
   in COMPONENTS.md, Filter bar, Named views and Filter cards. It loads nothing and sends nothing. Load it after kit.js:
   <script src="/design/filters.js" defer></script> */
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

  /* ---- Filter cards (s-fcard): data-filter-for names a table, data-filter the state the card counts, and each row says
     the states it is in, in its own data-filter, such as "late unassigned". A press keeps the rows in that state and shows
     the card pressed; a second press shows every row. One card is pressed at a time. Another button with the same two
     attributes, such as Show all over a needs-attention table, presses the card. [data-none] in the table's section shows
     when no row is left, and a screen reader hears how many rows are shown (Y8). The section's foot, its pages and their
     count, hides while a card filters, since what is left is not a page of the list. A card pressed in the markup filters
     as the page opens. ---- */
  function filter(button, quiet) {
    var id = button.getAttribute("data-filter-for"), table = doc.getElementById(id), value = button.getAttribute("data-filter"), n = 0;
    if (!table) return;
    var cards = all(".s-fcard[data-filter-for]").filter(function (c) { return c.getAttribute("data-filter-for") === id; });
    var card = button.classList.contains("s-fcard") ? button : cards.filter(function (c) { return c.getAttribute("data-filter") === value; })[0];
    var on = quiet || button !== card || button.getAttribute("aria-pressed") !== "true";
    cards.forEach(function (c) { c.setAttribute("aria-pressed", String(on && c === card)); });
    // Show all takes the focus to the card it pressed, over the list, as a link would take it to the list.
    if (card && button !== card && !quiet) card.focus();
    all("tbody tr", table).forEach(function (row) {
      row.hidden = on && (" " + (row.getAttribute("data-filter") || "") + " ").indexOf(" " + value + " ") < 0;
      if (!row.hidden) n++;
    });
    var box = table.closest(".s-card") || table.parentNode;
    all("[data-none]", box).forEach(function (e) { e.hidden = n > 0; });
    all(".s-listfoot,.s-pager", box).forEach(function (e) { e.hidden = on; });
    // Said once the presses stop, so a run of presses is heard as one count.
    clearTimeout(filter.says);
    if (!quiet) filter.says = setTimeout(function () { global.NovusKit.announce(n ? global.NovusKit.word("found", { count: n }) : global.NovusKit.word("noneFound")); }, 300);
  }

  // kit.js marks the chip that was pressed first, then this narrows the page.
  doc.addEventListener("click", function (event) {
    var chip = event.target.closest && event.target.closest("[data-sift] .s-fsel .s-chip"), button = event.target.closest && event.target.closest("button[data-filter-for]");
    if (chip) sift(chip.closest("[data-sift]"));
    if (button) filter(button);
  });
  function start() {
    all("[data-sift]").forEach(function (bar) { sift(bar, true); });
    all(".s-fcard[data-filter-for][aria-pressed=true]").forEach(function (card) { filter(card, true); });
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start); else start();
}(window));
