"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/headings";
import { fontWeights } from "@/lib/font-weight";
import { typeClass } from "@/lib/type-scale";
import { cn } from "@/lib/utils";

// just below where a clicked heading lands: under the navbar, plus its gap
const READING_LINE = 96;
const linkClass =
  "block py-1 outline-none transition-colors duration-80 hover:text-foreground focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]";

/** The section being read: the last one whose heading has passed the line. */
const reading = (ids: string[]) =>
  ids.findLast(
    (id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= READING_LINE
  ) ?? ids[0];

export function OnThisPage({ headings, markdown }: { headings: Heading[]; markdown: string }) {
  const [active, setActive] = useState(headings[0]?.id);

  useEffect(() => {
    const ids = headings.map(({ id }) => id);
    const update = () => setActive(reading(ids));
    const stop = new AbortController();
    const on = { signal: stop.signal, passive: true };
    addEventListener("scroll", update, on);
    addEventListener("resize", update, on);
    update();
    return () => stop.abort();
  }, [headings]);

  return (
    <div
      className={cn(
        typeClass("body"),
        "sticky top-14 max-h-[calc(100svh-3.5rem)] overflow-y-auto px-6 pt-8 pb-6 text-muted-foreground"
      )}
    >
      <nav aria-labelledby="on-this-page">
        <p id="on-this-page" className={cn(typeClass("caption"), "pb-2.5")}>
          On this page
        </p>
        <ul>
          {headings.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "location" : undefined}
                className={cn(linkClass, active === id && "text-foreground")}
                style={{ fontVariationSettings: active === id ? fontWeights.semibold : fontWeights.normal }}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a href={markdown} className={cn(linkClass, "mt-4 border-t border-border pt-4")}>
        Open as Markdown
      </a>
    </div>
  );
}
