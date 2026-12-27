/* Opens a page in the Chrome, Chromium or Edge that is on the machine, takes its picture in light and dark at 1440 and 390 px, and measures what a
   checker of code cannot see: what the page holds for its kind, with every tab pressed, its length, its first screen and its prose
   (R1 to R8, P6, W2, W13). It talks to the browser through a pipe, so nothing has to be installed. */
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { budget, capOf, COUNTED, NAME, PLACE, rose } from "./budget.mjs";
import { sentences } from "./check.mjs";

export function browserPath() {
  const own = [process.env.CHROME_PATH, process.env.CHROME_BIN].filter(Boolean), home = homedir(), cache = [process.env.PLAYWRIGHT_BROWSERS_PATH, join(home, ".cache/ms-playwright"), join(home, "Library/Caches/ms-playwright"), join(home, "AppData/Local/ms-playwright")].filter(d => d && existsSync(d));
  for (const d of cache) for (const v of readdirSync(d).filter(x => /^chromium/.test(x)).sort().reverse()) for (const p of ["chrome-headless-shell-linux64/chrome-headless-shell", "chrome-linux/headless_shell", "chrome-linux64/chrome", "chrome-linux/chrome", "chrome-headless-shell-mac-arm64/chrome-headless-shell", "chrome-mac/Chromium.app/Contents/MacOS/Chromium", "chrome-headless-shell-win64/chrome-headless-shell.exe", "chrome-win/chrome.exe"]) own.push(join(d, v, p));
  own.push("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge", "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe");
  for (const d of (process.env.PATH || "").split(process.platform === "win32" ? ";" : ":")) for (const n of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge"]) own.push(join(d, n));
  return own.find(p => existsSync(p) && statSync(p).isFile());
}
const KIND = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".json": "application/json", ".woff2": "font/woff2", ".ico": "image/x-icon", ".pdf": "application/pdf" };
/* A page that says /design/tokens.css needs the folder that holds design/ as its top. */
function topOf(file) { for (let d = dirname(file); ; d = dirname(d)) { if (existsSync(join(d, "design/tokens.css"))) return d; if (dirname(d) === d) return dirname(file); } }
async function serve(root) {
  const s = createServer((q, r) => { let p = resolve(join(root, decodeURIComponent(q.url.split("?")[0]))); if (!p.startsWith(root)) { r.writeHead(403); return r.end(); } if (existsSync(p) && statSync(p).isDirectory()) p = join(p, "index.html"); if (!existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": KIND[extname(p)] || "application/octet-stream" }); r.end(readFileSync(p)); });
  await new Promise(done => s.listen(0, "127.0.0.1", done)); return s;
}
const MEASURE = `(() => {
  const out = [], d = document.documentElement, name = e => (typeof e.className === "string" && e.className || e.tagName.toLowerCase()).slice(0, 40), words = e => (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 30);
  const main = document.querySelector(".s-main"), over = Math.max(d.scrollWidth - innerWidth, main ? main.scrollWidth - main.clientWidth : 0);
  if (over > 1) out.push("Y7 the page scrolls sideways by " + over + " px");
  const seen = e => { if (e.checkVisibility && !e.checkVisibility()) return false; const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.opacity !== "0" && !e.closest(".s-sr,.s-skip,[hidden]"); };
  const all = [...document.body.querySelectorAll("*")].filter(seen);
  for (const e of all.filter(e => !e.closest("svg") && [...e.childNodes].some(t => t.nodeType === 3 && t.textContent.trim()))) if (parseFloat(getComputedStyle(e).fontSize) < 13) out.push("C1 text of " + getComputedStyle(e).fontSize + ": " + words(e));
  if (innerWidth < 600) for (const e of all.filter(e => e.matches("button,select,.s-btn,.s-icbtn,input:not([type=checkbox]):not([type=radio]):not([type=hidden])") && !e.closest("label"))) { const r = e.getBoundingClientRect(); if (r.height < 43.5 && !e.closest(".s-tbl,.s-ctl,.s-filterbar")) out.push("Y10 " + Math.round(r.height) + " px tall on a touch screen: " + words(e)); }
  /* Things that touch: two neighbours with words, one under the other, with nothing between them and no line or ground of their own. */
  for (const e of all.filter(e => e.closest(".s-card,.s-dialog,.s-drawer,.s-record-props") && !e.parentElement.closest("table,svg,button,label,dl,.s-rows,.s-hist,.s-tree,.s-menu-pop"))) {
    const n = e.nextElementSibling; if (!n || !seen(n) || getComputedStyle(e).display.startsWith("inline") || getComputedStyle(n).position === "absolute") continue;
    const inside = (x, side) => { let r = null; for (const t of [x, ...x.querySelectorAll("*")]) if ([...t.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()) && seen(t)) { const b = t.getBoundingClientRect(); r = r === null ? b[side] : side === "bottom" ? Math.max(r, b.bottom) : Math.min(r, b.top); } return r; };
    const a = inside(e, "bottom"), b = inside(n, "top"); if (a !== null && b !== null && e.getBoundingClientRect().left < n.getBoundingClientRect().right && n.getBoundingClientRect().top >= e.getBoundingClientRect().bottom - 1 && b - a < -1) out.push("L3 these lie on each other: " + words(e).slice(-24) + " / " + words(n));
    else if (/^H[1-3]$/.test((n.matches("h1,h2,h3") ? n : n.firstElementChild || n).tagName) && b !== null && a !== null && b - a < 8 && b >= a - 1) out.push("L3 no space above: " + words(n));
  }
  for (const i of document.images) if (i.complete && !i.naturalWidth) out.push("C10 a picture does not load: " + i.getAttribute("src"));
  if (document.fonts && ![...document.fonts].some(f => /Geist/i.test(f.family) && f.status === "loaded")) out.push("C1 Geist is not loaded: fonts/ must stand beside tokens.css");
  if (!getComputedStyle(d).getPropertyValue("--surface")) out.push("C1 the kit's stylesheets are not loaded");
  return [...new Set(out)].slice(0, 20);
})()`;

/* ---- What the drawn page holds, measured where only a browser can see it (R1 to R4, R6, P6, W2, W13). It runs in the page and returns
   numbers; judge() reads them in Node. The structure is counted by budget.mjs, over the drawn page's markup, in which what is not
   drawn is marked hidden. A product may run it in its own browser tests:

     import { SIGHT, judge } from "novus-design-kit/look";
     const { kind, counts, screens, found } = judge(await page.evaluate(SIGHT));   // found: [{ code, what, fix }]
*/
function sight() {
  const H = innerHeight, W = innerWidth, d = document.documentElement;
  if (document.querySelector('link[href*="documents.css"],.s-pub') || [...document.querySelectorAll("[class]")].some(e => /(^|\s)doc-/.test(e.getAttribute("class")))) return { skip: true };
  const main = document.querySelector("main") || document.body, scroller = document.querySelector(".s-main"), view = main.querySelector(".s-view") || main;
  const AWAY = "dialog,.s-dialog,.s-drawer,.s-menu-pop,.s-more-menu,.s-help,template,[hidden],.s-toast";
  const drawn = e => !e.checkVisibility || e.checkVisibility() || getComputedStyle(e).display === "contents";
  const shown = e => { if (e.checkVisibility && !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && !e.closest(".s-sr,.s-skip"); };
  const words = t => (t || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean).length, text = e => (e ? e.textContent : "").replace(/\s+/g, " ").trim();
  const box = e => e.getBoundingClientRect(), px = n => Math.round(n);
  // The markup as drawn: a part the page does not draw is marked hidden, so the count passes over it, as it passes over [hidden].
  // live starts at <html>, so the copies start at the copy itself: copies[i] is the copy of live[i].
  const live = [...document.querySelectorAll("*")], copy = d.cloneNode(true), copies = [copy, ...copy.querySelectorAll("*")];
  live.forEach((e, i) => { if (copies[i] && main.contains(e) && e !== main && e.parentElement && !e.closest("dialog,.s-dialog,.s-drawer,.s-menu-pop,.s-more-menu,details,template,[popover],.s-filterbar,svg") && drawn(e.parentElement) && !drawn(e)) copies[i].setAttribute("hidden", ""); });
  const html = "<!doctype html>" + copy.outerHTML;
  // The parts, from the top: what a person sees as one block.
  const PART = ".s-pg-head,.s-record-head,.s-tabs,.s-figures,.s-fcards,.s-filterbar,.s-banner,.s-callout,.s-gate,.s-card,aside.s-record-props,.s-chart,table,.s-rows,.s-empty,.s-err,.s-savebar,.s-selbar,.s-pager,.s-steps,.s-index";
  const NAMES = [["s-pg-head", "title line"], ["s-record-head", "title line"], ["s-tabs", "tabs"], ["s-figures", "figures"], ["s-fcards", "filter cards"], ["s-filterbar", "filters"], ["s-banner", "banner"], ["s-callout", "note"], ["s-gate", "what it waits for"], ["s-savebar", "the bar"], ["s-selbar", "bar for ticked rows"], ["s-pager", "pages"], ["s-steps", "steps"], ["s-record-props", "facts"]];
  const nameOf = e => { const n = NAMES.find(([c]) => e.classList.contains(c)); if (n) return n[1]; const h = e.querySelector("h2,h3,legend,caption,summary"); const t = text(h) || e.getAttribute("aria-label") || ""; return t ? t.slice(0, 40) : e.tagName === "TABLE" ? "a table" : "a section"; };
  // A short table over the list, of five rows at most, is what needs attention (R2): it is named so, and its rows are not the list's.
  const tables = [...main.querySelectorAll("table")].filter(e => shown(e) && !e.closest(AWAY) && !e.closest(".s-chart")), bodyRows = t => [...t.querySelectorAll("tbody tr")].filter(shown).length;
  const attention = (view.getAttribute("data-page") || "list") === "list" && !main.querySelector(".s-record,.s-record-head") && tables.length > 1 && bodyRows(tables[0]) <= 5 ? tables[0] : null;
  const parts = [...main.querySelectorAll(PART)].filter(e => shown(e) && !e.closest(AWAY) && !e.parentElement.closest(PART)).map(e => ({ e, name: attention && e.contains(attention) ? "the needs-attention table" : nameOf(e), top: px(box(e).top), h: px(box(e).height) }));
  const total = Math.max(d.scrollHeight, scroller ? H + scroller.scrollHeight - scroller.clientHeight : 0);
  // A list: its rows, the first and how many are wholly in sight, what stands above the first, and what stands after its foot.
  const rows = [...main.querySelectorAll("table.s-tbl tbody tr,.s-rows > li")].filter(e => shown(e) && !e.closest(AWAY));
  const whole = e => { const r = box(e); return r.top >= -0.5 && r.bottom <= H + 0.5; };
  const heads = [...main.querySelectorAll(".s-card[data-kind] .s-card-head")].filter(e => shown(e) && !e.closest(AWAY));
  const first = rows[0], holder = first && parts.find(p => p.e.contains(first)), above = [];
  if (first) {
    const top = box(first).top;
    for (const p of parts) if (p !== holder && box(p.e).bottom <= top + 1) above.push({ name: p.name, h: p.h });
    if (holder) for (const [q, name] of [[".s-card-head", "section title"], [".s-filterbar", "filters"], ["thead", "the table's head"]]) { const e = holder.e.querySelector(q); if (e && shown(e) && box(e).bottom <= top + 1) above.push({ name, h: px(box(e).height) }); }
  }
  const lists = parts.filter(p => rows.some(r => p.e.contains(r))), lastList = lists[lists.length - 1];
  let foot = lastList ? parts.indexOf(lastList) : -1; if (foot > -1 && parts[foot + 1] && parts[foot + 1].e.classList.contains("s-pager")) foot++;
  const after = foot > -1 ? parts.slice(foot + 1).filter(p => !p.e.matches(".s-savebar,.s-selbar,.s-pager")).map(p => p.name) : [];
  // The first screen of a record, a decision and a dashboard.
  const one = q => [...main.querySelectorAll(q)].find(x => shown(x) && !x.closest(AWAY));
  const end = (q, name) => { const e = one(q); return e ? { name, bottom: px(box(e).bottom) } : null; };
  const sec = one(".s-card"), line = sec && [...sec.querySelectorAll("*")].find(x => !x.closest("header") && shown(x) && [...x.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()));
  const lh = line && (parseFloat(getComputedStyle(line).lineHeight) || parseFloat(getComputedStyle(line).fontSize) * 1.3);
  const bar = [...document.querySelectorAll(".s-savebar")].find(x => shown(x) && !x.closest(AWAY)), figs = [...main.querySelectorAll(".s-figures .s-figure")].filter(shown), due = rows.filter(r => r.closest("table"));
  const firstScreen = {
    record: [end(".s-h1-row .s-tag,.s-record-pills .s-tag", "the state"), end(".s-record-acts", "the acts"), end(".s-gate", "what it waits for"), end(".s-rc", "the first reason")].filter(Boolean),
    decision: [end(".s-subtitle", "who asked"), line ? { name: "the first line of " + nameOf(sec), bottom: px(box(line).top + lh) } : null].filter(Boolean),
    bar: bar ? { top: px(box(bar).top), bottom: px(box(bar).bottom) } : null,
    figure: figs.length ? { name: "the last figure", bottom: px(box(figs[figs.length - 1]).bottom) } : null,
    due: due.length ? { name: "the last row due", bottom: px(box(due[due.length - 1]).bottom) } : null
  };
  // A decision's rows of what changes past the tenth do not count in its length (R3).
  let past10 = 0; for (const tb of main.querySelectorAll("table tbody")) if (!tb.closest(AWAY)) [...tb.rows].slice(10).forEach(r => { past10 += box(r).height; });
  // A record's table of more than ten rows has Show all (R2).
  const long = [...main.querySelectorAll("table,.s-rows")].filter(e => shown(e) && !e.closest(AWAY)).map(e => { const n = e.matches("table") ? e.querySelectorAll("tbody tr").length : e.querySelectorAll(":scope > li").length, s = e.closest(".s-card") || e.parentElement; return { name: nameOf(s), n, all: [...s.querySelectorAll("a,button")].some(a => /^show all\b/i.test(text(a))) }; }).filter(x => x.n > 10 && !x.all);
  // The prose of the page: lines under titles, notes and paragraphs, in sight. Data, hints, mistakes, settings rows, the line before an act and a model's text are not prose (W2).
  const DATA = "table,.s-rows,.s-activity,.s-timeline,.s-tree,.s-legend,.s-hint,.s-field__error,.s-set-i,.s-gate,.s-savebar,.s-kv,.s-chart,[class*='s-ai-']", PROSE = ".s-subtitle,.s-card-desc,.s-callout,p";
  const prose = [...view.querySelectorAll(PROSE)].filter(e => shown(e) && !e.closest(AWAY) && !e.closest(DATA) && !e.parentElement.closest(PROSE)).map(e => {
    const s = e.closest(".s-card"), where = s ? nameOf(s) : "";
    return { name: e.classList.contains("s-subtitle") ? "the subtitle" : e.classList.contains("s-callout") ? "the note" : e.classList.contains("s-card-desc") ? "the line under " + (where || "a section title") : where || "a paragraph", words: words(e.textContent) };
  });
  let all = 0; const tw = document.createTreeWalker(view, NodeFilter.SHOW_TEXT);
  for (let t; (t = tw.nextNode());) { const p = t.parentElement; if (p && t.textContent.trim() && !p.closest(AWAY + ",script,style,svg,.s-sr") && drawn(p)) all += words(t.textContent); }
  // What a dialog says, and a tooltip, wherever they stand in the document, and a model's text (W2, W13).
  const dialogs = [...document.querySelectorAll("dialog,.s-dialog")].filter(e => !e.parentElement.closest("dialog,.s-dialog")).map(e => ({ title: text(e.querySelector("h1,h2")), ps: [...e.querySelectorAll("p")].filter(p => !p.closest(".s-field,.s-hint,.s-field__error") && !p.matches(".s-hint,.s-field__error")).map(text) }));
  const tips = [...document.querySelectorAll("[role=tooltip],.s-info-tip")].map(text).filter(Boolean);
  const ai = { prose: [...document.querySelectorAll(".s-ai-prose")].map(text), points: [...document.querySelectorAll(".s-ai-draft")].map(e => Math.max(0, ...[...e.querySelectorAll("ul,ol")].map(l => l.querySelectorAll(":scope > li").length))) };
  // One banner and one toast in sight, and no dialog that only asks to be read (U26).
  const banners = [...document.querySelectorAll(".s-banner")].filter(shown).length, toasts = [...document.querySelectorAll(".s-toast")].filter(shown).length;
  const readOnly = [...document.querySelectorAll("dialog,.s-dialog")].filter(e => !e.parentElement.closest("dialog,.s-dialog")).filter(e => {
    const foot = e.querySelector(".s-dialog-foot"), acts = foot ? [...foot.querySelectorAll(".s-btn")] : [];
    return acts.length === 1 && /^(ok|got it|close|dismiss|continue)$/i.test(text(acts[0])) && ![...e.querySelectorAll("input,select,textarea,table,ul,ol,a,img,[role=img],.s-field")].some(x => !x.closest(".s-dialog-head,.s-dialog-foot"));
  }).map(e => text(e.querySelector("h1,h2")) || "a dialog");
  // What one page owns, to find it on two (R6), and the tabs to press.
  const owns = { figures: [...main.querySelectorAll(".s-figure-k")].map(text), title: text(main.querySelector("h1")), lists: [...main.querySelectorAll(".s-card")].filter(s => shown(s) && !s.closest(AWAY) && s.querySelector("table,.s-rows")).map(nameOf) };
  const list = main.querySelector(".s-tabs-list,[role=tablist]");
  const tabs = list ? [...list.querySelectorAll(".s-tab,[role=tab]")].map(e => ({ name: text(e.querySelector("span:not(.s-tab-n)") || e), on: e.matches('[aria-current="page"],.s-tab-on,[aria-selected="true"]'), still: e.tagName === "A" && (!e.getAttribute("href") || e.href.split("#")[0] === location.href.split("#")[0]) && !e.getAttribute("aria-controls"), out: e.tagName === "A" && !!e.href && new URL(e.href).origin !== location.origin })) : [];
  return { url: location.href, W, H, app: !!document.querySelector(".s-app"), html, total: px(total), parts: parts.map(p => ({ name: p.name, h: p.h })), past10: px(past10),
    rows: { all: rows.length, attention: attention ? bodyRows(attention) : 0, first: first ? px(box(first).top) : null, seen: rows.filter(whole).length, heads: heads.filter(whole).length, above, after }, firstScreen, long, prose, words: all, dialogs, tips, ai, banners, toasts, readOnly, owns, tabs };
}
export const SIGHT = `(${sight})()`;
/* Presses the tab at an index, as a person would. */
export const PRESS = i => `(() => { const l = (document.querySelector("main") || document.body).querySelector(".s-tabs-list,[role=tablist]"), t = l && l.querySelectorAll(".s-tab,[role=tab]")[${i}]; if (!t) return false; t.click(); return true; })()`;

/* What each kind may be, in screens, at 1440 by 900 and at 390 by 844 (R3). */
export const LENGTHS = { record: [2, 3], decision: [1.5, 2], dashboard: [1.5, 3], form: [2, 3], settings: [2, 3], "sign-in": [1, 1] };
const LONGER = { record: "close it at the end (P7), or move it to a tab (R5)", settings: "close it at the end (P7), or move it to a tab (R5)", decision: "close it at the end (P7): the bar stays in sight (R5)",
  dashboard: "take out what nobody acts on, then move it to a tab or its own page (R5)", form: "cut what is not needed, then one page with an index (L8)", "sign-in": "one screen: the title, one line, the fields and the act (S6)" };
const FIRST = { record: "the first screen holds the state, what it waits for, the reasons and the acts: cut above it in the order of R5", decision: "the first screen holds who asked, why, and the bar: cut above it in the order of R5",
  dashboard: "the first screen holds the figures and the rows due today: cut above it in the order of R5" };
const screensOf = (n, most) => { const r = Math.round(n * 10) / 10; return String(r > most ? r : Math.round(n * 100) / 100); };

/* Reads what sight() measured, at the width it was measured at, and says what is over the page's kind's budget. */
export function judge(m, { kind: given } = {}) {
  if (!m || m.skip) return { skip: true, found: [] };
  const b = budget(m.html, given ? { kind: given } : {}), found = b.found.map(({ code, what, fix, count }) => ({ code, what, fix, whole: true, ...(count ? { count } : {}) })), say = (code, what, fix) => found.push({ code, what, fix });
  const { kind, as, message } = b, wide = m.W >= 600, at = `at ${m.W} by ${m.H}`;
  if (!kind && !message && m.app) say("R1", "the kind is not clear", "data-page on s-view: list, record, decision, dashboard, form, settings or sign-in");
  // R3: the length, in screens, with 0.05 of a screen allowed.
  const screens = (m.total - (as === "decision" ? m.past10 : 0)) / m.H, tallest = [...m.parts].sort((a, b) => b.h - a.h)[0];
  const most = message ? 1 : LENGTHS[as] && (as === "form" && /\bs-index\b/.test(m.html) ? [3, 5] : LENGTHS[as])[wide ? 0 : 1];
  if (most && screens > most + 0.05) say("R3", `${message ? "a page that is only a message" : PLACE[as]} ${screensOf(screens, most)} screens long ${at}${tallest ? `: ${tallest.name === "title line" ? "the title line" : tallest.name} is ${tallest.h} px` : ""}`,
    message ? "one screen: a title, one sentence and its act (W2)" : LONGER[as]);
  if (as === "list" && !message) {
    const listRows = m.rows.all - (m.rows.attention || 0);
    if (listRows > 25) say("R3", `a list that opens with ${listRows} rows`, "25 a page, the person's choice kept, and a pager (R5)");
    for (const name of m.rows.after) say("R3", `${name} stands after the list's foot`, "nothing after the foot: move it to the dashboard, or to a tab (R5)");
  }
  // P6: what the first screen holds, by kind.
  if (as === "list" && !message && m.rows.all) {
    const seen = m.rows.seen + m.rows.heads, want = Math.min(wide ? 8 : 3, m.rows.all + m.rows.heads), above = m.rows.above.map(p => `${p.name} ${p.h}`).join(", ");
    if (wide && m.rows.first > 420.5) say("P6", `the first row at ${m.rows.first} px ${at}${above ? `: ${above}` : ""}`, "420 at most: take out the line under the title, then the figures (R5)");
    else if (seen < want) say("P6", `${seen} ${seen === 1 ? "row" : "rows"} in the first screen ${at}`, wide ? `${want}: take out the line under the title, then the figures (R5)` : "3: fold the filter menus, and a small card (P14)");
  }
  const late = (list, why) => { for (const x of list) if (x && x.bottom > m.H + 0.5) say("P6", `${x.name} ends at ${x.bottom} px ${at}`, why); };
  if (as === "record" && wide) late(m.firstScreen.record, FIRST.record);
  if (as === "decision") { late(m.firstScreen.decision, FIRST.decision); const bar = m.firstScreen.bar; if (bar && (bar.top < -0.5 || bar.bottom > m.H + 0.5)) say("P6", `the bar is out of sight ${at}`, "it stays in sight: the save bar at the foot of the window (P6)"); }
  if (as === "dashboard") late(wide ? [m.firstScreen.figure, m.firstScreen.due] : [m.firstScreen.figure], FIRST.dashboard);
  // R2: a record's table of more than ten rows ends in Show all.
  if (as === "record") for (const t of m.long) say("R2", `${t.name === "a section" ? "a record table" : t.name} of ${t.n} rows with no Show all`, `ten rows, then Show all ${t.n} (R5)`);
  // W2: the page's prose, and what a dialog and a tooltip say. W13: a model's text.
  const prose = m.prose.reduce((n, p) => n + p.words, 0);
  if (kind && kind !== "sign-in" && prose > 80) {
    const by = new Map(); for (const p of m.prose) by.set(p.name, [(by.get(p.name)?.[0] || 0) + p.words, (by.get(p.name)?.[1] || 0) + 1]);
    say("W2", `${prose} words of prose: ${[...by].sort((a, b) => b[1][0] - a[1][0]).slice(0, 3).map(([name, [n, times]]) => `${times > 1 && name === "the note" ? "the notes" : name} ${n}`).join(", ")}`, "80 at most: a label and a value say most of it");
  }
  for (const dl of m.dialogs) {
    if (dl.title.split(" ").filter(Boolean).length > 6) say("W2", `the title of a dialog of ${dl.title.split(" ").length} words`, "6 at most");
    for (const p of dl.ps) if (sentences(p) > 2) say("W2", `a dialog's paragraph of ${sentences(p)} sentences`, "2 at most");
  }
  for (const t of m.tips) if (t.split(" ").length > 12) say("W2", `a tooltip of ${t.split(" ").length} words`, "12 at most");
  for (const t of m.ai.prose) if (sentences(t) > 3) say("W13", `a model's summary of ${sentences(t)} sentences`, "3 at most: cut at the end of the third, with Show all");
  for (const n of m.ai.points) if (n > 5) say("W13", `a model's list of ${n} points`, "5 at most: cut at the end of the fifth, with Show all");
  // U26: the banners and toasts in sight, which the drawn page knows better than its markup, and a dialog that only asks to be read.
  if (m.banners !== undefined) { for (let i = found.length - 1; i >= 0; i--) if (found[i].code === "U26" && / banners$/.test(found[i].what)) found.splice(i, 1); if (m.banners > 1) say("U26", `${m.banners} banners`, "one at a time: the most serious"); }
  if (m.toasts > 1) say("U26", `${m.toasts} toasts`, "one at a time: the most serious");
  for (const name of m.readOnly || []) say("U26", "a dialog that only asks to be read", "a toast, or a note on the page");
  return { kind, as, from: b.from || (message ? (/\bs-err\b/.test(m.html) ? "s-err" : "s-empty") : null), message, counts: b.counts, names: b.names, holds: b.holds, screens: Math.round(screens * 100) / 100, words: m.words, prose, owns: m.owns, url: m.url, found };
}

/* R2: a whole record holds four tables, over its tabs. The states of one look, at one width, that are a record are its tabs: each
   keeps the sum in allTables, and the first says when it is over. */
export function wholeRecord(states) {
  const out = [], most = capOf("record").allTables;
  for (const width of new Set(states.map(st => st.width))) {
    const record = states.filter(st => st.width === width && st.kind === "record"), all = record.reduce((n, st) => n + (st.counts.tables || 0), 0);
    for (const st of record) st.counts.allTables = all;
    if (all > most) { const f = { code: "R2", what: `a record with ${all} tables`, fix: `${most} at most: move the rest to Show all (R5)`, whole: true, count: "allTables" }; record[0].found.push(f); out.push([f, record[0].at]); }
  }
  return out;
}

/* ---- The browser, through a pipe. One is opened for every page that is looked at together. */
export async function openBrowser() {
  const path = browserPath(); if (!path) throw new Error("No Chrome, Chromium or Edge was found. Name one in CHROME_PATH, or open the page yourself.");
  const b = spawn(path, ["--headless=new", "--remote-debugging-pipe", "--no-first-run", "--disable-gpu", "--no-sandbox", "--hide-scrollbars", `--user-data-dir=${mkdtempSync(join(tmpdir(), "novus-look-"))}`, "about:blank"], { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });
  const waits = new Map(), events = []; let id = 0, rest = Buffer.alloc(0), gone = false;
  b.on("exit", () => { gone = true; for (const [, w] of waits) w.no(new Error("The browser stopped")); }); b.stdio[3].on("error", () => {});
  b.stdio[4].on("data", d => { rest = Buffer.concat([rest, d]); for (let i; (i = rest.indexOf(0)) > -1; rest = rest.subarray(i + 1)) { const m = JSON.parse(rest.subarray(0, i).toString()); if (m.id) { const w = waits.get(m.id); waits.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.yes(m.result); } else events.push(m); } });
  const send = (method, params = {}, sessionId) => new Promise((yes, no) => { if (gone) return no(new Error("The browser did not start")); const t = setTimeout(() => no(new Error(`The browser did not answer ${method}`)), 30000); waits.set(++id, { yes: v => { clearTimeout(t); yes(v); }, no: e => { clearTimeout(t); no(e); } }); b.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0"); });
  const close = async () => { try { await Promise.race([send("Browser.close"), sleep(1500)]); } catch { /* it is closing */ } b.kill(); };
  return { send, events, close };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* A Playwright storage state: its cookies, and what each origin keeps in localStorage, so that pages behind a sign-in can be drawn. */
function storageOf(file) {
  if (!file) return null; let s; try { s = JSON.parse(readFileSync(file, "utf8")); } catch (e) { throw new Error(`${file} is not a storage state: ${e.message}`); }
  return { cookies: (s.cookies || []).map(({ name, value, domain, path, expires, httpOnly, secure, sameSite }) => ({ name, value, domain, path, httpOnly, secure, ...(expires > 0 ? { expires } : {}), ...(sameSite ? { sameSite } : {}) })), origins: s.origins || [] };
}

export async function look(what, { widths = [1440, 390], themes = ["light", "dark"], out = null, full = true, pictures: take = true, measure = true, storage = null, browser = null } = {}) {
  let url = what, server = null, top = null;
  if (!/^https?:/.test(what)) { const [, path1, more] = what.match(/^([^?#]*)(.*)$/), file = resolve(path1); if (!existsSync(file)) throw new Error(`There is no ${path1}`); top = topOf(file); server = await serve(top); url = `http://127.0.0.1:${server.address().port}/${file.slice(top.length + 1).replaceAll("\\", "/")}${more}`; }
  const own = !browser, br = browser || await openBrowser(), { send, events } = br, state = typeof storage === "string" ? storageOf(storage) : storage;
  const pictures = [], found = new Map(), states = [], add = (f, at) => { const k = typeof f === "string" ? f : `${f.code} ${f.what}`; const was = found.get(k) || { what: k, where: [], ...(f.fix ? { fix: f.fix } : {}), ...(f.whole ? { whole: true } : {}), ...(f.code ? { code: f.code } : {}) }; was.where.push(at); found.set(k, was); };
  const loaded = async (s, from) => { for (let i = 0; i < 80 && !events.slice(from).some(e => e.method === "Page.loadEventFired" && e.sessionId === s); i++) await sleep(100); await send("Runtime.evaluate", { expression: "document.fonts.ready", awaitPromise: true }, s); await sleep(350); };
  const go = async (s, address) => { const from = events.length, went = await send("Page.navigate", { url: address }, s); if (went.errorText) throw new Error(`${address}: ${went.errorText}`); await loaded(s, from); return from; };
  const measureHere = async (s, at, tab) => {
    const got = await send("Runtime.evaluate", { expression: SIGHT, returnByValue: true }, s), m = got.result.value;
    if (got.exceptionDetails) { add(`the budget was not measured: ${(got.exceptionDetails.exception?.description || got.exceptionDetails.text).split("\n")[0]}`, at); return null; }
    const r = judge(m); if (r.skip) return null; for (const f of r.found) add(f, at + (tab ? `, the tab ${tab}` : "")); states.push({ at, tab, width: m.W, ...r }); return m; };
  // The budget is measured once, in light, at each width; dark is only looked at.
  const budgetTheme = themes.includes("light") ? "light" : themes[0];
  try {
    for (const width of widths) for (const theme of themes) {
      const { targetId } = await send("Target.createTarget", { url: "about:blank" }), { sessionId: s } = await send("Target.attachToTarget", { targetId, flatten: true }), at = `${width} ${theme}`, phone = width < 600, height = phone ? 844 : 900;
      for (const m of ["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"]) await send(m, {}, s);
      await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: phone }, s); if (phone) await send("Emulation.setTouchEmulationEnabled", { enabled: true }, s);
      await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }, { name: "prefers-reduced-motion", value: "reduce" }] }, s);
      if (state) { if (state.cookies.length) await send("Network.setCookies", { cookies: state.cookies }, s); if (state.origins.length) await send("Page.addScriptToEvaluateOnNewDocument", { source: `(() => { const o = ${JSON.stringify(state.origins)}.find(x => x.origin === location.origin); if (o) for (const i of o.localStorage || []) localStorage.setItem(i.name, i.value); })()` }, s); }
      const from = await go(s, url);
      for (const e of events.slice(from).filter(e => e.sessionId === s)) {
        if (e.method === "Runtime.exceptionThrown") add(`a script stopped: ${(e.params.exceptionDetails.exception?.description || e.params.exceptionDetails.text).split("\n")[0]}`, at);
        if (e.method === "Network.responseReceived" && e.params.response.status >= 400) add(`${e.params.response.status} for ${e.params.response.url.replace(/^https?:\/\/[^/]+/, "")}`, at);
        if (e.method === "Network.requestWillBeSent" && /^https?:/.test(e.params.request.url) && new URL(e.params.request.url).host !== new URL(url).host) add(`C10 a file from another host: ${e.params.request.url.slice(0, 80)}`, at);
      }
      for (const w of (await send("Runtime.evaluate", { expression: MEASURE, returnByValue: true }, s)).result.value || []) add(w, at);
      const counted = measure && theme === budgetTheme ? await measureHere(s, at) : null;
      if (take) {
        if (full) { const h = (await send("Runtime.evaluate", { expression: `(()=>{const m=document.querySelector(".s-main");return Math.min(4000,Math.max(document.documentElement.scrollHeight,m?innerHeight+m.scrollHeight-m.clientHeight:0))})()`, returnByValue: true }, s)).result.value; if (h > height) { await send("Emulation.setDeviceMetricsOverride", { width, height: h, deviceScaleFactor: 1, mobile: phone }, s); await sleep(200); } }
        const { data } = await send("Page.captureScreenshot", { format: "png" }, s); let file = null;
        if (out) { mkdirSync(out, { recursive: true }); if (basename(out) === ".novus-look" && !existsSync(join(out, ".gitignore"))) writeFileSync(join(out, ".gitignore"), "*\n"); /* never in a commit */ file = join(out, `${(basename(new URL(url).pathname, ".html") || "page") + (new URL(url).search + new URL(url).hash).replace(/[^\w]+/g, "-").replace(/-$/, "")}-${width}-${theme}.png`); writeFileSync(file, Buffer.from(data, "base64")); }
        pictures.push({ width, theme, file, data });
      }
      // Every tab pressed, each measured as the page it shows (R2, R3).
      if (counted) for (const [i, t] of counted.tabs.entries()) {
        if (t.on || t.still || t.out || i > 9) continue;
        await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: phone }, s); await go(s, url);
        const mark = events.length; if (!(await send("Runtime.evaluate", { expression: PRESS(i), returnByValue: true }, s)).result.value) continue;
        await sleep(300); if (events.slice(mark).some(e => e.sessionId === s && /^Page\.frame(RequestedNavigation|StartedLoading)$/.test(e.method))) await loaded(s, mark); else await sleep(200);
        await measureHere(s, at, t.name);
      }
      await send("Target.closeTarget", { targetId });
    }
  } finally { if (own) await br.close(); server?.close(); }
  for (const [f, at] of wholeRecord(states)) add(f, at);
  // An address the look served itself is named again by its file.
  const named = u => { if (!top || !u) return u; const p = new URL(u); return p.host === new URL(url).host ? join(top, decodeURIComponent(p.pathname)) + p.search : u; };
  for (const st of states) st.address = named(st.url);
  return { url, pictures, found: [...found.values()], budget: states };
}

/* ---- look --budget: every page in one browser, at both widths, held to its kind's budget, and the counts kept in novus-budget.json,
   beside the product's code (R7). A count over the budget may fall and never rise; it rises only with a reason, --why. What is not a
   count (R4, P4, P16, U25, a segmented control beside tabs, U26), lengths, the first screen and the prose are held to the budget
   itself, on a kept page too. The presses of each top task, which the product's own browser test counts and writes with --tasks, may
   fall and never rise (R8). A figure or a list title on two pages is said, for a person to decide (R6). The charts, tables, columns and
   tabs of each page, open or closed, are kept under holds: one that is on no page any more is a finding, unless --why says why (R9).

     { "look": ["public/list.html", "/requests/1062"], "origin": "http://localhost:5173",
       "pages": { "/requests/1062": { "kind": "record", "counts": { "sections": 8 }, "names": { "sections": [...] }, "why": "History moves to a tab in May" } },
       "states": { "/requests?view=empty": "/requests" },
       "tasks": { "Approve a request": { "presses": 3, "pages": 2 } },
       "holds": { "/requests": { "charts": [], "tables": ["Requests"], "columns": ["Requests: Amount"], "tabs": ["Open", "Closed"] } } }

   A file is named from the folder of novus-budget.json, an address by its path, and an address given as /path is read on --origin.
   A file's entry also keeps static, what the checker counts in the file, so the checker compares the file with the file (R7).
   states names the page a state belongs to, when a state has an address of its own: R6 reads them as one page. With
   --storage-state, a page is kept for that state's role: "/requests as approver". */
export function budgetFile(from = process.cwd()) { for (let d = resolve(from); ; d = dirname(d)) { if (existsSync(join(d, "novus-budget.json"))) return join(d, "novus-budget.json"); if (dirname(d) === d) return join(resolve(from), "novus-budget.json"); } }
const COUNT_NAMES = { sections: ["section", "sections"], tables: ["table", "tables"], charts: ["chart", "charts"], fields: ["saved field", "saved fields"], notes: ["note", "notes"], acts: ["act", "acts"], tabs: ["tab", "tabs"],
  rows: ["settings row", "settings rows"], allTables: ["table in the whole record", "tables in the whole record"] };
const named = names => Object.fromEntries(Object.entries(names || {}).filter(([k, v]) => COUNT_NAMES[k] && v.length));
const counted = (n, name) => `${n} ${COUNT_NAMES[name][n === 1 ? 0 : 1]}`;
const only = counts => Object.fromEntries(Object.entries(counts || {}).filter(([k]) => COUNT_NAMES[k]));
// The larger of two sets of counts, name by name.
const larger = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, Math.max(a[k] ?? 0, b[k] ?? 0)]));
// What is kept when --write runs: a count over the budget never rises past what was kept, unless --why says why.
const ratchet = (now, was = {}, kind, why) => { const cap = capOf(kind); return Object.fromEntries(Object.entries(now).map(([k, n]) => [k, n > Math.max(was[k] ?? -1, cap[k] ?? Infinity) && !why ? was[k] : n])); };
export async function lookBudget(addresses = [], { file = budgetFile(), write = false, why = "", storage = null, tasks = null, origin = null, out = null } = {}) {
  const dir = dirname(file), json = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {}, role = storage ? basename(storage).replace(/\.[^.]*$/, "") : null;
  const keyOf = a => { if (/^https?:/.test(a)) { const u = new URL(a); return u.pathname + u.search; } return relative(dir, resolve(a)).replaceAll("\\", "/"); };
  const base = origin || json.origin, lost = !addresses.length && (json.look || []).find(a => a.startsWith("/") && !base);
  if (lost) throw new Error(`${lost} needs the address of the product: --origin http://localhost:5173`);
  // An address written /path is on the product's origin, unless it is a file on this machine.
  const onOrigin = a => { if (!a.startsWith("/") || existsSync(a)) return a; if (!base) throw new Error(`${a} needs the address of the product: --origin http://localhost:5173`); return base.replace(/\/$/, "") + a; };
  const given = addresses.map(onOrigin), asked = given.length ? given : (json.look || []).map(a => (a.startsWith("/") ? base.replace(/\/$/, "") + a : join(dir, a)));
  if (!asked.length) throw new Error("Name the pages: npx novus-design-kit look --budget public/list.html http://localhost:5173/requests. --write keeps them in novus-budget.json");
  const pages = Object.entries(Array.isArray(json.pages) ? Object.fromEntries(json.pages.map(e => [e.page || e.file, e])) : json.pages || {}), kept = Object.fromEntries(pages);
  const br = await openBrowser(), found = [], kept1 = [], measured = [], states = [], next = { ...kept };
  // What the checker counts in a file, with no browser.
  const fileCounts = address => { if (!address || /^https?:/.test(address)) return null; const f = address.replace(/[?#].*$/, ""); try { return only(budget(readFileSync(f, "utf8")).counts); } catch { return null; } };
  try {
    for (const a of asked) {
      const r = await look(a, { widths: [1440, 390], themes: ["light"], pictures: !!out, out, storage, browser: br });
      for (const f of r.found.filter(f => !f.whole && !f.code)) found.push({ page: a, ...f });
      states.push(...r.budget.map(st => ({ page: a, ...st })));
      // Each state of the page, the page and each tab, is kept by its own address, with the larger count of the two widths. What
      // one address owns is what each of its tabs owns.
      const byKey = new Map();
      for (const st of r.budget) {
        const key = keyOf(st.address || a) + (role ? ` as ${role}` : ""), was = byKey.get(key), at = st.found.map(f => ({ ...f, at: st.at }));
        if (!was) { byKey.set(key, { ...st, key, found: at }); continue; }
        const owns = { ...was.owns, figures: [...new Set([...(was.owns?.figures || []), ...(st.owns?.figures || [])])], lists: [...new Set([...(was.owns?.lists || []), ...(st.owns?.lists || [])])] };
        byKey.set(key, { ...was, counts: larger(was.counts, st.counts), owns, message: was.message && st.message, found: [...was.found, ...at] });
      }
      for (const st of byKey.values()) {
        measured.push({ page: a, ...st });
        // Only a count may be kept over the budget (R7). The rest is held on every page.
        const over = st.found.filter(f => f.count), held = st.found.filter(f => !f.count), entry = kept[st.key], fixed = fileCounts(st.address);
        for (const f of held) found.push({ page: st.key, ...f });
        if (!over.length) { if (write) delete next[st.key]; continue; }
        const counts = only(st.counts);
        if (!entry) { if (write) { next[st.key] = { kind: st.kind, counts, ...(fixed ? { static: fixed } : {}), names: named(st.names), ...(why ? { why } : {}) }; kept1.push(...over.map(f => ({ page: st.key, ...f }))); } else for (const f of over) found.push({ page: st.key, ...f, fix: `${f.fix}. Or keep the page while it is worked on: --write` }); continue; }
        const up = rose(st.counts, st.as, [entry.counts || entry]);
        if (up) {
          const fresh = (st.names?.[up.name] || []).find(n => !(entry.names?.[up.name] || []).includes(n));
          if (!(write && why)) found.push({ page: st.key, code: "R7", what: `${st.kind}: ${counted(up.now, up.name)}, ${up.was < 0 ? `${up.most} allowed` : `${up.was} kept`}${fresh ? `: ${fresh} is new` : ""}`, fix: `${up.name === "acts" ? "put it in More (P4)" : "cut in the order of R5"}, or keep it with a reason: --write --why` });
        }
        kept1.push(...over.map(f => ({ page: st.key, ...f })));
        if (write) next[st.key] = { ...entry, kind: st.kind, counts: ratchet(counts, entry.counts || entry, st.as, why), ...(fixed ? { static: ratchet(fixed, entry.static, st.as, why) } : {}), names: named(st.names), ...(up && why ? { why } : {}) };
      }
    }
  } finally { await br.close(); }
  // R6: a figure or a list title that stands on two pages. A page is its address, once, or the page states names for it. A page that is
  // only a message owns nothing. A person decides: two pages may use one word for two things.
  const home = key => { const [k, r] = key.split(" as "), o = (json.states || {})[k]; return o ? o + (r ? ` as ${r}` : "") : key; };
  const where = new Map(), seen = new Set();
  for (const m of measured) {
    if (seen.has(m.key) || m.message) continue; seen.add(m.key);
    const page = home(m.key), own = new Set([...(m.owns?.figures || []), ...(m.owns?.lists || []), ...(m.as === "list" && m.owns?.title ? [m.owns.title] : [])]);
    for (const t of own) { const k = t.toLowerCase(), on = where.get(k) || [t]; if (!on.includes(page)) on.push(page); where.set(k, on); }
  }
  const review = [...where.values()].filter(x => x.length > 2).map(([t, ...on]) => ({ code: "R6", what: `${t} on ${on.length} pages`, fix: "one page owns it: the others show its count and a link", pages: on }));
  // R8: the presses of each top task, as the product's own test counted them.
  const nextTasks = { ...(json.tasks || {}) };
  if (tasks) for (const [task, v] of Object.entries(JSON.parse(readFileSync(tasks, "utf8")))) {
    const now = typeof v === "number" ? { presses: v } : v, was = (json.tasks || {})[task];
    for (const [k, word] of [["presses", "presses"], ["pages", "page changes"]]) if (was && typeof now[k] === "number" && typeof was[k] === "number" && now[k] > was[k] && !(write && why)) found.push({ page: tasks, code: "R8", what: `${task}: ${now[k]} ${word}, ${was[k]} kept`, fix: "the cut moved a top task: cut something else (R5)" });
    if (write) nextTasks[task] = Object.fromEntries(Object.entries(now).map(([k, n]) => [k, was && typeof was[k] === "number" && n > was[k] && !why ? was[k] : n]));
  }
  // R9: the charts, tables, columns and tabs the product holds, on every page looked at, open or closed. A part may move to another page,
  // a tab, Show all or a closed part at the end. One that is on no page now is a finding, unless --why keeps the cut as a decision.
  const holdsNow = {};
  for (const st of states) { const h = (holdsNow[keyOf(st.page) + (role ? ` as ${role}` : "")] ||= {}); for (const [k, list] of Object.entries(st.holds || {})) h[k] = [...new Set([...(h[k] || []), ...list])].sort(); }
  const wasHeld = json.holds || {}, lookedAt = Object.keys(holdsNow);
  const union = (inv, keys) => { const u = {}; for (const key of keys) for (const [k, list] of Object.entries(inv[key] || {})) for (const n of list) (u[k] ||= new Set()).add(n); return u; };
  const heldNow = union(holdsNow, lookedAt), heldElsewhere = union(wasHeld, Object.keys(wasHeld).filter(key => !holdsNow[key])), heldBefore = union(wasHeld, lookedAt);
  const PART = { charts: "the chart", tables: "the table", columns: "the column", tabs: "the tab" };
  let gone = 0;
  for (const [k, set] of Object.entries(heldBefore)) for (const n of set) if (!heldNow[k]?.has(n) && !heldElsewhere[k]?.has(n)) {
    gone++;
    if (!(write && why)) found.push({ page: lookedAt.find(key => (wasHeld[key]?.[k] || []).includes(n)), code: "R9", what: `${PART[k] || k} ${n} is on no page now`, fix: "arrange it, never remove it: a tab, Show all, a drawer or a closed part at the end (R4). Or keep the cut as a decision: --write --why" });
  }
  const nextHeld = { ...wasHeld };
  for (const key of lookedAt) nextHeld[key] = why || !gone ? holdsNow[key] : Object.fromEntries([...new Set([...Object.keys(wasHeld[key] || {}), ...Object.keys(holdsNow[key])])].map(k => [k, [...new Set([...(wasHeld[key]?.[k] || []), ...(holdsNow[key][k] || [])])].sort()]));
  if (write) {
    const look1 = [...new Set([...(json.look || []), ...given.map(keyOf)])], hosts = given.filter(a => /^https?:/.test(a)).map(a => new URL(a).origin);
    const data = { look: look1, ...(hosts[0] || json.origin ? { origin: hosts[0] || json.origin } : {}), pages: next, ...(json.states ? { states: json.states } : {}), ...(Object.keys(nextTasks).length ? { tasks: nextTasks } : {}), ...(Object.keys(nextHeld).length ? { holds: nextHeld } : {}) };
    writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
  }
  // One line for a finding, with the widths and tabs it stands at.
  const merge = list => { const m = new Map(); for (const f of list) { const k = `${f.page}\n${f.code || ""} ${f.what}`, was = m.get(k), at = f.where || (f.at ? [f.at] : []); if (was) was.where.push(...at.filter(x => !was.where.includes(x))); else m.set(k, { ...f, where: [...at] }); } return [...m.values()]; };
  return { file, states, measured, found: merge(found), kept: merge(kept1), review, wrote: write };
}

/* What look measured, in a few lines: the kind and what told it, the counts, the length at each width, and the page's own words. */
export function summary(states) {
  const lines = [], tabs = [...new Set(states.map(s => s.tab || ""))];
  for (const tab of tabs) {
    const here = states.filter(s => (s.tab || "") === tab), s = here[0]; if (!s) continue;
    const kind = s.message ? "a page that is only a message" : s.as ? NAME[s.as] : null, counts = COUNTED.filter(k => s.counts[k]).map(k => counted(s.counts[k], k)).join(", ");
    const long = here.map(x => `${x.screens} ${x.screens === 1 ? "screen" : "screens"} at ${x.width} by ${x.width < 600 ? 844 : 900}`).join(", ");
    lines.push(`${tab ? `the tab ${tab}: ` : ""}${kind ? `measured as ${kind}, from ${s.from}${s.as !== s.kind && s.kind ? `, ${PLACE[s.kind]} with one table` : ""}` : "the kind is not clear"}: ${counts || "nothing counted"}. ${long}. ${s.words} words, ${s.prose} of them prose`);
  }
  return lines;
}
