---
name: novus-design
description: Use before writing or changing anything a person sees in a Novus product - a page, a component, a form, a table, a menu, a sign-in page, a chart, an icon, button or error text, styles, or a PDF, Word file, slide deck or email. Gives the real markup, classes, tokens and rules of the Novus design system, and the command that checks the result.
---

# Build with the Novus design system {{version}}

The contract is in `CLAUDE.md`, between the novus-design-kit marks. This is how to carry it out.

## A new page

1. `npx novus-design-kit list pages`, then choose by what the person does there:

   | They | Page |
   |---|---|
   | look for something, or work down a pile | `list` |
   | read one thing and act on it | `record` |
   | decide yes or no on somebody else's work | `decision` |
   | enter or change something | `form` |
   | switch how the product behaves | `settings` |
   | see whether today is normal | `dashboard` |
   | sign in | `sign-in` |

2. `npx novus-design-kit add list public/requests.html`, or `src/Requests.tsx`, `.vue`, `.svelte`. It writes the kind in `data-page` (R1). In a framework, move the shell into a component of its own, once, and split the rest at the kit's own classes.
3. Write the one sentence the page answers. Take out every part that does not help it. A page holds what its kind allows (R2), and the rest stays one press away (R4).
4. Put in the real words and rows. Then the states: `show loading`, `show empty`, `show no-match`, `show error`, `show not-allowed`.

## A change to a page

Read the page first. Find which zone the change belongs to (`show P1`). Change that and nothing else. If the page breaks a rule already, say so and ask before you tidy it.

## A part

`find` it by any name, `show` it, copy it. In React, Vue or Svelte the component takes words, values and a variant as its props, never a colour or a size.
Keep the `aria-` attributes: they are part of the component.

## Words

`show W2` has the lengths. `show W9` has the characters. Read each sentence aloud once. If a colleague would not say it, write what they would say.

## A document

`npx novus-design-kit add report docs/report.html`, or `slides`, `letter`, `one-page`, `email`. Then `npx novus-design-kit pdf docs/report.html`, which stops when something does not fit. `novus.docx`, `novus.pptx` and `novus.xlsx` are
files to fill in. The rules are D1 and on.

## Before you say it is done

- `npx novus-design-kit check <every file you changed>` finds nothing.
- `npx novus-design-kit look <each page>` finds nothing, and you opened its pictures, or you say that you did not. What it finds over the page's budget is cut in the order of R5.
- You can point at the one solid button, the one title, and the state of the thing.
- Your answer names what you could not check, and anything you left out or made up as a placeholder.
