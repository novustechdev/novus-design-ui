# Contributing

`main` holds version 1.x, the Novus design system. The branch [`0.x`](https://github.com/novustechdev/novus-design-ui/tree/0.x) holds the design before it, and takes repairs only.

1. Branch from `main`. Nobody commits to `main` directly. Repairs to the old design branch from `0.x` and go back to `0.x`.
2. Change the source, never what is made from it: `pages/`, `site/`, `design.json`, `tokens.json`, `kit.css`, `platform/` and `llms.txt` come from `npm run build`.
3. `npm run build && npm run check && npm test`. Then look at it: both themes, 1440 and 390 px.
4. Add a line to `CHANGELOG.md`, and raise the version in `package.json`, `tokens.css` and `kit.js` if it will be released.
5. Open a pull request. Say which rule it follows or changes, with a picture in both themes.

What is a change to the kit and what stays in a product, and what a version number means: [Versions and changes](guides/GOVERNANCE.md).

**This repository is public.** No customer's name, logo or photograph, no real data, no password, no inside address.

## Release

1. Merge the pull request that raises the version.
2. `git tag v1.4.1 && git push origin v1.4.1` on `main`. The workflow makes the release and its package.
3. npm: the owner of the package adds this repository and `release.yml` as a trusted publisher on npmjs.com, once, and sets the repository variable `NPM_PUBLISH` to `yes`. From then on a tag publishes there too.
   Before the first 1.x release, keep the old one easy to ask for: `npm dist-tag add novus-design-kit@0.10.0 old`.
