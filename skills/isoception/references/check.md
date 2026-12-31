# Before you show it

Most second passes come from something here. Take the pictures first, then go down the list with them open, and fix what you find before the user sees it.

## Take the pictures

You need a photo of the product, or the maker's drawing saved as an image. The best one shows a whole face with all four corners in sight. Keep it in the temporary folder, never in the project.

```bash
node <skill>/scripts/look.ts <the figure> -o <temp folder>/look --photo <temp folder>/front.jpg --face front --corners "12,80 910,76 915,300 14,310"
```

Run it with no options to see them all. **Open every picture it names:**

- `poses.png`: the figure in light and dark. One that folds is in every pose.
- `photo-1.png`: the photo beside the drawing. With `--face` and `--corners`, also the photo laid on that face, with the drawing over it in red.
- `flicker.png`: only when something that folds flickers. Each row is one moment and the next: what differs is what jumps.

**Reading the red lines.** The corners go clockwise from the top left of the face, as it is in the photo. Where they are rounded, give the place where the two edges would meet. Then:

- everything is off the same way: your corners are off. Correct them and run it again
- one thing is off and the rest fits: that part is wrong. Correct the part, and its fact
- something in the photo has no red line: you forgot it
- what stands out from the face, such as a button, leans a little: that is fine
- one with curves (`.curve.ts`) has perspective, and its face is a part: `commands/curve.md` says which corners to give. If it drifts more and more to one side, the angle is off

Lay a photo on each face that has something on it. Without a good photo of one, compare by eye, and say so at the end. It needs Chrome, Edge or Chromium, and opens no window. If it finds none, it says which pages to open.

## The list

1. **Every camera, button, port, speaker and hinge.** List them from the source, face by face, then find each one in the drawing. Front cameras are the ones that get forgotten. If one can't be seen from here, turn the device or say so.
2. **Each is on the right side,** at the right end, and the size it should be.
3. **The accent is on the part itself.** If it is about the hinge, the hinge has the colour, as it looks on the real thing. Never a stripe or a patch across a screen or an empty face.
4. **Screens are plain,** in light and in dark. Look for faint bands and lines on them in dark.
5. **It says what they asked for.** Words only if they chose them.
6. **If it moves, nothing stalls or flickers.** Watch the loop twice. It rests where it means something, and never half way. No part jumps in front of another from one moment to the next. For one that folds, `look.ts` tests every angle: it has to say `flicker: none`.
7. **The moving parts work like the real ones.** Compare a close photo of the hinge with yours: how many pieces, which half each belongs to, and what joins them.

Tell the user what you left out and what you estimated. If they gave you a drawing, name anything on it that isn't in yours.
