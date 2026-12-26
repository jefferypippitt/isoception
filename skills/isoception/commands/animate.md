# animate: bring a still figure to life

Takes a figure that exists and adds something that moves on it: a weather widget on the phone's screen, a clock on the watch, a light that blinks on the router, a charger that plugs in. The device stays still and stays to scale.

For an illustration, go to `<skill>/illustrations/index.md`.

No figure yet? Draw it first: `new.md`, with `labels: 'none'`. Taking the device apart is `exploded.md`, and opening it on its hinge is `fold.md`.

1. **Find the figure and read it**, as `edit.md` says.
2. **What, and where?** "Add a weather widget to the iPhone screen" says both. If they only said "animate it", ask one question, with two or three things this device really does as the options.
3. **Can that face be seen?** Only `top`, `front` and `side` show. A phone drawn on its screen has no screen to put a widget on: say so, and make a second figure of it lying on its back. The screen side has its own facts to find, such as the display's size and the camera cutout.
4. **Make room.** Use the real place for it: a widget sits on the screen's grid, inside its margins. Take away what was there, don't cover it.
5. **Choose how to make it:**
   - **In a React project, on a screen or going into a port:** in full colour, as real as the device itself, as `references/scene.md` says. This is the one that impresses. Read all of it.
   - **Something small on the device** (a light, a dial), or an `.svg`, or no React: marks with `keys`, as below. They use only the figure's own colours. Start from `examples/phone-weather.figure.ts`.
6. **Draw it still first.** It has to read in the first moment, before anything moves.
7. **With marks, move one to three of them**, with `keys`: `references/figure.md`, "Marks that move". Each movement is something the thing does. Rain falls, the sun turns, a chart grows. Nothing bounces for show.
8. **With marks, set the brief:** `motion: 'loop'` if it was `none`. `loop` is the length in seconds, 6 to 10. With `view: 'exploded'`, `loop` also opens and closes the device: use `view: 'closed'`.

**Yours, not theirs.** Draw a widget of your own from simple shapes. Never copy the maker's interface, icons or an app's logo. Made-up content is fine for a screen ("18°"), but it isn't live: if they want the real weather, say this is a drawing.

Render, and watch two whole loops, light and dark. Then check:

- it reads as what it is at the size it will be used
- the loop has no jump, and rests for about a third of its length
- it doesn't run off the screen's edge, or over the cutout
- with reduced motion on, it shows the first moment, complete

It is CSS only, so the component needs no JavaScript and no packages.
