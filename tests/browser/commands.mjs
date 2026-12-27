#!/usr/bin/env node
/* The two commands that need a browser: look, with --budget, and pdf, in an empty product. */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT } from "../../tools/check.mjs";
const dir = mkdtempSync(join(tmpdir(), "novus-")), run = (...a) => spawnSync("node", [join(ROOT, "bin/novus.mjs"), ...a], { cwd: dir, encoding: "utf8" });
run("init", "--to", "public/design", "--documents"); writeFileSync(join(dir, "public/favicon.svg"), '<svg xmlns="http://www.w3.org/2000/svg"/>');
for (const p of ["list", "record", "form", "settings", "approve", "dashboard", "sign-in", "loading", "error", "not-found"]) { assert.equal(run("add", p, `public/${p}.html`).status, 0, p); const r = run("look", `public/${p}.html`); assert.equal(r.status, 0, r.stdout + r.stderr); for (const at of ["1440-light", "1440-dark", "390-light", "390-dark"]) assert.ok(existsSync(join(dir, `.novus-look/${p}-${at}.png`)), `${p} ${at}`); }
assert.equal(readFileSync(join(dir, ".novus-look/.gitignore"), "utf8"), "*\n");
const list = readFileSync(join(dir, "public/list.html"), "utf8"); writeFileSync(join(dir, "public/bad.html"), list.replace('<h1 class="s-h1"', '<h1 class="s-h1" style="font-size:11px;width:3000px"').replace("</body>", '<img src="gone.png" alt=""></body>'));
const bad = run("look", "public/bad.html"); assert.equal(bad.status, 1); for (const want of [/text of 11px/, /sideways|does not load/, /404 for \/gone\.png/]) assert.match(bad.stdout, want);
// look holds a page to its kind's budget, and look --budget keeps a count over it, which may fall and never rise (R2, R7).
const card = t => `<section class="s-card"><header><div class="s-card-head"><h2>${t}</h2></div></header><div class="s-pad"><p>Kept with the request.</p></div></section>`, more = (f, ...t) => writeFileSync(join(dir, f), readFileSync(join(dir, f), "utf8").replace(/(\s*<\/div>\s*<aside class="s-record-props")/, t.map(card).join("") + "$1"));
writeFileSync(join(dir, "public/busy.html"), readFileSync(join(dir, "public/record.html"), "utf8")); more("public/busy.html", "Notes", "Approvals");
const over = run("look", "public/busy.html", "--theme", "light"); assert.equal(over.status, 1, over.stdout); for (const want of [/measured as a record, from data-page: 7 sections/, /R2 7 sections on a record tab/, /write: 6 at most: cut in the order of R5/]) assert.match(over.stdout, want);
// Something hidden before a section does not hide the section in the drawn count.
writeFileSync(join(dir, "public/hidden.html"), readFileSync(join(dir, "public/busy.html"), "utf8").replace('<section class="s-card"><header><div class="s-card-head"><h2>Approvals', '<span hidden>Picked</span>$&'));
const hidden = run("look", "public/hidden.html", "--theme", "light"); assert.match(hidden.stdout, /measured as a record, from data-page: 7 sections/, hidden.stdout);
// An address written /path is read on --origin, and needs it.
assert.match(run("look", "--budget", "/public/list.html").stdout + run("look", "--budget", "/public/list.html").stderr, /needs the address of the product: --origin/);
const far = run("look", "--budget", "--origin", "http://127.0.0.1:9", "/public/list.html"); assert.doesNotMatch(far.stdout + far.stderr, /There is no/); assert.match(far.stdout + far.stderr, /127\.0\.0\.1:9\/public\/list\.html/);
let b = run("look", "--budget", "public/busy.html", "public/list.html"); assert.equal(b.status, 1, b.stdout); assert.match(b.stdout, /keep the page while it is worked on: --write/);
b = run("look", "--budget", "--write", "public/busy.html", "public/list.html"); assert.equal(b.status, 0, b.stdout + b.stderr); assert.match(b.stdout, /Kept in novus-budget\.json/);
let kept = JSON.parse(readFileSync(join(dir, "novus-budget.json"), "utf8")); assert.deepEqual(kept.look, ["public/busy.html", "public/list.html"]); assert.equal(kept.pages["public/busy.html"].counts.sections, 7); assert.equal(kept.pages["public/list.html"], undefined, "a page within its budget is not kept");
assert.equal(kept.pages["public/busy.html"].static.sections, 7, "what check counts in the file is kept too");
assert.equal(run("check", "public/busy.html").status, 0, "the checker passes over a page novus-budget.json keeps");
more("public/busy.html", "Supplier"); b = run("look", "--budget"); assert.equal(b.status, 1, b.stdout); assert.match(b.stdout, /R7 record: 8 sections, 7 kept: Supplier is new/); assert.match(run("check", "public/busy.html").stdout, /R7/);
b = run("look", "--budget", "--write", "--why", "Supplier moves to the facts in May"); assert.equal(b.status, 0, b.stdout + b.stderr);
kept = JSON.parse(readFileSync(join(dir, "novus-budget.json"), "utf8")); assert.equal(kept.pages["public/busy.html"].counts.sections, 8); assert.equal(kept.pages["public/busy.html"].why, "Supplier moves to the facts in May");
writeFileSync(join(dir, "tasks.json"), JSON.stringify({ "Approve a request": { presses: 3, pages: 2 } })); assert.equal(run("look", "--budget", "--write", "--tasks", "tasks.json").status, 0);
writeFileSync(join(dir, "tasks.json"), JSON.stringify({ "Approve a request": { presses: 4, pages: 2 } })); b = run("look", "--budget", "--tasks", "tasks.json"); assert.equal(b.status, 1); assert.match(b.stdout, /R8 Approve a request: 4 presses, 3 kept/);
// R9: what each page holds is kept, and a column or a table that is on no page any more stops look --budget until a decision keeps the cut.
kept = JSON.parse(readFileSync(join(dir, "novus-budget.json"), "utf8")); assert.ok(kept.holds["public/list.html"].columns.includes("Requests waiting: Owner"), JSON.stringify(kept.holds));
const listNow = readFileSync(join(dir, "public/list.html"), "utf8"); writeFileSync(join(dir, "public/list.html"), listNow.replace(/<th class="s-col-low" data-col="owner">Owner<\/th>/, ""));
b = run("look", "--budget", "public/list.html", "public/busy.html"); assert.equal(b.status, 1, b.stdout); assert.match(b.stdout, /R9 the column Requests waiting: Owner is on no page now/);
const moved = listNow.replace('<section class="s-card" aria-label="Requests waiting">', '<details class="s-det"><summary>Requests waiting</summary><section class="s-card" aria-label="Requests waiting">').replace(/(<\/section>)(\s*<\/div>\s*<\/main>)/, "$1</details>$2");
assert.match(moved, /<\/section><\/details>/, "the table did not move into a closed part"); writeFileSync(join(dir, "public/list.html"), moved);
b = run("look", "--budget", "public/list.html", "public/busy.html"); assert.doesNotMatch(b.stdout, /R9/, "a table moved into a closed part is still held");
writeFileSync(join(dir, "public/list.html"), listNow.replace(/<th class="s-col-low" data-col="owner">Owner<\/th>/, ""));
b = run("look", "--budget", "--write", "--why", "Owner moved to the drawer, decided in review", "public/list.html", "public/busy.html"); assert.doesNotMatch(b.stdout, /R9/, b.stdout);
kept = JSON.parse(readFileSync(join(dir, "novus-budget.json"), "utf8")); assert.ok(!kept.holds["public/list.html"].columns.includes("Requests waiting: Owner"), "the cut is kept as a decision");
writeFileSync(join(dir, "public/list.html"), listNow);
for (const d of ["report", "slides", "letter", "one-page"]) { assert.equal(run("add", d, `docs/${d}.html`).status, 0, d); const r = run("pdf", `docs/${d}.html`); assert.equal(r.status, 0, r.stdout + r.stderr); assert.equal(readFileSync(join(dir, `docs/${d}.pdf`)).subarray(0, 5).toString(), "%PDF-"); }
console.log("look, look --budget and pdf work in an empty product");
