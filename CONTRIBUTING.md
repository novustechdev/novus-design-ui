# Contributing

`main` holds version 1.x, the Novus design system. The branch [`0.x`](https://github.com/novustechdev/novus-design-ui/tree/0.x) holds the design before it, and takes repairs only.

1. Branch from `main`. Nobody commits to `main` directly. Repairs to the old design branch from `0.x` and go back to `0.x`.
2. Change the source, never what is made from it: `pages/`, `site/`, `design.json`, `tokens.json`, `kit.css`, `platform/` and `llms.txt` come from `npm run build`.
3. `npm run build && npm run check && npm test`. Then look at it: both themes, 1440 and 390 px.
4. Add a line to `CHANGELOG.md`, and raise the version in `package.json`, `tokens.css` and `kit.js` if it will be released.
5. Open a pull request. Say which rule it follows or changes, with a picture in both themes.

What is a change to the kit and what stays in a product, and what a version number means: [Versions and changes](guides/GOVERNANCE.md).

## Tests in a browser

The tests in `tests/browser/` open the built site in Chrome. They need two packages that the kit does not depend on, installed as CI installs them:

```bash
npm install --no-save --no-package-lock --ignore-scripts playwright-core@1.66.1 axe-core@4.10.3
node tests/browser/audit.mjs
```

### Pictures

`tests/browser/pictures.mjs` takes a picture of every finished page and of the examples of a few components, in light and dark at 1440 and 390 px. It holds each
against the one stored in `tests/pictures/`, and fails when one has changed by more than the text's own edges do. It writes a picture of each difference to
`.novus-pictures/`: the change in red, over the new picture in grey.

```bash
npx playwright-core install chromium-headless-shell   # once: the Chrome that draws the pictures, the same build as CI
node tests/browser/pictures.mjs                         # what changed
node tests/browser/pictures.mjs list button             # only these pages
node tests/browser/pictures.mjs --update                # make every stored picture again
node tests/browser/pictures.mjs --update list           # or only those of one page
```

When a change of look is meant, run it first and open the pictures of the differences: only what you meant should be red. Then make the pictures again with
`--update` and commit them with the change, so the reviewer sees them too. After several changes of look are merged, make them all again at once. The stored
pictures are halved and their colours rounded, so they are small files to compare, not pictures of the look.

`tests/screen-readers/` is heard by real screen readers on GitHub, in `.github/workflows/screen-readers.yml`: VoiceOver on a Mac,
NVDA on Windows and Orca on Linux. Each test does what a person does and holds what the reader said to what it must say. The run's
summary page shows what each reader heard, word for word. A screen reader needs a whole machine, so it runs there and not on yours.
When a part changes how it is heard, run the workflow on your branch and read what was heard, not only whether it passed.

**This repository is public.** No customer's name, logo or photograph, no real data, no password, no inside address.

## Release

1. Merge the pull request that raises the version.
2. `git tag v1.10.0 && git push origin v1.10.0` on `main`. The workflow makes the release and its package.
3. npm: the owner of the package adds this repository and `release.yml` as a trusted publisher on npmjs.com, once, and sets the repository variable `NPM_PUBLISH` to `yes`. From then on a tag publishes there too.
   Before the first 1.x release, keep the old one easy to ask for: `npm dist-tag add novus-design-kit@0.10.0 old`.
