# touch: it can be used

`motion: 'touch'` is for a device with keys or a knob. It stays shut and says nothing: each key goes down under the pointer, and the knob turns.

It works on a product, or on a figure that exists. For a product that isn't drawn yet, follow `new.md` with this file: what to say and how it moves are already answered, so don't ask. For one that exists, find it as `edit.md` says and change only what is below. If the device has nothing to press or turn, say so, and offer `exploded` or `animate`.

1. **Keys.** Give each one its own part, with `press`: how many mm it goes down, which is the key's real travel, from a source like any other. Join them with `of`, so all the keys are one component. Each still goes down alone.
2. **One knob.** `turns: 270` is how many degrees it turns, end to end. It has to be round and lie flat (`axis: 'z'`). Put a notch near the rim among its `top` marks, or nobody can see it turn: draw it where it points at the middle of its range. Add `press` if the real one can be pushed.
3. **Its lights.** `lights: '<id>'` names a part with a row of dots on its top. The knob lights them one after another, in the order you wrote them.
4. **Set the brief:** `motion: 'touch'`, `view: 'closed'` and `labels: 'none'`. Marks with `keys` hold still.

```ts
{ id: 'esc', of: 'keys', at: [6, 80, 19], size: [16, 16, 8], taper: 2, press: 4 },
{ id: 'knob', name: 'Knob', at: [90, 80, 19], size: [36, 36, 8], r: 18, tone: 'accent', turns: 270, lights: 'bar',
  top: [{ type: 'path', d: 'M18 1V5' }] },
```

## What it needs

Keys are CSS alone, in a component or an `.svg`. A knob needs a React component, and the same two packages as `live`: ask first, as `references/live.md` says. The script then writes `touch-figure.ts` in `lib/`.

People can drag the knob around, press it to switch its lights, or reach it with Tab and use the arrow keys, Home, End and Enter. The keys are for show, so Tab goes past them.

## From their own code

```tsx
<AcmeOne value={volume} onValueChange={setVolume} lit={on} onLitChange={setOn} />
```

`value` runs from 0 to 100. `defaultValue` and `defaultLit` only set where it starts.

## Sound

It is silent. If they want to hear the keys, go on to `audio.md`.

## Try it

In the preview the keys work and the knob doesn't, since that page has no React. On the real page:

- run the pointer across the keys, slowly over their edges: none may flicker
- a key that is down doesn't cover the case in front of it
- turn the knob with the mouse, with a finger at phone width, and with the keyboard alone
- look at the ring around the knob after pressing Tab, in light and in dark
