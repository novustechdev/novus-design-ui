#!/usr/bin/env node
/* node scripts/old-site-notice.mjs site/dist
   This site is served under /v0/ of ui-kit.novustech.dev, beside the design that replaced it. Every page says so, with the way to
   the design now, and asks search engines to leave it out. The notice uses the tokens of this kit. */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const NOTICE = `<aside aria-label="Version" style="display:flex;flex-wrap:wrap;gap:.25rem .75rem;justify-content:center;padding:.625rem 1rem;background:var(--accent-subtle);color:var(--text);font-size:.875rem;line-height:1.4;text-align:center"><span>This is version 0.x, the previous design. It gets repairs only.</span><a href="/" style="color:var(--accent-text,var(--accent));font-weight:600">See the design now</a></aside>`;
let pages = 0, marked = 0;
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f); if (statSync(p).isDirectory()) { walk(p); continue; } if (!f.endsWith(".html")) continue;
    let html = readFileSync(p, "utf8"); pages++;
    if (!/name="robots"/.test(html)) html = html.replace(/<meta charset="[^"]*"\s*\/?>/i, m => `${m}\n<meta name="robots" content="noindex">`);
    if (/class="appmain site-main"/.test(html) && !html.includes("This is version 0.x")) { html = html.replace(/<body([^>]*)>/, m => `${m}\n${NOTICE}`); marked++; }
    writeFileSync(p, html);
  }
}(process.argv[2]));
console.log(`${pages} pages, ${marked} say which version they are`);
if (marked < 20) { console.error("Too few pages carry the notice: did the page shell change?"); process.exit(1); }
