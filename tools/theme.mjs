/* A product's own accent from one colour: the whole family, for light and dark, with its contrast proved (T1 to T4).
   The arithmetic and the refusals are in colour.js, which the Colour field on an admin's page runs too, so the
   command and the field always give the same answer. */
import { token } from "./check.mjs";
const { accent } = globalThis.NovusColour;
export function theme(colour, name = "product") {
  const made = accent(colour, token);
  if (made.problems.length) return { css: "", problems: [...made.problems, ...(made.low || [])] };
  const body = v => Object.entries(v).map(([k, x]) => `${k}:${x}`).join(";");
  return { light: made.light, dark: made.dark, problems: [], css: `/* The accent of ${name}, made from ${colour} by npx novus-design-kit theme. ${made.pairs} pairs of colours were checked.\n   Load it after patterns.css. Nothing else about the kit changes (T2). */\n:root,[data-theme="light"]{${body(made.light)}}\n@media (prefers-color-scheme:dark){:root:not([data-theme]){${body(made.dark)}}}\n[data-theme="dark"]{${body(made.dark)}}\n` };
}
