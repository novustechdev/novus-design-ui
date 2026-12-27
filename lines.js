/* Novus design system 1.15, lines. Optional, beside kit.js. A journey line is one Tab stop that the arrow keys ride, Home
   and End at its ends. Below 40rem of room only its marks stand, so the first press on a mark names that station in the
   caption under the line, and the caption holds the way in; a second press opens it. The markup is in COMPONENTS.md,
   Journey line. It loads nothing and sends nothing. Load it after kit.js on a page with a line:
   <script src="/design/lines.js" defer></script> */
(function () {
  "use strict";
  var doc = document;
  function station(target) { return target && target.closest ? target.closest(".s-line-btn") : null; }
  function stations(btn) {
    var line = btn.closest(".s-line");
    return line ? Array.prototype.slice.call(line.querySelectorAll("a.s-line-btn,button.s-line-btn")) : [];
  }
  function narrow(btn) {
    var wrap = btn.closest(".s-line-wrap");
    return !!wrap && wrap.clientWidth < 40 * parseFloat(getComputedStyle(doc.documentElement).fontSize);
  }
  function words(btn, selector) {
    var node = btn.querySelector(selector);
    return node ? node.textContent.trim() : "";
  }

  /* The caption names the station picked: its name, where it stands, what it said, and the way in when it has one. */
  function pick(btn) {
    var wrap = btn.closest(".s-line-wrap"), cap = wrap && wrap.querySelector(".s-line-cap"), list = stations(btn);
    if (!cap) return;
    list.forEach(function (b) { b.closest(".s-line-st").removeAttribute("data-pick"); });
    btn.closest(".s-line-st").setAttribute("data-pick", "");
    var name = doc.createElement("b"), sub = words(btn, ".s-line-sub"), href = btn.getAttribute("data-href") || (btn.tagName === "A" ? btn.getAttribute("href") : "");
    name.textContent = words(btn, ".s-line-l");
    cap.textContent = "";
    cap.appendChild(name);
    cap.appendChild(doc.createTextNode(", " + (list.indexOf(btn) + 1) + " of " + list.length + (sub ? ". " + sub : "")));
    if (href) {
      var go = doc.createElement("a");
      go.href = href;
      go.textContent = btn.getAttribute("data-go") || "Open";
      cap.appendChild(go);
    }
  }

  /* First on the way down, so a press on a strip names the station before anything opens it. */
  doc.addEventListener("click", function (event) {
    var btn = station(event.target);
    if (!btn || event.defaultPrevented || !narrow(btn) || btn.closest(".s-line-st").hasAttribute("data-pick")) return;
    event.preventDefault();
    event.stopPropagation();
    pick(btn);
  }, true);

  doc.addEventListener("keydown", function (event) {
    var btn = station(event.target), key = event.key;
    if (!btn || event.defaultPrevented || !/^(Arrow(Left|Right|Up|Down)|Home|End)$/.test(key)) return;
    var list = stations(btn), at = list.indexOf(btn), back = getComputedStyle(btn).direction === "rtl";
    var forth = key === "ArrowDown" || key === (back ? "ArrowLeft" : "ArrowRight");
    var to = key === "Home" ? 0 : key === "End" ? list.length - 1 : at + (forth ? 1 : -1);
    event.preventDefault();
    var next = list[Math.max(0, Math.min(list.length - 1, to))];
    if (next) next.focus();
  });

  /* One Tab stop: the station with the focus keeps it. By keyboard on a strip, the focus names the station too. */
  doc.addEventListener("focusin", function (event) {
    var btn = station(event.target);
    if (!btn) return;
    stations(btn).forEach(function (b) { b.tabIndex = b === btn ? 0 : -1; });
    if (narrow(btn) && btn.matches(":focus-visible")) pick(btn);
  });
}());
