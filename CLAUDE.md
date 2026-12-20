# Novus design system: instructions for Claude

This folder is the standard for every Novus screen and document. It is version 1.x. Version 0.x (Carlito, `btn`, `--doc-*`) is the old design. Never take a colour, a font, a size or a component
from it. If `LOCAL.md` exists, read it: it says where the system is used on this machine.

## To use it in a product

Read `agents/contract.md`. It is short and it is the whole contract. Then work with the command:

```bash
node bin/novus.mjs find <words>       # what is there, also by other names
node bin/novus.mjs show <name>        # markup, a rule, a token, a finished page
node bin/novus.mjs add <page> <file>  # start from a finished page
node bin/novus.mjs check <paths>      # what is wrong, and what to write instead
```

The product's own `CLAUDE.md` decides its stack, its files and its menu. A product that still has its old look is left alone until its owner asks. Then follow `guides/MOVE.md`, in one piece.

## To change the system

Ask the person first: it changes every product. Then `guides/GOVERNANCE.md`, and these:

1. Every colour, size, space, corner, line, shadow, layer and typeface is a token. No literals.
2. Put it together from what exists first. Never a second component for the same job.
3. A component has no outer margin. Its parent sets the gap, one of five (L1, L2). Five paddings (L11).
4. A component is done when it has its style, its markup in `COMPONENTS.md`, both themes, 1440 and 390 px, its states, its keys, its name in other kits, and a line in `CHANGELOG.md`.
5. A rule has a code and stands in one file. Take the next free number, and never use one again. The table of letters is in `DESIGN-LANGUAGE.md`.
6. Words in the guides follow `guides/WORDS.md` too: short, plain, only characters people type.
7. `pages/`, `site/`, `design.json`, `tokens.json`, `kit.css`, `platform/` and `llms.txt` are made. Never edit them. Change what they are made from and run `npm run build`.
8. This repository is public. No customer, no real data, no password, no inside address, no note about one product's work.
9. Cite the rule a change follows, by its code, in the commit message.

## Check

```bash
npm run build && npm run check && npm test
```

Then look at what changed, in both themes and at both widths. A passing check is not a design review.
