# Navigation

The menu answers one question: where do I go for this? It is a map of the work, not of the code behind it. It is the same on every
screen and for everyone, apart from rows a role may not open. The way back, tabs and links take a person the rest of the way, and their
rules are at the end of this page.

```html frame tall
<div class="s-app" data-rail="open">
  <nav class="s-nav" aria-label="Example menu">
    <div class="s-nav-head"><a class="s-logo" href="#" aria-label="novasample, dashboard"><svg class="s-logo-m" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15M13.5 10h3.5M13.5 14h3.5"/></svg><span class="s-logo-n"><b>nova</b>sample</span></a></div>
    <div class="s-nav-list">
      <ul class="s-navl"><li><a class="s-navlink" href="#"><span class="s-navlink-ic"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#dashboard"/></svg></span><span class="s-navlink-t">Dashboard</span></a></li></ul>
      <div class="s-navgroup"><span class="s-navhead" id="mx-1">Work</span>
        <ul class="s-navl" aria-labelledby="mx-1">
          <li><a class="s-navlink" href="#"><span class="s-navlink-ic"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#inbox"/></svg></span><span class="s-navlink-t">Requests</span><span class="s-badge-n">12</span></a></li>
        </ul></div>
      <div class="s-navgroup"><span class="s-navhead" id="mx-2">Spending</span>
        <ul class="s-navl" aria-labelledby="mx-2">
          <li class="s-navp"><button class="s-navlink" type="button" aria-expanded="true" aria-controls="mx-c1"><span class="s-navlink-ic"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chart-bar"/></svg></span><span class="s-navlink-t">Budgets</span><span class="s-badge-n">2</span><svg class="ico s-navlink-ch" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-down"/></svg></button>
            <ul class="s-navsub" id="mx-c1">
              <li><a class="s-navlink" href="#"><span class="s-navlink-t">Plans</span></a></li>
              <li><a class="s-navlink" href="#" aria-current="page"><span class="s-navlink-t">Overruns</span><span class="s-badge-n">2</span></a></li>
              <li><a class="s-navlink" href="#"><span class="s-navlink-t">Closing dates</span></a></li>
            </ul></li>
          <li class="s-navp"><button class="s-navlink" type="button" aria-expanded="false" aria-controls="mx-c2"><span class="s-navlink-ic"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#building"/></svg></span><span class="s-navlink-t">Suppliers</span><svg class="ico s-navlink-ch" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#chevron-down"/></svg></button>
            <ul class="s-navsub" id="mx-c2"><li><a class="s-navlink" href="#"><span class="s-navlink-t">Approved</span></a></li><li><a class="s-navlink" href="#"><span class="s-navlink-t">Contracts</span></a></li></ul></li>
        </ul></div>
    </div>
  </nav>
  <main class="s-main"><div class="s-view"><div class="s-pg-head"><div class="s-pg-head-main"><h1 class="s-h1">Overruns</h1></div></div></div></main>
</div>
```

Press Budgets and Suppliers to open and close them. The same markup, ready to copy, is in `templates/shell.html`.

## Its shape

**M1. Two levels, never three.** A row, or a row with children. Under that a page uses tabs, and under those a segmented control. A third
level in the menu cannot be drawn in 248 px or kept in anybody's head.

**M2. A row, a child or a tab: decide by how people think of it.** Ask in this order.

| Ask | Then it is |
|---|---|
| Is it the same list with a filter on, such as "Open" or "Mine"? | a tab or a filter, never in the menu |
| Is it another side of one thing, read in the same visit? | a tab |
| Is it a different thing, opened on its own, that belongs to a family? | a child |
| Does somebody open it first thing in the morning? | a row of its own |
| Is it used twice a year? | a child under set-up, or a section of Settings |
| Is it an act, such as "New request"? | a button on the page it belongs to |

**M3. A row with children only opens.** It is a button, not a link. Nobody has to guess whether pressing it goes somewhere, and the first
child is where its own page would have been. If the family needs a page of its own, that page is the first child, with its own name:
"Overview" only when it truly is one.

**M4. Two to seven children.** One child is not a family: make it the row. More than seven is two families, or one page with a list on it.

**M5. The order follows the work.** Dashboard first, with no group name above it. Then what people do every day, then the people and
things they do it for, then money and reports, then set-up at the end. Children go in the order the work passes through them, or by how
often they are used. The order of the alphabet is only for names people look up, such as countries.

**M6. Names are things, in the words people say.** One or two words, 18 characters at most, so nothing is cut short at 248 px. A noun:
"Requests", not "Manage requests". Not the name of a module, a team or a project. A child does not repeat its parent: Budgets, then
Plans, not "Budget plans". Every name appears once in the whole menu, and it is the title of the page it opens (C5).

| Not this | This |
|---|---|
| Request Management Module | Requests |
| RM-Ops Console | Requests |
| Master Data > Team Master | Organisation > Teams |
| Budgets > Budget Plans | Budgets > Plans |
| View reports | Reports |
| Misc, Others, General | put each where it belongs |

## Its looks

**M7. One row is filled: where the person is.** When a family is open, the child is filled and the parent is bold with its icon lit. When the
family is closed or the menu is folded, the parent is filled, because the child cannot be seen. Never two filled rows.

**M8. Every row of the first level has an icon, and no child has one.** The icon is for the folded menu and for finding a row by its shape.
Children line up under their parent's word, 44 px in. Two rows never share an icon, and no icon stands for a group's name.

**M9. A count is work that waits for this person.** Not how many there are. A closed family shows the sum of its children, an open one shows
none and the children show their own. Blue on the row you are on, red when some of it is late. Nothing is shown for zero, and more than
99 is "99+".

| | Size |
|---|---|
| Open | 248 px wide |
| Folded | 76 px |
| A row | 36 px tall, 44 px on touch, 2 px between rows |
| Between two groups | 16 px, and the group's name |
| The sign for a family | a chevron at the right end: right when closed, down when open |

## Its behaviour

**M10. The family of the page you are on is open when the page loads.** Others stay as the person left them, on this device. Opening one never
closes another, because people compare. Opening takes 180 ms and moves nothing above it.

**M11. Folded, it still says everything.** Pointing at an icon, or reaching it with the keyboard, shows its name at once. Pressing a family
opens a panel beside it with the family's name on top and its children under it. Escape, or a press anywhere else, closes the panel.
The choice to fold is kept on this device, and the menu never folds by itself on a wide window.

**M12. Below 1,100 px it is a drawer.** The menu button is the first thing in the header. The drawer comes from the left over a dimmed page,
at most 85% of the width, with a button to close it. It closes after a choice, on Escape and on a press outside. It is the same menu
with the same families, not a shorter one, and there is no second menu along the bottom.

**M13. It works without a mouse and without eyes.** It is a `nav` with a name, holding real lists. A row is a link, a family is a button with
`aria-expanded` and `aria-controls`. The row you are on has `aria-current="page"`. Tab goes through the rows, Enter and Space open.
Escape closes the panel and gives the focus back. It is never `role="menu"`, which promises a screen reader something else. The first
thing Tab reaches on the page is the link that jumps past it.

## Its limits

**M14. Five groups and fourteen rows, closed.** That fits a window 900 px tall without scrolling. A fifteenth row means one of the others is
a child, a tab or not needed. A new row takes a decision, and is written down.

**M15. What is not in the menu.** The person's own settings and sign out are in their menu in the header. Help, notices and search are in the
header. Other Novus products are behind the product switcher, and other workspaces in the person's menu (M25). Links to
other sites are on the page that needs them.

**M16. A role changes what is shown, not where it stands, and use changes nothing.** A menu row or a tab a person may not open is
left out. A family with no child left goes too. What stays keeps its order. Nothing moves because of what a person used last. No
menu reorders itself, and no act climbs out of More. People may arrange their own columns and views (U7). The product never does
it for them. An act a person may not use follows U13. Somebody who follows an old link to a closed page gets "Not allowed" with
who may open it, not a blank page. An address never changes when a screen moves in the menu.

## The header

**M25. Who and where are one button, at the right of the header.** The person's button shows their name, and under it the
workspace, or organisation, they work in. Where the window is too narrow for the words, it is their initials, and the scope line
names the workspace instead. Their menu opens with who they are and their role, then where they work: the workspace they are in,
ticked, with its role, country and money. A person in more than one workspace changes it there, in one press: up to four others,
the one used last first, each with their role in it. Past five, the last row is All workspaces, which opens the page that lists
them all with a search ([Choose a workspace](SIGN-IN.md), S10). The row being opened turns and cannot be pressed twice. Work that
is not saved asks first. The page that opens is the same screen in that workspace, or its list when a record of the old one was
open. The workspace is never a row of the menu, a third button in the header, or a dropdown inside the person's menu. The
[person menu](../COMPONENTS.md#person-menu) draws it.

Azure's Switch directory, the AWS account menu and SAP Fiori's user menu keep the organisation with the person, because who you
are and where you act go together, and a bank's staff switch rarely and on purpose. The tick, the role and the name in the header
keep anyone from working in the wrong one.

**M26. What the header opens behaves the same, and drops from the header.** The person's menu, the work tray and the product
switcher are panels of one kind. Each opens under its own button, which shows it is pressed. One is open at a time: opening
another closes the first. Each closes on Escape, on a press outside, on a second press of its button, and after a choice, and
the focus goes back to the button. On a phone, below 520 px, each drops from the header at the whole width, with a close button
in its head, and scrolls inside itself when it is taller than the screen. It is never a sheet from the foot of the screen: the
panel stays next to the button that opened it, and the header stays in sight. A sheet from the foot is for what the page opens
from its own lower half. Each opens at once with what it last read (V17).

`behaviour.mjs` opens each panel at 1440 and 390 px and checks that they stand in the same place, that one closes the other, and
that each gives the focus back.

## The other ways around

```html
<div class="s-pg-head"><div class="s-pg-head-main">
  <nav class="s-crumbs" aria-label="Back to"><ol><li><a href="#">Teams</a></li><li><a href="#">Field sales</a></li></ol></nav>
  <div class="s-h1-row"><h1 class="s-h1">Budget FS-2027</h1><span class="s-tag s-tag--good">Open</span></div>
</div>
<nav class="s-tabs" aria-label="Sections of Budget FS-2027">
  <ul class="s-tabs-list">
    <li class="s-tab-i"><a class="s-tab s-tab-on" href="#" aria-current="page"><span>Requests</span></a></li>
    <li class="s-tab-i"><a class="s-tab" href="#"><span>Approvals</span></a></li>
    <li class="s-tab-i"><a class="s-tab" href="#"><span>Overruns</span><span class="s-tab-n">2</span></a></li>
    <li class="s-tab-i"><a class="s-tab" href="#"><span>History</span></a></li>
  </ul>
</nav></div>
```

The budget is a part of a team, and the team is a row of the list Teams. Teams is a child of the family Organisation, which is not a page,
so it is not a step back.

**M17. The way back holds only pages that exist.** Each step is a link to a page, in the words of that page's title. A family is not a step,
because it only opens (M3). A tab, a filter and the page itself are not steps either: the title names the page. It shows where the page
stands, not the way the person came. A page in the menu has no way back.

**M18. Two steps, three at most, on one line.** A list in the menu, then a record, then a part of that record. A fourth step means the part
is a tab or a drawer of its record. It never wraps: a step wider than 320 px, or one that does not fit, is cut with three dots, and its
whole name stays in the markup for a screen reader. On a phone only the nearest step is left, with an arrow before it.

**M19. The way back returns to the list as it was left.** Its link carries the list's filters, order and page (U7), so it does what the
browser's Back would do. A drawer and a dialog have no way back: they close, with their button or with Escape.

**M20. Tabs that do not fit still show they are there.** Two to six tabs, in one row, each named as W2 says. The first tab holds
what most people come for. What people compare stands on one tab, never split across two. A segmented control shows the same rows
another way: table or chart, by day or by week, mine or all. Views that answer different questions are tabs. A page with tabs has
no segmented control in its head. One may stand on a section's title line.

On a narrow window the row scrolls sideways, the edge where more are hidden fades, and the open tab is scrolled into sight when the
page opens. `kit.js` does this. Never a second row and never a menu of more tabs. `check` finds more than six tabs, a second row,
and a segmented control in the head of a page with tabs.

**M21. A place to go is a link.** Every page, record and file a person can open is an `<a href>` with its own address. Then Ctrl and the
middle button open it in a new tab, its address can be copied, and Back returns. A row or a tile that opens something holds a link, and the
link is its name. A press on a `div`, a `span` or a cell is not a link. A button does something on this page and goes nowhere.

**M22. A new tab only to leave the product.** Inside the product a link opens where it is, never in a new tab by itself: people do that
with Ctrl when they want to. A link to another site, or to help from the middle of a task, opens a new tab. It ends with the `external`
icon and tells a screen reader so, and it has `rel="noopener"`. A link that downloads a file says what it gives: "Report, PDF, 240 KB".

```html
<a href="https://www.w3.org/WAI/standards-guidelines/wcag/" target="_blank" rel="noopener">The W3C's accessibility rules <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="/design/icons.svg#external"/></svg><span class="s-sr"> (opens a new tab)</span></a>
```

**M23. A link's words say where it goes.** The name of the page or the thing: "Field sales, North office", "Request rules". Never "here", "click
here", "more", "read more" or a bare address. The same words lead to the same place everywhere, and two places on one page never share
words.

**M24. A link in a sentence is underlined.** Colour alone does not say it is a link (Y4). In a table, the menu, tabs and the way back, the
place says it, so the line shows only when it is pointed at.

| Not this | This |
|---|---|
| Organisation > Teams > Field sales, on the team's own page | Teams |
| A way back on a page of the menu | none: the menu shows where you are |
| A way back to the list that forgets its filters | the list's address, with its filters |
| A `div` with a click that opens REQ-1051 | an `<a>` with the request's own address, and REQ-1051 as its words |
| A link to another page of the product with `target="_blank"` | a plain link |
| "For the rules, click here." | "See the request rules." |

## Set one up, step by step

1. Write down every screen on its own line. Beside each, write what somebody comes to do there, in their words.
2. Strike out the ones that are the same list with another filter, or another side of one thing. They are tabs (M2).
3. Put the rest in piles by the thing they are about. A pile of two to seven is a family. A pile of one is a row.
4. Name each pile with the word people already use for it. If it takes "and" to name it, it is two piles.
5. Put the piles in the order of the day (M5), and draw a group name over each run that shares a purpose.
6. Count: five groups, fourteen rows, seven children. Over that, go back to step 2.
7. Ask three people who do the work where they would go for five common tasks. If two of the three go wrong on one, rename or move it.

## Moving a product onto this menu

- Keep every address. Only the place in the menu changes (M16).
- Move all of it in one release. A menu that changes a little every month is learned again every month.
- Say it once, in the product, on the day: what moved and where it is now.
- A product has one menu. No second one along the top, inside a page, or for "admin".
