/* A tool server for assistants, over stdin and stdout: one JSON message on a line (Model Context Protocol). */
import { createInterface } from "node:readline";
import { design, checkText } from "./check.mjs";
import { find, show, list } from "./lookup.mjs";
import { theme } from "./theme.mjs";
const text = (name, about) => ({ type: "object", properties: { [name]: { type: "string", description: about } }, required: [name], additionalProperties: false });
const TOOLS = [
  { name: "find", description: "Search the Novus design system before writing a class, a token or an icon. Knows the names other kits use: modal, badge, snackbar.", inputSchema: text("words", "What you are looking for, in plain words"), run: a => find(a.words) },
  { name: "show", description: "One component with the exact markup to copy, one rule by its code (C2), one token (--gap-peer), one finished page (list, record, form, sign-in), one class (s-sel), one guide (guides/CHARTS.md) or one script (charts.js).", inputSchema: text("name", "The name, as find or list gives it"), run: a => show(a.name) || `Nothing is called ${a.name}.\n\n${find(a.name)}` },
  { name: "list", description: "Everything of one kind: components, rules, tokens, icons, pages or classes.", inputSchema: { type: "object", properties: { what: { type: "string", enum: ["components", "rules", "tokens", "icons", "pages", "classes"] } }, required: ["what"], additionalProperties: false }, run: a => list(a.what) },
  { name: "check", description: "Check markup, a stylesheet or a script against the kit. Returns each thing that is not in it, and what to write instead. Run it on everything you write, until it finds nothing.", inputSchema: { type: "object", properties: { code: { type: "string", description: "The whole file" }, file: { type: "string", description: "Its name, so the kind is known: page.html, Panel.tsx, app.css" } }, required: ["code", "file"], additionalProperties: false },
    run: a => { const known = new Set([...design.tokens.map(t => t.name), ...design.variables, ...[...a.code.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1])]), r = checkText(a.code, a.file, { known }); return r.length ? r.map(h => `line ${h.line}: ${h.what} (${h.code}): ${h.sample}\n  write: ${h.fix}`).join("\n") + `\n\n${r.length} found` : "Nothing found. Now look at the page: both themes, 1440 and 390 px. This cannot see what it looks like."; } },
  { name: "look", description: "Open a page in a real browser and get its picture, with what only a browser can see: sideways scroll, small text, things that touch, files that do not load, and what is over the budget of the page's kind (R2, R3, P6). Look at 1440 and 390 px, in light and dark, before you say a page is done.", inputSchema: { type: "object", properties: { page: { type: "string", description: "A file, such as public/list.html, or an address, such as http://localhost:5173" }, width: { type: "number", description: "1440 or 390" }, theme: { type: "string", enum: ["light", "dark"] } }, required: ["page"], additionalProperties: false },
    run: async a => { const { look, summary } = await import("./look.mjs"), r = await look(a.page, { widths: [a.width || 1440], themes: [a.theme || "light"] }); return [{ type: "text", text: [...summary(r.budget), ...r.found.map(f => f.what + (f.fix ? `\n  write: ${f.fix}` : ""))].join("\n") + (r.found.length ? "" : "\nNothing found in the browser. Read the picture.") }, { type: "image", data: r.pictures[0].data, mimeType: "image/png" }]; } },
  { name: "theme", description: "The stylesheet for a product's own accent colour, checked for contrast in light and dark.", inputSchema: text("accent", "A colour as #RRGGBB"), run: a => { const r = theme(a.accent); return r.problems.length ? r.problems.join("\n") : r.css; } }
];
const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
export async function answer(m) {
  if (m.id === undefined) return null;
  const ok = result => ({ jsonrpc: "2.0", id: m.id, result }), no = (code, message) => ({ jsonrpc: "2.0", id: m.id, error: { code, message } });
  switch (m.method) {
    case "initialize": return ok({ protocolVersion: VERSIONS.includes(m.params?.protocolVersion) ? m.params.protocolVersion : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: "novus-design-kit", version: design.version },
      instructions: "The Novus design system. Choose the kind of page first (list pages), copy the finished page, then use find and show for each part. Never write a class, token or icon that find does not give. Run check on every file until it finds nothing." });
    case "ping": return ok({});
    case "tools/list": return ok({ tools: TOOLS.map(({ run, ...t }) => ({ ...t, annotations: { readOnlyHint: true } })) });
    case "tools/call": {
      const t = TOOLS.find(x => x.name === m.params?.name); if (!t) return no(-32602, `There is no tool called ${m.params?.name}`);
      const a = m.params.arguments || {}, missing = t.inputSchema.required.filter(k => typeof a[k] !== "string");
      try { const r = missing.length ? `Give ${missing.join(" and ")}` : await t.run(a); return ok({ content: Array.isArray(r) ? r : [{ type: "text", text: r }], ...(missing.length ? { isError: true } : {}) }); } catch (e) { return ok({ content: [{ type: "text", text: e.message }], isError: true }); }
    }
    default: return no(-32601, `No method ${m.method}`);
  }
}
export function serve() {
  const lines = createInterface({ input: process.stdin });
  const busy = new Set();
  lines.on("line", l => { if (!l.trim()) return; let m; try { m = JSON.parse(l); } catch { return process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Not JSON" } }) + "\n"); } const job = answer(m).then(r => { if (r) process.stdout.write(JSON.stringify(r) + "\n"); busy.delete(job); }); busy.add(job); });
  return new Promise(done => lines.on("close", () => Promise.all(busy).then(done)));
}
