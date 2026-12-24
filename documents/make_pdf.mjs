#!/usr/bin/env node
/* Print an HTML document or deck to a PDF, and stop when something does not fit.

     node documents/make_pdf.mjs report.html               writes report.pdf beside it
     node documents/make_pdf.mjs slides.html out/deck.pdf  writes where you say
     node documents/make_pdf.mjs slides.html --check       checks only, writes nothing

   It needs Node 18 or later and any Chrome, Chromium or Edge. Set CHROME_PATH when it finds none. It installs
   nothing and opens no port: it talks to the browser through a pipe.

   The page size and the page numbers come from documents.css. The PDF is tagged, has bookmarks from the headings,
   and has no browser header. Page numbers in a contents list (data-page-of="id") are filled in by printing twice.

   It stops on: a slide or a sheet with more in it than it holds, a table or a figure wider than the page, more
   pages than <html data-pages="1"> allows, a picture with no alt text, a page with no title or language, a file
   that is missing, and anything loaded from another host. */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir, platform, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

function findBrowser() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const found = [];
  const caches = [join(homedir(), ".cache/ms-playwright"), join(homedir(), "Library/Caches/ms-playwright"), join(process.env.LOCALAPPDATA || "", "ms-playwright")];
  const inside = ["chrome-headless-shell-linux64/chrome-headless-shell", "chrome-linux/headless_shell", "chrome-linux64/chrome", "chrome-linux/chrome",
    "chrome-headless-shell-mac-arm64/chrome-headless-shell", "chrome-headless-shell-win64/chrome-headless-shell.exe", "chrome-win64/chrome.exe", "chrome-win/chrome.exe"];
  for (const cache of caches) {
    if (!existsSync(cache)) continue;
    const newest = readdirSync(cache).filter((d) => /^chromium/.test(d)).sort((a, b) => Number(b.split("-").pop()) - Number(a.split("-").pop()));
    for (const dir of newest) for (const file of inside) found.push(join(cache, dir, file));
  }
  const installed = {
    linux: ["google-chrome-stable", "google-chrome", "chromium", "chromium-browser", "microsoft-edge-stable", "microsoft-edge"]
      .flatMap((name) => ["/usr/bin/", "/usr/local/bin/", "/snap/bin/"].map((dir) => dir + name)),
    darwin: ["Google Chrome", "Microsoft Edge", "Chromium"].map((name) => `/Applications/${name}.app/Contents/MacOS/${name}`),
    win32: [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA].filter(Boolean)
      .flatMap((dir) => ["Google/Chrome/Application/chrome.exe", "Microsoft/Edge/Application/msedge.exe"].map((file) => join(dir, file))),
  }[platform()] || [];
  // A browser from the snap store may not read every folder, so it comes last.
  const all = [...installed, ...found].filter((file) => existsSync(file)), boxed = (file) => /\/snap\//.test(file) || /^\/usr\/bin\/chromium/.test(file);
  return [...all.filter((file) => !boxed(file)), ...all.filter(boxed)][0];
}

/* A small client for the browser's own protocol: one JSON message, then a zero byte, on file descriptors 3 and 4. */
function open(browser, profile, extra) {
  const child = spawn(browser, ["--headless", "--remote-debugging-pipe", `--user-data-dir=${profile}`, "--no-first-run", "--disable-gpu",
    "--disable-extensions", "--hide-scrollbars", "--allow-file-access-from-files", ...extra], { stdio: ["ignore", "ignore", "pipe", "pipe", "pipe"] });
  const waiting = new Map(), listeners = [];
  let next = 1, rest = Buffer.alloc(0), complaint = "";
  child.stderr.on("data", (data) => { complaint += data; });
  child.stdio[4].on("data", (data) => {
    rest = Buffer.concat([rest, data]);
    for (let end; (end = rest.indexOf(0)) > -1; rest = rest.subarray(end + 1)) {
      const message = JSON.parse(rest.subarray(0, end).toString());
      if (waiting.has(message.id)) {
        const { done, fail } = waiting.get(message.id);
        waiting.delete(message.id);
        if (message.error) fail(new Error(message.error.message)); else done(message.result);
      } else listeners.forEach((listen) => listen(message));
    }
  });
  const gone = () => { waiting.forEach(({ fail }) => fail(new Error("The browser closed. " + complaint.split("\n").slice(0, 3).join(" ")))); waiting.clear(); };
  child.on("exit", gone);
  child.on("error", gone);
  child.stdio[3].on("error", () => {});
  return {
    child, listeners,
    send: (method, params = {}, sessionId) => new Promise((done, fail) => {
      const id = next++;
      waiting.set(id, { done, fail });
      child.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0");
    }),
  };
}

/* Runs in the page. Says what would be cut off or would fail a reader. */
function look() {
  const say = [], name = (el) => (el.getAttribute("aria-label") || el.textContent || el.className).trim().replace(/\s+/g, " ").slice(0, 44);
  const root = document.documentElement;
  if (!root.lang) say.push("The page has no language: <html lang=\"en\">");
  if (!document.title.trim()) say.push("The page has no <title>. It becomes the PDF's name");
  if (!document.querySelector("h1")) say.push("The page has no h1");
  document.querySelectorAll("img:not([alt])").forEach((el) => say.push(`A picture has no alt text: ${el.getAttribute("src").slice(0, 60)}`));
  document.querySelectorAll("svg:not([aria-hidden]):not([aria-label]):not([aria-labelledby])").forEach((el) => say.push(`A drawing has no name: ${name(el)}`));
  document.querySelectorAll(".d-slide,.d-sheet").forEach((box, n) => {
    const edge = box.getBoundingClientRect(), what = box.matches(".d-slide") ? `Slide ${n + 1}` : "The sheet";
    let over = Math.max(box.scrollHeight - box.clientHeight, box.scrollWidth - box.clientWidth), who = box;
    const foot = box.querySelector(":scope>.d-slide-f,:scope>.d-sheet-f"), floor = foot ? foot.getBoundingClientRect().top - 8 : edge.bottom;
    box.querySelectorAll("*").forEach((el) => {
      if (el.closest("svg,[aria-hidden=true],.d-slide-f,.d-sheet-f") || !el.getClientRects().length) return;
      const r = el.getBoundingClientRect(), room = el.closest(".d-slide-b,.d-sheet-b"), by = Math.max(r.bottom - floor, r.right - edge.right, edge.left - r.left, room ? room.getBoundingClientRect().top - r.top : 0);
      if (by > over) { over = by; who = el; }
    });
    if (over > 1) say.push(`${what} holds too much, by ${Math.round(over)} px: ${name(who)}`);
  });
  // Small text: what is drawn counts at the size it is printed, not at the size it was written.
  const small = new Set();
  document.querySelectorAll("body *").forEach((el) => {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || el.closest("title,desc,style,script") || !el.getClientRects().length) return;
    const size = parseFloat(getComputedStyle(el).fontSize) * (el.ownerSVGElement ? el.getScreenCTM().a : 1);
    if (size < 12.9) small.add(`Text of ${size.toFixed(1)} px, and 13 is the least: ${name(el)}`);
  });
  say.push(...[...small].slice(0, 5));
  document.querySelectorAll(".d-doc").forEach((doc) => doc.querySelectorAll("table,figure,img,pre,dl").forEach((el) => {
    const room = el.parentElement.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (Math.max(r.right - room.right, el.scrollWidth - el.clientWidth) > 1) say.push(`Wider than the page: ${name(el)}`);
  }));
  return say;
}

/* The page each heading fell on, read from the printed file's own link targets. */
function pagesOf(pdf) {
  const text = pdf.toString("latin1"), objects = new Map();
  for (const m of text.matchAll(/(?:^|\n)(\d+) 0 obj\s([\s\S]*?)endobj/g)) objects.set(m[1], m[2]);
  const order = [], walk = (id) => {
    const body = objects.get(id) || "";
    if (/\/Type\s*\/Pages\b/.test(body)) for (const k of (body.match(/\/Kids\s*\[([^\]]*)\]/) || ["", ""])[1].matchAll(/(\d+) 0 R/g)) walk(k[1]);
    else if (/\/Type\s*\/Page\b/.test(body)) order.push(id);
  };
  const catalogue = [...objects.values()].find((body) => /\/Type\s*\/Catalog\b/.test(body)) || "";
  walk((catalogue.match(/\/Pages (\d+) 0 R/) || [])[1]);
  const at = {};
  for (const body of objects.values()) for (const m of body.matchAll(/\/([^\s/[\]<>()]+)\s*\[\s*(\d+) 0 R\s*\/XYZ/g)) {
    const n = order.indexOf(m[2]);
    if (n > -1) at[m[1].replace(/#([0-9A-Fa-f]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))] = n + 1;
  }
  return { count: order.length, at };
}

async function main() {
  const args = process.argv.slice(2).filter((a) => !a.startsWith("--")), only = process.argv.includes("--check");
  if (!args.length) { console.log("node make_pdf.mjs file.html [file.pdf] [--check]"); return 1; }
  const from = resolve(args[0]), to = resolve(args[1] || args[0].replace(/\.html?$/, "") + ".pdf");
  if (!existsSync(from)) { console.log(`${args[0]} does not exist`); return 1; }
  const browser = findBrowser();
  if (!browser) { console.log("No Chrome, Chromium or Edge found. Set CHROME_PATH to one"); return 1; }
  if (!existsSync(browser)) { console.log(`CHROME_PATH is ${browser}, and there is no such file`); return 1; }

  const profile = mkdtempSync(join(tmpdir(), "novus-pdf-"));
  let link = open(browser, profile, []);
  try {
    // Some Linux machines do not let a browser make its sandbox. The page is a local file you wrote, so it may go without.
    try { await link.send("Browser.getVersion"); } catch { link = open(browser, profile, ["--no-sandbox"]); await link.send("Browser.getVersion"); }
    const { targetId } = await link.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await link.send("Target.attachToTarget", { targetId, flatten: true });
    const page = (method, params) => link.send(method, params, sessionId), run = async (code) => {
      const answer = await page("Runtime.evaluate", { expression: code, awaitPromise: true, returnByValue: true });
      if (answer.exceptionDetails) throw new Error(answer.exceptionDetails.exception?.description || "The check did not run");
      return answer.result.value;
    };
    const problems = [], loaded = new Promise((done) => link.listeners.push((m) => { if (m.method === "Page.loadEventFired") done(); }));
    link.listeners.push((m) => {
      if (m.method === "Network.requestWillBeSent" && /^https?:/.test(m.params.request.url)) problems.push(`Loaded from another host: ${m.params.request.url}`);
      if (m.method === "Network.loadingFailed" && !m.params.canceled) problems.push("A file the page asks for is missing");
    });
    await page("Network.enable");
    await page("Page.enable");
    await page("Emulation.setEmulatedMedia", { media: "print", features: [{ name: "prefers-color-scheme", value: "light" }] });
    await page("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
    const went = await page("Page.navigate", { url: pathToFileURL(from).href });
    if (went.errorText) throw new Error(`The browser could not open ${args[0]}: ${went.errorText}. It was ${browser}`);
    await loaded;
    await run("document.fonts.ready.then(() => true)");
    problems.push(...await run(`(${look})()`));

    const print = async () => Buffer.from((await page("Page.printToPDF", { printBackground: true, preferCSSPageSize: true, generateTaggedPDF: true, generateDocumentOutline: true })).data, "base64");
    let pdf = await print(), seen = pagesOf(pdf);
    const asks = await run("[...document.querySelectorAll('[data-page-of]')].map((el) => el.dataset.pageOf)");
    if (asks.length) {
      for (const id of asks) if (!seen.at[id]) problems.push(`The contents list names #${id}, which no link in the file reaches`);
      await run(`document.querySelectorAll('[data-page-of]').forEach((el) => { el.textContent = (${JSON.stringify(seen.at)})[el.dataset.pageOf] || ""; })`);
      pdf = await print();
      seen = pagesOf(pdf);
    }
    const most = Number(await run("document.documentElement.dataset.pages || 0"));
    if (most && seen.count > most) problems.push(`${seen.count} pages, and ${most} is the most`);

    for (const words of new Set(problems)) console.log(words);
    if (problems.length) { console.log(`${new Set(problems).size} to fix, nothing written`); return 1; }
    if (only) { console.log(`${args[0]}: ${seen.count} pages, nothing to fix`); return 0; }
    writeFileSync(to, pdf);
    console.log(`${to}: ${seen.count} pages, ${Math.round(pdf.length / 1024)} KB`);
    return 0;
  } finally {
    const closed = new Promise((done) => link.child.once("exit", done));
    link.send("Browser.close").catch(() => {});
    await Promise.race([closed, new Promise((done) => setTimeout(done, 3000))]);
    link.child.kill();
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

main().then((code) => process.exit(code), (error) => { console.log(error.message); process.exit(1); });
