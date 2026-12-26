# exploded: taken apart, with callouts

The device comes apart in layers, and **every part it is worth knowing has a callout: its name, on a line to the part**. The callouts come with it. Don't ask whether they want them, and don't leave them out: a figure without them is `plain`.

It works on a product, or on a figure that exists. For a product that isn't drawn yet, follow `new.md` with this file: what to notice and what to say are already answered, so ask only which one, and how it should open.

1. **Find out what is inside.** Search for a teardown or service manual of this exact model (the maker's repair guide, a parts list, photos of one taken apart). If there is none, ask: draw the usual insides for this kind of product, marked as estimated, or keep it closed?
2. **Choose 3 to 5 layers.** More than that and nobody can follow it. Small parts ride with the layer they are fixed to, so they share its `lift` or sit a little above it.
3. **Place the insides in the closed product**, with `inside: true` so they are left out of the closed view. Give the frame a face with `fill: 'hole'` so it reads as hollow.
4. **Set the lifts.** The bottom layer has none. Leave a gap between layers of about a third of the product's depth on screen: enough to see each one, close enough to read as one thing. Lift along z unless the product really opens another way.
5. **Name the parts.** Six to a dozen: every layer, the part the figure is about, and what people would ask about. Names come from the source. Screws and brackets stay unnamed. A part made of several boxes has the name on one, and `of: '<its id>'` on the others.
6. **Choose how it opens**, and with it how the callouts show. Always `view: 'exploded'`, and:

| it opens | set | callouts |
|---|---|---|
| when you point at it: the default on a React page | `motion: 'live'`, `labels: 'none'` | built in: each one appears as you reach its part. Read `references/live.md` |
| as the page scrolls | `motion: 'scroll'`, `labels: 'parts'` | they appear as it opens |
| on a loop | `motion: 'loop'`, `labels: 'parts'` | they appear while it is open |
| it stays open: docs, print, an `.svg` | `motion: 'none'`, `labels: 'parts'` | always there |

Sizes as well as names: `labels: 'both'`, or `'dimensions'` with `live`.

Then render, and look at it open and closed. Every callout can be read, points at the right part and isn't cut off by the frame. In the closed pose nothing sticks out that shouldn't. Then write the component.

Putting it back together is `view: 'closed'`. Keep the lifts, so it can open again.

**Keeping the closed figure too?** Make a second file that imports the first and adds to it, so the outside is written once: `import phone from './phone.figure'`, then `export default defineFigure({ ...phone, brief, out, parts: [...] })`.
