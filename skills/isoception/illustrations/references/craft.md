# What makes it look made

## Lines, light and colour

- **Three weights of grey.** `edge` around things, `line` for what is on them, `faint` for what is hardly there. Something that isn't alive yet is drawn in `line`, and gets its `edge` when it wakes.
- **Three faces, three shades.** `solid` and `box` do it. In a shape of your own, the top is lightest and the side darkest.
- **The accent is what is alive**, and nothing else: what just happened, what arrived, what is working. It can cool down into grey as it gets older. Two things in the accent for different reasons, and it means nothing.
- **Curves in small pieces.** A curve is many short faces. Give each the stroke of its own fill, or seams show, and draw the outline over them as one line. A crest needs its own line, where the far side disappears behind it.
- **Room around it.** One thing in the middle of quiet paper. Let what goes on forever dissolve with `fade`, along its own direction and not across the page.

## What is in front of what

There is no depth here but the order you draw in. From the back to the front: smaller `x + y` first, and at the same place, lower first. For things that move past each other, collect them as `[x + y, art]` and sort in every frame. Look at the moments where they cross.

A long thing with something on it, like a shaft with wheels, is drawn in pieces: shaft, wheel, shaft, wheel.

## Words

- Few, small, in the drawing's own space: names of things, where a reader would ask "what is that?".
- The copy's own words, or the plainest there are. Never the title again, never a sentence, never a made-up number or customer.
- A word is not a way to show something. If the picture only works with the label, the picture isn't finished.

## Interface

A window with grey bars in it says nothing. When the copy is about an interface, build the one control that matters as a thing with weight: a switch that slides, a key that goes down, a list whose rows come out from under it. It moves because something in the picture moves it.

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
