# alert: it tells you in time

**For**: monitoring, limits, reminders, "before your customers notice".
**Why it works**: the reader sees the cause and the message at once. The number goes too far, and at the same moment a message lands on it.
**Starter**: `starters/alert.tsx`. Fade: `sides-bottom`. Every 5 s.

## How it's made

- **The message**, 340 × 64, in front: a tile of 40 with the logo of where it arrives, a title, and one line. Two older ones look out behind it, each 10 higher and smaller. Their text is gone, so it stays calm.
- **The panel** below, 384 × 180, partly under the message: a tray with a name, one reading with a thin bar in its status colour, and a sheet with a simple line or a bar that fills.
- **Its neighbours** at both sides, half as strong and cut off: there are other things it watches.
- Everything goes one place on, together.

## Rules

- The message says the same number as the panel, in the words of a person. "41 orders are not packed" and `41 orders`. Up to 22 letters, or a phone cuts it off.
- A line goes **up** to where it matters. At the bottom it would fade away.
- Two to four scenes. Make them different to look at: a line, then a bar, then a line.
- One status colour in each scene, and it is about the reading.

## Yours

What you watch, where the message arrives (Slack, a text, email), and the shape in the panel: a line, a bar, a few columns, days of the week.

## Not this

A bell. A red box with an exclamation mark. A dashboard with six charts.
