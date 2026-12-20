#!/usr/bin/env node
/* node tools/notes.mjs 1.4.0 prints that version's part of the changelog, and how to install it. */
import { readFileSync } from "node:fs";
const v = process.argv[2], part = readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8").split(/^## /m).find(p => p.startsWith(v + ","));
if (!part) { console.error(`CHANGELOG.md says nothing about ${v}`); process.exit(1); }
console.log(`${part.split("\n").slice(1).join("\n").trim()}\n\n### Install\n\n\`\`\`bash\nnpm install https://github.com/novustechdev/novus-design-ui/releases/download/v${v}/novus-design-kit-${v}.tgz\nnpx novus-design-kit init --to public/design\n\`\`\`\n\nRead it at https://ui-kit.novustech.dev/. Version 0.x, the old design, is at https://ui-kit.novustech.dev/v0/.`);
