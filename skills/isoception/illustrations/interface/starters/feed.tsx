"use client";

// Section: "<the title and the description, word for word>"
// Kind: feed
// STARTER: replace everything in EVENTS, then delete this line
import { type Tone, Badge, MOVE, Sheet, Stage } from "../lib/kit";
import { useClock } from "../lib/use-clock";
import { cn } from "@/lib/utils";

/** What comes in. Most are quiet: a word in brackets. One in five has a tone, and gets a badge. */
const EVENTS: { word: string; tone?: Tone; text: string; from: string }[] = [
  { word: "Paid", text: "Order 2291, linen shirt and two scarves, by card", from: "Lisbon" },
  { word: "Packed", text: "Order 2288 is ready for the courier at the back door", from: "Porto" },
  { word: "Low", tone: "warn", text: "Four linen shirts left in medium, sand", from: "Lisbon" },
  { word: "Paid", text: "Order 2292, wool blanket, picked up in the shop", from: "Porto" },
  { word: "Sent", text: "Order 2288 left with the courier, there on Thursday", from: "Porto" },
  {
    word: "Failed",
    tone: "bad",
    text: "Card refused for order 2293, the customer was asked again",
    from: "Lisbon",
  },
  { word: "Paid", text: "Order 2293, paid with another card", from: "Lisbon" },
];
/** Something comes in every `BEAT`. The clock on the strips goes by `SECONDS`. */
const BEAT = 1500;
const SECONDS = 7;
const FIRST = 14 * 3600 + 2 * 60;
const ROW = 48;

const pad = (value: number) => String(value).padStart(2, "0");
const timeOf = (id: number) => {
  const at = (FIRST + id * SECONDS) % 86400;
  return `${pad(Math.floor(at / 3600))}:${pad(Math.floor(at / 60) % 60)}:${pad(at % 60)}`;
};

export function Feed({ className }: { className?: string }) {
  const { time, props } = useClock(6 * BEAT);
  const now = Math.floor(time / BEAT);
  return (
    <Stage {...props} fade="right-bottom" label="Events that keep coming in" className={className}>
      {/* the next one waits above, and pushes the others down when it comes */}
      {[-1, 0, 1, 2, 3, 4, 5].map((place) => {
        const id = now - place;
        const { word, tone, text, from } = EVENTS[((id % EVENTS.length) + EVENTS.length) % EVENTS.length];
        return (
          <Sheet
            key={id}
            className={cn(
              "absolute top-px left-px flex h-10 w-175 items-center gap-2.5 px-3 font-mono text-xs whitespace-nowrap transition-[translate,opacity]",
              MOVE,
              place < 0 && "opacity-0"
            )}
            style={{ translate: `0 ${place * ROW}px` }}
          >
            <span className="font-medium">{timeOf(id)}</span>
            {tone ? <Badge tone={tone}>{word}</Badge> : <span className="font-medium">[{word}]</span>}
            <span className="text-muted-foreground">{text}</span>
            <span className="ml-auto text-muted-foreground/70">{from}</span>
          </Sheet>
        );
      })}
    </Stage>
  );
}
