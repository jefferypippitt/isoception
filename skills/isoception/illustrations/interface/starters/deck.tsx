"use client";

// Section: "<the title and the description, word for word>"
// Kind: deck
// STARTER: replace CARDS, then delete this line
import type { ReactNode } from "react";
import { MOVE, Stage } from "../lib/kit";
import { useClock } from "../lib/use-clock";
import { cn } from "@/lib/utils";

/** Five to eight of a kind. Give each its real logo, by `logo()` in the kit, in place of the letters. */
const CARDS: { name: string; mark: ReactNode }[] = [
  { name: "Portuguese", mark: "Pt" },
  { name: "Greek", mark: "Αα" },
  { name: "Japanese", mark: "あ" },
  { name: "Arabic", mark: "ع" },
  { name: "Korean", mark: "한" },
  { name: "Hindi", mark: "अ" },
];
const BEAT = 3000;

/** How far from the middle, and how small, by how many places it is away. Flat: no tilt and no perspective. */
const SPOTS = [
  { x: 0, scale: 1 },
  { x: 80, scale: 0.76 },
  { x: 124, scale: 0.56 },
  { x: 140, scale: 0.4 },
];

export function Deck({ className }: { className?: string }) {
  const { time, props } = useClock(BEAT * CARDS.length);
  const now = Math.floor(time / BEAT);
  return (
    <Stage
      {...props}
      fade="none"
      label={`One after the other: ${CARDS.map(({ name }) => name).join(", ")}`}
      className={className}
    >
      {[-3, -2, -1, 0, 1, 2, 3].map((place) => {
        const { name, mark } = CARDS[(((now + place) % CARDS.length) + CARDS.length) % CARDS.length];
        const away = Math.abs(place);
        return (
          <div
            key={now + place}
            className={cn(
              "absolute top-1/2 left-1/2 -mt-18 -ml-18 flex size-36 flex-col rounded-sm border bg-background p-3 transition-[translate,scale,opacity,border-color,background-color,color]",
              MOVE,
              away
                ? "border-foreground/20 text-muted-foreground"
                : "border-(--il-accent,var(--primary)) bg-[color-mix(in_oklab,var(--il-accent,var(--primary))_7%,var(--background))]",
              away === 3 && "opacity-0"
            )}
            style={{
              zIndex: 3 - away,
              translate: `${Math.sign(place) * SPOTS[away].x}px 0`,
              scale: SPOTS[away].scale,
            }}
          >
            <span className="grid flex-1 place-items-center text-[52px] leading-none">{mark}</span>
            <span className="text-[13px] font-medium">{name}</span>
          </div>
        );
      })}
    </Stage>
  );
}
