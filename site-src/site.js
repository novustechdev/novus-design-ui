/* This site only: search, copying, live examples, the frames that show whole screens, and the lists that filter. */
(function () {
  "use strict";
  var $ = function (s, at) { return (at || document).querySelector(s); }, $$ = function (s, at) { return Array.prototype.slice.call((at || document).querySelectorAll(s)); };
  document.addEventListener("click", function (event) { var a = event.target.closest('a[href="#"]'); if (a) event.preventDefault(); });
  function copy(text, said) { navigator.clipboard.writeText(text).then(function () { NovusKit.toast(said || "Copied"); }, function () { NovusKit.toast("Not copied. Select the text and copy it", true); }); }

  /* An old address of a family's page, such as actions.html#split-button, goes on to the component's own page. */
  var old = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (old && old.hasAttribute("data-go")) location.replace(old.getAttribute("data-go"));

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
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable;
    if (((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") || (event.key === "/" && !typing && !dialog.open)) { event.preventDefault(); if (!dialog.open) openSearch(); return; }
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

  /* The pages of a section stand open beside a wide page, with the open one in sight. */
  var side = $(".s-pub-doc-nav");
  if (side) {
    var wide = matchMedia("(min-width:960px)");
    if (wide.matches) side.open = true;
    var here = $("a[aria-current=page]", side);
    if (here && wide.matches) { var box = side.getBoundingClientRect(), r = here.getBoundingClientRect(); if (r.bottom > box.bottom - 40) side.scrollTop = r.top - box.top - box.height / 3; }
  }

  /* A frame is drawn at 1440 px and scaled to the room it has. */
  function fit() { $$(".doc-shot-f").forEach(function (f) { f.style.setProperty("--k", f.clientWidth / 1440); }); }
  addEventListener("resize", fit); fit();

  /* The theme the page has now, so an example can say which one it shows. */
  function theme() { var t = document.documentElement.getAttribute("data-theme"); return t === "light" || t === "dark" ? t : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); }
  function press(group, b) { $$("button", group).forEach(function (o) { o.classList.toggle("s-viewsw-on", o === b); o.setAttribute("aria-pressed", String(o === b)); }); }
  function examples() { $$(".doc-ex").forEach(function (ex) { $(".doc-ex-stage", ex).removeAttribute("data-theme"); press($("[data-ex-theme]", ex).parentElement, $('[data-ex-theme="' + theme() + '"]', ex)); }); }
  examples();

  /* What a product chooses once (T10, T11), tried on a screen in a frame. */
  function choose(frame, shot) { var set = {}; ["menu", "light"].forEach(function (k) { if (shot.dataset[k]) set[k] = shot.dataset[k]; }); try { frame.contentWindow.postMessage({ novusSet: set }, "*"); } catch (e) { /* not loaded yet */ } }
  $$(".doc-shot iframe").forEach(function (f) { f.addEventListener("load", function () { choose(f, f.closest(".doc-shot")); }); });

  document.addEventListener("click", function (event) {
    var b = event.target.closest("button"); if (!b) return;
    var ex = b.closest(".doc-ex"), shot = b.closest(".doc-shot");
    if (b.hasAttribute("data-copy-code")) copy((b.closest(".s-code") || ex).querySelector("pre").textContent);
    if (b.hasAttribute("data-copy-text")) copy(b.getAttribute("data-copy-text"), "Copied " + b.getAttribute("data-copy-text"));
    if (b.hasAttribute("data-copy-page")) {
      fetch(b.getAttribute("data-copy-page")).then(function (r) { if (!r.ok) throw r; return r.text(); }).then(function (t) { copy(t, "The page is copied as text"); }, function () { NovusKit.toast("Not copied. Open the page as text and copy it", true); });
    }
    if (b.hasAttribute("data-icon")) copy('<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#' + b.getAttribute("data-icon") + '"/></svg>', "Copied " + b.getAttribute("data-icon"));
    if (ex && b.matches("[data-ex-theme],[data-ex-width]")) {
      press(b.parentElement, b);
      if (b.hasAttribute("data-ex-theme")) $(".doc-ex-stage", ex).setAttribute("data-theme", b.getAttribute("data-ex-theme"));
      else ex.setAttribute("data-width", b.getAttribute("data-ex-width"));
    }
    if (!shot || !b.matches("[data-shot],[data-shot-width],[data-shot-menu],[data-shot-light]")) return;
    press(b.parentElement, b);
    var frame = $("iframe", shot);
    if (b.hasAttribute("data-shot-width")) { shot.setAttribute("data-width", b.getAttribute("data-shot-width")); fit(); }
    if (b.hasAttribute("data-shot")) { frame.src = b.getAttribute("data-shot"); $(".doc-shot-a", shot).href = b.getAttribute("data-shot"); }
    if (b.hasAttribute("data-shot-menu")) { shot.dataset.menu = b.getAttribute("data-shot-menu"); choose(frame, shot); }
    if (b.hasAttribute("data-shot-light")) { shot.dataset.light = b.getAttribute("data-shot-light"); choose(frame, shot); }
  });
  function zones(box) { var frame = $("iframe", box.closest(".doc-shot")); frame.contentWindow.postMessage({ novusZones: box.checked }, "*"); }
  document.addEventListener("change", function (event) {
    if (event.target.matches("[data-shot-zones]")) zones(event.target);
    if (event.target.matches("[data-theme-set],[data-edges-set]")) {
      setTimeout(function () {
        var t = event.target.getAttribute("data-theme-set");
        $$("[data-theme-set]").forEach(function (r) { if (r.type === "radio") r.checked = r.getAttribute("data-theme-set") === t || (r.checked && !t); });
        examples();
        $$("iframe").forEach(function (f) { f.contentWindow.postMessage({ novusLook: true, theme: document.documentElement.getAttribute("data-theme"), edges: document.documentElement.getAttribute("data-edges") }, "*"); });
      });
    }
  });

  /* Lists that filter as one types: icons, components, tokens. */
  function filter(box, items, empty) {
    var words = box.value.toLowerCase().split(/\s+/).filter(Boolean), left = 0;
    items.forEach(function (t) { t.hidden = !words.every(function (w) { return t.getAttribute("data-find").indexOf(w) > -1; }); if (!t.hidden) left++; });
    if (empty) empty.hidden = left > 0;
  }
  var q = $("#icon-q");
  if (q) q.addEventListener("input", function () { filter(q, $$(".ref-ic"), $("#icon-none")); });
  var c = $("#comp-q");
  if (c) c.addEventListener("input", function () { filter(c, $$(".doc-card"), $("#comp-none")); });
  $$("[data-find-in]").forEach(function (box) { box.addEventListener("input", function () { filter(box, $$("tbody tr", document.getElementById(box.getAttribute("data-find-in")))); }); });

  /* The charts of the guide, drawn by the kit's own drawer from made-up numbers. */
  var DAYS = ["1 Dec", "2 Dec", "3 Dec", "4 Dec", "5 Dec", "8 Dec", "9 Dec", "10 Dec", "11 Dec", "12 Dec"];
  var CHARTS = {
    line: { type: "line", title: "Payments by day", x: DAYS, unit: "payments", target: { value: 420, name: "Limit" }, series: [{ name: "Released", values: [301, 322, 318, 347, 360, 338, 371, 389, 402, 396] }, { name: "Held", values: [42, 51, 47, 38, 61, 55, 49, 44, 52, 46] }] },
    bar: { type: "bar", title: "Payments held by day", x: DAYS, unit: "payments", series: [{ name: "Held", values: [42, 51, 47, 38, 61, 55, 49, 44, 52, 46] }] },
    stack: { type: "stack", title: "Why payments were held", x: DAYS.slice(0, 5), unit: "payments", series: [{ name: "Over the limit", values: [21, 26, 22, 18, 31] }, { name: "Name does not match", values: [14, 16, 17, 13, 20] }, { name: "Other", values: [7, 9, 8, 7, 10], tone: "other" }] },
    rows: { type: "rows", title: "Held payments by branch", x: ["Kandy", "Colombo Fort", "Galle", "Jaffna"], unit: "payments", series: [{ name: "Held", values: [46, 39, 21, 12] }] },
    spark: { type: "spark", title: "Held payments, ten days", x: DAYS, unit: "payments", series: [{ name: "Held", values: [42, 51, 47, 38, 61, 55, 49, 44, 52, 46] }] }
  };
  $$("[data-chart]").forEach(function (el) { if (CHARTS[el.getAttribute("data-chart")]) NovusChart(el, CHARTS[el.getAttribute("data-chart")]); });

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
  var marks = $$(".s-pub-toc a");
  if (marks.length) {
    var heads = marks.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
    var follow = function () {
      var now = 0;
      heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < 160) now = i; });
      marks.forEach(function (a, i) { if (i === now) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    };
    addEventListener("scroll", follow, { passive: true }); follow();
  }
}());
