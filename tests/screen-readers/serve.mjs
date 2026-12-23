#!/usr/bin/env node
/* The built site over HTTP on port 4173, for the screen reader tests. Nothing but the site is served. */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
const SITE = join(fileURLToPath(new URL("../..", import.meta.url)), "site");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".ico": "image/x-icon", ".txt": "text/plain" };
createServer((q, r) => {
  let path = normalize(decodeURIComponent(q.url.split("?")[0])).replace(/^(\.\.[/\\])+/, "");
  if (path.endsWith("/") || path.endsWith("\\")) path += "index.html";
  const file = join(SITE, path);
  if (!file.startsWith(SITE) || !existsSync(file) || !statSync(file).isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" }); r.end(readFileSync(file));
}).listen(Number(process.env.PORT || 4173), () => console.log(`site on http://localhost:${process.env.PORT || 4173}/`));
