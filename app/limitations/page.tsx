import type { Metadata } from "next";
import { GameBoyColorOpus } from "@/components/isoception/figures/game-boy-color-opus";
import { GameBoyColorSonnet } from "@/components/isoception/figures/game-boy-color-sonnet";
import { Section } from "@/components/layout/section";
import { fontWeights } from "@/lib/font-weight";
import { typeClass } from "@/lib/type-scale";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Limitations | Isoception",
  description: "The drawings are only as good as the AI model that makes them.",
};

const DRAWINGS = [
  { model: "Sonnet 5.6", Art: GameBoyColorSonnet },
  { model: "Opus 5.6", Art: GameBoyColorOpus },
];

export default function LimitationsPage() {
  return (
    <>
      <Section className="flex flex-col gap-2">
        <h1
          className={cn(typeClass("display"), "text-foreground")}
          style={{ fontVariationSettings: fontWeights.semibold }}
        >
          Limitations
        </h1>
        <p className={cn(typeClass("body"), "max-w-xl text-muted-foreground")}>
          Your agent’s model does the drawing, so the better the model, the better your figures and
          illustrations. Use the strongest frontier model you have.
        </p>
      </Section>

      <Section flush fill className="flex flex-col">
        <div className="grid flex-1 divide-y divide-border lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          {DRAWINGS.map(({ model, Art }) => (
            <div key={model} className="flex flex-col gap-4 p-4 sm:p-6">
              <h2 className={cn(typeClass("body"), "text-foreground")}>{model}</h2>
              <Art className="m-auto w-full max-w-190 max-sm:[&_.iso-words]:hidden" />
            </div>
          ))}
        </div>
        <p className={cn(typeClass("body"), "border-t px-4 py-3 text-center text-muted-foreground sm:px-6")}>
          The same prompt and the same skill, one run each. Neither drawing was touched up.
        </p>
      </Section>
    </>
  );
}
