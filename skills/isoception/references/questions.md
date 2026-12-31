# The questions

Good questions come after the quick look, so the options are real: "8.6 mm thick, 6.3 or 6.8 inch" and not "which size?". Put the answer you would choose first and mark it recommended. Say in a few words what each one gives them. Use their words, not this file's (`view`, `axis` and `mark` mean nothing to them).

Choose up to four, in this order. Drop the ones already answered. Each asks one thing: don't let "measurements or no words" and "should it move" share a question.

| # | ask | when | sets |
|---|---|---|---|
| 1 | **Which one?** The versions you found, with their sizes | more than one exists | the facts |
| 2 | **What should people notice?** Two or three things that are true of *this* product: its thinness, the camera bar, what's inside, where the ports are | always, unless they said | `about`, `view`, the accent |
| 3 | **What should it say?** Measurements · part names · both · no words | always, unless they said. Not for `exploded`, which has callouts, or `plain`, which has none | `labels` |
| 4 | **How should it open?** When you point at it · as the page scrolls · on a loop · it stays open | they want what's inside, on a web page. Ask it in place of the next one | `motion` |
| 5 | **Should it move?** Opens and shuts · stays half open · stays flat | it has a hinge. In place of 4 | `commands/fold.md` |
| 6 | **Where is it going?** Hero · card beside text · docs or manual · a file to download | the project doesn't show it | `frame`, `motion`, `out` |

What the answers mean:

- **Notice what's inside** → `exploded`, and read `commands/exploded.md`. Its callouts are built in. Anything else is `closed`.
- **When you point at it** → `live`: read `references/live.md`, which adds two packages, and say so in the option. **Scrolls** → `scroll`, **a loop** → `loop`, **stays open** → `none`.
- **Part names** → `labels: 'parts'`, except with `live`, where they appear as you point, so `none`.
- **No words** → read `commands/plain.md`.
- **Opens and shuts** → read `commands/fold.md`. It has no words, so say that in the option, and leave out question 3. If they want both words and a fold, draw it still, half open, or ask which matters more.
- **Any words, for a `.curve.ts`** → its own `labels`: sizes, names or both.
- **Hero** → 760 wide, moves, few words. **Card** → `frame: [460, 340]`, moves, one or two labels. **Docs** → still, both kinds of label. **File** → `.svg`.

A second round, only if it's needed:

- They named a feature with several parts: which one gets the accent?
- A size nobody publishes: "I have it" · "here's a link or photo" · "estimate it and mark it ≈" · "leave it out".
- They want the inside and there is no teardown: the usual insides, marked as estimates, or closed?

Never ask about colours, fonts, file names, frameworks or drawing technique. The project answers those, or you do.

Save the answers in `brief`, with `about` in the user's own words. `edit` reads them later.
