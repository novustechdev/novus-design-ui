/* npm test. The kit's own promises: the checker finds what it must, stays quiet on what is right, and the command does what it says. */
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkText, checkPaths, contrast, design, ROOT, ratio, sentences } from "../tools/check.mjs";
import { budget } from "../tools/budget.mjs";
import { judge, SIGHT, wholeRecord } from "../tools/look.mjs";
import { find, show } from "../tools/lookup.mjs";
import { theme } from "../tools/theme.mjs";
import { minCss, minJs } from "../tools/bundle.mjs";
import { brotliCompressSync } from "node:zlib";
const BIN = join(ROOT, "bin/novus.mjs"), codes = (code, file = "a.html") => checkText(code, file).map(h => h.code), run = (args, cwd) => spawnSync("node", [BIN, ...args], { cwd, encoding: "utf8" });

test("the checker finds what is not in the kit", () => {
  const bad = [
    ['<button class="s-button">Save</button>', "C1"], ['<button class="btn btn--primary">Save</button>', "OLD"], ["<button>Save</button>", "C2"], ['<i class="s-btn3" style="color:red">a</i>', "C1"],
    ['<svg><use href="/design/icons.svg#trash-can"/></svg>', "I1"], ['<button class="s-icbtn"><svg></svg></button>', "Y2"], ['<img src="a.png">', "Y5"], ['<input class="s-input" name="a">', "F4"],
    ['<button class="s-btn">Save</button><button class="s-btn">Send</button>', "C2"], ['<div class="s-card"><div class="s-card"></div></div>', "E5"], ['<script src="https://cdn.example.com/a.js"></script>', "C10"],
    ['<p class="s-hint">Please enter a valid amount</p>', "W8"], ["<p>Wait \u2014 then go</p>", "W9"], ['<h1 class="s-h1">A very long title for a small page</h1>', "W2"], ['<select name="a"></select>', "C10"]];
  for (const [code, want] of bad) assert.ok(codes(code).includes(want), `${want} was not found in ${code}: ${codes(code)}`);
  const css = [["color:#0B5FB8", "C1"], ["gap:10px", "L1"], ["padding:14px", "L11"], ["margin-top:8px", "L2"], ["border-radius:6px", "E3"], ["box-shadow:0 2px 4px #000", "E4"], ["z-index:99", "E6"], ["border-left:4px solid var(--accent)", "E2"], ["text-transform:uppercase", "C4"], ["font-size:14px", "C1"], ["font-family:Inter", "C1"], ["color:var(--text-grey)", "C1"], ["transition:all .3s", "V2"], ["background:linear-gradient(red,blue)", "E5"]];
  for (const [rule, want] of css) assert.ok(codes(`.x{${rule}}`, "a.css").includes(want), `${want} was not found in ${rule}`);
  assert.ok(codes(".s-btn{color:var(--text)}", "a.css").includes("C1"), "a component written again");
});
test("it reads JSX, Vue and class lists in scripts", () => {
  assert.ok(codes('export const A = () => <button className="s-buton" onClick={() => a > b}>Go</button>;', "a.tsx").includes("C1"));
  assert.ok(codes('el.classList.add("s-hiden")', "a.js").includes("C1"));
  assert.deepEqual(codes('export const A = ({ on }) => <button type="button" className={on ? "s-btn" : "s-btn s-btn3"} onClick={() => go(a > b)}>Approve request</button>;', "a.tsx"), []);
});
test("it says what to write instead", () => {
  assert.match(checkText('<button class="s-button">Save</button>', "a.html")[0].fix, /s-btn/);
  assert.match(checkText(".x{gap:10px}", "a.css")[0].fix, /--gap-peer/);
});
test("novus-ok passes one line and no other", () => {
  assert.deepEqual(codes(".x{gap:10px} /* novus-ok: the map needs it */", "a.css"), []);
  assert.equal(codes(".x{gap:10px} /* novus-ok */\n.y{gap:10px}", "a.css").length, 1);
});
test("every example in the guides and every finished page is clean", () => {
  // An example shows one part, so how many stand in a row of acts or of tabs is the page's to say (P4, M20).
  for (const c of design.components) for (const m of c.markup) assert.deepEqual(checkText(m, "part.html").filter(h => !["C2", "F4", "Y7", "P4", "M20"].includes(h.code)).map(h => `${h.line} ${h.what} ${h.sample}`), [], c.name);
  for (const f of readdirSync(join(ROOT, "pages"))) assert.deepEqual(checkText(readFileSync(join(ROOT, "pages", f), "utf8"), f).map(h => `${h.line} ${h.what} ${h.sample}`), [], f);
  for (const f of readdirSync(join(ROOT, "pages"))) assert.doesNotMatch(readFileSync(join(ROOT, "pages", f), "utf8"), /\{\{/, f);
});
test("every ink can be read on its ground", () => assert.deepEqual(contrast().low, []));
test("what a component cites exists", () => {
  for (const [name, to] of Object.entries(design.aliases)) assert.ok(to.length, name);
  for (const c of design.components) { assert.ok(c.about, `${c.name} has no first line`); assert.ok(c.markup.length || c.table || c.rules.length || c.about.length > 40, `${c.name} shows nothing`); }
});
test("links say where they go, and a new tab is only for leaving (M21 to M23)", () => {
  const bad = [['<a href="/rules">click here</a>', "M23"], ['<a href="/rules">Read more</a>', "M23"], ['<a href="https://a.org/x">https://a.org/x</a>', "M23"],
    ['<a href="/requests/REQ-1" target="_blank">REQ-1</a>', "M22"], ['<a href="https://www.w3.org" target="_blank">W3C</a>', "M22"], ['<div onclick="go(1)">REQ-2</div>', "M21"]];
  for (const [code, want] of bad) assert.ok(codes(code).includes(want), `${want} was not found in ${code}: ${codes(code)}`);
  assert.ok(codes("export const R = ({ p }) => <li onClick={() => open(p.id)}>{p.id}</li>;", "a.tsx").includes("M21"));
  const good = ['<a href="https://www.w3.org" target="_blank" rel="noopener">The W3C rules <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#external"/></svg><span class="s-sr"> (opens a new tab)</span></a>',
    '<button class="s-btn s-btn3" type="button" onclick="save()">Save</button>', '<a href="/teams/12">Field sales</a>', '<tr tabindex="0" onclick="go(3)"><td><a href="/p/3">REQ-3</a></td></tr>'];
  for (const code of good) assert.deepEqual(codes(code).filter(c => /^M2/.test(c)), [], code);
});
test("each component says what other kits call it", () => {
  assert.deepEqual(design.components.find(c => c.name === "Way back").called, ["breadcrumb"]);
  const pm = design.components.find(c => c.name === "Person menu").called;
  assert.ok(pm.includes("user menu") && pm.includes("tenant switcher"), pm.join(", ")); assert.ok(!pm.includes("popover"), "an example is not a name");
  assert.ok(design.components.filter(c => c.called.length).length >= 30);
  assert.match(show("way back"), /Other kits call it breadcrumb\./);
  assert.match(readFileSync(join(ROOT, "site/way-back.html"), "utf8"), /<p class="doc-also">Other kits call it breadcrumb\.<\/p>/);
});
test("names from other kits lead somewhere", () => {
  assert.match(find("modal"), /Dialog/); assert.match(show("snackbar"), /s-toast/); assert.match(show("c2"), /solid/); assert.match(show("--gap-peer"), /gap/); assert.match(show("list"), /<main/);
  assert.match(find("zzzqqq"), /Do not invent/); assert.equal(show("zzzqqq"), null);
});
test("an accent is made, or refused with a reason", () => {
  for (const a of ["#0F766E", "#1D4ED8", "#0369A1", "#BE185D"]) { const r = theme(a); assert.deepEqual(r.problems, []); assert.deepEqual(contrast({ light: r.light, dark: r.dark }).low, []); }
  for (const a of ["#16A34A", "#DC2626", "#7C3AED", "#F59E0B", "#888888", "blue"]) assert.ok(theme(a).problems.length, a);
});
test("init, add, check and doctor in an empty product", () => {
  const dir = mkdtempSync(join(tmpdir(), "novus-")); writeFileSync(join(dir, "CLAUDE.md"), "# My product\n\nMy own words.\n");
  let r = run(["init", "--to", "public/design", "--mcp", "--hook"], dir); assert.equal(r.status, 0, r.stderr);
  for (const f of ["public/design/tokens.css", "public/design/icons.svg", "public/design/fonts/geist.woff2", "AGENTS.md", ".claude/skills/novus-design/SKILL.md", ".cursor/rules/novus-design.mdc", ".github/copilot-instructions.md", ".mcp.json", ".claude/settings.json"]) assert.ok(existsSync(join(dir, f)), f);
  run(["init", "--to", "public/design", "--mcp", "--hook"], dir);
  const claude = readFileSync(join(dir, "CLAUDE.md"), "utf8"); assert.match(claude, /My own words\./); assert.equal(claude.split("novus-design-kit: start").length, 2); assert.doesNotMatch(claude, /\{\{/);
  assert.equal(JSON.parse(readFileSync(join(dir, ".claude/settings.json"), "utf8")).hooks.PostToolUse.length, 1);
  r = run(["add", "list", "public/requests.html"], dir); assert.equal(r.status, 0, r.stderr); assert.equal(run(["add", "list", "public/requests.html"], dir).status, 2, "it must not write over a file");
  r = run(["check", "public"], dir); assert.equal(r.status, 0, r.stdout); r = run(["doctor"], dir); assert.equal(r.status, 0, r.stdout);
  writeFileSync(join(dir, "public/design/components.css"), readFileSync(join(dir, "public/design/components.css"), "utf8") + "\n.s-btn{color:red}\n"); assert.equal(run(["doctor"], dir).status, 1);
  writeFileSync(join(dir, "public/old.html"), '<button class="btn btn--primary">Save</button>'); assert.match(run(["doctor"], dir).stdout, /0\.x design is still used/);
});
test("the hook tells an assistant what to fix", () => {
  const dir = mkdtempSync(join(tmpdir(), "novus-")), f = join(dir, "a.html"); writeFileSync(f, '<button class="s-button">Save</button>');
  const r = spawnSync("node", [BIN, "hook"], { input: JSON.stringify({ tool_input: { file_path: f } }), encoding: "utf8" }); assert.equal(r.status, 2); assert.match(r.stderr, /s-btn/);
  writeFileSync(f, "<p>Fine</p>"); assert.equal(spawnSync("node", [BIN, "hook"], { input: JSON.stringify({ tool_input: { file_path: f } }), encoding: "utf8" }).status, 0);
});
test("the tool server answers", async () => {
  const p = spawn("node", [BIN, "mcp"]), lines = []; let rest = "";
  p.stdout.on("data", d => { rest += d; const all = rest.split("\n"); rest = all.pop(); lines.push(...all.map(l => JSON.parse(l))); });
  const ask = [{ id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } }, { method: "notifications/initialized" }, { id: 2, method: "tools/list" }, { id: 3, method: "tools/call", params: { name: "show", arguments: { name: "modal" } } }, { id: 4, method: "tools/call", params: { name: "check", arguments: { file: "a.html", code: '<a class="s-link">x</a>' } } }, { id: 5, method: "nope" }, { id: 6, method: "tools/call", params: { name: "find", arguments: {} } }];
  for (const m of ask) p.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...m }) + "\n"); p.stdin.end(); await new Promise(done => p.on("close", done));
  const by = Object.fromEntries(lines.map(l => [l.id, l])); assert.equal(lines.length, 6); assert.equal(by[1].result.protocolVersion, "2025-06-18"); assert.equal(by[2].result.tools.length, 6);
  assert.match(by[3].result.content[0].text, /s-dialog/); assert.match(by[4].result.content[0].text, /not a class of the kit/); assert.equal(by[5].error.code, -32601); assert.equal(by[6].result.isError, true);
});
test("the version is one number everywhere", () => {
  const v = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).version; assert.equal(design.version, v);
  for (const f of ["tokens.css", "kit.js"]) assert.ok(readFileSync(join(ROOT, f), "utf8").includes(`"${v}"`), f); assert.match(readFileSync(join(ROOT, "CHANGELOG.md"), "utf8"), new RegExp(`^## ${v.replaceAll(".", "\\.")}`, "m"));
  const minor = v.split(".").slice(0, 2).join("."), read = f => readFileSync(join(ROOT, f), "utf8");
  for (const f of ["tokens.css", "components.css", "patterns.css", "public.css", "documents.css", "kit.js", "charts.js", "tables.js", "colour.js", "fields.js", "filters.js", "lines.js"]) assert.match(read(f), new RegExp(`^/\\* Novus (product )?design system ${minor.replace(".", "\\.")},`), `the head of ${f}`);
  for (const f of ["COMPONENTS.md", "DESIGN-LANGUAGE.md"]) assert.ok(read(f).includes(`Version ${minor}, `), `the first line of ${f}`);
  assert.ok(read("documents/README-template.md").includes(`Novus design system ${minor}`), "the README template");
  for (const words of [`New in ${minor}`, `Everything in ${minor}`]) assert.ok(read("site-src/home.html").includes(words), `the home page says "${words}"`);
});
test("nothing that belongs inside is in the package", () => {
  const files = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: ROOT, encoding: "utf8" }))[0].files.map(f => f.path);
  assert.ok(files.length > 60); assert.equal(files.filter(f => /^(pilot|novatrace|site|LOCAL)/.test(f)).length, 0);
  for (const f of files) if (/\.(md|css|js|mjs|html|json|txt)$/.test(f)) assert.doesNotMatch(readFileSync(join(ROOT, f), "utf8"), /\/home\/\w|\/Users\/\w/, f);
});
test("every way to install it works today, and none can bring the old design", () => {
  const md = ["README.md", "CONTRIBUTING.md", "CLAUDE.md", "agents/contract.md", "agents/skill.md", ...readdirSync(join(ROOT, "guides")).filter(f => f.endsWith(".md")).map(f => "guides/" + f)], address = `/releases/download/v${design.version}/novus-design-kit-${design.version}.tgz`;
  for (const f of md) {
    const text = readFileSync(join(ROOT, f), "utf8");
    for (const [, where] of text.matchAll(/novus-design-ui(\/releases\/download\/\S+?\.tgz)/g)) assert.equal(where, address, `${f}: the address names another version`);
    for (const block of text.match(/^```[\s\S]*?^```/gm) || []) assert.doesNotMatch(block, /npm (i|install) (-\S+ )*novus-design-kit(?!@0)|npx -y novus-design-kit/, `${f}: npm may still give 0.x under this name`);
  }
  const start = dir => { assert.equal(run(["init", "--to", "public/design", "--mcp", "--hook"], dir).status, 0); return [JSON.parse(readFileSync(join(dir, ".mcp.json"), "utf8")).mcpServers["novus-design"].args, readFileSync(join(dir, ".claude/settings.json"), "utf8"), readFileSync(join(dir, "CLAUDE.md"), "utf8")]; };
  const bare = start(mkdtempSync(join(tmpdir(), "novus-"))); assert.ok(bare[0][1].endsWith(address)); assert.ok(bare[1].includes(address)); assert.ok(bare[2].includes(address)); assert.doesNotMatch(bare[2], /\{\{/);
  const has = mkdtempSync(join(tmpdir(), "novus-")); mkdirSync(join(has, "node_modules/novus-design-kit"), { recursive: true }); writeFileSync(join(has, "node_modules/novus-design-kit/package.json"), "{}");
  const own = start(has); assert.deepEqual(own[0], ["--no", "novus-design-kit", "mcp"]); assert.match(own[1], /npx --no novus-design-kit hook/);
});
test("output that is cut short does not crash, and the work is still done", () => {
  const dir = mkdtempSync(join(tmpdir(), "novus-")), cut = a => spawnSync("bash", ["-c", `node "$0" ${a} | head -1`, BIN], { cwd: dir, encoding: "utf8" });
  for (const a of ["list classes", "show --whole list", "find button"]) assert.equal(cut(a).stderr, "", a);
  assert.equal(cut("init --to public/design --mcp --hook").stderr, ""); for (const f of ["CLAUDE.md", "AGENTS.md", ".mcp.json", ".claude/settings.json"]) assert.ok(existsSync(join(dir, f)), f);
});
test("show answers for everything a text of the kit names", () => {
  const shown = (...a) => { const r = run(["show", ...a], ROOT); assert.equal(r.status, 0, a.join(" ") + r.stderr); return r.stdout; };
  for (const [q, want] of [["--gap-peer", /--gap-peer {2}\(/], ["Field", /^Field {2}\(/], ["s-sel", /class of Table/], [".s-sel", /class of Table/], ["charts.js", /NovusChart\(/], ["kit.js", /behaviour/], ["guides/CHARTS.md", /^# Charts/], ["charts", /^# Charts/], ["C2", /^C2\./], ["modal", /^Dialog/], ["list", /s-tbl/]]) assert.match(shown(q), want, q);
  for (const k of design.classes) assert.ok(show(k), `show ${k}`);
  for (const c of design.components) { assert.ok(show(c.name).startsWith(c.name + "  ("), c.name); for (const m of c.markup) assert.deepEqual([...m.matchAll(/ style="([^"]*)"/g)].map(x => x[1]).filter(s => !/^(--[\w-]+: *[^;]+;? *)+$/.test(s)), [], `${c.name} has a style in its example`); }
  for (const g of ["ACCESS", "ASSISTANTS", "WORDS"]) for (const [, f] of readFileSync(join(ROOT, `guides/${g}.md`), "utf8").matchAll(/`(?:npx novus-design-kit )?show ([^`]+)`/g)) shown(...f.split(" "));
});
test("each menu colour and each cover light can be read, and nothing else can be chosen", () => {
  const css = readFileSync(join(ROOT, "tokens.css"), "utf8"), luminance = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const sets = [...css.matchAll(/:root\[data-menu="(\w+)"\][^{]*\{([^}]+)\}/g)].map(m => [m[1], Object.fromEntries([...m[2].matchAll(/--([\w-]+):(#[0-9A-F]{6})/gi)].map(x => [x[1], x[2]]))]);
  assert.equal(sets.length, 9, "three menus, each in light, dark and the device's dark");
  for (const [name, c] of sets) for (const [ink, ground, floor] of [["rail-text", "rail", 4.5], ["rail-head", "rail", 4.5], ["rail-ink", "rail-on", 4.5], ["rail-ink", "rail-hover", 4.5], ["rail-mark", "rail", 4.5], ["rail-logo", "rail", 4.5]])
    assert.ok(ratio(c[ink], c[ground]) >= floor, `${name}: --${ink} on --${ground} is ${ratio(c[ink], c[ground]).toFixed(2)}`);
  const lights = [...css.matchAll(/:root\[data-light="(\w+)"\]\{--cover-light:(#[0-9A-F]{6})\}/gi)].map(m => m[2]);
  assert.equal(lights.length, 4);
  for (const light of [...lights, "#6DABE6", "#86BDF7"]) for (const cover of ["#0A1E33", "#0D1A28", "#00457A", "#0B2C4B"]) assert.ok(ratio(light, cover) >= 3, `${light} on ${cover}`);
  assert.ok(codes('<html lang="en" data-menu="green"></html>').includes("T10"));
  assert.ok(codes('<html lang="en" data-light="red"></html>').includes("T11"));
  assert.deepEqual(codes('<html lang="en" data-menu="pale" data-light="orange"></html>').filter(c => /^T1[01]$/.test(c)), []);
});
test("the chart stack is blue at the base and gold at the head, and fewer series drop the middle (G4, G6, G14)", () => {
  const css = readFileSync(join(ROOT, "tokens.css"), "utf8"), light = css.slice(0, css.indexOf("[data-theme=\"dark\"]"));
  const get = n => (light.match(new RegExp(`--${n}:(#[0-9A-F]{6})`, "i")) || [])[1];
  const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
  const stack = [1, 2, 3, 4].map(n => get("chart-" + n));
  for (let i = 1; i < 4; i++) assert.ok(lum(stack[i]) > lum(stack[i - 1]), `chart-${i + 1} is lighter than chart-${i}`);
  for (const n of [1, 2, 3, 4]) assert.ok(ratio(get(`chart-${n}-edge`), get("surface")) >= 3, `chart-${n}-edge on surface`);
  assert.ok(ratio(get("chart-4"), get("warning")) >= 1.3, "gold stays apart from the warning amber");
  const js = readFileSync(join(ROOT, "charts.js"), "utf8");
  assert.match(js, /STACK = \{ 1: \[1\], 2: \[1, 4\], 3: \[1, 2, 4\], 4: \[1, 2, 3, 4\] \}/);
  const kit = readFileSync(join(ROOT, "components.css"), "utf8");
  assert.ok(!/\.s-av:is\([^)]*s-c4/.test(kit), "initials never take gold");
});
test("a document keeps the logo as it is drawn (D6)", () => {
  assert.ok(codes('<section class="d-slide"><img src="logos/novus-wordmark-white.png" alt="Novus"></section>', "slides.html").includes("D6"));
  assert.ok(!codes('<section class="d-slide"><img src="logos/novus-logo-white.png" alt="Novus Technologies"></section>', "slides.html").includes("D6"));
  for (const f of ["slides.html", "report.html", "letter.html", "one-page.html"]) assert.ok(!readFileSync(join(ROOT, "documents", f), "utf8").includes("wordmark"), f);
  const deck = readFileSync(join(ROOT, "documents/slides.html"), "utf8"), slides = deck.split("<section").length - 1;
  assert.equal((deck.match(/novus-logo-(colour|white)\.png/g) || []).length, slides, "the logo on every slide");
});
test("the kit is two light files, within the budget of N1", () => {
  const br = f => brotliCompressSync(readFileSync(join(ROOT, f))).length / 1024;
  assert.ok(br("kit.css") <= 30, `kit.css is ${br("kit.css").toFixed(1)} KB`); assert.ok(br("kit.min.js") <= 14, `kit.min.js is ${br("kit.min.js").toFixed(1)} KB`);
  for (const f of ["charts.js", "tables.js", "colour.js", "fields.js", "filters.js", "lines.js"]) assert.ok(br(f) <= 5, `${f} is ${br(f).toFixed(1)} KB`);
  assert.ok(br("icons/icons.svg") <= 5); assert.ok(["fonts/geist.woff2", "fonts/geist-mono.woff2"].reduce((n, f) => n + readFileSync(join(ROOT, f)).length, 0) / 1024 <= 60);
  const css = readFileSync(join(ROOT, "kit.css"), "utf8"), js = readFileSync(join(ROOT, "kit.min.js"), "utf8");
  assert.doesNotMatch(css, /@import/); assert.ok(css.includes(`--novus-kit:"${design.version}"`), "kit.css does not carry the version");
  assert.ok(js.includes(`VERSION = "${design.version}"`), "kit.min.js does not carry the version");
  for (const c of ["s-btn", "s-select", "s-file", "s-loadbar", "s-skel-line", "s-hero"]) assert.ok(css.includes("." + c), c);
  assert.equal((css.match(/\{/g) || []).length, (css.match(/\}/g) || []).length, "the braces do not pair");
});
test("the minifier keeps what a rule says", () => {
  assert.equal(minCss('a  >  b , c{ color : red ; /* x */ margin:calc(1px + 2px) }\n.d :is(.e){x:"a  b"}'), 'a > b,c{color : red;margin:calc(1px + 2px)}.d :is(.e){x:"a  b"}\n');
  assert.equal(minJs('/* a\n b */\nvar a = 1; // keep\n  // gone\n/* one */ var b = "/* not */";\n'), 'var a = 1; // keep\nvar b = "/* not */";\n');
});
test("the checker finds what the kit cannot draw, and a page without its head (C10, N9)", () => {
  assert.ok(codes('<label for="d">From</label><input class="s-input" id="d" type="date">').includes("C10"));
  assert.ok(codes('<input class="s-input" list="l" aria-label="Team"><datalist id="l"><option>A</option></datalist>').includes("C10"));
  assert.ok(codes('<label for="f">Statement</label><input type="file" id="f">').includes("C10"));
  assert.ok(!codes('<label for="f">Statement</label><div class="s-file"><input type="file" id="f"><span class="s-file-n">No file chosen</span></div>').includes("C10"));
  const head = codes('<!doctype html><html lang="en"><head><meta charset="utf-8"></head><body><main><h1>A</h1></main></body></html>');
  assert.equal(head.filter(c => c === "N9").length, 2);
});
test("a public page's body has one way to each place, and the header, the foot and a nav may repeat it (Q23)", () => {
  const page = body => `<!doctype html><html lang="en"><head><title>Requests - novasample</title><meta name="viewport" content="width=device-width, initial-scale=1"></head><body class="s-pub">
<header class="s-pub-hdr"><nav class="s-pub-nav" aria-label="Main"><a href="docs.html">Documentation</a><a href="#talk">Contact</a></nav></header>
<main id="main"><h1>Every request, in one place</h1>${body}</main><footer class="s-pub-foot"><a href="docs.html">Documentation</a><a href="mailto:hello@novasample.example">hello@novasample.example</a></footer></body></html>`;
  const twice = page('<a class="s-btn" href="#talk">Ask for a demo</a><a class="s-btn s-btn3" href="docs.html">Open the documentation</a><p><a href="./docs.html">Read how it works</a></p>');
  assert.ok(codes(twice).includes("Q23"), "a second way to the documentation in the body");
  assert.match(checkText(twice, "a.html").find(h => h.code === "Q23").fix, /header, the foot and a nav may repeat it/);
  assert.ok(codes(page('<a href="mailto:hello@novasample.example">Write to us</a><a href="mailto:hello@novasample.example">hello@novasample.example</a>')).includes("Q23"), "the same address twice");
  assert.deepEqual(codes(page('<a class="s-btn" href="#talk">Ask for a demo</a><a class="s-btn s-btn3" href="docs.html">Open the documentation</a><section id="talk"><a href="mailto:hello@novasample.example">hello@novasample.example</a></section>')).filter(c => c === "Q23"), []);
  assert.deepEqual(codes(page('<nav aria-label="Pages beside this one"><a href="docs.html">Before you start</a></nav><a href="docs.html">Documentation</a><a href="#need">What you need</a><a href="#need">What you need</a>')).filter(c => c === "Q23"), [], "a nav and a part of the page are not counted");
  assert.deepEqual(codes('<main class="s-main"><a href="/requests/REQ-1051">REQ-1051</a><a class="s-btn s-btn3" href="/requests/REQ-1051">Open</a></main>').filter(c => c === "Q23"), [], "a product's screen is not a public page");
  for (const f of readdirSync(join(ROOT, "templates/public")).filter(f => f.endsWith(".html"))) assert.deepEqual(codes(readFileSync(join(ROOT, "templates/public", f), "utf8"), f).filter(c => c === "Q23"), [], f);
});
test("the examples are of no particular trade or country", () => {
  const made = /^(pages|site|platform)\/|^(design\.json|tokens\.json|kit\.css|kit\.min\.js|llms\.txt|CHANGELOG\.md)$|^tests\//;
  const words = /\bLKR\b|\brupees?\b|Sri Lanka|\bLanka\b|\bKandy\b|\bColombo\b|\bPerera\b|\bNuwan\b|\bAnusha\b|\bIshara\b|\bPAY-\d|\bpayees?\b|\bpayments?\b|cbsl\.gov|\+94\b/i;
  const files = execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(f => /\.(md|html|css|js|mjs|py|svg|txt|json)$/.test(f) && !made.test(f));
  const found = files.flatMap(f => readFileSync(join(ROOT, f), "utf8").split("\n").map((line, i) => words.test(line) ? `${f}:${i + 1}: ${line.trim().slice(0, 80)}` : null).filter(Boolean));
  assert.deepEqual(found, [], "an example names one trade or country");
});


/* ---- How much a page holds (R1 to R7, P4, P16, M20, U25, U26), and the words that read like a machine (W2, W3, W8, W9), L8 and F10. */
const screen = (kind, body, after = "") => `<!doctype html><html lang="en"><head><title>Requests - novasample</title><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div class="s-app"><main class="s-main" id="main"><div class="s-view"${kind ? ` data-page="${kind}"` : ""}><div class="s-pg-head"><div class="s-pg-head-main"><div class="s-h1-row"><h1 class="s-h1">Requests</h1><span class="s-tag s-tag--wait">Waiting</span></div></div></div>
${body}</div></main>${after}</div></body></html>`;
const card = (inner = "") => `<section class="s-card"><header><div class="s-card-head"><h2>Why it waits</h2></div></header><div class="s-pad">${inner}<p>Over the team's budget.</p></div></section>`;
const table = rows => `<div class="s-scroll"><table class="s-tbl"><thead><tr><th>Request</th></tr></thead><tbody>${Array.from({ length: rows }, (_, i) => `<tr><td data-label="Request"><a href="/r/${i}">REQ-10${i}</a></td></tr>`).join("")}</tbody></table></div>`;
const btns = (n, solid = false) => Array.from({ length: n }, (_, i) => `<button class="s-btn${solid && !i ? "" : " s-btn3"}" type="button">Act ${i + 1}</button>`).join("");
const more = items => `<div class="s-more"><button class="s-btn s-btn3" type="button" data-pop="m" aria-haspopup="menu" aria-expanded="false">More</button><div class="s-more-menu" id="m" role="menu" hidden>${Array.from({ length: items }, (_, i) => `<button class="s-more-i" type="button" role="menuitem">Item ${i + 1}</button>`).join("")}</div></div>`;
const found = (html, code, file = "a.html") => checkText(html, file).filter(h => h.code === code);
test("a page says its kind with one of seven words, or not at all (R1)", () => {
  assert.equal(found(screen("lists", card()), "R1").length, 1);
  assert.match(found(screen("approve", card()), "R1")[0].fix, /list, record, decision, dashboard, form, settings or sign-in/);
  for (const kind of ["list", "record", "decision", "dashboard", "form", "settings", "sign-in", ""]) assert.deepEqual(found(screen(kind, card()), "R1"), [], kind);
  assert.deepEqual(found('export const V = ({ k }) => <div className="s-view" data-page={k}></div>;', "R1", "a.tsx"), []);
  assert.deepEqual(found('<div class="s-view" data-page="<%= kind %>"></div>', "R1"), []);
  assert.deepEqual(design.attributes.includes("data-page"), true, "the kit reads data-page");
});
test("each kind holds a few parts, counted on a page that says its kind (R2)", () => {
  const two = screen("list", `<section class="s-card">${table(6)}</section><section class="s-card">${table(3)}</section>`);
  assert.match(found(two, "R2").map(h => h.what).join(), /a list page with 2 tables/); assert.match(found(two, "R2").find(h => /tables/.test(h.what)).fix, /Show all/);
  assert.deepEqual(found(screen("list", `<section class="s-card">${table(3)}</section>`), "R2"), [], "one table");
  assert.deepEqual(found(two.replace(' data-page="list"', ""), "R2"), [], "a page that says no kind is not counted");
  assert.match(found(screen("list", `<section class="s-card">${table(3)}<div class="s-chart"><svg role="img" aria-label="Requests by day"></svg></div></section>`), "R2")[0].what, /a chart on a list page/);
  assert.match(found(screen("record", Array.from({ length: 7 }, () => card()).join("")), "R2")[0].what, /7 sections on a record tab/);
  assert.deepEqual(found(screen("record", Array.from({ length: 6 }, () => card()).join("")), "R2"), []);
  assert.match(found(screen("dashboard", card(btns(11))), "R2")[0].what, /11 acts on the face of a dashboard/);
  assert.deepEqual(found(screen("dashboard", card(btns(10))), "R2"), []);
  const builder = '<div class="s-cb" role="group" aria-label="Rule"><div class="s-cb-row">Amount is over 5,000</div></div>';
  assert.match(found(screen("record", card(builder)), "R2")[0].what, /a condition builder on a record/);
  assert.deepEqual(found(screen("form", card(builder)), "R2"), [], "a form holds one builder");
  assert.deepEqual(found(screen("list", `<div class="s-filterbar"><details class="s-fmore"><summary>More filters</summary>${builder}</details></div><section class="s-card">${table(3)}</section>`), "R2"), [], "a list's filter may be a builder");
  assert.deepEqual(found(screen("list", '<div class="s-empty"><h2>No requests yet</h2></div>'), "R2"), [], "a page that is only a message is held to R3 alone");
  const r = budget(screen("", '<div class="s-record"><section class="s-card"></section></div>'));
  assert.equal(r.kind, "record"); assert.equal(r.from, "s-record"); assert.equal(budget(screen("list", "")).from, "data-page");
  const line = found(two, "R2")[0].line; assert.match(two.split("\n")[line - 1], /data-page/, "a whole-page finding stands at the line of data-page");
  assert.deepEqual(found(two.replace(' data-page="list"', ' data-page="list" title="novus-ok: two tables until May"'), "R2"), [], "novus-ok on that line passes it");
});
test("a disclosure never holds the state, a reason, a required field or the solid button (R4)", () => {
  assert.match(found(screen("record", `${card()}<details class="s-det"><summary>Acts</summary><button class="s-btn" type="button">Approve request</button></details>`), "R4")[0].what, /the solid button/);
  assert.match(found(screen("record", `<details class="s-det"><summary>Why</summary><div class="s-rc"><span>Over the team's budget</span></div></details>`), "R4")[0].what, /a reason/);
  assert.deepEqual(found(screen("record", `${card()}<details class="s-det"><summary>Technical detail</summary><p class="s-muted">Rule set 14.</p></details>`), "R4"), []);
});
test("how many acts stand in each place, and More holds two or more (P4)", () => {
  const head = acts => screen("list", `<div class="s-pg-actions">${acts}</div><section class="s-card">${table(2)}</section>`);
  assert.match(found(head(btns(4, true) + more(2)), "P4")[0].what, /4 acts on the title line besides More/);
  assert.deepEqual(found(head(btns(3, true) + more(2)), "P4"), []);
  assert.match(found(head(btns(2, true) + more(1)), "P4")[0].what, /More holds one act/);
  assert.match(found(screen("list", '<section class="s-card"><div class="s-scroll"><table class="s-tbl"><tbody><tr><td data-label="Request">REQ-1</td><td class="s-end">' + btns(2) + "</td></tr></tbody></table></div></section>"), "P4")[0].what, /2 acts at the end of a row/);
  assert.match(found(screen("form", card(), `<dialog class="s-dialog" aria-label="Send back"><div class="s-dialog-foot">${btns(3, true)}</div></dialog>`), "P4")[0].what, /3 acts in a dialog's foot/);
});
test("one step: a drawer and a dialog hold little, and nothing closed opens something closed (P16)", () => {
  const dialog = inner => screen("record", card(), `<dialog class="s-dialog" aria-label="Send back">${inner}<div class="s-dialog-foot">${btns(2, true)}</div></dialog>`);
  assert.match(found(dialog(table(2)), "P16")[0].what, /a dialog with a table/);
  const fields = n => Array.from({ length: n }, (_, i) => `<div class="s-field"><label for="f${i}">Field ${i}</label><input class="s-input" id="f${i}"></div>`).join("");
  assert.match(found(dialog(fields(4)), "P16")[0].what, /a dialog with 4 fields/);
  assert.deepEqual(found(dialog(fields(3)), "P16"), []);
  const drawer = inner => screen("list", `<section class="s-card">${table(2)}</section>`, `<aside class="s-drawer" aria-label="REQ-1"><div class="s-drawer-body">${inner}</div></aside>`);
  const det = (inside = "") => `<details class="s-det"><summary>Raw data</summary><p class="s-muted">Rule set 14.</p>${inside}</details>`;
  assert.match(found(drawer(det() + det()), "P16")[0].what, /a disclosure inside a drawer/);
  assert.deepEqual(found(drawer(`<p>Over the team's budget.</p>${det()}`), "P16"), [], "it may end in one disclosure");
  assert.match(found(drawer(table(8)), "P16")[0].what, /a table of 8 rows/);
  assert.match(found(screen("record", card(det(det()))), "P16")[0].what, /a disclosure inside a disclosure/);
});
test("six tabs at most, one row, and no segmented control beside them (M20)", () => {
  const tabs = n => `<nav class="s-tabs" aria-label="Parts"><ul class="s-tabs-list">${Array.from({ length: n }, (_, i) => `<li class="s-tab-i"><a class="s-tab" href="#t${i}"><span>Part ${i + 1}</span></a></li>`).join("")}</ul></nav>`;
  assert.match(found(screen("record", tabs(7) + card()), "M20")[0].what, /7 tabs/);
  assert.deepEqual(found(screen("record", tabs(6) + card()), "M20"), []);
  const sw = '<span class="s-viewsw" role="radiogroup" aria-label="Show"><label class="s-viewsw-s"><input type="radio" name="v" checked>Table</label><label class="s-viewsw-s"><input type="radio" name="v">Chart</label></span>';
  assert.match(found(screen("record", tabs(3) + card()).replace('<div class="s-pg-head-main">', `<div class="s-pg-head-main">${sw}`), "M20")[0].what, /a segmented control beside the tabs/);
  assert.deepEqual(found(screen("record", tabs(3) + `<section class="s-card"><header><div class="s-card-head"><h2>Spend</h2>${sw}</div></header></section>`), "M20"), [], "on a section's title line");
  assert.match(found(`<main>${tabs(2)}${tabs(2)}</main>`, "M20")[0].what, /a second row of tabs/, "on any page");
});
test("a record closes with four outcomes at most (U25), and one banner at a time (U26)", () => {
  const gate = n => screen("record", `<div class="s-gate"><b>Needs a second person</b><div class="s-gate-acts">${btns(n)}<button class="s-icbtn" type="button" aria-label="Copy the link"></button></div></div>`);
  assert.equal(found(gate(5), "U25")[0].what, "5 outcomes"); assert.deepEqual(found(gate(4), "U25"), []);
  assert.match(found(screen("decision", card(), `<div class="s-savebar">${btns(5, true)}</div>`), "U25")[0].fix, /4 at most/);
  const banners = second => screen("list", `<section class="s-card">${table(2)}</section>`).replace("<body>", `<body><div class="s-banner">Test system.</div><div class="s-banner s-banner--attention"${second}>Requests stop tonight.</div>`);
  assert.equal(found(banners(""), "U26")[0].what, "2 banners"); assert.deepEqual(found(banners(" hidden"), "U26"), []);
});
test("a tab, a note, a mistake and a dialog keep their length (W2)", () => {
  const w2 = (html, file) => found(html, "W2", file).map(h => h.what);
  assert.deepEqual(w2('<a class="s-tab" href="#"><span>Waiting for approval</span><span class="s-tab-n">4</span></a>'), ["a tab of 3 words"]);
  assert.deepEqual(w2('<a class="s-tab" href="#"><span>Waiting now</span><span class="s-tab-n">46</span></a>'), []);
  assert.deepEqual(w2('<p class="s-card-desc">How much a team may spend before a request waits for a second person.</p>'), ["the line under a section title of 14 words"]);
  assert.deepEqual(w2('<p class="s-field__error">Enter an amount above zero and below the limit of your team.</p>'), ["a mistake under a field of 12 words"]);
  assert.deepEqual(w2('<b class="s-callout-h">Field sales is over its budget by USD 1,250</b>'), ["the title of a note of 9 words"]);
  assert.deepEqual(w2('<span class="s-info-tip" role="tooltip">Points from every rule that fired, plus the points of the rules that did not.</span>'), ["a tooltip of 15 words"]);
  assert.deepEqual(w2('<span class="s-callout-b">Two requests wait. The budget closes on 31 Dec. Ask the team lead.</span>'), ["a note of 3 sentences"]);
  assert.deepEqual(w2('<dialog class="s-dialog" aria-label="Send back"><p>It goes back. Mei Chen sees it. Nothing is lost.</p></dialog>'), ["a dialog's paragraph of 3 sentences"]);
  assert.deepEqual(w2('<p class="s-field__error">The file did not load. Try again. Reference 7f3a-21c9</p>'), [], "a reference is not a sentence"); assert.equal(sentences("Reference 7f3a-21c9"), 0);
  for (const t of ["Sent by Example Inc. on 3 May. Due in 5 days.", "Spend vs. budget is approx. USD 400. Ask the lead.", "Enter a No. that is on the invoice. It has 8 digits."]) assert.equal(sentences(t), 2, t);
  assert.deepEqual(w2('<table class="s-tbl"><tbody><tr><td><p class="s-card-desc">A cell is data and is never checked, however long it is.</p></td></tr></tbody></table>'), []);
  assert.deepEqual(w2('<div class="s-callout s-callout--danger" role="alert"><b class="s-callout-h">The username or password is not right</b></div>'), [], "S9's fixed words");
  assert.deepEqual(w2('<link rel="stylesheet" href="documents.css"><b class="s-callout-h">Field sales is over its budget by USD 1,250</b>'), [], "a document");
});
test("a sentence starts with the thing, and the words of a machine are found (W3, W8, W9)", () => {
  const w = (html, code) => found(html, code).map(h => h.what);
  assert.deepEqual(w("<p>There are 12 requests waiting.</p>", "W3"), ['a sentence that starts "There are"']);
  assert.deepEqual(w("<p>Saved. Note that it runs tonight.</p>", "W3"), ['a sentence that starts "Note that"']);
  assert.match(found('<div class="s-empty"><p>There is nothing here yet.</p></div>', "W3")[0].fix, /W7/);
  assert.deepEqual(w("<p>12 requests wait. Where there is a limit, it shows.</p>", "W3"), []);
  assert.deepEqual(w('<table class="s-tbl"><tbody><tr><td>There are two quotes</td></tr></tbody></table>', "W3"), [], "data is never checked");
  for (const [text, word] of [["It showcases each request.", "showcases"], ["The list serves as a queue.", "serves as"], ["A wide range of reports.", "A wide range of"], ["Saved. Overall, it went well.", "Overall,"],
    ["This page shows each request.", "This page shows"], ["Welcome to Requests.", "Welcome to"], ["Then the user can approve it.", "the user"], ["Click the row to open it.", "Click the"], ["It enhances the list.", "enhances"], ["A crucial step.", "crucial"], ["A powerful search.", "powerful"], ["It is worth noting that it waits.", "It is worth noting that"]])
    assert.ok(w(`<p>${text}</p>`, "W8").includes(`"${word}"`), `${word} in ${text}: ${w(`<p>${text}</p>`, "W8")}`);
  for (const text of ["It was enhanced last year.", "The overall amount is USD 400.", "A list of requests.", "The user name is kept."]) assert.deepEqual(w(`<p>${text}</p>`, "W8"), [], text);
  assert.deepEqual(w('<aside class="s-help"><p>This page shows what waits for you.</p></aside>', "W8"), [], "the help says what a page is for");
  assert.deepEqual(w("<p>It is not only fast but also safe.</p>", "W9"), ['"not only ... but also"']);
  assert.deepEqual(w('<table class="s-tbl"><tbody><tr><td>Sam Foster</td><td>Vital Supplies Ltd</td><td>The user can edit</td></tr></tbody></table>', "W8"), [], "data");
  assert.deepEqual(w("<p>Owner: Sam Foster</p>", "W8"), [], "a name"); assert.deepEqual(w('<div class="s-chat-q">Is this crucial?</div><div class="s-ai-prose">A comprehensive answer.</div>', "W8"), [], "people's words and a model's");
  assert.deepEqual(w("<p>It fosters trust.</p>", "W8"), ['"fosters"']);
  assert.deepEqual(w("<p>It is not only fast. Some say it is but also late.</p>", "W9"), []);
});
test("steps are three to eight (L8), and five answers are a dropdown (F10)", () => {
  const steps = n => `<ol class="s-steps">${Array.from({ length: n }, (_, i) => `<li><span class="s-mark">${i + 1}</span>Step ${i + 1}</li>`).join("")}</ol>`;
  assert.equal(found(steps(2), "L8")[0].what, "a form with 2 steps"); assert.match(found(steps(9), "L8")[0].fix, /3 to 8/);
  assert.deepEqual(found(steps(3), "L8"), []); assert.deepEqual(found(steps(8), "L8"), []);
  assert.deepEqual(found('export const S = ({ all }) => <ol className="s-steps">{all.map(s => <li key={s}>{s}</li>)}</ol>;', "L8", "a.tsx"), [], "steps a script makes");
  const radios = n => `<fieldset class="s-fieldset"><legend>Team</legend>${Array.from({ length: n }, (_, i) => `<label class="s-check"><input type="radio" name="team" value="${i}">Team ${i + 1}</label>`).join("")}</fieldset>`;
  assert.equal(found(radios(5), "F10")[0].what, "5 radio buttons"); assert.match(found(radios(6), "F10")[0].fix, /dropdown/);
  assert.deepEqual(found(radios(4), "F10"), []);
  assert.deepEqual(found(`<fieldset class="s-fieldset s-colour"><legend>Main colour</legend>${radios(6)}</fieldset>`, "F10"), [], "a colour picker's swatches");
});
test("data-page is read where R1 puts it, and the kind is told from the parts in its order (R1)", () => {
  assert.deepEqual(found('<nav class="s-pager" aria-label="Pages"><button class="s-btn s-btn3" type="button" data-page="2">2</button></nav>', "R1"), [], "a pager's button");
  const pager = screen("", `<div class="s-filterbar"><div class="s-filterbar-search"><label class="s-sr" for="q">Search</label><input class="s-input" id="q" type="search"></div></div><section class="s-card">${table(2)}</section><nav class="s-pager" aria-label="Pages"><button class="s-btn s-btn3" type="button" data-page="2">2</button></nav>`);
  assert.equal(budget(pager).from, "s-filterbar", "a pager's data-page is not the page's kind");
  assert.deepEqual(found('<!doctype html><html lang="en"><head><title>Report</title><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="documents.css"></head><body><main class="doc-page" data-page="report"><h1>Report</h1></main></body></html>', "R1"), [], "a document");
  assert.deepEqual(found('<div class="s-view" data-page="@Model.Kind"></div>', "R1", "a.cshtml"), [], "a value Razor fills");
  const figures = '<div class="s-figures"><a class="s-figure" href="#"><span class="s-figure-k">Waiting</span><span class="s-figure-v">12</span></a></div>';
  assert.equal(budget(screen("", `${figures}<div class="s-filterbar"><div class="s-filterbar-search"><label class="s-sr" for="q">Search</label><input class="s-input" id="q" type="search"></div></div><section class="s-card">${table(2)}</section>`)).kind, "list", "a list with figures above it");
  assert.equal(budget(screen("", `${figures}<section class="s-card">${table(2)}</section>`)).kind, "dashboard", "figures with no filter row");
  assert.equal(budget(screen("", `${figures}<div class="s-filterbar"><div class="s-filterbar-search"><label class="s-sr" for="q">Search</label><input class="s-input" id="q" type="search"></div></div><div class="s-chart" role="img" aria-label="Trend"></div>`)).kind, "dashboard", "figures and a chart, with a filter row");
  assert.equal(budget(screen("", '<div class="s-filterbar"><div class="s-filterbar-search"><label class="s-sr" for="q">Search</label><input class="s-input" id="q" type="search"></div></div><section class="s-card"><ul class="s-rows"><li>REQ-1</li></ul></section>')).kind, "list", "a filter row tells a list");
});
test("what each kind holds, more of it (R2)", () => {
  const notes = n => Array.from({ length: n }, () => '<div class="s-callout s-callout--attention"><b class="s-callout-h">Over its budget</b></div>').join("");
  assert.match(found(screen("record", notes(2) + card()), "R2")[0].what, /2 notes on a record tab/);
  const field = i => `<div class="s-field"><label for="n${i}">Note ${i}</label><input class="s-input" id="n${i}"></div>`;
  assert.match(found(screen("list", `<section class="s-card">${table(2)}${field(1)}</section>`), "R2")[0].what, /1 saved field on a list page/);
  const rows = n => `<section class="s-card"><ul class="s-set">${Array.from({ length: n }, (_, i) => `<li class="s-set-i"><span class="s-set-t">Row ${i}</span></li>`).join("")}</ul></section>`;
  assert.match(found(screen("settings", rows(16)), "R2")[0].what, /16 settings rows on a settings tab/); assert.deepEqual(found(screen("settings", rows(15)), "R2"), []);
  const builder = '<div class="s-cb" role="group" aria-label="Rule"><div class="s-cb-row">Amount is over 5,000</div></div>', editor = '<div class="s-rich" contenteditable="true" aria-label="Note"></div>';
  assert.match(found(screen("form", card(builder) + card(editor)), "R2")[0].what, /2 builders and editors on a form/);
  // A record tab of one table is a list, beside the facts column too: 25 rows are a list's, not a record's.
  const facts = '<aside class="s-record-props" aria-label="Facts"><dl class="s-kv"><dt>Owner</dt><dd>Mei Chen</dd></dl></aside>';
  for (const side of ["", facts]) { const r = budget(screen("record", `<section class="s-card">${table(25)}</section>${side}`)); assert.equal(r.as, "list", side ? "with the facts column" : "alone"); assert.deepEqual(r.found.filter(f => f.code === "R2"), []); }
  // A sparkline in a figure and an icon with a name are not charts.
  const spark = '<div class="s-figures"><div class="s-figure"><span class="s-figure-k">Waiting</span><svg class="s-spark" role="img" aria-label="Up"></svg></div></div>';
  assert.equal(budget(screen("dashboard", spark + card())).counts.charts, 0);
  assert.deepEqual(found(screen("list", `<section class="s-card">${table(2)}<svg class="ico" role="img" aria-label="Late"></svg></section>`), "R2"), [], "an icon");
  assert.match(found(screen("list", `<section class="s-card"><div class="s-scroll"><table class="s-tbl"><tbody><tr><td data-label="Request">REQ-1</td><td class="s-end"><div class="s-more"><button class="s-icbtn" type="button" aria-label="More for REQ-1" data-pop="r1" aria-haspopup="menu" aria-expanded="false"></button><div class="s-more-menu" id="r1" role="menu" hidden><button class="s-more-i" type="button" role="menuitem">Copy</button></div></div></td></tr></tbody></table></div></section>`), "P4")[0].what, /More holds one act/, "a row's menu");
});
test("a list may hold a table of what needs attention over it, and filter cards count once (R2, R1)", () => {
  const list = body => screen("list", body), attention = n => `<section class="s-card" aria-label="Needs attention">${table(n)}</section>`, main = `<section class="s-card" aria-label="Requests">${table(10)}</section>`;
  assert.deepEqual(found(list(attention(5) + main), "R2"), [], "five rows over the list");
  const six = found(list(attention(6) + main), "R2").map(h => h.what); assert.ok(six.includes("a list page with 2 tables"), six.join()); assert.ok(six.includes("2 sections on a list page"), six.join());
  assert.match(found(list(attention(6) + main), "R2").find(h => /tables/.test(h.what)).fix, /five rows at most, then Show all/);
  assert.ok(found(list(main + attention(3)), "R2").some(h => h.what === "a list page with 2 tables"), "a second table after the list");
  assert.ok(found(list(attention(5) + main + attention(2)), "R2").some(h => h.what === "a list page with 3 tables"), "a third table");
  assert.ok(found(screen("record", attention(5) + main + attention(3)), "R2").some(h => h.what === "a record tab with 3 tables"), "a record keeps its own limit");
  const cards = n => `<div class="s-fcards" role="group" aria-label="Show only">${Array.from({ length: n }, (_, i) => `<button class="s-fcard" type="button" aria-pressed="false" data-filter-for="r" data-filter="s${i}"><span class="s-fcard-n">${i + 1}</span><span class="s-fcard-k">State ${i + 1}</span></button>`).join("")}</div>`;
  const r = budget(list(cards(4) + `<div class="s-filterbar"><div class="s-filterbar-search"><label class="s-sr" for="q">Search</label><input class="s-input" id="q" type="search"></div></div>` + main));
  assert.equal(r.counts.acts, 2, "the filter row and the filter cards, once each"); assert.ok(r.names.acts.includes("the filter cards"));
  assert.equal(budget(screen("", cards(3) + main)).kind, "list", "filter cards tell a list, not a dashboard");
  assert.equal(budget(screen("", cards(3) + main)).from, "s-fcards");
});
test("a whole record holds four tables, over its tabs (R2)", () => {
  const tab = (n, t) => ({ width: 1440, kind: "record", at: "1440 light", tab: t, counts: { tables: n }, found: [] }), states = [tab(2), tab(2, "History"), tab(2, "Files")];
  assert.equal(wholeRecord(states)[0][0].what, "a record with 6 tables"); assert.equal(states[2].counts.allTables, 6); assert.match(states[0].found[0].fix, /4 at most/);
  assert.deepEqual(wholeRecord([tab(2), tab(2, "History")]), []);
});
test("a disclosure never holds the state or a required field, and a list of checks is not the state (R4)", () => {
  assert.match(found(screen("record", `${card()}<details class="s-det"><summary>State</summary><div class="s-h1-row"><span class="s-tag s-tag--wait">Waiting</span></div></details>`), "R4")[0].what, /the page's state/);
  assert.match(found(screen("record", `${card()}<details class="s-det"><summary>Why</summary><div class="s-field"><label for="w">Why</label><input class="s-input" id="w" required></div></details>`), "R4")[0].what, /a required field/);
  assert.deepEqual(found(screen("record", `<div class="s-gate"><b>Needs a second person</b><details class="s-det"><summary>Checks</summary><span class="s-tag">Passed</span></details></div>${card()}`), "R4"), []);
});
test("a split button counts once, and a section's title line is its head, its acts and its title row (P4)", () => {
  const split = '<div class="s-btns"><button class="s-btn" type="button">Approve</button><button class="s-btn" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Other ways to approve"></button></div>';
  const head = acts => screen("list", `<div class="s-pg-actions">${acts}</div><section class="s-card">${table(2)}</section>`);
  assert.deepEqual(found(head(btns(2) + split + more(2)), "P4"), [], "Export, Print, a split button and More");
  assert.match(found(head(btns(3) + split + more(2)), "P4")[0].what, /4 acts on the title line besides More/);
  for (const line of [b => `<header><div class="s-card-head"><h2>Spend</h2></div><div class="s-card-acts">${b}</div></header>`, b => `<header class="s-head2"><div class="s-head2-row"><h2>Spend</h2>${b}</div></header>`]) {
    assert.match(found(screen("settings", `<section class="s-card">${line(btns(3))}</section>`), "P4")[0].what, /3 acts on a section's title line/);
    assert.deepEqual(found(screen("settings", `<section class="s-card">${line(btns(2))}</section>`), "P4"), []);
  }
  assert.match(found(screen("form", card(), `<div class="s-savebar">${btns(3, true)}</div>`), "P4")[0].what, /3 acts in the save bar/);
  assert.match(found(screen("list", `<div class="s-selbar">${btns(4, true)}</div><section class="s-card">${table(2)}</section>`), "P4")[0].what, /4 acts on the bar for ticked rows/);
  assert.match(found(screen("record", `<div class="s-record-acts">${btns(5, true)}</div>${card()}`), "U25")[0].what, /5 outcomes/);
});
test("one step: more of what a drawer and a dialog may not hold (P16)", () => {
  const tabs = '<nav class="s-tabs" aria-label="Parts"><ul class="s-tabs-list"><li class="s-tab-i"><a class="s-tab" href="#a"><span>One</span></a></li><li class="s-tab-i"><a class="s-tab" href="#b"><span>Two</span></a></li></ul></nav>';
  const dialog = inner => screen("record", card(), `<dialog class="s-dialog" aria-label="Send back">${inner}<div class="s-dialog-foot">${btns(2, true)}</div></dialog>`);
  const drawer = inner => screen("list", `<section class="s-card">${table(2)}</section>`, `<aside class="s-drawer" aria-label="REQ-1"><div class="s-drawer-body">${inner}</div></aside>`);
  const fields = n => Array.from({ length: n }, (_, i) => `<div class="s-field"><label for="d${i}">Field ${i}</label><input class="s-input" id="d${i}"></div>`).join("");
  const note = '<div class="s-callout"><b class="s-callout-h">Over its budget</b></div>', det = '<details class="s-det"><summary>Raw data</summary><p>Rule 14.</p></details>';
  const chart = '<div class="s-chart"><details class="s-det"><summary>Show as a table</summary><table class="s-tbl"><tbody><tr><td>1</td></tr></tbody></table></details></div>';
  const what = html => found(html, "P16").map(h => h.what);
  assert.deepEqual(what(dialog(tabs)), ["a dialog with tabs"]); assert.deepEqual(what(dialog('<ol class="s-steps"><li>One</li><li>Two</li><li>Three</li></ol>')), ["a dialog with steps"]);
  assert.deepEqual(what(dialog(det)), ["a disclosure inside a dialog"]); assert.deepEqual(what(dialog(chart)), [], "a chart's own table");
  assert.deepEqual(what(drawer(tabs)), ["tabs in a drawer"]); assert.deepEqual(what(drawer(table(2) + table(2))), ["a drawer with 2 tables"]);
  assert.deepEqual(what(drawer(note + note)), ["a drawer with 2 notes"]); assert.deepEqual(what(drawer(fields(4))), ["a drawer with 4 fields"]);
  assert.deepEqual(what(drawer(table(2) + chart)), [], "a chart's own table in a drawer");
});
test("a page novus-budget.json keeps may stay over its budget while no count rises (R7)", () => {
  const dir = mkdtempSync(join(tmpdir(), "novus-")), f = join(dir, "public/requests.html"); mkdirSync(join(dir, "public"));
  const page = n => screen("list", Array.from({ length: n }, () => `<section class="s-card">${table(6)}</section>`).join(""));
  writeFileSync(f, page(2)); const over = checkPaths([f]).found.filter(h => h.whole); assert.ok(over.some(h => h.code === "R2"), "two tables on a list");
  writeFileSync(join(dir, "novus-budget.json"), JSON.stringify({ pages: { "public/requests.html": { kind: "list", counts: { sections: 2, tables: 2 }, why: "the second table moves in May" } } }));
  let r = checkPaths([f]); assert.deepEqual(r.found.filter(h => h.whole), []); assert.equal(r.passed, 1);
  // What is not a count is held on a kept page too: a solid button in a disclosure, a dialog with a table, two banners.
  writeFileSync(f, page(2).replace("</main>", '<details class="s-det"><summary>More</summary><button class="s-btn" type="button">Approve</button></details></main><dialog class="s-dialog" aria-label="Look"><table class="s-tbl"><tbody><tr><td>1</td></tr></tbody></table></dialog>').replace("<body>", '<body><div class="s-banner">Test system.</div><div class="s-banner">Requests stop tonight.</div>'));
  r = checkPaths([f]); assert.deepEqual(["R4", "P16", "U26"].filter(c => !r.found.some(h => h.code === c)), [], JSON.stringify(r.found.map(h => h.code))); assert.ok(!r.found.some(h => h.code === "R2"), "the counts are still passed over");
  writeFileSync(f, page(2));
  const hook = () => spawnSync("node", [BIN, "hook"], { input: JSON.stringify({ tool_input: { file_path: f } }), encoding: "utf8" });
  assert.equal(hook().status, 0, hook().stderr);
  writeFileSync(f, page(3)); r = checkPaths([f]);
  assert.ok(r.found.some(h => h.code === "R7" && /list: 3 sections, 2 kept/.test(h.what)), JSON.stringify(r.found)); assert.ok(r.found.some(h => h.code === "R2"));
  assert.equal(hook().status, 2); assert.match(hook().stderr, /R7/);
  assert.equal(JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).exports["./budget"], "./tools/budget.mjs", "a product imports the counter"); assert.match(show("budget.mjs"), /novus-budget\.json/);
});
test("a filter bar that narrows the page, and a search in a long menu, load filters.js (N3)", () => {
  const page = (part, more = "") => `<script src="/design/kit.min.js" defer></script>${more}${part}`;
  assert.match(found(page('<div class="s-filterbar" data-sift="main"></div>'), "N3")[0].what, /data-sift, and no filters\.js/);
  assert.match(found(page('<input class="s-input" type="search" aria-label="Find a view" data-find>'), "N3")[0].what, /a search in a menu with data-find/);
  assert.deepEqual(found(page('<input class="s-input" type="search" aria-label="Find a view" data-find>', '<script src="/design/filters.js" defer></script>'), "N3"), []);
  const cards = '<div class="s-fcards" role="group" aria-label="Show only"><button class="s-fcard" type="button" aria-pressed="false" data-filter-for="requests" data-filter="late"><span class="s-fcard-n">2</span><span class="s-fcard-k">Late</span></button></div>';
  assert.match(found(page(cards), "N3")[0].what, /filter cards with data-filter-for, and no filters\.js/);
  assert.deepEqual(found(page(cards, '<script src="/design/filters.js" defer></script>'), "N3"), [], "filter cards with filters.js");
});
test("look reads the drawn page: its kind, its length, its first screen and its prose (R1, R2, R3, P6, W2, W13)", () => {
  const m = (html, more = {}) => ({ W: 1440, H: 900, app: true, html, total: 900, parts: [], past10: 0, rows: { all: 0, first: null, seen: 0, heads: 0, above: [], after: [] }, firstScreen: { record: [], decision: [], bar: null, figure: null, due: null },
    long: [], prose: [], words: 0, dialogs: [], tips: [], ai: { prose: [], points: [] }, owns: {}, tabs: [], ...more });
  const what = r => r.found.map(f => `${f.code} ${f.what}`), fix = (r, code) => r.found.find(f => f.code === code).fix, record = screen("record", card()), list = screen("list", `<section class="s-card">${table(3)}</section>`);
  assert.equal(typeof SIGHT, "string"); assert.deepEqual(judge({ skip: true }).found, [], "a document is never measured");
  const blank = judge(m('<div class="s-app"><main class="s-main"><div class="s-view"><p>Requests your teams sent.</p></div></main></div>'));
  assert.deepEqual(what(blank), ["R1 the kind is not clear"]); assert.match(fix(blank, "R1"), /^data-page on s-view: list, record/);
  assert.equal(judge(m(screen("", '<div class="s-record"><section class="s-card"></section></div>'))).from, "s-record", "the kind told by its parts");
  const long = judge(m(record, { total: 2160, parts: [{ name: "title line", h: 84 }, { name: "History", h: 900 }] }));
  assert.deepEqual(what(long), ["R3 a record tab 2.4 screens long at 1440 by 900: History is 900 px"]); assert.equal(fix(long, "R3"), "close it at the end (P7), or move it to a tab (R5)");
  assert.deepEqual(what(judge(m(record, { total: 1840 }))), [], "0.05 of a screen is allowed");
  assert.deepEqual(what(judge(m(record, { W: 390, H: 844, total: 2500 }))), [], "three screens on a phone");
  assert.match(what(judge(m(screen("decision", card()), { total: 1500, past10: 0 })))[0], /^R3 a decision 1.7 screens long at 1440 by 900$/);
  assert.deepEqual(what(judge(m(screen("decision", card()), { total: 1500, past10: 300 }))), [], "rows of what changes past the tenth do not count");
  assert.match(what(judge(m(screen("list", '<div class="s-empty"><h2>No requests yet</h2></div>'), { total: 1000 })))[0], /^R3 a page that is only a message 1.1 screens long/);
  const low = judge(m(list, { rows: { all: 25, first: 512, seen: 7, heads: 0, above: [{ name: "title line", h: 84 }, { name: "figures", h: 144 }, { name: "note", h: 96 }], after: [] } }));
  assert.deepEqual(what(low), ["P6 the first row at 512 px at 1440 by 900: title line 84, figures 144, note 96"]); assert.equal(fix(low, "P6"), "420 at most: take out the line under the title, then the figures (R5)");
  const phone = judge(m(list, { W: 390, H: 844, rows: { all: 25, first: 450, seen: 1, heads: 0, above: [], after: [] } }));
  assert.deepEqual(what(phone), ["P6 1 row in the first screen at 390 by 844"]); assert.equal(fix(phone, "P6"), "3: fold the filter menus, and a small card (P14)");
  assert.deepEqual(what(judge(m(list, { W: 390, H: 844, rows: { all: 2, first: 450, seen: 2, heads: 0, above: [], after: [] } }))), [], "all of them, when there are fewer");
  assert.deepEqual(what(judge(m(list, { rows: { all: 30, first: 300, seen: 10, heads: 0, above: [], after: ["Spend by month"] } }))), ["R3 a list that opens with 30 rows", "R3 Spend by month stands after the list's foot"]);
  assert.deepEqual(what(judge(m(list, { rows: { all: 30, attention: 5, first: 300, seen: 10, heads: 0, above: [], after: [] } }))), [], "the rows of what needs attention are not the list's");
  assert.deepEqual(what(judge(m(list, { rows: { all: 25, first: 452, seen: 8, heads: 0, above: [{ name: "title line", h: 76 }, { name: "tabs", h: 72 }, { name: "filter cards", h: 96 }, { name: "filters", h: 64 }], after: [] } }))), ["P6 the first row at 452 px at 1440 by 900: title line 76, tabs 72, filter cards 96, filters 64"]);
  assert.deepEqual(what(judge(m(record, { firstScreen: { record: [{ name: "the acts", bottom: 980 }, { name: "the state", bottom: 120 }], decision: [] } }))), ["P6 the acts ends at 980 px at 1440 by 900"]);
  assert.match(what(judge(m(screen("decision", card()), { firstScreen: { record: [], decision: [], bar: { top: 1000, bottom: 1064 } } })))[0], /^P6 the bar is out of sight/);
  assert.deepEqual(what(judge(m(record, { long: [{ name: "Earlier requests", n: 14 }] }))), ["R2 Earlier requests of 14 rows with no Show all"]);
  const prose = [["the note", 31], ["Why", 24], ["the subtitle", 12], ["Request", 11], ["Supplier", 10], ["History", 8]].map(([name, words]) => ({ name, words }));
  const wordy = judge(m(record, { prose })); assert.deepEqual(what(wordy), ["W2 96 words of prose: the note 31, Why 24, the subtitle 12"]); assert.equal(fix(wordy, "W2"), "80 at most: a label and a value say most of it");
  assert.deepEqual(what(judge(m(record, { prose: prose.slice(1) }))), [], "65 words");
  assert.deepEqual(what(judge(m(record, { dialogs: [{ title: "Send this request back to Daniel Ruiz today", ps: ["It goes back. Daniel Ruiz sees it. Nothing is lost."] }], tips: ["Points from every rule that fired, plus the points of the rules that did not."] }))),
    ["W2 the title of a dialog of 8 words", "W2 a dialog's paragraph of 3 sentences", "W2 a tooltip of 15 words"]);
  assert.deepEqual(what(judge(m(record, { ai: { prose: ["It waits. It is late. It is over budget. Mei Chen asked. Sam Okafor decides."], points: [7, 5] } }))), ["W13 a model's summary of 5 sentences", "W13 a model's list of 7 points"]);
  assert.deepEqual(what(judge(m(record, { banners: 2, toasts: 2, readOnly: ["Saved"] }))), ["U26 2 banners", "U26 2 toasts", "U26 a dialog that only asks to be read"]);
  const two = screen("list", `<section class="s-card">${table(2)}</section>`).replace("<body>", '<body><div class="s-banner">Test system.</div><div class="s-banner s-banner--attention">Requests stop tonight.</div>');
  assert.deepEqual(what(judge(m(two, { banners: 1 }))), [], "a banner the page does not draw is not in sight");
});
test("every finished page with the header has its Help panel, of 150 words at most, and ? finds its keys (U18, U8)", () => {
  const shell = readdirSync(join(ROOT, "pages")).filter(f => readFileSync(join(ROOT, "pages", f), "utf8").includes('class="s-hdr"'));
  assert.ok(shell.length >= 20, `${shell.length} pages with the header`);
  for (const f of shell) {
    const page = readFileSync(join(ROOT, "pages", f), "utf8"), help = (page.match(/<aside class="s-drawer s-help" id="help"[\s\S]*?<\/aside>/) || [""])[0];
    assert.ok(help, `${f} has no Help panel`); assert.match(page, /aria-label="Help" aria-controls="help"[^>]*data-open="help"/, `${f}: the help sign opens nothing`);
    const words = help.replace(/<header[\s\S]*?<\/header>/, "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    assert.ok(words > 20 && words <= 150, `${f}: its help has ${words} words`); assert.match(help, /<h3 data-keys tabindex="-1">/, `${f}: ? has no keys to open at`);
  }
});
/* ---- 1.15: who and where in the person menu (M25), one kind of header panel (M26, V17), and arranging, never removing (R9). */
test("the workspace at the top of the side menu is leaving, and check says what replaces it (M25)", () => {
  const old = '<nav class="s-nav"><div class="s-ws"><button class="s-ws-btn" type="button"><span class="s-ws-m">EL</span><span class="s-ws-n">Example Ltd</span></button></div></nav>';
  const hits = found(old, "OLD").map(h => `${h.what}: ${h.fix}`);
  for (const c of ["s-ws", "s-ws-btn", "s-ws-n"]) assert.ok(hits.some(h => h.startsWith(`${c} is leaving`)), hits.join(" | "));
  assert.ok(hits.some(h => /s-who-w/.test(h)), "it names the person's button");
  const now = '<div class="s-menu-pop"><div class="s-menu-ws" role="group" aria-label="Where you work"><div class="s-ws-h">Where you work</div><div class="s-ws-i" aria-current="true"><span class="s-ws-m s-c2">EL</span><span class="s-ws-t"><b>Example Ltd</b><small>Approver</small></span></div><a class="s-menu-ws-all" href="choose.html">All 9 workspaces</a></div></div>';
  assert.deepEqual(checkText(now, "a.html").filter(h => h.code === "OLD" || h.code === "C1"), []);
  assert.match(show("person menu"), /s-menu-ws/); assert.match(find("tenant switcher"), /Person menu/);
});
test("what a page holds is kept by name, closed, hidden or behind a tab too, with its numbers taken out (R9)", () => {
  const page = `<main><div class="s-view" data-page="list"><nav class="s-tabs" aria-label="Parts"><ul class="s-tabs-list"><li class="s-tab-i"><a class="s-tab" href="#a"><span>Open</span><span class="s-tab-n">12</span></a></li></ul></nav>
    <section class="s-card"><table class="s-tbl" aria-label="Requests"><thead><tr><th>Amount</th><th>Due in 3 days</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table></section>
    <details class="s-det"><summary>More</summary><div class="s-chart" aria-label="Spend by month"><table class="s-tbl" aria-label="Its own table"><tbody><tr><td>1</td></tr></tbody></table></div></details>
    <template><div class="s-chart" aria-label="Not drawn"></div></template></div></main>`;
  const h = budget(page).holds;
  assert.deepEqual(h.charts, ["Spend by month"]); assert.deepEqual(h.tables, ["Requests"]);
  assert.deepEqual(h.columns, ["Requests: Amount", "Requests: Due in # days"]); assert.deepEqual(h.tabs, ["Open#"]);
});
