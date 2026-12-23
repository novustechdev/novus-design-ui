#!/usr/bin/env node
/* What each reader heard, from the test report, as a table for the run's summary page. */
import { existsSync, readFileSync, appendFileSync } from "node:fs";
const file = "test-results/screen-readers/report.json", reader = process.argv[2] || "The reader";
const lines = [`### ${reader}`, ""];
if (!existsSync(file)) lines.push("No report: the tests did not run.");
else {
  const walk = s => [...(s.specs || []), ...(s.suites || []).flatMap(walk)];
  const specs = JSON.parse(readFileSync(file, "utf8")).suites.flatMap(walk);
  lines.push("| Test | Result | Heard |", "|---|---|---|");
  for (const spec of specs) for (const t of spec.tests) {
    const last = t.results[t.results.length - 1] || {}, got = (last.attachments || []).find(a => a.name === "heard");
    const heard = got && got.body ? JSON.parse(Buffer.from(got.body, "base64").toString()).log.join(" / ").replace(/\|/g, "/").slice(0, 400) : "";
    lines.push(`| ${spec.title} | ${t.status === "expected" ? "heard" : t.status === "flaky" ? "heard on a second try" : "not heard"} | ${heard} |`);
  }
}
const out = lines.join("\n") + "\n";
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, out); else console.log(out);
