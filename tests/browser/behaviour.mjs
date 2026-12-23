#!/usr/bin/env node
/* What the parts do, with a keyboard and a pointer, on the built site. */
import assert from "node:assert/strict";
import { join } from "node:path";
import { launch, SITE } from "./browser.mjs";
const browser = await launch(), context = await browser.newContext({ viewport: { width: 1440, height: 900 } }), p = await context.newPage(); let bad = 0, did = 0;
p.on("pageerror", e => { bad++; console.log("script error", e.message); });
const go = async u => { await p.goto("file://" + join(SITE, u)); await p.waitForTimeout(250); }, at = () => p.evaluate(() => { const e = document.activeElement; return (e.id || e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 40); });
const it = async (name, run) => { did++; try { await run(); } catch (e) { bad++; console.log(`not so: ${name}\n    ${e.message.split("\n").slice(0, 4).join(" ")}`); } };
const eye = f => p.evaluate(f);
await go("index.html");
await it("the first Tab reaches the skip link, which goes to the page", async () => { await p.keyboard.press("Tab"); assert.equal(await at(), "Skip to the page"); await p.keyboard.press("Enter"); await p.waitForTimeout(100); assert.equal(await at(), "main"); });
await it("search finds a thing by the name another kit gives it", async () => { await p.keyboard.press("Control+k"); for (const w of ["button", "favicon", "L11", "submenu", "sidebar", "modal", "snackbar", "accordion", "toast", "pdf", "npm", "install", "react", "upgrade", "animation"]) { await p.fill("#cmd-q", w); assert.ok(await p.locator("#cmd-l .s-cmd-l").count(), w); } await p.fill("#cmd-q", "favicon"); await p.keyboard.press("Enter"); await p.waitForTimeout(400); assert.match(p.url(), /icons\.html/); });
await it("a theme is chosen and kept", async () => { await p.click("[data-pop=look]"); await p.click("label:has([data-theme-set=dark])"); await go("menu.html"); assert.equal(await eye(() => document.documentElement.dataset.theme), "dark"); await p.click("[data-pop=look]"); await p.click("label:has([data-theme-set=device])"); await p.keyboard.press("Escape"); assert.ok(await eye(() => document.querySelector("#look").hidden)); assert.equal(await at(), "Look"); });
await it("a press beside a popover closes it", async () => { await p.click("[data-pop=versions]"); assert.ok(!await eye(() => document.querySelector("#versions").hidden)); await p.mouse.click(700, 600); assert.ok(await eye(() => document.querySelector("#versions").hidden)); });
await it("the pages of a section are on the left, with the open one marked", async () => { await go("button.html"); assert.equal(await eye(() => document.querySelector(".s-pub-doc-g a[aria-current=page]").textContent), "Button"); assert.equal(await eye(() => document.querySelector(".s-pub-nav a[aria-current]").textContent), "Components"); });
await it("an example shows the other theme and a phone's width", async () => { await p.locator(".doc-ex [data-ex-theme=dark]").first().click(); assert.equal(await eye(() => document.querySelector(".doc-ex-stage").dataset.theme), "dark"); await p.locator(".doc-ex [data-ex-width=phone]").first().click(); assert.ok(await eye(() => document.querySelector(".doc-ex-stage").getBoundingClientRect().width <= 390)); });
await it("an old address of a family's page goes on to the component", async () => { await go("actions.html#split-button"); await p.waitForTimeout(300); assert.match(p.url(), /split-button\.html$/); });
await it("the list of components filters by the name another kit gives", async () => { await go("components.html"); await p.fill("#comp-q", "modal"); const shown = await eye(() => [...document.querySelectorAll(".doc-card:not([hidden]) .doc-card-a")].map(a => a.textContent)); assert.ok(shown.includes("Dialog"), shown.join(", ")); assert.ok(shown.length < 6); });
await it("a product's menu colour is tried on a screen", async () => { await go("customise.html"); const shot = p.locator(".doc-shot", { has: p.locator("[data-shot-menu]") }); await shot.scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await shot.locator("[data-shot-menu=deep]").click(); await p.waitForTimeout(200); assert.equal(await shot.locator("iframe").evaluate(f => f.contentDocument.documentElement.dataset.menu), "deep"); });
await go("screens/approve.html");
await it("a dialog takes the focus, and Escape gives it back", async () => { await p.click("[data-open]"); assert.ok(await eye(() => !!document.activeElement.closest("dialog"))); await p.keyboard.press("Escape"); assert.ok(!await eye(() => !!document.querySelector("dialog[open]"))); });
await it("a press beside a dialog closes it, unless something was typed", async () => { await p.click("[data-open]"); await p.mouse.click(5, 5); await p.waitForTimeout(80); assert.ok(!await eye(() => !!document.querySelector("dialog[open]")), "it stayed open"); const n = await eye(() => { const b = [...document.querySelectorAll("[data-open]")].find(x => document.getElementById(x.dataset.open)?.querySelector("textarea,input:not([type=checkbox]):not([type=radio])")); if (b) b.click(); return !!b; }); if (n) { await p.locator("dialog[open] textarea, dialog[open] input").first().fill("A reason"); await p.mouse.click(5, 5); await p.waitForTimeout(80); assert.ok(await eye(() => !!document.querySelector("dialog[open]")), "typed words were lost"); await p.keyboard.press("Escape"); } });
await go("date.html");
await it("a date is picked by key and tidied when typed", async () => { await p.click("[data-pop=f-from-cal]"); await p.waitForTimeout(150); await p.keyboard.press("ArrowRight"); await p.keyboard.press("Enter"); assert.match(await p.inputValue("#f-from"), /^\d{1,2} \w{3} \d{4}$/); await p.fill("#f-from", "14/03/26"); await p.keyboard.press("Tab"); assert.equal(await p.inputValue("#f-from"), "14 Mar 2026"); });
await go("slider.html");
await it("a slider says its number", async () => { await p.locator("#rg-1").focus(); await p.keyboard.press("ArrowRight"); assert.equal(await eye(() => document.querySelector('output[for="rg-1"]').textContent.trim()), "71"); });
await go("tree.html");
await it("a tree opens and closes", async () => { const b = p.locator(".s-tree-i", { hasText: "Head office" }); await b.click(); assert.equal(await b.getAttribute("aria-expanded"), "true"); assert.ok(await p.locator(".s-tree-i", { hasText: "Finance" }).isVisible()); await b.click(); assert.ok(!await p.locator(".s-tree-i", { hasText: "Finance" }).isVisible()); });
await go("charts.html");
await it("a chart has a table, a sentence and arrow keys", async () => { const c = p.locator("[data-chart=line]"); assert.ok(await c.locator("svg").count()); await c.locator("[tabindex]").first().focus(); await p.keyboard.press("ArrowRight"); assert.ok((await c.locator(".s-chart-tip:visible, [role=status]").count()) > 0, "no words at the point"); const t = c.locator("summary", { hasText: /table/i }); await t.click(); assert.ok(await c.locator("table").isVisible()); });
await go("motion.html");
await it("every moment can be played", async () => { const n = await p.locator("[data-play]").count(); assert.ok(n >= 9); for (let i = 0; i < n; i++) { await p.locator("[data-play]").nth(i).click(); await p.waitForTimeout(60); if (await eye(() => !!document.querySelector("dialog[open]"))) await p.keyboard.press("Escape"); } assert.ok(await p.locator(".s-toast").count()); });
await it("a toast offers Undo, and Undo is done once", async () => { await eye(() => { window.undone = 0; NovusKit.toast("Request approved", { undo: () => window.undone++ }); }); await p.locator(".s-toast button", { hasText: "Undo" }).click(); assert.equal(await eye(() => window.undone), 1); });
await go("screens/sign-in.html");
await it("the password shows, and the cover can be stopped", async () => { await p.locator("[data-eye]").first().click(); assert.equal(await eye(() => document.querySelector("[data-eye]").getAttribute("aria-pressed")), "true"); await p.click("[data-cover-pause]"); await p.waitForTimeout(400); assert.equal(await eye(() => document.getAnimations().filter(a => a.playState === "running").length), 0); });
await it("a cover rests with every part together, and its button plays it again", async () => {
  const label = () => p.getAttribute("[data-cover-pause]", "aria-label"), moving = () => eye(() => document.getAnimations().filter(a => a.playState === "running" && a.effect.target.matches?.(".s-hero-pulse,.s-hero-ring,.s-hero-tile")).length);
  await p.click("[data-cover-pause]"); assert.ok(await moving() > 0, "it did not play");
  const ends = await eye(() => document.getAnimations().filter(a => a.effect.target.matches?.(".s-hero-pulse,.s-hero-ring,.s-hero-tile")).map(a => a.effect.getComputedTiming().endTime / 1000));
  assert.ok(Math.max(...ends) - Math.min(...ends) <= 12 && Math.max(...ends) <= 95, `the parts rest from ${Math.min(...ends)} to ${Math.max(...ends)} s`);
  await eye(() => document.getAnimations().forEach(a => { a.currentTime = 95000; })); await p.waitForTimeout(100);
  assert.equal(await label(), "Play the moving background again");
  await p.click("[data-cover-pause]"); await p.waitForTimeout(100);
  assert.ok(await moving() > 0, "it did not play again"); assert.equal(await label(), "Pause the moving background");
});
await go("screens/list.html");
await it("a family of the menu opens by key, and beside the folded menu", async () => { const f = p.locator(".s-app>.s-nav button.s-navlink", { hasText: "Organisation" }); await f.focus(); await p.keyboard.press("Enter"); assert.equal(await f.getAttribute("aria-expanded"), "true"); await p.keyboard.press("Tab"); assert.equal(await at(), "Teams"); await p.click(".s-navtoggle"); await f.click(); await p.waitForTimeout(150); assert.ok(await eye(() => document.querySelector(".s-app .is-fly>.s-navsub").getBoundingClientRect().left >= 70)); await p.keyboard.press("Escape"); await p.click(".s-navtoggle"); });
await go("screens/list.html");
await it("every stop of the Tab key is in sight and shows it", async () => { for (let i = 0; i < 50; i++) { await p.keyboard.press("Tab"); const r = await eye(() => { const e = document.activeElement, s = getComputedStyle(e), b = e.getBoundingClientRect(); return { name: (e.getAttribute("aria-label") || e.textContent || e.id).trim().slice(0, 24), ring: s.outlineStyle !== "none" || s.boxShadow !== "none" || !!e.closest("label,.s-ctl,.s-filterbar-search"), seen: b.top < innerHeight && b.bottom > 0 }; }); assert.ok(r.ring && r.seen, JSON.stringify(r)); } });
await go("tabs.html");
await it("tabs that do not fit fade on the hidden side, and the open one is in sight (M20)", async () => {
  await p.setViewportSize({ width: 390, height: 800 });
  await eye(() => { const n = document.createElement("nav"); n.className = "s-tabs"; n.id = "t-test"; n.setAttribute("aria-label", "Test"); n.innerHTML = '<ul class="s-tabs-list">' + ["Requests", "Approvals", "Overruns", "History", "Limits", "Documents", "Notes"].map((w, i) => `<li class="s-tab-i"><a class="s-tab${i === 5 ? " s-tab-on" : ""}" href="#"${i === 5 ? ' aria-current="page"' : ""}><span>${w}</span></a></li>`).join("") + "</ul>"; document.querySelector(".doc-main").prepend(n); });
  await p.waitForTimeout(200);
  const r = await eye(() => { const l = document.querySelector("#t-test .s-tabs-list"), on = l.querySelector(".s-tab-on").getBoundingClientRect(), box = l.getBoundingClientRect(); return { more: l.dataset.more, inside: on.left >= box.left - 1 && on.right <= box.right + 1 }; });
  assert.ok(r.inside, "the open tab is out of sight"); assert.ok(["start", "both"].includes(r.more), `data-more is ${r.more}`);
  await eye(() => { document.querySelector("#t-test .s-tabs-list").scrollLeft = 0; }); await p.waitForTimeout(150);
  assert.equal(await eye(() => document.querySelector("#t-test .s-tabs-list").dataset.more), "end");
  await p.setViewportSize({ width: 1440, height: 900 });
});
await go("dropdown.html");
await it("a dropdown is the kit's own, and the select stays the truth (C10)", async () => {
  const s = "#f-team", box = "#f-team + div.s-select";
  assert.equal(await eye(() => getComputedStyle(document.querySelector("#f-team")).opacity), "0", "the select still shows");
  assert.equal(await p.textContent(box), "Service desk");
  const label = await eye(() => document.querySelector("#f-team + div").getAttribute("aria-labelledby"));
  assert.equal(await p.evaluate(id => document.getElementById(id).textContent, label), "Team");
  await eye(() => { window.changed = 0; document.querySelector("#f-team").addEventListener("change", () => window.changed++); });
  await p.click('label[for="f-team"]'); assert.equal(await eye(() => document.activeElement.getAttribute("role")), "combobox", "the label does not lead to it");
  await p.keyboard.press("ArrowDown"); assert.equal(await p.getAttribute(box, "aria-expanded"), "true");
  assert.ok(await eye(() => document.querySelector("#f-team-list").matches(":popover-open")), "the list is not over the page");
  await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter");
  assert.equal(await p.inputValue(s), "Finance approvals"); assert.equal(await eye(() => window.changed), 1); assert.equal(await p.getAttribute(box, "aria-expanded"), "false");
  await p.keyboard.press("ArrowDown"); await p.keyboard.press("End"); await p.keyboard.press("Escape");
  assert.equal(await p.inputValue(s), "Finance approvals", "Escape changed it"); assert.equal(await eye(() => document.activeElement.getAttribute("role")), "combobox");
  await p.keyboard.press("ArrowDown"); await p.keyboard.press("End");
  assert.equal(await eye(() => document.querySelector("#f-team-list .is-active").textContent), "Engineering", "End reached a closed answer");
  await p.keyboard.press("Escape"); await p.keyboard.type("de"); await p.keyboard.press("Enter");
  assert.equal(await p.inputValue(s), "Design", "letters did not jump");
  await eye(() => { document.querySelector("#f-team").value = "Facilities"; }); assert.equal(await p.textContent(box), "Facilities", "a value set by a script is not shown");
  await p.click(box); await p.click("#f-team-list .s-opt >> text=Service desk"); assert.equal(await p.inputValue(s), "Service desk");
  await p.click(box); await p.mouse.click(1300, 860); assert.equal(await p.getAttribute(box, "aria-expanded"), "false", "a press beside it did not close it");
  await p.click(box); await p.keyboard.press("ArrowUp"); await p.keyboard.press("Tab"); assert.equal(await p.inputValue(s), "Facilities", "Tab did not pick");
  await eye(() => { const o = document.createElement("option"); o.textContent = "Legal"; document.querySelector("#f-team optgroup").appendChild(o); });
  await p.click(box); await p.waitForTimeout(50); assert.ok(await p.locator("#f-team-list .s-opt", { hasText: "Legal" }).count(), "a new answer is not in the list"); await p.keyboard.press("Escape");
  await eye(() => { document.querySelector("#f-team").disabled = true; }); await p.waitForTimeout(50);
  assert.equal(await p.getAttribute(box, "aria-disabled"), "true"); await eye(() => { document.querySelector("#f-team").disabled = false; });
  await eye(() => document.querySelector("#f-team").remove()); await p.waitForTimeout(100);
  assert.equal(await p.locator("#f-team-list").count(), 0, "the list stayed when its select went");
});
await go("combobox.html");
await it("a combobox narrows its list to what is typed, and the keys move through it and pick", async () => {
  const f = "#cb-live", list = "#cb-live-l";
  assert.equal(await eye(() => getComputedStyle(document.querySelector("#cb-live-l")).display), "none", "the list shows before the field is used");
  await eye(() => { window.picked = []; document.querySelector("#cb-live").addEventListener("change", e => window.picked.push([e.target.value, e.target.dataset.value || ""])); });
  await p.click(f); assert.equal(await p.getAttribute(f, "aria-expanded"), "true", "a press does not open it");
  assert.equal(await eye(() => document.querySelectorAll("#cb-live-l [role=option]:not([hidden])").length), 6, "all six answers, and no new one, for an empty field");
  await p.keyboard.type("fie");
  assert.deepEqual(await eye(() => [...document.querySelectorAll("#cb-live-l [role=option]:not([hidden])")].map(o => o.textContent.replace(/CC-\d+/, "").trim())), ["Field sales", "Field service", 'Create "fie" as a new cost centre']);
  assert.equal(await p.getAttribute(f, "aria-activedescendant"), null, "an answer is marked before the arrows are used");
  await p.keyboard.press("ArrowDown"); await p.keyboard.press("ArrowDown");
  assert.equal(await eye(() => document.getElementById(document.querySelector("#cb-live").getAttribute("aria-activedescendant")).textContent), "Field serviceCC-240");
  await p.keyboard.press("Enter");
  assert.equal(await p.inputValue(f), "Field service"); assert.equal(await p.getAttribute(f, "aria-expanded"), "false");
  assert.deepEqual(await eye(() => window.picked), [["Field service", "CC-240"]]);
  assert.ok(await eye(() => document.activeElement.id === "cb-live"), "the focus left the field");
  await p.keyboard.press("Alt+ArrowDown"); assert.equal(await p.getAttribute(f, "aria-expanded"), "true"); assert.equal(await p.getAttribute(f, "aria-activedescendant"), null);
  await p.keyboard.press("Escape"); assert.equal(await p.getAttribute(f, "aria-expanded"), "false"); assert.equal(await p.inputValue(f), "Field service", "Escape lost the words");
  await p.fill(f, ""); await p.keyboard.type("Lab"); const rows = await eye(() => [...document.querySelectorAll("#cb-live-l [role=option]:not([hidden])")].map(o => o.textContent));
  assert.deepEqual(rows, ['Create "Lab" as a new cost centre']);
  await p.click(`${list} .s-opt-new`); assert.equal(await p.inputValue(f), "Lab"); assert.deepEqual(await eye(() => window.picked.at(-1)), ["Lab", ""], "a new value keeps a code");
  await p.fill(f, "peo"); await p.click(`${list} [data-value="CC-420"]`); assert.equal(await p.inputValue(f), "People");
  await p.fill(f, "zzz"); await p.keyboard.press("Escape"); await p.fill(f, "x"); await p.mouse.click(1200, 120); assert.equal(await p.getAttribute(f, "aria-expanded"), "false", "a press beside it does not close it");
});

await go("file-field.html");
await it("a file field says the file chosen, and a file dropped on it is taken", async () => {
  await p.setInputFiles("#ff-1", { name: "statement-march.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4") });
  assert.equal(await p.textContent("#ff-1n"), "statement-march.pdf"); assert.ok(await eye(() => document.querySelector(".s-file").hasAttribute("data-chosen")));
  const took = await eye(() => { const dt = new DataTransfer(); dt.items.add(new File(["a"], "receipt.png", { type: "image/png" })); const f = document.querySelector(".s-file");
    f.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: dt })); const over = f.classList.contains("s-drop-over");
    f.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt })); return { over, name: document.querySelector("#ff-1n").textContent, after: f.classList.contains("s-drop-over") }; });
  assert.ok(took.over, "no sign while it was carried over"); assert.equal(took.name, "receipt.png"); assert.ok(!took.after);
  const stays = await eye(() => { const dt = new DataTransfer(); dt.items.add(new File(["a"], "x.pdf")); const e = new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt }); document.querySelector("h1").dispatchEvent(e); return e.defaultPrevented; });
  assert.ok(stays, "a file dropped beside the field would open in place of the page");
});
await go("loading-bar.html");
await it("a wait under 0.3 s shows nothing, and a longer one shows its bar at least 0.3 s (V11)", async () => {
  await eye(() => { const r = document.createElement("section"); r.id = "wait-test"; r.style.minHeight = "4rem"; document.querySelector("main").prepend(r); });
  const seen = await eye(async () => { const r = document.querySelector("#wait-test"); NovusKit.wait("Loading", r); await new Promise(x => setTimeout(x, 120)); const b = r.querySelector(".s-loadbar"); const o = +getComputedStyle(b).opacity; NovusKit.wait(false, r); return { o, left: !!r.querySelector(".s-loadbar") }; });
  assert.equal(seen.o, 0, "the bar showed before 0.3 s"); assert.ok(!seen.left, "the bar stayed");
  const long = await eye(async () => { const r = document.querySelector("#wait-test"); NovusKit.wait("Loading", r); await new Promise(x => setTimeout(x, 700)); const b = r.querySelector(".s-loadbar"), o = +getComputedStyle(b).opacity, busy = r.getAttribute("aria-busy");
    NovusKit.wait(false, r); await new Promise(x => setTimeout(x, 50)); const still = !!r.querySelector(".s-loadbar"); await new Promise(x => setTimeout(x, 1300)); return { o, busy, still, gone: !r.querySelector(".s-loadbar") }; });
  assert.ok(long.o > 0.9, `the bar did not show: ${long.o}`); assert.equal(long.busy, "true"); assert.ok(long.still && long.gone, "it did not stay, then go");
});
await go("loading.html");
await it("the shapes of a wait show after 0.3 s, then breathe together (V11, V12)", async () => {
  const r = await eye(async () => { const host = document.querySelector("main"); const at = () => [...host.querySelectorAll(".s-skel")].map(s => +getComputedStyle(s).opacity);
    const box = document.createElement("div"); box.innerHTML = '<div class="s-skel s-skel-line"></div><div class="s-skel s-skel-line"></div>'; host.prepend(box);
    await new Promise(x => setTimeout(x, 100)); const early = at().slice(0, 2); await new Promise(x => setTimeout(x, 1200)); const later = at().slice(0, 2); box.remove(); return { early, later }; });
  assert.deepEqual(r.early, [0, 0], "they flashed"); assert.ok(r.later[0] > 0.55 && Math.abs(r.later[0] - r.later[1]) < 0.02, `not in step: ${r.later}`);
});
await it("a tooltip waits for the pointer and not for the keys (V14)", async () => {
  // In a tab of its own: after a page change in the same tab, Chrome sometimes skips the first transition under the pointer.
  // The page's clock stands still, and each step sets the time it is read at, so a busy machine cannot make it late.
  const q = await context.newPage(), cdp = await context.newCDPSession(q);
  try {
    await q.goto("file://" + join(SITE, "tooltip.html")); await q.waitForTimeout(250);
    await cdp.send("Animation.enable"); await cdp.send("Animation.setPlaybackRate", { playbackRate: 0 });
    const at = ms => q.evaluate(ms => { const tip = document.querySelector(".s-info-tip"), fade = tip.getAnimations().find(a => a.transitionProperty === "opacity"); if (fade) fade.currentTime = ms; return { opacity: +getComputedStyle(tip).opacity, delay: fade ? fade.effect.getComputedTiming().delay : null }; }, ms);
    const wait = await q.evaluate(() => { const v = getComputedStyle(document.documentElement).getPropertyValue("--wait").trim(); return parseFloat(v) * (v.endsWith("ms") ? 1 : 1000); });
    await q.hover(".s-info"); let r = await at(120); assert.equal(r.opacity, 0, "it flashed under a passing pointer"); assert.equal(r.delay, wait, `it waits ${r.delay} ms, not --wait`);
    assert.equal((await at(wait - 1)).opacity, 0, "it showed before --wait"); assert.equal((await at(wait + 1000)).opacity, 1);
    await q.mouse.move(5, 5); assert.equal((await at(1000)).opacity, 0);
    await q.locator(".s-info").first().focus(); await q.keyboard.press("Shift+Tab"); await at(1000);
    await q.keyboard.press("Tab"); r = await at(150); assert.equal(r.delay, 0, "the keys waited"); assert.ok(r.opacity > 0.95, "the keys waited");
  } finally { await q.close(); }
});
await go("what-the-browser-would-draw.html");
await it("scrollbars, selected text and found words are in the kit's colours (C10)", async () => {
  const c = await eye(() => { const css = getComputedStyle(document.documentElement), m = document.createElement("mark"); document.body.appendChild(m); const mark = getComputedStyle(m).backgroundColor; m.remove();
    return { bar: css.scrollbarColor, thumb: css.getPropertyValue("--scroll-thumb").trim(), sel: getComputedStyle(document.body, "::selection").backgroundColor, mark, sub: css.getPropertyValue("--accent-subtle").trim() }; });
  assert.ok(c.bar.includes("163, 175, 190") || c.bar.toLowerCase().includes(c.thumb.toLowerCase()), c.bar);
  assert.equal(c.sel, "rgb(205, 227, 250)"); assert.equal(c.mark, "rgb(205, 227, 250)");
});
await browser.close(); console.log(`${did} things tried, ${bad} not so`); process.exit(bad ? 1 : 0);
