# Isoception

An agent skill that draws products and page illustrations in code. It makes two things:

- **Figures** of real devices, drawn to scale. Every size comes from a source, or is marked as an estimate.
- **Illustrations** for the sections of a page, made from the section's own words.

You get React components or SVG files that follow light and dark mode.

See more on [the website](https://www.isoception.com).

## Install the skill

```bash
npx skills add jefferypippitt/isoception
```

Then ask your agent for something:

```
/isoception exploded iPhone 18 Pro
/isoception fold a flip phone
/isoception illustrate the hero on my landing page
```

It asks a few questions, looks up the measurements, and shows you the drawing before it goes in your project. The scripts need [Node.js](https://nodejs.org) 22.18 or newer.

## Commands

| Command | What it does |
|---|---|
| `new` | Draws a product. This is the default |
| `exploded` | Takes it apart, with a name on each part |
| `plain` | Shows the device with no callouts |
| `animate` | Adds something that moves, such as a widget on the screen |
| `fold` | Opens and shuts anything with a hinge |
| `curve` | Draws anything that isn't a box, such as headphones, a mug or a watch on its band, from any angle |
| `touch` | Lets people press the keys and turn the knob |
| `audio` | Gives the keys and the knob sound |
| `edit` | Changes a figure: its parts, its accent, or how it moves |
| `measure` | Adds, removes or corrects dimensions |
| `refresh` | Checks the numbers again, or moves to a newer model |
| `illustrate` | Makes art for a section of your page |
| `restyle` | Gives all your illustrations a new look |
| `scroll` | Makes an illustration that moves as you scroll |

## Use a finished drawing

You don't need the skill for the ones on the website. Each page has its own command:

```bash
npx shadcn@latest add jefferypippitt/isoception/game-boy-advance-sp
```

## What it gets wrong

Parts that no source gives a size for are estimated from photos. The [Limitations page](https://www.isoception.com/limitations) shows how much the result depends on the model you use.

## Run the website

```bash
bun install
bun run dev
```

The skill is in `skills/isoception`, and the drawings are in `components/isoception`.

## License

[MIT](LICENSE). Some parts come from others: see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). Product names, designs and logos belong to their owners.
