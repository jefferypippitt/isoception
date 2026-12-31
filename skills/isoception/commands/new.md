# new: draw a product

Four steps: a quick look, the questions, the research, the drawing. Ask once, not all the way through.

First pick how it is drawn: `SKILL.md`, "Pick how it is drawn". If it folds, read `commands/fold.md` now. If it isn't made of boxes, or they want the angle in a photo, read `commands/curve.md`. Each changes what to ask and how to draw it, and has its own examples.

## 1. A quick look, before asking anything

- **The product.** If the user hasn't named one, ask for that alone, and whether they have a URL, PDF or photo of it.
- **The web.** One or two searches to learn which versions and sizes exist, and whether the maker publishes a drawing. Open any URL the user gave first.
- **The project.** Find the accent (light and dark), the font, where components live, and whether it uses React and TypeScript. Never ask for what the code can tell you.

## 2. The questions

Read `references/questions.md`, then ask **one round of up to four**. Use your question tool if you have one, otherwise a short numbered list. Skip every question the request, the project or the quick look already answered. If the user says to just make it, take the recommended answers and say which.

**An answer about something else is not an answer.** If they were asked what it should say and wrote about how it moves, do what they wrote, and ask the first question again. Don't fill in your own recommendation. Only "you choose", or silence on all of it, means take the recommended one.

A second round is only for that, or for something an answer opened up, such as which feature. Never a third.

## 3. The research

Follow `references/research.md`. Then show the user what you will draw, in a few lines, and go on without waiting:

> **Acme One**, closed, 3 dimensions, accent on the camera bar.
> 150 × 72 × 8.5 mm (acme.example/specs) · camera bar ≈ 11.5 mm, from the side photo

Stop and ask only if the overall size can't be found, or two good sources disagree by more than 1 mm.

## 4. The drawing

1. Read `references/figure.md`, and the example closest to the product: `phone` (comes apart), `phone-front` (closed, to draw on: `references/scene.md`), `phone-weather` (a small widget made of marks), `laptop` (a screen that stands up). If it comes apart, read `commands/exploded.md` too: that comes with callouts.
2. Save the figure at `components/isoception/lib/figures/<name>.figure.ts` (`SKILL.md`, "Where files go"). The component goes to `components/isoception/figures/<name>.tsx` by itself, and the first run puts the types in `lib/define-figure.ts`. For a project whose pages aren't TypeScript, end `out` in `.jsx`: the source stays `.figure.ts`.
3. Leave screens plain, unless they asked for something on them. Build outside in: the body, then the parts that make it recognisable from across a room, then the small things (buttons, ports, screws, seams). Name the parts someone would restyle or click: each becomes a component (`references/figure.md`, "The component").
4. Check and look:

```bash
node <skill>/scripts/figure.ts components/isoception/lib/figures/acme-one.figure.ts --preview <temp folder>/acme-one.html
```

Fix every error and warning, then compare it with a photo of the product: `references/check.md` has the script for that. Go again when:

- something in `references/check.md` isn't right. Do it now: these are what people send a figure back for
- someone who owns one wouldn't recognise it
- a part is the wrong shape, on the wrong side, or missing
- a large face other than a screen is blank, or a leader crosses the part the figure is about
- the accent isn't the first thing you see
- the part it is about has no size on it, when they asked for measurements: give it a `callout`

5. Write the component by running it without `--preview`, and put it on the page if they asked for that. Run the project's type check. If the figure is `live`, `references/live.md` says what to install. Then look at the page itself, on a desktop and at 390 px wide. Words cut off or too small there: hide them (`references/figure.md`).

End with: what it shows, how many numbers are official, reported and estimated, which estimates are worth checking, the parts they can use on their own, and the file paths. Mention `/isoception edit` once.
