#!/usr/bin/env node
/* How the kit reaches a screen (N1 to N12), on the built site, served over HTTP as a host would serve it. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { launch, SITE, pagesOf, serve } from "./browser.mjs";
import { ROOT } from "../../tools/check.mjs";

const server = await serve(), HOST = server.host;
const browser = await launch(), p = await browser.newPage({ viewport: { width: 1440, height: 900 } }); let bad = 0, did = 0;
p.on("pageerror", e => { bad++; console.log("script error", e.message); });
const it = async (name, run) => { did++; try { await run(); } catch (e) { bad++; console.log(`not so: ${name}\n    ${e.message.split("\n").slice(0, 4).join(" ")}`); } };

await it("kit.css holds every rule of the three files it is made from, and nothing else (N2)", async () => {
  await p.goto(HOST + "404.html");
  const rules = async css => p.evaluate(text => { const s = new CSSStyleSheet(); s.replaceSync(text); return [...s.cssRules].map(r => r.cssText.replace(/\s+/g, " ").replace(/\s*,\s*/g, ",")); }, css);
  const from = await rules(["tokens.css", "components.css", "patterns.css"].map(f => readFileSync(join(ROOT, f), "utf8")).join("\n")), made = await rules(readFileSync(join(ROOT, "kit.css"), "utf8"));
  assert.ok(from.length > 900, `only ${from.length} rules`); assert.equal(made.length, from.length, "a rule was lost or added");
  const diff = from.findIndex((r, i) => r !== made[i]); assert.equal(diff, -1, `rule ${diff} differs: ${from[diff]?.slice(0, 120)}`);
});

await it("a page asks for the kit's look in one file and its behaviour in one deferred script (N2)", async () => {
  const asked = []; p.on("request", q => asked.push(q.url().replace(HOST, "")));
  await p.goto(HOST + "button.html", { waitUntil: "networkidle" }); p.removeAllListeners("request");
  const sheets = asked.filter(u => u.endsWith(".css")); assert.deepEqual(sheets, ["design/kit.css", "design/public.css", "site.css"]);
  assert.ok(asked.includes("design/kit.min.js") && !asked.includes("design/kit.js"), asked.join(" "));
  const blocking = await p.evaluate(() => [...document.scripts].filter(s => s.src && !s.defer && !s.async).map(s => s.src)); assert.deepEqual(blocking, []);
  assert.equal(await p.evaluate(() => [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r instanceof CSSImportRule).length), 0, "an @import");
  assert.ok(await p.evaluate(() => [...document.fonts].some(f => f.family.includes("Geist") && f.status === "loaded")), "Geist did not load from kit.css");
});

await it("the files a product loads are inside the budget of N1", async () => {
  const kb = f => readFileSync(join(SITE, f)).length / 1024;
  assert.ok(kb("design/kit.css") < 160 && kb("design/kit.min.js") < 45, `${kb("design/kit.css")} and ${kb("design/kit.min.js")} KB before compression`);
});

await it("a page with dropdowns does not jump when the script draws them (N11)", async () => {
  await p.goto(HOST + "dropdown.html", { waitUntil: "networkidle" }); await p.waitForTimeout(300);
  const shift = await p.evaluate(() => new Promise(done => { let sum = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) sum += e.value; }).observe({ type: "layout-shift", buffered: true }); setTimeout(() => done(sum), 200); }));
  assert.ok(shift <= 0.1, `layout shift ${shift}`);
  const sizes = await p.evaluate(() => { const s = document.querySelector("#f-team"), b = s.nextElementSibling.getBoundingClientRect(); s.removeAttribute("data-drawn"); const n = s.getBoundingClientRect(); s.setAttribute("data-drawn", ""); return [Math.round(b.height), Math.round(n.height)]; });
  assert.equal(sizes[0], sizes[1], `the drawn field is ${sizes[0]} px tall, the select ${sizes[1]} px`);
});

await it("the kit works under a strict security policy, and asks nothing of it but what N8 says", async () => {
  const policy = "default-src 'self'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:";
  const q = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await q.route(HOST + "*.html", async route => { const r = await route.fetch(); await route.fulfill({ response: r, headers: { ...r.headers(), "content-security-policy": policy } }); });
  await q.addInitScript(() => { window.broken = []; addEventListener("securitypolicyviolation", e => window.broken.push(`${e.violatedDirective} ${e.sourceFile} ${e.blockedURI}`)); });
  await q.goto(HOST + "dropdown.html", { waitUntil: "networkidle" });
  await q.click("#f-team + div"); await q.keyboard.press("ArrowDown"); await q.keyboard.press("Enter");
  assert.equal(await q.evaluate(() => document.querySelector("#f-team").value), "Finance approvals", "the dropdown did not work");
  await q.evaluate(() => { NovusKit.wait("Loading"); NovusKit.toast("Saved"); });
  await q.goto(HOST + "combobox.html", { waitUntil: "networkidle" });
  await q.click("#cb-live"); await q.keyboard.type("peo"); await q.keyboard.press("ArrowDown"); await q.keyboard.press("Enter");
  assert.equal(await q.inputValue("#cb-live"), "People", "the combobox did not work");
  const broken = await q.evaluate(() => window.broken), kit = broken.filter(v => /kit(\.min)?\.(js|css)/.test(v));
  assert.ok(broken.some(v => /^script-src/.test(v)), "the policy was not on: it should have stopped the page's own inline script"); assert.deepEqual(kit, []); await q.close();
});

await it("every page of the site says what it is, to browsers and search engines (N9, N10, Q19)", async () => {
  const site = JSON.parse(readFileSync(join(ROOT, "design.json"), "utf8")).site, seen = new Set(), pages = pagesOf().filter(f => !f.includes("/"));
  for (const f of pages) {
    const page = readFileSync(join(SITE, f), "utf8"), get = re => (page.match(re) || [])[1];
    assert.match(page, /<html lang="en">/, f); assert.match(page, /name="viewport"/, f); assert.match(page, /name="color-scheme" content="light dark"/, f);
    assert.equal((page.match(/name="theme-color"/g) || []).length, 2, f);
    const title = get(/<title>([^<]*)<\/title>/), about = get(/name="description" content="([^"]*)"/), url = get(/rel="canonical" href="([^"]*)"/);
    assert.ok(title && title.replace(/&#x27;|&amp;/g, "x").length <= 60, `${f}: the title has ${title?.length} characters`);
    assert.ok(about && about.replace(/&#x27;|&amp;|&quot;/g, "x").length <= 155, `${f}: the description has ${about?.length} characters`);
    assert.ok(url && url.startsWith(site) && !seen.has(url), `${f}: canonical ${url}`); seen.add(url);
    for (const k of ["og:title", "og:description", "og:url", "og:image", "og:image:alt", "og:type"]) assert.ok(page.includes(`property="${k}"`), `${f}: ${k}`);
    for (const m of page.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)) JSON.parse(m[1]);
    assert.match(page, /"@type":"(WebSite|BreadcrumbList)"/, f);
  }
  const map = readFileSync(join(SITE, "sitemap.xml"), "utf8"), robots = readFileSync(join(SITE, "robots.txt"), "utf8");
  for (const u of seen) assert.ok(map.includes(`<loc>${u}</loc>`), `${u} is not in sitemap.xml`);
  assert.match(robots, new RegExp(`Sitemap: ${site}sitemap.xml`)); assert.doesNotMatch(robots, /Disallow: \/\S/);
  assert.match(readFileSync(join(SITE, "404.html"), "utf8"), /name="robots" content="noindex"/);
  assert.ok(readFileSync(join(SITE, "og.png")).length > 1000);
  for (const f of pagesOf()) assert.match(readFileSync(join(SITE, f), "utf8"), /^<!doctype html>/i, `${f} does not begin with <!doctype html>, so the browser draws it in quirks mode`);
});

await browser.close(); server.close(); console.log(`${did} things tried, ${bad} not so`); process.exit(bad ? 1 : 0);
