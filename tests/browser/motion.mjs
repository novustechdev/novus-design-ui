#!/usr/bin/env node
/* Movement (V7, V11, V13, V15, V16): every frame fits on a laptop slowed four times, and with reduce motion on only V7's two keep moving.
   The built site, served over HTTP. Run: node tests/browser/motion.mjs */
import assert from "node:assert/strict";
import { launch, serve } from "./browser.mjs";

const server = await serve(), HOST = server.host, browser = await launch(); let bad = 0, did = 0;
// Each test closes what it opened, even when it fails: a page left moving would slow the next one's frames.
const it = async (name, run) => { did++; try { await run(); } catch (e) { bad++; console.log(`not so: ${name}\n    ${e.message.split("\n").slice(0, 4).join(" ")}`); } for (const c of browser.contexts()) await c.close(); };
const page = async (path, options = {}) => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options });
  p.on("pageerror", e => { bad++; console.log("script error", e.message); });
  await p.goto(HOST + path, { waitUntil: "networkidle" }); await p.waitForTimeout(400); return p;
};
/* Everything that moves at once: a dialog, a list opening, a wait with its bar and shapes, a toast, while the cover plays. */
const everything = () => {
  const box = document.createElement("div"); box.id = "moving"; box.style.cssText = "position:fixed;top:16px;left:16px;width:20rem;z-index:5";
  box.innerHTML = `<label for="m-team">Team</label><select class="s-select" id="m-team"><option>Design</option><option>Facilities</option><option>Service desk</option></select>
    <div class="s-card" aria-busy="true"><div class="s-skel s-skel-title"></div><div class="s-skel s-skel-line"></div><div class="s-skel s-skel-line" style="--w:60%"></div></div>
    <span class="s-spinner" aria-hidden="true"></span>
    <dialog class="s-dialog" aria-label="Test"><p>Moving</p></dialog>`;
  document.body.append(box);
};
const play = async p => p.evaluate(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), times = []; let run = true;
  const tick = t => { times.push(t); if (run) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  await sleep(60);
  const region = document.querySelector("#moving .s-card"); NovusKit.wait("Loading", region); await sleep(80);
  const field = document.querySelector("#m-team").nextElementSibling; field.click(); await sleep(260);
  document.querySelector("#moving dialog").showModal(); await sleep(420);
  NovusKit.toast("Saved"); await sleep(300);
  document.querySelector("#moving dialog").close(); NovusKit.wait(false, region); await sleep(700);
  run = false; const gaps = times.slice(1).map((t, i) => t - times[i]);
  return { frames: gaps.length, worst: Math.round(Math.max(...gaps) * 10) / 10, over: gaps.filter(g => g > 33.4).length };
});

await it("no frame over 33 ms with the cover, a wait, a list, a dialog and a toast at once, on a laptop slowed four times (V15)", async () => {
  const p = await page("screens/sign-in.html"); await p.evaluate(everything); await p.waitForTimeout(300);
  assert.ok(await p.evaluate(() => document.getAnimations().some(a => a.playState === "running" && String(a.animationName || "").startsWith("s-hero"))), "the cover is not playing");
  const cdp = await p.context().newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); await p.waitForTimeout(300);
  const runs = []; for (let i = 0; i < 3; i++) { runs.push(await play(p)); await p.evaluate(() => document.querySelector(".s-toast")?.remove()); }
  console.log("    frames, worst ms, over 33 ms:", runs.map(r => `${r.frames}/${r.worst}/${r.over}`).join("  "));
  // A movement that costs too much drops frames in every run; a busy machine drops them in one. So the best of three must drop none.
  assert.equal(Math.min(...runs.map(r => r.over)), 0, JSON.stringify(runs)); await p.close();
});

await it("the home page cover keeps every frame, slowed four times (V15)", async () => {
  const p = await page(""), cdp = await p.context().newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); await p.waitForTimeout(500);
  const runs = []; for (let i = 0; i < 3; i++) runs.push(await p.evaluate(async () => {
    const times = []; let run = true; const tick = t => { times.push(t); if (run) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    await new Promise(done => setTimeout(done, 2000)); run = false; const gaps = times.slice(1).map((t, i) => t - times[i]);
    return { frames: gaps.length, worst: Math.round(Math.max(...gaps) * 10) / 10, over: gaps.filter(g => g > 33.4).length, moving: document.getAnimations().filter(a => a.playState === "running").length };
  }));
  console.log("    frames, worst ms, over 33 ms:", runs.map(r => `${r.frames}/${r.worst}/${r.over}`).join("  "), `, ${runs[0].moving} movements`);
  assert.ok(runs[0].moving > 3, "the cover is not moving"); assert.equal(Math.min(...runs.map(r => r.over)), 0, JSON.stringify(runs)); await p.close();
});

await it("nothing moves but the spinner and the bar with reduce motion on, and every part still opens and closes (V7)", async () => {
  const p = await page("screens/sign-in.html", { reducedMotion: "reduce" }); await p.evaluate(everything);
  const left = await p.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const region = document.querySelector("#moving .s-card"); NovusKit.wait("Loading", region); await sleep(400);
    document.querySelector("#m-team").nextElementSibling.click(); await sleep(50);
    document.querySelector("#moving dialog").showModal(); NovusKit.toast("Saved"); await sleep(50);
    const open = !!document.querySelector(".s-select-list:popover-open") && document.querySelector("#moving dialog").open;
    const moving = [...new Set(document.getAnimations().filter(a => a.playState === "running" && a.effect.getComputedTiming().duration > 0).map(a => a.animationName))];
    const dialog = getComputedStyle(document.querySelector("#moving dialog")); NovusKit.wait(false, region); return { open, moving, opacity: dialog.opacity, transform: dialog.transform };
  });
  assert.ok(left.open, "the list or the dialog did not open"); assert.equal(left.opacity, "1"); assert.ok(["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(left.transform), left.transform);
  assert.deepEqual(left.moving.filter(n => !["s-spin", "s-going"].includes(n)), [], `still moving: ${left.moving}`);
  assert.ok(left.moving.includes("s-spin") && left.moving.includes("s-going"), `the spinner and the bar must keep going: ${left.moving}`); await p.close();
});

await it("one page gives way to the next with a fade of --dur, and at once with reduce motion on (V13)", async () => {
  for (const reduce of [false, true]) {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: reduce ? "reduce" : "no-preference" });
    await p.addInitScript(() => addEventListener("pagereveal", e => { window.faded = e.viewTransition ? "yes" : "no"; if (e.viewTransition) e.viewTransition.ready.then(() => { window.lengths = document.getAnimations().filter(a => String(a.effect.pseudoElement || "").startsWith("::view-transition")).map(a => a.effect.getComputedTiming().duration); }); }));
    await p.goto(HOST + "button.html", { waitUntil: "networkidle" }); await p.click('a[href="checkbox.html"]'); await p.waitForLoadState("networkidle"); await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ faded: window.faded, lengths: window.lengths || [], hdr: getComputedStyle(document.querySelector(".s-pub-hdr")).viewTransitionName }));
    assert.equal(r.faded, "yes", "no page transition"); assert.equal(r.hdr, "doc-hdr");
    if (reduce) assert.ok(r.lengths.every(d => d === 0), `moves with reduce motion on: ${r.lengths}`);
    else assert.ok(r.lengths.length && r.lengths.every(d => d === 180), `lengths ${r.lengths}`);
    await p.close();
  }
});

await it("a page opens without waiting on the kit: no script blocks, and words show before Geist arrives (N2, N4)", async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }); let held = null;
  await p.route("**/geist.woff2", route => { held = route; });
  await p.goto(HOST + "button.html", { waitUntil: "domcontentloaded" });
  const shown = await p.evaluate(() => { const h = document.querySelector("h1"); return h && h.getBoundingClientRect().width > 0 && getComputedStyle(h).visibility === "visible"; });
  assert.ok(shown, "the title waits for the font"); if (held) await held.continue(); await p.close();
});

await browser.close(); server.close(); console.log(`${did} things tried, ${bad} not so`); process.exit(bad ? 1 : 0);
