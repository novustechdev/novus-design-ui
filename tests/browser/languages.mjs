#!/usr/bin/env node
/* Another language, right to left (W15 to W17, Y12). Every finished page and public page is opened in Arabic with dir="rtl", in light and
   dark at 1440 and 390 px. Nothing may be wider than the screen or stand past its edge, the menu is on the right, a title starts on the right,
   an icon that points is turned, and a number in a column stays left to right. Then the kit's own words come from the words table, and a date
   and a number are written as the language writes them. */
import assert from "node:assert/strict";
import { launch, pagesOf, serve } from "./browser.mjs";

const LANG = "ar";
// The kit's own words in Arabic, given the way a product gives them: in the page, as JSON.
const WORDS = { previousMonth: "الشهر السابق", nextMonth: "الشهر التالي", showPassword: "إظهار كلمة المرور", hidePassword: "إخفاء كلمة المرور",
  pauseCover: "إيقاف الخلفية المتحركة", playCover: "تشغيل الخلفية المتحركة", lightTheme: "استخدام المظهر الفاتح", darkTheme: "استخدام المظهر الداكن" };
const site = await serve(), browser = await launch(), found = new Map(); let views = 0, did = 0, bad = 0;
const add = (what, where) => found.set(what, [...(found.get(what) || []), where]);
const it = async (name, run) => { did++; try { await run(); } catch (e) { bad++; console.log(`not so: ${name}\n    ${e.message.split("\n").slice(0, 4).join(" ")}`); } };
const context = async (width, colorScheme) => {
  const phone = width < 500, c = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, colorScheme, hasTouch: phone, isMobile: phone, reducedMotion: "reduce" });
  await c.route("**/*.html", async route => {
    const r = await route.fetch(), page = (await r.text()).replace(/<html lang="en"/, `<html lang="${LANG}" dir="rtl"`)
      .replace("</head>", `<script type="application/json" id="novus-words">${JSON.stringify(WORDS)}</script>\n</head>`);
    await route.fulfill({ response: r, body: page, headers: { ...r.headers(), "content-type": "text/html; charset=utf-8" } });
  });
  return c;
};

/* What is wrong with one page, as the browser draws it. */
const LOOK = () => {
  const out = [], d = document.documentElement, W = innerWidth, main = document.querySelector(".s-main");
  if (d.dir !== "rtl") out.push("the page is not right to left");
  const side = Math.max(d.scrollWidth - d.clientWidth, main ? main.scrollWidth - main.clientWidth : 0);
  if (side > 1) out.push(`it scrolls sideways by ${side} px`);
  const clipped = e => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflowX !== "visible" || s.clipPath !== "none") return true; } return false; };
  for (const e of document.body.querySelectorAll("*")) {
    if (e.closest(".s-sr,.s-skip,svg *") || !e.getClientRects().length || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    const r = e.getBoundingClientRect();
    if (r.width > 1 && r.height > 1 && (r.left < -1 || r.right > W + 1) && !clipped(e)) out.push(`past the edge: ${(e.className.baseVal ?? e.className) || e.tagName} from ${Math.round(r.left)} to ${Math.round(r.right)}`);
  }
  // The title starts at the right of what holds it.
  const h1 = document.querySelector("main h1, h1"), text = h1 && [...h1.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
  if (text && !getComputedStyle(h1).textAlign.match(/center/)) {
    const range = document.createRange(), up = h1.parentElement, s = getComputedStyle(up); range.selectNodeContents(text);
    const gap = up.getBoundingClientRect().right - parseFloat(s.paddingRight) - parseFloat(s.borderRightWidth) - range.getBoundingClientRect().right;
    if (gap > 2) out.push(`the title starts ${Math.round(gap)} px from the right`);
  }
  for (const i of document.querySelectorAll(".s-flip,.ico:has(>use[href$='#chevron-left'],>use[href$='#chevron-right'],>use[href$='#arrow-left'],>use[href$='#arrow-right'])")) if (i.checkVisibility() && getComputedStyle(i).scale !== "-1 1") out.push("an icon that points is not turned");
  for (const n of document.querySelectorAll(".s-tbl td.s-num")) if (getComputedStyle(n).direction !== "ltr") { out.push("a number in a column is not left to right"); break; }
  const nav = document.querySelector(".s-app>.s-nav");
  if (nav && innerWidth > 1100) { const r = nav.getBoundingClientRect(); if (r.right < W - 1 || r.left < W / 2) out.push(`the menu stands from ${Math.round(r.left)} to ${Math.round(r.right)}`); }
  if (nav && innerWidth <= 1100) { const r = nav.getBoundingClientRect(); if (getComputedStyle(nav).visibility !== "hidden" && r.left < W - 1) out.push("the closed menu is in sight"); }
  const hero = document.querySelector(".s-signin>.s-hero"), panel = document.querySelector(".s-signin>.s-signin-panel");
  if (hero && panel && innerWidth > 860 && hero.getBoundingClientRect().left < panel.getBoundingClientRect().left) out.push("the cover is not on the right");
  return [...new Set(out)];
};

const pages = pagesOf().filter(f => /^(screens|public)\//.test(f));
for (const [width, colorScheme] of [[1440, "light"], [1440, "dark"], [390, "light"], [390, "dark"]]) {
  const c = await context(width, colorScheme);
  for (const file of pages) {
    const p = await c.newPage(), where = `${file} at ${width} ${colorScheme}`; views++;
    p.on("pageerror", e => add(`script error: ${e.message}`, where));
    await p.goto(site.host + file); await p.waitForTimeout(250);
    for (const w of await p.evaluate(LOOK)) add(w, where);
    // On a phone the menu comes in from the right, and goes back there.
    // A drawer open on a phone covers the page, menu and all, so the menu is tried where none is open.
    if (width < 500 && await p.locator(".s-app [data-nav-toggle]").count() && !await p.locator('.s-app[data-drawer="open"]').count()) {
      await p.locator(".s-hdr [data-nav-toggle]").first().click(); await p.waitForTimeout(400);
      const r = await p.evaluate(() => { const b = document.querySelector(".s-app>.s-nav").getBoundingClientRect(); return { left: b.left, right: b.right }; });
      if (Math.abs(r.right - width) > 1 || r.left < 1) add(`the open menu stands from ${Math.round(r.left)} to ${Math.round(r.right)}`, where);
    }
    await p.close();
  }
  await c.close();
}
for (const [k, where] of found) console.log(`${k}\n    ${where.length} times: ${where.slice(0, 3).join(", ")}`);
console.log(`${views} pages opened in Arabic, right to left, ${found.size} found`);

/* The words and the formats. */
const c = await context(1440, "light"), p = await c.newPage(); p.on("pageerror", e => { bad++; console.log("script error", e.message); });
const go = async u => { await p.goto(site.host + u); await p.waitForTimeout(250); }, eye = (f, a) => p.evaluate(f, a);
await go("screens/sign-in.html");
await it("the words in the page's table are the kit's words (W15)", async () => {
  assert.equal(await p.getAttribute("[data-cover-pause]", "aria-label"), WORDS.pauseCover);
  if (await p.locator("[data-theme-switch]").count()) assert.ok([WORDS.lightTheme, WORDS.darkTheme].includes(await p.getAttribute("[data-theme-switch]", "aria-label")));
  await p.locator("[data-eye]").first().click(); assert.equal(await p.getAttribute("[data-eye]", "aria-label"), WORDS.hidePassword);
  await p.locator("[data-eye]").first().click(); assert.equal(await p.getAttribute("[data-eye]", "aria-label"), WORDS.showPassword);
});
await it("NovusKit.words gives the table, and changes it from a script (W15)", async () => {
  const table = await eye(() => NovusKit.words());
  for (const k of ["previousMonth", "nextMonth", "undo", "copied", "notCopied", "loading", "filesChosen"]) assert.equal(typeof table[k], "string", k);
  assert.equal(table.previousMonth, WORDS.previousMonth);
  await eye(() => { NovusKit.words({ undo: "تراجع" }); NovusKit.toast("تم", { undo: () => {} }); });
  assert.equal(await p.textContent(".s-toast button"), "تراجع");
  await eye(() => NovusKit.words({ pauseCover: "PLACEHOLDER pause" })); assert.equal(await p.getAttribute("[data-cover-pause]", "aria-label"), "PLACEHOLDER pause", "a word already shown is not said again");
});
await it("a word with a number takes the language's plural, and the number its digits (W15, W16)", async () => {
  const r = await eye(() => {
    NovusKit.words({ filesChosen: { few: "PLACEHOLDER few {count}", many: "PLACEHOLDER many {count}", other: "PLACEHOLDER other {count}" } });
    const box = document.createElement("div"); box.className = "s-file"; box.innerHTML = '<input type="file" multiple><span class="s-file-n">-</span>'; document.body.appendChild(box);
    const say = n => { const dt = new DataTransfer(); for (let i = 0; i < n; i++) dt.items.add(new File(["a"], `f${i}.pdf`)); const f = box.querySelector("input"); f.files = dt.files; f.dispatchEvent(new Event("change", { bubbles: true })); return box.querySelector(".s-file-n").textContent; };
    return { three: say(3), twelve: say(12), want3: "PLACEHOLDER few " + new Intl.NumberFormat("ar").format(3), want12: "PLACEHOLDER many " + new Intl.NumberFormat("ar").format(12) };
  });
  assert.equal(r.three, r.want3); assert.equal(r.twelve, r.want12);
});
await it("numbers and amounts are written as the language writes them (W16)", async () => {
  const r = await eye(() => ({ n: NovusKit.number(1250.5), wn: new Intl.NumberFormat("ar").format(1250.5), a: NovusKit.amount(6250, "USD"), wa: new Intl.NumberFormat("ar", { style: "currency", currency: "USD", currencyDisplay: "code" }).format(6250) }));
  assert.equal(r.n, r.wn); assert.equal(r.a, r.wa);
});
await go("screens/form.html");
await it("the month is drawn in the language, from its first day, and its arrows go the way they point (W16, Y12)", async () => {
  const b = p.locator("[data-pop$='-cal']").first(), id = await b.getAttribute("data-pop"), cal = `#${id}`;
  await b.scrollIntoViewIfNeeded(); await b.click(); await p.waitForTimeout(150);
  const r = await eye(cal => {
    const panel = document.querySelector(cal), at = NovusKit.parseDate(panel.dataset.at), loc = new Intl.Locale("ar"), week = loc.getWeekInfo ? loc.getWeekInfo() : loc.weekInfo;
    const first = week ? week.firstDay % 7 : 1, day = new Date(2026, 0, 4 + first);
    return { title: panel.querySelector(".s-cal-t").textContent, want: new Intl.DateTimeFormat("ar", { month: "long", year: "numeric", calendar: "gregory" }).format(at),
      head: panel.querySelector("th").getAttribute("abbr"), wantHead: new Intl.DateTimeFormat("ar", { weekday: "long", calendar: "gregory" }).format(day),
      back: panel.querySelector("[data-month='-1']").getAttribute("aria-label"), turned: getComputedStyle(panel.querySelector("[data-month='-1'] svg")).scale,
      backRight: panel.querySelector("[data-month='-1']").getBoundingClientRect().left > panel.querySelector("[data-month='1']").getBoundingClientRect().left };
  }, cal);
  assert.equal(r.title, r.want); assert.equal(r.head, r.wantHead, "the week does not start on the language's first day"); assert.equal(r.back, WORDS.previousMonth);
  assert.equal(r.turned, "-1 1", "the chevron is not turned"); assert.ok(r.backRight, "the previous month is not on the right");
  const before = await eye(() => NovusKit.parseDate(document.activeElement.dataset.day).getTime());
  await p.keyboard.press("ArrowLeft");
  const after = await eye(() => NovusKit.parseDate(document.activeElement.dataset.day).getTime());
  assert.equal(after - before > 0 && after - before < 90000000, true, "the left arrow did not go to the next day");
  await p.keyboard.press("Enter");
  const v = await eye(([cal, t]) => { const f = document.querySelector(cal).parentElement.querySelector("input"); return { value: f.value, want: new Intl.DateTimeFormat("ar", { day: "numeric", month: "short", year: "numeric", calendar: "gregory" }).format(new Date(t)), back: NovusKit.parseDate(f.value)?.getTime() }; }, [cal, after]);
  assert.equal(v.value, v.want); assert.match(v.value, /[\u0600-\u06FF]/, "the month is not in Arabic"); assert.equal(v.back, after, "the date is not read back");
});
await it("a dropdown's list opens from the right edge of its field (W17)", async () => {
  const box = p.locator("div.s-select[role=combobox]").first(); await box.scrollIntoViewIfNeeded(); await box.click(); await p.waitForTimeout(150);
  const r = await eye(() => { const b = document.querySelector("div.s-select[aria-expanded=true]"), l = document.getElementById(b.getAttribute("aria-controls")); return { b: b.getBoundingClientRect().right, l: l.getBoundingClientRect().right }; });
  assert.ok(Math.abs(r.b - r.l) <= 1, `the list ends at ${r.l}, its field at ${r.b}`); await p.keyboard.press("Escape");
});
await it("a date typed in another language is read and written back in it, and English keeps 18 Dec 2026 (W16)", async () => {
  const r = await eye(() => {
    const out = [], root = document.documentElement;
    for (const l of ["en", "en-US", "fr", "de", "he", "fa", "ja", "ar", "th"]) {
      root.lang = l;
      for (let i = 0; i < 366; i++) { const d = new Date(2026, 0, 1 + i), w = NovusKit.writeDate(d), b = NovusKit.parseDate(w); if (!b || b.getTime() !== d.getTime()) { out.push(`${l}: ${w}`); break; } }
    }
    root.lang = "en"; const en = [NovusKit.writeDate(new Date(2026, 8, 7)), NovusKit.writeDate(new Date(2026, 11, 18)), String(NovusKit.parseDate("14/3/26")?.getTime()), NovusKit.number(1250)];
    root.lang = "fr"; const fr = NovusKit.parseDate("14 mars 2026");
    root.lang = "ar";
    return { out, en, fr: fr && fr.getTime(), want: new Date(2026, 2, 14).getTime() };
  });
  assert.deepEqual(r.out, []); assert.deepEqual(r.en, ["7 Sep 2026", "18 Dec 2026", String(r.want), "1,250"]); assert.equal(r.fr, r.want);
});
await browser.close(); site.close();
console.log(`${did} things tried, ${bad} not so`);
process.exit(found.size || bad ? 1 : 0);
