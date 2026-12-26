"use client";

import Link from "next/link";
import { ChromeLogo } from "@/components/chrome-logo/chrome-logo";
import { PageFade } from "@/components/layout/page-fade";
import { Section } from "@/components/layout/section";
import { AgentAvatars } from "@/components/sections/agent-avatars";
import { Button } from "@/components/ui/button";
import { IphoneViewport } from "@/components/viewport/iphone-viewport";
import { firstPage } from "@/content/nav";
import { useSizeContext, typeClass } from "@/lib/size-context";
import { cn } from "@/lib/utils";

export default function Page() {
  const { size } = useSizeContext();

  return (
    <PageFade>
      <Section className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
        <h1 className="sr-only">Isoception</h1>
        {/* the margins cancel the room it leaves to tilt, so the cube meets the container edge */}
        <ChromeLogo className="-my-3 -ml-2 shrink-0" />
        <div className="flex max-w-md flex-col items-start gap-6">
          <p className={cn(typeClass("body", size), "text-muted-foreground")}>
            Isometric figures of real devices and illustrations for your website,
            drawn by your coding{" "}
            <span className="whitespace-nowrap">
              agent <AgentAvatars className="-mt-0.5 ml-0.5" />.
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="primary">
              <Link href="/skills">Explore skills</Link>
            </Button>
            <Button asChild variant="tertiary">
              <Link href={firstPage("illustrations")}>View illustrations</Link>
            </Button>
          </div>
        </div>
      </Section>

      <Section flush fill className="relative min-h-105">
        <IphoneViewport />
      </Section>
    </PageFade>
  );
}
