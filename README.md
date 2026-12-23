# Novus design system

The look, the parts and the rules of every Novus product, for people and for the assistants that work with them.

**Read it:** [ui-kit.novustech.dev](https://ui-kit.novustech.dev/). **This is version 1.x.** The design before it, with Carlito and `btn btn--primary`, is 0.x. It is kept at
[ui-kit.novustech.dev/v0](https://ui-kit.novustech.dev/v0/) and on the branch [`0.x`](https://github.com/novustechdev/novus-design-ui/tree/0.x). The two are never on one screen.

## Put it in a product

```bash
npm install https://github.com/novustechdev/novus-design-ui/releases/download/v1.10.0/novus-design-kit-1.10.0.tgz
npx novus-design-kit init --to public/design     # files, fonts, icons, and the rules for your assistants
npx novus-design-kit add list public/list.html   # a finished page to start from
npx novus-design-kit check public src            # what is not in the kit, and what to write instead
```

In a bundler, one import brings the look:

```js
import "novus-design-kit/kit.css";
```

Without a bundler, load two files: `kit.css`, the whole look in one file, then the product's own stylesheet; and `kit.min.js` with `defer`, which gives plain HTML its behaviour. Both carry the version in their path, and nothing is loaded from another host ([delivery](guides/DELIVERY.md)).

| You use | Read |
|---|---|
| React, Next.js, Vue, Svelte, Angular, Blazor, Tailwind, Keycloak, a phone app, Figma | [In your framework](guides/FRAMEWORKS.md) |
| Claude Code, Codex, Copilot, Cursor | [Build with an assistant](guides/ASSISTANTS.md) |
| The 0.x package today | [Move from the old kit](guides/MOVE.md) |

On npm the name `novus-design-kit` still gives 0.x, the old design, until version 1 is published there. Until then take the address above. Afterwards `npm install novus-design-kit@1` is the same.

**Light and dark.** With nothing set, the page follows the device. Set `data-theme="light"` or `"dark"` on `<html>` before the first paint to let a person choose. `data-edges="clear"` makes every edge firm.
`kit.js` does both for a control with `data-theme-set` or `data-edges-set`.

## What is here

| File | What it is |
|---|---|
| `DESIGN-LANGUAGE.md` | the rules: principles, colour, type, space, lines, fields, consistency |
| `COMPONENTS.md` | each component: when to use it, its markup, what not to do |
| `guides/` | placement, screens, the menu, sign-in, words, icons, everyday use, movement, charts, access, customising, documents, public pages, frameworks, assistants, moving, versions |
| `tokens.css`, `components.css`, `patterns.css` | the look, to read and change. `kit.css` is the three in one file, made, without comments |
| `public.css`, `documents.css` | public pages, and paper |
| `kit.js`, `charts.js`, `tables.js`, `colour.js`, `fields.js` | what the components do, a small drawer of charts, what a person does to a table, the colour picker's check, and three fields few screens have. All optional. `kit.min.js` is `kit.js` without comments, made |
| `fonts/`, `icons/`, `covers/` | Geist, 117 icons with a maker of favicons, four moving covers |
| `pages/`, `documents/` | finished pages, and files for PDF, PowerPoint, Word, Excel and email |
| `design.json`, `tokens.json`, `platform/`, `llms.txt` | the same for programs: assistants, design tools, Android, iOS, Flutter. Made, never edited |
| `bin/`, `tools/` | the command: `init`, `add`, `find`, `show`, `check`, `look`, `pdf`, `theme`, `doctor`, `mcp` |
| `templates/`, `site-src/`, `build_site.py` | what the pages and the web site are made from |

## Change it

```bash
npm run build    # pages/, design.json, platform/, llms.txt and the web site in site/. Needs Node 18 and Python 3.9
npm run check    # the kit held to its own rules
npm test
```

How a change is made, numbered and released is in [Versions and changes](guides/GOVERNANCE.md) and [CONTRIBUTING.md](CONTRIBUTING.md). What changed is in [CHANGELOG.md](CHANGELOG.md).
