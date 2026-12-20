/* Opens a page in the Chrome, Chromium or Edge that is on the machine, takes its picture in light and dark at 1440 and 390 px, and measures what a
   checker of code cannot see. It talks to the browser through a pipe, so nothing has to be installed. */
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";

export function browserPath() {
  const own = [process.env.CHROME_PATH, process.env.CHROME_BIN].filter(Boolean), home = homedir(), cache = [process.env.PLAYWRIGHT_BROWSERS_PATH, join(home, ".cache/ms-playwright"), join(home, "Library/Caches/ms-playwright"), join(home, "AppData/Local/ms-playwright")].filter(d => d && existsSync(d));
  for (const d of cache) for (const v of readdirSync(d).filter(x => /^chromium/.test(x)).sort().reverse()) for (const p of ["chrome-headless-shell-linux64/chrome-headless-shell", "chrome-linux/headless_shell", "chrome-linux64/chrome", "chrome-linux/chrome", "chrome-headless-shell-mac-arm64/chrome-headless-shell", "chrome-mac/Chromium.app/Contents/MacOS/Chromium", "chrome-headless-shell-win64/chrome-headless-shell.exe", "chrome-win/chrome.exe"]) own.push(join(d, v, p));
  own.push("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge", "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe");
  for (const d of (process.env.PATH || "").split(process.platform === "win32" ? ";" : ":")) for (const n of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge"]) own.push(join(d, n));
  return own.find(p => existsSync(p) && statSync(p).isFile());
}
const KIND = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".json": "application/json", ".woff2": "font/woff2", ".ico": "image/x-icon", ".pdf": "application/pdf" };
/* A page that says /design/tokens.css needs the folder that holds design/ as its top. */
function topOf(file) { for (let d = dirname(file); ; d = dirname(d)) { if (existsSync(join(d, "design/tokens.css"))) return d; if (dirname(d) === d) return dirname(file); } }
async function serve(root) {
  const s = createServer((q, r) => { let p = resolve(join(root, decodeURIComponent(q.url.split("?")[0]))); if (!p.startsWith(root)) { r.writeHead(403); return r.end(); } if (existsSync(p) && statSync(p).isDirectory()) p = join(p, "index.html"); if (!existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": KIND[extname(p)] || "application/octet-stream" }); r.end(readFileSync(p)); });
  await new Promise(done => s.listen(0, "127.0.0.1", done)); return s;
}
const MEASURE = `(() => {
  const out = [], d = document.documentElement, name = e => (typeof e.className === "string" && e.className || e.tagName.toLowerCase()).slice(0, 40), words = e => (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 30);
  const main = document.querySelector(".s-main"), over = Math.max(d.scrollWidth - innerWidth, main ? main.scrollWidth - main.clientWidth : 0);
  if (over > 1) out.push("Y7 the page scrolls sideways by " + over + " px");
  const seen = e => { if (e.checkVisibility && !e.checkVisibility()) return false; const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.opacity !== "0" && !e.closest(".s-sr,.s-skip,[hidden]"); };
  const all = [...document.body.querySelectorAll("*")].filter(seen);
  for (const e of all.filter(e => !e.closest("svg") && [...e.childNodes].some(t => t.nodeType === 3 && t.textContent.trim()))) if (parseFloat(getComputedStyle(e).fontSize) < 13) out.push("C1 text of " + getComputedStyle(e).fontSize + ": " + words(e));
  if (innerWidth < 600) for (const e of all.filter(e => e.matches("button,select,.s-btn,.s-icbtn,input:not([type=checkbox]):not([type=radio]):not([type=hidden])") && !e.closest("label"))) { const r = e.getBoundingClientRect(); if (r.height < 43.5 && !e.closest(".s-tbl,.s-ctl,.s-filterbar")) out.push("Y10 " + Math.round(r.height) + " px tall on a touch screen: " + words(e)); }
  /* Things that touch: two neighbours with words, one under the other, with nothing between them and no line or ground of their own. */
  for (const e of all.filter(e => e.closest(".s-card,.s-dialog,.s-drawer,.s-record-props") && !e.parentElement.closest("table,svg,button,label,dl,.s-rows,.s-hist,.s-tree,.s-menu-pop"))) {
    const n = e.nextElementSibling; if (!n || !seen(n) || getComputedStyle(e).display.startsWith("inline") || getComputedStyle(n).position === "absolute") continue;
    const inside = (x, side) => { let r = null; for (const t of [x, ...x.querySelectorAll("*")]) if ([...t.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()) && seen(t)) { const b = t.getBoundingClientRect(); r = r === null ? b[side] : side === "bottom" ? Math.max(r, b.bottom) : Math.min(r, b.top); } return r; };
    const a = inside(e, "bottom"), b = inside(n, "top"); if (a !== null && b !== null && e.getBoundingClientRect().left < n.getBoundingClientRect().right && n.getBoundingClientRect().top >= e.getBoundingClientRect().bottom - 1 && b - a < -1) out.push("L3 these lie on each other: " + words(e).slice(-24) + " / " + words(n));
    else if (/^H[1-3]$/.test((n.matches("h1,h2,h3") ? n : n.firstElementChild || n).tagName) && b !== null && a !== null && b - a < 8 && b >= a - 1) out.push("L3 no space above: " + words(n));
  }
  for (const i of document.images) if (i.complete && !i.naturalWidth) out.push("C10 a picture does not load: " + i.getAttribute("src"));
  if (document.fonts && ![...document.fonts].some(f => /Geist/i.test(f.family) && f.status === "loaded")) out.push("C1 Geist is not loaded: fonts/ must stand beside tokens.css");
  if (!getComputedStyle(d).getPropertyValue("--surface")) out.push("C1 the kit's stylesheets are not loaded");
  return [...new Set(out)].slice(0, 20);
})()`;

export async function look(what, { widths = [1440, 390], themes = ["light", "dark"], out = null, full = true } = {}) {
  const path = browserPath(); if (!path) throw new Error("No Chrome, Chromium or Edge was found. Name one in CHROME_PATH, or open the page yourself.");
  let url = what, server = null;
  if (!/^https?:/.test(what)) { const [, path1, more] = what.match(/^([^?#]*)(.*)$/), file = resolve(path1); if (!existsSync(file)) throw new Error(`There is no ${path1}`); const top = topOf(file); server = await serve(top); url = `http://127.0.0.1:${server.address().port}/${file.slice(top.length + 1).replaceAll("\\", "/")}${more}`; }
  const b = spawn(path, ["--headless=new", "--remote-debugging-pipe", "--no-first-run", "--disable-gpu", "--no-sandbox", "--hide-scrollbars", `--user-data-dir=${mkdtempSync(join(tmpdir(), "novus-look-"))}`, "about:blank"], { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });
  const waits = new Map(), events = []; let id = 0, rest = Buffer.alloc(0), gone = false;
  b.on("exit", () => { gone = true; for (const [, w] of waits) w.no(new Error("The browser stopped")); }); b.stdio[3].on("error", () => {});
  b.stdio[4].on("data", d => { rest = Buffer.concat([rest, d]); for (let i; (i = rest.indexOf(0)) > -1; rest = rest.subarray(i + 1)) { const m = JSON.parse(rest.subarray(0, i).toString()); if (m.id) { const w = waits.get(m.id); waits.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.yes(m.result); } else events.push(m); } });
  const send = (method, params = {}, sessionId) => new Promise((yes, no) => { if (gone) return no(new Error("The browser did not start")); const t = setTimeout(() => no(new Error(`The browser did not answer ${method}`)), 30000); waits.set(++id, { yes: v => { clearTimeout(t); yes(v); }, no: e => { clearTimeout(t); no(e); } }); b.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0"); });
  const pictures = [], found = new Map(), add = (w, at) => found.set(w, [...(found.get(w) || []), at]), sleep = ms => new Promise(r => setTimeout(r, ms));
  try {
    for (const width of widths) for (const theme of themes) {
      const { targetId } = await send("Target.createTarget", { url: "about:blank" }), { sessionId: s } = await send("Target.attachToTarget", { targetId, flatten: true }), at = `${width} ${theme}`, phone = width < 600; events.length = 0;
      for (const m of ["Page.enable", "Runtime.enable", "Network.enable", "Log.enable"]) await send(m, {}, s);
      await send("Emulation.setDeviceMetricsOverride", { width, height: phone ? 844 : 900, deviceScaleFactor: 1, mobile: phone }, s); if (phone) await send("Emulation.setTouchEmulationEnabled", { enabled: true }, s);
      await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }, { name: "prefers-reduced-motion", value: "reduce" }] }, s);
      const went = await send("Page.navigate", { url }, s); if (went.errorText) throw new Error(`${url}: ${went.errorText}`);
      for (let i = 0; i < 80 && !events.some(e => e.method === "Page.loadEventFired" && e.sessionId === s); i++) await sleep(100); await send("Runtime.evaluate", { expression: "document.fonts.ready", awaitPromise: true }, s); await sleep(350);
      for (const e of events.filter(e => e.sessionId === s)) {
        if (e.method === "Runtime.exceptionThrown") add(`a script stopped: ${(e.params.exceptionDetails.exception?.description || e.params.exceptionDetails.text).split("\n")[0]}`, at);
        if (e.method === "Network.responseReceived" && e.params.response.status >= 400) add(`${e.params.response.status} for ${e.params.response.url.replace(/^https?:\/\/[^/]+/, "")}`, at);
        if (e.method === "Network.requestWillBeSent" && /^https?:/.test(e.params.request.url) && new URL(e.params.request.url).host !== new URL(url).host) add(`C10 a file from another host: ${e.params.request.url.slice(0, 80)}`, at);
      }
      for (const w of (await send("Runtime.evaluate", { expression: MEASURE, returnByValue: true }, s)).result.value || []) add(w, at);
      let clip; if (full) { const h = (await send("Runtime.evaluate", { expression: `(()=>{const m=document.querySelector(".s-main");return Math.min(4000,Math.max(document.documentElement.scrollHeight,m?innerHeight+m.scrollHeight-m.clientHeight:0))})()`, returnByValue: true }, s)).result.value; if (h > (phone ? 844 : 900)) { await send("Emulation.setDeviceMetricsOverride", { width, height: h, deviceScaleFactor: 1, mobile: phone }, s); await sleep(200); } }
      const { data } = await send("Page.captureScreenshot", { format: "png", clip }, s); let file = null;
      if (out) { mkdirSync(out, { recursive: true }); if (basename(out) === ".novus-look" && !existsSync(join(out, ".gitignore"))) writeFileSync(join(out, ".gitignore"), "*\n"); /* never in a commit */ file = join(out, `${(basename(new URL(url).pathname, ".html") || "page") + (new URL(url).search + new URL(url).hash).replace(/[^\w]+/g, "-").replace(/-$/, "")}-${width}-${theme}.png`); writeFileSync(file, Buffer.from(data, "base64")); }
      pictures.push({ width, theme, file, data }); await send("Target.closeTarget", { targetId });
    }
  } finally { try { await Promise.race([send("Browser.close"), sleep(1500)]); } catch { /* it is closing */ } b.kill(); server?.close(); }
  return { url, pictures, found: [...found].map(([what, where]) => ({ what, where })) };
}
