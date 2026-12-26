"use client";

// Section: "<the title and the description, word for word>"
// Kind: calculator
// STARTER: replace PLANS, the words and the prices, then delete this line
import { useState } from "react";
import { Sheet, Stage } from "../lib/kit";
import { cn } from "@/lib/utils";

/** The real prices, from the copy or the pricing page. Never make one up. */
const PLANS = [
  { name: "Small", seat: 6 },
  { name: "Studio", seat: 11 },
];
const EXTRA = { name: "Phone support", price: 20 };
const SEATS = { name: "People", least: 1, most: 50, first: 4 };

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-(--il-accent,var(--primary))";

/** The only kind with real controls. Everything the reader changes ends in the large number. */
export function Calculator({ className }: { className?: string }) {
  const [plan, setPlan] = useState(0);
  const [seats, setSeats] = useState(SEATS.first);
  const [extra, setExtra] = useState(true);
  const total = PLANS[plan].seat * seats + (extra ? EXTRA.price : 0);
  const step = (by: number) => setSeats((now) => Math.min(SEATS.most, Math.max(SEATS.least, now + by)));
  return (
    <Stage fade="none" className={className}>
      <div className="inline-flex h-8 rounded-md bg-foreground/6 font-medium">
        {PLANS.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={index === plan}
            onClick={() => setPlan(index)}
            className={cn(
              "rounded-md px-3",
              FOCUS,
              index === plan
                ? "bg-background shadow-xs ring-1 ring-foreground/20 dark:bg-neutral-800"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {name}
          </button>
        ))}
      </div>
      <Sheet className="mt-3 max-w-96 divide-y divide-foreground/10 rounded-lg font-medium text-muted-foreground *:flex *:h-13 *:items-center *:justify-between *:px-3">
        <label>
          {EXTRA.name}
          <input
            type="checkbox"
            role="switch"
            checked={extra}
            onChange={() => setExtra(!extra)}
            className={cn(
              "relative h-5 w-9 appearance-none rounded-full bg-foreground/15 transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-4 before:rounded-full before:bg-white before:shadow-sm before:transition-[translate] checked:bg-(--il-accent,var(--primary)) checked:before:translate-x-4 checked:before:bg-(--il-on,var(--primary-foreground))",
              FOCUS
            )}
          />
        </label>
        <div>
          {SEATS.name}
          <Sheet className="flex h-9 items-center p-1 text-foreground">
            {[-1, 1].map((by) => (
              <button
                key={by}
                type="button"
                aria-label={by < 0 ? `Fewer ${SEATS.name.toLowerCase()}` : `More ${SEATS.name.toLowerCase()}`}
                disabled={by < 0 ? seats === SEATS.least : seats === SEATS.most}
                onClick={() => step(by)}
                className={cn(
                  "size-7 rounded-sm hover:bg-foreground/6 disabled:opacity-40",
                  by > 0 && "order-last",
                  FOCUS
                )}
              >
                {by < 0 ? "−" : "+"}
              </button>
            ))}
            <output className="w-10 text-center tabular-nums">{seats}</output>
          </Sheet>
        </div>
        <p className="text-foreground">
          In total
          <output className="text-xl tabular-nums">
            ${total}
            <span className="text-sm font-normal text-muted-foreground"> a month</span>
          </output>
        </p>
      </Sheet>
    </Stage>
  );
}
