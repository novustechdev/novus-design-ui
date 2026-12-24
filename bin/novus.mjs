#!/usr/bin/env node
/* Novus design system, on the command line. No dependencies. `npx novus-design-kit help` says what it does. */
import { readFileSync, writeFileSync, existsSync, mkdirSync, cpSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, basename } from "node:path";
import { ROOT, design, checkPaths, checkText, near, contrast } from "../tools/check.mjs";
import { find, show, list } from "../tools/lookup.mjs";
import { theme } from "../tools/theme.mjs";
import { forFile, jsx } from "../tools/jsx.mjs";

const [command = "help", ...rest] = process.argv.slice(2), flags = {}, words = [];
const TAKES = new Set(["to", "accent", "name", "agents", "base", "out", "max", "width", "theme", "why", "storage-state", "tasks", "origin"]);
for (let i = 0; i < rest.length; i++) { const m = rest[i].match(/^--([\w-]+)(?:=(.*))?$/); if (!m || /^(show|find)$/.test(command) && !/^(jsx|whole|help)$/.test(m[1])) words.push(rest[i]); // show --gap-peer: a token, not an option
  else flags[m[1]] = m[2] ?? (TAKES.has(m[1]) ? rest[++i] : true); }
const say = t => process.stdout.write(t + "\n"), stop = (t, code = 2) => { process.stderr.write(t + "\n"); process.exit(code); };
// "| head" closes the pipe early. The work still ends, without a crash on the screen.
for (const s of [process.stdout, process.stderr]) s.on("error", e => { if (e.code !== "EPIPE") throw e; });
const ADDRESS = `https://github.com/novustechdev/novus-design-ui/releases/download/v${design.version}/novus-design-kit-${design.version}.tgz`;
// Settings that start the kit by themselves use the copy in the product. Without one they name the release, never npm, where the name alone is the old design.
const START_KIT = () => existsSync("node_modules/novus-design-kit/package.json") ? ["--no", "novus-design-kit"] : ["-y", ADDRESS];
const here = p => relative(process.cwd(), p) || ".";

const HELP = `novus-design-kit ${design.version}

  init [--to public/design]     copy the kit's files into this product, and tell its assistants about it
       [--agents all|none|claude,codex,cursor,copilot] [--mcp] [--hook]
  find <words>                  search components, rules, tokens, icons and pages, also by the names other kits use
  show <name> [--jsx]           one component with its markup, one rule (C2), one token (--gap-peer), one page (list),
                                one class (s-sel), one guide (charts), one script (charts.js)
  list <what>                   components, rules, tokens, icons, pages, guides, classes
  add <page> [file]             put a finished page into this product: list, record, form, settings, decision, dashboard,
                                sign-in, empty, error and more. A file that ends in .tsx, .jsx, .vue or .svelte is written for that
  check <paths>                 say what is not in the kit, and what to write instead
       [--json] [--look] [--words] [--chars] [--github]
  look <page or address>        pictures in light and dark at 1440 and 390 px, what only a browser can see, and what is
       [--width 390] [--theme dark] [--out folder]   over the budget of the page's kind, with every tab pressed
       [--storage-state state.json]                  a Playwright storage state, for pages behind a sign-in
  look --budget [pages]         every page in one browser at both widths, its counts kept in novus-budget.json (R7)
       [--write] [--why "reason"] [--tasks presses.json] [--origin http://localhost:5173] [--storage-state state.json]
  pdf <document> [file.pdf]     print a report, slides or a letter, and stop when something does not fit
  theme --accent "#0F766E"      a product's own accent, checked for contrast in both themes
  doctor                        which version this product has, whether a copy has changed, whether two versions are mixed
  mcp                           the same, as a tool server for an assistant

  https://ui-kit.novustech.dev/   Version 0.x, the previous design: https://ui-kit.novustech.dev/v0/`;

/* ---- init */
const COPY = ["kit.css", "kit.min.js", "tokens.css", "components.css", "patterns.css", "kit.js", "charts.js", "tables.js", "colour.js", "fields.js", "filters.js"], MORE = { public: "public.css", documents: "documents.css" };
const START = "<!-- novus-design-kit: start. Written by npx novus-design-kit init. Change the kit, not these lines. -->", END = "<!-- novus-design-kit: end -->";
const contract = to => readFileSync(join(ROOT, "agents/contract.md"), "utf8").replaceAll("{{to}}", to).replaceAll("{{version}}", design.version).replaceAll("{{address}}", ADDRESS).trim();
function between(path, text, head = "") {
  const block = `${START}\n${text}\n${END}`, old = existsSync(path) ? readFileSync(path, "utf8") : null;
  mkdirSync(dirname(path), { recursive: true });
  if (old === null) writeFileSync(path, head + block + "\n");
  else if (old.includes(START) && old.includes(END)) writeFileSync(path, old.slice(0, old.indexOf(START)) + block + old.slice(old.indexOf(END) + END.length));
  else writeFileSync(path, old.trimEnd() + "\n\n" + block + "\n");
  say(`  ${old === null ? "wrote" : "updated"} ${here(path)}`);
}
function intoJson(path, change) {
  let data = {};
  if (existsSync(path)) try { data = JSON.parse(readFileSync(path, "utf8")); } catch { return say(`  left ${here(path)} alone: it is not plain JSON. Add it by hand, see the guide for assistants`); }
  change(data); mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, JSON.stringify(data, null, 2) + "\n"); say(`  wrote ${here(path)}`);
}
const BUNDLERS = /^(vite|next|nuxt|@sveltejs\/kit|@angular\/core|astro|webpack|parcel|@remix-run\/dev|react-scripts)$/;
function init() {
  const dep = existsSync("package.json") ? JSON.parse(readFileSync("package.json", "utf8")) : {}, all = Object.keys({ ...dep.dependencies, ...dep.devDependencies }), bundled = !flags.copy && all.includes("novus-design-kit") && all.some(d => BUNDLERS.test(d));
  const guess = ["public", "static", "wwwroot"].find(d => existsSync(d)) || (bundled ? "public" : null), to = String(flags.to || (guess ? guess + "/design" : "design")).replace(/\/$/, "");
  const old = leftovers(); if (old.length && !flags.force) stop(`This product still uses the 0.x design:\n${old.slice(0, 6).map(x => "  " + x).join("\n")}\n\nTwo designs on one screen are worse than either. Read ${design.site}move.html, then run init --force.`);
  mkdirSync(to, { recursive: true });
  const files = bundled ? ["kit.min.js", "kit.js", "charts.js", "tables.js", "colour.js", "fields.js", "filters.js"] : COPY; for (const f of files) cpSync(join(ROOT, f), join(to, f));
  for (const [k, f] of Object.entries(MORE)) if (flags[k] && existsSync(join(ROOT, f))) { cpSync(join(ROOT, f), join(to, f)); if (k === "documents") cpSync(join(ROOT, "fonts/ttf"), join(to, "fonts/ttf"), { recursive: true }); }
  if (!bundled) { mkdirSync(join(to, "fonts"), { recursive: true }); for (const f of readdirSync(join(ROOT, "fonts"))) if (/\.(woff2|txt)$/.test(f)) cpSync(join(ROOT, "fonts", f), join(to, "fonts", f)); }
  cpSync(join(ROOT, "icons/icons.svg"), join(to, "icons.svg"));
  say(`Novus design system ${design.version}\n  copied ${files.join(", ")}${bundled ? "" : ", fonts"} and icons.svg into ${to}/${bundled ? ". The stylesheets and fonts come from the package" : ""}`);
  const pick = String(flags.agents ?? "all"), want = a => pick === "all" || pick.split(",").includes(a), text = contract(to).replace("{{files}}", bundled
    ? `Its look comes from the package, imported once: \`import "novus-design-kit/kit.css"\`. Its icons and behaviour are in \`${to}/\`. Never edit either.` : `Its files are in \`${to}/\`. Never edit them.`);
  if (pick !== "none") {
    if (want("claude")) { between("CLAUDE.md", text); mkdirSync(".claude/skills/novus-design", { recursive: true }); writeFileSync(".claude/skills/novus-design/SKILL.md", readFileSync(join(ROOT, "agents/skill.md"), "utf8").replaceAll("{{to}}", to).replaceAll("{{version}}", design.version)); say("  wrote .claude/skills/novus-design/SKILL.md"); }
    if (want("codex")) between("AGENTS.md", text);
    if (want("copilot")) between(".github/copilot-instructions.md", text);
    if (want("cursor")) between(".cursor/rules/novus-design.mdc", text, "---\ndescription: Novus design system. Use for every screen, style, icon and text a person sees\nglobs: [\"**/*.{html,css,js,jsx,ts,tsx,vue,svelte,razor}\"]\nalwaysApply: false\n---\n");
  }
  if (flags.mcp) intoJson(".mcp.json", d => ((d.mcpServers ??= {})["novus-design"] = { command: "npx", args: [...START_KIT(), "mcp"] }));
  if (flags.hook) intoJson(".claude/settings.json", d => { const all = ((d.hooks ??= {}).PostToolUse ??= []), cmd = `npx ${START_KIT().join(" ")} hook`; for (const x of all) x.hooks = (x.hooks || []).filter(h => !/novus-design-kit/.test(h.command || "")); d.hooks.PostToolUse = [...all.filter(x => x.hooks.length), { matcher: "Edit|Write", hooks: [{ type: "command", command: cmd }] }]; });
  say(`\nNext
  1. ${bundled ? 'import "novus-design-kit/kit.css" once, at the root, before the product\'s own stylesheet.' : "Load kit.css, the whole look in one file, then the product's own stylesheet, and kit.min.js with defer (N2)."}
  2. npx novus-design-kit add list ${bundled ? "src/List.tsx" : (to.includes("/") ? to.split("/")[0] + "/" : "") + "list.html"}
  3. npx novus-design-kit check ${bundled ? "src" : to.split("/")[0]}
  4. npx novus-design-kit look ${bundled ? "http://localhost:5173" : (to.includes("/") ? to.split("/")[0] + "/" : "") + "list.html"}
  5. Put the product's own favicon at /favicon.svg. guides/ICONS.md makes one from its mark.${existsSync("node_modules/novus-design-kit/package.json") ? "" : `\n  The commands need the package here: npm install ${ADDRESS}`}`);
}

/* ---- add */
function add() {
  // A page says its kind in data-page (R1), so the kind is a name too: decision is the approve page.
  const [asked = "", file] = words, name = { decision: "approve" }[asked] || asked, pages = design.templates, t = pages.find(x => x.name === name || basename(x.file) === name);
  if (!t) stop(`${name ? `There is no page called ${name}.` : "Name a page."} ${near(name || "", pages.map(x => x.name)) ? `Did you mean ${near(name, pages.map(x => x.name))}?` : ""}\n${pages.map(x => `  ${x.name.padEnd(18)}${x.about}`).join("\n")}`);
  const out = file || join(existsSync("public") && /html$/.test(t.file) ? "public" : ".", basename(t.file)); if (existsSync(out) && !flags.force) stop(`${out} is already there. Name another file, or add --force.`);
  mkdirSync(dirname(resolve(out)), { recursive: true });
  if (!/html$/.test(t.file)) cpSync(join(ROOT, t.file), out);
  else if (t.kind === "document") {
    // A document is opened from the disk, so it finds its stylesheets by a path of its own.
    const near = ["public/design", "static/design", "wwwroot/design", "design", "src/design"].find(d => existsSync(join(d, "documents.css"))) || "node_modules/novus-design-kit", from = relative(dirname(resolve(out)), existsSync(near) ? resolve(near) : ROOT).replaceAll("\\", "/") || ".";
    writeFileSync(out, readFileSync(join(ROOT, t.file), "utf8").replace(/href="\.\.\/(tokens|documents)\.css"/g, `href="${from}/$1.css"`));
    if (!existsSync(join(dirname(resolve(out)), "logos"))) cpSync(join(ROOT, "documents/logos"), join(dirname(resolve(out)), "logos"), { recursive: true });
    return say(`Wrote ${here(resolve(out))} and logos/ beside it: ${t.about}\nThen: npx novus-design-kit pdf ${here(resolve(out))}`);
  }
  else { const page = readFileSync(join(ROOT, t.file), "utf8").replaceAll("/design/", String(flags.base || "/design/").replace(/\/?$/, "/")); writeFileSync(out, forFile(page, out, t.about) ?? page); }
  say(`Wrote ${here(resolve(out))}: ${t.about}\nChange the words and the rows. Keep the order of the zones (P1). Take out the menu rows and links this product does not have.\nThen: npx novus-design-kit check ${here(resolve(out))}, and look ${/html$/.test(out) ? here(resolve(out)) : "at it where it runs"}`);
}

/* ---- doctor */
function leftovers(limit = 12) {
  const hits = [], dep = existsSync("package.json") ? JSON.parse(readFileSync("package.json", "utf8")) : {};
  const v = { ...dep.dependencies, ...dep.devDependencies }["novus-design-kit"]; if (v && /^[\^~]?0\./.test(v)) hits.push(`package.json asks for novus-design-kit ${v}`);
  const OLD = /Carlito|shared\/design-system\/novus|novus-design-kit\/(console\.css|js\/novus-)|NovusDesign(Web|Blazor)|class="[^"]*\b(btn--primary|modal__foot|field__label|appbar|tablewrap)\b/;
  (function walk(dir, deep) {
    if (deep > 7 || hits.length >= limit) return;
    for (const f of readdirSync(dir)) {
      if (/^(node_modules|dist|build|bin|obj|\.git|vendor|coverage|\.next)$/.test(f)) continue;
      const p = join(dir, f); let s; try { s = statSync(p); } catch { continue; }
      if (s.isDirectory()) walk(p, deep + 1);
      else if (/\.(html|css|jsx?|tsx?|vue|svelte|razor|cshtml)$/.test(f) && s.size < 4e5 && !/Novus (product )?design system/.test(readFileSync(p, "utf8").slice(0, 400))) { const m = readFileSync(p, "utf8").match(OLD); if (m && hits.length < limit) hits.push(`${here(resolve(p))}: ${m[0].slice(0, 50)}`); }
    }
  })(".", 0);
  return hits;
}
function doctor() {
  let bad = 0; const copies = [];
  (function walk(dir, deep) { if (deep > 7) return; for (const f of readdirSync(dir)) { if (/^(node_modules|dist|\.git|obj)$/.test(f)) continue; const p = join(dir, f); let s; try { s = statSync(p); } catch { continue; } if (s.isDirectory()) walk(p, deep + 1); else if (f === "tokens.css" && /Novus (product )?design system/.test(readFileSync(p, "utf8").slice(0, 400))) copies.push(dir); } })(".", 0);
  say(`novus-design-kit ${design.version}`);
  const dep = existsSync("package.json") ? JSON.parse(readFileSync("package.json", "utf8")) : {}, asks = { ...dep.dependencies, ...dep.devDependencies }["novus-design-kit"];
  if (asks) say(`  package.json asks for ${asks}`);
  if (!copies.length && !asks) { say("  no copy of the kit here. Run init, or npm install " + ADDRESS + " and import novus-design-kit/kit.css"); bad++; }
  for (const dir of copies) {
    const v = (readFileSync(join(dir, "tokens.css"), "utf8").match(/--novus-kit:\s*"([^"]+)"/) || [, "1.3 or older"])[1];
    say(`  ${here(resolve(dir))}: version ${v}${v === design.version ? "" : `. The newest here is ${design.version}: run init --to ${here(resolve(dir))}`}`); if (v !== design.version) bad++;
    if (v === design.version) for (const h of checkPaths(["tokens.css", "components.css", "patterns.css", "kit.js"].map(f => join(dir, f)).filter(existsSync)).found.filter(h => h.code === "COPY")) { say(`  ${here(resolve(h.file))} was changed here. Put the change in the product's own stylesheet, then run init`); bad++; }
    for (const f of ["components.css", "patterns.css", "icons.svg", "fonts/geist.woff2"]) if (!existsSync(join(dir, f))) { say(`  ${here(resolve(dir))}/${f} is missing`); bad++; }
  }
  if (copies.length > 1) { say("  more than one copy of the kit. Keep one"); bad++; }
  const old = leftovers(); if (old.length) { say(`  the 0.x design is still used, and the two must not be on one screen:\n${old.map(x => "    " + x).join("\n")}`); bad++; }
  say(bad ? `${bad} to put right` : "  all is well"); process.exit(bad ? 1 : 0);
}

/* ---- check */
const ONLY = () => (flags.chars ? "chars" : flags.words ? "words" : flags.look ? "look" : null);
const line = h => `${here(resolve(h.file))}:${h.line}: ${h.what} (${h.code}): ${h.sample}\n    write: ${h.fix}`;
function check() {
  if (flags.kit) { const c = contrast(); c.low.forEach(say); const r = checkPaths(["pages", "templates", "covers", "kit.js", "charts.js", "tables.js", "colour.js", "fields.js", "filters.js"].map(f => join(ROOT, f)).filter(existsSync)); r.found.forEach(h => say(line(h))); say(`${c.pairs} pairs of colours, ${r.files} files, ${c.low.length + r.found.length} found`); process.exit(c.low.length + r.found.length ? 1 : 0); }
  if (!words.length) stop("Name the files or folders to check: npx novus-design-kit check src");
  let r; try { r = checkPaths(words, { only: ONLY() }); } catch (e) { stop(e.message); }
  if (flags.json) say(JSON.stringify({ version: design.version, files: r.files, found: r.found, passed: r.passed }, null, 1));
  else if (flags.github) { for (const h of r.found) say(`::error file=${here(resolve(h.file))},line=${h.line},title=${h.code}::${h.what}: ${h.sample}. Write: ${h.fix}`); say(`${r.found.length} found in ${r.files} files`); }
  else {
    const most = +(flags.max || 200); r.found.slice(0, most).forEach(h => say(line(h)));
    if (r.found.length > most) say(`... and ${r.found.length - most} more. Add --max ${r.found.length} to see them all`);
    if (r.passed) say(`${r.passed} ${r.passed > 1 ? "pages" : "page"} over budget passed over: novus-budget.json keeps the counts, and none rose (R7)`);
    say(r.found.length ? `\n${r.found.length} found in ${r.files} files. "npx novus-design-kit show C2" explains a rule` : `Nothing found in ${r.files} files. This cannot see what a page looks like. Now: npx novus-design-kit look <page>`);
  }
  process.exit(r.found.length ? 1 : 0);
}
/* After an assistant has changed a file: what it reads on stdin names the file, and what it gets back is what to fix. A page that
   novus-budget.json keeps is not stopped for being over its budget, while no count rises (R7): checkPaths sees to it. */
function hook() {
  let d; try { d = JSON.parse(readFileSync(0, "utf8")); } catch { process.exit(0); }
  const f = d?.tool_input?.file_path; if (!f || !existsSync(f) || !/\.(css|scss|html|jsx?|tsx?|vue|svelte|razor|cshtml)$/.test(f) || /\.(test|spec)\./.test(f)) process.exit(0);
  const found = checkPaths([f]).found; if (!found.length) process.exit(0);
  process.stderr.write(`Not in the Novus design system:\n${found.slice(0, 15).map(line).join("\n")}\n${found.length > 15 ? `... and ${found.length - 15} more\n` : ""}`); process.exit(2);
}

/* ---- look */
const finding = f => `  ${f.code && !f.what.startsWith(f.code + " ") ? `${f.code} ` : ""}${f.what}${f.where?.length ? `\n      at ${f.where.join(", ")}` : ""}${f.fix ? `\n      write: ${f.fix}` : ""}`;
async function see() {
  const { look, lookBudget, summary } = await import("../tools/look.mjs"), storage = flags["storage-state"] ? String(flags["storage-state"]) : null;
  if (flags.why && !flags.write) stop('--why goes with --write: npx novus-design-kit look --budget --write --why "History moves to a tab in May"');
  if (flags.budget) return budgetLook(lookBudget, summary, storage);
  if (!words.length) stop("Name a page or an address: npx novus-design-kit look public/list.html");
  let bad = 0;
  for (const w of words) {
    let r; try { r = await look(w, { out: String(flags.out || ".novus-look"), storage, ...(flags.width ? { widths: String(flags.width).split(",").map(Number) } : {}), ...(flags.theme ? { themes: [String(flags.theme)] } : {}) }); } catch (e) { stop(e.message, 1); }
    say(`${w}\n${r.pictures.map(p => `  ${here(resolve(p.file))}`).join("\n")}`); for (const l of summary(r.budget)) say(`  ${l}`); for (const f of r.found) say(finding(f)); bad += r.found.length;
  }
  say(`\n${bad ? `${bad} found in the browser. ` : "Nothing found in the browser. "}Open the pictures and read them: the title, the state, the one solid button, what touches, what is cut`); process.exit(bad ? 1 : 0);
}
/* Every page in one browser, held to its kind's budget, and the counts kept in novus-budget.json (R7, R8, R6). */
async function budgetLook(lookBudget, summary, storage) {
  let r; try { r = await lookBudget(words, { write: !!flags.write, why: flags.why ? String(flags.why) : "", storage, tasks: flags.tasks ? String(flags.tasks) : null, origin: flags.origin ? String(flags.origin) : null, out: flags.out ? String(flags.out) : null }); } catch (e) { stop(e.message, 1); }
  for (const page of [...new Set(r.states.map(m => m.page))]) { say(page); for (const l of summary(r.states.filter(m => m.page === page))) say(`  ${l}`); }
  if (r.found.length) { say("\nOver the budget"); for (const f of r.found) say(`${f.page}\n${finding(f)}`); }
  if (r.kept.length) { say(`\nKept in ${here(r.file)}, and no count rose`); for (const f of r.kept) say(`${f.page}\n${finding({ ...f, fix: null })}`); }
  if (r.review.length) { say("\nFor a person to decide"); for (const f of r.review) say(`${finding(f)}\n      on ${f.pages.join(", ")}`); }
  say(`\n${r.found.length ? `${r.found.length} over the budget. ` : "Nothing over the budget. "}${r.wrote ? `Wrote ${here(r.file)}. ` : ""}Open the pages and read them too: a count is not a design review`);
  process.exit(r.found.length ? 1 : 0);
}

/* ---- */
if (flags.help || flags.h) { say(HELP); process.exit(0); }
const run = {
  init, add, doctor, check, hook, look: see,
  pdf: async () => { if (!words.length) stop("Name the document: npx novus-design-kit pdf docs/report.html"); const { spawnSync } = await import("node:child_process"); process.exit(spawnSync(process.execPath, [join(ROOT, "documents/make_pdf.mjs"), ...words, ...(flags.check ? ["--check"] : [])], { stdio: "inherit" }).status ?? 1); },
  find: () => say(find(words.join(" "))), show: () => { const t = show(words.join(" "), { jsx: flags.jsx, whole: flags.whole }); t ? say(t) : stop(`Nothing is called ${words.join(" ")}.\n\n${find(words.join(" "))}`, 1); }, list: () => say(list(words[0])),
  theme: () => { const r = theme(flags.accent, flags.name); r.problems.length ? stop(r.problems.join("\n"), 1) : flags.out ? (writeFileSync(flags.out, r.css), say(`Wrote ${flags.out}. Load it after patterns.css`)) : say(r.css); },
  mcp: async () => (await import("../tools/mcp.mjs")).serve(), version: () => say(design.version), help: () => say(HELP), "--help": () => say(HELP), "--version": () => say(design.version), "-h": () => say(HELP), "-v": () => say(design.version)
};
if (!run[command]) stop(`There is no command called ${command}.\n\n${HELP}`);
await run[command]();
