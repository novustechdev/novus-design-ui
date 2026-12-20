/* Playwright and axe, from this folder or from the one named in NODE_FROM. A browser that is already on the machine is used if Playwright has none of its own. */
import { createRequire } from "node:module";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../tools/check.mjs";
const need = createRequire(join(process.env.NODE_FROM || ROOT, "package.json"));
export const axe = readFileSync(need.resolve("axe-core/axe.min.js"), "utf8"), SITE = join(ROOT, "site");
export async function launch() {
  const { chromium } = need("playwright"), args = ["--allow-file-access-from-files"], dir = join(process.env.HOME || "", ".cache/ms-playwright");
  let executablePath; if (!existsSync(chromium.executablePath()) && existsSync(dir)) for (const d of readdirSync(dir).filter(x => x.startsWith("chromium_headless_shell"))) for (const p of ["chrome-headless-shell-linux64/chrome-headless-shell", "chrome-linux/headless_shell"]) if (existsSync(join(dir, d, p))) executablePath = join(dir, d, p);
  return chromium.launch({ args, ...(executablePath ? { executablePath } : {}) });
}
export const pagesOf = () => ["", "screens", "public", "documents"].flatMap(d => existsSync(join(SITE, d)) ? readdirSync(join(SITE, d)).filter(f => f.endsWith(".html") && f !== "404.html").map(f => join(d, f)) : []);
