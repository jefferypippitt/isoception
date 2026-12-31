# The figure file

A module whose default export is a figure. Loops and small helpers keep it short.

```ts
import { defineFigure } from '../define-figure';

export default defineFigure({
  name: 'Desk Lamp',
  brief: { view: 'closed', labels: 'dimensions', motion: 'loop', about: 'how small the base is' },
  accent: ['#5EA500', '#9AE600'],
  facts: { base: { value: 120, name: 'Base width', source: 'https://…', status: 'official' } },
  parts: [{ id: 'base', name: 'Base', at: [0, 0, 0], size: [120, 120, 14], r: 60, tone: 'accent', facts: { x: 'base' } }],
  dims: [{ part: 'base', axis: 'x', fact: 'base' }],
});
```

The script puts `define-figure.ts` where that import points, in `lib/`. With it, a missing source, a misspelled part or a fact that doesn't exist is a type error. Import other figures without an extension. Give a helper's result a type (`Fact`, `Mark`, `Solid`), as the examples do, or its `type: 'dot'` is read as any text.


| key | default | |
|---|---|---|
| `brief.view` | `closed` | or `exploded` |
| `brief.labels` | `dimensions` | `none`, `parts`, `both` |
| `brief.motion` | `loop` | `none`, `scroll`, `live`, `touch`: see `commands/edit.md`, "Changing how it moves". Reduced motion never animates |
| `frame` | 760 wide, height to fit | `[width, height]` in px |
| `loop` | 8 | seconds |
| `unit` | `mm` | `in` changes the labels only |
| `label` | from `name` | what a screen reader says |
| `accent` | orange | `[light, dark]`. The site's `--iso-accent`, if it has one, wins |
| `ownAccent` | `false` | `true` keeps this figure's `accent` whatever the site sets |
| `shadow` | `false` | `true` draws a shadow of ruled lines on the ground. Only if they ask |
| `space` | `false` | `true` also writes where everything is, for a full-colour screen or something that plugs in: `references/scene.md` |

## Space

Millimetres. `x` runs right and down, `y` runs left and down, both **towards you**; `z` is up. You see three faces: `top`, `front` (the +y face, on the left) and `side` (the +x face, on the right). **Turn the product so what matters is on those three**: ports and buttons go at large `x` or large `y`. Nothing on the back or the underside can be seen.

## Parts

Every part is a box or a rounded box.

| key | |
|---|---|
| `id` | unique |
| `at`, `size` | back corner `[x, y, z]`, and `[width, depth, height]` |
| `r` | corner radius. Half the width makes a cylinder: a lens, a knob, a wheel |
| `axis` | the way it was extruded, which decides the corners `r` rounds. `z` (default) lies flat; `y` stands facing front-left (an open screen, a TV); `x` stands facing right (a dial on the side) |
| `taper` | mm the top comes in from the bottom, all round, or `[left, back, right, front]`: a keycap, a foot, a stand. Only with `axis: 'z'`, and with marks on the top alone, where they count from the smaller top |
| `tone` | `plain`, `accent`, `ink` (dark in both themes: camera glass, chips, rubber), `glass` (see-through) |
| `line` | `strong` for the body and what matters, `soft` for the rest, `faint` for the least |
| `name`, `label` | its component's name and the words for its label, and the side the label goes on: `'left'`, `'right'`, or `false` for none |
| `of` | the id of the named part this one belongs to: they are one component, and light up as one when `live` |
| `press` | mm it goes in when pressed, when `live` or `touch` |
| `turns`, `lights` | a knob: how many degrees it turns, end to end, and the part whose dots it lights up. When `touch`: `commands/touch.md` |
| `facts` | `{ x: 'width' }`: this size must match that fact |
| `lift` | how far it travels in the exploded view: mm up, or `[x, y, z]` |
| `inside: true` | left out of the closed view |
| `through: true` | it really is set into another part. Otherwise parts may touch, not overlap |
| `top`, `front`, `side` | lists of marks |

## Marks

Lines and shapes on a face, in mm from its top left **as you see it**. On `top` and `front` that is where `x` and `y` start. On `side` it is the near corner, so a mark at `y` goes at `depth - y`: get this wrong and a port lands at the other end. Use them for anything thinner than about 0.5 mm: screens, seams, keys' legends, grilles, port openings.

| type | keys |
|---|---|
| `rect` | `at`, `size`, `r`, `outline` |
| `dot` | `at` (its centre), `r` |
| `line` | `points`, `dashed`, `weight` |
| `frame` | `pad`, `r`, `fill`: a second line inside the face |
| `path` | `d`, `scale`, `outline`: any SVG path |
| `text` | `text`, `at` (baseline), `fontSize`, `bold`, `mono`, `anchor`, `fine` for lettering that is on the real thing and small there too |
| `skeleton` | `at`, `size: [w]`, `rows: [1, 0.7]`, `gap`, `thick`: text nobody has to read |
| `spark`, `bars` | `at`, `size`, `values` 0 to 1, `area` · `highlight` |
| `ticks` | `at`, `size`, `n`, `every`: a ruler |
| `icon` | `icon`, `at`, `size`: arrow bell bolt box branch calendar card cart chart chat check clock cloud code cpu database doc eye folder gear globe heart image key link lock mail phone pin play plus refresh search shield star tag terminal user users x |

`color`: `ink`, `muted`, `edge`, `line`, `faint`, `accent`, `soft`, `page`, `top`, `front`, `shade`, or `hole` for an opening.

## Marks that move

Any mark can have `keys`: a list of `[time, pose]`, with time from 0 to 1 through the loop. What a pose leaves out is as it was drawn.

```ts
{ type: 'dot', at: [20, 12], r: 3, color: 'accent', keys: [[0, {}], [0.4, { x: 8 }], [1, {}]] }
```

| | |
|---|---|
| `x`, `y` | moved, in mm along the face |
| `o` | opacity, 0 to 1 |
| `turn` | degrees, about the middle of the mark |
| `sx`, `sy` | stretched from its bottom left: a bar that grows is `sy` |
| `delay` | on the mark: starts this much of a loop later, 0 to 1. For a row of the same thing |
| `linear` | on the mark: one speed, for what never stops, such as a turning wheel |

- **The first and last pose are the same**, or the loop jumps. A full turn, 0 to 360, is the same pose.
- **The first pose is the finished picture.** It is all that shows with reduced motion. With a `delay`, check that moment too.
- Marks that move together get the same `keys`.
- They run with `motion` set to anything but `none` or `touch`.

## Dimensions

`{ part, axis, fact }`, and `from`, `to` for part of an edge. The number is measured from the drawing, so it can't be out of step. Lines are placed for you: `x` along the front left, `y` along the front right, `z` on the far left.

Add `callout: 'right'` (or `'left'`) for the size of one part that isn't the body, such as a lens. It gets a leader from its rim, with nothing drawn across the figure, and a round part reads `Ø 16.58 mm`. Point it at the part nearest that side.

At under about 560 px wide the words are too small to read. Everything with words on it, and its lines, has the class `iso-words`, so the page can hide it there: `max-sm:[&_.iso-words]:hidden` in Tailwind. The names in a `live` figure stay, and are drawn larger on a phone.

## The component

A `.tsx` or `.jsx` is made of parts. `desk-lamp.tsx` has:

| | |
|---|---|
| `DeskLamp` | the whole figure |
| `DeskLampRoot` | the frame, for putting parts together yourself |
| `DeskLampBase` | one for each part with a `name` |
| `DeskLampDimensions`, `DeskLampLabels` | the words, if it has any. Keep them last |

```tsx
<DeskLampRoot className="w-full max-w-3xl">
  <DeskLampBase className="[--iso-accent:deeppink]" onClick={showBase} />
</DeskLampRoot>
```

- **What becomes a part.** A box with a `name`. Others join it with `of`, and one with neither goes with the part it touches. Four to a dozen is right: the pieces someone would restyle, click or leave out. Use `label: false` for a name that shouldn't be written on the drawing. Two parts can't share a name.
- **Order.** Keep the order the whole figure uses: each part is drawn over the last. Leaving one out is fine.
- **Colour.** Set `--iso-accent`, `--iso-edge`, `--iso-line`, `--iso-top`, `--iso-front` or `--iso-side` on the figure or on one part. A `text-` or `fill-` class does nothing.
- **Size.** It fills its container. Set the width with `className`.
- **Never edit the component.** Change the figure file and draw it again.

Only a `live` one, and a `touch` one with a knob, run in the browser and need packages (`references/live.md`). The others are plain markup and CSS.

## What makes it look real

- **The outline first.** Corner radius and thickness are what people recognise. Get those from a source.
- **Everything it has, nothing it doesn't.** At least 12 parts and marks. A blank side wall means a missing button, port or seam.
- **Three weights of line**, a `frame` inside each large face, and no big face left empty.
- **One accent**, on what the brief is about.
- **A plain screen.** Its edge and its cutout, and nothing on it, unless they ask. Then read `references/scene.md`. A blank screen isn't a blank face.

Curves that bend two ways can't be drawn exactly with these parts. For a soft body, a strap, a bent tube or something hollow, don't simplify it: use a `.curve.ts` (`commands/curve.md`).
