#!/usr/bin/env node
/* What the parts do, with a keyboard and a pointer, on the built site. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
await it("a dialog takes the focus, and Escape gives it back", async () => { await p.click(".s-main [data-open]"); assert.ok(await eye(() => !!document.activeElement.closest("dialog"))); await p.keyboard.press("Escape"); assert.ok(!await eye(() => !!document.querySelector("dialog[open]"))); });
await it("a press beside a dialog closes it, unless something was typed", async () => { await p.click(".s-main [data-open]"); await p.mouse.click(5, 5); await p.waitForTimeout(80); assert.ok(!await eye(() => !!document.querySelector("dialog[open]")), "it stayed open"); const n = await eye(() => { const b = [...document.querySelectorAll("[data-open]")].find(x => document.getElementById(x.dataset.open)?.querySelector("textarea,input:not([type=checkbox]):not([type=radio])")); if (b) b.click(); return !!b; }); if (n) { await p.locator("dialog[open] textarea, dialog[open] input").first().fill("A reason"); await p.mouse.click(5, 5); await p.waitForTimeout(80); assert.ok(await eye(() => !!document.querySelector("dialog[open]")), "typed words were lost"); await p.keyboard.press("Escape"); } });
await it("Send back asks what has to change, and stays open until it is written (U4)", async () => {
  await p.click(".s-savebar [data-open=back]"); await p.click("#back .s-dialog-foot .s-btn:not(.s-btn3)"); await p.waitForTimeout(80);
  assert.ok(await eye(() => document.querySelector("#back").open), "it closed with nothing written"); assert.ok(await eye(() => !document.querySelector("#note-e").hidden), "no mistake is shown"); assert.equal(await at(), "note");
  await p.fill("#note", "Add the second quote."); await p.click("#back .s-dialog-foot .s-btn:not(.s-btn3)"); await p.waitForTimeout(80); assert.ok(!await eye(() => document.querySelector("#back").open), "it did not close");
});
await go("date.html");
await it("a date is picked by key and tidied when typed", async () => { await p.click("[data-pop=f-from-cal]"); await p.waitForTimeout(150); await p.keyboard.press("ArrowRight"); await p.keyboard.press("Enter"); assert.match(await p.inputValue("#f-from"), /^\d{1,2} \w{3} \d{4}$/); await p.fill("#f-from", "14/03/26"); await p.keyboard.press("Tab"); assert.equal(await p.inputValue("#f-from"), "14 Mar 2026"); });
await go("slider.html");
await it("a slider says its number", async () => { await p.locator("#rg-1").focus(); await p.keyboard.press("ArrowRight"); assert.equal(await eye(() => document.querySelector('output[for="rg-1"]').textContent.trim()), "71"); });
await go("tree.html");
await it("a tree opens and closes", async () => { const b = p.locator(".s-tree-i", { hasText: "Head office" }); await b.click(); assert.equal(await b.getAttribute("aria-expanded"), "true"); assert.ok(await p.locator(".s-tree-i", { hasText: "Finance" }).isVisible()); await b.click(); assert.ok(!await p.locator(".s-tree-i", { hasText: "Finance" }).isVisible()); });
await go("charts.html");
await it("a chart has a table, a sentence and arrow keys", async () => { const c = p.locator("[data-chart=line]"); assert.ok(await c.locator("svg").count()); await c.locator("[role=grid] td[tabindex='0']").focus(); await p.keyboard.press("ArrowRight"); assert.match(await eye(() => document.activeElement.matches("[data-chart=line] [role=grid] td") ? document.activeElement.textContent : ""), /^2 Dec: /, "no words at the point"); const t = c.locator("summary", { hasText: /table/i }); await t.click(); assert.ok(await c.locator("table.s-tbl").isVisible()); });
await go("motion.html");
await it("every moment can be played", async () => { const n = await p.locator("[data-play]").count(); assert.ok(n >= 9); for (let i = 0; i < n; i++) { await p.locator("[data-play]").nth(i).click(); await p.waitForTimeout(60); if (await eye(() => !!document.querySelector("dialog[open]"))) await p.keyboard.press("Escape"); } assert.ok(await p.locator(".s-toast").count()); });
await it("one toast at a time: the next takes the place of the last (U26)", async () => {
  await eye(() => { NovusKit.toast("Request approved"); NovusKit.toast("Sent to a supervisor"); NovusKit.toast("Saved"); }); await p.waitForTimeout(50);
  const toasts = await eye(() => [...document.querySelectorAll(".s-toast")].map(t => t.textContent.trim())); assert.equal(toasts.length, 1, toasts.join(" / ")); assert.match(toasts[0], /^Saved/);
});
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
await go("columns-a-person-chooses.html"); await eye(() => localStorage.clear()); await go("columns-a-person-chooses.html");
await it("a person hides a column from the Columns menu, never the first, and it is kept (U7)", async () => {
  const hidden = c => p.evaluate(c => [...document.querySelectorAll(`#cc-requests [data-col=${c}]`)].every(th => th.hidden) && [...document.querySelectorAll("#cc-requests tbody tr")].every(r => r.cells[[...r.parentElement.parentElement.tHead.rows[0].cells].findIndex(h => h.dataset.col === c)].hidden), c);
  assert.ok(await hidden("raised"), "a column written as unticked shows");
  await p.click("[data-pop=cc-cols]"); await p.keyboard.press("ArrowDown"); assert.equal(await at(), "Owner"); await p.keyboard.press("Space");
  assert.equal(await p.getAttribute("#cc-cols [data-col=owner]", "aria-checked"), "false"); assert.ok(await hidden("owner"), "the column still shows");
  assert.ok(!await eye(() => document.querySelector("#cc-cols").hidden), "the menu closed on a tick");
  await p.locator("#cc-cols [aria-disabled=true]").dispatchEvent("click"); assert.ok(await p.locator("#cc-requests th").first().isVisible(), "the first column went");
  await p.keyboard.press("Escape"); await go("columns-a-person-chooses.html");
  assert.ok(await hidden("owner"), "the choice was not kept"); assert.equal(await p.getAttribute("#cc-cols [data-col=owner]", "aria-checked"), "false");
  await eye(() => { const r = document.querySelector("#cc-requests tbody tr").cloneNode(true); document.querySelector("#cc-requests tbody").appendChild(r); }); await p.waitForTimeout(100);
  assert.ok(await hidden("owner"), "a row that came later shows the hidden column");
  await p.setViewportSize({ width: 390, height: 800 }); await p.waitForTimeout(100);
  assert.ok(!await p.locator('#cc-requests td[data-label="Owner"]').first().isVisible(), "a hidden column shows on a phone"); await p.setViewportSize({ width: 1440, height: 900 });
  await eye(() => localStorage.clear());
});
await go("column-widths.html"); await eye(() => localStorage.clear()); await go("column-widths.html");
await it("a column's edge moves by drag, by a press and a press, and by key; a double press puts it back (U7, Y10)", async () => {
  const th = "#cw-requests th:nth-child(2)", edge = `${th} .s-colsize`, wide = () => p.evaluate(s => document.querySelector(s).offsetWidth, th);
  const first = await wide(); assert.equal(await p.getAttribute(edge, "role"), "separator"); assert.equal(+await p.getAttribute(edge, "aria-valuenow"), first);
  assert.equal(await p.getAttribute(edge, "aria-label"), "Width of Reason"); assert.equal(+await p.getAttribute(edge, "aria-valuemin"), 112);
  assert.ok(!await p.locator("#cw-requests th:last-child .s-colsize").isVisible(), "the last column has an edge");
  await p.focus(edge); await p.keyboard.press("ArrowRight"); assert.ok(Math.abs(await wide() - first - 16) <= 1, "Right did not widen it by 16");
  await p.keyboard.press("Home"); const least = await wide(); assert.ok(least < first && least >= 112, `Home made it ${least}`);
  await go("column-widths.html"); assert.equal(await wide(), least, "the width was not kept");
  await p.dblclick(edge); assert.ok(Math.abs(await wide() - first) <= 1, "a double press did not put it back");
  const b = await p.locator(edge).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
  await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 80, y, { steps: 5 }); await p.mouse.up();
  assert.ok(Math.abs(await wide() - first - 80) <= 4, `a drag moved it ${await wide() - first}`);
  const now = await wide(), c = await p.locator(edge).boundingBox();
  await p.mouse.click(c.x + c.width / 2, c.y + c.height / 2); assert.ok(await p.evaluate(s => document.querySelector(s).hasAttribute("data-moving"), edge), "a press did not pick it up");
  await p.mouse.click(c.x + c.width / 2 - 60, c.y + 200); assert.ok(Math.abs(await wide() - now + 60) <= 4, `the next press moved it ${await wide() - now}`);
  assert.ok(!await p.evaluate(s => document.querySelector(s).hasAttribute("data-moving"), edge));
  await p.mouse.click(c.x + c.width / 2 - 60, c.y + c.height / 2); await p.keyboard.press("Escape"); assert.ok(Math.abs(await wide() - now + 60) <= 4, "Escape did not leave it");
  await eye(() => localStorage.clear());
});
await go("row-details.html");
await it("a row's details open and close from its first cell", async () => {
  const b = '[aria-controls="rd-1053"]';
  assert.equal(await p.getAttribute(b, "aria-expanded"), "false"); assert.ok(!await p.locator("#rd-1053").isVisible());
  await p.focus(b); await p.keyboard.press("Enter"); assert.equal(await p.getAttribute(b, "aria-expanded"), "true"); assert.ok(await p.locator("#rd-1053").isVisible());
  await p.keyboard.press("Space"); assert.equal(await p.getAttribute(b, "aria-expanded"), "false"); assert.ok(!await p.locator("#rd-1053").isVisible());
});
await go("value-edited-in-place.html");
await it("a value is edited in its cell: Enter or F2, Enter, Escape, Tab, and what became of it in words (U19)", async () => {
  const owner = '#ve-requests [data-edit="Owner of REQ-1061"]', limit = '#ve-requests [data-edit="Limit in USD of REQ-1061"]', field = "#ve-requests td>input";
  await p.focus(owner); await p.keyboard.press("Enter"); assert.equal(await eye(() => document.activeElement.getAttribute("aria-label")), "Owner of REQ-1061");
  assert.ok(!await p.locator(owner).isVisible(), "the value shows beside its field");
  await p.keyboard.type("Alex Morgan"); await p.keyboard.press("Enter");
  assert.equal((await p.textContent(owner)).trim(), "Alex Morgan"); assert.equal(await eye(() => document.activeElement.getAttribute("aria-label")), "Change the owner of REQ-1061, Alex Morgan");
  assert.equal(await p.textContent(`${owner} ~ [role=status]`), "Saved");
  await p.keyboard.press("F2"); await p.keyboard.type("Mei Chen"); await p.keyboard.press("Escape"); assert.equal((await p.textContent(owner)).trim(), "Alex Morgan", "Escape kept the change");
  await p.keyboard.press("F2"); await p.keyboard.press("Tab"); assert.equal(await eye(() => document.activeElement.getAttribute("aria-label")), "Limit in USD of REQ-1061", "Tab did not open the next");
  await p.fill(field, ""); await p.keyboard.press("Enter"); assert.equal(await p.getAttribute(field, "aria-invalid"), "true");
  assert.equal((await p.textContent(`${field} ~ [role=alert]`)).trim(), "Enter a limit in USD.");
  await eye(() => document.querySelector("#ve-requests").addEventListener("novus:edit", e => { e.detail.value = "4,200.00"; e.detail.wait(new Promise((_, no) => setTimeout(() => no("Over the team's budget. Not saved."), 150))); }, { once: true }));
  await p.keyboard.type("4200"); await p.keyboard.press("Enter");
  assert.equal(await p.textContent(`${limit} ~ [role=status]`), "Saving"); assert.equal((await p.textContent(limit)).trim(), "4,200.00");
  await p.waitForTimeout(250); assert.equal((await p.textContent(limit)).trim(), "5,000.00", "a refused value stayed");
  assert.equal((await p.textContent(`${limit} ~ [role=alert]`)).trim(), "Over the team's budget. Not saved.");
  await p.click(limit); assert.equal(await p.inputValue(field), "4,200.00", "what was typed was lost (U2)"); await p.keyboard.press("Escape");
});
await go("list-beside-the-record.html"); await eye(() => localStorage.clear()); await go("list-beside-the-record.html");
await it("the edge between the list and the record moves by key and by drag, is kept, and is gone on a phone (U7)", async () => {
  const sep = ".s-beside-sep", now = async () => +await p.getAttribute(sep, "aria-valuenow"), list = () => eye(() => document.querySelector("#lb-list").offsetWidth);
  assert.ok(await p.locator(sep).isVisible(), "no edge on a wide window"); assert.ok(await p.locator("#lb-list").isVisible());
  const first = await now(), w = await list(); await p.focus(sep);
  await p.keyboard.press("ArrowRight"); assert.ok(Math.abs(await now() - first - 2) < 0.2, "Right did not move it"); assert.ok(await list() > w);
  await p.keyboard.press("End"); assert.equal(await now(), 50); await p.keyboard.press("Home"); assert.equal(await now(), 20);
  await p.keyboard.press("End"); await p.keyboard.press("Enter"); assert.equal(await now(), 20, "Enter did not fold it"); await p.keyboard.press("Enter"); assert.equal(await now(), 50, "Enter did not put it back");
  await go("list-beside-the-record.html"); assert.equal(await now(), 50, "the place was not kept");
  await p.dblclick(sep); assert.ok(Math.abs(await list() - w) <= 1, "a double press did not put it back");
  const b = await p.locator(sep).boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + 40); await p.mouse.down(); await p.mouse.move(b.x + b.width / 2 + 100, b.y + 40, { steps: 5 }); await p.mouse.up();
  assert.ok(Math.abs(await list() - w - 100) <= 3, `a drag moved it ${await list() - w}`);
  await p.setViewportSize({ width: 390, height: 800 }); await p.waitForTimeout(150);
  assert.ok(!await p.locator(sep).isVisible(), "the edge shows on a phone"); await p.setViewportSize({ width: 1440, height: 900 });
  await eye(() => localStorage.clear());
});
await go("colour-picker.html");
await it("a colour is chosen from swatches or typed, and refused in words when it would not work (U20, T4)", async () => {
  const main = "#cp-main-code", err = "#cp-main-code-e", checked = () => eye(() => document.querySelector("input[name=cp-main]:checked")?.value || "");
  assert.equal(await checked(), "#0F766E"); assert.equal(await p.getAttribute(main, "aria-invalid"), null);
  for (const [hex, why] of [["#16a34a", /green/], ["D97706", /amber/], ["#DC2626", /red/], ["#7C3AED", /violet/], ["#888", /grey/], ["#0F76", /six digits/]]) {
    await p.fill(main, hex); await p.keyboard.press("Tab");
    assert.equal(await p.getAttribute(main, "aria-invalid"), "true", hex); assert.match(await p.textContent(err), why); assert.ok(await p.locator(err).isVisible());
  }
  assert.equal(await p.inputValue(main), "#0F76"); await p.fill(main, "#888"); await p.keyboard.press("Tab"); assert.equal(await p.inputValue(main), "#888888", "three digits were not written as six");
  await p.focus(main); await p.fill(main, "#0E70B"); await p.keyboard.type("3"); assert.equal(await p.getAttribute(main, "aria-invalid"), null, "the mistake stayed while it was put right (F9)");
  assert.equal(await checked(), "#0E70B3");
  await p.click('label.s-swatch:has([value="#BE185D"])'); assert.equal(await p.inputValue(main), "#BE185D");
  await p.keyboard.press("ArrowRight"); assert.equal(await p.inputValue(main), "#DB2777", "the arrows did not choose");
  const label = "#cp-label-code"; await p.fill(label, "#E8C34A"); await p.keyboard.press("Tab"); assert.match(await p.textContent("#cp-label-code-e"), /pale/);
  await p.fill(label, "#3A8A3F"); await p.keyboard.press("Tab"); assert.equal(await p.getAttribute(label, "aria-invalid"), null, "green was refused for a label");
  await p.click('[data-ex-theme=dark] >> nth=0'); assert.equal(await eye(() => NovusColour.accent("#0F766E").problems.length), 0);
});
await go("date-range.html");
await it("a period takes two presses, or one for a ready period, and is typed in one field (F11)", async () => {
  const f = "#dr-1", cal = "#dr-1-cal", value = () => eye(() => { const i = document.querySelector("#dr-1"); return [i.value, i.dataset.from || "", i.dataset.to || ""]; });
  await p.click("[data-pop=dr-1-cal]"); await p.waitForTimeout(100);
  assert.equal(await p.locator(`${cal} .s-cal-m`).count(), 2, "two months on a wide screen");
  assert.equal(await eye(() => document.activeElement.dataset.day), "1 Dec 2026", "the focus is not on the first day of the period");
  await p.keyboard.press("ArrowRight"); await p.keyboard.press("Enter");
  assert.equal(await p.textContent(`${cal} .s-cal-s`), "Choose the last day");
  await p.keyboard.press("PageDown"); assert.equal(await eye(() => document.activeElement.dataset.day), "2 Jan 2027", "Page Down did not go a month");
  assert.ok(await p.locator(`${cal} .s-cal-d.is-in`).count() > 20, "the days between are not marked");
  await p.keyboard.press("Shift+PageDown"); await p.keyboard.press("Shift+PageUp"); await p.keyboard.press("Enter");
  assert.deepEqual(await value(), ["2 Dec 2026 to 2 Jan 2027", "2026-12-02", "2027-01-02"]);
  assert.ok(await eye(() => document.querySelector("#dr-1-cal").hidden)); assert.equal(await at(), "dr-1");
  await p.click("[data-pop=dr-1-cal]"); await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter"); await p.keyboard.press("Escape");
  assert.deepEqual((await value())[0], "2 Dec 2026 to 2 Jan 2027", "Escape changed the period"); assert.equal(await at(), "Choose the dates");
  await p.click("[data-pop=dr-1-cal]"); await p.click(`${cal} [data-period="7"]`);
  const [, from, to] = await value(), today = await eye(() => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); });
  assert.equal(to, today); assert.equal((new Date(to) - new Date(from)) / 864e5, 6, "the last 7 days are not 7");
  await p.fill(f, "5/1/27 - 2 1 27"); await p.keyboard.press("Tab"); assert.deepEqual(await value(), ["2 Jan 2027 to 5 Jan 2027", "2027-01-02", "2027-01-05"]);
  await p.fill(f, "next week"); await p.keyboard.press("Tab"); assert.deepEqual((await value()).slice(1), ["", ""], "a period it cannot read kept its days");
  await p.setViewportSize({ width: 390, height: 800 }); await p.click("[data-pop=dr-1-cal]"); await p.waitForTimeout(100);
  assert.equal(await p.locator(`${cal} .s-cal-m`).count(), 1, "two months on a phone"); await p.keyboard.press("Escape"); await p.setViewportSize({ width: 1440, height: 900 });
});
await go("time-zone.html");
await it("a time zone is found by its city, the person's own first, with its offset in the field (F12)", async () => {
  await p.click("#tz-1"); await p.waitForTimeout(100);
  const first = await eye(() => document.querySelector("#tz-1-l [role=option]").textContent), n = await p.locator("#tz-1-l [role=option]").count();
  assert.match(first, /^.+Your time zone, .+UTC[+-]\d/, first); assert.ok(n > 300, `${n} zones`);
  await p.fill("#tz-1", "singap"); assert.match(await eye(() => document.querySelector("#tz-1-l [role=option]:not([hidden])").textContent), /^Singapore/);
  await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter");
  assert.deepEqual(await eye(() => [document.querySelector("#tz-1").value, document.querySelector("#tz-1").dataset.value, document.querySelector("#tz-1-u").textContent]), ["Singapore", "Asia/Singapore", "UTC+8"]);
  await p.fill("#tz-1", "+5:30"); assert.ok(await eye(() => [...document.querySelectorAll("#tz-1-l [role=option]:not([hidden])")].some(o => o.dataset.value === "Asia/Kolkata" && o.textContent.startsWith("Kolkata"))), "an offset does not find its zone, by the city's name of today");
  await p.keyboard.press("Escape");
});
await go("formatted-text.html");
await it("formatted text takes its five marks by key and by its toolbar, and a paste keeps only those (F13)", async () => {
  const html = () => eye(() => document.querySelector("#rt-1").innerHTML);
  await p.locator("#rt-1 ul li").first().click(); await p.keyboard.press("End"); await p.keyboard.press("Shift+Home"); await p.keyboard.press("Control+b");
  assert.match(await html(), /<li><b>One for Mei Chen<\/b><\/li>/); assert.equal(await p.getAttribute("[data-mark=b]", "aria-pressed"), "true");
  assert.equal(await p.getAttribute("[data-mark=ul]", "aria-pressed"), "true", "the list it is in is not shown");
  await p.keyboard.press("Control+u"); assert.ok(!/<u>/.test(await html()), "Ctrl U underlined");
  await p.keyboard.press("Control+k"); assert.equal(await at(), "rt-1-u", "Ctrl K did not ask for the address");
  assert.ok(!await eye(() => [...document.querySelectorAll("dialog")].some(d => d.open)), "Ctrl K opened the search too");
  await p.keyboard.type("example.com/rules"); await p.keyboard.press("Enter");
  assert.match(await html(), /<a href="https:\/\/example.com\/rules"><b>One for Mei Chen<\/b><\/a>|<b><a href="https:\/\/example.com\/rules">One for Mei Chen<\/a><\/b>/);
  assert.ok(await eye(() => document.querySelector("#rt-1-a").hidden)); assert.equal(await at(), "rt-1", "the focus did not go back to the text");
  await p.keyboard.press("Control+k"); await p.fill("#rt-1-u", "javascript:alert(1)"); await p.keyboard.press("Enter"); assert.ok(!/javascript:/i.test(await html()), "a script became a link");
  await p.locator("[data-mark=b]").focus();
  await p.keyboard.press("ArrowRight"); assert.equal(await at(), "Italic"); await p.keyboard.press("End"); assert.equal(await at(), "Link"); await p.keyboard.press("Home"); assert.equal(await at(), "Bold");
  assert.deepEqual(await eye(() => [...document.querySelectorAll(".s-rich-bar button")].map(b => b.tabIndex)), [0, -1, -1, -1, -1], "more than one button in the Tab order");
  const pasted = await eye(() => { const t = document.querySelector("#rt-1"), dt = new DataTransfer(); t.focus(); getSelection().selectAllChildren(t); getSelection().collapseToEnd();
    dt.setData("text/html", '<h1 style="color:red">Plan</h1><p class="x"><span style="font-weight:700">Two</span> <u>laptops</u><img src="x.png"><script>x()</script> <a href="javascript:x()">here</a> <i>now</i></p>'); dt.setData("text/plain", "Plan Two laptops here now");
    t.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true })); return t.innerHTML; });
  assert.match(pasted, /<b>Two<\/b>/); assert.match(pasted, /<i>now<\/i>/); assert.ok(!/<(h1|u|img|script|span)\b|style=|class=|javascript:/i.test(pasted), pasted.slice(-240));
  assert.equal(await eye(() => document.querySelector('.s-rich input[type="hidden"]').value), await html(), "the form does not hold the text");
});
await go("mention.html");
await it("@ in a note opens the people, with the combobox's keys, and a mention is their whole name", async () => {
  const open = () => eye(() => document.querySelector("#mn-1-p").matches(":popover-open")), rows = () => eye(() => [...document.querySelectorAll("#mn-1-p [role=option]:not([hidden]) .s-opt-t")].map(o => o.textContent));
  await p.click("#mn-1"); await p.keyboard.type("Quote received. @");
  assert.ok(await open(), "@ did not open the list"); assert.equal((await rows()).length, 4);
  assert.equal(await p.getAttribute("#mn-1", "aria-activedescendant"), await eye(() => document.querySelector("#mn-1-p [role=option]").id), "the first is not marked");
  await p.keyboard.type("pr"); assert.deepEqual(await rows(), ["Priya Shah"], "it matched inside a word");
  await p.keyboard.press("Backspace"); await p.keyboard.press("Backspace"); await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter");
  assert.ok(!await open(), "the list stayed");
  await p.keyboard.type("can you check it?");
  assert.equal(await eye(() => document.querySelector("#mn-1").textContent.replace(/\u00a0/g, " ")), "Quote received. Mei Chen can you check it?");
  assert.deepEqual(await eye(() => { const a = document.querySelector("#mn-1 .s-at"); return [a.textContent, a.dataset.value, a.contentEditable]; }), ["Mei Chen", "p-102", "false"]);
  await p.keyboard.type(" @zz"); assert.ok(!await open(), "a name that matches nobody kept the list");
  await p.keyboard.press("Backspace"); await p.keyboard.press("Backspace"); await p.keyboard.type("a"); assert.ok(await open());
  await p.keyboard.press("Escape"); assert.ok(!await open(), "Escape did not close it"); assert.match(await eye(() => document.querySelector("#mn-1").textContent), /@a$/, "Escape lost the words");
  await p.keyboard.press("Enter"); assert.ok(!await eye(() => /Alex Morgan/.test(document.querySelector("#mn-1").textContent)), "Enter picked after Escape");
  await p.keyboard.type("@"); await p.click("#mn-1-p [data-value=p-104]"); assert.equal(await at(), "mn-1", "a press on a person took the focus");
  assert.deepEqual(await eye(() => [...document.querySelectorAll("#mn-1 .s-at")].map(a => a.textContent)), ["Mei Chen", "Priya Shah"], "a press did not put the person in");
});
await go("screens/account.html");
await it("each change of the account opens its dialog", async () => {
  for (const [b, d] of [["Edit your name", "name"], ["Edit your email", "email"], ["Change password", "pw"], ["Change phone", "phone"]]) {
    await p.getByRole("button", { name: b, exact: true }).click(); await p.waitForTimeout(80);
    assert.ok(await p.evaluate(id => document.getElementById(id).open && document.getElementById(id).contains(document.activeElement), d), `${b} does not open ${d} with the focus in it`);
    await p.keyboard.press("Escape"); await p.waitForTimeout(80);
  }
});
await it("a dialog checks itself before it saves, and says the mistake on the field (F9)", async () => {
  await p.getByRole("button", { name: "Edit your name" }).click(); await p.fill("#nm", ""); await p.click("#name [data-check]");
  assert.ok(await eye(() => document.getElementById("name").open), "it closed with the name empty");
  assert.equal(await at(), "nm"); assert.equal(await p.getAttribute("#nm", "aria-invalid"), "true");
  assert.ok(await p.isVisible("#nm-e")); assert.match(await p.getAttribute("#nm", "aria-describedby"), /\bnm-e\b/);
  await p.keyboard.type("Alex Rivera"); assert.equal(await p.getAttribute("#nm", "aria-invalid"), null, "typing does not take the mistake away"); assert.ok(!await p.isVisible("#nm-e"));
  await p.click("#name [data-check]"); await p.waitForTimeout(120);
  assert.ok(!await eye(() => document.getElementById("name").open)); assert.equal(await p.textContent("[data-from=nm]"), "Alex Rivera");
  assert.match(await eye(() => document.querySelector(".s-toast")?.textContent || ""), /Name changed/);
  await p.getByRole("button", { name: "Edit your name" }).click(); await p.fill("#nm", "Someone else"); await p.keyboard.press("Escape"); await p.waitForTimeout(80);
  await p.getByRole("button", { name: "Edit your name" }).click(); assert.equal(await p.inputValue("#nm"), "Alex Rivera", "Escape kept what was typed"); await p.keyboard.press("Escape");
  await p.getByRole("button", { name: "Change password" }).click(); await p.fill("#pw-now", "the one I use"); await p.fill("#pw-new", "too short"); await p.click("#pw [data-check]");
  assert.equal(await at(), "pw-new"); assert.ok(await p.isVisible("#pw-new-e")); await p.keyboard.press("Escape"); await p.waitForTimeout(80);
  await p.getByRole("button", { name: "Change password" }).click(); assert.equal(await p.inputValue("#pw-now"), "", "a password stays in the dialog"); assert.ok(!await p.isVisible("#pw-new-e"), "a mistake stays after the dialog closed"); await p.keyboard.press("Escape");
  await p.getByRole("button", { name: "Edit your email" }).click(); await p.fill("#em", "alex at work"); await p.keyboard.press("Tab"); assert.equal(await p.getAttribute("#em", "aria-invalid"), "true", "a wrong address is not said when the field is left"); await p.keyboard.press("Escape");
  await p.getByRole("button", { name: "Change phone" }).click(); await p.fill("#otp", "12a456"); await p.click("#phone [data-check]"); assert.equal(await at(), "otp"); await p.fill("#otp", "123456"); await p.click("#phone [data-check]"); await p.waitForTimeout(80);
  assert.ok(!await eye(() => document.getElementById("phone").open));
});
await go("screens/search.html");
await it("the filters of search narrow the results at once, and say how many are left", async () => {
  const shown = () => eye(() => [...document.querySelectorAll("[data-kind]")].filter(g => !g.hidden).map(g => g.dataset.kind + ":" + g.querySelector(".s-count").textContent).join(" "));
  const pick = async (menu, chip) => { await p.locator(".s-fsel summary", { hasText: menu }).click(); await p.locator(".s-fsel[open] .s-chip", { hasText: chip }).click(); await p.waitForTimeout(60); };
  assert.equal(await shown(), "requests:4 suppliers:2 files:1 people:1");
  await pick("Kind", "Files"); assert.equal(await shown(), "files:1"); await p.waitForTimeout(400); assert.equal(await p.textContent("[data-said]"), "1 result");
  await pick("Kind", "Any"); await pick("Period", "Last 7 days"); assert.equal(await shown(), "requests:2 files:1"); await p.waitForTimeout(400); assert.equal(await p.textContent("[data-said]"), "3 results");
  assert.equal(await eye(() => [...document.querySelectorAll("[data-kind=requests] [data-age]")].filter(r => !r.hidden).length), 2);
  await pick("Kind", "People"); assert.equal(await shown(), ""); assert.ok(await p.isVisible("[data-none]")); await p.waitForTimeout(400); assert.equal(await p.textContent("[data-said]"), "No results");
  await pick("Period", "Any time"); assert.equal(await shown(), "people:1"); assert.ok(!await p.isVisible("[data-none]"));
});
await go("screens/list.html");
await it("a filter card shows only the rows in its state, one is pressed at a time, and the count is said (Y8)", async () => {
  const pressed = () => eye(() => [...document.querySelectorAll(".s-fcard")].map(c => c.querySelector(".s-fcard-k").textContent + ":" + c.getAttribute("aria-pressed")).join(" "));
  const shown = () => eye(() => [...document.querySelectorAll("#requests tbody tr")].filter(r => r.getClientRects().length).map(r => r.querySelector("a").textContent).join(" "));
  const said = async () => { await p.waitForTimeout(1300); return eye(() => [...document.querySelectorAll(".s-said[role=status]")].map(e => e.textContent).join("")); };
  const all = await shown(); assert.equal(all.split(" ").length, 10); assert.equal(await pressed(), "Late:false Due today:false Over budget:false Unassigned:false");
  // Each card counts the rows its press shows.
  for (const c of await p.locator(".s-fcard").all()) { await c.click(); assert.equal(String((await shown()).split(" ").length), await c.locator(".s-fcard-n").textContent(), await c.textContent()); await c.click(); }
  await p.locator(".s-fcard", { hasText: "Late" }).click();
  assert.equal(await shown(), "REQ-1047"); assert.equal(await pressed(), "Late:true Due today:false Over budget:false Unassigned:false"); assert.equal(await said(), "1 result");
  assert.ok(!await p.isVisible(".s-listfoot"), "the pages still show while a card filters");
  await p.locator(".s-fcard", { hasText: "Unassigned" }).click();
  assert.equal(await shown(), "REQ-1044 REQ-1053 REQ-1036 REQ-1031"); assert.equal(await pressed(), "Late:false Due today:false Over budget:false Unassigned:true", "two cards pressed at once"); assert.equal(await said(), "4 results");
  await p.locator(".s-fcard", { hasText: "Unassigned" }).click();
  assert.equal(await shown(), all, "a second press does not show every row"); assert.equal(await pressed(), "Late:false Due today:false Over budget:false Unassigned:false"); assert.equal(await said(), "10 results");
  assert.ok(await p.isVisible(".s-listfoot"), "the pages do not come back with every row");
  // The keys: Tab reaches each card, Space and Enter press it.
  await p.locator(".s-fcard").first().focus(); await p.keyboard.press("Tab"); assert.match(await at(), /^2\s*Due today$/);
  await p.keyboard.press("Space"); assert.equal(await pressed(), "Late:false Due today:true Over budget:false Unassigned:false"); assert.equal(await shown(), "REQ-1051 REQ-1049");
  await p.keyboard.press("Tab"); await p.keyboard.press("Enter"); assert.equal(await pressed(), "Late:false Due today:false Over budget:true Unassigned:false"); assert.equal((await shown()).split(" ").length, 4);
  await p.keyboard.press("Enter"); assert.equal(await shown(), all, "Enter again does not show every row");
  await p.locator(".s-fcard", { hasText: "Late" }).click(); await p.mouse.move(0, 0); await p.waitForTimeout(400);
  const look = await eye(() => [...document.querySelectorAll(".s-fcard")].slice(0, 2).map(c => getComputedStyle(c).backgroundColor + " " + getComputedStyle(c).boxShadow));
  assert.notEqual(look[0], look[1], "the pressed card looks the same as the others"); await p.locator(".s-fcard", { hasText: "Late" }).click();
});
await go("journey-line.html");
await it("a journey line is one Tab stop that the arrows ride, Home and End at its ends", async () => {
  const line = p.locator(".doc-ex-stage .s-line").first(), cur = line.locator("[aria-current=step]");
  assert.equal(await line.locator(".s-line-btn:not([tabindex='-1'])").count(), 1, "more than one Tab stop");
  await cur.focus(); await p.keyboard.press("ArrowRight"); assert.match(await at(), /^Paid/);
  await p.keyboard.press("Home"); assert.match(await at(), /^Sent/); await p.keyboard.press("End"); assert.match(await at(), /^Paid/);
  assert.equal(await line.locator(".s-line-btn[tabindex='0']").count(), 1, "the Tab stop did not follow the focus");
});
await it("on a strip, a press names the station in the caption before it opens it", async () => {
  await p.setViewportSize({ width: 390, height: 844 }); await go("journey-line.html");
  const wrap = p.locator(".doc-ex-stage .s-line-wrap").first(), cap = wrap.locator(".s-line-cap");
  assert.ok(await cap.isVisible(), "no caption on a strip"); const before = p.url();
  await wrap.locator(".s-line-btn").nth(1).click(); await p.waitForTimeout(80);
  assert.equal(p.url(), before, "the first press opened the station"); assert.match(await cap.textContent(), /^Budget, 2 of 5\. Within the team's budget/);
  assert.equal(await cap.locator("a").count(), 1, "the caption has no way in");
  assert.ok(await eye(() => !!document.querySelector(".doc-ex-stage .s-line-st[data-pick]")), "the picked station is not marked");
  await p.setViewportSize({ width: 1440, height: 900 });
});
await go("filter-cards.html");
await it("a filter card pressed in the markup filters as the page opens", async () => {
  assert.deepEqual(await eye(() => [...document.querySelectorAll("#fc-requests tbody tr")].filter(r => r.getClientRects().length).map(r => r.querySelector("a").textContent)), ["REQ-1047", "REQ-1042"]);
  await p.locator(".s-fcard", { hasText: "Late" }).click(); assert.equal(await eye(() => [...document.querySelectorAll("#fc-requests tbody tr")].filter(r => r.getClientRects().length).length), 6);
});
await go("show-all.html");
await it("Show all over a needs-attention table presses its filter card, and the list shows those rows", async () => {
  await p.getByRole("button", { name: "Show all 6" }).click();
  assert.equal(await eye(() => [...document.querySelectorAll("#na-requests tbody tr")].filter(r => r.getClientRects().length).length), 6);
  assert.equal(await eye(() => document.querySelector('.s-fcard[data-filter-for="na-requests"][data-filter="late"]').getAttribute("aria-pressed")), "true");
  assert.match(await at(), /^6\s*Late$/, "the focus is not on the card it pressed");
  await p.getByRole("button", { name: "Show all 6" }).click(); assert.equal(await eye(() => document.querySelector('.s-fcard[data-filter="late"]').getAttribute("aria-pressed")), "true", "a second Show all let go of the card");
  await p.keyboard.press("Enter"); assert.equal(await eye(() => [...document.querySelectorAll("#na-requests tbody tr")].filter(r => r.getClientRects().length).length), 8, "the card does not let go");
});
/* WCAG 1.4.11 and 2.4.7: what marks the focus, and the edge of a field at rest, are 3 to 1 on the ground they stand on (C8, F1). */
await it("every Tab stop has a mark of 3 to 1, and every field an edge of 3 to 1, in both themes", async () => {
  const low = [];
  const look = () => {
    const rgb = c => (c.match(/[\d.]+/g) || []).map(Number), solid = c => c.length && (c[3] === undefined || c[3] > .5);
    const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    const ground = n => { while (n) { const c = rgb(getComputedStyle(n).backgroundColor); if (solid(c)) return c; n = n.parentElement; } return [255, 255, 255]; };
    const name = e => e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/)[0] : "") + (e.id ? "#" + e.id : "");
    const edge = h => { const cs = getComputedStyle(h); return parseFloat(cs.borderTopWidth) > 0 ? ratio(rgb(cs.borderTopColor), ground(h.parentElement)) : 1; };
    const out = [];
    for (const f of document.querySelectorAll(".s-input,div.s-select,.s-ctl,.s-tok,.s-rich,.s-cb-box,.s-file,textarea")) {
      if (!f.getClientRects().length || f.closest(".s-filterbar-search,.s-ctl,.s-tok,[hidden],.doc-ex-code") && !f.matches(".s-ctl,.s-tok") || f.matches(".s-filled,:disabled,[aria-disabled=true]")) continue;
      const r = edge(f); if (r < 3) out.push(`rest ${name(f)} ${r.toFixed(2)}`);
    }
    return out;
  };
  const mark = () => {
    const e = document.activeElement; if (!e || e === document.body) return null;
    const rgb = c => (c.match(/[\d.]+/g) || []).map(Number), solid = c => c.length && (c[3] === undefined || c[3] > .5);
    const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    const ground = n => { while (n) { const c = rgb(getComputedStyle(n).backgroundColor); if (solid(c)) return c; n = n.parentElement; } return [255, 255, 255]; };
    const cs = getComputedStyle(e), name = e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/)[0] : "");
    if (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2) return { name, r: ratio(rgb(cs.outlineColor), ground(parseFloat(cs.outlineOffset) < 0 ? e : e.parentElement)) };
    const h = parseFloat(cs.borderTopWidth) > 0 ? e : e.closest(".s-ctl,.s-tok,.s-cb-box,.s-file,.s-filterbar-search .s-input") || e, hs = getComputedStyle(h);
    return { name: name + " edge", r: parseFloat(hs.borderTopWidth) > 0 ? ratio(rgb(hs.borderTopColor), ground(h.parentElement)) : 1 };
  };
  for (const scheme of ["light", "dark"]) {
    const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: "reduce" }), q = await c.newPage();
    for (const u of ["screens/list.html", "screens/form.html", "screens/account.html", "screens/dashboard.html", "dropdown.html"]) {
      await q.goto("file://" + join(SITE, u)); await q.waitForTimeout(150);
      for (const x of await q.evaluate(look)) low.push(`${scheme} ${u} ${x}`);
      for (let i = 0; i < 45; i++) { await q.keyboard.press("Tab"); await q.waitForTimeout(20); const r = await q.evaluate(mark); if (r && r.r < 3) low.push(`${scheme} ${u} focus ${r.name} ${r.r.toFixed(2)}`); }
    }
    await c.close();
  }
  assert.deepEqual([...new Set(low)], []);
});
/* What a screen reader is given by the combobox, the date, the drawer and a chart (Y3, Y8, G9). tests/screen-readers hears them. */
await go("combobox.html");
await it("a combobox says how many answers are left once typing stops (Y8)", async () => {
  const said = () => eye(() => [...document.querySelectorAll(".s-said[role=status]")].map(e => e.textContent).join(""));
  await p.locator("#cb-live").scrollIntoViewIfNeeded(); await p.locator("#cb-live").focus();
  await p.keyboard.type("fi"); assert.equal(await said(), "", "said while still typing"); await p.waitForTimeout(1100); assert.equal(await said(), "3 results");
  await p.keyboard.type("zz"); await p.waitForTimeout(1100); assert.equal(await said(), "No results");
  await p.keyboard.press("Escape");
});
await go("screens/form.html");
await it("the day chosen in a month is selected on its cell and in its name, and each day says its weekday", async () => {
  const name = () => eye(() => document.activeElement.getAttribute("aria-label"));
  await p.locator(".s-date .s-ctl-btn").first().click(); await p.waitForTimeout(150);
  assert.equal(await name(), "Friday, 1 January 2027, selected");
  assert.deepEqual(await eye(() => [...document.querySelectorAll(".s-cal [aria-selected]")].map(e => e.tagName + e.getAttribute("aria-selected"))), ["TDtrue"], "aria-selected stands on the day's cell only");
  await p.keyboard.press("ArrowRight"); assert.equal(await name(), "Saturday, 2 January 2027");
  await p.keyboard.press("Escape"); assert.equal(await name(), "Choose the date");
});
await go("screens/audit-entry.html");
await it("a drawer opens from its row with the focus on its title, holds the page under it, and gives the focus back (Y3)", async () => {
  const state = () => eye(() => { const d = document.querySelector(".s-drawer"), a = document.activeElement; return [getComputedStyle(d).display, a.className || a.tagName, [...document.querySelector(".s-app").children].filter(c => c.inert).length]; });
  await p.locator(".s-drawer [aria-label=Close]").click(); await p.waitForTimeout(100);
  assert.deepEqual(await state(), ["none", "A", 0], "Close does not give the focus to the row");
  assert.equal(await eye(() => document.activeElement.getAttribute("data-open")), "entry");
  await p.keyboard.press("Enter"); await p.waitForTimeout(150);
  const open = await state(); assert.equal(open[0], "flex"); assert.equal(open[1], "s-drawer-title"); assert.ok(open[2] > 0, "the page under the drawer is not inert");
  assert.equal(await eye(() => getComputedStyle(document.activeElement).outlineStyle), "none", "a ring on the title");
  await p.keyboard.press("Tab"); assert.equal(await eye(() => document.activeElement.getAttribute("aria-label")), "Close", "Tab leaves the drawer");
  await p.keyboard.press("Escape"); await p.waitForTimeout(100);
  assert.deepEqual(await state(), ["none", "A", 0], "Escape does not give the focus back");
});
await go("charts.html");
await it("a chart is said as a chart with what it shows, and the arrows move the focus from value to value (G9, Y1, Y8)", async () => {
  const plot = p.locator("[data-chart=line] .s-chart-plot"), grid = plot.locator("[role=grid]"), at = () => eye(() => { const a = document.activeElement; return a.matches("[role=grid] td") ? a.textContent : a.tagName; });
  assert.deepEqual(await grid.evaluate(e => [e.getAttribute("aria-roledescription"), e.getAttribute("aria-label"), [...e.querySelectorAll("td")].filter(td => td.tabIndex === 0).length]), ["chart", "Requests by day", 1]);
  assert.match(await grid.evaluate(e => document.getElementById(e.getAttribute("aria-describedby")).textContent), /^Done: highest 402 requests at 11 Dec/);
  assert.equal(await eye(() => document.querySelectorAll("[data-chart] [role=status], .s-chart-plot[tabindex]").length), 0);
  await plot.scrollIntoViewIfNeeded(); const box = await plot.boundingBox(); await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(80);
  assert.equal(await at(), "BODY", "a pointer moves the focus");
  await p.mouse.move(0, 0);
  await p.locator("[data-chart=line] [role=grid] td[tabindex='0']").evaluate(td => { const all = [...document.querySelectorAll("a[href],button,input,select,textarea,summary,[tabindex]")].filter(e => e.tabIndex >= 0 && e.getClientRects().length); all[all.indexOf(td) - 1].focus(); });
  await p.keyboard.press("Tab"); assert.equal(await at(), "1 Dec: Done 301 requests, Waiting 42 requests", "Tab does not reach the first value");
  assert.equal(await plot.evaluate(e => getComputedStyle(e).outlineStyle), "solid", "no ring round the plot on a value");
  assert.equal(await eye(() => !document.querySelector("[data-chart=line] .s-tip").hidden), true, "the tip does not show the value");
  await p.keyboard.press("ArrowLeft"); assert.match(await at(), /^1 Dec: /, "Left goes past the first value");
  await p.keyboard.press("ArrowRight"); assert.match(await at(), /^2 Dec: /);
  await p.keyboard.press("End"); assert.match(await at(), /^12 Dec: /); await p.keyboard.press("Home"); assert.match(await at(), /^1 Dec: /);
  await p.keyboard.press("End"); await p.keyboard.press("Tab"); assert.notEqual(await eye(() => document.activeElement.matches("[data-chart=line] td")), true, "Tab stays in the chart");
  await p.keyboard.press("Shift+Tab"); assert.match(await at(), /^12 Dec: /, "Tab back does not come to the value last reached");
});
await go("screens/list.html");
await it("hidden hides every part of the kit, whatever display the part gives itself", async () => {
  const classes = JSON.parse(readFileSync(join(SITE, "design.json"), "utf8")).classes.filter(c => c.startsWith("s-"));
  const shown = await p.evaluate(list => { const box = document.createElement("div"), out = []; document.body.appendChild(box); for (const c of list) for (const tag of ["div", "button", "li", "span"]) { const e = document.createElement(tag); e.className = c; e.hidden = true; box.appendChild(e); if (getComputedStyle(e).display !== "none") out.push(c); e.remove(); } box.remove(); return [...new Set(out)]; }, classes);
  assert.ok(classes.length > 500); assert.deepEqual(shown, []);
});
await go("combobox.html");
await it("the answers a combobox leaves out are gone from sight, not only marked", async () => {
  await p.locator("#cb-live").scrollIntoViewIfNeeded(); await p.locator("#cb-live").focus(); await p.keyboard.type("fi"); await p.waitForTimeout(80);
  assert.deepEqual(await eye(() => [...document.querySelectorAll("#cb-live-l [role=option]")].filter(o => o.getClientRects().length).map(o => o.querySelector(".s-opt-t").textContent)), ["Field sales", "Field service", "Finance", 'Create "fi" as a new cost centre']);
  await p.keyboard.press("Escape");
});
/* The Help panel, compact rows and a long Views menu (U18, U8, U10, U7). */
await go("screens/list.html");
await it("the help sign opens the page's help, ? opens it at its keys, and Escape gives the focus back (U18, U8)", async () => {
  const shown = () => eye(() => getComputedStyle(document.querySelector(".s-help")).display);
  await p.click(".s-hdr [aria-label=Help]"); await p.waitForTimeout(150);
  assert.equal(await shown(), "flex"); assert.equal(await at(), "help-h", "the focus is not on its title"); assert.ok(await eye(() => document.querySelector(".s-app").inert), "the page under it is not inert");
  const words = await eye(() => document.querySelector(".s-help .s-drawer-body").innerText.split(/\s+/).filter(Boolean).length); assert.ok(words > 20 && words <= 150, `${words} words`);
  await p.keyboard.press("Escape"); await p.waitForTimeout(150);
  assert.equal(await shown(), "none"); assert.equal(await at(), "Help", "Escape does not give the focus back");
  await p.click(".s-hdr [aria-label=Help]"); await p.waitForTimeout(150); assert.notEqual(await eye(() => getComputedStyle(document.body, "::after").backgroundColor), "rgba(0, 0, 0, 0)", "the page under it is not dimmed");
  await p.mouse.click(300, 500); await p.waitForTimeout(150); assert.equal(await shown(), "none", "a press on the dim page does not close it"); assert.equal(await at(), "Help");
  await p.locator("#q").focus(); await p.keyboard.type("?"); assert.equal(await shown(), "none", "a ? typed in a field opened it"); await p.fill("#q", "");
  await p.locator(".s-tab").nth(1).focus(); await p.keyboard.press("?"); await p.waitForTimeout(150);
  assert.equal(await shown(), "flex"); assert.equal(await at(), "Keys", "? does not open it at its keys");
  await p.keyboard.press("Escape"); await p.waitForTimeout(150); assert.equal(await at(), "All requests");
});
await go("compact-rows.html");
await it("rows are made compact in the Columns menu, and the choice is kept (U10)", async () => {
  const dense = () => eye(() => document.querySelector("#dn-requests").classList.contains("s-tbl--dense"));
  await p.click("[data-pop=dn-cols]"); await p.keyboard.press("End"); assert.equal(await at(), "Compact"); await p.keyboard.press("Enter");
  assert.ok(await dense(), "not compact"); assert.ok(!await eye(() => document.querySelector("#dn-cols").hidden), "the menu closed");
  await go("compact-rows.html"); assert.ok(await dense(), "the choice was not kept");
  await p.click("[data-pop=dn-cols]"); await p.click("[data-dense=false]"); assert.ok(!await dense(), "not roomy again"); await p.keyboard.press("Escape");
});
await go("named-views.html");
await it("a search in a long Views menu narrows it, and says how many are left (U7, Y8)", async () => {
  await p.locator(".doc-ex", { has: p.locator("#nv-find") }).locator(".s-fsel>summary").first().click(); await p.locator("#nv-find").fill("late"); await p.waitForTimeout(900);
  assert.deepEqual(await eye(() => [...document.querySelectorAll("#nv-find ~ [role=group] .s-more-i")].filter(a => a.getClientRects().length).map(a => a.textContent)), ["Late", "North office, late"]);
  assert.equal(await eye(() => [...document.querySelectorAll(".s-said[role=status]")].map(e => e.textContent).join("")), "2 results");
  await p.locator("#nv-find").fill("zzz"); assert.ok(await eye(() => !document.querySelector("[data-none]").hidden), "nothing says none is left");
  await p.keyboard.press("Escape");
});
await go("screens/list.html");
await it("the header's panels are one kind: under their button, one at a time, at once, and on a phone dropped from the header (M25, M26, V17)", async () => {
  const box = id => p.evaluate(i => { const e = document.getElementById(i); if (e.hidden) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.width].map(Math.round); }, id);
  // At once: the panel is shown in the same task as the press, before the next frame.
  assert.ok(await eye(() => { document.querySelector("[data-pop=tray]").click(); return !document.getElementById("tray").hidden; }), "the tray waits for something");
  await p.click("[data-pop=who]"); assert.equal(await box("tray"), null, "two panels at once"); assert.ok(await box("who"));
  assert.match(await eye(() => document.querySelector(".s-who-w").textContent), /Example Ltd/); assert.ok(await eye(() => !!document.querySelector("#who .s-menu-ws [aria-current=true]")), "where they work is ticked");
  await p.keyboard.press("Escape"); assert.equal(await box("who"), null); assert.equal(await eye(() => document.activeElement.getAttribute("data-pop")), "who", "Escape gives the focus back");
  assert.equal(await eye(() => getComputedStyle(document.querySelector(".s-pop-x")).display), "none", "no close button on a wide screen");
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(150);
  await p.click("[data-pop=who]"); const who = await box("who"); await p.keyboard.press("Escape");
  await p.click("[data-pop=tray]"); const tray = await box("tray");
  const hdr = await eye(() => Math.round(document.querySelector(".s-hdr").getBoundingClientRect().bottom));
  assert.deepEqual(who, tray, "the person menu and the tray stand in different places on a phone");
  assert.ok(tray[1] >= hdr && tray[1] <= hdr + 16, `the tray starts at ${tray[1]}, under the header at ${hdr}`); assert.equal(tray[0], 390 - tray[0] - tray[2], "the panel is not centred"); assert.ok(tray[2] >= 356, `the panel is ${tray[2]} px wide`);
  await p.click("#tray .s-pop-x"); assert.equal(await box("tray"), null, "the close button closes it"); assert.equal(await eye(() => document.activeElement.getAttribute("data-pop")), "tray");
  await p.setViewportSize({ width: 1440, height: 900 });
});
await browser.close(); console.log(`${did} things tried, ${bad} not so`); process.exit(bad ? 1 : 0);
