# The format of an illustration

A scene is a TypeScript file, so loops can make the parts and a mistake shows while you write:

```ts
import { defineIllustration, type Slab } from '../define-illustration';

type Stage = 'Copy' | 'Restore';

export default defineIllustration({
  section: { title: '…', description: '…' },
  page: 'home', base: 'shelf', camera: 'low',
  width: 460, height: 320, still: 'Restore',
  stages: [{ name: 'Copy', secs: 3 }, { name: 'Restore', secs: 3 }],
  objects: [
    ...Array.from({ length: 15 }, (_, i): Slab<Stage> => ({ type: 'slab', id: `copy-${i}`, at: [0, i * 9, 0], size: [92, 4, 88] })),
  ],
});
```

- **The first run puts the types in place**, at `lib/define-illustration.ts`. Imports have no extension.
- **Say what a loop or a helper makes**: `Slab<Stage>`, `Wire<Stage>`, `Person<Stage>`, `Mark<Stage>` for something on a face, `Move` for a step, `Color`. Without it TypeScript reads `type: 'slab'` as any text and complains.
- A stage that doesn't exist, a wrong `tone` or a missing `size` is a type error. The script says it too, so `any` hides nothing.

| key | default | |
|---|---|---|
| `width`, `height` | 480, 360 | the drawing is scaled and centred to fit |
| `pad` | 20 | space around it, px |
| `maxScale` | 1.6 | stops a small scene from being blown up |
| `scale`, `origin` | fit, centred | fixed instead: px per unit, and where 0,0 lands |
| `fade` | | `'right'`, `'bottom'` or both in a list: the art dissolves at that edge |
| `stages` | | `[{ name, secs }]`, 3 to 5 of them: the loop as steps, see "Stages". They set the length, so leave `loop` out |
| `loop` | 6 | seconds, for a loop with no stages |
| `still` | 0 | the name of a stage, or a moment of the loop (0 to 1), shown with reduced motion, and in a static version |
| `motion` | | `'none'` for a static drawing. The same as `--static` |
| `accent`, `onAccent` | orange, white | a colour, or `[light, dark]`; `--accent` wins |
| `label` | | text for screen readers, when the art stands alone |
| `dark` | `'auto'` | `'class'`: dark only when a parent has `.dark` or `data-theme`, never by the system alone. The same as `--dark class`: `commands/new.md`, step 5 |
| `camera` | `'standard'` | where it is seen from: `standard` (true isometric), `turned` (`side` gets wide and `front` narrow), `low` (`front` gets wide, and the ground hardly shows), `high` (the ground shows). No others |
| `page`, `base` | | the page it goes on, and what it stands on, a word each. The script warns when two scenes in the folder share page, base and camera |

## Space

`x` runs right and down, `y` runs left and down, both towards you; `z` is up. You see a solid's `top`, its `front` (the +y face, on the left) and its `side` (+x, on the right). A small object goes at larger `y` than a tall one, or it is hidden: from `standard`, a part hides the ground behind it for about its own height, on `x` and `y` both. From `low` it is twice that, from `high` half. The order things are drawn in is worked out for you, over the whole loop, for parts that move too. **Leave `order` out.** It is one fixed order, so when the script says a part is in front of another in one stage and behind it in the next, no number helps: move the part or its path. `order` (a number, higher is nearer) overrides it, and a part with none then counts as 0, so give it to both.

## Objects

All take `id`, `keys`, `delay`, `repeat`, `order` and `o` (a fixed opacity). `objects` is one flat list, so put `...` in front of a loop.

Parts whose `id` is the same up to a `[` are one kind: `sale[order]` and `sale[coin]`. At most three kinds may have the accent. Name them for what they are, and not to get past the warning.

| type | keys |
|---|---|
| `slab` | `at [x,y,z]` (its back corner), `size [w,d,h]`, `r` corner radius (0; half of `w` makes a disc), `square` corners that stay sharp, where two plates meet (0 is the nearest one, then clockwise on the plan: 1 left, 2 far, 3 right), `tone`, `line`, and `top`, `front`, `side`: lists of marks |
| `person` | `at [x,y,z]` (the back corner of where they stand), `size` (their height, 18: they are just over half as wide), `tone`, `line`. They move like a slab, and look the same from every camera |
| `wire` | `points [[x,y,z],…]`, `r`, `tone`, `pulse: [start, end]`: a bright dash runs along it between those moments. It goes from the first point to the last |

`tone` is `plain`, `accent`, `ink` (solid dark) or `glass` (see-through). `line` is `strong`, `soft` or `faint`.

**`clip`**: `{ at, size }`, a volume. Only what is inside it shows, so a parcel can come out of a slot or a bar can rise through a sheet. **`through: true`** says a part is meant to pass into another.

**`repeat`**: `{ "n": 4, "step": [0,0,16], "stagger": 0.1, "each": { "3": { … } } }`. `stagger` shifts each copy's loop. `each` replaces keys on one copy, counted from 0.

## Marks

Marks go on a face. `at [x,y]` is from its top left. `color` is `ink`, `muted`, `line`, `accent`, `soft`, `edge`, `faint`, `hole`, `top`, `front`, `shade`, `page` or `onaccent`. `top`, `front` and `shade` are the colours of a solid's own three faces, so a `shade` mark can't be seen on a `side`: use `line` there.

| type | keys |
|---|---|
| `frame` | `pad`, `r`, `fill`: a second line inside the face |
| `rect`, `dot`, `line` | `size`, `r`, `outline` · `r` · `points`, `weight` |
| `ticks` | `size`, `n` how many, `every` which of them are long: a row of short lines, for vents, slots or a ruler |
| `logo` | `logo` (a file from `scripts/logo.ts`), `size` or `size [w,h]`: a real one, in its own colours, light and dark: `commands/logos.md` |
| `path` | `d`, `scale`, `outline`: a shape of your own. Many tiles of one colour are one `path`, which keeps the file small: see `tiles` in `examples/islands.ts` |

`"bleed": true` silences the edge warning for a mark that is meant to run off.

There are no words and no icons in this list, on purpose: `commands/new.md`, step 2. Only when the user insists on a word: `{ type: 'text', text, at, fontSize }`, where `at` is the baseline. The script warns, and that is fine then.

**How big may it get?** 100 to 160 KB is usual for a full scene, and about 20 KB of that is sent, since it packs well. Over 250 KB, turn repeated tiles into one `path`.

## Stages

What happens, step by step. Give the scene `stages`, and each part a pose for the stages it changes in:

```ts
stages: [{ name: 'Goal', secs: 2.4 }, { name: 'Work', secs: 2.8 }, { name: 'Answer', secs: 2.6 }],
still: 'Answer',
objects: [
  // gone at first, then it comes down from above and lands
  { type: 'slab', id: 'answer', …, stages: { Goal: { z: 24, o: 0, take: 0.1 }, Answer: [{ z: 20, take: 0.08 }, { take: 0.35, ease: 'land' }] } },
  { type: 'wire', id: 'way', …, pulse: { in: 'Work', after: 0.2 } },
  // its tiles are filled in while it works, and stay
  { type: 'slab', id: 'field', …, top: [{ type: 'path', d: '…', color: 'edge', stages: { Goal: { o: 0, take: 0.3 }, Work: { after: 0.1, take: 0.1 } } }] },
]
```

- **A pose stays** until a later stage changes it. The first stage brings everything back, so the loop always closes.
- A pose also takes `take`, how long the move is (0.7 s), and `after`, how long it waits first. `ease` is how it feels: `glide` (the usual one), `land` (comes down softly), `leave` (gathers speed), `spring` (goes a little past and settles: not onto or into another part). A **list** of poses is a path, one after the other: `[{ z: 36 }, { y: -40, z: 36 }, { y: -40 }]` is up, across and down.
- **The first stage clears and brings back.** Whatever ended somewhere else lifts off there, goes out of sight, and comes in from above at its own place: `Land: [{ y: -90, z: 10, take: 0.25, ease: 'leave' }, { y: -90, z: 16, o: 0, take: 0.1 }, { z: 26, o: 0, take: 0.01 }, { z: 22, after: 0.15, take: 0.08 }, { take: 0.35, ease: 'land' }]`. The third pose is the jump back, and nobody sees it.
- **A line of things that moves up**, such as a queue: make more of them than show, move all of them one place in each stage, and give those that aren't in yet `o: 0`. See `step` in `examples/rooms.ts`.
- **`during`**: a stage or a list of them. The part or the mark is there in those and gone in the others.
- **The names are for you.** They never show in the drawing.
- With stages, `delay` and `stagger` are **seconds**, added at the start of each stage the part moves in.
- The script fails a move that is still going when its stage is over, and warns when a stage rests less than 0.8 s or when nothing happens in it.

## Motion

For a loop of one event, with no stages.

`keys` is a list of `[moment, pose]`, with moments from 0 to 1. A pose is an offset from where the object is: `x`, `y`, `z`, and `o` for opacity. On marks `x` and `y` are flat, and they also take `sx` and `sy` (stretching from the bottom left). Anything left out is at rest, so `{}` is the normal pose.

```json
"keys": [[0, {}], [0.4, {}], [0.52, { "z": 40 }], [0.88, { "z": 40 }], [1, {}]]
```

- Hold a pose by writing it twice. A move takes 0.08 to 0.15 of the loop.
- First and last must match, or one of them must have `"o": 0`. Swap a state by fading two marks in the same place.
- `linear: true` for steady motion, like a conveyor. `seamless: true` when the end is meant to differ from the start, because another part takes over there.
- A moving solid must not pass through another, nor change which one is in front. The script checks the whole loop, and parts that stand still as well.
