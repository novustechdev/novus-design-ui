/* Novus design system 1.11, colours. Optional. The colour picker of COMPONENTS.md, and the arithmetic behind
   npx novus-design-kit theme, in one file, so the field and the command always give the same answer:

     NovusColour.accent("#0F766E")   a product's main colour, made into its family for light and dark (T3); or refused,
                                     with why, when it would read as a state or a model's work (T4), or cannot be read
     NovusColour.label("#0F766E")    a label's colour, refused when it cannot be seen on a section in either theme
     NovusColour.ratio(a, b)         the contrast of two colours, as WCAG counts it

   Each takes a second argument, get(token, theme), the value of a token such as get("surface", "dark"). On a page it
   is read from the kit's own stylesheet and may be left out. The command reads this file too.
   On a page, it gives the field its behaviour: <fieldset class="s-colour" data-colour="accent">, or "label".
   It loads nothing and sends nothing. */
(function (global) {
  "use strict";
  var HEX = /^#[0-9a-f]{6}$/i;
  var SAY = { code: "Enter # and six digits, such as #0F766E.", grey: "Too grey to be seen. Choose a stronger colour.",
    read: "It cannot be made to read well. Choose another.", pale: "Too pale on a white section. Choose a darker colour.",
    dark: "Too dark on a dark section. Choose a lighter colour." };

  /* ---- Contrast, as WCAG counts it, and the pairs of tokens that must reach it in both themes. ---- */
  function ratio(a, b) {
    function l(hex) {
      var p = [1, 3, 5].map(function (i) { var v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
      return .2126 * p[0] + .7152 * p[1] + .0722 * p[2];
    }
    var x = l(a), y = l(b);
    return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
  }
  function each(list, make) { return list.reduce(function (out, x) { return out.concat(make(x)); }, []); }
  var PAIRS = [].concat(
    each(["text", "text-secondary", "text-muted"], function (i) { return ["bg", "surface", "bg-subtle", "bg-muted", "field"].map(function (g) { return [i, g, 4.5]; }); }),
    each(["success", "warning", "danger", "info"], function (r) { return [[r + "-text", r + "-subtle", 4.5], [r + "-text", "surface", 4.5]]; }),
    [["text-on-accent", "accent", 4.5], ["text-on-accent", "accent-hover", 4.5], ["text-on-accent", "accent-active", 4.5], ["text-on-accent", "danger", 4.5], ["text-on-accent", "danger-hover", 4.5],
      ["accent-text", "surface", 4.5], ["accent-text", "bg", 4.5], ["accent-text", "accent-subtle", 4.5], ["accent", "surface", 3], ["rail-text", "rail", 4.5], ["rail-ink", "rail", 4.5],
      ["rail-ink", "rail-on", 4.5], ["rail-text", "rail-hover", 4.5], ["rail-mark", "rail", 4.5], ["ai-badge-ink", "ai-badge-wash", 4.5], ["ai-ink", "ai-wash", 4.5], ["ai-ink", "surface", 4.5],
      ["ai-edge", "surface", 3], ["control-edge", "surface", 3], ["control-edge", "bg", 3], ["control-edge", "field", 3], ["field-edge", "surface", 3], ["field-edge", "bg", 3], ["field-edge", "field", 3], ["field-edge", "surface-raised", 3], ["rail-mark", "rail", 3], ["rail-mark", "rail-hover", 3], ["rail-mark", "rail-on", 3], ["chip-ink", "chip", 4.5], ["chip-x", "chip", 3], ["chip-edge", "field", 2],
      ["chip-edge", "field-filled", 2], ["on-success", "success", 3], ["bg", "text", 4.5]],
    // A mark meets 3:1 by its edge; light blue and gold are light fills on purpose (G6). Gold stays apart from the warning (G14).
    [1, 2, 3, 4].map(function (n) { return ["chart-" + n + "-edge", "surface", 3]; }), [["chart-1", "surface", 3], ["chart-2", "surface", 3], ["chart-other", "surface", 3],
      ["warning", "chart-4", 1.3], ["rail-accent", "rail", 4.5]], [1, 2, 3, 4].map(function (n) { return ["rail-chart-" + n, "rail", 3]; }));
  function contrast(get) {
    var low = [], n = 0;
    ["light", "dark"].forEach(function (theme) {
      PAIRS.forEach(function (p) {
        var a = get(p[0], theme), b = get(p[1], theme), r;
        if (!HEX.test(a || "") || !HEX.test(b || "")) { low.push(theme + ": --" + p[0] + " or --" + p[1] + " is not a plain colour"); return; }
        n++;
        r = ratio(a, b);
        if (r < p[2]) low.push(theme + ": --" + p[0] + " on --" + p[1] + " is " + r.toFixed(2) + ", needs " + p[2]);
      });
    });
    return { pairs: n, low: low };
  }

  /* ---- One colour in, the whole family out (T3). Made in OKLCH, so a lighter or darker step keeps its hue. ---- */
  function lin(v) { return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }
  function gam(v) { return v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055; }
  function toLch(hex) {
    var c = [1, 3, 5].map(function (i) { return lin(parseInt(hex.slice(i, i + 2), 16) / 255); }), r = c[0], g = c[1], b = c[2];
    var l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    var L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
    return [L, Math.sqrt(A * A + B * B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
  }
  function raw(L, C, H) {
    var a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180), l = Math.pow(L + .3963377774 * a + .2158037573 * b, 3), m = Math.pow(L - .1055613458 * a - .0638541728 * b, 3), s = Math.pow(L - .0894841775 * a - 1.291485548 * b, 3);
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
  }
  function toHex(L, C, H) {
    while (C > 0 && raw(L, C, H).some(function (v) { return v < -.0005 || v > 1.0005; })) C -= .004;
    return "#" + raw(L, Math.max(C, 0), H).map(function (v) { return ("0" + Math.round(Math.min(1, Math.max(0, gam(Math.max(0, v)))) * 255).toString(16)).slice(-2); }).join("").toUpperCase();
  }
  function apart(a, b) { return Math.min(Math.abs(a - b), 360 - Math.abs(a - b)); }
  /* The hues that already mean something: a main colour next to one of them would read as a state or as a model's work (T4). */
  var TAKEN = [["green, which means done", 155, 14], ["amber, which means waiting", 78, 22], ["red, which means danger", 28, 22], ["violet, which means a model", 285, 16]];
  function accent(hex, get) {
    get = get || fromPage;
    if (!HEX.test(hex || "")) return { problems: [SAY.code] };
    var lch = toLch(hex), L = lch[0], C = lch[1], H = lch[2], problems = [];
    if (C < .03) problems.push(SAY.grey);
    TAKEN.forEach(function (t) { if (C >= .03 && apart(H, t[1]) < t[2]) problems.push("Too close to " + t[0] + ". Choose another."); });
    if (problems.length) return { problems: problems };
    var c = Math.min(C, .17);
    function until(l, step, fit) { while (!fit(toHex(l, c, H)) && l > .05 && l < .99) l += step; return l; }
    var l0 = until(Math.min(L, .56), -.005, function (h) { return ratio("#FFFFFF", h) >= 5.2 && ratio(h, "#EAEFF5") >= 4.5; });
    var d0 = until(.57, -.005, function (h) { return ratio("#FFFFFF", h) >= 4.6; });
    var d1 = until(.78, .005, function (h) { return ratio(h, "#1A3350") >= 5.5 && ratio(h, "#121F2E") >= 7; });
    var light = { "--accent": toHex(l0, c, H), "--accent-hover": toHex(l0 - .05, c, H), "--accent-active": toHex(l0 - .1, c, H), "--accent-subtle": toHex(.955, .025, H), "--accent-text": toHex(l0 - .03, c, H),
      "--chip": toHex(.955, .025, H), "--chip-edge": toHex(.72, c * .7, H), "--chip-ink": toHex(l0 - .08, c, H), "--chip-x": toHex(l0 - .03, c, H), "--chip-x-hover": toHex(.9, .05, H), "--rail-mark": toHex(.82, c * .7, H) };
    var dark = { "--accent": toHex(d0, c, H), "--accent-hover": toHex(d0 - .04, c, H), "--accent-active": toHex(d0 - .08, c, H), "--accent-subtle": toHex(.31, .055, H), "--accent-text": toHex(d1, c * .7, H),
      "--chip": toHex(.31, .055, H), "--chip-edge": toHex(.6, c * .8, H), "--chip-ink": toHex(.9, .05, H), "--chip-x": toHex(d1, c * .7, H), "--chip-x-hover": toHex(.38, .06, H), "--rail-mark": toHex(.82, c * .7, H) };
    var test = contrast(function (t, theme) { return (theme === "light" ? light : dark)["--" + t] || get(t, theme); });
    return test.low.length ? { problems: [SAY.read], low: test.low } : { light: light, dark: dark, pairs: test.pairs, problems: [] };
  }
  /* A label's colour is a mark beside its name, so it must stand 3 to 1 on a section in both themes (WCAG 1.4.11). */
  function label(hex, get) {
    get = get || fromPage;
    if (!HEX.test(hex || "")) return { problems: [SAY.code] };
    var problems = [];
    if (ratio(hex, get("surface", "light")) < 3) problems.push(SAY.pale);
    if (ratio(hex, get("surface", "dark")) < 3) problems.push(SAY.dark);
    return { problems: problems };
  }
  global.NovusColour = { ratio: ratio, PAIRS: PAIRS, contrast: contrast, accent: accent, label: label };
  if (typeof document === "undefined") return;

  /* ---- On a page. A token is read from a hidden mark in each theme, so it is the stylesheet's own value. ---- */
  var doc = document, probes = {};
  function fromPage(token, theme) {
    var p = probes[theme], v, m;
    if (!p || !p.isConnected) { p = probes[theme] = doc.createElement("i"); p.setAttribute("data-theme", theme); p.hidden = true; doc.body.appendChild(p); }
    v = getComputedStyle(p).getPropertyValue("--" + token).trim();
    if (HEX.test(v) || !v) return v.toUpperCase();
    p.style.color = v;
    m = getComputedStyle(p).color.match(/\d+/g);
    return m ? "#" + m.slice(0, 3).map(function (n) { return ("0" + (+n).toString(16)).slice(-2); }).join("").toUpperCase() : v;
  }
  function tidy(words) {
    var v = words.replace(/\s/g, "");
    if (v && v[0] !== "#") v = "#" + v;
    if (/^#[0-9a-f]{3}$/i.test(v)) v = "#" + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
    return v.toUpperCase();
  }
  function tell(field, value) {
    Object.getOwnPropertyDescriptor(global.HTMLInputElement.prototype, "value").set.call(field, value);
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.dispatchEvent(new Event("change", { bubbles: true }));
  }
  /* The code field is the answer the form sends; a swatch is a quicker way to fill it. It is checked when a swatch is
     chosen and when the field is left, then on every key while its mistake shows (F9). */
  function check(field) {
    var box = field.closest(".s-colour"), hex = tidy(field.value), why = (box.getAttribute("data-colour") === "label" ? label : accent)(hex).problems[0];
    var holder = field.closest(".s-field"), out = holder && holder.querySelector(".s-field__error"), words = out && out.querySelector("span");
    if (HEX.test(hex)) box.style.setProperty("--c", hex); else box.style.removeProperty("--c");
    all('input[type="radio"]', box).forEach(function (r) { r.checked = r.value.toUpperCase() === hex; });
    if (why) field.setAttribute("aria-invalid", "true"); else field.removeAttribute("aria-invalid");
    if (holder) holder.classList.toggle("s-field--error", !!why);
    if (words) { words.textContent = why || ""; out.hidden = !why; }
  }
  function all(selector, within) { return Array.prototype.slice.call(within.querySelectorAll(selector)); }
  function code(box) { return box.querySelector('.s-field input:not([type="radio"])'); }
  doc.addEventListener("change", function (event) {
    var el = event.target, box = el.closest && el.closest(".s-colour"), field = box && code(box);
    if (!field) return;
    if (el.type === "radio") { tell(field, el.value.toUpperCase()); return; }
    if (el === field) { var hex = tidy(field.value); if (hex !== field.value && HEX.test(hex)) tell(field, hex); else check(field); }
  });
  doc.addEventListener("input", function (event) {
    var el = event.target, box = el.closest && el.closest(".s-colour");
    if (box && el === code(box) && el.getAttribute("aria-invalid") === "true") check(el);
  });
  function start() {
    all(".s-colour", doc).forEach(function (box) { var field = code(box); if (field && field.value) check(field); });
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start); else start();
}(globalThis));
