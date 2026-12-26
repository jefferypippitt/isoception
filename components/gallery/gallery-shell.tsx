"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { MobileDrawer } from "@/components/ui/mobile-drawer";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { type Entry, SECTIONS, type SectionId } from "@/content/nav";
import { useIcons } from "@/lib/icon-context";

// Only the section you are in: the navbar switches between them.
function GalleryNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const id: SectionId = pathname.startsWith("/illustrations") ? "illustrations" : "figures";
  const { title, entries } = SECTIONS[id];
  const labelOf = (entry: Entry) => entry.group ?? title;
  const labels = [...new Set(entries.map(labelOf))];
  return (
    <nav aria-label={title}>
      {labels.map((label) => (
        <SidebarGroup key={label}>
          <SidebarGroupLabel>{label}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {entries.filter((entry) => labelOf(entry) === label).map((entry) => {
                const href = `/${id}/${entry.slug}`;
                return (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton asChild isActive={pathname === href}>
                      <Link href={href} onClick={onNavigate}>
                        {entry.title}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </nav>
  );
}

// The sidebar sits inside the site's rails and stays put under the navbar. On a phone it is a drawer.
export function GalleryShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const MenuIcon = useIcons().menu;

  return (
    <SidebarProvider data-fill persist={false} shortcut={null} width="15rem" className="min-h-0 flex-1">
      <Container className="flex px-0 sm:px-0">
        <Sidebar collapsible="none" bordered={false} className="top-14 h-fit max-h-[calc(100svh-3.5rem)] max-md:hidden">
          <SidebarContent className="px-2 py-4">
            <GalleryNav />
          </SidebarContent>
        </Sidebar>
        {/* the line is on this side, so it runs the whole page while the sidebar stays put */}
        <div className="flex min-w-0 flex-1 flex-col border-border md:border-l">
          <div className="border-b border-border px-1 py-1 md:hidden">
            <Button ref={trigger} variant="ghost" leadingIcon={MenuIcon} onClick={() => setOpen(true)}>
              Browse
            </Button>
          </div>
          {children}
        </div>
      </Container>
      <MobileDrawer open={open} onClose={() => setOpen(false)} triggerRef={trigger}>
        <GalleryNav onNavigate={() => setOpen(false)} />
      </MobileDrawer>
    </SidebarProvider>
  );
}
