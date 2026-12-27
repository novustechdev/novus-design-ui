# Sign-in and its cover

The first screen of every product, and the one an unfamiliar person trusts or does not. It has one job: let the right person in, quickly.

<!-- show: screen sign-in sign-in-mistake sign-in-code choose signed-out -->

Source: `templates/signin.html` for the page, `templates/signin/` for each card, `covers/` for the moving art, `patterns.css` for the look.

## The page

**S1. Two sides.** The cover on the left, the card on the right at 44% of the width, between 416 and 704 px. Below 860 px the cover becomes a
navy band 72 px tall with the product's name in it, and nothing moves. The card is the same at every width, 384 px at most.

**S2. The cover holds five things and no more.**

| What | Where | How much |
|---|---|---|
| The product's mark and name | top left | once |
| The art | behind everything | one of the four covers |
| A headline | bottom left | what the product does, in verbs: at most five words, two lines |
| A caption | under it | one sentence, at most 60 characters |
| The pause button | bottom right | an icon, with its name for a screen reader |

"Ask, approve, track, report." and "Every request, decided in one place." is the pattern: what people do here, then
for what. No customer's logo, no photograph, no number of users, no version, no slogan that would fit any product.

## The cover that moves

**S3. The art says what the product does.** Pick the cover that is closest, and keep it: it becomes how people recognise the product.

<!-- show: covers -->

| Cover | It shows | For a product that |
|---|---|---|
| `flow` | streams that cross at points where something is decided | decides or watches: requests, alerts, messages |
| `hub` | one place that many things reach | connects: services, devices, partners, sites |
| `grid` | cells that light up in turn | keeps and finds: documents, search, records |
| `match` | two lists paired off line by line | compares: records, stock counts, checks |

The product's own mark stands very large and very quiet behind the art (`s-hero-art`). A mark made of closed shapes is drawn thinner with
`--art-w`, so it stays behind.

A fifth cover needs a fifth idea. Draw it from the same five parts, in an 800 by 900 box: a track, a light on a track, a node, a ring,
a tile. Keep the lower left quiet, because the words stand there. The art fades there by itself.

**S4. The movement is slow and never in step.** It should be noticed only when somebody waits.

| Part | What it does | How long |
|---|---|---|
| Track | a still line, 1.25 px | it does not move |
| Light | a short piece of light travels along the track | 9 to 14 seconds, at an even speed |
| Ring | leaves a node, grows and fades | 5 to 8 seconds |
| Tile | lights up and goes out | 9 seconds |
| Glow | two soft patches drift | 22 seconds |
| Arriving | the art fades in over 1.2 s, the words rise 6 px in 0.6 s | once |

- Every part has a different time and starts part of the way through (`--t`, and `--d` below zero), so nothing beats together and nothing
  starts from empty.
- At most seven lights and fourteen nodes. More looks busy and makes a laptop warm.
- Only what is cheap to draw moves: position along a line, opacity, scale. No blur that moves, no canvas, no video, no library.
- One colour, the menu's light blue at low strength on navy. No rainbow, no particles, nothing that spins, bounces or follows the pointer.

**S5. It can be stopped, and it stops by itself.** Movement that starts alone, lasts more than five seconds and stands beside other content
needs a way to pause it. That is WCAG 2.2.2, level A, and decoration is not excused. So:

- the pause button is always there, works from the keyboard, and its answer is kept on that device;
- every part runs a fixed number of times (`--loops`), chosen so that all of them rest together, after about a minute and a half.
  A sign-in page is often left open all day. Parts that stop one by one look stuck;
- once it rests, the button offers to play it once more;
- a device that asks for less motion gets a still picture of the same art, with no button;
- nothing moves on the card side, ever.

## The card

**S6. One order.** The title, "Sign in". One line that says which account. A message, if there is one. The organisation's own sign-on. A line that
says "or use a password". Username. Password. The button. "Forgot your password?". At the foot, who makes it, help and privacy. The theme
button is in the card's top right corner, the only control that is not about signing in.

**S7. One solid button.** Where both ways in are offered, the organisation's sign-on is solid and the password's button is tinted, because the
sign-on is safer and most people should use it. Where only a password is offered, its button is the solid one. Where only the sign-on is
offered, there are no fields at all: the card is a title and a button.

**S8. The fields do not get in the way.**

- It is a real form with real labels, so Enter works and a password manager fills it.
- `autocomplete="username"`, `"current-password"`, `"new-password"`, `"one-time-code"`. With passkeys: `"username webauthn"`.
- Pasting always works. Stopping it breaks password managers and WCAG 3.3.8.
- The password has a button to show it, and says when Caps Lock is on.
- A code is one field, not six boxes, so a phone can fill it and a person can paste it.
- The button is never greyed out. While it works it says "Signing in".
- No puzzle, no picture test, no question to remember. If robots are a problem, slow them down on the server.

**S9. What it says when something is wrong.** These words, in every product.

| What happened | It says | Then |
|---|---|---|
| Wrong username or password | The username or password is not right. Try again, or reset your password. | the username stays, the password is emptied and has the focus |
| Empty field | Enter your username. / Enter your password. | under that field |
| Wrong code | That code is not right. Codes change every 30 seconds. | the field is emptied and has the focus |
| Too many tries | Too many tries. Wait 15 minutes, or ask your administrator. | the time is the real one |
| Account switched off | This account is switched off. Ask your administrator. | only after the right password |
| No right to this product | Your account works, but it has no access to novasample. Ask your administrator. | after sign-in |
| The sign-on does not answer | Sign-on is not answering. Try again in a few minutes. | with a reference, and the password way if there is one |
| Session ended | Nothing happened for 15 minutes, so you were signed out. | back to where they were after signing in |

The message stands between the line under the title and the first field, and is read out (`role="alert"`). It never says which of the two
was wrong, or that an account exists.

## The pages around it

**S10. The whole set is one design.** Each is the same page with another card.

| Page | Title | Holds |
|---|---|---|
| Code | Enter your code | where the code comes from, one field, "Use another way" |
| Forgot | Reset your password | one field, then always: "If that account exists, we sent a link to its email." |
| New password | Choose a new password | the rule before the field ("At least 12 characters"), the field with Show. Not twice |
| First time | Set up your account | one step to a card, "1 of 3" |
| Choose a workspace | Choose a workspace | for a person in more than one organisation: one row each in `s-signin-list`, with the workspace's mark, what the person is there, and the one used last first; the whole row is the press |
| Signed out | Signed out | why, if they did not ask for it, and one button |

**S11. A session ends politely.** Two minutes before, a dialog says "You will be signed out in 2 minutes", with "Stay signed in" as its button.
What was not saved is kept for an hour. After signing in, the person is back at the same address, with the same filters. Signing out in one
tab signs out all of them.

## How it is built

**S12. It is light.** No picture file, no script library, no font from another host. A cover is under 4 KB. The page can be read and the form
used within a second on an office network, and before any script has run.

**S13. The identity provider draws the same page.** For Keycloak, the product's theme uses the same `tokens.css`, `components.css`,
`patterns.css`, mark and cover. It is set on the product's client and never on the whole realm, because other products share it.
[In your framework](FRAMEWORKS.md) says how the files are put in place.

| Keycloak page | Card |
|---|---|
| `login.ftl` | Sign in |
| `login-otp.ftl` | Enter your code |
| `login-reset-password.ftl` | Reset your password |
| `login-update-password.ftl` | Choose a new password |
| `select-authenticator.ftl` | Choose how to sign in |
| `info.ftl`, `error.ftl`, `logout-confirm.ftl` | the message, and one button |

**S14. Never on this page.** A test username or password, the name of the environment in a live product, "Welcome back", a tour, a
newsletter, a sentence that sells, a choice of language hidden in an icon without its name, a link that opens the product without
signing in.

## Before it goes out

- [ ] Sign in with a password manager, with the keyboard only, and with a screen reader.
- [ ] Press pause, load the page again: it is still paused.
- [ ] Turn on "reduce motion" on the device: a still picture, and no button.
- [ ] Leave it open for two minutes: it has come to rest.
- [ ] Try it at 390 px, in the dark theme, and with the text doubled in size.
- [ ] Try a wrong password, an empty form, a wrong code and a locked account, and read each message aloud.
- [ ] Turn scripts off: the form still works.
