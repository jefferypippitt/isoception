# audio: it can be heard

For a figure that already has `touch`. Each key clicks as it goes down and again as it comes up, and the knob ticks as it turns. The browser makes the sounds: no audio files, and nothing to install.

It works on a figure that exists: find it as `edit.md` says. If its `motion` isn't `touch`, do `touch.md` first, then come back. If it has nothing to press or turn, say so, and offer `animate`.

It has to be on a React page. The figure itself doesn't change: the sound goes around it.

1. **Pick the sound.** Go by the device, and don't ask. `clicky` is a key with a click in it, like a white or blue switch. `soft` is one without, for quieter keys and for the buttons on a remote, a camera or a console.
2. **Write the shared file:**

   ```bash
   node <skill>/scripts/figure.ts components/isoception/lib/figures/acme-one.figure.ts --audio
   ```

   It draws the figure again and puts `audio-figure.ts` in `lib/`. Every figure with sound shares it, and it isn't written over once it is there.
3. **Wrap the figure on the page**, with a button that turns the sound on:

   ```tsx
   const [on, setOn] = useState(false);

   <FigureAudio on={on} sound="clicky">
     <AcmeOne />
   </FigureAudio>
   <button type="button" aria-label="Sound" aria-pressed={on} onClick={() => setOn(!on)}>…</button>
   ```

   Use the project's own button and its own speaker icons. `volume` goes from 0 to 100, and is 80 without it: `<FigureAudio on={on} volume={volume}>`. Add a slider for it when they ask.

## Rules

- **Off until someone asks for it.** Browsers stay silent until the first click, tap or key press on a page, and pointing doesn't count. The button is that click.
- **Always a way to turn it off**, next to the figure.
- **Sound is extra.** Nothing on the page may need it to make sense.
- **Don't download recordings**, and don't copy a maker's. If they have clips they may use, ask for the files.

## Changing how it sounds

"Deeper", "sharper", "quieter": change the numbers in `makeSounds`, in the project's `audio-figure.ts`. A `burst` is noise around one pitch: pitch in Hz, how narrow, how loud, how long in seconds.

| they say | change |
|---|---|
| "it sounds like a drum", "hollow" | take out what is under 1000 Hz, and make it shorter |
| "more clicky" | `snap` louder, or a little higher |
| "too sharp", "it hurts" | `snap` quieter, and lower than 4000 Hz |
| "quieter" | nothing in here: set `volume` |
| "too busy when I sweep across" | a longer `GAP` |

## Try it

You can't hear it, so say that, and ask them to listen. What you can check on the real page:

- nothing plays, and no `AudioContext` exists, before the button is pressed
- with it on, a key plays once going down and once coming up, and the knob ticks
- clicking a key the mouse is already over is silent: it is down already
- turning it off, or leaving the page, stops it
- a tap works at phone width
