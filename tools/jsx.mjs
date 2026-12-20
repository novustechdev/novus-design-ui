/* The kit's markup as JSX, so nobody turns it by hand. The classes and the aria- attributes stay as they are. */
const VOID = new Set("area base br col embed hr img input link meta source track wbr path line rect circle ellipse polyline polygon use stop".split(" "));
const NAMES = { class: "className", autocapitalize: "autoCapitalize", autocorrect: "autoCorrect", enterkeyhint: "enterKeyHint", srcset: "srcSet", crossorigin: "crossOrigin", for: "htmlFor", tabindex: "tabIndex", autocomplete: "autoComplete", inputmode: "inputMode", maxlength: "maxLength", readonly: "readOnly", colspan: "colSpan", rowspan: "rowSpan", spellcheck: "spellCheck", datetime: "dateTime", autofocus: "autoFocus", novalidate: "noValidate", "stroke-width": "strokeWidth", "stroke-linecap": "strokeLinecap", "stroke-linejoin": "strokeLinejoin", "stroke-dasharray": "strokeDasharray", "text-anchor": "textAnchor", "font-size": "fontSize", "font-weight": "fontWeight", "fill-rule": "fillRule", "clip-rule": "clipRule" };
const BARE = new Set(["hidden", "disabled", "required", "multiple", "open", "inert"]);
const style = v => `{{ ${v.split(";").filter(x => x.trim()).map(x => { const i = x.indexOf(":"), k = x.slice(0, i).trim(); return `${k.startsWith("--") ? JSON.stringify(k) : k.replace(/-(\w)/g, (_, c) => c.toUpperCase())}: ${JSON.stringify(x.slice(i + 1).trim())}`; }).join(", ")} }${/(^|;)\s*--/.test(v) ? " as React.CSSProperties" : ""}}`;
export function jsx(html) {
  return html.replace(/<!--([\s\S]*?)-->/g, (_, c) => `{/*${c.replaceAll("*/", "")}*/}`).replace(/<([a-zA-Z][\w-]*)((?:"[^"]*"|[^">])*?)(\/?)>/g, (_, tag, attrs, slash) => {
    const a = attrs.replace(/\s([a-zA-Z][\w:-]*)(?:="([^"]*)")?/g, (__, name, value) => {
      if (/^on/.test(name)) return ""; if (name === "style") return ` style=${style(value || "")}`;
      if (name === "checked") return " defaultChecked"; if (name === "value" && tag === "input" && !/type="(radio|checkbox|button|submit)"/.test(attrs)) return ` defaultValue="${value}"`;
      if (value === undefined) return BARE.has(name) || name === "selected" ? (name === "selected" ? "" : ` ${name}`) : name.startsWith("data-") ? ` ${name}=""` : ` ${NAMES[name] || name}`;
      const n = NAMES[name] || name; return ["tabIndex", "maxLength", "colSpan", "rowSpan", "rows"].includes(n) ? ` ${n}={${value}}` : ` ${n}="${value}"`;
    }).trimEnd();
    return `<${tag}${a}${VOID.has(tag) || slash ? " /" : ""}>`;
  }).replace(/<(textarea\b[^>]*?)>([^<]+)<\/textarea>/g, (_, open, text) => `<${open} defaultValue=${JSON.stringify(text)}></textarea>`);
}
const inner = page => page.replace(/^[\s\S]*?<body[^>]*>\n?/, "").replace(/<\/body>[\s\S]*$/, "").replace(/<script\b[\s\S]*?<\/script>\n?/g, "").trim();
const pad = (t, n) => t.split("\n").map(l => (l ? " ".repeat(n) + l : l)).join("\n");
/* A finished page in the form a framework takes, told by the name of the file. */
export function forFile(page, file, about) {
  const name = file.replace(/^.*[\\/]/, "").replace(/\.\w+$/, "").replace(/(^|[-_ ])(\w)/g, (_, __, c) => c.toUpperCase());
  if (/\.[jt]sx$/.test(file)) return `${/tsx$/.test(file) ? 'import type * as React from "react";\n\n' : ""}/* ${about} The shell is here once: move it into a component of its own, and keep the order of the zones (P1). */\nexport default function ${name}() {\n  return (\n    <>\n${pad(jsx(inner(page)), 6)}\n    </>\n  );\n}\n`;
  if (/\.vue$/.test(file)) return `<template>\n${pad(inner(page), 2)}\n</template>\n`;
  if (/\.svelte$/.test(file)) return inner(page) + "\n";
  return null;
}
