# edit: change a figure

Change the smallest thing that does it. Everything the user didn't mention stays as it was.

An illustration, whose source is not a `.figure`, `.fold` or `.curve` file, is changed by `<skill>/illustrations/index.md`.

1. **Find it.** Look for `*.figure.ts`, `*.fold.ts` and `*.curve.ts` in the project, or follow the first line of the component, which names its source. More than one and it isn't clear which: ask. Never edit the generated component; the next render would undo it.
2. **Read all of it**, the brief included. It says what the user already chose.
3. **Turn the request into a field.**

| they say | change |
|---|---|
| "make it blue", "use our colour" | the accent: see "Changing the accent" below |
| "remove the accent", "no green" | a grey for the accent: see "Changing the accent" below. The words and lines stay: that is `plain.md` |
| "highlight the camera" | `tone: 'accent'` on that part and off the old one, and `brief.about` |
| "no callouts", "take the words off" | go to `plain.md` |
| "just the measurements", "too many labels" | `brief.labels`, or `label: false` on a part |
| "make it static", "stop it moving" | `brief.motion: 'none'`. One that folds: the same words in `fold.md` |
| "slower", "open it on scroll" | `brief.motion`: see "Changing how it moves" below |
| "open it on hover", "show the names when I point" | `motion: 'live'`: see "Changing how it moves" below |
| "make it interactive", "the keys go down on hover", "let me turn the knob" | go to `touch.md` |
| "make the keys click", "add sound" | go to `audio.md` |
| "make it fold", "open and close it", or any change to a `.fold.ts` | go to `fold.md` |
| "use the angle in this photo", "add the band", or any change to a `.curve.ts` | go to `curve.md` |
| "add a home screen", "put our app on it", "show it with a charger" | `space: true`, then a component of your own: `references/scene.md` |
| "add a widget to the screen", "make the light blink" | go to `animate.md` |
| "only on this page", "when I click the battery", "without the labels here" | nothing in the figure: use its parts on that page (`references/figure.md`, "The component") |
| "open it up", "show the inside" | go to `exploded.md` |
| "the port is on the wrong side", "wider", "146 mm, not 148" | the part, **and its fact**: go to `measure.md` |
| "add the letters on the keys", "the keys look like blocks" | `text` marks with `fine: true`, each one read off a photo, and `taper` on the caps |
| "add the speaker holes" | a new part or mark, placed from a source: `references/research.md` |
| "more detail", "it looks plain" | marks on blank faces, then small real parts. No invented ones |
| "simpler" | drop the smallest parts first, never the ones that make it recognisable |

4. **Ask only if two readings give different drawings.** "Make it bigger" is the frame or the product: one question, with both as options.
5. **Render and look**, then run it again without `--preview` to rewrite the component. It goes to `isoception/figures/`, or to `out` if the figure has one: check that this is the file their pages import.

Try an answer before saving it: `--view exploded --labels parts --motion none` override the file for one run.

A component drawn before figures had parts is one block of SVG in a `<div>`. Drawing it again splits it. Its name and `className` still work, but the class now lands on the `<svg>`, which fills its container, and parts need names. Say so before you do it, and look at every page that uses it.

End with what changed in one line. If the change broke agreement with a source, say so.

## Changing the accent

A site can set one accent for every figure, and it wins over the figure's own. Look before you change anything: search the project's CSS and layout files, not the generated components, for `--iso-accent`.

- **Not there:** change `accent` in the figure file, as `[light, dark]`. Don't ask.
- **There:** unless they already said which, ask one question: **this figure, or the whole site?** If `--iso-accent` points at another variable, follow it to where the colour is written, and say what else uses it (buttons, focus rings).
  - **This figure:** set `accent` and `ownAccent: true`, then render.
  - **The whole site:** change the colour where it is written, light and dark. Figures follow without a new render, except any with `ownAccent: true`: name those.

**No accent at all:** set `accent: ['#878b96', '#7c808b']`, the grey of the outlines, so the part it was on looks like the rest. If the site has an `--iso-accent`, that still wins: ask the same question. For this figure only, a `.figure.ts` takes `ownAccent: true`, and a `.fold.ts` or a `.curve.ts` has no such field, so set `style={{ '--iso-accent': 'var(--_edge)' }}` on its component where the page uses it.

Given one colour, choose a lighter shade of it for dark mode and say so. Then look at a page that shows the figure, not only the preview: the preview doesn't load the site's CSS.

## Changing how it moves

This is how the device itself moves. Something moving on it, such as a widget on its screen, is `animate.md`.

One field, `brief.motion`. Pick by where the figure sits and what the reader is doing there.

| motion | what happens | good for |
|---|---|---|
| `none` | nothing moves | docs, print, a page with many figures |
| `loop` | closed: the dimensions draw in one after another. Exploded: it closes and opens again | a hero, a card |
| `scroll` | exploded: it opens as it comes up the page, and closes on the way back. Closed: the dimensions fade in | a long page, one figure per section |
| `live` | it opens under the pointer and shows each callout: read `references/live.md` | a figure worth exploring |
| `touch` | it stays shut and can be used: each key goes down by itself, and a knob turns. Go to `touch.md` | a keyboard, a remote, a mixer |

1. **They named one** ("make it open on scroll"): set it. Otherwise ask one question with the ones that suit the device, the best fit for the page first.
2. **Keep the callouts.** An exploded figure that has them needs `labels: 'none'` with `live`, which shows them itself, and `labels: 'parts'` with `none`, `loop` and `scroll`. Going from one to the other, change both. A `plain` one stays `none`, and can't be `live`.
3. **Check it has something to move.** Opening needs `view: 'exploded'` and parts with a `lift`: if it has none, do `exploded.md` first. A closed figure needs `labels: 'dimensions'`, or marks that move. `touch` needs keys or a knob.
4. **Speed.** `loop` is the length in seconds, 8 by default and rarely under 6: people read the labels while it rests. `scroll` has no speed, the reader sets it.
5. **Look at it moving.** For `scroll`, use the page it goes on, scrolled slowly past: the preview is often too short to scroll.

One moving thing on a screen is enough. If the page already has a figure that loops, suggest `scroll` or `none` for this one.

`none`, `loop` and `scroll` are CSS only, so the component needs no JavaScript and no packages. `live` needs two, and so does `touch` when there is a knob. With reduced motion set, `loop` and `scroll` show the finished drawing, and so does `scroll` in a browser without scroll-driven animation.
