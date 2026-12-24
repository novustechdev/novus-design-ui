#!/usr/bin/env node
/* Reads the guides, the stylesheets, the icons and the templates, and writes what a program or an assistant reads:

     node tools/catalog.mjs            writes design.json, tokens.json, kit.css, platform/ and llms.txt
     node tools/catalog.mjs --check    the same, and fails if a file on disk is not what it would write

   Nothing here is written by hand twice: change the guide or the stylesheet, and run this. */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { minCss, minJs } from "./bundle.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = f => readFileSync(join(ROOT, f), "utf8");
export const SITE = "https://ui-kit.novustech.dev/";
const VERSION = JSON.parse(read("package.json")).version;
const out = {};

/* ---- The rules: every line that begins **X1. Title.** in the language and the guides. */
const GUIDES = ["DESIGN-LANGUAGE.md", ...readdirSync(join(ROOT, "guides")).filter(f => f.endsWith(".md")).sort().map(f => "guides/" + f)];
const rules = {};
for (const file of GUIDES) {
  const lines = read(file).split("\n");
  lines.forEach((line, n) => {
    const m = line.match(/^\*\*([A-Z]\d{1,2})\. ([^*]+?)\.?\*\*\s*(.*)$/);
    if (!m) return;
    const text = [m[3]];
    // A rule runs on until the next rule or the next heading: its paragraphs, its list and its table.
    for (let i = n + 1; i < lines.length && !/^(\*\*[A-Z]\d{1,2}\. |#{2,4} |```)/.test(lines[i]); i++) if (!lines[i].startsWith("<!--")) text.push(lines[i]);
    rules[m[1]] = { title: m[2], text: text.join("\n").trim(), file };
  });
}

/* ---- The stylesheets: which classes exist and which token has which value. */
const css = ["tokens.css", "components.css", "patterns.css", "public.css", "documents.css"].filter(f => existsSync(join(ROOT, f))).map(f => [f, read(f).replace(/\/\*[\s\S]*?\*\//g, "")]);
const classes = new Set(), states = new Set(), attrs = new Set();
for (const [, text] of css) {
  for (const m of text.matchAll(/\.((?:s|d)-[a-zA-Z][\w-]*)/g)) classes.add(m[1]);
  for (const m of text.matchAll(/\.(is-[\w-]+|on)\b/g)) states.add(m[1]);
  for (const m of text.matchAll(/\[(data-[\w-]+)/g)) attrs.add(m[1]);
}
// The budget counter reads data-page, the kind a page says (R1).
for (const m of ["kit.js", "charts.js", "tables.js", "colour.js", "fields.js", "filters.js", "tools/budget.mjs"].map(read).join("").matchAll(/\b(data-[a-z][\w-]*)/g)) attrs.add(m[1]);
for (const m of (read("kit.js") + read("tables.js")).matchAll(/dataset\.([a-z][\w]*)/g)) attrs.add("data-" + m[1].replace(/[A-Z]/g, c => "-" + c.toLowerCase()));
// The kind of a page, on s-view: no style or script reads it, the checks and look do (R1).
attrs.add("data-page");

const tokensCss = css[0][1], block = re => (tokensCss.match(re) || [, ""])[1];
const values = body => Object.fromEntries([...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)].map(m => [m[1], m[2].trim()]));
const base = values(block(/:root\{([\s\S]*?)\n\}/)), light = values(block(/:root,\[data-theme="light"\]\{([\s\S]*?)\n\}/)), dark = values(block(/\n\[data-theme="dark"\]\{([\s\S]*?)\n\}/));
const GROUP = [[/^--(gap)-/, "gap"], [/^--pad-/, "padding"], [/^--(text|lh|weight|tracking|font)-(?!on-|secondary|muted)/, "type"], [/^--radius-/, "corner"], [/^--shadow-/, "height"], [/^--line/, "line"], [/^--z-/, "layer"],
  [/^--(dur|ease)/, "movement"], [/^--space-/, "space"], [/^--(neutral|blue|green|amber|red|indigo|orange)-\d/, "ramp"], [/^--nt-/, "size"], [/^--novus-kit/, "version"]];
const used = {};
for (const line of read("DESIGN-LANGUAGE.md").split("\n")) {
  const cells = line.split("|").map(c => c.trim());
  if (cells.length > 3) for (const m of cells[1].matchAll(/`(--[\w-]+)`/g)) used[m[1]] ??= cells[cells.length - 2].replace(/`/g, "");
}
const tokens = [...new Set([...Object.keys(base), ...Object.keys(light)])].map(name => ({
  name, group: (GROUP.find(([re]) => re.test(name)) || [, "colour"])[1],
  ...(light[name] ? { light: light[name], dark: dark[name] ?? light[name] } : { value: base[name] }), ...(used[name] ? { use: used[name] } : {})
}));
const own = new Set();
for (const [, text] of css) for (const m of text.matchAll(/(--[\w-]+)/g)) own.add(m[1]);

/* ---- The components: each ### of COMPONENTS.md with its markup and its rules. */
const also = JSON.parse(read("tools/also.json")), slug = t => t.toLowerCase().replace(/[`',.()]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const components = [], aliases = {}, bare = {}, called = {};
const plain = n => /^[A-Z][a-z]/.test(n) && !/\.js$/.test(n) ? n[0].toLowerCase() + n.slice(1) : n;
const VOID = new Set("area base br col embed hr img input link meta source track wbr path line rect circle use".split(" "));
function learnBare(markup) {
  // Which plain tags the kit uses without a class of their own, and inside what.
  const stack = [];
  for (const m of markup.matchAll(/<(\/?)([a-z][\w-]*)((?:"[^"]*"|[^>"])*)>/g)) {
    if (m[1]) { while (stack.length && stack.pop().tag !== m[2]); continue; }
    const own = (m[3].match(/class="([^"]*)"/) || [, ""])[1].split(/\s+/).filter(c => /^[sd]-/.test(c));
    const near = [...stack].reverse().find(x => x.own.length);
    if (!own.length && ["button", "input", "select", "textarea", "table", "dialog", "a", "label"].includes(m[2]) && near) near.own.forEach(c => ((bare[m[2]] ??= new Set()).add(c)));
    if (!VOID.has(m[2]) && !m[3].endsWith("/")) stack.push({ tag: m[2], own });
  }
}
let section = "";
for (const piece of read("COMPONENTS.md").split(/^(?=#{2,3} )/m)) {
  const head = piece.match(/^(#{2,3}) (?:\d+\. )?(.+)/);
  if (!head) continue;
  if (head[1] === "##") section = head[2];
  if (section === "Names from other kits") {
    for (const row of piece.matchAll(/^\| ([^|]+) \| (.+) \|$/gm)) if (!/^-+$|They say/.test(row[1])) {
      for (const name of row[1].split(",")) aliases[name.trim().toLowerCase()] = row[2].replace(/\[([^\]]+)\]\(#[^)]*\)/g, "$1").replace(/`/g, "");
      // A part only used as an example ("as in Person menu") is not what they mean, and a library is not a kit.
      for (const link of row[2].matchAll(/(as in )?\[[^\]]+\]\(#([^)]+)\)/g)) if (!link[1]) (called[link[2]] ??= []).push(...row[1].split(",").map(n => n.trim()).filter(n => !/\.js$/.test(n)).map(plain));
    }
    continue;
  }
  if (head[1] !== "###") continue;
  const body = piece.slice(head[0].length), markup = [...body.matchAll(/```html[^\n]*\n([\s\S]*?)```/g)].map(m => m[1].trimEnd());
  const words = body.replace(/```[\s\S]*?```/g, "").replace(/<!--.*?-->/g, "").trim();
  const bullets = [];
  for (const line of words.split("\n")) if (line.startsWith("- ")) bullets.push(line.slice(2)); else if (/^  \S/.test(line) && bullets.length) bullets[bullets.length - 1] += " " + line.trim();
  markup.forEach(learnBare);
  components.push({
    name: head[2], section, about: words.split(/\n\n/)[0].replace(/\n/g, " "), markup, rules: bullets,
    ...(/^\|/m.test(words) ? { table: words.split("\n").filter(l => l.startsWith("|")).join("\n") } : {}),
    classes: [...new Set(markup.join(" ").match(/\b[sd]-[a-zA-Z][\w-]*/g) || [])].filter(c => classes.has(c)), codes: [...new Set(words.match(/\b[A-Z]\d{1,2}\b/g) || [])].filter(c => rules[c]),
    also: (also[head[2]] || "").split(" ").filter(Boolean), id: slug(head[2])
  });
}
for (const c of components) c.called = called[c.id] || [];
for (const id of Object.keys(called)) if (!components.some(c => c.id === id)) throw new Error(`Names from other kits: #${id} is not a component`);
for (const dir of ["templates", "templates/pages", "templates/signin", "templates/states", "templates/public"]) if (existsSync(join(ROOT, dir))) for (const f of readdirSync(join(ROOT, dir))) if (f.endsWith(".html")) learnBare(read(dir + "/" + f));
for (const file of readdirSync(join(ROOT, "covers"))) if (file.endsWith(".html")) learnBare(read("covers/" + file));

/* ---- Icons, whole pages, documents. */
const icons = read("icons/names.tsv").trim().split("\n").slice(1).map(l => { const [name, group, means, words] = l.split("\t"); return { name, group, means, words: (words || "").split(" ").filter(Boolean) }; });
const marks = readdirSync(join(ROOT, "brand")).filter(f => f.endsWith(".svg")).sort().map(f => ({ name: f.slice(0, -4), file: "brand/" + f, product: (read("brand/" + f).match(/aria-label="([^"]*)"/) || [, ""])[1] }));
const front = text => Object.fromEntries([...(text.split("\n---")[0]).matchAll(/^(\w+): (.+)$/gm)].map(m => [m[1], m[2]]));
const templates = [];
for (const [dir, kind] of [["templates/pages", "page"], ["templates/signin", "sign-in"], ["templates/states", "state"], ["templates/public", "public"], ["documents", "document"]]) {
  if (!existsSync(join(ROOT, dir))) continue;
  for (const f of readdirSync(join(ROOT, dir)).sort()) if (/\.(html|pptx|docx|xlsx)$/.test(f)) {
    const text = /html$/.test(f) ? read(dir + "/" + f) : "", f1 = front(text), name = f.replace(/\.html$/, "");
    const file = existsSync(join(ROOT, "pages", f)) && kind !== "public" && kind !== "document" ? "pages/" + f : dir + "/" + f;
    templates.push({ name, kind, file, about: f1.says || f1.title || (text.match(/<title>([^<]*)/) || [, ""])[1] });
  }
}

const design = {
  name: "Novus design system", version: VERSION, site: SITE, package: "novus-design-kit",
  note: "Everything that exists is in this file. A class, token or icon that is not here does not exist: do not write it.",
  rules, components, aliases, tokens, icons, marks, templates,
  classes: [...classes].sort(), states: [...states].sort(), attributes: [...attrs].sort(), variables: [...own].sort(), bare: Object.fromEntries(Object.entries(bare).map(([k, v]) => [k, [...v].sort()]))
};
out["design.json"] = JSON.stringify(design, null, 1) + "\n";

/* ---- Tokens in the form design tools read (Design Tokens Community Group, 2025.10). */
const hex = /^#[0-9a-f]{6}$/i, dtcg = { $description: `Novus design system ${VERSION}. Made by tools/catalog.mjs from tokens.css.` };
const rem = v => /^-?[\d.]+rem$/.test(v) ? { value: parseFloat(v) * 16, unit: "px" } : /^-?[\d.]+px$/.test(v) ? { value: parseFloat(v), unit: "px" } : null;
const follow = v => { let m; while ((m = /^var\((--[\w-]+)\)$/.exec(v || ""))) v = base[m[1]] ?? light[m[1]]; return v; };
for (const t of tokens) {
  const key = t.name.slice(2), g = (dtcg[t.group] ??= {});
  if (t.light && hex.test(follow(t.light))) g[key] = { $type: "color", $value: follow(t.light), $extensions: { "dev.novustech.dark": follow(t.dark) }, ...(t.use ? { $description: t.use } : {}) };
  else if (t.value && hex.test(t.value)) g[key] = { $type: "color", $value: t.value };
  else if (t.value && rem(follow(t.value))) g[key] = { $type: "dimension", $value: rem(follow(t.value)) };
  else if (/^\d+ms$/.test(t.value || "")) g[key] = { $type: "duration", $value: { value: parseInt(t.value), unit: "ms" } };
  else if (/^cubic-bezier/.test(t.value || "")) g[key] = { $type: "cubicBezier", $value: t.value.match(/-?\.?\d+(?:\.\d+)?/g).map(Number) };
  else if (/^--weight/.test(t.name)) g[key] = { $type: "fontWeight", $value: +t.value };
  else if (/^--font/.test(t.name)) g[key] = { $type: "fontFamily", $value: t.value.split(",").map(x => x.replace(/"/g, "").trim()) };
}
for (const g of Object.keys(dtcg)) if (typeof dtcg[g] === "object" && !Object.keys(dtcg[g]).length) delete dtcg[g];
out["tokens.json"] = JSON.stringify(dtcg, null, 1) + "\n";

/* ---- The two files a product loads (N2): the whole look in one stylesheet, and the behaviour, each without what
   only a reader needs. One request each, nothing loaded after them. */
out["kit.css"] = `/* Novus design system ${VERSION}: the whole look in one file, made by tools/catalog.mjs from tokens.css, components.css and patterns.css. Read those; never edit this. */\n`
  + minCss(["tokens.css", "components.css", "patterns.css"].map(f => read(f)).join("\n"));
out["kit.min.js"] = `/* Novus design system ${VERSION}: kit.js without its comments, made by tools/catalog.mjs. Read kit.js; never edit this. */\n` + minJs(read("kit.js"));

/* ---- The same values for other platforms. */
const roles = tokens.filter(t => t.group === "colour" && t.light && hex.test(follow(t.light)) && hex.test(follow(t.dark))), camel = n => n.replace(/^--/, "").replace(/-(\w)/g, (_, c) => c.toUpperCase());
const sizes = tokens.filter(t => ["gap", "padding", "corner"].includes(t.group) && rem(follow(t.value)) && rem(follow(t.value)).value < 900), px = t => rem(follow(t.value)).value;
const type = ["xs", "sm", "base", "md", "lg", "xl", "2xl", "3xl"].map(k => [k, rem(base["--text-" + k]).value, rem(base["--lh-" + k]).value]);
const made = c => `${c} Novus design system ${VERSION}. Made by tools/catalog.mjs from tokens.css. Do not edit.`;
const cap = s => s[0].toUpperCase() + s.slice(1), size = k => "text" + (k === "2xl" ? "Xxl" : k === "3xl" ? "Xxxl" : cap(k));
out["platform/tokens.ts"] = `${made("//")}\nexport const light = {\n${roles.map(t => `  ${camel(t.name)}: "${follow(t.light)}",`).join("\n")}\n} as const;\nexport const dark: Record<keyof typeof light, string> = {\n${roles.map(t => `  ${camel(t.name)}: "${follow(t.dark)}",`).join("\n")}\n};\nexport const size = {\n${sizes.map(t => `  ${camel(t.name)}: ${px(t)},`).join("\n")}\n} as const;\nexport const type = {\n${type.map(([k, s, l]) => `  ${size(k)}: { fontSize: ${s}, lineHeight: ${l} },`).join("\n")}\n} as const;\nexport const duration = { fast: ${parseInt(base["--dur-fast"])}, usual: ${parseInt(base["--dur"])}, slow: ${parseInt(base["--dur-slow"])} } as const;\n`;
out["platform/NovusTokens.kt"] = `${made("//")}\npackage dev.novustech.design\n\nimport androidx.compose.ui.graphics.Color\nimport androidx.compose.ui.unit.dp\nimport androidx.compose.ui.unit.sp\n\nclass NovusColors(\n${roles.map(t => `    val ${camel(t.name)}: Color,`).join("\n")}\n)\n\nval NovusLight = NovusColors(\n${roles.map(t => `    ${camel(t.name)} = Color(0xFF${follow(t.light).slice(1).toUpperCase()}),`).join("\n")}\n)\n\nval NovusDark = NovusColors(\n${roles.map(t => `    ${camel(t.name)} = Color(0xFF${follow(t.dark).slice(1).toUpperCase()}),`).join("\n")}\n)\n\nobject NovusSize {\n${sizes.map(t => `    val ${camel(t.name)} = ${px(t)}.dp`).join("\n")}\n${type.map(([k, s, l]) => `    val ${size(k)} = ${s}.sp\n    val ${size(k)}Line = ${l}.sp`).join("\n")}\n}\n`;
out["platform/NovusTokens.swift"] = `${made("//")}\nimport SwiftUI\nimport UIKit\n\nprivate func pair(_ light: UInt32, _ dark: UInt32) -> Color {\n    func c(_ v: UInt32) -> UIColor { UIColor(red: CGFloat(v >> 16 & 255) / 255, green: CGFloat(v >> 8 & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: 1) }\n    return Color(UIColor { $0.userInterfaceStyle == .dark ? c(dark) : c(light) })\n}\n\nenum NovusColor {\n${roles.map(t => `    static let ${camel(t.name)} = pair(0x${follow(t.light).slice(1).toUpperCase()}, 0x${follow(t.dark).slice(1).toUpperCase()})`).join("\n")}\n}\n\nenum NovusSize {\n${sizes.map(t => `    static let ${camel(t.name)}: CGFloat = ${px(t)}`).join("\n")}\n${type.map(([k, s]) => `    static let ${size(k)}: CGFloat = ${s}`).join("\n")}\n}\n`;
out["platform/novus_tokens.dart"] = `${made("//")}\nimport 'package:flutter/widgets.dart';\n\nclass NovusColors {\n  const NovusColors({${roles.map(t => "required this." + camel(t.name)).join(", ")}});\n${roles.map(t => `  final Color ${camel(t.name)};`).join("\n")}\n\n  static const light = NovusColors(\n${roles.map(t => `    ${camel(t.name)}: Color(0xFF${follow(t.light).slice(1).toUpperCase()}),`).join("\n")}\n  );\n  static const dark = NovusColors(\n${roles.map(t => `    ${camel(t.name)}: Color(0xFF${follow(t.dark).slice(1).toUpperCase()}),`).join("\n")}\n  );\n}\n\nclass NovusSize {\n${sizes.map(t => `  static const double ${camel(t.name)} = ${px(t)};`).join("\n")}\n${type.map(([k, s]) => `  static const double ${size(k)} = ${s};`).join("\n")}\n}\n`;
out["platform/tailwind.css"] = `/*${made("").trim().replace(/^/, " ")} */\n/* Tailwind 4. After @import "tailwindcss" and novus-design-kit/kit.css. Only these names give a value. */\n@theme {\n  --color-*: initial;\n  --spacing-*: initial;\n  --text-*: initial;\n  --radius-*: initial;\n  --shadow-*: initial;\n  --font-*: initial;\n}\n@theme inline {\n${roles.filter(t => !/^--(rail|ai|chart|field|chip)/.test(t.name)).map(t => `  --color-${t.name.slice(2).replace(/^text$/, "ink").replace(/^text-/, "ink-")}: var(${t.name});`).join("\n")}\n  --color-transparent: transparent;\n  --color-current: currentColor;\n${["join", "tight", "peer", "field", "group"].map(k => `  --spacing-${k}: var(--gap-${k});`).join("\n")}\n${["list", "cell", "panel", "section", "dialog"].map(k => `  --spacing-${k}: var(--pad-${k});`).join("\n")}\n  --spacing-0: 0px;\n${type.map(([k]) => `  --text-${k}: var(--text-${k});\n  --text-${k}--line-height: var(--lh-${k});`).join("\n")}\n  --radius-sm: var(--radius-sm);\n  --radius-md: var(--radius-md);\n  --radius-lg: var(--radius-lg);\n  --radius-pill: var(--radius-pill);\n  --shadow-1: var(--shadow-1);\n  --shadow-2: var(--shadow-2);\n  --shadow-3: var(--shadow-3);\n  --font-sans: var(--font-sans);\n  --font-mono: var(--font-mono);\n}\n`;

/* ---- For assistants: where everything is, in one page they can read. */
const pages = existsSync(join(ROOT, "tools/pages.json")) ? JSON.parse(read("tools/pages.json")) : [];
out["llms.txt"] = `# Novus design system ${VERSION}

> The look, the parts and the rules of every Novus product screen and document. Plain CSS with the class prefix \`s-\`, optional \`kit.js\`, Geist. Package: \`novus-design-kit\` 1.x. Version 0.x (Carlito, classes such as \`btn\` and \`card\`) is the previous design, at ${SITE}v0/. Never mix the two.

Rules for an assistant, in short. The whole contract is at ${SITE}assistants.md

1. Read ${SITE}design.json or run \`npx novus-design-kit find <words>\` before writing a class, a token or an icon. What is not in it does not exist.
2. Choose the kind of page first, and start from its template. Do not start from an empty file.
3. Copy a component's markup as it is. Change the words and the values only.
4. Colours, sizes and spaces are \`var(--...)\` tokens. No literals, no inline styles.
5. Run \`npx novus-design-kit check <paths>\` and fix everything it prints. Then look at the page.

## Files for programs
- [design.json](${SITE}design.json): every rule, component, class, token, icon and template
- [tokens.json](${SITE}tokens.json): the tokens, in the Design Tokens format
- [llms-full.txt](${SITE}llms-full.txt): all the guides in one file

## Pages
${pages.map(p => `- [${p.title}](${SITE}${p.slug}.md)${p.about ? ": " + p.about : ""}`).join("\n")}

## Optional
- [Previous version, 0.x](${SITE}v0/): only for products that have not moved
`;

const check = process.argv.includes("--check");
let stale = 0;
for (const [file, text] of Object.entries(out)) {
  const path = join(ROOT, file), same = existsSync(path) && readFileSync(path, "utf8") === text;
  if (same) continue;
  if (check) { console.log(`${file} is not up to date. Run node tools/catalog.mjs`); stale++; } else { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text); }
}
for (const file of ["tokens.css", "kit.js"]) if (!read(file).includes(`"${VERSION}"`)) { console.log(`${file} does not carry version ${VERSION}`); stale++; }
if (!check || stale) console.log(`${Object.keys(rules).length} rules, ${components.length} components, ${classes.size} classes, ${tokens.length} tokens, ${icons.length} icons, ${templates.length} templates`);
process.exit(stale ? 1 : 0);
