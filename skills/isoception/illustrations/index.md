# Illustrations

A section says something; the illustration shows it happening. It comes from the section's own title and description, as a small isometric SVG that loops.

It isn't a figure. Nothing is measured or researched, there is no questionnaire, only one question at most, and it is never a real device. (A plain phone or laptop that could be anybody's is fine, when the section has one in it.) If the section is about a real device and they want that device, draw a figure: `<skill>/commands/new.md`.

## Pick the command

Take the word after `/isoception illustrate`, or work it out from what the user said. Then read that one file and follow it. Paths in these files start from this folder, `<skill>/illustrations/`.

| command | when | read |
|---|---|---|
| `new` (the default) | a section with no picture yet: isometric, objects that show the idea | `commands/new.md` |
| `edit` | change one that exists: a colour, the size, what is highlighted, or the section has new words | `commands/edit.md` |
| `animate` | change what moves or how fast, or bring a static one to life | `commands/animate.md` |
| `static` | one that doesn't move: "still", "no animation", for print, email or slides | `commands/static.md` |
| `logos` | real logos in a drawing, such as GitHub or Slack, or the user's own. Light and dark | `commands/logos.md` |

A new one moves unless they say otherwise. Don't ask which they want. For a new one that is static, read `new.md` and `static.md`.

It is always drawn, also for a section about a screen of the product. Draw what the claim promises, not the screen: that somebody is warned in time, not a list of alerts. If they want a screenshot or working UI, say that this skill doesn't make those.

## Rules for every command

- **The scene is the source.** It has the same name as the drawing, in `components/isoception/lib/`: `illustrations/regions.tsx` comes from `lib/illustrations/regions.ts` (`<skill>/SKILL.md`, "Where files go"). The first line of a component names it too, unless it was installed with shadcn, which drops that line. Change the scene and render it again with the same `-o`, `--accent` and `--static` as before. Never edit the drawing.
- **Leave alone what they didn't mention.**
- **One idea, one accent, one thing at a time.** What has more than one step is told in stages, and the object itself shows which one is on, never a bar or a caption: `commands/new.md`, step 3. Logos and a status keep their own colours. A change that adds a second takes the first one out.
- **A picture people know, not a machine to work out.** A map, a calendar, lanes: laid in tiles, with no text and no icons. `commands/new.md`, step 2.
- **A family, not copies.** Every drawing on a page has its own base and camera, and shares everything else: `commands/new.md`, step 2.
- **Look before you show**, in light and dark: `commands/new.md`, step 4.
