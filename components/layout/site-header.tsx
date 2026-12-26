"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { firstPage } from "@/content/nav";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Skills", section: "/skills", href: "/skills" },
  { label: "Figures", section: "/figures", href: firstPage("figures") },
  { label: "Illustrations", section: "/illustrations", href: firstPage("illustrations") },
  { label: "Limitations", section: "/limitations", href: "/limitations" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-background [view-transition-name:site-header]">
      <Container className="flex h-14 border-b items-center justify-between gap-2 sm:gap-4">
        {/* the negative margins cancel the padding, so the labels meet the container edges */}
        <Button
          asChild
          variant="ghost"
          size="compact"
          className={cn("-ml-1.5 max-sm:px-1.5 sm:-ml-3", pathname === "/" && "text-foreground")}
        >
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>
            Home
          </Link>
        </Button>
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
