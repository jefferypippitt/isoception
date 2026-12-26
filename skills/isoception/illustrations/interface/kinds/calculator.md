# calculator: you know what it costs

**For**: pricing, "pay for what you use", saving, limits people set themselves.
**Why it works**: they don't have to believe you. They move something, and the price follows.
**Starter**: `starters/calculator.tsx`. Fade: `none`. Moves only when used.

## How it's made

- **A choice** of two or three plans, 32 high: the chosen one lies on the grey as a small sheet.
- **A sheet** with three rows of 52 and lines between them: a switch, a number with minus and plus, and the total.
- **The total** is the only large text, 20. The accent is on the switch.

## Rules

- Real prices, from the pricing page or the user. Don't have them? Ask. Never make up a price, and never round one to look good.
- The controls work, also by keyboard, and everything they change shows in the total at once.
- Start with a common choice, not with the cheapest.
- Three rows. Each has to change the total.
- It has no `label`: screen readers use the controls.

## Yours

What you choose: hours, people, countries, a budget. What it adds up to: a price, hours saved, days until it's there.

## Not this

A slider for a number that people know exactly. A pricing table. Numbers that count up by themselves.
