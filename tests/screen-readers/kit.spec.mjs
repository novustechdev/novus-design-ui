/* The kit heard by a real screen reader (Y13; WCAG 1.3.1, 1.3.2, 3.3.1, 4.1.2, 4.1.3). Each test acts as a person
   does, by keys and by pointer, and holds what the reader said to what it must say, in words every reader uses.
   What each reader said is kept in test-results/screen-readers, for the conformance report (guides/ACR.md). */
import { screenReaderTest as test } from "@guidepup/playwright";
import { expect } from "@playwright/test";

const heard = async (reader, act) => (await reader.capture(act, { capture: true })).spokenPhrase || "";
const ready = async (page, reader, path) => {
  await page.goto(path, { waitUntil: "load" });
  await page.locator("h1").first().waitFor();
  await page.waitForTimeout(600);
  await reader.navigateToWebContent();
  await reader.clearSpokenPhraseLog();
};
const keep = async (info, reader) => {
  const log = await reader.spokenPhraseLog();
  console.log(`${reader.name} ${reader.version}: ${log.join(" | ")}`);
  await info.attach("heard", { contentType: "application/json", body: JSON.stringify({ reader: reader.name, version: reader.version, log }, null, 1) });
};

test("a page is heard by its headings, in the order it is read (1.3.1, 1.3.2)", async ({ page, screenReader }, info) => {
  await ready(page, screenReader, "screens/list.html");
  const names = await page.evaluate(() => [...document.querySelectorAll("main :is(h1,h2)")].filter(h => h.getClientRects().length).map(h => h.textContent.trim()));
  await screenReader.navigateNextHeadingUntil(said => said.includes(names[0]), { maxNavigationAttempts: 15 });
  const first = await screenReader.lastSpokenPhrase();
  await keep(info, screenReader);
  expect(first).toMatch(/heading/i);
  expect(first).toMatch(/1/);
  if (names[1]) {
    await screenReader.nextHeading();
    expect(await screenReader.lastSpokenPhrase()).toContain(names[1]);
  }
});

test("a dialog and its field are heard with the label, the hint and the mistake (1.3.1, 3.3.1, 4.1.2)", async ({ page, screenReader }, info) => {
  await ready(page, screenReader, "screens/account.html");
  const opened = await heard(screenReader, () => page.getByRole("button", { name: "Edit your name" }).click());
  await page.fill("#nm", "");
  await page.locator("#name [data-check]").focus();
  const told = await heard(screenReader, () => page.keyboard.press("Enter"));
  await page.waitForTimeout(400);
  await keep(info, screenReader);
  expect(opened).toMatch(/dialog/i);
  expect(opened).toContain("Change your name");
  expect(opened).toContain("As people at work know you");
  expect(told).toMatch(/invalid/i);
  expect(told).toContain("Enter your name");
});

test("the kit's dropdown says its name, its role, its value and the answer the arrows reach (4.1.2)", async ({ page, screenReader }, info) => {
  await ready(page, screenReader, "screens/form.html");
  const answers = await page.evaluate(() => [...document.querySelector("#seg").options].map(o => o.textContent.trim()));
  const box = page.getByRole("combobox", { name: "Request type" });
  const rest = await heard(screenReader, () => box.focus());
  await heard(screenReader, () => page.keyboard.press("Alt+ArrowDown"));
  const next = await heard(screenReader, () => page.keyboard.press("ArrowDown"));
  await page.keyboard.press("Escape");
  await keep(info, screenReader);
  expect(rest).toContain("Request type");
  expect(rest).toMatch(/combo ?box|pop-? ?up|menu ?button|list ?box/i);
  expect(rest).toContain(answers[0]);
  expect(next).toContain(answers[1]);
});

test("a result is heard once, when it happens (4.1.3)", async ({ page, screenReader }, info) => {
  await ready(page, screenReader, "screens/account.html");
  await heard(screenReader, () => page.getByRole("button", { name: "Sign out Safari on iPhone" }).click());
  await page.waitForTimeout(2000);
  const toast = (await screenReader.spokenPhraseLog()).join(" | ");
  await ready(page, screenReader, "screens/search.html");
  await page.locator(".s-fsel summary", { hasText: "Kind" }).click();
  await heard(screenReader, () => page.locator(".s-fsel[open] .s-chip", { hasText: "Files" }).click());
  await page.waitForTimeout(2000);
  const count = (await screenReader.spokenPhraseLog()).join(" | ");
  await keep(info, screenReader);
  expect(toast).toContain("Safari on iPhone is signed out");
  expect(toast.split("Safari on iPhone is signed out").length - 1).toBe(1);
  expect(count).toContain("1 result");
});

test("a part says its state, and the state it changes to (4.1.2)", async ({ page, screenReader }, info) => {
  await ready(page, screenReader, "screens/list.html");
  const tab = await heard(screenReader, () => page.locator(".s-tab-on").first().focus());
  await ready(page, screenReader, "tree.html");
  const item = page.locator("button.s-tree-i[aria-expanded]").first();
  const was = await item.getAttribute("aria-expanded");
  const before = await heard(screenReader, () => item.focus());
  const after = await heard(screenReader, () => page.keyboard.press("Enter"));
  await keep(info, screenReader);
  expect(tab).toMatch(/current/i);
  expect(before).toMatch(was === "true" ? /expanded/i : /collapsed/i);
  expect(after).toMatch(was === "true" ? /collapsed/i : /expanded/i);
});
