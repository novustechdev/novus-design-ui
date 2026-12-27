/* The checker. It reads stylesheets, markup and scripts, and says what is not in the kit, with what to write instead.
   Everything it knows comes from design.json, so it cannot know a class the kit does not have. */
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { dirname, join, extname, basename, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";
import "../colour.js";
import { VOID, tags, listOf, parse, elements, textOf, has, up, budget, keptFor, rose, KINDS } from "./budget.mjs";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const design = JSON.parse(readFileSync(join(ROOT, "design.json"), "utf8"));
const CLASSES = new Set([...design.classes]), ICONS = new Set(design.icons.map(i => i.name)), ATTRS = new Set(design.attributes);
const TOKENS = new Set([...design.tokens.map(t => t.name), ...design.variables]);
const OWN = new Set(["tokens.css", "components.css", "patterns.css", "public.css", "documents.css", "kit.css", "kit.js", "kit.min.js", "charts.js", "tables.js", "colour.js", "fields.js", "filters.js", "lines.js"]);

/* ---- Names that are gone, and what to write now: from 1.1 to 1.3, and from the 0.x package. */
/* Names that still draw in this middle version and go in the next (GOVERNANCE): check says what replaces them. */
const LEAVING = { "s-ws": "the person menu's s-menu-ws (M25); s-ws goes in 1.16", "s-ws-btn": "the person's button, s-who, names the workspace in s-who-w (M25); s-ws-btn goes in 1.16",
  "s-ws-pop": "the workspace rows in the person menu, s-menu-ws (M25); s-ws-pop goes in 1.16", "s-ws-n": "s-who-w in the person's button (M25); s-ws-n goes in 1.16", "s-ws-ch": "nothing: the person's button has its own chevron (M25); s-ws-ch goes in 1.16" };
const GONE = { "s-note": "s-callout", "s-kpi": "s-figure", "s-formsteps": "s-index", "s-btn2": "s-btn3", "s-btn--ghost": "s-btn3", "s-card-toolbar": "s-toolbar", "s-table": "s-tbl", "s-lock": "s-logo", "s-pill": "s-tag" };
const OLD = { "vdialog": "s-dialog", "modal-close": "s-icbtn", "vlogo": "s-logo", "vmark": "s-logo-m", "btn--primary": "s-btn", "btn--secondary": "s-btn s-btn3", "btn--ghost": "s-btn s-btn3", "btn--danger": "s-btn s-btn--danger", "btn--sm": "nothing: it is small by itself in a table",
  "linkbtn": "s-add, or a link", "field__help": "s-hint", "field__error": "s-field__error", "selectwrap": "s-select", "pwtoggle": "s-signin-eye", "pwgroup": "s-signin-pw", "cardhead": "a header in s-card", "card--flush": "s-card", "pagehead": "s-pg-head", "tablewrap": "s-scroll", "table--stack": "s-tbl",
  "cell-stack": "s-rows-t and s-rows-s", "listfooter": "s-listfoot", "paginator": "s-pager", "filterbar": "s-filterbar", "filterchip": "s-chip", "filtermenu": "s-fsel", "emptystate": "s-empty", "statgrid": "s-figures", "authsplit": "s-signin", "authbrand": "s-hero", "authcard": "s-signin-card",
  "appbar": "s-hdr", "adminnav": "s-nav", "navgroup": "s-navgroup", "navlink": "s-navlink", "userdd": "s-menu-pop", "themetoggle": "data-theme-set", "novus-app-switcher": "s-apps" };

/* ---- Reading. */
const blank = m => m.replace(/[^\n]/g, " ");
const lineOf = (text, at) => { let n = 1; for (let i = text.indexOf("\n"); i > -1 && i < at; i = text.indexOf("\n", i + 1)) n++; return n; };
function far(a, b) {
  const row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { let last = row[0]; row[0] = i; for (let j = 1; j <= b.length; j++) { const keep = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, last + (a[i - 1] !== b[j - 1])); last = keep; } }
  return row[b.length];
}
export function near(word, names) {
  let best = null, least = Math.max(2, Math.floor(word.length / 3));
  for (const n of names) { const d = n.startsWith(word) || word.startsWith(n) ? Math.min(2, Math.abs(n.length - word.length)) : far(word, n); if (d <= least && (!best || d < far(word, best))) { best = n; least = d; } }
  return best;
}

/* What people call a class that this kit calls something else. The names of other kits come from the guide. */
const CALLED = { button: "s-btn", "btn-primary": "s-btn", "button-primary": "s-btn", "btn--primary": "s-btn", "btn-secondary": "s-btn s-btn3", "button-secondary": "s-btn s-btn3", "btn--secondary": "s-btn s-btn3", "btn--outline": "s-btn s-btn3", "btn-danger": "s-btn s-btn--danger", container: "s-view", page: "s-view", content: "s-main", main: "s-main",
  row: "s-cluster", flex: "s-cluster", inline: "s-cluster", actions: "s-cluster", "button-group": "s-cluster", col: "s-grid", columns: "s-grid", heading: "s-h1", title: "s-h1", "page-title": "s-h1", "page-header": "s-pg-head", header: "s-hdr", text: "no class: text needs none", icon: "ico", link: "no class: a link is an a", textarea: "s-input", label: "no class: label inside s-field",
  error: "s-field__error under a field, or s-err for a page", success: "s-tag s-tag--good", warning: "s-tag s-tag--wait", status: "s-tag", wrapper: "s-stack", section: "s-card", "card-header": "a header with s-card-head", "card-footer": "a footer in s-card", "card-title": "an h2 in s-card-head", form: "s-form", "form-group": "s-field", "form-row": "s-pair", help: "s-hint", muted: "s-muted", "table-wrap": "s-scroll", "tbl-wrap": "s-scroll", sidebar: "s-nav", "nav-item": "s-navlink", "nav-link": "s-navlink" };
function meant(word) {
  const w = word.replace(/^s-/, "").toLowerCase(); if (CALLED[w]) return CALLED[w];
  const name = design.aliases[w.replace(/-/g, " ")] || design.aliases[w.split("-")[0]], c = name && design.components.find(x => name.startsWith(x.name));
  return c ? `${c.classes[0] || ""}: it is called ${c.name} here. show "${c.name}" has the markup` : null;
}

/* ---- 1. Stylesheets. */
const NAMED = /(?<![\w(-])(black|white|red|green|blue|gray|grey|silver|maroon|purple|fuchsia|lime|olive|yellow|navy|teal|aqua|orange|pink|brown|gold|indigo|violet|cyan|magenta|beige|tan|coral|salmon|crimson|khaki|lavender|ivory|azure|darkgr[ae]y|lightgr[ae]y|whitesmoke|gainsboro|snow|linen|tomato|orchid|plum|turquoise)(?![\w-])/;
const COLOURED = /^(?:color|background(?:-color|-image)?|border(?:-[\w-]+)?|outline(?:-color)?|fill|stroke|box-shadow|text-shadow|text-decoration(?:-color)?|caret-color|accent-color|column-rule(?:-color)?|scrollbar-color|--[\w-]+)$/;
function parts(value) {
  const out = []; let depth = 0, cur = "";
  for (const c of value) { if (c === "(") depth++; if (c === ")") depth--; if (/\s/.test(c) && !depth) { if (cur) out.push(cur); cur = ""; } else cur += c; }
  return cur ? [...out, cur] : out;
}
export function checkDeclaration(name, value, selector, known) {
  const hits = [], low = value.toLowerCase().replace(/\s*!important$/, ""), words = parts(low), say = (code, what, fix) => hits.push({ code, what, fix, sample: `${name}: ${value.slice(0, 60)}` });
  if (/^margin(-[\w-]+)?$/.test(name) && words.some(w => !["0", "auto", "0px", "inherit", "unset", "initial"].includes(w) && !/^(-|calc\(-|calc\(0)/.test(w))) say("L2", "an outer margin", "let the parent set the gap: s-stack, s-cluster, s-form");
  if (/^(row-|column-|grid-|grid-row-|grid-column-)?gap$/.test(name)) {
    if (words.some(w => /^var\(--(space|nt)-/.test(w))) say("L1", "a gap from the spacing scale", "one of --gap-join, --gap-tight, --gap-peer, --gap-field, --gap-group");
    else if (words.some(w => !(/^var\(--gap/.test(w) || ["0", "1px", "2px", "normal", "inherit"].includes(w)))) say("L1", "a gap off the five", "one of --gap-join, --gap-tight, --gap-peer, --gap-field, --gap-group");
  }
  if (/^padding(-[\w-]+)?$/.test(name)) {
    if (words.some(w => /^var\(--space-/.test(w))) say("L11", "a padding from the spacing scale", "one of --pad-list, --pad-cell, --pad-panel, --pad-section, --pad-dialog");
    else if (words.some(w => /^-?[\d.]+(px|rem|em)$/.test(w) && !/^(0(px|rem|em)?|[12]px)$/.test(w))) say("L11", "a padding of its own", "one of --pad-list, --pad-cell, --pad-panel, --pad-section, --pad-dialog");
  }
  if (/^border(-[a-z]+)*-radius$/.test(name) && words.some(w => !/^(var\(--radius-[\w-]+\)|0(px)?|50%|inherit|\/)$/.test(w))) say("E3", "a corner of its own", "--radius-sm, --radius-md, --radius-lg or --radius-pill");
  if (name === "box-shadow" && !/^(none|inherit)$|inset/.test(low) && !/^(var\(--(shadow|focus|field|halo|lift|error)[\w-]*\)[\s,]*)+$/.test(low)) say("E4", "a shadow of its own", "--shadow-1, --shadow-2 or --shadow-3");
  if (name === "box-shadow" && /inset\s+-?([2-9]|\d{2,})(\.\d+)?px\s+0(px)?\s+0/.test(low)) say("E2", "a stripe down one side", "a word in a tag");
  if (name === "z-index" && /^\d+$/.test(low) && +low > 1) say("E6", "a layer of its own", "--z-pop, --z-menu and the others");
  if (/^border-(left|right|inline-start|inline-end)(-width)?$/.test(name) && /(?<![\d.])([2-9]|\d{2,})(\.\d+)?px|var\(--space-/.test(low)) say("E2", "a stripe down one side", "a word in a tag");
  else if (/^border(-(top|bottom|block|inline)(-start|-end)?)?(-width)?$/.test(name) && /(?<![\w.-])([3-9]|\d{2,})(\.\d+)?px/.test(low)) say("E1", "a line thicker than the three", "--line, --line-firm or --line-focus");
  if (name === "text-transform" && /uppercase|capitalize/.test(low) && !/::first-letter/.test(selector)) say("C4", "words set in capitals", "sentence case");
  if (/^font-variant/.test(name) && /small-caps/.test(low)) say("C4", "words set in small capitals", "sentence case");
  if (name === "font-size" && !/^(var\(--(text|nt-text|s-pub|d)-[\w-]+\)|inherit)$/.test(low)) say("C1", "a font size of its own", "--text-xs to --text-3xl");
  if (name === "font" && /(?<![\w-])[\d.]+(px|rem|em|pt|%)/.test(low)) say("C1", "a font size of its own", "--text-xs to --text-3xl");
  if (name === "font-family" && !/^(var\(|inherit)/.test(low)) say("C1", "a typeface of its own", "--font-sans or --font-mono");
  if (/^(transition|animation)(-duration)?$/.test(name) && /(?<![\w-])\d*\.?\d+m?s\b/.test(low) && !/\b(0s|0ms)\b/.test(low)) say("V2", "a length of its own", "--dur-fast, --dur or --dur-slow");
  if (COLOURED.test(name)) {
    if (/(?<![\w-])#[0-9a-f]{3,8}\b|%23[0-9a-f]{3,8}\b/.test(low) || (/\b(rgba?|hsla?|oklch|oklab|lab|lch|hwb|color)\(/.test(low) && !name.startsWith("--"))) say("C1", "a colour of its own", "a role, such as --surface, --text-secondary, --accent or --danger-subtle");
    else if (!name.startsWith("--") && !low.includes("url(") && NAMED.test(low)) say("C1", "a named colour", "a role from tokens.css");
  }
  if (/var\(--(blue|green|amber|red|indigo|orange|neutral)-\d+\)/.test(low)) say("C1", "a step of a ramp", "a role, such as --accent or --success-text");
  if (/url\(\s*["']?(https?:)?\/\//.test(low)) say("C10", "a file from another host", "serve it from the product");
  if (/gradient\(/.test(low) && /^background/.test(name)) say("E5", "a gradient", "a plain ground: --surface or --bg-muted");
  for (const m of value.matchAll(/var\((--[\w-]+)/g)) if (!known.has(m[1])) { const n = near(m[1], design.tokens.map(t => t.name)); say("C1", `${m[1]} is not a token`, n ? `did you mean ${n}?` : "look in design.json, tokens"); }
  if (value.includes("--control-edge") && !/checkbox|radio|s-box|s-dot-i|s-switch|s-range/.test(selector)) say("F1", "the firm edge on something that is not a checkbox, a radio button or a switch", "--field-edge");
  if (/carlito|--doc-[\w-]+|--logo-[\w-]+/.test(low)) say("OLD", "from the 0.x design", "the 1.x tokens");
  return hits;
}
function checkCss(raw, known) {
  const text = raw.replace(/\/\*[\s\S]*?\*\//g, blank), hits = [], mine = new Set();
  for (const m of text.matchAll(/([^{};]*)\{([^{}]*)\}/g)) {
    const selector = m[1].trim(), start = m.index + m[0].indexOf("{") + 1;
    if (/^@(?!font-face)/.test(selector) || /^(from|to|\d+%)/.test(selector)) continue;
    for (const item of selector.split(",")) {
      const one = item.trim().match(/^\.(s-[\w-]+)(?::{1,2}[\w-]+(\([^)]*\))?|\[[^\]]*\]|\.is-[\w-]+)*$/);
      if (one && CLASSES.has(one[1])) hits.push({ at: start, code: "C1", what: "a component of the kit written again", fix: "use it as it is, or make a class with your own prefix", sample: item.trim() });
      for (const m of item.matchAll(/\.(s-[a-z][\w-]*)/g)) if (!CLASSES.has(m[1]) && !GONE[m[1]] && !mine.has(m[1])) { mine.add(m[1]); hits.push({ at: start, code: "T6", what: "a class of your own with the kit's prefix", fix: "two or three letters of the product's name, such as nb-" + m[1].slice(2), sample: "." + m[1] }); }
      for (const [old, now] of Object.entries({ ...GONE, ...OLD })) if (new RegExp(`\\.${old}(?![\\w-])`).test(item)) hits.push({ at: start, code: "OLD", what: `${old} is gone`, fix: now, sample: item.trim() });
    }
    let at = start;
    for (const part of m[2].split(";")) { const c = part.indexOf(":"); if (c > 0) for (const h of checkDeclaration(part.slice(0, c).trim().toLowerCase(), part.slice(c + 1).trim(), selector, known)) hits.push({ ...h, at: at + part.length - part.trimStart().length }); at += part.length + 1; }
  }
  return hits;
}

/* ---- 2. Markup, in pages and in scripts. */
/* The tag walk and the page's tree are in budget.mjs, which counts what a page holds (R2). */
function checkMarkup(text, path, known) {
  const hits = [], page = /\.html?$/.test(path), add = (at, code, what, fix, sample) => hits.push({ at, code, what, fix, sample });
  const unknown = (word, at) => {
    if (!/^s-[a-z][\w-]*$/i.test(word) || /-$/.test(word)) return;
    if (GONE[word]) return add(at, "OLD", `${word} is gone`, GONE[word], word);
    if (LEAVING[word]) return add(at, "OLD", `${word} is leaving`, LEAVING[word], word);
    if (known.has("." + word) || CLASSES.has(word)) return;
    const m = meant(word), n = !m && near(word, CLASSES); add(at, "C1", `${word} is not a class of the kit`, m || (n ? `did you mean ${n}?` : `there is none. Run find "${word.replace(/^s-/, "").replace(/-/g, " ")}"`), word);
  };
  // A document is not a screen: its pages are not the kinds of R1.
  const stack = [], ids = new Map(), labels = new Set(), need = [], places = new Set(), pub = /\bs-pub\b/.test(text), doc = /documents\.css|class="[^"]*\bdoc-/.test(text); let h1 = 0, solid = [], tabs = [], whole = false;
  for (const t of tags(text)) {
    if (t.close) { const i = stack.map(x => x.tag).lastIndexOf(t.tag); if (i > -1) stack.length = i; continue; }
    const a = t.attrs, cls = listOf(a.class ?? a.className ?? a[":class"]), has = c => cls.includes(c), inside = c => stack.some(x => x.cls.includes(c)), named = a["aria-label"] !== undefined || a["aria-labelledby"] !== undefined || a[":aria-label"] !== undefined;
    for (const c of cls) { unknown(c, t.at); if (OLD[c]) add(t.at, "OLD", `${c} is from the 0.x design`, OLD[c], c); }
    const rest = text.slice(t.end, t.end + 900), body = t.self ? "" : rest.split(new RegExp(`</${t.tag}>`))[0], words = body.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, "").trim();
    const holder = [...stack].reverse().find(x => x.cls.some(c => CLASSES.has(c)));
    if (a.style !== undefined && page || /^\{\{/.test(a.style || "")) {
      const bad = (a.style.startsWith("{") ? a.style.replace(/[{}]/g, "").split(",") : a.style.split(";")).map(x => x.trim()).filter(x => x && !/^["']?--/.test(x) && x.includes(":"));
      if (bad.length) add(t.at, "C1", "a style written on an element", "a class of the kit, or your own stylesheet. Only a --value may stand here", bad[0].slice(0, 50));
    }
    if (a.href && /icons\.svg#/.test(a.href)) { const icon = a.href.split("#")[1]; if (/^[a-z][a-z0-9-]*$/.test(icon) && !ICONS.has(icon)) { const n = near(icon, ICONS); add(t.at, "I1", `there is no icon called ${icon}`, n ? `did you mean ${n}? Or run find ${icon}` : `run find ${icon}`, icon); } }
    for (const k of ["src", "href"]) if (/^(https?:)?\/\//.test(a[k] || "") && ["link", "script", "img", "iframe", "source"].includes(t.tag) && !/canonical|alternate/.test(a.rel || "")) add(t.at, "C10", "a file from another host", "serve it from the product", a[k].slice(0, 60));
    if (t.tag === "button" && !cls.length && !a[":class"] && !(holder && holder.cls.some(c => (design.bare.button || []).includes(c))) && !/role|class/.test(Object.keys(a).join())) add(t.at, "C2", "a button without a class of the kit", "s-btn s-btn3, or s-icbtn for an icon alone", text.slice(t.at, t.at + 50));
    if (t.tag === "button" && a.type === undefined && page && stack.some(x => x.tag === "form")) add(t.at, "F9", "a button in a form without a type", 'type="button", or type="submit" on the one that sends', words.slice(0, 40));
    if (t.tag === "select" && !has("s-select") && !(holder && /s-(ctl|cb|filterbar)/.test(holder.cls.join(" ")))) add(t.at, "C10", "a dropdown with the browser's look", "s-select", "select");
    // What the kit cannot draw in its own look is not used (C10).
    if (t.tag === "input" && /^(date|time|datetime-local|month|week)$/.test(a.type || "")) add(t.at, "C10", "the browser's own date or time picker", "a Date (s-date) that can be typed, or a short format field. Run show date", `type="${a.type}"`);
    if (t.tag === "datalist") add(t.at, "C10", "a list the browser draws", "a combobox (s-combo)", "datalist");
    if (t.tag === "input" && a.type === "file" && !inside("s-file") && !inside("s-drop") && !has("s-sr")) add(t.at, "C10", "a file field with the browser's button and words", "s-file, or s-drop for many files", 'type="file"');
    if (t.tag === "table" && !cls.length && !holder?.cls.includes("s-scroll")) add(t.at, "C1", "a table without the kit's class", "s-tbl inside s-scroll", "table");
    if (["input", "textarea"].includes(t.tag) && !/^(hidden|checkbox|radio|file|range|submit|button|color)$/.test(a.type || "") && !has("s-input") && !cls.length && !a[":class"] && !(holder && holder.cls.some(c => (design.bare[t.tag] || []).includes(c)))) add(t.at, "F1", "a field with the browser's look", "s-input, or inside s-ctl", `${t.tag} ${a.name || a.id || ""}`);
    if ((t.tag === "button" || t.tag === "a") && !t.self && body && !words && !named && a.title === undefined && !/\{|\$\{/.test(body.replace(/<svg[\s\S]*?<\/svg>/g, ""))) add(t.at, "Y2", "a button or link with no name", "an aria-label that says what it does", text.slice(t.at, t.at + 60));
    // Links (M21 to M23): words that say where it goes, a new tab only to leave, and a link where a place opens.
    if (t.tag === "a" && /^(click here|here|more|read more|learn more|see more|this link|link)$/i.test(words)) add(t.at, "M23", "a link that does not say where it goes", "the name of the page or the thing it opens", words);
    else if (t.tag === "a" && /^https?:\/\/\S+$/.test(words)) add(t.at, "M23", "a bare address as a link's words", "the name of the site or the page", words.slice(0, 60));
    if (t.tag === "a" && a.target === "_blank" && a.href !== undefined && !/^(https?:|mailto:|tel:|\{|\$)/.test(a.href) && !/\.(pdf|csv|xlsx?|docx?|pptx?|png|jpe?g|svg|txt|zip)([?#]|$)/i.test(a.href)) add(t.at, "M22", "a link inside the product that opens a new tab", "leave target out: people open a new tab themselves", a.href);
    else if (t.tag === "a" && a.target === "_blank" && !/external/.test(body)) add(t.at, "M22", "a link that opens a new tab without saying so", 'the external icon after its words, and "(opens a new tab)" in s-sr', a.href || words.slice(0, 40));
    // A public page's body links to each place once; the header, the foot and a nav may repeat it (Q23). A part of the same page is not a place.
    if (pub && t.tag === "a" && a.href && !/^#|[{$]/.test(a.href) && !stack.some(x => ["header", "footer", "nav"].includes(x.tag)) && !inside("s-pub-hdr") && !inside("s-pub-foot")) {
      const place = a.href.trim().replace(/^\.\//, "").replace(/(^|\/)index\.html?(?=$|[?#])/, "$1");
      if (places.has(place)) add(t.at, "Q23", `a second way to ${a.href} in the body of a public page`, "one link or button to each place: take this one out, or send it somewhere else. The header, the foot and a nav may repeat it", a.href.slice(0, 60)); else places.add(place);
    }
    // The menu's colour and the cover's light are chosen from short lists (T10, T11).
    if (a["data-menu"] !== undefined && !["navy", "deep", "white", "pale"].includes(a["data-menu"])) add(t.at, "T10", `a menu colour the kit does not have: ${a["data-menu"]}`, 'data-menu="deep", "white" or "pale" on <html>, or nothing for navy', "data-menu");
    // A page says its kind with one of seven words, on s-view or main, or not at all (R1). A value a template fills is its own, and a
    // data-page anywhere else, such as a pager's button, is not the page's.
    if (a["data-page"] !== undefined && (has("s-view") || t.tag === "main") && !doc && !/[{$@]|<%/.test(a["data-page"]) && !KINDS.includes(a["data-page"])) add(t.at, "R1", `a kind of page the kit does not have: ${a["data-page"] || "nothing"}`, "data-page on s-view: list, record, decision, dashboard, form, settings or sign-in", `data-page="${a["data-page"]}"`);
    if (a["data-light"] !== undefined && !["blue", "orange", "gold", "green", "white"].includes(a["data-light"])) add(t.at, "T11", `a cover light the kit does not have: ${a["data-light"]}`, 'data-light="orange", "gold", "green" or "white" on <html>, or nothing for light blue', "data-light");
    if (["div", "span", "li", "td", "p", "section", "article", "img"].includes(t.tag) && Object.keys(a).some(k => /^(onclick|onClick|@click|v-on:click)$/.test(k)) && a.role === undefined && a.tabindex === undefined && a.tabIndex === undefined) add(t.at, "M21", `a press on a ${t.tag} that neither the keyboard nor a new tab can reach`, "a link if it goes somewhere, a button if it does something", "<" + t.tag + ">");
    // The logo is the file as it is drawn, with Technologies under the word (D6).
    if (t.tag === "img" && /novus-wordmark-(colour|white)\.png/.test(a.src || "") && /class="d-|d-slide|d-cover|d-sheet/.test(text)) add(t.at, "D6", "the word alone as the logo of a document", "novus-logo-colour.png on white, novus-logo-white.png on navy", a.src);
    if (t.tag === "img" && a.alt === undefined && a[":alt"] === undefined) add(t.at, "Y5", "a picture without alt", 'alt="what it shows", or alt="" if it only decorates', a.src);
    if (t.tag === "iframe" && a.title === undefined) add(t.at, "Y2", "a frame without a title", "title", a.src);
    if (page) {
      if (t.tag === "html") { whole = true; if (!a.lang) add(t.at, "Y6", "the page does not say its language", 'lang="en"', "<html>"); }
      if (a.id && !/[{$]/.test(a.id)) { if (ids.has(a.id)) add(t.at, "Y2", `two things are called ${a.id}`, "an id is used once on a page", a.id); ids.set(a.id, t.at); }
      if (t.tag === "label" && a.for) labels.add(a.for);
      if (["input", "select", "textarea"].includes(t.tag) && !/^(hidden|submit|button)$/.test(a.type || "") && !named && !stack.some(x => x.tag === "label")) need.push([t.at, a.id, a.name]);
      if (t.tag === "h1") h1++;
      const over = stack.some(x => x.tag === "dialog" || x.cls.some(c => /^s-(drawer|dialog|signin|savebar|chat)/.test(c)));
      if (has("s-btn") && !has("s-btn3") && !has("s-btn--ai") && !over && !inside("s-btns")) solid.push([t.at, words]);
      if (has("s-tabs-list") && !over) tabs.push(t.at);
      if (has("s-card") && inside("s-card")) add(t.at, "E5", "a section inside a section", "a heading and space inside the one section, s-group", "s-card in s-card");
      if (has("s-navsub") && inside("s-navsub")) add(t.at, "M1", "a third level in the menu", "tabs on the page", "s-navsub in s-navsub");
      if (t.tag === "dialog" && !named && !/<h[1-3]/.test(rest)) add(t.at, "Y2", "a dialog without a title", "an h2, or aria-label", "dialog");
      if (t.tag === "td" && stack.some(x => x.tag === "table" && x.cls.includes("s-tbl")) && stack.some(x => x.tag === "tbody") && a["data-label"] === undefined && !a.colspan && !has("s-sel") && !has("s-end")) { const row = stack[stack.length - 1]; if (row.cells) add(t.at, "Y7", "a cell that has no name on a phone", 'data-label="the column\'s head"', words.slice(0, 40)); }
      if (t.tag === "td" || t.tag === "th") { const row = stack[stack.length - 1]; if (row) row.cells = (row.cells || 0) + (has("s-sel") ? 0 : 1); }
      for (const k of Object.keys(a)) if (/^data-/.test(k) && inside("s-app") && !ATTRS.has(k) && near(k, ATTRS) && far(k, near(k, ATTRS)) === 1) add(t.at, "C1", `${k} is not read by the kit`, `did you mean ${near(k, ATTRS)}?`, k);
    }
    if (!VOID.has(t.tag) && !t.self) stack.push({ tag: t.tag, cls });
  }
  if (page) {
    for (const [at, id, name] of need) if (!id || !labels.has(id)) add(at, "F4", "a field without a label", 'a <label for="..."> above it', name || id || "field");
    // A page that a script fills has its title in the script.
    if (whole && h1 !== 1 && !/\{\{main\}\}/.test(text) && /<main\b|class="[^"]*\bs-(view|signin|pub|pg-head)/.test(text)) add(0, "C5", `${h1} main titles on the page`, "one h1", "h1");
    // A whole page says what it is before anything is drawn (N9).
    if (whole && !/<title[\s>]/i.test(text)) add(0, "N9", "a page without a title", "<title>The page - The product</title>", "<title>");
    if (whole && !/name=["']viewport["']/i.test(text)) add(0, "N9", "a page without a viewport", '<meta name="viewport" content="width=device-width, initial-scale=1">', "viewport");
    if (solid.length > 1) for (const [at, words] of solid.slice(1)) add(at, "C2", "a second solid button on the page", "add s-btn3: solid is for the one thing the page is for", words.slice(0, 40));
    if (tabs.length > 1) add(tabs[1], "M20", "a second row of tabs on the page", "one row of six at most: join them, or make one a page of its own", "s-tabs-list");
    // A filter bar that narrows the page, a search in a long Views menu and filter cards need their optional script on a page that
    // loads the kit's (N3).
    const sift = text.search(/\bdata-(sift=|find\b|filter-for=)/), said = sift < 0 ? "" : text.slice(sift + 5).startsWith("find") ? "data-find" : text.slice(sift + 5).startsWith("filter") ? "data-filter-for" : "data-sift";
    const what = { "data-find": "a search in a menu", "data-filter-for": "filter cards", "data-sift": "a filter bar" }[said];
    if (sift > -1 && /<script[^>]*kit(\.min)?\.js/.test(text) && !/<script[^>]*filters\.js/.test(text)) add(sift, "N3", `${what} with ${said}, and no filters.js`, '<script src="/design/filters.js" defer></script> after kit.min.js', said);
  }
  if (!page) for (const m of text.matchAll(/classList\.(?:add|toggle|remove)\(([^)]*)\)|\bclass(?:Name)?\s*[:=]\s*(["'`])([^"'`]*)\2/g)) for (const w of (m[1] ? [...m[1].matchAll(/["'`]([^"'`]*)["'`]/g)].map(x => x[1]).join(" ") : m[3]).split(/\s+/)) if (!hits.some(h => h.sample === w && Math.abs(h.at - m.index) < 400)) unknown(w, m.index);
  for (const m of text.matchAll(/var\((--[a-z][\w-]*)/g)) if (!TOKENS.has(m[1]) && !known.has(m[1])) { const n = near(m[1], design.tokens.map(t => t.name)); add(m.index, "C1", `${m[1]} is not a token`, n ? `did you mean ${n}?` : "look in design.json, tokens", m[1]); }
  for (const m of text.matchAll(/Carlito|shared\/design-system\/novus|novus-design-kit\/(?:console\.css|js\/novus-[\w-]+\.js|icons\/novus-icons\.svg)/g)) add(m.index, "OLD", "from the 0.x design", "the files of novus-design-kit 1.x", m[0]);
  return hits;
}

/* ---- 3. Words (guides/WORDS.md). Data, evidence and what a person wrote are never checked: leave those files out. */
const CHARS = [[/[\u2012-\u2015]|&[mn]dash;|\\u201[2-5]/g, "W9", "a long dash", "a full stop, a comma, or \"to\" between numbers"], [/[\u2018-\u201F\u00AB\u00BB]|&[lr][ds]quo;|\\u20(?:1[89A-F])/gi, "W9", "a curly quote", "a straight one"],
  [/\u2026|&hellip;|\\u2026/g, "W9", "three dots", "nothing. In a cut identifier, three full stops"], [/[\u00B7\u2022\u25CF\u25AA]|&(?:middot|bull);|\\u(?:00b7|2022)/gi, "W9", "a dot between facts", "a comma, or two labels"],
  [/[\u2190-\u21FF\u27A1]|&[lr]arr;|\\u2(?:19[0-9a-f]|1[a-f][0-9a-f])/gi, "W9", "an arrow", "an icon, or words"], [/[\u{1F000}-\u{1FAFF}\u2600-\u27A0\u27A2-\u27BF\u2B00-\u2BFF]/gu, "W9", "an emoji or a sign", "an icon from the set"], [/[\u00A0\u2000-\u200F\u2028-\u202F\u2060\uFEFF]|&nbsp;/g, "W9", "a space that cannot be seen", "a plain space"]];
const PHRASES = [["please|kindly", "leave it out"], ["sorry|apologi[sz]e|oops|uh-oh|whoops", "say what to do"], ["invalid|illegal value", "say what to enter"], ["successfully", "leave it out"], ["utili[sz]e[sd]?|leverag(?:e|es|ing)", "use"], ["prior to", "before"], ["in order to", "to"], ["subsequently", "then"],
  ["seamless(?:ly)?|effortless(?:ly)?|cutting-edge|world-class|state-of-the-art|robust|empower(?:s|ing)?|streamlin(?:e|es|ed|ing)|elevate[sd]?|delve[sd]?|holistic|supercharge[sd]?|unlock(?:s|ing)? the", "say what it does"], ["moreover|furthermore|additionally", "start the sentence"],
  ["it is important to note(?: that)?|please note(?: that)?", "leave it out"], ["e\\.g\\.|i\\.e\\.", "for example, that is"], ["etc\\.?", "stop the list"], ["and/or", "or"], ["something went wrong|an? (?:unexpected |unknown )?error (?:has )?occurred", "say what did not happen"], ["are you sure", "ask about the act itself"], ["click here|click on|click the|click to|tap on", "choose, open or press"], ["lorem ipsum|john doe|jane doe|acme", "real words, as this product would say them"],
  ].map(([p, fix]) => [new RegExp(`(?<![\\w-])(?:${p})(?![\\w-])`, "gi"), fix]);
/* The words of a machine (W8). They are found outside data, people's own words and a model's text, as the openers are. A name,
   such as Sam Foster or Vital Supplies, is not one: foster, boast and vital are found in lower case only. */
const MACHINE = [["showcas(?:e|es|ed|ing)|enhanc(?:e|es|ing)", "say what it does"], ["foster(?:s|ed|ing)?|boast(?:s|ed|ing)?", "say what it does", "g"], ["serves as|stands as", "is"],
  ["a wide range of|a variety of", "the number, or nothing"], ["powerful|comprehensive|crucial|pivotal", "nothing"], ["vital", "nothing", "g"],
  ["it is worth noting(?: that)?", "leave it out"], ["the user(?= (?:can|will|should|must|needs)(?![\\w-]))", "the person: approver, reviewer, requester"]]
  .map(([p, fix, flags = "gi"]) => [new RegExp(`(?<![\\w-])(?:${p})(?![\\w-])`, flags), fix]);
const PLACES = [[/<h1\b[^>]*>([^<>{}$]+)<\/h1>/g, "a page title", 3, 30], [/<h2\b[^>]*>([^<>{}$]+)<\/h2>/g, "a section title", 5, 40], [/<(?:button|a)\b[^>]*class="[^"]*\bs-btn3?\b[^"]*"[^>]*>(?:<svg.*?<\/svg>)?([^<>{}$]+)</g, "a button", 4, 28],
  [/class="[^"]*\bs-navlink-t\b[^"]*"[^>]*>([^<>{}$]+)</g, "a row of the menu", 2, 18], [/class="[^"]*\bs-tag\b[^"]*"[^>]*>([^<>{}$]+)</g, "a tag", 3, 24], [/<label\b[^>]*>([^<>{}$]+)</g, "a label", 5, 40], [/<th\b(?![^>]*scope="row)[^>]*>([^<>{}$]+)<\/th>/g, "a column head", 3, 24],
  [/class="[^"]*\bs-hint\b[^"]*"[^>]*>([^<>{}$]+)</g, "a hint", 12, 90], [/class="[^"]*\bs-subtitle\b[^"]*"[^>]*>([^<>{}$]+)</g, "the line under a title", 12, 90], [/class="[^"]*\bs-toast\b[^"]*"[^>]*>([^<>{}$]+)</g, "a toast", 6, 48]];
/* Words that open a sentence are found only there, at the start of a text or after a full stop (W3, W8). */
const opens = p => new RegExp(`(?:^|[.?!]\\s+)\\s*["']?(${p})(?![\\w-])`, "gi");
const OPENERS = [[opens("there is|there are|note that"), "W3"], [opens("in summary,|in conclusion,|overall,"), "W8", "nothing: the last line is not a summary"],
  [opens("here you can|welcome to|use this page to|on this page you can|this page (?:shows|lets|helps)"), "W8", "leave it out: the page's help says it (U18)", "help"]];
/* Data, people's own words and a model's text are never checked by the rules that read sentences (W3, W9, W10). */
const DATA = n => ["td", "pre", "code"].includes(n.tag) || has(n, "s-rows", "s-activity", "s-timeline", "s-tree", "s-legend", "s-chat-q", "s-ai-prose", "s-ai-draft");
const within = (ranges, at) => ranges.some(([a, b]) => at >= a && at < b);
function checkWords(raw, path, charsOnly, tree) {
  const ext = extname(path), hits = [], add = (at, code, what, fix, sample) => hits.push({ at, code, what, fix, sample: sample.replace(/\s+/g, " ").trim().slice(0, 70) });
  let text = raw;
  if (ext === ".md") text = raw.replace(/```[\s\S]*?```|`[^`\n]*`/g, blank);
  else {
    text = raw.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|<style\b[\s\S]*?<\/style>/g, blank);
    if (ext !== ".html") text = text.replace(/(?<=[(=,:]\s*)\/(?![/*])(?:[^/\\\n[]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/[gimsuy]*(?=[\s,.);])/g, blank);
    if (ext !== ".json") text = text.replace(/(?<![:"'\w/])\/\/.*$/gm, blank);
  }
  for (const [re, code, what, fix] of CHARS) for (const m of text.matchAll(re)) add(m.index, code, what, fix, text.slice(Math.max(0, m.index - 18), m.index + 20));
  if (charsOnly || ext === ".md") return hits;
  const strings = [];
  if (ext !== ".json") { for (const m of text.matchAll(/>([^<>{}]*[A-Za-z][^<>{}]*)</g)) strings.push([m.index + 1, m[1]]); for (const m of text.matchAll(/\b(?:aria-label|title|placeholder|alt)="([^"{}$]+)"/g)) strings.push([m.index, m[1]]); }
  if (!/html?$/.test(ext)) for (const m of text.matchAll(/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'/g)) { const s = m[1] ?? m[2]; if (/[A-Za-z]{2,} [A-Za-z]{2,}/.test(s) && !/[<>={};]|^\s*\.|\/\w+\//.test(s)) strings.push([m.index + 1, s]); }
  const range = test => (tree ? elements(tree).filter(test).map(n => [n.end, n.close]) : []), data = range(DATA), help = range(n => has(n, "s-help")), empty = range(n => has(n, "s-empty"));
  for (const [at, s] of strings) {
    for (const [re, fix] of PHRASES) for (const m of s.matchAll(re)) add(at + m.index, "W8", `"${m[0]}"`, fix, s);
    if (!within(data, at)) {
      for (const [re, fix] of MACHINE) for (const m of s.matchAll(re)) add(at + m.index, "W8", `"${m[0]}"`, fix, s);
      for (const [re, code, fix, skip] of OPENERS) for (const m of s.matchAll(re)) if (!(skip && within(help, at)))
        add(at + m.index, code, code === "W3" ? `a sentence that starts "${m[1]}"` : `"${m[1]}"`, fix || (within(empty, at) ? "what will be here, and the act that fills it (W7)" : "start with the thing: 12 requests wait"), s);
      for (const m of s.matchAll(/(?<![\w-])not only(?![\w-])[^.?!]{0,200}?(?<![\w-])but also(?![\w-])/gi)) add(at + m.index, "W9", '"not only ... but also"', "say both: X and Y", s);
    }
    for (const one of sentenceList(s)) { const n = one.trim().split(/\s+/).length; if (n > 20 && !/["'`]\s*[+,;:)]|[+(]\s*["'`]/.test(one) && /[a-z] [a-z]/.test(one)) add(at, "W2", `a sentence of ${n} words`, "20 at most: make it two", one); }
    if (/(?<![\w.(])[a-z]+\(s\)(?!\w)/.test(s)) add(at, "W11", "a plural in brackets", "the number's own form: 1 request, 2 requests", s);
    if (/[a-z]!(\s|$)/.test(s)) add(at, "W9", "an exclamation mark", "a full stop, or nothing", s);
  }
  for (const [re, place, most, letters] of /documents\.css/.test(raw) ? PLACES.filter(p => !/title$/.test(p[1])) : PLACES) for (const m of text.matchAll(re)) {
    const w = m[1].trim().replace(/\s+/g, " "), message = place === "a page title" && text.slice(Math.max(0, m.index - 400), m.index).includes("s-empty");
    const public_ = /s-pub-/.test(raw); if (public_ && /title$/.test(place)) continue;
    if (!w.includes(" + ") && (w.split(" ").length > (message ? 7 : most) || w.length > (message ? 48 : letters))) add(m.index, "W2", `${place} of ${w.split(" ").length} words`, `${message ? 7 : most} at most`, w);
  }
  return hits;
}

/* ---- 4. What the tree of the markup shows: the length of a tab, a note and a mistake (W2), steps (L8) and radio buttons (F10). */
const fixedWords = t => t.toLowerCase().replace(/[.?!\s]+$/, "").replace(/\s+/g, " ").trim();
// The words S9 fixes for sign-in, in every product, are not cut.
const S9 = new Set((design.rules.S9?.text || "").split("\n").filter(l => /^\|/.test(l)).map(l => (l.split("|")[2] || "").trim()).filter(c => c && !/^(It says|-+)$/.test(c))
  .flatMap(c => c.split(" / ")).flatMap(c => [c, ...c.split(/(?<=[.?!])\s+/)]).map(fixedWords));
const fixedS9 = t => S9.has(fixedWords(t)) || t.split(/(?<=[.?!])\s+/).every(x => S9.has(fixedWords(x)));
/* The sentences of a text. A sentence ends at a full stop, a question or an exclamation mark, before a word that starts with a capital
   or a digit, and not after a short form such as Ltd. or approx. A sentence holds two words of letters: "Reference 7f3a-21c9" is not one. */
const SHORT = /(?:^|[\s(])(?:Ltd|Inc|Co|Pte|Corp|No|vs|approx|Dr|Mr|Mrs|Ms|St|Jr)\.$/i;
export function sentenceList(t) {
  const out = []; let from = 0;
  for (const m of t.matchAll(/[.?!]\s+(?=["'(]?[A-Z0-9])/g)) { const end = m.index + 1; if (t[m.index] === "." && SHORT.test(t.slice(from, end))) continue; out.push(t.slice(from, end)); from = m.index + m[0].length; }
  out.push(t.slice(from)); return out.filter(x => x.trim());
}
export const sentences = t => sentenceList(t).filter(x => x.split(/\s+/).filter(w => /^[A-Za-z]+(?:['-][A-Za-z]+)*[,;:.?!]?$/.test(w)).length >= 2).length;
const TEXTS = [["s-card-desc", "the line under a section title", 12, 2], ["s-field__error", "a mistake under a field", 10, 2], ["s-callout-h", "the title of a note", 6, 0], ["s-callout-b", "a note", 0, 2],
  ["s-info-tip", "a tooltip", 12, 0], ["s-subtitle", "the line under a title", 0, 2], ["s-hint", "a hint", 0, 2]];
function checkTree(tree, raw) {
  const hits = [], add = (at, code, what, fix, sample) => hits.push({ at, code, what, fix, sample: sample.replace(/\s+/g, " ").trim().slice(0, 70) }), all = elements(tree);
  const words = t => t.replace(/\{\{i:[\w-]+\}\}/g, "").replace(/\s+/g, " ").trim(), skip = t => !t || /[{}$]/.test(t);
  if (!/documents\.css|\bs-pub\b/.test(raw)) for (const n of all) {
    if (up(n, p => DATA(p) || p.tag === "td" || has(p, "s-help"))) continue;
    const texts = TEXTS.filter(([c]) => has(n, c)).map(([, place, most, says]) => [place, most, says]);
    if (has(n, "s-tab")) texts.push(["a tab", 2, 0]);
    if (n.tag === "p" && !texts.length && up(n, p => p.tag === "dialog" || has(p, "s-dialog"))) texts.push(["a dialog's paragraph", 0, 2]);
    for (const [place, most, says] of texts) {
      const first = place === "a tab" && n.kids.find(k => typeof k !== "string" && k.tag === "span" && !has(k, "s-tab-n"));
      const t = words(first ? textOf(first) : n.kids.map(k => (typeof k === "string" ? k : has(k, "s-tab-n") ? "" : textOf(k))).join(""));
      if (skip(t) || fixedS9(t)) continue;
      const n1 = t.split(" ").length, n2 = says && sentences(t);
      if (most && n1 > most) add(n.at, "W2", `${place} of ${n1} words`, `${most} at most`, t);
      if (says && n2 > says) add(n.at, "W2", `${place} of ${n2} sentences`, `${says} at most`, t);
    }
  }
  for (const n of all.filter(n => n.tag === "ol" && has(n, "s-steps"))) {
    const items = n.kids.filter(k => typeof k !== "string" && k.tag === "li"), made = n.kids.some(k => typeof k === "string" && /[{}]/.test(k)) || items.some(k => Object.keys(k.attrs).some(a => /^(v-for|x-for|\*ngFor|:key|key)$/.test(a)));
    if (!made && (items.length < 3 || items.length > 8)) add(n.at, "L8", `a form with ${items.length} steps`, items.length < 3 ? "one page: steps are 3 to 8" : "3 to 8: cut what is not needed first, or one page with an index", "s-steps");
  }
  const groups = new Map();
  // A colour is chosen from swatches, which are radio buttons underneath (Choosing a control).
  for (const n of all) if (n.tag === "input" && n.attrs.type === "radio" && n.attrs.name && !/[{$]|<%/.test(n.attrs.name) && !up(n, p => has(p, "s-colour", "s-swatch"))) groups.set(n.attrs.name, [...(groups.get(n.attrs.name) || []), n]);
  for (const [name, list] of groups) if (list.length > 4) add(list[0].at, "F10", `${list.length} radio buttons`, "a dropdown, from five (Choosing a control)", `name="${name}"`);
  return hits;
}
/* A whole page that says its kind is counted (R2) and read as a whole (R4, P4, P16, M20, U25, U26). Its findings stand at the line
   of data-page, where novus-ok passes them. A document and a public page are not screens. */
function checkPage(tree, raw) {
  if (!/<html\b/i.test(raw) || /documents\.css|\bs-pub\b|class="[^"]*\bdoc-/.test(raw)) return [];
  const r = budget(tree); if (r.from !== "data-page") return [];
  return r.found.map(f => ({ ...f, at: r.at, whole: true, sample: raw.slice(f.at, raw.indexOf(">", f.at) + 1).slice(0, 60) }));
}

/* ---- Files. */
const MARKUP = new Set([".html", ".htm", ".js", ".mjs", ".ts", ".jsx", ".tsx", ".vue", ".svelte", ".razor", ".cshtml", ".astro"]), WORDS = new Set([...MARKUP, ".json", ".md", ".ftl"]);
const SKIP = /(^|[\\/])(node_modules|dist|build|\.git|vendor|fixtures|__pycache__|\.next|coverage|bin|obj)([\\/]|$)/;
function* walk(path) {
  if (!existsSync(path)) throw new Error(`There is no ${path}`);
  if (statSync(path).isFile()) { yield path; return; }
  for (const f of readdirSync(path).sort()) { const p = join(path, f); if (SKIP.test(p)) continue; if (statSync(p).isDirectory()) yield* walk(p); else if (/\.(css|scss)$/.test(f) || (WORDS.has(extname(f)) && !/\.(test|spec|min|d)\.\w+$/.test(f) && !/^(package(-lock)?|tsconfig.*|design|tokens)\.json$/.test(f))) yield p; }
}
/* A line with novus-ok in a comment is passed over. It should say why. */
export function checkText(raw, path, { known = new Set(TOKENS), only = null } = {}) {
  const ext = extname(path), hits = [], lines = raw.split("\n"), tree = MARKUP.has(ext) ? parse(raw, !/\.(m?js|ts)$/.test(ext)) : null;
  if (ext === ".css" || ext === ".scss") hits.push(...checkCss(raw, known));
  if (MARKUP.has(ext)) {
    const bare = raw.replace(/<!--[\s\S]*?-->/g, blank);
    hits.push(...checkMarkup(bare, path, known), ...checkTree(tree, raw));
    if (/\.html?$/.test(ext)) hits.push(...checkPage(tree, raw));
    for (const m of bare.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) hits.push(...checkCss(m[1], known).map(h => ({ ...h, at: h.at + m.index + m[0].indexOf(m[1]) })));
  }
  if (WORDS.has(ext)) hits.push(...checkWords(raw, path, only === "chars", tree));
  const seen = new Set();
  return hits.map(h => ({ line: lineOf(raw, h.at), code: h.code, what: h.what, fix: h.fix, sample: h.sample || "", rule: design.rules[h.code]?.title, ...(h.whole ? { whole: true } : {}), ...(h.count ? { count: h.count } : {}) }))
    .filter(h => !/(novus|text)-ok/.test(lines[h.line - 1] || "") && !(h.line > 1 && /(novus|text)-ok-next/.test(lines[h.line - 2] || "")))
    .filter(h => (only === "words" || only === "chars" ? /^W/ : only === "look" ? /^[^W]/ : /./).test(h.code))
    .filter(h => { const k = h.line + h.code + h.what + h.sample; return !seen.has(k) && seen.add(k); }).sort((a, b) => a.line - b.line);
}
export function checkPaths(paths, options = {}) {
  const files = [...new Set(paths.flatMap(p => [...walk(p)]))], known = new Set(TOKENS), out = [], budgets = new Map(); let passed = 0;
  // A product's own classes and variables are known once its stylesheets say them.
  for (const f of files) if (/\.(css|scss|vue|svelte|html)$/.test(f)) { const t = readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, ""); for (const m of t.matchAll(/(--[\w-]+)\s*:/g)) known.add(m[1]); if (/css$/.test(f)) for (const m of t.matchAll(/\.(s-[\w-]+)/g)) known.add("." + m[1]); }
  for (const f of files) if (/\.([jt]sx?|mjs|vue|svelte)$/.test(f)) for (const m of readFileSync(f, "utf8").matchAll(/["'`](--[a-z][\w-]*)["'`]/g)) known.add(m[1]);
  for (const f of files) {
    const raw = readFileSync(f, "utf8"), name = basename(f);
    // A product may have a kit.js of its own. A copy of ours says so in its first lines.
    if (OWN.has(name) && existsSync(join(ROOT, name)) && /Novus (product )?design system/.test(raw.slice(0, 400))) {
      if (squeeze(raw) !== squeeze(readFileSync(join(ROOT, name), "utf8"))) out.push({ file: f, line: 1, code: "COPY", what: `this copy of ${name} is not the kit's ${design.version}`, fix: "npx novus-design-kit init copies it again. Never edit a copy", sample: name });
      continue;
    }
    let hits = checkText(raw, f, { ...options, known });
    // A page that novus-budget.json keeps may stay over its budget while no count rises (R7). Only the findings of a count are passed
    // over: R4, P4, P16, U25, M20's segmented control and U26 are held on a kept page too.
    const keep = hits.some(h => h.count) && kept(f, budgets);
    if (keep) {
      const r = budget(raw), now = rose(r.counts, r.as, keep), line = hits.find(h => h.count).line;
      if (now === false) { hits = hits.filter(h => !h.count); passed++; }
      else if (now) hits.push({ line, code: "R7", what: `${r.kind}: ${now.now} ${now.name}, ${now.was < 0 ? `${now.most} allowed` : `${now.was} kept`}`, fix: `${now.name === "acts" ? "put it in More (P4)" : "cut in the order of R5"}, or keep it with a reason: npx novus-design-kit look --budget --write --why`, sample: "novus-budget.json", rule: design.rules.R7?.title, whole: true });
    }
    for (const h of hits) out.push({ file: f, ...h });
  }
  return { files: files.length, found: out, passed };
}
/* novus-budget.json is beside the product's code: in the folder of the file, or the nearest above it. */
function kept(file, budgets) {
  for (let dir = dirname(resolve(file)), last = ""; dir !== last; last = dir, dir = dirname(dir)) {
    if (!budgets.has(dir)) budgets.set(dir, existsSync(join(dir, "novus-budget.json")) ? (() => { try { return JSON.parse(readFileSync(join(dir, "novus-budget.json"), "utf8")); } catch { return null; } })() : undefined);
    const json = budgets.get(dir); if (json !== undefined) { const k = json && keptFor(json, relative(dir, resolve(file))); return k && k.length ? k : null; }
    if (existsSync(join(dir, ".git"))) return null;
  }
  return null;
}
const squeeze = t => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, "");

/* ---- Contrast. */
/* The pairs and the arithmetic are in colour.js, which the Colour field on a page runs too. */
const COLOUR = globalThis.NovusColour;
export const ratio = COLOUR.ratio, PAIRS = COLOUR.PAIRS;
export const token = (t, theme) => (x => x && (x[theme] ?? x.value))(design.tokens.find(x => x.name === "--" + t));
export function contrast(over = {}) { return COLOUR.contrast((t, theme) => over[theme]?.["--" + t] ?? token(t, theme)); }
