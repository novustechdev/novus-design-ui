#!/usr/bin/env node
/* The two commands that need a browser: look and pdf, in an empty product. */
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
for (const d of ["report", "slides", "letter", "one-page"]) { assert.equal(run("add", d, `docs/${d}.html`).status, 0, d); const r = run("pdf", `docs/${d}.html`); assert.equal(r.status, 0, r.stdout + r.stderr); assert.equal(readFileSync(join(dir, `docs/${d}.pdf`)).subarray(0, 5).toString(), "%PDF-"); }
console.log("look and pdf work in an empty product");
