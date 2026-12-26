# live: it opens under the pointer

`motion: 'live'`, the usual way for an `exploded` figure to open on a React page.

Point at the figure and it opens. The part under the pointer lights up and says its name, and buttons press in. A tap, or Enter, Escape and the arrow keys, do the same without a mouse.

1. **Give every part worth finding a `name`,** from a source like any other. Six to a dozen: a part nobody would ask about stays unnamed.
2. **Join what belongs together.** A part made of several boxes has the name on one, and `of: '<its id>'` on the others. They light up as one. A box with neither goes with the part it touches.
3. **Make the buttons press.** `press: 0.4` is how far it goes in, in mm, along its `axis`. No more than it stands out.
4. **Set the brief:** `motion: 'live'`, and `labels: 'none'`, since the callouts now appear on their own. With `view: 'closed'` it stays shut, and still names and presses.

It has to be a React component (`.tsx` or `.jsx`). An `.svg` can't be live.

## What it needs

It needs React 19 and two packages, `@ui-sdk/core` and `@ui-sdk/react`. They are in beta. The script says when they are missing.

1. Before installing, tell the user which two packages and why. If they'd rather not, or the project isn't on React 19, offer `scroll` or `loop`, which need nothing.
2. Install them with the project's own package manager. If a rule blocks a package for being too new, stop and ask. Don't change the rule.
3. The script writes `live-figure.ts` in `lib/`. Every live figure shares it, and it isn't written over once it is there.

## From their own code

It opens by itself. To drive it from the page:

```tsx
<AcmeOne open={open} onOpenChange={setOpen} part={part} onPartChange={setPart} />
```

`part` is the part's name in lower case with dashes: `logic-board`. `defaultOpen` starts it open.

## Try it

On the real page, not only in the preview: point at each named part, press each button, tap it at phone width, and go through it with the keyboard alone. Check that:

- the inside can be reached: if the top layer covers it when open, give that layer more `lift`
- a name isn't cut off at the edge of the frame
- it is worth opening: the closed figure has to look finished too, since that is what people see first
