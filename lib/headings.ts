export type Heading = { id: string; label: string };

/** The address of a heading: "How it was drawn" is #how-it-was-drawn. */
export const headingId = (label: string) =>
  label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Every ## in a Markdown file, leaving out its code. */
export const headingsIn = (markdown: string): Heading[] =>
  [...markdown.replace(/^```[\s\S]*?^```/gm, "").matchAll(/^## (.+)$/gm)].map(([, text]) => ({
    id: headingId(text.trim()),
    label: text.trim(),
  }));
