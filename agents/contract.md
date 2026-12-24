# Screens and documents: the Novus design system {{version}}

Every screen, text, icon and document a person sees follows the Novus design system. {{files}}

**Look it up. Do not remember it.** You have seen many design systems and an older Novus one (Carlito, `btn`, `card`, `modal`). None of them is this one.
A class, token, icon or rule that the commands below do not give does not exist.

```text
npx novus-design-kit find <words>      what is there, also by other names: modal, badge, snackbar
npx novus-design-kit show <name>       the markup of a component, a rule (C2), a token, a whole page (list)
npx novus-design-kit add <page> <file> a finished page to start from
npx novus-design-kit check <paths>     what is wrong, and what to write instead
npx novus-design-kit look <page>       pictures in both themes at both widths, and what only a browser sees
```

`npx` does not find it? `npm install {{address}}`. Never take it from npm without a version: that is the old design.

Work in this order:

1. Say which kind of page it is: `dashboard`, `list`, `record`, `form`, `settings`, `decision` or `sign-in`. `add` it, as `.html`, `.tsx`, `.vue` or `.svelte`: it writes the kind in `data-page`. Do not start from an empty file. Take out
   the menu rows, links and sections this product does not have, and put in its own name. Keep "Sign out": `add signed-out` gives the page it opens.
2. `show` each component before you use it, with `--jsx` in React. It shows a class (`s-sel`), a guide (`charts`) and a script (`charts.js`) too. Copy its markup as it is. Change the words, the values and the rows.
3. `check` every file you changed, and fix it until nothing is found. Do not silence it with `novus-ok` unless the person agrees.
4. Build its states too: `show loading`, `empty`, `no-match`, `error`, `not-allowed`.
5. `look` at each page, and open the pictures it makes. Fix what touches, is cut or reads badly. It also says what is over the page's budget: cut that in the order of R5. If you cannot, say so in your answer.

Always:

- Colours, sizes, gaps, paddings, corners, shadows and layers are `var(--...)` tokens. No literals, and no `style` on an element, except a `--value` a component asks for, such as `--f:62`.
- One solid button on a page, a dialog or a drawer. The others carry `s-btn3`.
- A page holds what its kind allows (R2). Every feature stays in the product, and most are one press away (R4).
- One `h1`. One row of tabs. Two levels in the menu. No section inside a section.
- Space separates things. A component has no outer margin: its parent sets the gap with `s-stack`, `s-cluster`, `s-form` or `s-group`.
- Green, amber and red only say a state. Violet only marks a model's work.
- Words are short and plain, in sentence case. No paragraph under a title: at most one line of 12 words where the title is not enough. No long dash, curly quote, arrow, emoji, "please", "successfully" or "Oops".
- A button says its verb: "Approve request", not "Submit" or "OK".
- Nothing is loaded from another host.

Never:

- add what nobody asked for: a figure, a chart, a tip, a second button, a banner;
- write a component that does the same as one in the kit, or restyle one from a screen. A part only this product has carries the product's own prefix, never `s-` (T6);
- invent a number, a customer, a law or a feature. Use the product's own data, or say what is missing;
- mix this with version 0.x on one screen.

Something is missing? Put it together from what is there. If that does not do it, say so and ask. Do not quietly make one.
