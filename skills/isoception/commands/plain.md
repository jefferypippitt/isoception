# plain: no callouts

The device and nothing else: no names, no sizes, no lines pointing at it.

- **A product that isn't drawn yet:** follow `new.md`. What it should say is already answered, so don't ask. The research is the same: a plain figure is still drawn to scale from sourced numbers, they just aren't written on it.
- **A figure that exists:** if they want it changed, change its brief. If a page still uses the one with callouts, make a second file that imports it (`exploded.md`, last paragraph) with its own `name` and file.

Set `labels: 'none'` and `motion: 'none'`. Leave `name`, `facts` and `dims` in the file: names make its parts, facts keep it honest, and the callouts can come back by changing one word.

It can still be open (`view: 'exploded'`), and open on scroll or on a loop. It can be used, too: `motion: 'touch'` has no words. Not `live`: that shows names.

With no words to explain it, the drawing has to do it. Look at it and ask whether someone would know what it is. If not, it needs more of the real parts, not a label.

Only on one page? Change nothing: leave `…Labels` and `…Dimensions` out where it is used (`references/figure.md`, "The component").
