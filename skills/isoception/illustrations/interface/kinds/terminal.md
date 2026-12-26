# terminal: one command does it

**For**: a command line, an SDK, an agent that does it for you.
**Why it works**: people who use one know at once that it's theirs. They see how short the command is, and how much happens after it.
**Starter**: `starters/terminal.tsx`. Fade: `right-bottom`. Plays once, rests for 6 s.

## How it's made

- **A window** wider than its space: a top line of 40 with the folder they are in, then lines of mono 13.
- **The command** is typed, a letter every 80 ms, with a cursor in the accent.
- **The answers** come one after the other: the question in grey, what was chosen in the text colour. The last ones are good news, with one word in green.

## Rules

- A real command from the docs or the copy. If you don't know one, ask. People will type it.
- One command. Five to seven lines of answer, and each a whole thought.
- What matters is in the first 300 px, and in the first six lines.
- When it's done it rests, longer than it took.

## Yours

The folder, the command, and what it asks. For an agent: a plain request instead of a command, what it did line by line, and the agent's real logo beside the folder.

## Not this

Green text on black. Three coloured dots. Lines that nobody would print. An error to be funny.
