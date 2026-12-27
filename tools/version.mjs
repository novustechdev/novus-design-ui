#!/usr/bin/env node
/* node tools/version.mjs 1.4.2 writes the number everywhere a person reads it: the package, the stylesheet, the script and every install address. */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), at = f => join(ROOT, f), to = process.argv[2], pkg = readFileSync(at("package.json"), "utf8"), from = JSON.parse(pkg).version;
if (!/^\d+\.\d+\.\d+$/.test(to || "")) { console.error(`Name the new number. It is ${from} now.`); process.exit(1); }
const swap = (f, a, b) => { const t = readFileSync(at(f), "utf8"), n = typeof a === "string" ? t.replaceAll(a, b) : t.replace(a, b); if (n !== t) { writeFileSync(at(f), n); console.log(f); } };
swap("package.json", `"version": "${from}"`, `"version": "${to}"`); for (const f of ["tokens.css", "kit.js"]) swap(f, `"${from}"`, `"${to}"`);
for (const f of ["README.md", "CONTRIBUTING.md", ...readdirSync(at("guides")).filter(f => f.endsWith(".md")).map(f => `guides/${f}`)]) swap(f, `/v${from}/novus-design-kit-${from}.tgz`, `/v${to}/novus-design-kit-${to}.tgz`);
// The heads of the source files and of the two long guides name the version too, as its first two numbers. A new
// minor version also takes today's date there; the build stops if the home page does not say what is new in it.
const minor = v => v.split(".").slice(0, 2).join("."), today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
for (const f of ["tokens.css", "components.css", "patterns.css", "public.css", "documents.css", "kit.js", "charts.js", "tables.js", "colour.js", "fields.js", "filters.js", "lines.js"])
  swap(f, /^(\/\* Novus (?:product )?design system )\d+\.\d+,/m, `$1${minor(to)},`);
swap("documents/README-template.md", /(\| Design \| Novus design system )\d+\.\d+/, `$1${minor(to)}`);
if (minor(to) !== minor(from)) for (const f of ["COMPONENTS.md", "DESIGN-LANGUAGE.md"]) swap(f, /^Version \d+\.\d+, \d{1,2} \w+ \d{4}\./m, `Version ${minor(to)}, ${today}.`);
console.log(`\n${from} is now ${to}. Next: a part in CHANGELOG.md, npm run build, npm run check, npm test.`);
