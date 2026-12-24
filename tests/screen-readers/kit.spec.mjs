/* The kit heard by a real screen reader (Y13; WCAG 1.1.1, 1.3.1, 1.3.2, 2.4.3, 3.3.1, 4.1.2, 4.1.3). Each test acts as a person
   does, by keys and by pointer, and holds what the reader said to what it must say, in words every reader uses.
   The focus moves by Tab, as a person moves it: a reader may not follow focus a script sets.
   What each reader said is kept in test-results/screen-readers, for the conformance report (guides/ACR.md). */
import { screenReaderTest as test } from "@guidepup/playwright";
import { expect } from "@playwright/test";

const heard = async (reader, act) => (await reader.capture(act, { capture: true })).spokenPhrase || "";
const said = async reader => (await reader.spokenPhraseLog()).join(" | ");
const ready = async (page, reader, path) => {
  await page.goto(path, { waitUntil: "load" });
  await page.locator("h1").first().waitFor();
  await page.waitForTimeout(600);
  await reader.navigateToWebContent();
  await reader.clearSpokenPhraseLog();
};
// Until the reader has said nothing new for a second and a half, six seconds at most: a long hint, such as VoiceOver's on a link
// in a table, is still being said after a short pause, and a focus moved while it is said may go unsaid.
const hush = async (page, reader) => {
  let n = -1;
  for (let i = 0; i < 12; i++) { const m = (await reader.spokenPhraseLog()).length; if (m === n && i > 2) return; n = m; await page.waitForTimeout(500); }
};
// The focus goes to the stop before the target, or after it going back, quietly, and Tab takes it on: what the reader says then is
// what a person hears.
const tabTo = async (page, reader, target, back = false) => {
  await target.evaluate((el, back) => {
    const stops = [...document.querySelectorAll("a[href],button,input,select,textarea,summary,[tabindex]")]
      .filter(e => e.tabIndex >= 0 && !e.disabled && e.getClientRects().length && !e.closest("[inert],[hidden]"));
    const near = stops[stops.indexOf(el) + (back ? 1 : -1)];
    if (near) near.focus(); else { document.body.tabIndex = -1; document.body.focus(); }
  }, back);
  await hush(page, reader);
  // Safari's engine skips a link on Tab; a person there holds Option, as here.
  const key = (page.context().browser().browserType().name() === "webkit" ? "Alt+" : "") + (back ? "Shift+Tab" : "Tab");
  const from = (await reader.spokenPhraseLog()).length, one = await heard(reader, () => page.keyboard.press(key));
  await reader.capture(() => page.waitForTimeout(800), { capture: true });
  return [one, ...(await reader.spokenPhraseLog()).slice(from)].join(" | ");
};
const keep = async (info, reader) => {
  const log = await reader.spokenPhraseLog();
  console.log(`${reader.name} ${reader.version}: ${log.join(" | ")}`);
  await info.attach("heard", { contentType: "application/json", body: JSON.stringify({ reader: reader.name, version: reader.version, log }, null, 1) });
};
// What a reader says for an act and for a moment after it: the act's own words, and a status that arrives a little later.
const hearAfter = async (page, reader, act, wait = 1000) => {
  const from = (await reader.spokenPhraseLog()).length, one = await heard(reader, act);
  await reader.capture(() => page.waitForTimeout(wait), { capture: true });
  return [one, ...(await reader.spokenPhraseLog()).slice(from)].join(" | ");
};
const isOrca = reader => /orca/i.test(reader.name);
// Readers say words their own way, "i Phone" for iPhone: what was heard is held to the words without spaces, marks or case.
const norm = text => text.toLowerCase().replace(/[^a-z0-9]/g, "");
const hears = (text, words) => expect(norm(text), `heard: ${text}`).toContain(norm(words));

test("a page is heard by its headings, in the order it is read (1.3.1, 1.3.2)", async ({ page, screenReader }, info) => {
  await ready(page, screenReader, "screens/account.html");
  const names = await page.evaluate(() => [...document.querySelectorAll("main :is(h1,h2)")].filter(h => h.getClientRects().length).map(h => h.textContent.replace(/\s+/g, " ").trim()));
  await screenReader.navigateNextHeadingUntil(phrase => norm(phrase).includes(norm(names[2])), { maxNavigationAttempts: 20 });
  await screenReader.capture(() => page.waitForTimeout(500), { capture: true });
  const log = await said(screenReader);
  await keep(info, screenReader);
  expect(log).toMatch(/heading/i);
  expect(log).toMatch(/1/);
  const at = names.slice(0, 3).map(n => norm(log).indexOf(norm(n)));
  expect(at.every(i => i > -1), `heard: ${log}`).toBe(true);
  expect(at[0] < at[1] && at[1] < at[2], `not in order: ${log}`).toBe(true);
});

test("a dialog and its field are heard with the label, the hint and the mistake (1.3.1, 3.3.1, 4.1.2)", async ({ page, screenReader }, info) => {
  await ready(page, screenReader, "screens/account.html");
  const opened = await heard(screenReader, () => page.getByRole("button", { name: "Edit your name" }).click());
  await page.fill("#nm", "");
  await tabTo(page, screenReader, page.locator("#name [data-check]"));
  const told = await heard(screenReader, () => page.keyboard.press("Enter"));
  await page.keyboard.press("Tab");
  await page.waitForTimeout(300);
  const back = await heard(screenReader, () => page.keyboard.press("Shift+Tab"));
  await keep(info, screenReader);
  hears(opened, "Change your name");
  hears(opened, "As people at work know you");
  if (!isOrca(screenReader)) expect(opened).toMatch(/dialog/i);
  expect(told).toMatch(/invalid/i);
  hears(back, "Name");
  expect(back).toMatch(/invalid/i);
  hears(back, "Enter your name");
});

test("the kit's dropdown says its name, its role, its value and the answer the arrows reach (4.1.2)", async ({ page, screenReader }, info) => {
  await ready(page, screenReader, "screens/form.html");
  const answers = await page.evaluate(() => [...document.querySelector("#seg").options].map(o => o.textContent.trim()));
  const rest = await tabTo(page, screenReader, page.getByRole("combobox", { name: "Request type" }));
  const open = await heard(screenReader, () => page.keyboard.press("Alt+ArrowDown"));
  const next = await heard(screenReader, () => page.keyboard.press("ArrowDown"));
  await page.keyboard.press("Escape");
  await keep(info, screenReader);
  hears(rest, "Request type");
  expect(rest).toMatch(/combo ?box|pop-? ?up|menu ?button|list ?box/i);
  hears(rest, answers[0]);
  hears(open + " " + next, answers[1]);
});

test("a result is heard once, when it happens (4.1.3)", async ({ page, screenReader }, info) => {
  await ready(page, screenReader, "screens/account.html");
  await heard(screenReader, () => page.getByRole("button", { name: "Sign out Safari on iPhone" }).click());
  await screenReader.capture(() => page.waitForTimeout(2000), { capture: true });
  const toast = await said(screenReader);
  await ready(page, screenReader, "screens/search.html");
  await page.locator(".s-fsel summary", { hasText: "Kind" }).click();
  await heard(screenReader, () => page.locator(".s-fsel[open] .s-chip", { hasText: "Files" }).click());
  await screenReader.capture(() => page.waitForTimeout(2500), { capture: true });
  const count = await said(screenReader);
  await keep(info, screenReader);
  hears(toast, "Safari on iPhone is signed out");
  expect(norm(toast).split(norm("Safari on iPhone is signed out")).length - 1, `heard: ${toast}`).toBe(1);
  hears(count, "1 result");
});

test("a part says its state, and the state it changes to (4.1.2)", async ({ page, screenReader }, info) => {
  await ready(page, screenReader, "screens/list.html");
  const tab = await tabTo(page, screenReader, page.locator(".s-tab-on").first());
  await ready(page, screenReader, "tree.html");
  const item = page.locator("button.s-tree-i[aria-expanded]").first();
  const was = await item.getAttribute("aria-expanded");
  const before = await tabTo(page, screenReader, item);
  const after = await heard(screenReader, () => page.keyboard.press("Enter"));
  await keep(info, screenReader);
  expect(tab).toMatch(/current/i);
  expect(before).toMatch(was === "true" ? /expanded/i : /collapsed/i);
  expect(after).toMatch(was === "true" ? /collapsed/i : /expanded/i);
});

test("the combobox says how many answers are left, and the answer the arrows reach (4.1.2, 4.1.3)", async ({ page, screenReader }, info) => {
  await ready(page, screenReader, "combobox.html");
  const reached = await tabTo(page, screenReader, page.locator("#cb-live"));
  const left = await hearAfter(page, screenReader, () => page.keyboard.type("fi"), 3000);
  const next = await hearAfter(page, screenReader, () => page.keyboard.press("ArrowDown"), 600);
  await page.keyboard.press("Escape");
  await keep(info, screenReader);
  hears(reached, "Cost centre");
  expect(reached).toMatch(/combo ?box|edit|entry|text/i);
  hears(left, "3 results");
  hears(next, "Field sales");
});

test("the month of a date says each day, the day chosen and the month it turns to (1.3.1, 4.1.2)", async ({ page, screenReader }, info) => {
  await ready(page, screenReader, "screens/form.html");
  const named = await tabTo(page, screenReader, page.locator(".s-date .s-ctl-btn").first());
  const open = await hearAfter(page, screenReader, () => page.keyboard.press("Enter"), 800);
  const next = await hearAfter(page, screenReader, () => page.keyboard.press("ArrowRight"), 600);
  const month = await hearAfter(page, screenReader, () => page.keyboard.press("PageDown"), 1200);
  const back = await hearAfter(page, screenReader, () => page.keyboard.press("Escape"), 600);
  await keep(info, screenReader);
  hears(named, "Choose the date");
  hears(open, "1 January 2027");
  expect(open).toMatch(/selected/i);
  hears(next, "Saturday");
  hears(next, "2 January 2027");
  hears(month, "February 2027");
  hears(back, "Choose the date");
});

test("a drawer takes the focus to its title, and gives it back to its row (2.4.3, 4.1.2)", async ({ page, screenReader }, info) => {
  await ready(page, screenReader, "screens/audit-entry.html");
  const shut = await tabTo(page, screenReader, page.locator(".s-drawer [aria-label=Close]"));
  const row = await hearAfter(page, screenReader, () => page.keyboard.press("Enter"), 800);
  const opened = await hearAfter(page, screenReader, () => page.keyboard.press("Enter"), 800);
  const back = await hearAfter(page, screenReader, () => page.keyboard.press("Escape"), 800);
  await keep(info, screenReader);
  hears(shut, "Close");
  hears(row, "Today, 10:42");
  hears(opened, "Changed a limit");
  expect(opened).toMatch(/heading/i);
  hears(back, "Today, 10:42");
});

test("a chart says its name and what it shows, and the value the arrows reach (1.1.1, 4.1.2, 4.1.3)", async ({ page, screenReader }, info) => {
  await ready(page, screenReader, "charts.html");
  const named = await tabTo(page, screenReader, page.locator('[data-chart="line"] [role=grid] td[tabindex="0"]'));
  const next = await hearAfter(page, screenReader, () => page.keyboard.press("ArrowRight"), 800);
  const last = await hearAfter(page, screenReader, () => page.keyboard.press("End"), 800);
  // Coming back from the next stop: Tab back reaches the value last reached.
  const back = await tabTo(page, screenReader, page.locator('[data-chart="line"] [role=grid] td[tabindex="0"]'), true);
  await keep(info, screenReader);
  hears(back, "12 Dec");
  hears(named, "Requests by day");
  hears(named, "1 Dec");
  hears(named, "301");
  hears(next, "2 Dec");
  hears(next, "322");
  hears(last, "12 Dec");
  hears(last, "396");
});
