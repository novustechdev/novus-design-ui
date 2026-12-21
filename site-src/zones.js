/* This site only: numbers the zones of an example screen (P1), follows the theme of the page around it, and tries a product's menu colour and cover light. */
(function () {
  "use strict";
  var ZONES = [[1, "Way back", ".s-crumbs"], [2, "Title and state", ".s-h1-row,.s-record-t"], [3, "Acts on the page", ".s-pg-actions,.s-record-acts"], [4, "Tabs", ".s-tabs"],
    [5, "What it waits for", ".s-gate,.s-view>.s-callout"], [6, "Figures", ".s-figures"], [7, "Filters", ".s-filterbar"],
    [8, "Content", ".s-view>.s-card,.s-view>.s-grid,.s-record-main>.s-card,.s-formpage-main>.s-card"], [9, "Foot", ".s-listfoot,.s-savebar"], [10, "Facts beside it", ".s-record-props,.s-formpage-aside"]];
  var style = document.createElement("style");
  style.textContent = ".zn{position:absolute;z-index:90;pointer-events:none;border:2px solid var(--accent);border-radius:10px}" +
    ".zn>b{position:absolute;left:-13px;top:-13px;min-width:24px;border-radius:12px;background:var(--accent);color:var(--text-on-accent);font-size:13px;line-height:24px;text-align:center}";
  document.head.appendChild(style);
  function clear() { document.querySelectorAll(".zn").forEach(function (z) { z.remove(); }); }
  function draw() {
    clear();
    var main = document.querySelector(".s-main"), base = main.getBoundingClientRect();
    ZONES.forEach(function (z) {
      document.querySelectorAll(z[2]).forEach(function (el, i) {
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var box = document.createElement("div"), tag = document.createElement("b");
        box.className = "zn"; tag.textContent = z[0]; tag.title = z[1];
        box.style.cssText = "left:" + (r.left - base.left - 4) + "px;top:" + (r.top - base.top + main.scrollTop - 4) + "px;width:" + (r.width + 8) + "px;height:" + (r.height + 8) + "px";
        box.appendChild(tag); main.appendChild(box);
      });
    });
  }
  addEventListener("message", function (event) {
    var d = event.data || {}, root = document.documentElement;
    if ("novusZones" in d) (d.novusZones ? draw : clear)();
    if (d.novusLook) ["theme", "edges"].forEach(function (k) { if (d[k]) root.setAttribute("data-" + k, d[k]); else root.removeAttribute("data-" + k); });
    /* The menu's colour and the cover's light, as a product chooses them once (T10, T11). Navy and light blue need nothing. */
    if (d.novusSet) ["menu", "light"].forEach(function (k) { var v = d.novusSet[k]; if (v && v !== "navy" && v !== "blue") root.setAttribute("data-" + k, v); else if (k in d.novusSet) root.removeAttribute("data-" + k); });
  });
  document.addEventListener("click", function (event) { var a = event.target.closest('a[href="#"]'); if (a) event.preventDefault(); });
  if (location.hash === "#zones") draw();
}());
