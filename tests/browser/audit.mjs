#!/usr/bin/env node
/* Opens every page of site/ in light and dark at 1440 and 390 px, and at 320 px once. It stops on a script error, a file from another host, sideways scroll,
   text under 13 px and anything axe finds. Documents are paper: they are checked for errors, outside files and axe only. Each screen, in light at 1440
   and 390, is held to the budget of its kind as look measures it: its parts, its length, its first screen and its prose (R2, R3, P6, W2). */
import { join } from "node:path";
import { axe, launch, pagesOf, SITE } from "./browser.mjs";
import { SIGHT, judge } from "../../tools/look.mjs";
const found = new Map(), browser = await launch(); let views = 0;
const add = (what, detail, where) => { const k = `${what}: ${detail}`; found.set(k, [...(found.get(k) || []), where]); };
for (const [width, height, themes] of [[1440, 900, ["light", "dark"]], [390, 844, ["light", "dark"]], [320, 640, ["light"]]]) for (const colorScheme of themes) {
  const phone = width < 500, context = await browser.newContext({ viewport: { width, height }, colorScheme, hasTouch: phone, isMobile: phone, reducedMotion: "reduce" });
  const queue = pagesOf();
  await Promise.all([...Array(4)].map(async () => {
    for (let file; (file = queue.shift());) {
      const page = await context.newPage(), where = `${file} at ${width} ${colorScheme}`, paper = file.startsWith("documents"); views++;
      page.on("pageerror", e => add("script error", e.message, where)); page.on("console", m => m.type() === "error" && add("console", m.text().slice(0, 140), where)); page.on("request", r => /^https?:/.test(r.url()) && add("from another host", r.url(), where));
      await page.goto("file://" + join(SITE, file)); await page.waitForTimeout(200);
      if (!paper) {
        const side = await page.evaluate(() => { const d = document.documentElement, m = document.querySelector(".s-main"); return Math.max(d.scrollWidth - d.clientWidth, m ? m.scrollWidth - m.clientWidth : 0); }); if (side > 1) add("sideways scroll", `${side} px`, where);
        for (const s of await page.evaluate(() => [...document.querySelectorAll("body *")].filter(e => [...e.childNodes].some(t => t.nodeType === 3 && t.textContent.trim()) && e.getClientRects().length && !e.closest("svg,sup,sub") && parseFloat(getComputedStyle(e).fontSize) < 13 && parseFloat(getComputedStyle(e).fontSize) > 0).map(e => `${e.className || e.tagName} ${getComputedStyle(e).fontSize}`).slice(0, 4))) add("text under 13 px", s, where);
        if (file.startsWith("screens") && colorScheme === "light" && width !== 320) { await page.evaluate(() => document.fonts.ready); for (const f of judge(await page.evaluate(SIGHT)).found) add(`${f.code} ${f.what}`, f.fix, where); }
      }
      if (width !== 320 && !(paper && phone)) {
        await page.evaluate(axe);
        for (const v of (await page.evaluate(() => axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"], iframes: false }))).violations.filter(v => !paper || !/^(region|landmark-one-main|target-size)$/.test(v.id))) for (const n of v.nodes.slice(0, 5)) add(`axe ${v.id}`, `${n.target.join(" ").slice(0, 120)}${v.id === "color-contrast" ? ` ${n.any[0]?.data?.contrastRatio}` : ""}`, where);
      }
      await page.close();
    }
  }));
  await context.close();
}
await browser.close();
for (const [k, where] of [...found].slice(0, 60)) console.log(`${k}\n    ${where.length} times: ${where.slice(0, 2).join(", ")}`);
console.log(`${views} pages opened, ${found.size} found`);
process.exit(found.size ? 1 : 0);
