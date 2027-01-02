# scroll: it moves as the page scrolls

The reader's hand is the clock. That suits a sentence with steps in it, or one where something gets built. It doesn't suit one about something that never stops: let that loop.

Make it as in `new.md`, with three differences:

1. **It goes from a beginning to an end.** At the beginning something is missing. At the end everything the copy promises is there, and working. It doesn't have to end where it began. The reader can go back, so every moment also has to work backwards: with everything a function of `t`, it does.
2. **In the source:** `motion: "scroll"`, and `scroll: [0, 12]` for the moments it starts and ends at. Something has to change all the way: a stretch where nothing happens feels stuck.
3. **In the page**, one of two:

   - **As it goes by.** Just place it. It plays while it crosses the middle of the screen.
   - **Held in place** while its story is told. For one picture on a page, not for each:

   ```tsx
   <div data-il-story className="relative motion-safe:h-[400vh]">
     <div className="sticky top-0 flex h-screen items-center justify-center">
       <Regions className="w-full max-w-3xl" />
     </div>
   </div>
   ```

   Allow about a screen for every three seconds. It also works inside a box that scrolls by itself.

People who ask for less motion get the still moment, and no tall section (`motion-safe:` above).

The picture can go along with the reader: close to the one thing that moves, and far enough away at the end to see all of it, which is the `still`. That is the pen's `camera`, with its place and its closeness worked out from `t`, as in `examples/doorstep.ts`.

Look at it in the page: slowly, in one fast throw, and backwards.
