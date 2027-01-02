# new: a picture for a section

Most of the work is the idea. Spend at least as long on steps 1 to 3 as on the drawing.

## 1. Read the project, and take the sentence apart

Get the exact title and description from the page, or from the user. With neither, ask for them.

Then read `references/project.md`, and do what it says: the accent, the words, the screens and the examples are in the project already. You end up with five to ten real things, each with the file it comes from. Don't ask for anything you can find there.

Write down every part of the copy: each thing, each verb, each number, each promise. This becomes `says` in the file, and the picture has to show all of it.

Then fill in this line, in plain words:

> **You** (what the person does) **, and** (what they see change) **.**

It is a moment in the product, not a comparison. "You move the slider, and the price under it changes" is one. "Your data is a river" isn't: nobody does anything in it. If the copy is about something that happens by itself, say who starts it or who notices.

And two more:

- **What is in it?** The words, names and things that would really be there, from the project, or else of the kind the reader has on their own screen this week: what somebody types, what is on the list, what the message says. They are what makes a picture about this sentence and no other. No customers, no numbers that sound like a claim.
- **What was wrong before?** The wait, the cost, the fear this takes away. Often it is the best thing to show just before the change.

**The test for each of them:** would the person who reads this page have it in front of them this week? If it is there because it draws well or closes the loop well, it is filler. Replace it, and find another way to draw it or to close the loop. Seasons on a page about pull requests are filler.

**Then see if there is a scene.** Fill these in from the copy, or from what the user said with it:

> **Scene:** we are looking at (one thing or place), made of (what).
> **Happens:** (who or what) does (what) to it, and you see (the change).

"Command line meets coding agent. Deploy, tail logs" has one: a command line, and two who type in it. "Apps, databases, and cache scale with traffic" has none: three nouns, and something they do. Drawn as it stands, that becomes three icons in a row. Nouns in a list are parts of one thing, and you have to find the thing.

- **The user gave a scene:** it is the first of the five, and the one to beat. Keep to what they don't want.
- **The copy has one:** go on, and choose yourself.
- **Neither:** go on too, but in step 3 the user picks from the sketches.

Is it one of several sections or features on a page? Do "More than one" below before going on.

## 2. Think of five pictures

Start with **the plainest picture**, and make that the first of the five. Two questions give it to you: *where does this happen?* (the world, a day, a screen, a desk), and *what does the product put there?* (a database, a message, a payment). Draw the first in the form everybody knows, and let the second do in it what the verb says. "Deploy close to your users, in 9 regions" is the earth with nine circles on it, and a database that jumps from one to the next. That is enough of an idea. What makes it good is how it is drawn and how it moves.

Then **the thing itself**: what would be in front of this person, or in their hand, at that moment? Make it big and real, and let the change happen to it. One or two of the five come from there.

For the rest:

- **Make a quantity a shape.** Not a number beside a thing, but the thing as big as the number.
- **Make time a place.** What happened runs along a line, and now is where it stops.
- **Cut it open,** or pull it apart, and show the inside that does the work.
- **Show the problem and the way out** in the same object: what gets stuck, and what gives.
- **Follow one thing** all the way through, and leave its trace behind.
- **Let the thing break one rule**, and only one. Take what stands in the way in this sentence (the distance, the wait, the weight, the mess) and do to it what nobody can do in real life: fold the distance away, pour it out, peel it off, wind it up. The rest stays true. It can make a picture that people remember, and it can just as well make one that has to be explained. Against the plainest picture it has to win clearly.
- **Say it with something else**, a metaphor. This is the last resort. It has to be one that everybody already uses for this, and what is on it still has to be from step 1.

**The cover test.** Cover the copy, and name what is in the picture. Then guess the title. If the title isn't among your first three guesses, the idea needs its caption to work: throw it out, however clever it is. Most metaphors go here.

Throw out as well what anybody would have drawn: racks of servers, clouds, shields, gears for "settings", a stack of blank slabs, boxes joined by lines, a window with grey bars for text, a robot next to a screen. They show the category. The thing itself is not a cliché when it holds real words and something happens to it. An empty one is.

## 3. Choose what it is made of, and lay it out

For each of the five, write down in a few words **what it is made of**, and how the change shows in that: "the earth in short dashes, and they light up in a wave where the database lands". Read "What it is made of" in `references/craft.md` first. Slabs with an outline are the first thing that comes to mind, so they are at most one of the five, and only when the thing really is a block. What another drawing on the page is made of is used up, like its layout.

Then choose **from where it is seen**. There is no usual answer, and `view` has to be written in the file. Ask for each one what it gives *this* picture:

| | for | not for |
|---|---|---|
| facing you, `view: "flat"` | what is known by its outline or its face: a screen, a chart, a card, a clock, a list, a sign | things whose height or depth is the point |
| round, `globe` in a flat view | the world, places, distance, anywhere and everywhere | one single place |
| isometric, `view: "iso"` | things that stand on each other, fit together, or have a top and sides that both say something: a stack, a machine, a parcel on its way | flat things laid down at an angle only to look technical: they get smaller and harder to read |

If the other drawings on the page are isometric, that is a reason against it, not for it.

The same object can be a dull picture or a good one. It depends on where it is seen from, how close, and how it is put together. So give each of the five a layout from this list, and no two the same:

| layout | how it is built | fits when the copy |
|---|---|---|
| `control and result` | what you touch is in front, what it changes is behind it, and both are in sight | says do this, get that |
| `pulled apart` | the layers of one thing, with air between them, in the order they belong | says what it is made of, or what is underneath |
| `packed` | many different parts that fit together into one block. One is just going in | lists things, or says everything in one place |
| `fanned out` | the same thing at several moments or in several versions, one behind another. One comes forward | is about history, choices, versions, compatibility |
| `facing you` | `view: "flat"`: cards or a panel seen from the front, one large and sharp, the others smaller and paler behind it | is about which one, about a product's own screen, or about tools with a name |
| `close up` | one real piece of an interface, large, and cut off by the edge of the picture, where it dissolves | is about one control, or how quick and easy it is |
| `along a track` | something travels from one end to the other, and is different when it arrives | says from here to there, a process, a deploy |
| `from above` | a board, a map or a table, looked down on with `view: "flat"`, with things lying on it | is about place, order, or who has what |
| `one of many` | a field of the same small thing, and one that isn't like the rest | is about finding, scale, or the exception |
| `cut open` | one big solid with a corner taken off, and something at work inside | is about what it does for you out of sight |

Or one of your own: describe it in two or three words in the same way. Say it in the file, as `layout`.

Look at the other drawings in `components/isoception/lib/illustrations/`: their `layout` line, and their first picture. **What is on the same page is used up,** the layout as well as the object. The script tells you when two say the same.

Then choose. Put each idea against the list from step 1, and take the one that:

1. passes the cover test
2. has a place for every part of the copy, without a second scene to fit one in
3. has one big shape you would know at the size of a stamp, and it isn't just a box. With more than one, say which it is about at each moment
4. moves because of what the person did, not to decorate
5. has something in it to read or find at a second look, and it is true
6. has one thing in it that surprises, which is also the thing the sentence promises

None of them does all six? Think of five more. Don't draw the best of a weak list. **Sketch the best three** before you choose: 20 rough lines of code each, two moments, no words and no finish. Look at them next to each other. An idea that sounds good is often a dull picture, and the other way round.

**No scene in step 1? Then the user chooses.** Keep the sketches in a temporary folder and take a still of each with the script from step 5 (what it says about the copy and the loop doesn't matter yet). Each is one thing, not one for every noun. Show the three, each with its Scene and Happens line and the one you would take, and ask which. Wait for the answer before you draw. None of them? Ask what is wrong with them, and sketch three others. With several features, ask once, for all of them together. When there is nobody to ask, take the best one, and say at the end that the copy had no scene and what you chose.

Otherwise tell the user the idea in one sentence, with its layout and what it is made of, and go on.

## More than one

Plan all of them before you draw the first, and show the plan to the user as a table: for each, the line from step 1, the object, the layout, and where the accent is.

- **The same hand.** One look, one accent, one size of lettering, the same corners. Nothing else has to be the same.
- **Another layout in each, and not all from the same angle.** With three or more, use at least two of: facing you, round, isometric.
- **Another rhythm.** One is a single big thing, one is many small ones, one is nearly still. Not every one is a row of three.
- **One story.** They are about one product, so the same things turn up again: the report that is scheduled in the first is the one that waits to be sent in the third. Take one or two real names from the plan through all of them.
- **Side by side,** each has to be told from the others when you squint. Look at all the stills next to each other before you call it done.

One drawn on its own, later, joins the ones that are there: read their files first, and carry on their story.

## 4. Draw

Read `references/pen.md` for the tools and `references/craft.md` for what makes it look made. Then read one of `examples/`, for how such a file is put together: `regions.ts` (a globe in fine marks, and a thing that jumps with weight), `terminal.ts` (facing you: a command line on a drum, and two who type in it) or `doorstep.ts` (isometric: one thing followed through many places, by scroll). They are there for the code. Don't take their ideas, or their kind of idea.

Save it as `components/isoception/lib/illustrations/<name>.ts`.

1. **The big shapes first,** plain, at the moment that says it best. Look at it. If it doesn't say it now, details won't help: change the shapes, or go back to step 3.
2. **Then time.** The whole thing is a function of `t`, so each part's place comes from the same few numbers as what causes it.
3. **Then the detail**, lines and words.

## 5. Look, and be hard on it

```bash
node <skill>/illustrations/scripts/draw.ts components/isoception/lib/illustrations/regions.ts --look-at <temporary folder> --accent "#5b5bd6,#8f8ff5"
```

It checks the copy, the loop, the lettering and the speed, and takes pictures of every moment: in light, in dark, and as small as on a phone. Open them. `--at 3.2` gives one moment, large: use it for the moments where things cross, land or turn, which is where drawings break. Then open `<name>-live.html` and watch it play.

Ask of the pictures, not of the code:

| | if not |
|---|---|
| Cover the copy. What is it, and what did somebody just do? Is that the sentence? | the idea is wrong, or its cause is hidden: step 2 |
| Put it next to the others on the page. Is it laid out like one of them? | step 3: another layout |
| Is there something in it to read that could only be about this copy? | put the real words and things on it |
| Go through everything with a name or a meaning in it. Is it from the project, or from the reader's own week? | it is filler: "What is in it" in step 1 |
| Go through `says`. Can you point at each one? | show it. Don't write a word beside it instead |
| Take away the movement, the labels and the accent. Is the still, in grey, worth looking at? | the style is missing, and more of those three won't help: "What it is made of" in `craft.md` |
| Would it lose anything if it faced you instead, or were round? | if not, it has the wrong angle: step 3 |
| Is there something in how it moves or is drawn that nobody else would have done? | more care for the one thing that happens, not more things |
| Squint. Is there one shape, and does the eye land on what matters? | make it bigger, turn the rest down, and take the accent off it: "Where to look" in `craft.md` |
| Look at `<name>-phone.png`, which is as small as on a phone. Can you still read it, and say what happens? | fewer pieces, larger words, or the camera closer |
| Does the copy name several things? Does each get its moment? | visit every one in the loop |
| Is anything there that says nothing? | take it out |
| Is anything said twice, such as a name with an icon of the same thing? | keep one: "Words" in `craft.md` |
| Does it look drafted: clear outlines, thinner lines inside, soft grey sides with nothing on them, a clean floor? | "Drafted" in `pen.md` |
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
