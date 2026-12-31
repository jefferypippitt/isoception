# measure: dimensions

A dimension is only worth drawing if someone would use it: overall length, width and thickness, then the one or two the figure is about.

- **Add one.** Get the number as `references/research.md` says and add it to `facts`. Then point at it from the part it describes (`facts: { x: 'width' }`) and from `dims`. The script stops if the drawing and the fact disagree.
- **Correct one.** Change the fact and the part together, then everything measured from that part: a wider body moves what sits on its right edge. If the user's number replaces a sourced one, keep the old source in `why` and set the status to `given`.
- **Between two points**, such as screw holes: `from` and `to`, counted from the part's own edge.
- **In a `.curve.ts`**: `{ fact, from, to }` in `labels`, between two places on the thing. The line stands clear of the drawing by itself.
- **Inches**: `unit: 'in'`. Facts stay in millimetres.
- **Too many.** Six is a lot. Past that, make a second figure rather than a smaller label.

Never change a fact to silence the script. If they disagree, one of them is wrong: find out which.
