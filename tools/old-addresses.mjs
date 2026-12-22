#!/usr/bin/env node
/* node tools/old-addresses.mjs site v0
   Every page of an older version that stood at the top of the site, and has no page of the same name now, sends its reader on to where it went. */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
const [site, old] = process.argv.slice(2); let made = 0;
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f); if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!f.endsWith(".html") || f === "404.html") continue;
    const path = relative(join(site, old), p).replaceAll("\\", "/"), here = join(site, path); if (existsSync(here)) continue;
    const to = `/${old}/${path}`; mkdirSync(dirname(here), { recursive: true });
    writeFileSync(here, `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex"><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0; url=${to}"><script>location.replace("${to}" + location.search + location.hash)</script></head>\n<body><p>This page belongs to the old version. <a href="${to}">Read it there</a></p></body></html>\n`); made++;
  }
}(join(site, old)));
// An older version is read, never found first: each of its pages says noindex (Q19, N9). robots.txt does not shut it, or this would not be read.
let quiet = 0;
(function mark(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f); if (statSync(p).isDirectory()) { mark(p); continue; }
    if (!f.endsWith(".html")) continue;
    const page = readFileSync(p, "utf8"); if (/<meta name="robots"/i.test(page)) continue;
    writeFileSync(p, page.replace(/<head>/i, '<head>\n<meta name="robots" content="noindex">')); quiet++;
  }
}(join(site, old)));
console.log(`${made} old addresses lead to /${old}/, and ${quiet} pages of /${old}/ say noindex`);
