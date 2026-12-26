"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Entry } from "@/content/nav";
import { useIcons } from "@/lib/icon-context";

export function Pager({ section, previous, next }: { section: string; previous?: Entry; next?: Entry }) {
  const icons = useIcons();
  const Previous = icons["arrow-left"];
  const Next = icons["arrow-right"];
  return (
    <div className="flex shrink-0 gap-1">
      {previous && (
        <Button asChild variant="tertiary" size="icon">
          <Link href={`/${section}/${previous.slug}`} aria-label={`Previous: ${previous.title}`}>
            <Previous />
          </Link>
        </Button>
      )}
      {next && (
        <Button asChild variant="tertiary" size="icon">
          <Link href={`/${section}/${next.slug}`} aria-label={`Next: ${next.title}`}>
            <Next />
          </Link>
        </Button>
      )}
    </div>
  );
}
