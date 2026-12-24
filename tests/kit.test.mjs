/* npm test. The kit's own promises: the checker finds what it must, stays quiet on what is right, and the command does what it says. */
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkText, contrast, design, ROOT, ratio } from "../tools/check.mjs";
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
  for (const c of design.components) for (const m of c.markup) assert.deepEqual(checkText(m, "part.html").filter(h => !["C2", "F4", "Y7", "P4"].includes(h.code)).map(h => `${h.line} ${h.what} ${h.sample}`), [], c.name);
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
  assert.deepEqual(design.components.find(c => c.name === "Person menu").called, [], "an example is not a name");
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
  for (const f of ["tokens.css", "components.css", "patterns.css", "public.css", "documents.css", "kit.js", "charts.js", "tables.js", "colour.js", "fields.js", "filters.js"]) assert.match(read(f), new RegExp(`^/\\* Novus (product )?design system ${minor.replace(".", "\\.")},`), `the head of ${f}`);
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
  for (const f of ["charts.js", "tables.js", "colour.js", "fields.js", "filters.js"]) assert.ok(br(f) <= 5, `${f} is ${br(f).toFixed(1)} KB`);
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
