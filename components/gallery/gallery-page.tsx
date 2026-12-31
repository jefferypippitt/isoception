import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Band } from "@/components/gallery/band";
import { OnThisPage } from "@/components/gallery/on-this-page";
import { Pager } from "@/components/gallery/pager";
import { PageFade } from "@/components/layout/page-fade";
import { InputCopy } from "@/components/ui/input-copy";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ITEMS, installCommand, sizeOf, sourceName } from "@/content/items";
import { SECTIONS, type SectionId } from "@/content/nav";
import type { Fact } from "@/components/isoception/lib/define-figure";
import { fontWeights } from "@/lib/font-weight";
import { headingsIn } from "@/lib/headings";
import { typeClass } from "@/lib/type-scale";
import { cn } from "@/lib/utils";

const linkClass =
  "text-foreground underline underline-offset-4 outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]";

export const galleryParams = (section: SectionId) => SECTIONS[section].entries.map(({ slug }) => ({ slug }));

export function galleryMetadata(section: SectionId, slug: string): Metadata {
  const entry = SECTIONS[section].entries.find((e) => e.slug === slug);
  return entry ? { title: `${entry.title} | Isoception`, description: entry.blurb } : {};
}

const read = async (path: string) =>
  (await readFile(join(/* turbopackIgnore: true */ process.cwd(), path), "utf8"))
    .replace(/\r\n/g, "\n")
    .trimEnd();

export async function GalleryPage({ section, slug }: { section: SectionId; slug: string }) {
  const { entries } = SECTIONS[section];
  const at = entries.findIndex((entry) => entry.slug === slug);
  if (at < 0) notFound();
  const { title, blurb } = entries[at];
  const { Art, Notes, install, facts } = ITEMS[section][slug];

  const headings = [
    { id: "preview", label: "Preview" },
    ...(install ? [{ id: "install", label: "Add it to your project" }] : []),
    ...headingsIn(await read(`content/${section}/${slug}.mdx`)),
  ];
  const markdown = `/${section}/${slug}.md`;

  return (
    <PageFade>
      <div className="flex flex-1">
        <article className="min-w-0 flex-1">
          <Band className="flex items-start justify-between gap-6">
            <div className="flex flex-col gap-2">
              <h1
                className={cn(typeClass("display"), "text-foreground")}
                style={{ fontVariationSettings: fontWeights.semibold }}
              >
                {title}
              </h1>
              <p className={cn(typeClass("body"), "max-w-xl text-muted-foreground")}>{blurb}</p>
              {/* on a wide screen this is in the panel */}
              <a href={markdown} className={cn(typeClass("body"), linkClass, "w-fit xl:hidden")}>
                Open as Markdown
              </a>
            </div>
            <Pager section={section} previous={entries[at - 1]} next={entries[at + 1]} />
          </Band>
          <Band flush id="preview" className={cn("flex scroll-mt-14 justify-center overflow-clip py-10", section === "figures" && "px-4")}>
            {section === "figures" ? (
              // One stage for every figure, so the box never changes size. Each drawing is as large as fits in it: a wide
              // one fills its width and a tall one its height, which keeps a watch and a keyboard about as big to the eye.
              <div className="aspect-4/3 w-full max-w-xl sm:aspect-14/9">
                <Art className="size-full max-sm:[&_.iso-words]:hidden" />
              </div>
            ) : (
              <Art className="h-auto w-full max-w-160 px-4" />
            )}
          </Band>
          {install && (
            <Band id="install" className="scroll-mt-14 py-6 sm:py-6">
              <InputCopy
                value={installCommand(install)}
                label="Add it to your project"
                variant="button"
                className="w-full max-w-2xl"
              />
            </Band>
          )}
          <Band className="border-b-0">
            {/* An empty float as tall as the screen hangs from the last heading, so a link to it can bring it to the top.
                11rem is the navbar and the gap above the heading, plus the padding and footer below. */}
            <div className="typeset flow-root max-w-2xl xl:[&>h2:last-of-type]:before:float-left xl:[&>h2:last-of-type]:before:h-[calc(100svh-11rem)] xl:[&>h2:last-of-type]:before:content-['']">
              <Notes components={{ Measurements: () => facts && <div className="not-typeset"><Measurements facts={facts} /></div> }} />
            </div>
          </Band>
        </article>
        <aside className="w-60 shrink-0 border-l border-border max-xl:hidden">
          <OnThisPage headings={headings} markdown={markdown} />
        </aside>
      </div>
    </PageFade>
  );
}

function Measurements({ facts }: { facts: Record<string, Fact> }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Measurement</TableHead>
          <TableHead>Size</TableHead>
          <TableHead>Source</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Object.entries(facts).map(([key, fact], i) => (
          <TableRow key={key} index={i}>
            <TableCell>{fact.name}</TableCell>
            <TableCell className="whitespace-nowrap tabular-nums">{sizeOf(fact)}</TableCell>
            <TableCell className="text-muted-foreground">
              {fact.why}{" "}
              {fact.source && (
                <a href={fact.source} target="_blank" rel="noreferrer" className={linkClass}>
                  {sourceName(fact.source)}
                </a>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
