# What makes it look made

## What it is made of

This is what people call style. Two pictures with the same idea are told apart by it, and it is decided before anything is drawn.

- **One material, and it does the work.** Choose what the picture is built from, and let the change happen *in* it: a sheet that folds, rows of fine lines that bend, threads that go tight, a stack of thin cuts, a surface that swells, a strip that winds up. If the change could happen to any box, the material isn't doing anything yet.
- **Fine marks, big shape.** Hundreds of small equal marks that together make one large, simple form look richer than ten big pieces with a heavy outline, and calmer as well. The form comes from where the marks are. It needs no outline of its own.
- **Light ink.** Most of the picture is thin and pale. The darkest line belongs to the one thing that it is about. When the camera comes closer, divide every `width` by how much closer it is, or the whole picture gets heavy.
- **It keeps its nature.** Paper bends at the crease and nowhere else, and what is printed on it folds with it. Threads hang until they are pulled. Work out how the material moves once, as one function from a place on it to a place in the room, and put everything through it: lines, words, marks. Then it looks real without any light or shadow.
- **Words belong to the material too.** They are printed on the sheet, cut in the plate, or written on the tag. A label that floats over the picture is the last choice.
- **No dolls.** Don't build people out of a cylinder and a ball, or any other shape: they look like game pieces, and say less than what people do. Show users by where they are, what they get, or what they typed: the land around a place that lights up, a message with their words, a pointer.
- **Things with weight.** One thing that moves well is worth more than five that move. It gets low before it jumps, stretches on the way, and lands flat; its parts come apart in the air and clap together; the ground answers. A few lines of code, and it is alive.
- **A circle with a dot in it is an eye.** Two of them are a face. For a spot on a map, take an open circle, and a ring that goes out from it.
- **Blocks are for blocks.** An outlined box is right for a key, a parcel or a tile. A country, a distance, traffic and time aren't boxes.

## Lines, light and colour

- **Like an engineering drawing.** Clear lines round things and thinner ones on them, soft grey sides, and no shadow, glow or gradient to make it look real. No hatching, and no dashed lines. Nothing on the floor but what stands there: no strokes, no grid. The pen does the rest: "Drafted" in `pen.md`.
- **Plain shapes.** Things people know, with the corners they have. No bolts, vents, aerials or lights to make it look technical.
- **Three weights of grey.** `edge` around things, `line` for what is on them, `faint` for what is hardly there. Something that isn't alive yet is drawn in `line`, and gets its `edge` when it wakes.
- **Three faces, each its own.** `solid` and `box` do it. In a shape of your own, the top is lightest and the side darkest.
- **The accent is what is alive**, and nothing else: what just happened, what arrived, what is working. It can cool down into grey as it gets older. Two things in the accent for different reasons, and it means nothing.
- **Curves in small pieces.** A curve is many short faces. Give each the stroke of its own fill, or seams show, and draw the outline over them as one line. A crest needs its own line, where the far side disappears behind it.
- **Room around it.** One thing in the middle of quiet paper. Let what goes on forever dissolve with `fade`, along its own direction and not across the page.

## Where to look

A picture can say everything and still be hard work. Decide for every moment what it is about, and turn the rest down.

- **One thing at a time.** What it is about now has its `edge`, its shades and the accent. Everything else of its kind goes back to `C.line` or `C.faint` on `C.top`, and comes up when it is its turn. Four equal things are four first things to look at, which is none.
- **Move closer.** Far enough away to see why, then close enough to see what. Long distances, whole maps and long rows want a `camera` (`pen.md`): wide for the cause, close for the moment that matters, and wide again. It moves with what it follows, and never by itself.
- **One clear outline.** Each big thing should be known from its silhouette alone, as large as a stamp. Take off every corner, notch and small piece that it is still itself without.
- **Everybody gets a turn.** When the copy lists things by name, each has its moment in the loop. One that is never visited is only a label.
- **Small is how it will be seen.** A card is about 500 wide, and a phone 340. Look at it there first. What can't be made out at that size isn't in the picture.

## What is in front of what

There is no depth here but the order you draw in. From the back to the front: smaller `x + y` first, and at the same place, lower first. For things that move past each other, collect them as `[x + y, art]` and sort in every frame. Look at the moments where they cross.

A long thing with something on it, like a shaft with wheels, is drawn in pieces: shaft, wheel, shaft, wheel.

## Words

- Few, small, in the drawing's own space: names of things, where a reader would ask "what is that?".
- The copy's own words, or the plainest there are. Never the title again, never a sentence, never a made-up number or customer. The project's own words go before yours.
- A word is not a way to show something. If the picture only works with the label, the picture isn't finished.
- **One name at a time** when there are several to choose from: the one it is about now, large, and facing you (`facing`, or the `camera`'s own, which stays the same size). It goes along with the thing, like the label under a pointer. The others can wait.
- **Say each thing once.** A thing gets its name or an icon, never both: "email" with an envelope over it says email twice. Keep the name when the copy says it, or when an icon would leave them guessing. Keep the icon when everybody knows it and there is no room for a word. What is really in the picture is not an icon: letters in a drawer named "email" show what the drawer holds.

## Interface

Most copy is about something a person does on a screen, so most pictures have a piece of interface in them. A window with grey bars in it says nothing. Build the one control that matters as a thing with weight: a switch that slides, a key that goes down, a list whose rows come out from under it. Put the real words on it. It moves because something in the picture moves it.

What really is on a screen may look like a screen: `text` with `font: "sans"`, in small and capital letters, on something that faces you (`view: "flat"`, or `facing` in a picture that is not). One piece, as large as it can be, and dissolved with `fade` where it goes on.

## Motion

- **One cause.** Find the number everything depends on (how far the shaft has turned, how many have come), and work out the rest from it. Then it can't look fake.
- **Contact is exact.** The rod stands on the cam, the hand is on the wheel, feet don't slide. Work it out, don't guess it.
- **Overlap.** The next thing starts before the last one is done. Repeated things are a little apart from each other, so that they are never all off at the same time.
- **Nothing pops.** Things come from somewhere: up from the ground, out of the rack, from beyond the edge. What has to appear fades with `clamp((x - 20) / 10)`, by place and not by time.
- **Slow enough to follow,** 8 to 15 seconds a loop, and somewhere to rest in it.
- **The end is the beginning** in a loop. Use `mod(t, loop)`, and spacing that divides the loop evenly. The script tells you when it doesn't close.
- **`still` is a poster.** The moment where every part of the copy can be seen at once. Choose it last. If there is no such moment, move the parts closer together in time.

## The second look

After the idea is clear at a glance, add one or two things that are only found later, and that are true: the measure drawn to scale, the empty place in the rack where something was taken, the shape that explains why it moves like that. Not decoration: each has to be a fact about the picture.

## Speed

A frame should take less than 4 milliseconds to work out, and the script says so when it doesn't. Use `keep` for what stands still, one path for a long line, and 40 to 60 pieces for a curve. Don't draw what is hidden.
