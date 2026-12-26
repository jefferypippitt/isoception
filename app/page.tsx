"use client";

import Link from "next/link";
import { Section } from "@/components/layout/section";
import { Button } from "@/components/ui/button";
import { IphoneViewport } from "@/components/viewport/iphone-viewport";
import { firstPage } from "@/content/nav";
import { useSizeContext, typeClass } from "@/lib/size-context";
import { fontWeights } from "@/lib/font-weight";
import { cn } from "@/lib/utils";

export default function Page() {
  const { size } = useSizeContext();

  return (
    <>
      <Section className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between md:gap-12">
        <h1
          className={cn(typeClass("display", size), "text-foreground")}
          style={{ fontVariationSettings: fontWeights.semibold }}
        >
          Isoception
        </h1>
        <div className="flex max-w-md flex-col items-start gap-6">
          <p className={cn(typeClass("body", size), "text-muted-foreground")}>
            Isometric figures of devices and interfaces, drawn to scale by your
            coding agent.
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
    </>
  );
}
