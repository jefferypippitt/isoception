import type { Metadata } from "next";
import { PageFade } from "@/components/layout/page-fade";
import { Section } from "@/components/layout/section";
import { Commands } from "@/components/skills/commands";
import { InputCopy } from "@/components/ui/input-copy";
import { fontWeights } from "@/lib/font-weight";
import { typeClass } from "@/lib/type-scale";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Skills | Isoception",
  description:
    "A skill for your coding agent that draws real devices to scale, and illustrations from your own copy.",
};

const INSTALL = "npx skills add jefferypippitt/isoception";

export default function SkillsPage() {
  return (
    <PageFade>
      <Section className="flex flex-col items-center gap-5 py-8 text-center sm:py-12 lg:py-[clamp(12px,min(37.5svh-258px,20svh-118px),6rem)]">
        <h1
          className={cn(typeClass("display"), "text-balance text-foreground")}
          style={{ fontVariationSettings: fontWeights.semibold }}
        >
          An Isometric Agent Skill
        </h1>
        <InputCopy value={INSTALL} size="compact" className="max-w-full border border-border px-2" />
      </Section>

      <Commands />
    </PageFade>
  );
}
