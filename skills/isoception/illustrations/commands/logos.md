# logos: real ones, in their own colours

For a section that names real products ("Connect GitHub, Slack and Figma"), or when they ask for logos. The script looks them up in a library of logos, which has a light and a dark version of most that need one.

1. **Which ones?** Only products the copy names, or the user does. "Works with your tools" names none: ask which (`new.md`, step 3, has the question), or leave them out. A logo says the product works with them, so never add one to fill a gap.
2. **Save them** into the project, beside the scenes:

   ```bash
   node <skill>/illustrations/scripts/logo.ts github slack figma
   ```

   Each becomes `components/isoception/lib/logos/<name>.ts`, light and dark together. Not found? `--search git` lists what there is. `--wordmark` gets the one with the name written out.
3. **Not there, or the user's own?** Ask for the SVG file, and one for dark if they have it:

   ```bash
   node <skill>/illustrations/scripts/logo.ts --file mark.svg mark-dark.svg --name acme
   ```

   Never draw a logo from memory, and never trace one from a picture.
4. **Put it on a face**, and draw as usual:

   ```ts
   import github from '../logos/github';
   // on a slab 40 by 40
   top: [{ type: 'logo', logo: github, at: [10, 10], size: 20 }]
   ```

   `size` is a number, or `[w, h]` for a wide one. It fits inside and keeps its shape. Lying on its side, as in a drawing that runs up and to the right? `turn: -90`.

## So it looks right

- **Leave them as they are.** Not recoloured, stretched, cropped, outlined, or fading in halves. If the file has a `rules` link, that is the owner's page on how to use it.
- **On a plain tile, all the same size,** with room around them: a logo takes about half of its tile. `tone: 'plain'`, never `accent` or `ink`.
- **The accent stays the site's.** Logos bring many colours, so everything else is grey but one part, such as the user's own app in the middle.
- **Three to nine**, or the same one on each candidate when it's one model or product being compared. More is a wall of logos, not a picture.
- **Check it on dark.** The script says which have one version. A black one disappears on a dark tile: look for a version with `--search`, or ask for a file.

## In an interface

Steps 1 and 3 count here too. The rest is simpler, since a piece of interface is a component:

```bash
node <skill>/illustrations/scripts/logo.ts slack github --react
```

Each becomes `components/isoception/lib/logos/<name>.tsx`, with `SlackMark` in it, and `GithubMarkDark` too if there is a version for dark. `--file` works here as well, and `-o` saves somewhere else. Then, with `logo` from the kit:

```tsx
const Slack = logo(SlackMark);
const Github = logo(GithubMark, GithubMarkDark);
// on a tile of 40 in a message, or alone at 20 in a row
<Slack className="size-6" />
```

## On the page itself

The same components do. With no kit in the project, show `GithubMark` and `GithubMarkDark` yourself, one for each theme.
