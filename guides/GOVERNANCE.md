# Versions and changes

There are two Novus designs, and their numbers tell them apart.

| | The design | The old one |
|---|---|---|
| Version | 1.x | 0.x |
| Where to read it | `ui-kit.novustech.dev` | `ui-kit.novustech.dev/v0/` |
| Package | `novus-design-kit@1` | `novus-design-kit@0` |
| In the repository | `main` | the branch `0.x` |
| Looks like | Geist, `s-btn`, `--surface` | Carlito, `btn btn--primary`, `--doc-h1` |
| Gets | everything new | repairs only |

A product is on one of them. [Move from the old kit](MOVE.md) says how to change, when its owner decides to. Nothing moves by itself: `^0.10.0` never installs 1.x.

## What a number means

| Number | Goes up when | A product has to |
|---|---|---|
| last, 1.4.**1** | something is repaired | take it |
| middle, 1.**5**.0 | a part or a rule is added | do nothing |
| first, **2**.0.0 | markup must change | read what replaces what |

A name that goes away works for one more middle version, and `check` says what replaces it. Every major version keeps its own address on the site, so an old product can always read its own rules.

## Take a new version

```text
npm install https://github.com/novustechdev/novus-design-ui/releases/download/v1.11.0/novus-design-kit-1.11.0.tgz
npx novus-design-kit init --to public/design
npx novus-design-kit doctor
npx novus-design-kit check src
```

`doctor` says which version a product has, whether its copy was changed by hand, and whether two versions are mixed. Put it in the product's own checks, beside `check`:

```text
- run: npm ci
- run: npx novus-design-kit doctor
- run: npx novus-design-kit check src --github
- run: npx novus-design-kit look --budget
```

`look --budget` draws each page and holds it to its kind's budget. What is over the budget is kept in `novus-budget.json`, and may
fall but never rise ([How much a page holds](BUDGETS.md), R7).

## Change the kit

1. **Is it the kit?** One product's need stays in that product (T6). Two products' need is the kit's.
2. **Put it together first.** Most wishes are two parts that exist.
3. **Write it whole.** The style, the markup in `COMPONENTS.md`, when to use it and when not, its states, both themes, the keyboard, and the name other kits have for it.
4. **A rule has a code.** Take the next free number. Never use a number again.
5. **Run it.** `npm run build`, `npm run check`, `npm test`. The site does not build when a class, a rule, an icon or a link does not exist.
6. **Open a pull request.** Say which rule it follows or changes, with a picture in both themes. Somebody else reads it.
7. **Release it.** `node tools/version.mjs 1.5.1` writes the number everywhere. Add a part to `CHANGELOG.md`, merge, and put a tag `v1.5.1` on `main`. The site, the release and its package are made from the tag.

## Who decides

The maintainers of the repository decide. A question about a rule is answered by making the rule's words better, not in a chat. Once a
year they read W8's list of words again, against how machine writing sounds that year. A product may be different from the kit for a while if it says so in its own `CLAUDE.md`, with the reason and a date.

## What must not be in it

This repository and this site are open to everybody.

- No customer's name, mark or photograph, no real amount, account or person. Every example is made up.
- No username, password or token, also not for a test.
- No address of an inside service, and no note about one product's own work.
