/* Playwright's client and axe, from this folder or from the one named in NODE_FROM, with the Chrome, Chromium or Edge that is on the machine. */
import { createRequire } from "node:module";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../tools/check.mjs";
import { browserPath } from "../../tools/look.mjs";
const need = createRequire(join(process.env.NODE_FROM || ROOT, "package.json"));
export const axe = readFileSync(need.resolve("axe-core/axe.min.js"), "utf8"), SITE = join(ROOT, "site");
export const launch = () => need("playwright-core").chromium.launch({ executablePath: browserPath(), args: ["--allow-file-access-from-files"] });
export const pagesOf = () => ["", "screens", "public", "documents"].flatMap(d => existsSync(join(SITE, d)) ? readdirSync(join(SITE, d)).filter(f => f.endsWith(".html") && f !== "404.html").map(f => join(d, f)) : []);
