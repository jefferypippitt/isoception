"use client";

import { Container } from "@/components/layout/container";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { typeClass, useSizeContext } from "@/lib/size-context";
import { cn } from "@/lib/utils";

const REPO_URL = "https://github.com/jefferypippitt/isoception";

export function SiteFooter() {
  const { size } = useSizeContext();

  return (
    // -mt-px: on a full page this line lands on the last section's line, so it stays 1px
    <footer className="-mt-px bg-background">
      <Container
        className={cn(
          typeClass("caption", size),
          "flex items-center justify-between gap-4 border-t py-5 text-muted-foreground"
        )}
      >
        <p>
          The source code is available on{" "}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="text-foreground underline underline-offset-4 outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]"
          >
            GitHub
          </a>
          .
        </p>
        {/* -mr-[5px] cancels the button's inner space, so the icon meets the container edge */}
        <ThemeToggle className="-mr-[5px]" />
      </Container>
    </footer>
  );
}
