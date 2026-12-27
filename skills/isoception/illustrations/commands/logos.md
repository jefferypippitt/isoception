# logos: real ones, in their own colours

For a section that names real products ("Connect GitHub, Slack and Figma"), or when they ask for logos. The script looks them up in a library of logos, which has a light and a dark version of most that need one.

1. **Which ones?** Only products the copy names, or the user does. "Works with your tools" names none: ask which, or leave them out. A logo says the product works with them, so never add one to fill a gap.
2. **Save them** into the project, beside the drawings:

   ```bash
   node <skill>/illustrations/scripts/logo.ts github slack figma
   ```

   Each becomes `components/isoception/lib/logos/<name>.ts`, light and dark together. Not found? `--search git` lists what there is. `--wordmark` gets the one with the name written out.
3. **Not there, or the user's own?** Ask for the SVG file, and one for dark if they have it:

   ```bash
   node <skill>/illustrations/scripts/logo.ts --file mark.svg mark-dark.svg --name acme
   ```

   Never draw a logo from memory, and never trace one from a picture.
4. **Put it in the drawing**, on the ground or on a face:

   ```ts
   import github from "../logos/github";
   // 20 wide and high, on top of a box that is 12 high, from its back corner
   logo(github, [10, 10, 12], 20, "ground")
   ```

   On an upright face it is `"front"` or `"side"`, and it starts at the top left corner.

## So it looks right

- **Leave them as they are.** Not recoloured, stretched, cropped, outlined, or fading in halves. If the file has a `rules` link, that is the owner's page on how to use it.
- **On a plain face, all the same size,** with room around them: a logo takes about half of its face, and the face stays white or grey.
- **The accent stays the site's.** Logos bring many colours, so everything else is grey but one part.
- **One to four.** More is a wall of logos, not a picture.
- **Check it on dark.** The script says which have one version. A black one disappears on a dark face: look for a version with `--search`, or ask for a file.

## On the page itself

For a logo in the page, outside a drawing, save it as a component. Steps 1 and 3 count here too:

```bash
node <skill>/illustrations/scripts/logo.ts slack github --react
```

Each becomes `components/isoception/lib/logos/<name>.tsx`, with `SlackMark` in it, and `GithubMarkDark` too if there is a version for dark. Show the one that fits the theme. `--file` works here as well, and `-o` saves somewhere else.
