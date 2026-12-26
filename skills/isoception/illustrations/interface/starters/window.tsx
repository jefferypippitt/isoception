"use client";

// Section: "<the title and the description, word for word>"
// Kind: window
// STARTER: replace TEAM, TABS, TITLE, ITEMS and the words of the button, then delete this line
import { Avatar, Badge, MOVE, Pointer, Sheet, Stage, Tray } from "../lib/kit";
import { useClock } from "../lib/use-clock";
import { cn } from "@/lib/utils";

const TEAM = "Harbor Shop";
const TABS = ["Overview", "Invoices", "Suppliers"];
const OPEN = 1;
const TITLE = "Waiting for you";
const TODO = "Approve";
const DONE = "Paid";
/** The pointer goes down this list, and does the one thing the section is about. */
const ITEMS = [
  { name: "Linen Mill", what: "Fabric for spring", amount: "€2,140" },
  { name: "North Quay", what: "Rent, April", amount: "€1,800" },
  { name: "Fern Studio", what: "Photos of the shirts", amount: "€640" },
  { name: "Olive Print", what: "Paper bags", amount: "€212" },
];
/** How many it does before it rests and starts again. The others stay, so there is always something to do. */
const DOES = 3;

const BEAT = 2200;
const ROUND = DOES * BEAT + 3200;
/** In each beat: it goes there, presses, and it is done. */
const PRESS = 1100;
const RELEASE = 1300;
const ROW = 56;
const HEAD = 57;

export function Window({ className }: { className?: string }) {
  const { time, props } = useClock(BEAT * 2 + 900);
  const since = time % ROUND;
  const at = Math.min(DOES - 1, Math.floor(since / BEAT));
  const inBeat = since - at * BEAT;
  const resting = since > DOES * BEAT;
  const pressed = !resting && inBeat > PRESS && inBeat < RELEASE;
  return (
    <Stage
      {...props}
      size="hero"
      fade="bottom"
      label={`${TITLE}: one after the other is approved and paid`}
      className={className}
    >
      <Tray className="h-140 rounded-xl p-1.5">
        <div className="flex h-12 items-center gap-2 px-3 font-medium">
          <Avatar name={TEAM} className="rounded-sm" /> {TEAM}
        </div>
        <div className="flex h-10 gap-5 px-3 font-medium text-muted-foreground">
          {TABS.map((tab, index) => (
            <span
              key={tab}
              className={cn("h-full", index === OPEN && "border-b-2 border-foreground text-foreground")}
            >
              {tab}
            </span>
          ))}
        </div>
        <Sheet className="h-full rounded-lg px-4 pt-6 sm:px-6">
          <p className="text-xl font-medium">{TITLE}</p>
          <div className="relative mt-4 rounded-md ring-1 ring-foreground/12">
            {ITEMS.map(({ name, what, amount }, index) => {
              const done = index < DOES && (index < at || (index === at && (inBeat > RELEASE || resting)));
              return (
                <div
                  key={name}
                  className="flex items-center gap-3 border-foreground/10 px-3 whitespace-nowrap not-first:border-t sm:px-4"
                  style={{ height: ROW }}
                >
                  <span className="font-medium">{name}</span>
                  <span className="hidden truncate text-[13px] text-muted-foreground sm:block">{what}</span>
                  <span className="ml-auto tabular-nums">{amount}</span>
                  <span className="grid w-20 shrink-0 justify-items-end">
                    {done ? (
                      <Badge tone="good">{DONE}</Badge>
                    ) : (
                      <span
                        className={cn(
                          "grid h-8 place-items-center rounded-md px-2.5 text-[13px] font-medium ring-1 ring-foreground/15 transition-[scale,background-color] duration-150",
                          index === at && inBeat > PRESS - 250 && "bg-foreground/6",
                          index === at && pressed && "scale-95"
                        )}
                      >
                        {TODO}
                      </span>
                    )}
                  </span>
                </div>
              );
            })}
            <Pointer
              className={cn(
                "right-6 transition-[translate,scale] duration-900!",
                MOVE,
                pressed && "scale-90"
              )}
              style={{
                top: 0,
                translate: resting ? `-40px ${ROW * 3 + HEAD - 30}px` : `0 ${ROW * at + ROW / 2 - 2}px`,
              }}
            />
          </div>
        </Sheet>
      </Tray>
    </Stage>
  );
}
