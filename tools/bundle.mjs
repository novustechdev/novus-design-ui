/* The kit in two files a product loads: kit.css, the whole look, and kit.min.js, its behaviour, both without
   comments or spaces that carry nothing (N2). The readable sources stay beside them: tokens.css,
   components.css, patterns.css and kit.js. Nothing here changes what a rule says, only how it is written. */

/* Comments go, runs of white space become one, and the space around { } ; , goes. Strings stay as they are. */
export function minCss(css) {
  let out = "", i = 0, quote = null;
  while (i < css.length) {
    const c = css[i];
    if (quote) {
      out += c;
      if (c === "\\") { out += css[i + 1] || ""; i += 2; continue; }
      if (c === quote) quote = null;
      i++; continue;
    }
    if (c === '"' || c === "'") { quote = c; out += c; i++; continue; }
    if (c === "/" && css[i + 1] === "*") { const end = css.indexOf("*/", i + 2); i = end < 0 ? css.length : end + 2; continue; }
    if (/\s/.test(c)) {
      let j = i; while (j < css.length && /\s/.test(css[j])) j++;
      while (css[j] === "/" && css[j + 1] === "*") { const end = css.indexOf("*/", j + 2); j = end < 0 ? css.length : end + 2; while (j < css.length && /\s/.test(css[j])) j++; }
      const before = out[out.length - 1], after = css[j];
      if (out && !"{};,".includes(before) && after !== undefined && !"{};,!".includes(after)) out += " ";
      i = j; continue;
    }
    if (c === "}" && out.endsWith(";")) out = out.slice(0, -1);
    out += c; i++;
  }
  return out.trim() + "\n";
}

/* Lines that are only a comment go, and so does the space at the start of a line. A comment inside a line
   stays: taking it out safely would need the whole grammar, and it is a few bytes. */
export function minJs(js) {
  const out = []; let inside = false;
  for (const raw of js.split("\n")) {
    let line = raw.trim();
    if (inside) { const end = line.indexOf("*/"); if (end < 0) continue; inside = false; line = line.slice(end + 2).trim(); }
    if (line.startsWith("/*")) { const end = line.indexOf("*/", 2); if (end < 0) { inside = true; continue; } line = line.slice(end + 2).trim(); }
    if (!line || line.startsWith("//")) continue;
    out.push(line);
  }
  return out.join("\n") + "\n";
}
