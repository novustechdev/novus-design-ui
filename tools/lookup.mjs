/* Finding and showing what is in the kit. The command line and the tool server both use this. */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { ROOT, design, near } from "./check.mjs";
import { jsx } from "./jsx.mjs";
const low = t => String(t || "").toLowerCase(), col = t => t.padEnd(26) + (t.length > 24 ? "  " : "");
const GUIDES = [...["DESIGN-LANGUAGE.md", "COMPONENTS.md"], ...readdirSync(join(ROOT, "guides")).filter(f => f.endsWith(".md")).map(f => "guides/" + f)], SCRIPTS = ["kit.js", "charts.js", "tables.js", "colour.js", "fields.js"];
const guide = q => GUIDES.find(f => [low(f), low(f).replace(/^guides\//, ""), low(f).replace(/^guides\/|\.md$/g, "")].includes(q));
/* A class that is only part of a component: where it is used, and its style. */
function ofClass(q) {
  const k = design.classes.find(x => low(x) === q.replace(/^\./, "")); if (!k) return null;
  const has = t => new RegExp(`(^|[^\\w-])${k}(?![\\w-])`).test(t || ""), c = design.components.find(x => x.classes.includes(k)) || design.components.find(x => has(x.rules.join(" ") + x.about + (x.table || "")));
  const says = c ? [c.about, ...c.rules].filter(has) : [], uses = c ? [...new Set(c.markup.flatMap(m => m.split("\n").filter(has)))].slice(0, 3) : [];
  const css = ["components.css", "patterns.css", "public.css", "documents.css"].flatMap(f => readFileSync(join(ROOT, f), "utf8").split("\n").filter(l => l.includes("." + k) && has(l))).slice(0, 6).map(l => l.trim().slice(0, 220));
  return [`${k} is a class of ${c ? `${c.name}. The whole: show "${c.name}"` : "the kit"}`, ...says.map(s => "- " + s), uses.length ? "\nIn its markup\n" + uses.map(u => u.trim().slice(0, 400)).join("\n") : "", css.length ? "\nIts style\n" + css.join("\n") : ""].filter(Boolean).join("\n");
}

/* Plain word search: a name counts most, then other names, then the text. */
function score(query, name, others, text) {
  const q = low(query).split(/[^a-z0-9-]+/).filter(w => w.length > 1), n = low(name), o = low(others), t = low(text); let s = 0;
  if (n === low(query)) s += 40; else if (n.includes(low(query))) s += 14; if (o.split(/[,|]/).some(x => x.trim() === low(query))) s += 30;
  for (const w of q) { const stem = w.replace(/(ies|es|s|ing|ed)$/, ""); if (n.split(/\W+/).includes(w)) s += 10; else if (stem.length > 2 && n.includes(stem)) s += 6; if (o.includes(stem)) s += 5; if (t.includes(w)) s += 1; }
  return s;
}
export function find(query, most = 8) {
  if (!query) return "Say what you are looking for: find date, find \"modal\", find --gap";
  const called = design.aliases[low(query)], lines = [], top = (rows, f) => rows.map(x => [f(x), x]).filter(x => x[0] > 4).sort((a, b) => b[0] - a[0]).slice(0, most).map(x => x[1]);
  if (called) lines.push(`"${query}" is called ${called} here.`, "");
  const back = {}; for (const [k, v] of Object.entries(design.aliases)) for (const c of design.components) if (v.includes(c.name)) back[c.name] = (back[c.name] || "") + "," + k;
  const comps = top(design.components, c => score(query, c.name, (back[c.name] || "") + "," + c.also.join(","), c.about + " " + c.classes.join(" ")) + (called?.includes(c.name) ? 25 : 0));
  if (comps.length) lines.push("Components", ...comps.map(c => `  ${col(c.name)}${c.about.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").slice(0, 110)}`), "");
  const pages = top(design.templates, t => score(query, t.name, t.kind, t.about)); if (pages.length) lines.push("Finished pages (add <name>)", ...pages.map(t => `  ${t.name.padEnd(26)}${t.about}`), "");
  const icons = top(design.icons, i => score(query, i.name, i.words.join(","), i.means)); if (icons.length) lines.push("Icons", ...icons.map(i => `  ${i.name.padEnd(26)}${i.means}`), "");
  const marks = design.marks.filter(m => low(m.name + " " + m.product).includes(low(query)) || /^(logo|mark|brand)/.test(low(query))).slice(0, 16); if (marks.length) lines.push("Marks of products", ...marks.map(m => `  ${m.name.padEnd(26)}${m.product}, ${m.file}`), "");
  const tokens = top(design.tokens, t => score(query, t.name, t.group, t.use)); if (tokens.length) lines.push("Tokens", ...tokens.map(t => `  ${t.name.padEnd(26)}${t.light ? `${t.light}, dark ${t.dark}` : t.value}${t.use ? "  " + t.use : ""}`), "");
  const rules = top(Object.entries(design.rules), ([k, r]) => (low(k) === low(query) ? 60 : 0) + score(query, r.title, "", r.text)); if (rules.length) lines.push("Rules", ...rules.map(([k, r]) => `  ${k.padEnd(6)}${r.title}`), "");
  if (/^\.?s-/.test(low(query))) { const k = ofClass(low(query)); if (k) return k; }
  if (!lines.length) { const n = near(low(query), [...design.components.map(c => low(c.name)), ...Object.keys(design.aliases), ...design.icons.map(i => i.name)]); return `Nothing found for "${query}".${n ? ` Did you mean ${n}?` : ""}\nThe kit has no such part. Put it together from what is here (list components), or ask for it to be added. Do not invent a class.`; }
  return lines.join("\n").trimEnd();
}
export function show(name, { jsx: asJsx = false, whole = false } = {}) {
  const q = low(name).trim(); if (!q) return null;
  const rule = design.rules[q.toUpperCase()]; if (rule) return `${q.toUpperCase()}. ${rule.title}\n\n${rule.text}\n\nFrom ${rule.file}`;
  if (/^guides\/|\.md$/.test(q) && guide(q)) return readFileSync(join(ROOT, guide(q)), "utf8");
  const MARKUP = { "charts.js": "show Chart, show guides/CHARTS.md", "tables.js": "show Columns a person chooses, show Column widths, show Value edited in place, show List beside the record",
    "colour.js": "show Colour picker, show guides/CUSTOMISE.md", "fields.js": "show Formatted text, show Mention, show Time zone", "filters.js": "show Filter bar", "lines.js": "show Journey line" };
  if (/^(tools\/)?budget\.mjs$/.test(q)) return readFileSync(join(ROOT, "tools/budget.mjs"), "utf8").match(/\/\*([\s\S]*?)\*\//)[1].trim().replace(/^ {2,3}/gm, "");
  if (/^(tools\/)?look\.mjs$/.test(q)) return [...readFileSync(join(ROOT, "tools/look.mjs"), "utf8").matchAll(/\/\* ---- ((?:What the drawn|look --budget)[\s\S]*?)\*\//g)].map(m => m[1].trim().replace(/^ {2,3}/gm, "")).join("\n\n");
  if (SCRIPTS.includes(q)) return `${q}, at /design/${q}. Load it once, at the end of the body: <script src="/design/${q}"></script>\n\n${readFileSync(join(ROOT, q), "utf8").match(/\/\*([\s\S]*?)\*\//)[1].trim().replace(/^ {2,3}/gm, "")}${MARKUP[q] ? "\n\nIts markup and rules: " + MARKUP[q] : ""}`;
  const named = design.components.some(x => low(x.name) === q), token = design.tokens.find(t => t.name === q || !named && t.name === "--" + q); if (token) return `${token.name}  (${token.group})\n${token.light ? `light ${token.light}, dark ${token.dark}` : token.value}${token.use ? "\n" + token.use : ""}`;
  const t = design.templates.find(x => x.name === q);
  const called = design.aliases[q], c = design.components.find(x => low(x.name) === q || x.id === q) || design.components.find(x => x.classes[0] === q.replace(/^\./, "")) || (!t && called && design.components.find(x => called.startsWith(x.name)));
  if (c) return [`${c.name}  (${c.section})${low(c.name) !== q && called ? `, called "${name}" elsewhere` : ""}`, "", c.about, c.called.length ? "Other kits call it " + c.called.join(", ") + "." : "", ...c.markup.map(m => "\n```" + (asJsx ? "jsx" : "html") + "\n" + (asJsx ? jsx(m) : m) + "\n```"), c.rules.length ? "\n" + c.rules.map(r => "- " + r).join("\n") : "", c.table ? "\n" + c.table : "", c.codes.length ? "\nRules: " + c.codes.map(k => `${k} ${design.rules[k].title}`).join("; ") : ""].filter(Boolean).join("\n").replace(/\]\(#([^)]*)\)/g, "]").replace(/\[([^\]]+)\]/g, "$1");
  if (called) return `"${name}" here: ${called}`;
  if (t) {
    if (!/html$/.test(t.file)) return `${t.name}: ${t.about}\nA file to copy: add ${t.name}`;
    const page = readFileSync(join(ROOT, t.file), "utf8"), main = page.match(/<main\b[\s\S]*<\/main>(?:\s*<(?:dialog|aside)\b[\s\S]*<\/(?:dialog|aside)>)?/), part = !whole && main ? main[0] : page;
    return `${t.name}: ${t.about}\n${!whole && main ? `Only the page itself. "add ${t.name} <file>" writes it whole, with the menu and the header, and --whole shows that.\n` : ""}\n${asJsx ? jsx(part) : part}`;
  }
  const mark = design.marks.find(m => m.name === q || low(m.product) === q); if (mark) return `The mark of ${mark.product}. Use it as it is (I15).\n\n${readFileSync(join(ROOT, mark.file), "utf8")}`;
  const icon = design.icons.find(i => i.name === q); if (icon) return `${icon.name}: ${icon.means}\n\n<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#${icon.name}"/></svg>`;
  if (guide(q)) return readFileSync(join(ROOT, guide(q)), "utf8");
  return ofClass(q);
}
export function list(what = "components") {
  const by = (rows, key, line) => { const g = {}; for (const r of rows) (g[r[key]] ??= []).push(line(r)); return Object.entries(g).map(([k, v]) => `${k}\n${v.join("\n")}`).join("\n\n"); };
  switch (what) {
    case "components": return "Also: list rules, tokens, icons, pages, guides, classes\n\n" + by(design.components, "section", c => `  ${c.name}`);
    case "rules": return Object.entries(design.rules).map(([k, r]) => `${k.padEnd(5)}${r.title}`).join("\n");
    case "tokens": return by(design.tokens.filter(t => t.group !== "ramp"), "group", t => `  ${t.name.padEnd(26)}${t.light ? `${t.light}, dark ${t.dark}` : t.value}`);
    case "icons": return by(design.icons, "group", i => `  ${i.name.padEnd(20)}${i.means}`);
    case "pages": case "templates": return by(design.templates, "kind", t => `  ${t.name.padEnd(20)}${t.about}`);
    case "classes": return design.classes.join("\n");
    case "guides": return GUIDES.map(f => `  ${f.padEnd(26)}${(readFileSync(join(ROOT, f), "utf8").match(/^# (.*)$/m) || [, ""])[1]}`).join("\n");
    default: return `list components, rules, tokens, icons, pages, guides or classes. There is no ${what}`;
  }
}
