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
];

export const ILLUSTRATIONS: Entry[] = [
  {
    slug: "atlas",
    title: "Atlas",
    blurb: "Your app lands on the region closest to your users.",
  },
  {
    slug: "depot",
    title: "Depot",
    blurb: "Everything an app needs, a room for each: databases, storage, queues and a cache. Swap the language, and the rooms stay.",
  },
  {
    slug: "gauge",
    title: "Gauge",
    blurb: "Five changes on a running track, with the same tests in every lane. Only the one with no gaps crosses the line.",
  },
  {
    slug: "keepsake",
    title: "Keepsake",
    blurb: "A desk calendar, a page for each month. Three of them come up again when they matter.",
  },
  {
    slug: "quarters",
    title: "Quarters",
    blurb: "Three tasks cross to three specialists, each on an island of its own, and come back as one answer.",
  },
  {
    slug: "storefront",
    title: "Storefront",
    blurb: "A whole shop in one place. Three products are stocked, ordered from three places, paid for and driven off.",
  },
];

export const SECTIONS = {
  figures: { title: "Figures", entries: FIGURES },
  illustrations: { title: "Illustrations", entries: ILLUSTRATIONS },
};
export type SectionId = keyof typeof SECTIONS;

/** A section has no page of its own: it opens on its first entry. */
export const firstPage = (id: SectionId) => `/${id}/${SECTIONS[id].entries[0].slug}`;
