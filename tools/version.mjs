#!/usr/bin/env node
/* node tools/version.mjs 1.4.2 writes the number everywhere a person reads it: the package, the stylesheet, the script and every install address. */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), at = f => join(ROOT, f), to = process.argv[2], pkg = readFileSync(at("package.json"), "utf8"), from = JSON.parse(pkg).version;
if (!/^\d+\.\d+\.\d+$/.test(to || "")) { console.error(`Name the new number. It is ${from} now.`); process.exit(1); }
const swap = (f, a, b) => { const t = readFileSync(at(f), "utf8"), n = t.replaceAll(a, b); if (n !== t) { writeFileSync(at(f), n); console.log(f); } };
swap("package.json", `"version": "${from}"`, `"version": "${to}"`); for (const f of ["tokens.css", "kit.js"]) swap(f, `"${from}"`, `"${to}"`);
for (const f of ["README.md", "CONTRIBUTING.md", ...readdirSync(at("guides")).filter(f => f.endsWith(".md")).map(f => `guides/${f}`)]) swap(f, `/v${from}/novus-design-kit-${from}.tgz`, `/v${to}/novus-design-kit-${to}.tgz`);
console.log(`\n${from} is now ${to}. Next: a part in CHANGELOG.md, npm run build, npm run check, npm test.`);
