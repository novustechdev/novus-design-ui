# In your framework

The kit is stylesheets, icons and markup. Any framework can show it. The package is `novus-design-kit`, and this design is version 1. Nothing is loaded from another host.

```text
npm install https://github.com/novustechdev/novus-design-ui/releases/download/v1.10.0/novus-design-kit-1.10.0.tgz
```

On npm the name `novus-design-kit` still gives 0.x, the old design, until version 1 is published there. Until then take the address above. Afterwards `npm install novus-design-kit@1` is the same.

## Plain HTML, or any server that writes pages

```text
npx novus-design-kit init --to public/design
npx novus-design-kit add list public/requests.html
npx novus-design-kit look public/requests.html
```

`init` copies the files, and `add` writes a finished page that loads them: `kit.css` for the look and `kit.min.js` for the behaviour of the menu, dialogs,
tabs, dates, dropdowns and the rest, one file each (N2).

## Vite, Next.js, Nuxt, SvelteKit, Angular

Import the look once, at the root of the app, before your own stylesheet. The bundler brings the fonts along.

```text
import "novus-design-kit/kit.css";
import "./app.css";
```

`init` sees the bundler and then copies only the icons and the behaviour. `add list src/Requests.tsx` writes a finished page as JSX, and `show field --jsx` shows one part. `.vue` and `.svelte` work too.

Next.js: in `app/layout.tsx`. Nuxt: in `css` of `nuxt.config.ts`. Angular: in `styles` of `angular.json`.

The icons are one file that the browser must be able to fetch: `public/design/icons.svg`. `init` puts it there.

Set the theme before the first paint, in the `<head>`, so a page never flashes in the wrong one:

```text
<script>
(function(d,s){try{var t=s.getItem("novus.theme"),e=s.getItem("novus.edges");if(t)d.setAttribute("data-theme",t);if(e)d.setAttribute("data-edges",e)}catch(x){}}(document.documentElement,localStorage));
</script>
```

**A component wraps the kit's markup.** Its props are words, values and a variant. Never a colour, a size, a class or a style.

```text
type Kind = "main" | "other" | "danger";

export function Button({ kind = "other", busy, children, ...rest }: { kind?: Kind; busy?: boolean } & React.ComponentProps<"button">) {
  const look = { main: "s-btn", other: "s-btn s-btn3", danger: "s-btn s-btn--danger" }[kind];
  return <button type="button" className={look} aria-busy={busy || undefined} {...rest}>{children}</button>;
}

export function Icon({ name }: { name: string }) {
  return <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><use href={`/design/icons.svg#${name}`} /></svg>;
}

export function Field({ label, hint, error, width = "m", ...input }: { label: string; hint?: string; error?: string; width?: "s" | "m" | "l" } & React.ComponentProps<"input">) {
  const id = React.useId();
  return (
    <div className={`s-field s-w-${width}${error ? " s-field--error" : ""}`}>
      <div className="s-field-q"><label htmlFor={id}>{label}</label>{hint && <p className="s-hint" id={id + "h"}>{hint}</p>}</div>
      <input className="s-input" id={id} aria-invalid={!!error || undefined} aria-describedby={[hint && id + "h", error && id + "e"].filter(Boolean).join(" ") || undefined} {...input} />
      {error && <p className="s-field__error" id={id + "e"}>{error}</p>}
    </div>
  );
}
```

`kit.js` works on the whole document and can run beside a framework for the parts that hold no data: menus, the folded menu, tips, dialogs. For tabs, dates and choices, let the framework hold the value and set the same classes and `aria-`
attributes. `kit.js` is short and shows what each one does; `kit.min.js` is the same, smaller. Load it once, from `public/`, in the head with `defer`:
`<script src="/design/kit.min.js" defer></script>`.

- A date it picks or tidies is told as an `input` event, so `onChange` in React and `v-model` in Vue hear it.
- A dropdown stays a `select`: render `<select className="s-select" value={team} onChange={...}>` as usual. `kit.js` draws its field and list
  beside it, shows the value the framework sets, and tells a choice with `input` and `change`. A select the framework renders later, or takes away,
  is drawn or taken away with it. `data-native` keeps the browser's own.
- A combobox picks with `input` and `change` too, and puts the answer's `data-value` on the field. A component that fetches its answers puts
  `data-filter="none"` on `s-combo` and renders the rows; one that wants to do all of it itself puts `data-own`.
- `NovusKit.wait("Loading the requests")` and `NovusKit.wait(false)` show and take away the loading bar, at the times of V11, so a component does not
  need its own timer.
- In another language, give `kit.js` its words once with `NovusKit.words({...})`, from the same file as the product's own (W15). It writes dates and
  numbers in the language of `<html lang>`, and reads it again each time, so a product that changes the language changes `lang` (W16).
  `NovusKit.number()` and `NovusKit.amount()` write the product's own figures the same way.
- `tables.js` is for a product without a framework. In one, the component keeps the hidden columns, the widths and the place of an edge for the person,
  and renders the same classes and `aria-` attributes: `s-colsize` and `s-beside-sep` with `role="separator"`, `s-expand-b` with `aria-expanded`.
  With `tables.js`, a cell edited in place sends `novus:edit` with `detail.value`, `detail.before` and `detail.wait(promise)`.
- The colour picker's check is `NovusColour.accent(hex)` and `NovusColour.label(hex)` from `colour.js`, the same the `theme` command runs. Each
  gives `problems`, a list of words, empty when the colour may be used.
- It sets up the menu when the page appears. If your own code holds the menu instead, begin with `data-rail="closed"` under 1100 px, or a phone starts with the menu open.

## Tailwind 4

The theme takes away Tailwind's own colours and sizes and gives it the kit's, so a class can only give a value that exists.

```text
@layer theme, base, kit, components, utilities;
@import "tailwindcss";
@import "novus-design-kit/kit.css" layer(kit);
@import "novus-design-kit/platform/tailwind.css";
```

`gap-peer`, `p-section`, `bg-surface`, `text-ink-secondary`, `rounded-lg`. No `m-` on a component (L2). The components stay classes: `s-btn`, not twenty utilities.

## Blazor, Razor

Put the files in `wwwroot/design` with `init --to wwwroot/design`, and load them in `App.razor`. A component wraps the markup as above. `kit.js` listens on the document, so what Blazor renders later works too. `NovusDesignBlazor` is the 0.x
package and has the old look.

## Keycloak

A theme is a page of this kit: `add sign-in`, then move its parts into `login/template.ftl` and `login.ftl`, and serve the files from the theme's `resources/`. Keep Keycloak's names for the fields. [The sign-in guide](SIGN-IN.md) says what
each page needs.

## Phones

The same roles, as files for the phone's own tools. The look of a control is the phone's, in our colours, spaces and words.

| For | Copy from the package |
|---|---|
| Android, Compose | `platform/NovusTokens.kt` |
| iPhone and iPad, SwiftUI | `platform/NovusTokens.swift` |
| Flutter | `platform/novus_tokens.dart` |
| React Native, or any script | `platform/tokens.ts` |

- Material's roles: `primary` is `accent`, `onPrimary` is `textOnAccent`, `surface` is `surface`, `background` is `bg`, `outlineVariant` is `border`, `error` is `danger`. Turn the phone's own wallpaper colours off.
- The bar at the bottom holds three to five places. The rest of the menu is in "More". The way back is the phone's.
- 44 points on an iPhone, 48 dp on Android. The text follows the size the person has set.
- Geist is served with the app, from `fonts/ttf/`.

## Figma and other design tools

`tokens.json` follows the Design Tokens format. Import it with a tokens plugin: each colour has its light value, and its dark one under `dev.novustech.dark`. The page on this site is the truth. A picture in a design file is not.

## Without Node in the product

A product in Java, PHP, .NET or Python needs the files, not the package. This copies them, and is run again for a new version:

```text
npx -y https://github.com/novustechdev/novus-design-ui/releases/download/v1.10.0/novus-design-kit-1.10.0.tgz init --to public/design
```
