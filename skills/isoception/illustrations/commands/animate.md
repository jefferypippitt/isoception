# animate: change how it moves

Every illustration loops from the start, so this is for changing the movement, or for a static one that should move. The keys are in `references/format.md`, "Motion".

| they say | change |
|---|---|
| "slower", "calmer" | `secs` of the stages, or `loop`, and more rest rather than slower moves |
| "I can't follow it", "the flow is off", "it all runs together" | give it stages: `new.md`, step 3. Write down what each one shows, then turn its `keys` into `stages` |
| "move something else", "light up the other lane" | `keys` on that part, and the old movement out |
| "animate it", for a static one | take `motion: 'none'` out, and render without `--static`. If nothing in it has `keys`, give it one event |

- What moves is the claim happening: `new.md`, step 2.
- Every stage ends in a rest of a second or so. With no stages, at least a third of the loop is rest, and it starts and ends on the same pose.
- Set `still` again: the old moment may no longer be the one that explains it.

Watch two whole loops. Nothing jumps, and nothing moves for no reason.
