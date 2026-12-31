# curve: any solid, from any angle

For everything that isn't a box: headphones, a mug, a mouse, glasses, a lamp, a bottle, a chair, a watch on its band. Also for any product at all that they want from the angle in a photo.

You describe the thing in millimetres, as solids in space. The script works out the rest: what faces you, what is in front of what, where one solid goes into another, and what goes round something else. So you never draw an outline, and a new angle is two numbers.

It has its own file, `<name>.curve.ts`, and its own script. Everything in `SKILL.md` still holds, above all where the numbers come from.

- **A device that isn't drawn yet:** follow `new.md` with this file. Leave out the question about how it opens: it only moves where you press it.
- **A figure that exists:** its facts are good, its parts are not. Copy the facts, then build it again.
- **What it can't do:** fold (`fold.md`), a loop or scrolling, things on a screen, and cloth or hair. Say so before you start.

## 1. What to look for

Besides the usual sizes:

- **the photo.** If they gave one, its angle is the angle. Never pick your own instead. If they didn't, find the maker's main picture and use that. For a drawing that should match the other figures, use `view: isometric`
- **how each piece would be made.** Turned, pushed through a shape, moulded, bent from a tube, cut from a sheet. That tells you which helper to use, below
- **what each piece goes into.** Let it run on into the other one by a millimetre or two. The script cuts it off where they meet, and draws the line

## 2. The file

Read the example that is closest before you write yours:

| example | for |
|---|---|
| `examples/mug.curve.ts` | something hollow, a bent tube, things that go through each other, names and sizes |
| `examples/headphones.curve.ts` | a shape that changes on its way, soft shells, a pair, a mark on a curved side |
| `examples/band.curve.ts` | a strap, a case with round edges, a button to press |

Save yours as `components/isoception/lib/figures/<name>.curve.ts`, with `import { … } from '../curve'`.

Millimetres, with 0, 0, 0 in the middle of the thing: `x` to the right, `y` up, `z` out of the front.

| key | |
|---|---|
| `view` | `yaw` turns the camera to the right, `pitch` lifts it, in degrees. `far` is how far away it is in mm: less gives more perspective, and `'flat'` gives none. Leave it out for one that suits the size |
| `parts` | in any order. Each becomes a component. Where two only touch, the later one is on top |
| …`press` | how far it goes in under the pointer, along `[x, y, z]`. For a button |
| `labels` | words beside it: `{ say, at }` names what is at that place, `{ fact, from, to }` is a size. They place themselves. `side` picks another side |
| `unit` | `'in'` writes the sizes in inches |
| `colors` | your own, or other shades of the usual ones, as `[light, dark]` in hex |
| `facts` | as in every figure |

### Which solid

| the piece is | use |
|---|---|
| turned: a bottle, a cup, a lens, a wheel, a lampshade | `skin` with `lathe(profile)`. For a hollow one the profile goes up the outside and back down the inside |
| one shape that turns into another: a mouse, a grip, a soft shell, a bottle that starts square | `skin` with `loft([{ shape, out }, …])` |
| a shape along a line: a headband, an arm, a frame, a handle | `skin` with `sweep(path, shape, { up })`. The shape can change on the way. `loop` joins the ends |
| round along a line: a cable, a leg, a wire, a ring | `skin` with `tube(path, r)` |
| a block with soft edges and no hollow: a case, a knob, a button | `hull` with `shell(outline, edge)` |
| a strap | `strip` with `strip(line, from, to, { half, thick })`, and section 3 |
| flat, or only a line: a hole, a screen, a logo's place, a seam | `patch`. With `open: true` it is a line |

A `skin` takes one `fill`, or three for `[top, front, side]` as in the other figures. `crease` is how sharp a turn has to be to get a line, in degrees: 24. `loop: true` goes with a `sweep` or a `tube` that has `loop`. Give each solid that has a size its `facts: { x: 'width' }`.

A `patch` on a curved side takes `onto`, the way it is pressed on: `onto: [0, -1, 0]` drops it from above. Put it after the solid it lies on, in the same part, and start it outside. With `faces: [1, 0, 0]` it goes when that side is turned away.

### Helpers

| helper | gives you |
|---|---|
| `rounded(w, h, r, bend)`, `ellipse(a, b)`, `inset(shape, by)` | a flat shape. `bend` 2.6 is the soft corner of a phone or a watch |
| `smooth(points)` | a smooth line through a few points, flat or in space |
| `soften(points, r)` | the same line with its corners rounded off. For the edge of a profile |
| `place(shape, out, axis, at)` | that shape on the side that faces along `axis` |
| `move`, `spin`, `mirror` | the same thing somewhere else, turned, or the other one of a pair. They take a place, a shape or a whole solid |
| `ridges(…)` | the fine lines round a knob |

## 3. Straps

- **It follows a line** seen from its side: `along(points)`, as `[behind, up]` for the `x` axis. Go round to the right, so that its left is outside.
- **Measure along the line.** `line.where(([behind, up]) => …)` finds the place, so a hole stays on the strap when the loop changes. `onStrip(line, s, out, shape)` puts a shape there.
- **Two straps that lie on each other** need their own `outer`: the one below is lower by the thickness of the one above.
- **For a round end** multiply `half` by `tip(s, end, r)`. The edge goes round it by itself. Never draw it by hand.

## 4. Draw it

```bash
node <skill>/scripts/curve.ts components/isoception/lib/figures/acme-one.curve.ts --preview <temp folder>/acme-one.html
```

Fix every error and warning. The usual ones:

| it says | do |
|---|---|
| "… are each partly in front of the other" | they cross where they shouldn't. Move one, or let it go well into the other |
| "… shows something that is really behind" | the same, or a wall that is too thin to have two sides |
| "part of it is laid next to what it should be on" | the patch is bigger than what is under it, or `onto` points the wrong way |
| "… can't be seen from here" | another angle, or leave it out |

Then lay the photo on it. The face is a part, and the corners are those of the box around that part in the photo:

```bash
node <skill>/scripts/look.ts components/isoception/lib/figures/acme-one.curve.ts -o <temp folder>/look --photo <temp folder>/photo.jpg --face case --corners "49,93 329,93 329,482 49,482"
```

Set `yaw` first, until the front is as narrow as in the photo, then `pitch`, then `far`. Only then change the shapes. Go through `references/check.md`, and look closely, in light and dark, at:

- **every place where two solids meet.** No gap, nothing sticks out, and one clean line
- **every end** of a strap, a tube or a handle. Its edge goes all the way round
- **what goes round something else.** In front where it should be, and behind where it should be

Turn it by 90° once, even if nobody will see it from there. A piece that floats or is too thin shows at once.

Run it again without `--preview` to write the component to `figures/`, and `curve.ts` to `lib/`. It is markup and CSS, with no packages.

```tsx
<AcmeOne className="w-full max-w-sm" />
```

A part that goes round another one is drawn in turns, so it has a second component: `AcmeOneHeadband` and `AcmeOneHeadbandBehind`. Put them in the order of `AcmeOne` itself.

## Changing one

| they say | change |
|---|---|
| "turn it a bit", "from the angle in this photo" | `view` |
| "too flat", "too distorted" | `view.far`: less for more perspective, more for less |
| "like the other figures" | `view: isometric` |
| "take it apart" | `move` the parts away from each other along one axis, and give each a name in `labels` |
| "without the band" | on one page: use its parts and leave that one out. Everywhere: take out the part |
| "a blue band" | `colors`, light and dark. On one page: `--iso-<color>` on that part |
| "softer edges" | `soften` on the profile, or more steps in the `edge` of a `shell` |
| "too many lines", "a line is missing" | `crease`: more for fewer lines, less for more |
| "make the button press" | `press` on that part |
| "add the sizes", "add the names" | `labels` |
