# fold: it opens and shuts

For a device with a hinge: a phone whose screen bends, a flip phone, a laptop. One half lies still and the other turns over it, at any angle, in a loop. It says nothing: no names, no sizes.

The parts in a `.figure.ts` are straight boxes and can't tilt, so this has its own file, `<name>.fold.ts`, and its own script. Everything in `SKILL.md` still holds, above all where the numbers come from.

- **A device that isn't drawn yet:** follow `new.md` with this file. How it moves and what it says are answered, so ask only what is left: which one, and which part to notice if it isn't the hinge.
- **A figure that exists:** its facts are good, its parts are not. Copy the facts, then write the two halves. If a page still uses the first one, keep both.
- **It can't fold:** say so, and offer `exploded`. One that folds in three, or all the way round to its back, can't be drawn with this: say that too.

## 1. What to look for

Besides the usual sizes, from the maker's drawing if there is one:

- the width **open** and **shut**, and both thicknesses. Shut is a little more than two halves: that is the gap
- **what is on all four big faces.** Two screens mean two front cameras. Go through them one by one
- **the hinge as it looks from the front, from the end, and from the back when shut.** On a screen that bends it is usually a small piece on the border at each end, not a line across the screen
- how the hinge moves. Case makers' drawings sometimes give the place of the edge at every 10°: that goes in `path`. Without it, leave `path` out
- which way round it is: which end has the port, and which half has the cameras

## 2. The file

Read the example closest to it first: `examples/flip-phone.fold.ts` (a screen that bends, a small one outside) or `examples/laptop.fold.ts` (a stiff lid). Save yours as `components/isoception/lib/figures/<name>.fold.ts`, with `import { defineFold } from '../fold'`.

**The half that lies still is the one towards you.** Sit in front of the open device with the hinge running left to right:

| | |
|---|---|
| `u` | away from the hinge, on both halves |
| `v` | along the hinge, from your left to your right. The right end is the one you can see |
| `w` | from the outside to the inside, so 0 is the back |

| key | |
|---|---|
| `length` | along the hinge |
| `still`, `turning` | the two halves: `to` (how far it reaches from the hinge), `thick`, `r`, and `from` if it starts further out |
| …`inside`, `outside` | marks at `[u, v]` |
| …`end`, `edge` | marks on the right end at `[u, w]`, and on the free edge at `[v, w]` |
| …`raised` | what stands out: cameras, a dial. `at` and `size` along the face, `from` and `to` mm out from it. Write them from the bottom up. With `on: 'end'` it stands on the right end, at `[u, w]`, and may reach 2 mm past it: a shoulder button. `bevel` rounds that one, and `tone: 'grey'` sets it apart |
| …`bevel` | how round the edges of the two big faces are, `[outside, inside]`, no more than the smallest corner. Few real devices have sharp ones. A round hinge gets round ends from it too |
| …`seam` | how far up the two shells meet: a line all the way round |
| …`cut` | on the `still` half: cut away under the free edge, so it stands on two legs and you see the table between them |
| `screen` | one screen over both halves: its border, its corners, and how far the bend reaches |
| `hinge` | for a bending screen: `gap` or `path`, `spine` (its back) and `caps` (its ends, on the border). For a lid: `pivot` (the middle of the round bar), `gap` and `barrel` |
| `rest` | degrees open in the first picture, and with reduced motion. About 100 looks natural |
| `limit` | how far the real one opens, up to 180 |
| `steps` | the loop: where to, how long it takes, how long it stays, in ms |
| `measure` | which fact each overall size has to agree with. The script checks them all |

**A round hinge is several pieces, and each belongs to one half.** Find a close photo of it open, and read them off from left to right. In `barrel`, the ones under `still` stand up from the base and never move. The ones under `turning` are joined to the lid by an arm, and turn with it. The lid itself starts past the bar, so its `from` is more than the pivot plus the radius.

A mark is a `rect`, a `dot` or a `path`. `color` fills it, `outline: true` draws it as a line, and `rim` puts a line around a filled one. Use `hole` for openings and `dark` for small lenses: they get an edge of their own in dark mode.

## 3. How it moves

- **It never stops half way while it opens or shuts.** People read that as a stall. It rests where it means something: flat, and shut.
- **Two movements in a row run into each other.** Give the first `rest: 0`, and it keeps its speed into the next.
- About 2 seconds to open, 2 to rest. The whole loop is 8 to 15.
- **Shut, everything it has should be seen once.** Two things are out of sight then: the outside of the still half, and the back of the hinge. Roll it over to show them: `{ open: 0, turn: 180, … }`, then back with `rest: 0`. Do it for every screen that bends, even if they only said "open and close": the hinge is what has the accent. Leave it out for a laptop, and when they ask for no turning.

## 4. The accent

It goes on the hinge itself: `caps`, `spine` and `barrel` take it by themselves. **Leave the open screen plain.** No stripe over the fold, no line down the middle: a flat screen is one sheet, and only darkens as it bends.

## 5. Draw it

```bash
node <skill>/scripts/fold.ts components/isoception/lib/figures/acme-fold.fold.ts --preview <temp folder>/acme-fold.html
```

Fix every error and warning, then look at each pose in light and dark, and watch the loop at the end of the page twice. Watch the hinge the second time: each piece has to stay with its half. Then go through `references/check.md`. It starts with a script that tests every angle for flicker and lays a photo on the drawing:

```bash
node <skill>/scripts/look.ts components/isoception/lib/figures/acme-fold.fold.ts -o <temp folder>/look --photo <temp folder>/open.jpg --face still.inside --corners "…"
```

If it flickers, open `flicker.png`. A part that jumps in front of another usually reaches into it: check the hinge's `pivot`, `gap` and `barrel`, and where the lid starts. Run it again without `--preview` to write the component to `figures/`, and `fold.ts` and `fold-figure.ts` to `lib/`. It needs React and no packages.

```tsx
<AcmeFold className="w-full max-w-3xl" />
<AcmeFold angle={120} />
```

`angle` holds it still, from 0 (shut) to 180 (flat): tie it to a slider or to the scroll. With `angle={0}`, `turn` rolls it over. It has no parts to use on their own, unlike other figures.

## Changing one

| they say | change |
|---|---|
| "it stalls", "it stops" | a step with `rest` half way: take it out, or give the one before it `rest: 0` |
| "faster", "slower" | `move` in every step, by the same amount |
| "make it static", "stop it moving" | on one page: `angle` on the component there, such as `angle={145}`, or `angle={0}` for shut. Everywhere: `steps: []`, and it stays open at `rest`. If they didn't say which and more than one page uses it, ask |
| "stay open longer" | `rest` on the open step |
| "don't turn it over" | take out the steps with `turn`, and the one that brings it back |
| "the wrong way round" | swap `still` and `turning`, then count `v` from the other end |
