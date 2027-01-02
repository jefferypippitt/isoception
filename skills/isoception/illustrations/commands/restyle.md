# restyle: a new look for all of them

The ideas stay. What changes is how they are painted, on every illustration of the page at once, so that they stay one set.

1. **Which way?** Take it from what they said, or from the page. If neither tells, take a picture of all six and let them choose:

   ```bash
   node <skill>/illustrations/scripts/draw.ts components/isoception/lib/illustrations/regions.ts --look-at <temporary folder> --look all --accent "#5b5bd6,#8f8ff5"
   ```

   | look | what it is |
   |---|---|
   | `drafted` | what every drawing is unless it says otherwise: an engineering drawing, with clear dark outlines, thinner lines inside, soft grey sides, lettering in strokes, and the accent only on what matters |
   | `plain` | thin grey lines, white faces, the accent only on what matters |
   | `outline` | only lines |
   | `soft` | pale lines and stronger shade |
   | `bold` | thick dark lines and a full accent |
   | `tint` | everything in shades of the accent |

2. **Set it** with `look` in each source, or `<Regions look="bold" />` for one place.
3. **Something else?** Their site can set any colour in its CSS: `--il-edge`, `--il-line`, `--il-top`, `--il-front`, `--il-side`, `--il-accent`, `--il-weight` (how thick a line is), `--il-mono` (the font). Faces have to stay in order, `top` lightest and `side` darkest, or solids go flat.

Look at all of them side by side, in light and dark. A bold line can close a small gap, small text can disappear in a tint, and `drafted` sets words in capitals, which are wider. A project that has had its `illustration.ts` and `illustration-view.tsx` for longer may not know `drafted`: compare them with `<skill>/illustrations/templates/`, and offer to replace both. Then give `look="plain"` to every drawing that named no look, or it changes too.
