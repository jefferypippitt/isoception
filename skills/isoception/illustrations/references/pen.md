# The pen

A drawing is one file with one function: `draw(t, pen)` gives the whole picture at the moment `t`, as SVG. Nothing is stored between moments, so it plays forwards, backwards, by scroll, or stands still.

```ts
import { C, clamp, defineIllustration, ramp, rounded } from "../illustration";

export default defineIllustration({
  section: { title: "…", description: "…" },
  says: { "a part of the copy, word for word": "what shows it" }, // every part
  view: "iso", // or "flat", which faces you
  width: 460, height: 340, origin: [220, 160], // where 0,0,0 is on the page
  loop: 10, still: 4.2, moments: { empty: 0.4, filling: 2, full: 4.2 },
  draw(t, { solid, line, text }) {
    let art = "";
    const up = ramp(t, 1, 2); // 0 before 1 s, 1 after 2 s
    art += solid(rounded(-40, -30, 80, 60, 8), [0, 0, 6 + 30 * up]);
    return art; // what comes later is on top
  },
});
```

## Space

Every drawing says from where it is seen: `view: "flat"`, which faces you, or `view: "iso"`. This is `iso`: `x` runs right and down, `y` left and down, both towards the reader. `z` is up. You see the top of a thing, its `y` side (front) and its `x` side. A point is `[x, y, z]`, and `z` may be left out on the ground. On the page, x and y each go 0.87 across and 0.5 down for every unit, and z goes 1 up. `scale` makes everything larger.

### Facing you

With `view: "flat"` beside `width`, the picture is seen from the front, or from above, which is the same thing: `x` runs right, `y` runs down, and `origin` is the corner they start from. Everything that lies on the ground in the other view faces you in this one, so `rounded`, `arc` and `text` work as they are. `z` lifts a thing a little: `solid(rounded(0, 0, 120, 80, 8), [0, 0, 5])` is a card 5 thick, and you see its front edge under it. A key that goes down gets a smaller `z`, and since height is drawn as up, its face moves down the page with it. To make a card at the back paler, mix its colours with `C.top`: `group(0.5, …)` lets what is behind it show through. There is no `x` side. What is in front is drawn last, and something farther away is smaller and paler: `facing([x, y], 0.8)` with `group(0.5, …)`.

### Round

`const earth = globe([0, 0], 168, [lon, lat])` is a ball 168 large that faces you, with that place turned towards you. Change `lon` with time and it turns. It is a pen of its own, like `facing`, with its 0,0 in the middle of the ball, and it has:

- `on([lon, lat], up)`: where a place is, `up` above the ground. `near([lon, lat])`: 1 in the middle, 0 at the rim, less than 0 on the far side. Leave out what is less, and draw paler what is close to 0: that alone makes it round.
- `ring([lon, lat], degrees)`: a circle that lies on the ground. `word("Europe", [lon, lat], { size })`: a name written on the ground. It gives `{ art, wide }`, and `wide` is how many degrees to keep clear for it.
- `between(a, b, k)`: the place `k` of the way, the shortest way round. With `up` as `4 * k * (1 - k)` it is a jump. `apart(a, b)`: how far, in degrees.

`examples/regions.ts` has the land, as a list of rows. Draw it in marks (dashes, dots, lines), and never as an outline with a fill.

## What the pen does

| | |
|---|---|
| `shape(points, paint)` | a closed face through these points. Several lists: the others are holes, or islands. Many faces of one colour side by side go in one `shape`, or seams show in the dark |
| `line(points, paint)` | an open line, or several in one |
| `solid(outline, by, …)` | any flat outline pushed along `by`, towards the reader: `[0, 0, 8]` up, `[6, 0, 0]` or `[0, 6, 0]` sideways. Gears, letters, plates, wheels, arches. It shades every side by where it faces. `tones: [top, front, side]`, `stroke`, `near` for the face in front |
| `box(corner, [w, e, h], …)` | the plain case of it |
| `text(words, at, …)` | `on: "ground"`, `"across"`, `"front"`, `"side"`, or `[u, v]`: the two directions its line and its height run in, for a face that turns. With `size`, `color`, `opacity`, `align: "middle"` to put its middle there, and `font: "sans"` or `"mono"` for the letters of a page. In `mono` every letter is 0.6 of `size` wide and spaces count, so you know where a caret stands |
| `plane(o, u, v, svg)` | your own SVG lying on any plane: its x runs along `u`, its y along `v` |
| `facing(point, size)` | another pen, for what faces you in this picture: a card, a label, a screen. Its 0,0 is at that point, and it works like `view: "flat"` below |
| `globe(point, radius, [lon, lat])` | a ball that faces you, such as the earth: "Round" above |
| `camera(at(point), times)` | the picture from closer by, with that place in its middle. Draw everything as usual, and end with `return cam.see(art, 40) + label`: `see` takes all of it and dissolves it over 40 at the borders. `cam.facing(point, size)` is a pen for what goes along with a place and keeps its size: a name, a pointer |
| `logo(logo, at, size, on)` | a real logo (`commands/logos.md`) |
| `blend(from, to, stops)` | a colour that changes from place to place. Put its `defs` in the picture, and use its `color` |
| `fade("x", [gone, there, there, gone], art)` | dissolves a picture along x or y. For what goes on beyond the picture |
| `group(opacity, art)` | several things that fade as one |
| `keep(key, () => art)` | drawn once and used in every frame. For what stands still, or has only a few states: put the state in the key, as in `keep("tick " + i + lit, …)` |
| `at(point)`, `lit(direction)` | where a point is on the page, and the colour of a face that looks that way |

`paint` is `{ fill, stroke, width, opacity, dash }`. `width` is times the usual line, so it follows the look.

## Drafted

A drawing looks like an engineering drawing unless `look` says otherwise, and the pen does most of that by itself:

- **Two lines.** Outlines (`C.edge`) are clear and dark. What you draw in `C.line` or `C.faint` comes out about half as thick. Small things, and marks on them, want `width: 0.7` or less.
- **Soft sides.** White on top, a light grey in front and a darker one on the side. They are shade, and nothing is drawn on them: no hatching.
- **Lettering** in capitals made of single strokes. `text` does it. Words in your own `<text>` in a `plane` stay in the font. Capitals are wide: about 0.55 of `size` for each letter.
- **Quiet.** The three faces are close to each other, so two things of the same kind that touch need their outline to be told apart.

## Shapes and numbers

Outlines on the ground: `rounded(x, y, w, e, radius, z)`, `arc(x, y, radius, z)`, `turned(outline, middle, turns)`, which turns on the ground, and `tilted(points, "x", [y, z], turns)`, which turns round a line along x (or y, through `[x, z]`): a lid, a wall that folds down, a die that rolls. For an upright one, make a list and put its numbers where you want them: `arc(0, 0, 12).map(([a, b]) => [x, a, z + b])` is a wheel across x.

`ramp(t, from, to)` goes smoothly from 0 to 1, and `spring` goes a little past it. `through([[0, 0], [2, 40], [5, 10]], t)` is a smooth line through moments and values. `lerp`, `clamp`, `mod`, `times(n, f)`, and `chance(seed)`: always the same number for the same seed.

Never `Math.random` or the clock: the same `t` has to give the same picture.

## Colours

`C.top`, `C.front` and `C.side` for faces, `C.edge`, `C.line` and `C.faint` for lines, `C.ink` and `C.muted` for words, `C.accent` with `C.accentTop`, `C.accentFront` and `C.accentSide`. They follow light, dark, the look and the site, so use no others. `mix(a, b, 0.3)` is 30% of `a` in `b`, so `mix(C.accentTop, C.top, k)` comes alive as `k` goes to 1.
