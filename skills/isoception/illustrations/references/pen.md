# The pen

A drawing is one file with one function: `draw(t, pen)` gives the whole picture at the moment `t`, as SVG. Nothing is stored between moments, so it plays forwards, backwards, by scroll, or stands still.

```ts
import { C, clamp, defineIllustration, ramp, rounded } from "../illustration";

export default defineIllustration({
  section: { title: "…", description: "…" },
  says: { "a part of the copy, word for word": "what shows it" }, // every part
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

`x` runs right and down, `y` left and down, both towards the reader. `z` is up. You see the top of a thing, its `y` side (front) and its `x` side. A point is `[x, y, z]`, and `z` may be left out on the ground. On the page, x and y each go 0.87 across and 0.5 down for every unit, and z goes 1 up. `scale` makes everything larger.

## What the pen does

| | |
|---|---|
| `shape(points, paint)` | a closed face through these points. Several lists: the others are holes, or islands |
| `line(points, paint)` | an open line, or several in one |
| `solid(outline, by, …)` | any flat outline pushed along `by`, towards the reader: `[0, 0, 8]` up, `[6, 0, 0]` or `[0, 6, 0]` sideways. Gears, letters, plates, wheels, arches. It shades every side by where it faces. `tones: [top, front, side]`, `stroke`, `near` for the face in front |
| `box(corner, [w, e, h], …)` | the plain case of it |
| `text(words, at, …)` | `on: "ground"`, `"across"`, `"front"`, `"side"`, or `[u, v]`: the two directions its line and its height run in, for a face that turns. With `size`, `color`, `opacity` |
| `plane(o, u, v, svg)` | your own SVG lying on any plane: its x runs along `u`, its y along `v` |
| `logo(logo, at, size, on)` | a real logo (`commands/logos.md`) |
| `blend(from, to, stops)` | a colour that changes from place to place. Put its `defs` in the picture, and use its `color` |
| `fade("x", [gone, there, there, gone], art)` | dissolves a picture along x or y. For what goes on beyond the picture |
| `group(opacity, art)` | several things that fade as one |
| `keep(key, () => art)` | drawn once and used in every frame. For what stands still |
| `at(point)`, `lit(direction)` | where a point is on the page, and the colour of a face that looks that way |

`paint` is `{ fill, stroke, width, opacity, dash }`. `width` is times the usual line, so it follows the look.

## Shapes and numbers

Outlines on the ground: `rounded(x, y, w, e, radius, z)`, `arc(x, y, radius, z)`, `turned(outline, middle, turns)`, which turns on the ground, and `tilted(points, "x", [y, z], turns)`, which turns round a line along x (or y, through `[x, z]`): a lid, a wall that folds down, a die that rolls. For an upright one, make a list and put its numbers where you want them: `arc(0, 0, 12).map(([a, b]) => [x, a, z + b])` is a wheel across x.

`ramp(t, from, to)` goes smoothly from 0 to 1, and `spring` goes a little past it. `through([[0, 0], [2, 40], [5, 10]], t)` is a smooth line through moments and values. `lerp`, `clamp`, `mod`, `times(n, f)`, and `chance(seed)`: always the same number for the same seed.

Never `Math.random` or the clock: the same `t` has to give the same picture.

## Colours

`C.top`, `C.front` and `C.side` for faces, `C.edge`, `C.line` and `C.faint` for lines, `C.ink` and `C.muted` for words, `C.accent` with `C.accentTop`, `C.accentFront` and `C.accentSide`. They follow light, dark, the look and the site, so use no others. `mix(a, b, 0.3)` goes between two.
