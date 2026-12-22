/* Playwright's client and axe, from this folder or from the one named in NODE_FROM, with the Chrome, Chromium or Edge that is on the machine. */
import { createRequire } from "node:module";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { join, extname, normalize } from "node:path";
import { ROOT } from "../../tools/check.mjs";
import { browserPath } from "../../tools/look.mjs";
const need = createRequire(join(process.env.NODE_FROM || ROOT, "package.json"));
export const axe = readFileSync(need.resolve("axe-core/axe.min.js"), "utf8"), SITE = join(ROOT, "site");
export const launch = () => need("playwright-core").chromium.launch({ executablePath: browserPath(), args: ["--allow-file-access-from-files"] });
export const pagesOf = () => ["", "screens", "public", "documents"].flatMap(d => existsSync(join(SITE, d)) ? readdirSync(join(SITE, d)).filter(f => f.endsWith(".html") && f !== "404.html").map(f => join(d, f)) : []);

/* The built site over HTTP, as a host serves it, for what a file address cannot show: speculation rules, page changes, fonts. */
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".ico": "image/x-icon", ".xml": "application/xml", ".txt": "text/plain" };
export const serve = () => new Promise(done => {
  const server = createServer((q, r) => {
    let path = normalize(decodeURIComponent(q.url.split("?")[0])).replace(/^(\.\.[/\\])+/, ""); if (path.endsWith("/")) path += "index.html";
    const file = join(SITE, path); if (!existsSync(file) || !statSync(file).isFile()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" }); r.end(readFileSync(file));
  }).listen(0, () => done({ host: `http://localhost:${server.address().port}/`, close: () => server.close() }));
});
