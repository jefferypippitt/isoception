import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ITEMS, installCommand, sizeOf, sourceName } from "@/content/items";
import { SECTIONS, type SectionId } from "@/content/nav";

// A gallery page as plain markdown, for agents. Reached at /figures/<slug>.md, see next.config.ts.
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () =>
  Object.entries(SECTIONS).flatMap(([section, { entries }]) =>
    entries.map(({ slug }) => ({ section, slug })),
  );

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ section: string; slug: string }> },
) {
  const { section, slug } = (await params) as { section: SectionId; slug: string };
  const entry = SECTIONS[section].entries.find((e) => e.slug === slug)!;
  const { install, facts } = ITEMS[section][slug];
  const notes = await readFile(join(/* turbopackIgnore: true */ process.cwd(), "content", section, `${slug}.mdx`), "utf8");

  const parts = [`# ${entry.title}`, entry.blurb];
  if (install) parts.push(`## Install\n\n\`\`\`bash\n${installCommand(install)}\n\`\`\``);
  const rows = Object.values(facts ?? {}).map((fact) => {
    const source = [fact.why, fact.source && `[${sourceName(fact.source)}](${fact.source})`];
    return `| ${fact.name} | ${sizeOf(fact)} | ${source.filter(Boolean).join(". ")} |`;
  });
  const table = `| Measurement | Size | Source |\n| --- | --- | --- |\n${rows.join("\n")}`;
  parts.push(notes.replace(/\r\n/g, "\n").replace("<Measurements />", () => table).trim());

  return new Response(`${parts.join("\n\n")}\n`, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
