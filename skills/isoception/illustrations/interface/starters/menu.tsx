"use client";

// Section: "<the title and the description, word for word>"
// Kind: menu
// STARTER: replace BAR and ITEMS, then delete this line
import { useState } from "react";
import { Chevron, Stage } from "../lib/kit";
import { cn } from "@/lib/utils";

/** The bar it comes out of. The last one is open. */
const BAR = ["Edit", "View", "New"];
/** Everything you can start, and its shortcut or its price. No icons: a logo when it is a product. */
const ITEMS = [
  ["Invoice", "I"],
  ["Quote", "Q"],
  ["Receipt", "R"],
  ["Reminder", "M"],
  ["Credit note", "C"],
];

export function Menu({ className }: { className?: string }) {
  const [at, setAt] = useState(0);
  return (
    <Stage
      fade="none"
      label={`An open menu: ${ITEMS.map(([name]) => name).join(", ")}`}
      className={cn("flex flex-col items-center gap-2", className)}
    >
      {/* the one dark thing on the page, in light and in dark */}
      <div className="w-full max-w-80 rounded-lg bg-neutral-950 p-1 font-medium text-white shadow-lg ring-1 ring-neutral-950 dark:bg-neutral-800 dark:ring-white/15">
        {ITEMS.map(([name, key], index) => (
          <div
            key={name}
            onPointerEnter={() => setAt(index)}
            className={cn(
              "flex h-8.5 items-center justify-between rounded-sm px-3",
              index === at && "bg-(--il-accent,var(--primary)) text-(--il-on,var(--primary-foreground))"
            )}
          >
            {name}
            <span className={cn("font-mono text-xs", index !== at && "text-white/50")}>{key}</span>
          </div>
        ))}
      </div>
      <div className="flex h-11 items-center gap-1 rounded-xl bg-background px-1.5 font-medium shadow-md ring-1 ring-foreground/15 dark:bg-neutral-900">
        {BAR.map((name, index) => (
          <span
            key={name}
            className={cn(
              "flex h-8 items-center gap-1 rounded-md pr-1.5 pl-2.5",
              index === BAR.length - 1 ? "bg-foreground/7" : "text-muted-foreground"
            )}
          >
            {name}
            <Chevron />
          </span>
        ))}
      </div>
    </Stage>
  );
}
