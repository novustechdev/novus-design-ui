#!/usr/bin/env node
/* Pictures: every finished page, and the examples of a few components, in light and dark at 1440 and 390 px, held against the pictures
   stored in tests/pictures/. It stops when a picture differs from its stored one by more than antialiasing does, and writes a picture
   of the difference to .novus-pictures/.

     node tests/browser/pictures.mjs                    hold every view against its stored picture
     node tests/browser/pictures.mjs list button        only the views of these pages
     node tests/browser/pictures.mjs --update           make every stored picture again, on purpose, after a change of look
     node tests/browser/pictures.mjs --update list      make the pictures of one page again
     PICTURES_SAY=1 node tests/browser/pictures.mjs     say how near each view that holds is to failing

   A picture is drawn by Chrome Headless Shell with font hinting off, so text comes out alike on any machine: builds 149 to 161 drew every
   view the same. A whole Chrome takes the hinting of the system's fonts, so its text differs, and it is not used. The picture is halved,
   each 2 by 2 pixels to their mean, and each colour is rounded to a step of 16, so a stored picture is a small file. It is a picture to
   compare, not to show the look. The two are compared in the browser, with a canvas. A pixel counts as changed when no pixel within SHIFT
   of it in the other picture is within TOLERANCE in red, green and blue. A view fails when more than SHARE of its pixels changed. */
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../tools/check.mjs";
import { browserPath } from "../../tools/look.mjs";
import { serve, SITE } from "./browser.mjs";

const TOLERANCE = 24, SHIFT = 1, SHARE = 0.001;
const STORE = join(ROOT, "tests/pictures"), OUT = join(ROOT, ".novus-pictures");
/* Components whose example stands for many others: actions, fields, choices, states, data, messages. Charts and slides change often, so they are not here. */
const PARTS = ["button", "field", "checkbox", "switch", "tabs", "table", "tag", "note", "banner", "figures", "filter-cards", "steps", "empty", "named-views"];
const VIEWS = [[1440, 900, "light"], [1440, 900, "dark"], [390, 844, "light"], [390, 844, "dark"]];
const FLAGS = ["--font-render-hinting=none", "--disable-skia-runtime-opts", "--force-color-profile=srgb", "--disable-lcd-text", "--disable-gpu", "--hide-scrollbars"];

const args = process.argv.slice(2), update = args.includes("--update"), only = args.filter(a => !a.startsWith("--"));
const pages = [...readdirSync(join(SITE, "screens")).filter(f => f.endsWith(".html")).sort().map(f => ({ name: `screen-${f.slice(0, -5)}`, path: `screens/${f}` })),
  ...PARTS.map(p => ({ name: `part-${p}`, path: `${p}.html`, part: true }))].filter(p => !only.length || only.some(o => p.name === o || p.name.endsWith(`-${o}`)));
if (!pages.length) { console.log(`No page is called ${only.join(", ")}`); process.exit(2); }

/* The build of Chrome Headless Shell that playwright-core names, as CI installs it, or another build of it from the machine. */
const need = createRequire(join(process.env.NODE_FROM || ROOT, "package.json")), { chromium } = need("playwright-core");
let browser = await chromium.launch({ args: FLAGS }).catch(() => null), pinned = !!browser;
if (!browser) {
  const shell = browserPath(); if (!/headless[_-]shell/.test(shell || "")) { console.log("Pictures are drawn by Chrome Headless Shell, and none was found. Run npx playwright-core install chromium-headless-shell"); process.exit(2); }
  browser = await chromium.launch({ executablePath: shell, args: FLAGS });
}
const made = existsSync(join(STORE, "made.json")) ? JSON.parse(readFileSync(join(STORE, "made.json"), "utf8")) : {}, version = browser.version();
if (!update && made.browser && made.browser !== version) console.log(`Note: the stored pictures were drawn by Chrome ${made.browser}, and this is ${version}.`);

const server = await serve(), lab = await (await browser.newContext()).newPage(), found = [], kept = new Set(); let views = 0;
mkdirSync(STORE, { recursive: true });
// The differences of an earlier run go, so what is left in .novus-pictures/ is this run's.
if (existsSync(OUT)) for (const f of readdirSync(OUT).filter(f => /-(difference\.png|now\.webp)$/.test(f))) unlinkSync(join(OUT, f));

/* What the browser does with two pictures: halve the new one, and compare it with the stored one. Both are given and returned as base64. */
const compare = (shot, stored, rule) => lab.evaluate(async ([shot, stored, [tolerance, shift]]) => {
  const pixels = async b64 => { const bmp = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))]), { colorSpaceConversion: "none", premultiplyAlpha: "none" }); const x = new OffscreenCanvas(bmp.width, bmp.height).getContext("2d"); x.drawImage(bmp, 0, 0); return x.getImageData(0, 0, bmp.width, bmp.height); };
  const encode = async (img, type) => { const c = new OffscreenCanvas(img.width, img.height); c.getContext("2d").putImageData(img, 0, 0); const u = new Uint8Array(await (await c.convertToBlob({ type, quality: 1 })).arrayBuffer()); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  const full = await pixels(shot), w = full.width >> 1, h = full.height >> 1, now = new ImageData(w, h), f = full.data, n = now.data;
  // Each 2 by 2 pixels to their mean, then each colour to a step of 16, which keeps a picture to a few hundred colours and a small file.
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, a = (2 * y * full.width + 2 * x) * 4, b = a + full.width * 4; for (let c = 0; c < 3; c++) n[o + c] = Math.min(255, (((f[a + c] + f[a + 4 + c] + f[b + c] + f[b + 4 + c] + 2) >> 2) + 8) >> 4 << 4); n[o + 3] = 255; }
  const picture = await encode(now, "image/webp");
  if (!stored) return { picture };
  const old = await pixels(stored), W = Math.max(w, old.width), H = Math.max(h, old.height), d = old.data, diff = new ImageData(W, H), m = diff.data;
  const near = (p, pw, ph, x, y, q, qw, qh) => { for (let dy = -shift; dy <= shift; dy++) for (let dx = -shift; dx <= shift; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= qw || Y >= qh) continue; const i = (y * pw + x) * 4, j = (Y * qw + X) * 4; if (Math.abs(p[i] - q[j]) <= tolerance && Math.abs(p[i + 1] - q[j + 1]) <= tolerance && Math.abs(p[i + 2] - q[j + 2]) <= tolerance) return true; } return false; };
  let changed = 0, touched = 0, box = [W, H, -1, -1];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = (y * W + x) * 4, inOld = x < old.width && y < old.height, inNow = x < w && y < h; let bad = !inOld || !inNow;
    if (!bad) { const i = (y * old.width + x) * 4, j = (y * w + x) * 4, far = Math.max(Math.abs(d[i] - n[j]), Math.abs(d[i + 1] - n[j + 1]), Math.abs(d[i + 2] - n[j + 2]));
      touched += far > 0; bad = far > tolerance && !(near(d, old.width, old.height, x, y, n, w, h) && near(n, w, h, x, y, d, old.width, old.height)); }
    if (bad) { changed++; box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)]; m[o] = 230; m[o + 1] = 0; m[o + 2] = 60; }
    else { const j = (y * w + x) * 4, grey = inNow ? (n[j] * 0.3 + n[j + 1] * 0.59 + n[j + 2] * 0.11) : 255, v = 255 - (255 - grey) * 0.25; m[o] = m[o + 1] = m[o + 2] = v; }
    m[o + 3] = 255;
  }
  return { picture, changed, touched, total: W * H, box, size: [old.width, old.height, w, h], diff: changed ? await encode(diff, "image/png") : null };
}, [shot.toString("base64"), stored ? stored.toString("base64") : null, rule]);

/* One view of one page: the whole page as tall as it is, or each example of a component. */
async function shots(context, { path, part }, width, height) {
  const page = await context.newPage(), errors = []; page.on("pageerror", e => errors.push(e.message));
  try {
    await page.goto(server.host + path, { waitUntil: "networkidle" }); await page.evaluate(() => document.fonts.ready);
    const tall = await page.evaluate(() => { const m = document.querySelector(".s-main"); return Math.max(document.documentElement.scrollHeight, m ? innerHeight + m.scrollHeight - m.clientHeight : 0); });
    if (tall > height) await page.setViewportSize({ width, height: Math.min(tall, 12000) });
    await page.waitForFunction(() => [...document.images].every(i => i.complete) && [...document.fonts].some(f => /Geist/.test(f.family) && f.status === "loaded"), null, { timeout: 10000 }).catch(() => errors.push("Geist or a picture did not load"));
    await page.waitForTimeout(300);
    const options = { animations: "disabled", caret: "hide", scale: "css" };
    const out = part ? await Promise.all((await page.locator(".doc-ex-stage").all()).map(s => s.screenshot(options))) : [await page.screenshot(options)];
    if (errors.length) throw new Error(errors.join("; "));
    return out;
  } finally { await page.close(); }
}

for (const [width, height, colorScheme] of VIEWS) {
  const phone = width < 500, context = await browser.newContext({ viewport: { width, height }, colorScheme, reducedMotion: "reduce", deviceScaleFactor: 1, hasTouch: phone, isMobile: phone, locale: "en-GB", timezoneId: "UTC" }), queue = [...pages];
  await Promise.all([...Array(4)].map(async () => {
    for (let p; (p = queue.shift());) {
      let pictures; try { pictures = await shots(context, p, width, height); } catch (e) { found.push(`${p.name} at ${width} ${colorScheme}: ${e.message.split("\n")[0]}`); continue; }
      for (const [i, shot] of pictures.entries()) {
        const name = `${p.name}${pictures.length > 1 ? `-${i + 1}` : ""}-${width}-${colorScheme}`, file = join(STORE, `${name}.webp`), stored = existsSync(file) ? readFileSync(file) : null; views++; kept.add(`${name}.webp`);
        const r = await compare(shot, update ? null : stored, [TOLERANCE, SHIFT]);
        if (update) { writeFileSync(file, Buffer.from(r.picture, "base64")); continue; }
        if (!stored) { found.push(`${name}: no stored picture. Make it with node tests/browser/pictures.mjs --update ${p.name.replace(/^(screen|part)-/, "")}`); continue; }
        if (r.changed / r.total > SHARE) {
          mkdirSync(OUT, { recursive: true }); if (!existsSync(join(OUT, ".gitignore"))) writeFileSync(join(OUT, ".gitignore"), "*\n");
          writeFileSync(join(OUT, `${name}-difference.png`), Buffer.from(r.diff, "base64")); writeFileSync(join(OUT, `${name}-now.webp`), Buffer.from(r.picture, "base64"));
          const [x0, y0, x1, y1] = r.box.map(v => v * 2), sized = r.size[0] !== r.size[2] || r.size[1] !== r.size[3] ? `, and its size went from ${r.size[0] * 2} by ${r.size[1] * 2} to ${r.size[2] * 2} by ${r.size[3] * 2} px` : "";
          found.push(`${name}: ${(100 * r.changed / r.total).toFixed(2)}% of it changed, between ${x0},${y0} and ${x1},${y1} px${sized}. See .novus-pictures/${name}-difference.png`);
        } else if (process.env.PICTURES_SAY) console.log(`    ${name}: ${(100 * r.changed / r.total).toFixed(3)}% changed, ${(100 * r.touched / r.total).toFixed(3)}% not the same`);
      }
    }
  }));
  await context.close();
}
await browser.close(); server.close();

/* A stored picture of a view that is gone is taken away by a whole --update, and named otherwise. */
const left = readdirSync(STORE).filter(f => f.endsWith(".webp") && !kept.has(f));
if (!only.length && update) { for (const f of left) unlinkSync(join(STORE, f)); writeFileSync(join(STORE, "made.json"), JSON.stringify({ browser: version, tolerance: TOLERANCE, shift: SHIFT, share: SHARE }, null, 1) + "\n"); }
else if (!only.length) for (const f of left) found.push(`${f}: a stored picture of a view that is gone. node tests/browser/pictures.mjs --update takes it away`);
for (const f of found) console.log(f);
console.log(update ? `${views} pictures made by Chrome ${version}${pinned ? "" : ", not the build playwright-core names"}, in tests/pictures/` : `${views} pictures compared, ${found.length} differ`);
process.exit(found.length ? 1 : 0);
