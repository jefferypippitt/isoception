# interface: a real piece of the product

For a section about something people do or see: they read it, press it, wait for it, get told. It shows that moment in the product itself, as if someone cut it out of the screen.

It isn't an object that stands for the idea. A lock for security, a paper ticket for invoices or a gauge for speed are drawings: `commands/new.md`. The test: **could this be a screenshot of their product?** If not, start again.

Paths below start from this folder, `<skill>/illustrations/interface/`.

## The kinds

There are eleven, and each is a sub skill with its own file and its own working code. They can name one (`/isoception illustrate interface feed`). Otherwise the copy decides. Find what the section promises:

| the section promises | kind | what people see | read |
|---|---|---|---|
| you'll hear about it before it's a problem | `alert` | a message lands on top of the reading that sent it | `kinds/alert.md` |
| you see everything as it happens | `feed` | strips that keep coming in at the top | `kinds/feed.md` |
| do it from the command line, or let an agent do it | `terminal` | a command is typed, and it answers | `kinds/terminal.md` |
| it's taken care of | `checklist` | four things, all with the same good word | `kinds/checklist.md` |
| you can add or start anything from one place | `menu` | a dark menu, open, over the bar it came out of | `kinds/menu.md` |
| it works where you already work | `thread` | a conversation in which the product answers by itself | `kinds/thread.md` |
| it works with whichever one you use | `deck` | cards of the same kind that go by, one in front | `kinds/deck.md` |
| you start with what you already have | `picker` | their own things in a list, ready to be picked | `kinds/picker.md` |
| you know what it costs, and only pay for what you use | `calculator` | real controls, and a price that follows | `kinds/calculator.md` |
| it is near you, or everywhere | `map` | a dotted world that turns to the next place | `kinds/map.md` |
| the whole product, in a hero | `window` | a large app window in which someone does one job | `kinds/window.md` |

Two fit? Take the one whose words are in the title. None fits? Then it is probably about how things are built or connected, so it should be drawn: `commands/new.md`. Say so, and draw it.

## Make one

1. **Read the section**: its title, its description, and how wide its space is. Read the project's own accent, fonts and corners. If only a link or a name was given, find the section in the code. No copy at all: ask for the title and the description, and nothing else.
2. **Say it in one line** before you write code: *promise → kind → whose screen it is → the one thing that happens*. For example: "you'll hear before it's a problem → alert → a shop owner's phone and stock page → stock runs low and a message lands".
3. **Read `system.md` and the file of that kind.** Nothing else in this folder is needed.
4. **Copy the parts and the starter** (`<skill>/SKILL.md`, "Where files go"). The first two are copied once, for all pieces:

   ```bash
   mkdir -p components/isoception/illustrations components/isoception/lib
   cp <skill>/illustrations/interface/lib/{kit.tsx,use-clock.ts} components/isoception/lib/
   cp <skill>/illustrations/interface/starters/feed.tsx components/isoception/illustrations/orders-feed.tsx
   ```

   The starter works as it is, and every word in it is a placeholder. Write the section's own copy in the first line, and rename the component.
5. **Make it theirs.** Replace all the content, and use the words their customers use. Then change what the kind's file lists under "Yours". That is what stops two sites with the same kind from looking alike.
6. **Logos** only for products the copy names, or in a `deck` of products: `commands/logos.md`, "In an interface".
7. **Check it**, with every piece of that page in the order of the page:

   ```bash
   node <skill>/illustrations/scripts/check-interface.ts components/isoception/illustrations/orders-feed.tsx components/isoception/illustrations/stock-alert.tsx
   ```

8. **Look at it** in its real place: light, dark, and 390 wide. Look three times if it moves: at the start, during the move, and at rest.

## Change one

The component is the source. Change it there, change only what they asked, and do steps 7 and 8 again. "Slower", "still" or "on hover": the clock in `system.md`. Another kind of piece: make a new one, and don't bend the old.

## A whole page

First write the list, a line for each section, and look at it as a set:

- **No kind twice.** Two sections with the same promise: draw one of them.
- **Mix them.** About half of a page should be drawn. Interface after interface is as dull as drawing after drawing.
- **Neighbours end in another way.** One is complete, the next runs off at the right. Never the same fade twice in a row, and never a page on which all of them fade.
- **At most half of them move by themselves.** The rest stand still, or answer to the pointer.
- **Everything else is the same**: paper, corners, text sizes, accent, height. That is what makes them one family, so that each can be as different as it wants.

## Never

The script finds most of these. They are what makes a piece look made up.

- **An object from the world**: tickets, padlocks, folders, phones held in a hand.
- **Isometric ornaments, tilt or perspective** on an interface. It is flat.
- **Decorative icons.** A name does the job, or the first letter in a circle. Only a real logo, or a control that needs its sign (a chevron on a field that opens).
- **Blur, glow, gradients, glass**, or a fade at the top.
- **The accent on more than one thing**, or green, amber and red on anything but a status.
- **Text about itself**, such as "Live demo", or the section's title once more.
- **Made-up numbers that sound like a promise** ("99.99%", "3x faster"). Everyday ones, such as an order number, are fine.
- **Grey bars instead of words.** People read these. Every line should be one that could really be there.

## When they name a site they like

Take from it what kinds there are, how they are made, and why each fits its section. That is what this folder is. Never take its words, its scene, its colours or its brand, and don't rebuild one of its pieces with other labels. If yours, next to theirs, could be mistaken for it, change whose screen it is and what happens.
