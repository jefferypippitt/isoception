# feed: you see everything

**For**: logs, activity, history, orders coming in, "search and follow every event".
**Why it works**: nothing has to be explained. Lines keep coming, so it is alive, and each one is so exact that you believe it.
**Starter**: `starters/feed.tsx`. Fade: `right-bottom`. Every 1.5 s.

## How it's made

- **Loose strips**, each its own sheet: 700 × 40, one every 48. No box around them.
- In each: the time in the text colour, a word for what it is, the event in grey, and where it came from at the far right.
- The next one comes in at the top and pushes the others down. The last one is gone before it reaches the end.

## Rules

- They are in order: newest at the top, and each time a bit earlier than the one above.
- Seven or more events, that tell a small story: refused, asked again, paid. Don't repeat one within what you see.
- Four of five are quiet, with the word in brackets. One has a badge, because something needs a look.
- The words that matter stand in the first 300 px. The rest runs off.

## Yours

Whose events, the words in brackets, how much the time jumps, and what the columns are: who, where, how much. Not technical? Use the project's font and a time without seconds.

## Not this

"Event 1, Event 2." Everything in colour. A table with a header: then it is a report, not something that happens.
