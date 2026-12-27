# new: a picture for a section

Most of the work is the idea. Spend at least as long on steps 1 to 3 as on the drawing.

## 1. Take the sentence apart

Get the exact title and description from the page, or from the user. With neither, ask for them. Look at the page too: its accent for light and dark, and how much room the picture has. Don't ask anything else.

Write down every part of the copy: each thing, each verb, each number, each promise. "Your app, its database and its cache rise when people come, sleep when nobody does, and wake in half a second" has five parts: the three things, the people, rising, sleeping, half a second. This becomes `says` in the file, and the picture has to show all of it.

Then answer, in one line each:

- **What is going on underneath?** The mechanism the reader never gets to see.
- **What was wrong before?** The cost, the wait, the fear this takes away.
- **What causes what?** That is what will move.

## 2. Think of five pictures

Write five ideas, one line each, that differ in kind and not in detail. Ways to get there:

- **Take a word at its word.** A behavior is what makes something move, so it is a cam, and its shape is what it does.
- **Make time a place.** History runs along an axis, and now is where it is cut.
- **Make a quantity a shape.** Not a number beside a thing, but the thing as big as the number.
- **Build the machine.** One where the cause at one end visibly makes the effect at the other.
- **Cut it open,** and show the inside that does the work.
- **Show the problem and the way out** in the same object: what gets stuck, and what gives.
- **Follow one thing** all the way through, and leave its trace behind.
- **Draw it to scale,** when the claim is about how small, fast or many.

Throw out whatever anybody would have drawn: racks of servers, clouds, shields, gears for "settings", a stack of blank slabs, boxes joined by lines, a window with grey bars for text, a robot next to a screen. They show the category.

## 3. Choose

Put each idea against the list from step 1 and mark what it leaves out. Take the one that:

1. has a place for every part, without adding a second scene to fit one in
2. somebody could describe without having read the copy, and say the same thing
3. has one big shape you would know at the size of a stamp
4. moves because of its own cause, not to decorate
5. rewards a second look: a detail that is also true

None of them does all five? Think of five more. Don't draw the best of a weak list. Tell the user the idea in one sentence, and go on.

Several sections on a page: each gets its own idea from its own words. What they share is the finish: the angle, the lines, the colours. No two show the same object.

## 4. Draw

Read `references/pen.md` for the tools and `references/craft.md` for what makes it look made. Then read one of `examples/`, for how such a file is put together: `day.ts` (one smooth shape, by formula) or `cams.ts` (a machine of many parts, by scroll). Their ideas are used up. Don't draw them again.

Save it as `components/isoception/lib/illustrations/<name>.ts`.

1. **The big shapes first,** plain, at the moment that says it best. Look at it. If it doesn't say it now, details won't help: change the shapes, or go back to step 3.
2. **Then time.** The whole thing is a function of `t`, so each part's place comes from the same few numbers as what causes it.
3. **Then the detail**, light and words.

## 5. Look, and be hard on it

```bash
node <skill>/illustrations/scripts/draw.ts components/isoception/lib/illustrations/regions.ts --look-at <temporary folder> --accent "#5b5bd6,#8f8ff5"
```

It checks the copy, the loop and the speed, and takes pictures of every moment, in light and dark. Open them. `--at 3.2` gives one moment, large: use it for the moments where things cross, land or turn, which is where drawings break. Then open `<name>-live.html` and watch it play.

Ask of the pictures, not of the code:

| | if not |
|---|---|
| Cover the copy. What does it say? Is that the sentence? | the idea is wrong, or its cause is hidden: step 3 |
| Go through `says`. Can you point at each one? | show it. Don't write a word beside it instead |
| Squint. Is there one shape, and does the eye land on what matters? | make it bigger, and take the accent off the rest |
| Is anything there that says nothing? | take it out |
| Is each solid whole: nothing see-through, floating, or in front of what it is behind? | order and heights, in `craft.md` |
| Is there a moment where nothing is going on? | overlap, or shift one against another |
| Would you stop scrolling for it? | it is correct and dull. Step 2, with what you know now |

Expect at least three rounds. After each, change what is weakest, and look again.

## 6. Put it in the page

```bash
node <skill>/illustrations/scripts/draw.ts components/isoception/lib/illustrations/regions.ts -o components/isoception/illustrations/regions.tsx
```

It writes the component, and beside the drawings the two files they share: `illustration.ts` and `illustration-view.tsx`. The server sends the still moment, so nothing jumps, and it plays while it is in view. People who ask for less motion get the still.

The colours come from the site when it says so:

```css
:root { --il-accent: var(--primary); --il-page: var(--background); }
```

Not React? `illustration.ts` needs nothing else: put `<svg id="regions"><style>…</style><g>…</g></svg>` in the page with `styles(id, drawing)` and `frame(drawing, drawing.still, id)` in it, and call `play(g, drawing, id)` in the browser.

Look at it in the page, at its real size and on a phone's width. Then show it, with one line for each part of the copy and what shows it. That is how the user can tell you what is missing.
