# Build with an assistant

An assistant has read thousands of websites and an older Novus kit. Left alone it writes the average of all of them, with class names that sound right and do not exist. This kit is made so that it can
look things up, copy them and be checked by a program.

## Set it up once

In the product's folder:

```text
npm install https://github.com/novustechdev/novus-design-ui/releases/download/v1.11.0/novus-design-kit-1.11.0.tgz
npx novus-design-kit init --to public/design --mcp --hook
```

On npm the name `novus-design-kit` still gives 0.x, the old design, until version 1 is published there. Until then take the address above. Afterwards `npm install novus-design-kit@1` is the same.

| What it writes | For | Why |
|---|---|---|
| `public/design/` | the product | the stylesheets, fonts, icons and behaviour |
| a part of `CLAUDE.md`, and a skill | Claude Code | the contract, always read. The skill, read when it makes a screen |
| a part of `AGENTS.md` | Codex, and most others | the same contract |
| `.github/copilot-instructions.md` | GitHub Copilot | the same |
| `.cursor/rules/novus-design.mdc` | Cursor | the same |
| `.mcp.json`, with `--mcp` | any assistant that takes tool servers | `find`, `show`, `list`, `check`, `look` and `theme` as tools |
| `.claude/settings.json`, with `--hook` | Claude Code | each file it writes is checked at once, and it is told what to fix |

Your own words in those files stay. Only the part between the two `novus-design-kit` marks is written again. `--agents claude,cursor` takes only some, and `--agents none` takes none.

An assistant on the web, with no command line, reads these addresses:

| Address | Holds |
|---|---|
| `https://ui-kit.novustech.dev/llms.txt` | where everything is |
| `https://ui-kit.novustech.dev/llms-full.txt` | every guide, in one file |
| `https://ui-kit.novustech.dev/design.json` | every component, rule, class, token, icon and page |
| any page of this site, with `.md` in place of `.html` | that page, as plain text |

## The contract

**K1. The page comes first.** It says which kind of page it is and starts from the finished one. An empty file is where the average website begins.

**K2. What cannot be found does not exist.** Every class, token, icon and rule is looked up before it is written. A name that sounds right is a guess.

**K3. Markup is copied.** The words, values and rows change. The classes, the order and the `aria-` attributes do not.

**K4. One version on a screen.** 1.x is this design. 0.x is the old one, with Carlito, `btn` and `card`. If a screen has both, stop and ask.

**K5. The checker decides.** Work is not shown until `check` finds nothing. It is not silenced: `novus-ok` on a line is a person's decision, with the reason beside it.

**K6. It says what it did not see.** The checker reads code. It cannot see a page. If the page was not opened in both themes and at both widths, the answer says so. It also gives what `look` found over the page's budget (R2, R3, P6).

**K7. Nothing that was not asked for.** No extra figure, tip, chart, banner or button. Each one is something a person has to read every day.

**K8. Something missing is said.** It is put together from what is there. If that does not do it, the assistant says what is missing and asks. It never makes a new part quietly.

**K9. No invented facts.** No number, customer, law, date or feature that the product does not have. A gap is marked as a gap.

**K10. The kit's files are not touched.** A change goes into the product's own stylesheet, or into the kit itself, by the way in [Versions and changes](GOVERNANCE.md).

## How to ask

Say who uses the screen, what they came to do, and what they decide there. Leave the look to the kit.

| Not this | This |
|---|---|
| Make a modern dashboard for budgets | Team leads open this at 8 in the morning to see which budgets ran over last night. They open an overrun, fix it or send it on |
| Make it look better | The state is hard to find on this page. Move it and the due time to where P1 puts them |
| Add a settings page with everything | These nine settings, for administrators. Say what each one does in one line |

Give it real words and real amounts. With "Item 1" nobody sees that a name is too long.

## What the checker says

```text
$ npx novus-design-kit check src
src/requests.html:24: s-button is not a class of the kit (C1): s-button
    write: did you mean s-btn?
src/requests.html:31: a second solid button on the page (C2): Export
    write: add s-btn3: solid is for the one thing the page is for
src/app.css:12: a colour of its own (C1): color: #0B5FB8
    write: a role, such as --surface, --text-secondary, --accent or --danger-subtle
```

It finds classes, tokens and icons that do not exist, styles on elements, literals, second solid buttons, sections inside sections, fields without labels, buttons without names, files from other hosts, the old design, and words that
are too long or not ours. `--json` gives it to a program, and `--github` marks the lines in a pull request.

## Check what comes back

1. Cover the buttons with a hand. Is it still clear what the page is and what state things are in?
2. Read only the titles, from top to bottom. Do they tell the story in the right order (P7)?
3. Read every sentence aloud. Would a colleague say it?
4. Look for what was not asked for, and take it out (K7).
5. Look at it in the dark theme and on a phone.

## When it goes wrong

| It does this | Do this |
|---|---|
| makes a class of its own | run `check`. If it was right to need one, it goes into the product's own stylesheet with the product's prefix (T6) |
| repeats an old mistake | begin a new conversation. The old page is still in its memory |
| adds a paragraph under every title | point at W3, and ask it to cut, not to rewrite |
| says it looked at the page and did not | ask which widths and which theme it saw, and for the picture |
| builds one long page with everything | ask which of the kinds of page it is, then for that one only |
