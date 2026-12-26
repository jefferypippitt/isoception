# Drawing on the figure, and beside it

Marks draw in the figure's own few colours. That is right for the device, and too little for a home screen, a live widget in full colour, or a charger that plugs in. Those you write yourself, as React, and the script gives you the exact place of everything.

The device stays a figure, to scale and from sources. What goes on it or into it is a second component that uses it. **Never edit the drawn component.**

## Set it up

1. The figure is a component, with the face you want in sight: a phone has to lie on its back. If it lies on its screen, make a second figure of the front (`exploded.md`, last paragraph).
2. Add `space: true` and draw it. For `phone-front.tsx` you get `lib/figures/phone-front.space.ts`: millimetres in, the figure's pixels out. It is written again each time, so it never goes out of step.
3. Write `phone-charging.tsx` next to where it is used: the figure's `Root`, the figure, then yours. What comes later is drawn over what came before.

| from `.space` | |
|---|---|
| `onTop(z)` | the `transform` for a `<g>` lying on a level face at height z. Inside it, draw flat and in mm, from the same corner as the parts: `x` across the screen, `y` down it |
| `onFront(y, z)`, `onSide(x, y, z)` | the same for the two standing faces, from their top left as you see them |
| `at(x, y, z)`, `point(x, y, z)` | one place, as text for a path or as two numbers |
| `move(x, y, z)` | a CSS `translate` of that many mm |
| `box(x, y, [w, d], [from, to], r)` | a box standing on the table, about its middle: `all` and `face` |
| `barY(x, z, [w, h], [from, to], r)`, `barX(…)` | a bar going into a port on the front left, or the front right |

Fill `all`, then draw `face` over it. For something that belongs to the device, use its colours: `var(--_top)`, `--_front`, `--_side`, `--_edge`, `--_accent`. They follow light and dark. A lit screen keeps its own.

## A screen that looks real

- **Plain is the default.** A screen gets something on it only when they ask.
- **Fill it to the glass:** a wallpaper with two or three deep colours, the time, the battery, the camera cutout, then the content. An empty grey outline looks unfinished.
- **On its real grid.** For a phone, four columns of icons about 10 mm wide, equal margins, a dock. Names under them at about 2 mm.
- **Icons in colour:** a soft gradient from light to dark, and one simple white shape. Take the shapes from the project's icon library, or draw them. Use an app's real name, never its logo or its maker's artwork. If they want the real logo, ask for the file.
- **Enough of them.** 20 or more, no two alike side by side.

## A live widget

**It stays on the screen.** Everything happens inside the card, flat, as on the real device. Nothing stands over it, floats off the glass or casts a shadow on the phone: that reads as a toy.

- Lay it on the screen’s grid, over whole rows of icons, and take those icons away. Two rows high is a medium widget, four a large one. Use the large one when the movement is the point.
- **Fill it as the real kind of widget is filled.** For weather: the place, a big thin temperature, the conditions, high and low, a row of hours, a few days with their range. Text no smaller than 2.7 mm.
- **The background is what moves,** clipped to the card with a `clipPath`. For weather: a sky in two blues, a sun as one radial gradient with a wide glow, clouds as five or six soft ellipses that fade to nothing at the edge, thin slanted rain in two sizes and speeds. No outlines, and no cartoon rays or puffs.
- **What it says changes with it.** When it rains, the temperature, the conditions and the “Now” column change too. Nothing bright passes behind the words.
- One loop, 10 to 15 seconds, with a rest. Every part uses the same length, so nothing drifts apart. Only the rain has its own, short and steady.

## Something that plugs in

- It goes into the real port, so its middle is the port's, from the figure's facts. Along `y` for the front left, along `x` for the front right.
- **What is inside can't be seen.** Clip the metal tip to the space outside the port, on a `<g>` that doesn't move, and move the tip inside it.
- **Four moments:** it comes in line with the port, slows, stops about 10 mm short, then goes in quickly. The stop is what makes it read as plugging in.
- **Then the device answers:** the battery turns green, a light comes on, something runs along the cable.
- **Only what they asked for.** For "a charger", the cable and its plug are enough: no power adapter unless they say so.
- A cable is one path drawn twice, wide in `--_edge` and 2 px narrower in `--_top`. Let it lie on the table (`z` 0) in one easy curve and run out of the picture, past the edge of its section, so no loose end shows.
- Its sizes follow the same rule as any other: a source, or say they were chosen by eye.

## Before you show it

- CSS only, inside `prefers-reduced-motion: no-preference`. Without motion it shows the finished picture: plugged in, sunny, complete.
- `overflow: visible` on the figure if anything reaches outside it, `overflow: clip` on the section around it, and room for that on the page.
- Used twice on one page, ids clash: make them with `useId()`.
- Give the figure an `aria-label` that says what is there now.
- Look at the start, the middle and the end, in light and dark, and at 390 px wide.

## An example

For `examples/phone-front.figure.ts`, drawn to `phone-front.tsx`: a home screen, and a cable that plugs in.

```tsx
import { PhoneFront, PhoneFrontRoot } from "./phone-front";
import { at, barY, move, onTop } from "./phone-front.space";

const [W, L, GLASS] = [72, 148, 8]; // the phone's own sizes, from the figure file
const PORT = { x: 36, z: 4 };

// each app: a colour from, a colour to, and a shape of your own on a 24 grid. Never an app's real logo
const APPS = [
  ["#38bdf8", "#1d4ed8", "M3 6h18v12H3zM3 7l9 7 9-7"],
  ["#86efac", "#16a34a", "M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4"],
  ["#fdba74", "#ea580c", "M4 11l8-7 8 7v9H4zM10 20v-6h4v6"],
  ["#d8b4fe", "#9333ea", "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0"],
];

const tip = barY(PORT.x, PORT.z, [8.3, 2.5], [L - 6, L + 1], 1.25);
const plug = barY(PORT.x, PORT.z, [11.6, 5.8], [L + 0.4, L + 18], 2.7);
const collar = barY(PORT.x, PORT.z, [4.8, 4.4], [L + 18, L + 25], 2.2);
// what is inside the phone can't be seen: the plug shows only from the port outwards
const outside = barY(PORT.x, PORT.z, [8.3, 2.5], [L, L + 200], 1.25).all;
const cable = `M${at(-100, L + 135, 0)}C${at(-45, L + 85, 0)} ${at(PORT.x, L + 88, 0)} ${at(PORT.x, L + 24, PORT.z)}`;

export function PhoneCharging({ className }: { className?: string }) {
  return (
    <PhoneFrontRoot className={className} style={{ overflow: "visible" }} aria-label="A phone with apps on its screen, charging">
      <PhoneFront />
      <style>{CSS}</style>
      <defs>
        <linearGradient id="pc-wall" x2="1" y2="1"><stop stopColor="#0f172a" /><stop offset=".6" stopColor="#155e75" /><stop offset="1" stopColor="#84cc16" /></linearGradient>
        <linearGradient id="pc-metal" x2="0" y2="1"><stop stopColor="#f4f4f5" /><stop offset="1" stopColor="#8b8f99" /></linearGradient>
        <linearGradient id="pc-white" x2="0" y2="1"><stop offset=".35" stopColor="var(--_top)" /><stop offset="1" stopColor="var(--_side)" /></linearGradient>
        {APPS.map(([from, to], i) => <linearGradient key={to} id={`pc-app-${i}`} x2="0" y2="1"><stop stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient>)}
        <clipPath id="pc-outside"><path d={outside} /></clipPath>
      </defs>

      <g transform={onTop(GLASS)}>
        <rect x="3" y="3" width={W - 6} height={L - 6} rx="8" fill="url(#pc-wall)" />
        <rect x="28" y="8" width="16" height="4.5" rx="2.2" fill="#050505" />
        <text x="11" y="11.6" fontSize="3.4" fontWeight="600" fill="#fff">9:41</text>
        <rect x="55" y="8.8" width="6" height="2.8" rx=".9" fill="#4ade80" />
        {Array.from({ length: 20 }, (_, i) => (
          <g key={i} transform={`translate(${8.4 + (i % 4) * 15} ${20 + Math.floor(i / 4) * 17})`}>
            <rect width="10.2" height="10.2" rx="2.5" fill={`url(#pc-app-${(i + Math.floor(i / 4)) % 4})`} />
            <path d={APPS[(i + Math.floor(i / 4)) % 4][2]} transform="translate(2.1 2.1) scale(.25)" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
          </g>
        ))}
      </g>

      <g strokeLinejoin="round" strokeLinecap="round" stroke="var(--_edge)">
        <g clipPath="url(#pc-outside)"><path className="pc-in" d={tip.all} fill="url(#pc-metal)" /></g>
        <g className="pc-in">
          <path d={cable} strokeWidth="12" /><path d={cable} stroke="var(--_top)" strokeWidth="10" />
          <path d={plug.all} fill="url(#pc-white)" /><path d={plug.face} fill="var(--_front)" />
          <path d={collar.all} fill="url(#pc-white)" />
        </g>
      </g>
    </PhoneFrontRoot>
  );
}

// In line with the port, a stop just short of it, then in. With reduced motion it is already plugged in.
const CSS = `@media (prefers-reduced-motion:no-preference){.pc-in{animation:pc-in 2s .4s both}}
@keyframes pc-in{0%{transform:${move(0, 90)};opacity:0;animation-timing-function:cubic-bezier(.2,.7,.2,1)}20%{opacity:1}64%,78%{transform:${move(0, 10)};animation-timing-function:cubic-bezier(.6,0,.2,1)}100%{transform:none;opacity:1}}`;
```
