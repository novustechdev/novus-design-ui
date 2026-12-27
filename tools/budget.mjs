/* The budget counter (R2). It reads a page as text, with no browser, and counts what its kind may hold: sections, tables, charts,
   saved fields, notes and acts. It also finds what R4, P4, P16, M20, U25 and U26 ask of a whole page. The checker runs it on a
   whole page that says its kind in data-page. A product may run it on the views it renders itself, in its own tests:

     import { budget } from "novus-design-kit/budget";
     const { kind, counts, found } = budget(html);   // found: [{ at, code, what, fix }], at is a place in html

   A page over its kind's budget may stay while it is worked on, if novus-budget.json beside the product's code keeps its counts
   (R7). The checker then passes over the page's findings of a count, while no count rises. What is not a count, such as R4, P4,
   P16, U25, a segmented control beside tabs (M20) and U26, is held on every page, kept or not. A finding of a count says which:
   { code: "R2", count: "sections", ... }

     { "pages": { "public/requests.html": { "kind": "list", "counts": { "sections": 2, "acts": 12 }, "static": { "sections": 2, "acts": 12 }, "why": "one more table until May" } } }

   A page is named by its file, from the folder of novus-budget.json, or by its address, as look --budget writes it. For a file,
   look --budget keeps what the drawn page holds in counts and what this counter reads in the file in static; the checker
   compares the file with static, so a part drawn at one width only never tells them apart. */

export const VOID = new Set("area base br col embed hr img input link meta source track wbr path line rect circle ellipse polyline polygon use".split(" "));
export const HTML = new Set("a button input select datalist textarea table dialog label img iframe html main h1 h2 section nav ul ol li td th tr thead tbody tfoot form details summary link script use svg div span header footer aside article p b i small strong em video audio source meta head body title".split(" "));
/* Tags with their attributes. Braces and quotes are followed, so `{a > b}` and arrow functions do not end a tag. Without every, only
   the tags the checker reads. */
export function* tags(text, every = false) {
  const re = /<(\/?)([a-zA-Z][\w-]*)/g; let m;
  while ((m = re.exec(text))) {
    if (!every && !HTML.has(m[2])) continue;
    let i = re.lastIndex, quote = "", depth = 0;
    for (; i < text.length; i++) { const c = text[i]; if (quote) { if (c === quote) quote = ""; } else if (c === '"' || c === "'" || c === "`") quote = c; else if (c === "{") depth++; else if (c === "}") depth--; else if (c === ">" && depth <= 0) break; else if (c === "<" && depth <= 0) break; }
    const inner = text.slice(re.lastIndex, i), attrs = {};
    for (const a of inner.matchAll(/([@:]?[a-zA-Z][\w:.-]*)(?:\s*=\s*("[^"]*"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\}|[^\s"'>{]+))?/g)) attrs[a[1]] = a[2] === undefined ? "" : /^["']/.test(a[2]) ? a[2].slice(1, -1) : a[2];
    yield { close: !!m[1], tag: m[2], attrs, at: m.index, end: i + 1, self: inner.trimEnd().endsWith("/") };
    re.lastIndex = i;
  }
}
export const listOf = v => (v === undefined ? "" : v.startsWith("{") ? [...v.matchAll(/["'`]([^"'`]*)["'`]/g)].map(m => m[1]).join(" ") : v).split(/\s+/).filter(Boolean);

/* ---- A tree of the page. Each element has its tag, attributes, classes, parent and children; text is a child too. at and end are
   where its opening tag stands, close where its closing tag starts. Scripts, styles and comments are not read. In a .js or .ts
   file, every is false: only the tags the checker reads, so a type such as Array<string> is not taken for a tag. */
const blank = m => m.replace(/[^\n]/g, " ");
const ENDS = { li: [["li"], ["ul", "ol", "menu"]], dt: [["dt", "dd"], ["dl"]], dd: [["dt", "dd"], ["dl"]], tr: [["tr", "td", "th"], ["table", "thead", "tbody", "tfoot"]],
  td: [["td", "th"], ["tr"]], th: [["td", "th"], ["tr"]], option: [["option"], ["select", "datalist", "optgroup"]] };
export function parse(text, every = true) {
  const src = text.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1\s*>/gi, blank);
  const root = { tag: "", attrs: {}, cls: [], kids: [], parent: null, at: 0, end: 0, close: src.length }, stack = [root]; let last = 0;
  for (const t of tags(src, every)) {
    if (t.at > last) stack[stack.length - 1].kids.push(src.slice(last, t.at));
    last = t.end;
    const shut = i => { for (const n of stack.splice(i)) n.close = t.at; };
    if (t.close) { const i = stack.map(n => n.tag).lastIndexOf(t.tag); if (i > 0) shut(i); continue; }
    const ends = ENDS[t.tag];
    if (ends) for (let i = stack.length - 1; i > 0 && !ends[1].includes(stack[i].tag); i--) if (ends[0].includes(stack[i].tag)) { shut(i); break; }
    if (t.tag === "p" && stack[stack.length - 1].tag === "p") shut(stack.length - 1);
    const node = { tag: t.tag, attrs: t.attrs, cls: listOf(t.attrs.class ?? t.attrs.className), kids: [], parent: stack[stack.length - 1], at: t.at, end: t.end, close: t.end };
    node.parent.kids.push(node);
    if (!VOID.has(t.tag) && !t.self) stack.push(node);
  }
  if (src.length > last) stack[stack.length - 1].kids.push(src.slice(last));
  for (const n of stack.slice(1)) n.close = src.length;
  return root;
}
export const elements = (n, out = []) => { for (const k of n.kids) if (typeof k !== "string") { out.push(k); elements(k, out); } return out; };
export const textOf = n => n.kids.map(k => (typeof k === "string" ? k : textOf(k))).join("");
export const has = (n, ...c) => c.some(x => n.cls.includes(x));
export const up = (n, test) => { for (let p = n.parent; p; p = p.parent) if (test(p)) return p; return null; };

/* What a person does not see when the page opens: anything hidden, a template, a dialog, a drawer, a menu, the filter row, and what
   a closed disclosure holds. The head of a closed disclosure is seen. */
const AWAY = n => n.attrs.hidden !== undefined || n.tag === "dialog" || n.tag === "template" || has(n, "s-dialog", "s-drawer", "s-menu-pop", "s-more-menu", "s-filterbar");
export function away(n, self = true) {
  if (self && AWAY(n)) return true;
  for (let k = n, p = n.parent; p; k = p, p = p.parent) if (AWAY(p) || (p.tag === "details" && p.attrs.open === undefined && k.tag !== "summary")) return true;
  return false;
}

/* ---- The kinds, and what each may hold (R1, R2). Infinity is no number. */
export const KINDS = ["list", "record", "decision", "dashboard", "form", "settings", "sign-in"];
export const LIMITS = {
  list: { sections: 1, tables: 1, charts: 0, fields: 0, notes: 2 },
  record: { sections: 6, tables: 2, charts: 2, fields: 1, notes: 1, allTables: 4 },
  decision: { sections: 4, tables: 1, charts: 0, fields: 0, notes: 1 },
  dashboard: { sections: 4, tables: 1, charts: 3, fields: 0, notes: 2 },
  form: { sections: 3, tables: 1, charts: 0, fields: Infinity, notes: 1 },
  settings: { sections: 6, tables: 1, charts: 0, fields: Infinity, notes: 1, rows: 15 },
  "sign-in": {}
};
/* allTables is the tables of a whole record, over its tabs, which only look counts, with every tab pressed. */
export const ACTS = 10, COUNTED = ["sections", "tables", "charts", "fields", "notes", "acts", "tabs", "rows", "allTables"];
export const PLACE = { list: "a list page", record: "a record tab", decision: "a decision", dashboard: "a dashboard", form: "a form", settings: "a settings tab", "sign-in": "a sign-in page" };
export const NAME = { list: "a list", record: "a record", decision: "a decision", dashboard: "a dashboard", form: "a form", settings: "a settings page", "sign-in": "a sign-in page" };
const CHART = ["s-chart", "s-hbars", "s-heat"], DISCLOSURE = n => (n.tag === "details" || has(n, "s-det")) && !has(n, "s-fsel", "s-fmore") && !up(n, p => has(p, "s-filterbar", "s-tree", ...CHART));
const CONTROL = n => (n.tag === "input" && !/^(hidden|submit|button|reset|image)$/.test(n.attrs.type || "")) || n.tag === "select" || n.tag === "textarea" || n.attrs.role === "switch" || n.attrs.contenteditable !== undefined;
const once = list => { const names = new Set(); return list.filter(n => n.attrs.type !== "radio" || !n.attrs.name || (!names.has(n.attrs.name) && names.add(n.attrs.name))); };
const MORE = n => n.attrs["aria-haspopup"] === "menu" || n.attrs["aria-haspopup"] === "true";
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
// The nearest parent that passes test, below stop.
const upTo = (n, stop, test) => { for (let p = n.parent; p && p !== stop; p = p.parent) if (test(p)) return p; return null; };
// A chart's own table, behind Show as a table, is the chart.
const TABLE = n => n.tag === "table" && !up(n, p => has(p, ...CHART));

/* The kind a page says, on s-view, or on main where there is no s-view, or the kind its parts tell, in the order of R1. A
   data-page anywhere else, such as on a pager's button, is not the page's. */
export const PAGE = n => n.attrs["data-page"] !== undefined && (has(n, "s-view") || n.tag === "main");
export function kindOf(doc) {
  const all = elements(doc), pages = all.filter(PAGE), said = pages.find(n => has(n, "s-view")) || pages[0];
  if (said && KINDS.includes(said.attrs["data-page"])) return { kind: said.attrs["data-page"], from: "data-page", el: said };
  // A part in sight: the filter row is, though what it holds is not.
  const seen = c => all.some(n => has(n, c) && n.attrs.hidden === undefined && !away(n, false));
  // A list may have figures above it (P6): figures tell a dashboard only with a chart, or with no filter row, no filter cards and
  // no pager. Filter cards are not figures: they tell a list.
  const list = (seen("s-filterbar") || seen("s-pager") || seen("s-fcards")) && !CHART.some(seen);
  const order = [["s-signin", "sign-in"], ["s-steps", "form"], ["s-record", "record"], ["s-set", "settings"], ...(list ? [] : [["s-figures", "dashboard"]])];
  for (const [c, kind] of order) if (seen(c)) return { kind, from: c, el: said };
  if (seen("s-savebar")) return all.some(n => has(n, "s-field") && !up(n, p => p.tag === "dialog" || has(p, "s-dialog"))) ? { kind: "form", from: "s-savebar", el: said } : { kind: "decision", from: "s-savebar with no field", el: said };
  for (const c of ["s-filterbar", "s-fcards", "s-pager"]) if (seen(c)) return { kind: "list", from: c, el: said };
  if (all.some(n => n.tag === "table" && !away(n))) return { kind: "list", from: "a table", el: said };
  return { kind: null, from: null, el: said };
}

/* ---- The count, and what it finds. */
export function budget(html, { kind: given } = {}) {
  const doc = typeof html === "string" ? parse(html) : html, all = elements(doc), told = kindOf(doc), page = told.el;
  const kind = given || told.kind;
  const main = all.find(n => n.tag === "main") || page || doc, inside = elements(main), seen = inside.filter(n => !away(n));
  const found = [], say = (n, code, what, fix, count) => found.push({ at: n ? n.at : page ? page.at : 0, code, what, fix, ...(count ? { count } : {}) });

  // R2: the parts on the face, inside main.
  const sections = seen.filter(n => (has(n, "s-card", "s-beside-l") || (n.tag === "aside" && has(n, "s-record-props"))) && !has(n, "s-selbar", "s-savebar") && !up(n, p => has(p, "s-beside-l")));
  const groups = seen.filter(n => has(n, "s-card") && n.attrs["data-kind"] !== undefined).length;
  const tables = seen.filter(n => TABLE(n) && !up(n, p => p.tag === "details"));
  // A list may hold one short table of what needs attention over the list: the first table, before the other, of five rows at
  // most, then Show all (R2). Its section counts too.
  const bodyRows = t => elements(t).filter(r => r.tag === "tr" && r.attrs.hidden === undefined && !up(r, p => p.tag === "thead" || p.tag === "tfoot")).length;
  // A sparkline in a figure, and an icon with a name, are not charts.
  const charts = seen.filter(n => (has(n, ...CHART) || (n.tag === "svg" && n.attrs.role === "img" && !has(n, "s-spark", "ico") && !up(n, p => has(p, ...CHART, "s-figures", "s-figure")))) && !up(n, p => p.tag === "table"));
  const NOT_SAVED = p => p.tag === "table" || has(p, "s-viewsw", "s-card-acts", "s-pg-actions", "s-toolbar", "s-sel");
  const fields = once(seen.filter(n => CONTROL(n) && up(n, p => has(p, "s-field", "s-set-a") || p.tag === "form") && !NOT_SAVED(n) && !up(n, NOT_SAVED)));
  const notes = seen.filter(n => has(n, "s-callout"));
  const NOT_ACT = p => p.tag === "table" || has(p, "s-filterbar", "s-viewsw", "s-tabs", "s-tabs-list", "s-pager", "s-figures", "s-fcards", "s-chart", "s-field", "s-set-i", "s-rows-i", "s-tray-row");
  const acts = seen.filter(n => (n.tag === "button" || (n.tag === "a" && has(n, "s-btn")) || n.attrs.role === "button" || n.tag === "summary") && !NOT_ACT(n) && !up(n, NOT_ACT));
  const once1 = c => (inside.some(n => has(n, c) && !away(n, false) && !up(n, p => has(p, c))) ? 1 : 0);
  const switches = seen.filter(n => has(n, "s-viewsw") && !up(n, p => has(p, "s-viewsw"))).length;
  const tabLists = all.filter(n => has(n, "s-tabs-list") && !away(n) && !up(n, p => p.tag === "dialog" || has(p, "s-dialog", "s-drawer")));
  const tabsIn = l => elements(l).filter(n => has(n, "s-tab") && n.attrs.hidden === undefined).length;
  const counts = { sections: sections.length, tables: tables.length, charts: charts.length, fields: fields.length, notes: notes.length,
    acts: acts.length + once1("s-filterbar") + switches + once1("s-figures") + once1("s-fcards"), tabs: Math.max(0, ...tabLists.map(tabsIn)), rows: seen.filter(n => has(n, "s-set-i")).length,
    builders: seen.filter(n => has(n, "s-cb") && !up(n, p => has(p, "s-cb", "s-fmore"))).length, editors: seen.filter(n => has(n, "s-rich") && !up(n, p => has(p, "s-rich"))).length };
  // What each count holds, by name, so that a count that rose can say what is new (R7).
  const nameOf = n => (n.attrs["aria-label"] || textOf(elements(n).find(k => /^(h[1-4]|legend|summary|caption)$/.test(k.tag)) || n)).replace(/\s+/g, " ").trim().slice(0, 40);
  const names = { sections: sections.map(nameOf), tables: tables.map(nameOf), charts: charts.map(nameOf), notes: notes.map(nameOf), fields: fields.map(n => n.attrs.name || n.attrs.id || n.tag),
    acts: [...acts.map(nameOf), ...(once1("s-filterbar") ? ["the filter row"] : []), ...Array(switches).fill("a segmented control"), ...(once1("s-figures") ? ["the figures"] : []), ...(once1("s-fcards") ? ["the filter cards"] : [])] };
  // R9: what the page holds anywhere in main, closed, hidden or behind a tab too, by name, with its numbers taken out. Arranging moves
  // a part; look --budget finds one that is on no page any more.
  const anywhere = inside.filter(n => !up(n, q => q.tag === "template")), plain = t => t.replace(/\s+/g, " ").replace(/\d[\d,.:]*/g, "#").trim();
  const CHARTED = n => (has(n, ...CHART) || (n.tag === "svg" && n.attrs.role === "img" && !has(n, "s-spark", "ico") && !up(n, q => has(q, ...CHART, "s-figures", "s-figure")))) && !up(n, q => q.tag === "table" || has(q, ...CHART));
  const uniq = list => [...new Set(list.filter(Boolean))];
  // A table or a chart by its own name, its caption or the title of its section; never by the data in it, which changes.
  const heading = n => { const h = n && elements(n).find(k => /^(h[1-4]|caption|legend)$/.test(k.tag)); return h ? textOf(h) : ""; };
  const heads = t => elements(t).filter(k => k.tag === "th" && up(k, q => q.tag === "thead")).map(k => plain(textOf(k))).filter(Boolean);
  const titled = n => { const sec = up(n, q => has(q, "s-card", "s-det") || q.tag === "details"); return plain(n.attrs["aria-label"] || heading(n) || (sec && (sec.attrs["aria-label"] || heading(sec))) || n.attrs.id || (TABLE(n) ? heads(n).join(", ") : "")); };
  const holds = { charts: uniq(anywhere.filter(CHARTED).map(titled)), tables: uniq(anywhere.filter(TABLE).map(titled)),
    columns: uniq(anywhere.filter(TABLE).flatMap(t => heads(t).map(h => `${titled(t)}: ${h}`))),
    tabs: uniq(anywhere.filter(n => has(n, "s-tab") && !up(n, q => q.tag === "dialog" || has(q, "s-dialog", "s-drawer"))).map(n => plain(textOf(n)))) };
  const message = seen.some(n => has(n, "s-empty", "s-err")) && !counts.tables && counts.sections <= 1;
  // A record tab that holds one table and nothing else is measured as a list. The facts column beside every tab is not something else.
  const facts = sections.filter(n => n.tag === "aside").length;
  const as = kind === "record" && counts.tables === 1 && !counts.charts && !counts.fields && counts.sections - facts <= 1 ? "list" : kind, cap = as === "sign-in" ? null : LIMITS[as];
  const attention = as === "list" && tables.length > 1 && bodyRows(tables[0]) <= 5 ? 1 : 0;
  if (cap && !message) {
    // A form's index buys sections, even where it folds away on a phone.
    const where = PLACE[as], most = (as === "list" && groups > 1 ? groups : as === "form" && inside.some(n => has(n, "s-index")) ? Infinity : cap.sections) + (as !== kind ? facts : 0) + attention, most2 = cap.tables + attention;
    if (counts.sections > most) say(sections[most], "R2", `${counts.sections} sections on ${where}`, `${most} at most: cut in the order of R5`, "sections");
    if (counts.tables > most2) say(tables[most2], "R2", `${where} with ${counts.tables} tables`, as === "list" ? "one, and over it a needs-attention table of five rows at most, then Show all: any other is a tab, or Show all on its own page (R5)" : `${cap.tables} at most: move the rest to a tab, or to Show all (R5)`, "tables");
    if (counts.charts > cap.charts) say(charts[cap.charts], "R2", cap.charts ? `${counts.charts} charts on ${where}` : `${counts.charts === 1 ? "a chart" : plural(counts.charts, "chart")} on ${where}`,
      as === "list" ? "the table's other view (M20), or the dashboard" : cap.charts ? `${cap.charts} at most: the rest go to a tab or to the dashboard (R5)` : "the dashboard, or a tab of the record it belongs to (R5)", "charts");
    if (counts.fields > cap.fields) say(fields[cap.fields], "R2", `${plural(counts.fields, "saved field")} on ${where}`,
      { list: "none outside the filter row: a value is set on its own page (R6)", record: "one, for a note: the rest are set on a form (R6)", decision: "none: a reason is asked in the dialog", dashboard: "none: a value is set on its own page (R6)" }[as], "fields");
    if (counts.notes > cap.notes) say(notes[cap.notes], "R2", `${plural(counts.notes, "note")} on ${where}`, `${cap.notes} at most: the most serious (R5)`, "notes");
    if (cap.rows && counts.rows > cap.rows) say(null, "R2", `${counts.rows} settings rows on ${where}`, `${cap.rows} at most: more rows go to tabs`, "rows");
    if (counts.builders && !["form", "settings"].includes(as)) say(seen.find(n => has(n, "s-cb")), "R2", `a condition builder on ${NAME[kind]}`, "show its reading (B7), and link to its set-up page (R6)");
    if (counts.builders + counts.editors > 1 && ["form", "settings"].includes(as)) say(null, "R2", `${counts.builders + counts.editors} builders and editors on ${NAME[as]}`, "one: the other is a page of its own (R1)");
  }
  if (kind && !message && counts.acts > ACTS) say(acts[ACTS], "R2", `${counts.acts} acts on the face of ${PLACE[as]}`, `${ACTS} at most: the rest go in More (P4)`, "acts");

  // R4: a disclosure in the page never holds its state, its reasons, a required field or its solid button.
  const SOLID = n => has(n, "s-btn") && !has(n, "s-btn3", "s-btn--ai", "s-btn--danger") && !up(n, p => p.tag === "dialog" || p.cls.some(c => /^s-(drawer|dialog|signin|savebar|chat|btns)/.test(c)));
  for (const d of inside.filter(DISCLOSURE)) {
    // A tag is the page's state when its title row, pills or gate is inside the disclosure: a list of checks inside a gate's disclosure is not.
    const held = elements(d), state = held.find(n => has(n, "s-tag") && upTo(n, d, p => has(p, "s-h1-row", "s-record-pills", "s-gate")));
    const what = state ? "the page's state" : held.some(n => has(n, "s-rc")) ? "a reason" : held.some(n => n.attrs.required !== undefined) ? "a required field" : held.some(SOLID) ? "the solid button" : null;
    if (what) say(d, "R4", `a disclosure holds ${what}`, "keep it on the face: a disclosure is for detail a few need");
  }

  // P4 and U25: how many acts stand in each place. Each button belongs to its nearest place; More is counted apart.
  // A section's title line is its head, the acts beside it (s-card-acts), or the row of its title (s-head2-row).
  const LINE = [2, "on a section's title line", "two outlined: the rest go in More"];
  const PLACES = [["s-pg-actions", 3, "on the title line besides More", "one solid, two outlined: the rest go in More"], ["s-card-head", ...LINE], ["s-card-acts", ...LINE], ["s-head2-row", ...LINE],
    ["s-dialog-foot", 2, "in a dialog's foot", "two: a dialog asks one question (P16)"], ["s-savebar", 2, "in the save bar", "two: the rest go in More"], ["s-selbar", 3, "on the bar for ticked rows besides More", "three, and More"]];
  const OUTCOMES = ["s-gate-acts", "s-record-acts"], placeOf = n => PLACES.find(([c]) => has(n, c)) || (has(n, ...OUTCOMES) ? [] : null) || (n.tag === "td" && n.parent?.tag === "tr" && up(n, p => p.tag === "tbody") && n.parent.kids.filter(k => typeof k !== "string").at(-1) === n ? ["", 1, "at the end of a row besides its menu", "one act, and its menu"] : null);
  const decisionBar = n => kind === "decision" && has(n, "s-savebar");
  for (const box of all.filter(n => placeOf(n) && n.attrs.hidden === undefined && !up(n, p => p.attrs.hidden !== undefined))) {
    const inner = elements(box).filter(n => !up(n, p => has(p, "s-more-menu") || p.attrs.hidden !== undefined) && n.attrs.hidden === undefined && up(n, p => !!placeOf(p)) === box);
    // A split button (s-btns) and a segmented control count once each: the first button of a split stands for it.
    const BTN = n => n.tag === "button" || (n.tag === "a" && has(n, "s-btn")), split = n => { const g = up(n, p => has(p, "s-btns")); return g && elements(g).find(BTN) !== n; };
    const btns = inner.filter(n => BTN(n) || has(n, "s-viewsw")).filter(n => !up(n, p => has(p, "s-viewsw")) && !split(n));
    if (has(box, ...OUTCOMES) || decisionBar(box)) {
      const outcomes = btns.filter(n => has(n, "s-btn") && !has(n, "s-icbtn") && !MORE(n));
      if (outcomes.length > 4) say(box, "U25", `${outcomes.length} outcomes`, "4 at most: the rarest goes in More");
      continue;
    }
    if (up(box, p => p.tag === "dialog" || has(p, "s-dialog")) && !has(box, "s-dialog-foot")) continue;
    const [, most, where, fix] = placeOf(box), more = btns.findIndex(MORE), n = btns.length - (more > -1 ? 1 : 0);
    if (n > most) say(box, "P4", `${n} acts ${where}`, fix);
  }
  for (const m of all.filter(n => has(n, "s-more-menu"))) {
    const items = elements(m).filter(n => n.tag === "button" || n.tag === "a" || n.attrs.role === "menuitem").filter((n, i, xs) => !xs.includes(n.parent));
    if (items.length === 1) say(m, "P4", "More holds one act", "two or more: put it back on the line, or the last outlined act goes in with it");
  }

  // P16: one step. A drawer holds what decides the next step, a dialog asks one question, and nothing closed opens something closed.
  const fieldsIn = box => once(elements(box).filter(n => CONTROL(n) && !up(n, p => has(p, "s-filterbar")))).length;
  for (const d of all.filter(DISCLOSURE)) if (up(d, DISCLOSURE)) say(d, "P16", "a disclosure inside a disclosure", "one step: show it, or open the record's page");
  for (const box of all.filter(n => has(n, "s-drawer") && !has(n, "s-help"))) { // the Help panel is help, not a step of the work (U18)
    const held = elements(box), dets = held.filter(DISCLOSURE).filter(d => !up(d, DISCLOSURE)), last = dets.at(-1);
    const after = last && last.parent.kids.slice(last.parent.kids.indexOf(last) + 1).some(k => typeof k !== "string" && !has(k, "s-drawer-foot"));
    if (dets.length > 1 || after) say(dets.length > 1 ? dets[0] : last, "P16", "a disclosure inside a drawer", "one step: show it on the drawer, or open the record's page");
    if (held.some(n => has(n, "s-tabs", "s-tabs-list"))) say(box, "P16", "tabs in a drawer", "one step: the record's page holds tabs");
    const t = held.filter(TABLE), rows = Math.max(0, ...t.map(x => elements(x).filter(r => r.tag === "tr" && !up(r, p => p.tag === "thead")).length));
    if (t.length > 1) say(box, "P16", `a drawer with ${t.length} tables`, "one, of five rows: the rest is the record's page");
    else if (rows > 5) say(box, "P16", `a drawer with a table of ${rows} rows`, "five at most: the rest is the record's page");
    const n = held.filter(x => has(x, "s-callout")).length; if (n > 1) say(box, "P16", `a drawer with ${n} notes`, "one: the most serious");
    const f = fieldsIn(box); if (f > 3) say(box, "P16", `a drawer with ${f} fields`, "three at most: work that needs more is a page");
  }
  for (const box of all.filter(n => n.tag === "dialog" || (has(n, "s-dialog") && !up(n, p => p.tag === "dialog")))) {
    const held = elements(box);
    if (held.some(DISCLOSURE)) say(box, "P16", "a disclosure inside a dialog", "one step: show it in the dialog, or make it a page");
    for (const [test, what] of [[TABLE, "a table"], [n => has(n, "s-tabs", "s-tabs-list"), "tabs"], [n => has(n, "s-steps"), "steps"]]) if (held.some(test)) say(box, "P16", `a dialog with ${what}`, "a page");
    const f = fieldsIn(box); if (f > 3) say(box, "P16", `a dialog with ${f} fields`, "three at most: a dialog asks one question");
  }

  // M20: six tabs at most, and no segmented control in the head of a page with tabs. A second row is the checker's, on every page.
  for (const l of tabLists) { const n = tabsIn(l); if (n > 6) say(l, "M20", `${n} tabs`, "6 at most: join two, or make one a child in the menu (M2)", "tabs"); }
  if (tabLists.length) for (const s of all.filter(n => has(n, "s-viewsw") && !away(n) && up(n, p => has(p, "s-pg-head")))) say(s, "M20", "a segmented control beside the tabs", "a tab, or move it to a section's title line");

  // U26: one banner at a time.
  const banners = all.filter(n => has(n, "s-banner") && n.attrs.hidden === undefined && !up(n, p => p.attrs.hidden !== undefined || p.tag === "template"));
  if (banners.length > 1) say(banners[1], "U26", `${banners.length} banners`, "one at a time: the most serious");

  return { kind, as, from: given ? "given" : told.from, message, counts, names, holds, found, at: page ? page.at : null };
}

/* ---- R7: what novus-budget.json keeps for a page, and whether a count rose past it. */
export const capOf = kind => ({ ...LIMITS[kind], acts: ACTS, tabs: 6 });
const clean = p => String(p).replace(/\\/g, "/").replace(/^\.\//, "").replace(/[?#].*$/, "");
export function keptFor(json, file) {
  const pages = json?.pages || {}, list = Array.isArray(pages) ? pages : Object.entries(pages).map(([page, v]) => ({ page, ...v }));
  return list.filter(e => [e.file, e.page].some(p => p && clean(p) === clean(file))).map(e => e.static || e.counts || e);
}
export function rose(counts, kind, kept) {
  if (!kept.length) return null;
  const cap = capOf(kind);
  for (const name of COUNTED) {
    const was = Math.max(...kept.map(k => (typeof k[name] === "number" ? k[name] : -1))), most = Math.max(was, cap[name] ?? Infinity);
    if (counts[name] > most) return { name, now: counts[name], was, most };
  }
  return false;
}
