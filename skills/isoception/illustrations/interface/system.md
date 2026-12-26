# The system

All eleven kinds are made of this. `lib/kit.tsx` has it as components, so use those and you follow it. Sizes are in pixels.

## Paper

There are three layers, and each lies on the one before. The step between them is an edge, not a shadow.

| | ground | edge | corners | in the kit |
|---|---|---|---|---|
| the page | the page's own | | | |
| the tray | 2.5% darker | a 1 px ring, 10% of the text colour | 8 | `Tray`, with a `TrayHeader` of 40 |
| the sheet | the page's, or a little lighter in dark | a 1 px ring, 20% | 6 in a tray, 8 alone | `Sheet` |

- The sheet lies 4 from the sides of the tray. The corners fit into each other: 8, then 6, then 4 for what is in the sheet.
- A sheet has no large shadow. Only a `menu` floats, so only a menu has one.
- A piece is a tray with a sheet, or sheets alone. Never a sheet in a sheet in a sheet.

## Space

- A `Stage` is 240 high, or 420 for a hero. It never grows: what doesn't fit is cut off or left out.
- It starts at the same left edge as the section's text. `alert`, `menu`, `deck` and `map` stand in the middle.
- Rows are 40 high, 34 in a menu. Text starts 12 from the edge of its paper.
- Draw at real size. Wider than the space? Let it run off at the right. Never scale it down to fit.

## Text

- The project's own font. 14 for almost everything, medium for names and regular for the rest. 13 for what goes with it: a time, a note. 12 for badges and for lines of a log.
- One large number, 20, only in `calculator` and `window`.
- The mono font only where the real thing has it: `feed`, `terminal`, a shortcut.
- Three greys: the text colour, `muted-foreground`, and 70% of that. Two in each line, so that you know what to read first.

## Colour

- It is grey, and one thing has the accent: the part the title is about. `alert`, `feed` and `checklist` don't need it.
- `--il-accent` on a parent sets it, and `--il-on` the text on it. Without them it is the project's `--primary`.
- Green, amber and red are for a status, in a `Badge` or a thin bar, and nowhere else.
- Logos keep their own colours.

## Where it ends

`Stage` has a `fade`, and each kind has the one that is true for it:

| `fade` | says | kinds |
|---|---|---|
| `none` | this is all there is | `checklist`, `menu`, `calculator`, `deck` |
| `right-bottom` | there is more, and it's wider than this | `feed`, `terminal`, `picker`, `thread` |
| `sides-bottom` | there are others beside it | `alert` |
| `sides` | it goes around | `map` |
| `bottom` | the page goes on | `window` |

Never put what matters in the last third of a side that fades. And never add a fade because it looks soft.

## Time

One clock, `useClock` in `lib/use-clock.ts`. Everything on screen is worked out from it.

- **Only move if the promise is about time.** `checklist`, `picker`, `thread` and `menu` stand still. `calculator` moves when someone uses it.
- A new thing every 1.5 s in a feed, 3 to 3.5 s for a card or a place, 5 s for an alert, because people have to read it.
- Moves take 500 ms, fast at first and soft at the end: `MOVE`. The rest of the time it is still.
- What causes something and what follows change together: the reading and its message, the command and its answer.
- The clock waits when nobody sees it, and when someone points at it. With reduced motion it stays at `start`, so choose a moment that is a good picture.
- To look at one moment, make it stop there: `useClock(4200, 0)`. Change it back.

## What it needs

React and Tailwind CSS 4, with the colours of shadcn/ui (`background`, `foreground`, `muted-foreground`, `primary`) and its `cn`. With other names for those colours, change them in `kit.tsx`. Without Tailwind or React, say so, and offer a drawing.
