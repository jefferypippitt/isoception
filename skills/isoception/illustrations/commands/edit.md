# edit: change one that exists

Find its source: the component imports it, usually from `components/isoception/lib/illustrations/`. Change the source. The component follows by itself, and needs making again only when it doesn't exist yet.

| they say | do |
|---|---|
| "it should say something else", or the copy changed | change `section`, and take the sentence apart again (`new.md`, step 1). If a part has no place in the picture, it may need a new idea. Say so, rather than adding something at the side |
| "it's boring", "I don't get it" | the idea, not the finish. `new.md` from step 2, and don't start from the old picture |
| "it's too busy" | take out what says nothing. Fewer things, not smaller ones |
| "slower", "faster" | the moments in the source. Stretch them all by the same amount, and `loop`, `still` and `moments` with them |
| "don't move it" | `motion: "none"`. For print, email or slides: `draw.ts <source> -o name.svg`, and `--at 3.2` for another moment than `still` |
| "make it move" | what is the cause in it? Move that, and let the rest follow (`references/craft.md`) |
| a colour | `accent` in the source, or `--il-accent` in the site's CSS for all of them |

A drawing that has a `stages` list, or a component that holds one long string of SVG, was made by an older version of this skill. It keeps working as it is. To change it, draw it again with `new.md`.

Then look at it as in `new.md`, step 5, also when the change is small. Compare it with how it was: nothing else should have moved.
