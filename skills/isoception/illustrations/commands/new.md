# new: draw a section

This is for a drawing. For a real piece of the product, read `interface/index.md`. Not sure which? `index.md`, "Which look?".

## 1. Read the page

- Find the sections: the files or page the user named, else the landing page's components. For each one take the exact title, the description, and the size of the space the art goes in. With only pasted copy, use that.
- Take the accent from the app's own styles (its primary colour, for light and for dark). Look at how round its corners are and what else is on the page. See how it goes dark (step 5), since that decides an option for every render.
- No sections and no copy anywhere: ask for the title and description. Otherwise don't ask, build.

## 2. Decide what to show

Drawn or interface is settled in `index.md`, "Which look?". For what is drawn, write one line per section before drawing any of them:

> **claim** (what changes for the reader) → **picture** → **event** (the verb, as one movement) → **accent** (the one part the title is about) → **base** → **camera**

### The claim

- **Draw the claim, not the category.** "Backups you never think about" is a new copy landing on a stack by itself. A database icon is the category.
- **Take nouns and numbers from the copy.** "Every hour, thirty days" becomes a plate that lands by itself, and thirty of them in a row. Don't invent statistics, customers or features.
- **Does this represent the section?** Take the description apart: who, does what, to what, and what comes out. "A lead agent splits a goal into tasks, hands them to specialists, and merges their results into one answer" has a lead, a goal, tasks, specialists, an answer, and three verbs. Each noun has to be a part you can point at, and each verb a move you can see. Missing one? Then it isn't the picture yet.

### The picture

**Does the copy list things?** "Databases, caches, object storage and worker queues" is four things. Draw all four, as what they really look like, together in one place people know ("Where a list lives", below). Count them against the copy: every noun there, none that isn't. No metaphor: a bridge, a race or a lock that stands for the list has to be worked out first, and the drawing should be read. A metaphor is for a claim with no things in it, such as "nothing slips through".

**Start from one everybody already knows.** Not a machine you made up, however clever: nobody has seen it before, so it would need labels, and labels are a sign that the picture is wrong. A world map needs none. Ask what people would draw on a napkin for this claim, then lay it in small tiles on a base of its own:

| the claim is about | the picture | what is picked out | base | camera |
|---|---|---|---|---|
| where: regions, close to you | a world map | the one region beside the people | one plate | `high` |
| what there is: a list of parts, services, resources, tools it connects to | one place that has them all: "Where a list lives" | what each one does, one after the other | the place | the place's |
| what sits where: access, seats, stock | a floor plan, a board of places | the places that are yours | one plate | `high` |
| who does what: teams, steps, handing over | a team, a place for each | the pieces on their way | islands, with stepping stones between them | `turned` |
| when: history, remembering, schedules | a calendar, a tile for each day | three days, months apart | a small foot, with the pages standing on it | `low` |
| what is kept: backups, versions | a row of equal plates, one for each | the one that just landed | a small foot, with the plates standing on it | `low` |
| checks: tests, scores, what may pass | a race, with the same marks across every lane | the one lane with no gaps | long separate lanes, and what they lead to | `high` |
| who decides: approvals, permission, a person in the loop | a desk with a person at it, and what waits in line in front | the one that gets its yes | a long floor, with a gate that is a low wall | `standard` |
| how much: usage, limits, a warning | a row of bars, a field that fills | what goes over the line | a long strip | `low` for bars, `high` for a field |

Name the picture in one or two words. If you can't, or if it needs "a kind of", keep looking. The table is a start, not a list to choose from: a claim it doesn't have gets a picture of its own.

### Where a list lives

Most sections with a list could be a floor plan, and then they all look the same. Ask how the things belong together, and take the place that has it:

| the things | the place | base | camera |
|---|---|---|---|
| are side by side, and one in the middle uses them all | a floor plan, a room for each | one floor with two high walls behind | `standard` |
| are stops that the same thing goes through | a shop, a kitchen, a workshop: one place for each stop, in the order of the copy | one floor, with the way through it | `turned` |
| are on their own, and people come to them | a street, with a front for each | a long pavement and a row of low buildings | `low` |
| rest on one another: layers, plans, departments | a building cut open, a floor for each | a small plot, with the floors standing on it | `low` |
| come together as a set: what is included, a kit | an open case or a laid table, a place cut out for each | one flat tray | `high` |

- **Look at the scenes that are there already**, in the project's `lib/illustrations/`, for other pages too. A place one of them has is taken: choose the next that is true.
- **The things are the stages**, one for each, in the order of the copy. Copy like this has no verb, so give each thing the one it is known for: products are put on the shelf, an order is hung up, a payment lands in the till, a parcel is driven off.
- **The same few go all the way.** Three products are sold, paid for and sent, and they are the accent from the first stage to the last. That is what makes a list one story.

### The base and the camera

Tiles, lines, greys and the accent are the same in every drawing, and make them a family. The base, the camera and the moment are what makes each one itself.

- **The base says what it is before anything moves.** Cover everything that stands on it: a track still looks like a track. If it would do for any other section, it's only a tray.
- **There are four cameras and no others.** Pick the one that shows the side with the meaning on it: `low` for faces, `high` for the ground, `turned` for a way that leads up and to the right, `standard` when neither matters more.
- **Fill the card.** The drawing should reach most of its width and at least two thirds of its height. A long base seen `turned` or `low` ends up a thin strip: shorten it, or use `standard`.
- **The moment the accent arrives differs too**: it lands, fills a row, comes up out of a stack, travels. Not the same one twice on a page.
- **On one page, no two share both base and camera,** or a picture and an event. Two sections with the same row in the table: change the picture of one. Give each scene, also one that is alone, `page` (the same word for all of one page) and `base` (one word, such as `'islands'`). The script compares it with the other scenes in its folder and warns. Changing the word to quiet the warning changes nothing: change the drawing.
- **They share the rest**: the accent, the length of the loop (within a second or two) and, side by side, the size of the drawing.

### The examples

Read the one closest to yours to learn the format, then compose your own. Don't reuse its objects unless the claim is the same. `islands`, `calendar` and `lanes` were made for one page: the same family, three bases, three cameras. `rooms` is a list of things in one place, with the most parts: read it for how it is built, not for its two walls. `atlas` stands alone, and shows best what to aim for. For a list, points 2 and 3 hold inside each room or stop, not for the whole:

1. **The background carries the meaning.** The map is flat, pale and small, in `shade` tiles of one size. It is never the event. It tells you what you're looking at before anything moves.
2. **A lot of the base is empty.**
3. **One kind of thing stands on it, many times.** Nine regions are nine equal small stacks. They differ only in where they are, and that is the point.
4. **The copy's own facts are the data.** Nine regions, in their real places. Keep them as a list at the top of the file, so that they can be changed.
5. **One is picked out, by what happens around it.** People light up, the app lands on the region beside them, and it answers. You see why it's that one.
6. **The accent is for what happens**: the cause, the thing itself, its answer. Everything that was already there is grey.
7. **Paths run square along the tiles**, on the base, and only while they're in use.

## 3. Write the scene

**Logos?** Does the copy name real products, such as GitHub or Slack? Use theirs: read `logos.md`. If it names none, but a part of the picture stands for one (the tool a specialist works in, the model that is tested, the apps it connects), ask once, for the whole page:

> Which products does this work with? I can put their real logos on it. (Or none: it works without.)

Don't guess, and don't wait for the answer to begin: draw it plain, and add them after. A calendar or a map has no such part, and "an agent" or "an app" names nobody, so don't ask.

Read `references/format.md`. Save scenes at `components/isoception/lib/illustrations/<section>.ts` (`<skill>/SKILL.md`, "Where files go"), and keep the copy in `section` so the art can be redrawn when the copy changes.

- **One idea**: the tiles, one or two kinds of small object on them, many of each, and one that is picked out. A list needs more kinds: one or two for each thing it names, and still one that is picked out.
- **No text and no icons**: no labels, names, numbers or scores. A count is that many things. The script warns about each. Only a real logo may come in, when the copy names the product.
- **A loop is told in stages.** It plays by itself and people join in the middle, so they must see at any moment where they are. Write the stages down before any part: 3 to 5 of them, one for each verb in the copy, in its order, plus the state it starts from. For a list, one for each thing (step 2). "Splits a goal into tasks, hands them out, merges the results" is Goal → Split → Work → Merge.
  - **One stage, one move.** Something happens, then all of it stands still for 0.8 seconds or more. Nothing from the next stage starts early.
  - **Each stage changes what you see**, enough to tell their pictures apart. Two that look alike are one stage.
  - **Each stage has a move you can follow across the drawing**, from where it starts to where it ends. A short line between two parts, half hidden by one of them, is not a stage: let the thing itself travel, over open ground.
  - **What a stage has lit stays lit** until the first stage clears it. Only paths go out when their stage is over.
  - **The object shows the stage, nothing else does.** No bar, no dots, no step numbers, no caption under the drawing. What stands where, and what has changed about it, have to be enough: one block on the lead, four on the specialists, four fields filled in, one block on the answer. If you miss a progress bar, the stages look too much alike.
  - **The way back is part of the story.** The first stage clears the old round and brings in the new one: the finished block lifts off, then a new goal lands. Never play it backwards, never cut.
  - 2 to 3.5 seconds each, 8 to 13 for the whole loop. The format is in `references/format.md`, "Stages".
- **Only one verb, and no list?** Then it is one event and needs no stages: `keys`, 5 to 7 seconds, at least a third of it at rest. Things move because of each other: people light up, then the app lands beside them.
- **`still`**: set it to the moment that explains the claim best. It's what people with reduced motion see, and what shows before the animation starts.
- **Sizes**: 460×320 for a card (460×340 with stages), 760×440 for a hero. A hero gets a wider composition, not a bigger card.

### What makes it look made

A few plain boxes look like clip art, however well placed. Every piece needs these:

- **People** are `{ type: 'person', at, size }`: round shoulders and a head, always the same one. Don't build your own from slabs. Small and `soft` for a crowd, one larger or in the accent for the one it is about.
- **Many, not few.** 20 to 60 solids or more, from loops (tiles drawn as marks don't count): fifteen plates and not three, nineteen bars, a tile for every day. Draw as many as there would really be.
- **Three weights of line.** `line: 'strong'` for the part that matters and what touches it, `soft` for the rest, `faint` for what is old, far or switched off. The step from one to the next is what gives depth.
- **Faces with something on them.** A `frame` inside each large face, then its tiles. No top over about 60 units stays blank. The sides may.
- **One grid.** Pick a step (9, 12, 34) and place everything by it, so edges line up across parts.
- **It hangs together.** One base, or several that are clearly one set: the same height, the same line, the same gap. No two parts are strangers: a path of tiles joins them. The ground around it stays empty: no shadow, no lines, nothing dashed.
- **What moves follows the tiles.** A lane, a row, a road: you can see where a part will go before it goes there. What is new drops in from above, a short way, and lands.
- **What was there is still there at the end.** Four layers leave the lead and four make up the answer. Nothing turns into something else on the way.
- **Detail has a job.** Each tile is a place, a day, a test. Screws, vents and slots that only look technical have none: leave them out. Every line ends on an edge or on another part.
- **Solid until it's gone.** Parts lift or land as solid things and appear or vanish within 0.1 seconds, at the far end of the move. A slow fade shows the insides and looks cheap.
- **Parts leave one after the other**, 0.05 to 0.2 seconds apart, the outer one first, and come back in the opposite order.
- **No callouts.** Nothing points at a part to name it.
- **States hand over.** The new plate arrives as the old ones move back. Something always leads to the next thing; nothing just appears and resets.

## 4. Render and look

```bash
node <skill>/illustrations/scripts/illustrate.ts components/isoception/lib/illustrations/*.ts --accent "#5b5bd6,#8f8ff5" --sheet <temp folder>/sheet.html
```

Fix every error and warning. If the site needs `--dark class` (step 5), give it here too. Then open the sheet, which shows each piece beside its copy in light and dark, below that every stage twice, on its way and at its end, and at the bottom each end again, large. Go over those corner by corner: one that is bare or wrong shows there first, and "clean" from the script only means that it found nothing. Reject and redo when:

- with the title and the description covered, you can't say in one sentence what the section says. Ask it of the `still` too, since some people only see that one
- beside the others on its page it looks like the same drawing with other things on it: same outline, same angle. Look at the row of them from across the room
- or the opposite: they no longer look like one set. Then the tiles, lines or greys differ, not the cameras
- the copy names something you can't point at, or the drawing holds something you have to explain
- the event isn't clear within one loop, or something moves for no reason
- you can't tell the stages apart. Look along the row of stages in the sheet: it should read like a strip of comics with its captions covered
- somebody who hasn't read the copy can't name the picture ("a map", "a calendar") while it stands still. Then no label will save it: step 2 again
- it looks like a machine, a city or a circuit board, and the copy is about none of those
- it looks bare: large blank faces, one weight of line, or fewer than about 15 solids
- a part floats, or hides the accent
- two pieces look like the same picture
- it looks like a known company's art (step 6)

If you can't see a browser, say so, and say the art was only checked by the script.

## 5. Put it in the page

```bash
node <skill>/illustrations/scripts/illustrate.ts components/isoception/lib/illustrations/regions.ts -o components/isoception/illustrations/regions.tsx --accent "#5b5bd6,#8f8ff5"
```

The component is named after the file: `regions.tsx` has `Regions`, and `site-map.tsx` has `SiteMap`.

```tsx
import { Regions } from "@/components/isoception/illustrations/regions";

<Regions className="w-full" />
```

`.svg` gives a file, `.tsx` or `.jsx` a component that works on the server. No client script. Inline the SVG rather than using `<img>`: only inline art follows the app's theme class and fonts. In a plain HTML page paste the `.svg` where it goes, and again after every change.

**How does the site go dark?** Look before you render, in its styles and its theme script:

| the site | render with |
|---|---|
| follows the system, or sets `.light` as well as `.dark` (or `data-theme`) on a parent | nothing: that is the default |
| only ever adds `.dark`, or has no dark mode at all | `--dark class` |

Get it wrong and somebody whose computer is dark sees a dark drawing on a white page. So look at the page once with the system set to dark and the site set to light. The sheet can't show this, since it sets both itself. No page you can run? Then search the file: with `--dark class` there is no `prefers-color-scheme` in it.

Colours can come from the app's CSS instead of `--accent`:

```css
:root { --il-accent: var(--primary); --il-page: var(--background); }
```

The value must be a full colour. If the app keeps bare numbers in its variables, wrap them: `hsl(var(--primary))`.

The `--il-` names are apart from a figure's `--iso-accent`. With both on one site, set both to the same colour.

The art is hidden from screen readers, since the copy beside it says the same. If it stands alone, set `label`.

It has to fit any web app, so look at it where it will live: on their background, with their accent, at 320 wide, and in the way they switch to dark. It brings its own styles and needs no library.

End by listing each section with its one-line idea, and where the files are.

## 6. When the user names a site they like

Take the method, never the drawing. Study how it carries an idea: how many objects, what moves, how much is left empty. Then compose from the user's own copy. Never copy or trace its paths, marks, characters, layouts or wording, and don't rebuild one of its scenes with new labels. Real logos have their own rules: `logos.md`.
