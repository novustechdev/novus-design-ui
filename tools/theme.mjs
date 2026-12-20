/* A product's own accent from one colour: the whole family, for light and dark, with its contrast proved (T1 to T4). */
import { contrast, ratio } from "./check.mjs";
const lin = v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), gam = v => (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
function toLch(hex) {
  const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
}
function raw(L, C, H) {
  const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
}
function toHex(L, C, H) { while (C > 0 && raw(L, C, H).some(v => v < -.0005 || v > 1.0005)) C -= .004; return "#" + raw(L, Math.max(C, 0), H).map(v => Math.round(Math.min(1, Math.max(0, gam(Math.max(0, v)))) * 255).toString(16).padStart(2, "0")).join("").toUpperCase(); }
const apart = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
/* The hues that already mean something: an accent next to one of them would read as a state or as a model's work. */
const TAKEN = [["green, which means done", 155, 14], ["amber, which means waiting", 78, 22], ["red, which means danger", 28, 22], ["violet, which means a model", 285, 16]];
export function theme(accent, name = "product") {
  if (!/^#[0-9a-f]{6}$/i.test(accent || "")) return { css: "", problems: ['Give the accent as six digits: theme --accent "#0F766E"'] };
  const [L, C, H] = toLch(accent), problems = [];
  if (C < .03) problems.push("This colour is nearly grey. An accent must be seen: a link and a chosen row depend on it.");
  for (const [what, hue, width] of TAKEN) if (C >= .03 && apart(H, hue) < width) problems.push(`This colour is too close to ${what}. Choose another, or keep the kit's blue and use the colour in the mark.`);
  if (problems.length) return { css: "", problems };
  const c = Math.min(C, .17), until = (l, step, fit) => { while (!fit(toHex(l, c, H)) && l > .05 && l < .99) l += step; return l; };
  const l0 = until(Math.min(L, .56), -.005, h => ratio("#FFFFFF", h) >= 5.2 && ratio(h, "#EAEFF5") >= 4.5), d0 = until(.57, -.005, h => ratio("#FFFFFF", h) >= 4.6), d1 = until(.78, .005, h => ratio(h, "#1A3350") >= 5.5 && ratio(h, "#121F2E") >= 7);
  const light = { "--accent": toHex(l0, c, H), "--accent-hover": toHex(l0 - .05, c, H), "--accent-active": toHex(l0 - .1, c, H), "--accent-subtle": toHex(.955, .025, H), "--accent-text": toHex(l0 - .03, c, H), "--chip": toHex(.955, .025, H), "--chip-edge": toHex(.72, c * .7, H), "--chip-ink": toHex(l0 - .08, c, H), "--chip-x": toHex(l0 - .03, c, H), "--chip-x-hover": toHex(.9, .05, H), "--rail-mark": toHex(.82, c * .7, H) };
  const dark = { "--accent": toHex(d0, c, H), "--accent-hover": toHex(d0 - .04, c, H), "--accent-active": toHex(d0 - .08, c, H), "--accent-subtle": toHex(.31, .055, H), "--accent-text": toHex(d1, c * .7, H), "--chip": toHex(.31, .055, H), "--chip-edge": toHex(.6, c * .8, H), "--chip-ink": toHex(.9, .05, H), "--chip-x": toHex(d1, c * .7, H), "--chip-x-hover": toHex(.38, .06, H), "--rail-mark": toHex(.82, c * .7, H) };
  const test = contrast({ light, dark }), low = test.low; if (low.length) return { css: "", problems: ["This colour cannot be made to read well:", ...low] };
  const body = v => Object.entries(v).map(([k, x]) => `${k}:${x}`).join(";");
  return { light, dark, problems, css: `/* The accent of ${name}, made from ${accent} by npx novus-design-kit theme. ${test.pairs} pairs of colours were checked.\n   Load it after patterns.css. Nothing else about the kit changes (T2). */\n:root,[data-theme="light"]{${body(light)}}\n@media (prefers-color-scheme:dark){:root:not([data-theme]){${body(dark)}}}\n[data-theme="dark"]{${body(dark)}}\n` };
}
