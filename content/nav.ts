// What is in each section, in order. The sidebar and the pages read this.
// To add one: a line here, its drawing in figures.ts or illustrations.ts, and its notes in an .mdx file.
export type Entry = {
  slug: string;
  title: string;
  blurb: string;
  /** Its label in the sidebar, when it isn't the section's own. Keep the ones that share a label together. */
  group?: string;
};

export const FIGURES: Entry[] = [
  {
    slug: "iphone-18-pro",
    title: "iPhone 18 Pro",
    blurb: "The back, with its three cameras picked out.",
  },
  {
    slug: "iphone-duo",
    title: "iPhone Duo",
    blurb: "It opens flat, folds shut and turns over, with its hinges picked out.",
  },
  {
    slug: "game-boy-advance-sp",
    title: "Game Boy Advance SP",
    blurb: "It opens and shuts on its round hinge, buttons and all.",
  },
  {
    slug: "wooting-80he-plus",
    title: "Wooting 80HE+",
    blurb: "Run the pointer over the keys, and turn the knob to change the lights.",
  },
  {
    slug: "apple-watch-series-12",
    title: "Apple Watch Series 12",
    blurb: "On a sport band. Point at the crown or the side button, and it goes in.",
  },
];

export const ILLUSTRATIONS: Entry[] = [
  {
    slug: "regions",
    title: "Regions",
    blurb: "A database jumps across a globe of dashes, and the land lights up where it lands.",
  },
  {
    slug: "terminal",
    title: "Terminal",
    blurb: "You deploy and tail the logs. Something breaks, and an agent jumps into your terminal and fixes it.",
  },
  {
    slug: "scale",
    title: "Scale",
    blurb: "A flat board of pins. Somebody lands on the app, and in 500 ms the pins come up under them, in the database and the cache as well.",
  },
  {
    slug: "models",
    title: "Models",
    blurb: "You type, and the same fine lines become a picture, start to sail, come closer, speak and play music.",
  },
];

export const SECTIONS = {
  figures: { title: "Figures", entries: FIGURES },
  illustrations: { title: "Illustrations", entries: ILLUSTRATIONS },
};
export type SectionId = keyof typeof SECTIONS;

/** A section has no page of its own: it opens on its first entry. */
export const firstPage = (id: SectionId) => `/${id}/${SECTIONS[id].entries[0].slug}`;
