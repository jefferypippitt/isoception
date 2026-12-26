"use client";

// Section: "<the title and the description, word for word>"
// Kind: map
// STARTER: replace PLACES, then delete this line
import { MOVE, Sheet, Stage } from "../lib/kit";
import { useClock } from "../lib/use-clock";
import { cn } from "@/lib/utils";

/** The real places, from the copy: a name, the one thing to know about it, and where it is (latitude, longitude). */
const PLACES: { name: string; note: string; at: [number, number] }[] = [
  { name: "Lisbon", note: "open until 7", at: [38.7, -9.1] },
  { name: "New York", note: "opens at 10", at: [40.7, -74] },
  { name: "Nairobi", note: "open until 8", at: [-1.3, 36.8] },
  { name: "Tokyo", note: "closed now", at: [35.7, 139.7] },
];
const BEAT = 3500;

/** Where there is land: a row for every three degrees, from 72 north to 54 south. Four squares in each digit. */
const LAND =
  "00003fb3e03ff000000617fffe3c00 07fdfb45b81fe0003f00d7fffffff7 effffffe1a3f0e00ff3fffffffffff 17fffffc081c0003dfffffffffffff 0fe7fff03a000003c3ffffffffff30 0180fffc3f0000209fffffffffc0c0 00007fffbf800051fffffffffff080 00007fffff000037fffffffffff000 00003ffffcc0001ffffffffffff000 00001ffffe00000f7df7ffffffd000 00001ffff0000078b937fffffe0000 00001fffe000007057f3ffffe20000 00001fffe000000f00fffffff26000 000007ffc000007f00fffffff10000 000007fd8000007ffff7fffff80000 000003f0000001fffefbfffff00000 000000e0000001ffff7e3fffe80000 00000072200003ffff7f1f9f000000 0000003e200001ffffbe0f1e080000 00000007000003ffffb80607080000 00000001000001ffffc00603000000 00000000df0000fffff80000000000 000000003f8000f3fff00004000000 000000003fe00001fff00008600000 000000007fe00001ffc00006e00000 000000007ffe0001ff80000268e200 000000007fff0000ff800001003800 000000003fff0000ff800000001400 000000003ffe00007f80000000d000 000000001ffe0000ffc80000039000 000000000ffe0000ff10000007f801 0000000007fc0000ff1000001ffc00 0000000007f800007f1000003ffe00 000000000ff000007e0000003ffe00 000000000fe000003c0000003ffe00 000000000fc0000038000000187e00 000000000f80000000000000003c00 000000000e00000000000000000002 000000001c00000000000000000804 000000001c00000000000000000008 000000001c00000000000000000000 000000001800000000000000000000 000000000c00000000000000000000";
const STEP = 8;
const WIDE = 120 * STEP;
const TALL = 43 * STEP;
const DOTS = LAND.split(" ")
  .flatMap((row, y) =>
    [...row].flatMap((digit, x) =>
      [8, 4, 2, 1].flatMap((bit, i) =>
        parseInt(digit, 16) & bit ? `M${(x * 4 + i + 0.5) * STEP} ${(y + 0.5) * STEP}h0` : []
      )
    )
  )
  .join("");
const WORLD = (
  <svg viewBox={`0 0 ${WIDE} ${TALL}`} width={WIDE} height={TALL} aria-hidden className="shrink-0">
    <path d={DOTS} className="stroke-foreground/22" strokeWidth={3} strokeLinecap="round" />
  </svg>
);
/** How much of its height is in the picture. */
const SEEN = 240;

const spot = ([north, east]: [number, number]) => ({
  x: ((east + 180) / 3) * STEP,
  y: ((73.5 - north) / 3) * STEP,
});

export function Map({ className }: { className?: string }) {
  const { time, props } = useClock(BEAT * PLACES.length);
  const now = Math.floor(time / BEAT) % PLACES.length;
  const { x, y } = spot(PLACES[now].at);
  const up = Math.min(0, Math.max(SEEN - TALL, SEEN * 0.6 - y));
  return (
    <Stage
      {...props}
      fade="sides"
      label={`On a map of the world: ${PLACES.map(({ name }) => name).join(", ")}`}
      className={className}
    >
      {/* the world moves until the next place is in the middle. It goes around, so there is no end to it */}
      <div
        className={cn("absolute top-0 left-1/2 transition-[translate] duration-1200!", MOVE)}
        style={{ translate: `${-x}px ${up}px` }}
      >
        <div className="flex w-max" style={{ marginLeft: -WIDE }}>
          {WORLD}
          {WORLD}
          {WORLD}
        </div>
        {PLACES.map(({ name, note, at }, index) => (
          <div key={name} className="absolute" style={{ left: spot(at).x, top: spot(at).y }}>
            <span
              className={cn(
                "absolute -top-1 -left-1 size-2 rounded-full ring-4 transition-[background-color,box-shadow]",
                MOVE,
                index === now
                  ? "bg-(--il-accent,var(--primary)) ring-[color-mix(in_oklab,var(--il-accent,var(--primary))_25%,transparent)]"
                  : "bg-foreground/60 ring-transparent"
              )}
            />
            <Sheet
              className={cn(
                "absolute bottom-4 left-0 flex h-9 -translate-x-1/2 items-center gap-2 px-3 whitespace-nowrap transition-opacity",
                MOVE,
                index !== now && "opacity-0"
              )}
            >
              <span className="font-medium">{name}</span>
              <span className="text-[13px] text-muted-foreground">{note}</span>
            </Sheet>
          </div>
        ))}
      </div>
    </Stage>
  );
}
