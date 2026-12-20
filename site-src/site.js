/* This site only: search, copying, the frames that show whole screens, and the icon list. */
(function () {
  "use strict";
  var $ = function (s, at) { return (at || document).querySelector(s); }, $$ = function (s, at) { return Array.prototype.slice.call((at || document).querySelectorAll(s)); };
  document.addEventListener("click", function (event) { var a = event.target.closest('a[href="#"]'); if (a) event.preventDefault(); });

  /* Search. Words are matched anywhere in the name; a rule is found by its code. */
  var dialog = $("#cmd"), input = $("#cmd-q"), list = $("#cmd-l"), at = 0;
  function find(text) {
    var words = text.toLowerCase().split(/\s+/).filter(Boolean);
    return window.NOVUS_SEARCH.map(function (row) {
      var name = row[0].toLowerCase(), all = name + " " + row[1].toLowerCase() + " " + row[4];
      if (!words.every(function (w) { return all.indexOf(w) > -1; })) return null;
      return { row: row, score: (name === text.toLowerCase() ? -4 : 0) + (name.indexOf(words[0] || "") === 0 ? -2 : 0) + (row[3] === "rule" && !/^[a-z]\d/i.test(text) ? 1 : 0) + (row[4].split(" ").indexOf(words[0]) > -1 ? -3 : 0) + name.length / 100 };
    }).filter(Boolean).sort(function (a, b) { return a.score - b.score; }).slice(0, 12).map(function (x) { return x.row; });
  }
  function draw() {
    var found = find(input.value.trim());
    list.textContent = "";
    at = 0;
    if (!found.length) { var none = document.createElement("div"); none.className = "s-cmd-g"; none.textContent = "Nothing by that name"; list.appendChild(none); return; }
    found.forEach(function (row, i) {
      var b = document.createElement("a"), words = document.createElement("span"), name = document.createElement("span"), where = document.createElement("span");
      b.className = "s-cmd-i" + (i ? "" : " on"); b.href = row[2]; b.id = "cmd-" + i; b.setAttribute("role", "option"); b.setAttribute("aria-selected", String(!i));
      words.className = "s-cmd-l"; name.textContent = row[0]; where.className = "s-cmd-s"; where.textContent = row[1];
      words.append(name, where); b.appendChild(words); list.appendChild(b);
    });
    input.setAttribute("aria-activedescendant", "cmd-0");
  }
  function openSearch() { dialog.showModal(); input.value = ""; draw(); input.focus(); }
  $("#find").addEventListener("click", openSearch);
  input.addEventListener("input", draw);
  document.addEventListener("keydown", function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); if (!dialog.open) openSearch(); return; }
    if (!dialog.open) return;
    var items = $$(".s-cmd-i", list);
    if (event.key === "Enter" && items[at]) { event.preventDefault(); items[at].click(); }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    at = (at + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items.forEach(function (x, i) { x.classList.toggle("on", i === at); x.setAttribute("aria-selected", String(i === at)); });
    items[at].scrollIntoView({ block: "nearest" });
    input.setAttribute("aria-activedescendant", items[at].id);
  });
  dialog.addEventListener("click", function (event) { if (event.target === dialog || event.target.closest(".s-cmd-i")) dialog.close(); });

  /* A frame is drawn at 1440 px and scaled to the room it has. */
  function fit() {
    $$(".doc-shot-f,.doc-home-shot").forEach(function (f) { f.style.setProperty("--k", f.clientWidth / 1440); });
  }
  addEventListener("resize", fit); fit();
  document.addEventListener("click", function (event) {
    var b = event.target.closest("button"), shot = b && b.closest(".doc-shot");
    if (b && b.hasAttribute("data-copy-code")) {
      navigator.clipboard.writeText(b.closest(".s-code").querySelector("pre").textContent).then(function () { NovusKit.toast("Copied"); }, function () { NovusKit.toast("Not copied. Select the text and copy it", true); });
    }
    if (b && b.hasAttribute("data-icon")) {
      var name = b.getAttribute("data-icon"), use = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#' + name + '"/></svg>';
      navigator.clipboard.writeText(use).then(function () { NovusKit.toast("Copied " + name); }, function () { NovusKit.toast("Not copied", true); });
    }
    if (!shot || !b.matches("[data-shot],[data-shot-width]")) return;
    $$("button", b.parentElement).forEach(function (o) { o.classList.toggle("s-viewsw-on", o === b); o.setAttribute("aria-pressed", String(o === b)); });
    if (b.hasAttribute("data-shot-width")) { shot.setAttribute("data-width", b.getAttribute("data-shot-width")); fit(); }
    if (b.hasAttribute("data-shot")) { $("iframe", shot).src = b.getAttribute("data-shot"); $(".doc-shot-a", shot).href = b.getAttribute("data-shot"); }
  });
  function zones(box) { var frame = $("iframe", box.closest(".doc-shot")); frame.contentWindow.postMessage({ novusZones: box.checked }, "*"); }
  document.addEventListener("change", function (event) {
    if (event.target.matches("[data-shot-zones]")) zones(event.target);
    if (event.target.matches("[data-theme-set],[data-edges-set]")) $$("iframe").forEach(function (f) { f.contentWindow.postMessage({ novusLook: true, theme: document.documentElement.getAttribute("data-theme"), edges: document.documentElement.getAttribute("data-edges") }, "*"); });
  });

  var q = $("#icon-q");
  if (q) q.addEventListener("input", function () {
    var words = q.value.toLowerCase().split(/\s+/).filter(Boolean), left = 0;
    $$(".ref-ic").forEach(function (t) { t.hidden = !words.every(function (w) { return t.getAttribute("data-find").indexOf(w) > -1; }); if (!t.hidden) left++; });
    $("#icon-none").hidden = left > 0;
  });

  /* The charts of the guide, drawn by the kit's own drawer from made-up numbers. */
  var DAYS = ["1 Dec", "2 Dec", "3 Dec", "4 Dec", "5 Dec", "8 Dec", "9 Dec", "10 Dec", "11 Dec", "12 Dec"];
  var CHARTS = {
    line: { type: "line", title: "Payments by day", x: DAYS, unit: "payments", target: { value: 420, name: "Limit" }, series: [{ name: "Released", values: [301, 322, 318, 347, 360, 338, 371, 389, 402, 396] }, { name: "Held", values: [42, 51, 47, 38, 61, 55, 49, 44, 52, 46] }] },
    bar: { type: "bar", title: "Payments held by day", x: DAYS, unit: "payments", series: [{ name: "Held", values: [42, 51, 47, 38, 61, 55, 49, 44, 52, 46] }] },
    stack: { type: "stack", title: "Why payments were held", x: DAYS.slice(0, 5), unit: "payments", series: [{ name: "Over the limit", values: [21, 26, 22, 18, 31] }, { name: "Name does not match", values: [14, 16, 17, 13, 20] }, { name: "Other", values: [7, 9, 8, 7, 10], tone: "other" }] },
    rows: { type: "rows", title: "Held payments by branch", x: ["Kandy", "Colombo Fort", "Galle", "Jaffna"], unit: "payments", series: [{ name: "Held", values: [46, 39, 21, 12] }] },
    spark: { type: "spark", title: "Held payments, ten days", x: DAYS, unit: "payments", series: [{ name: "Held", values: [42, 51, 47, 38, 61, 55, 49, 44, 52, 46] }] }
  };
  $$("[data-chart]").forEach(function (el) { NovusChart(el, CHARTS[el.getAttribute("data-chart")]); });

  /* Movement: Play does the moment once, then puts the tile back. */
  function again(el, name) { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); }
  var PLAY = {
    menu: function (el) { el.hidden = true; void el.offsetWidth; el.hidden = false; setTimeout(function () { el.hidden = true; }, 1600); },
    dialog: function () {
      var d = document.createElement("dialog"); d.className = "s-dialog";
      d.innerHTML = '<div class="s-dialog-head"><h2>Release PAY-204418?</h2></div><p>LKR 1,250,000.00 leaves at 17:00.</p><div class="s-dialog-foot"><button class="s-btn s-btn3" type="button" data-close>Keep it on hold</button><button class="s-btn" type="button" data-close>Release payment</button></div>';
      document.body.appendChild(d); d.addEventListener("close", function () { d.remove(); }); d.showModal();
    },
    toast: function () { NovusKit.toast("Payment released"); },
    enter: function (el) { var li = document.createElement("li"); li.className = "s-enter"; li.innerHTML = '<span class="s-rows-i"><span class="s-rows-t">PAY-204418</span></span>'; el.insertBefore(li, el.firstChild); setTimeout(function () { li.remove(); }, 1800); },
    leave: function (el) { var li = el.firstElementChild, copy = li.cloneNode(true); li.classList.add("s-leave"); setTimeout(function () { li.remove(); setTimeout(function () { if (el.children.length < 2) el.insertBefore(copy, el.firstChild); }, 1400); }, 130); },
    flash: function (el) { again(el, "s-flash"); },
    fold: function (el) { el.toggleAttribute("data-open"); },
    draw: function (el) { el.textContent = ""; NovusChart(el, CHARTS.spark); },
    caret: function (el) { el.classList.add("s-caret"); setTimeout(function () { el.classList.remove("s-caret"); }, 3000); }
  };
  document.addEventListener("click", function (event) { var b = event.target.closest("[data-play]"); if (b) PLAY[b.getAttribute("data-play")]($("[data-mo]", b.closest(".doc-mo-i"))); });

  /* Where the reader is, in the list beside the page. */
  var marks = $$(".doc-toc a");
  if (marks.length) {
    var heads = marks.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); }), main = $(".s-main");
    var follow = function () {
      var now = 0;
      heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < 180) now = i; });
      marks.forEach(function (a, i) { if (i === now) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    };
    main.addEventListener("scroll", follow, { passive: true }); follow();
  }
}());
