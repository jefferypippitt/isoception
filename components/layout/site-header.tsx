"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { firstPage } from "@/content/nav";
import { fontWeights } from "@/lib/font-weight";
import { typeClass, useSizeContext } from "@/lib/size-context";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Skills", section: "/skills", href: "/skills" },
  { label: "Figures", section: "/figures", href: firstPage("figures") },
  { label: "Illustrations", section: "/illustrations", href: firstPage("illustrations") },
  { label: "Limitations", section: "/limitations", href: "/limitations" },
];

export function SiteHeader() {
  const { size } = useSizeContext();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-background">
      <Container className="flex h-14 border-b items-center justify-between gap-2 sm:gap-4">
        <Link
          href="/"
          className={cn(
            typeClass("body", size),
            "text-foreground outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]"
          )}
          style={{ fontVariationSettings: fontWeights.semibold }}
        >
          Isoception
        </Link>
        {/* the negative margin cancels the last link's padding, so its label meets the container edge */}
        <nav aria-label="Main" className="-mr-1.5 flex items-center sm:-mr-3">
          {NAV_LINKS.map((link) => (
            <Button
              key={link.href}
              asChild
              variant="ghost"
              size="compact"
              className={cn("max-sm:px-1.5", pathname.startsWith(link.section) && "text-foreground")}
            >
              <Link href={link.href} aria-current={pathname === link.href ? "page" : undefined}>
                {link.label}
              </Link>
            </Button>
          ))}
        </nav>
      </Container>
    </header>
  );
}
