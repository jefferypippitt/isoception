// Section: "<the title and the description, word for word>"
// Kind: thread
// STARTER: replace ASKED, EVENT and ANSWERED, then delete this line
import type { ReactNode } from "react";
import { Avatar, Badge, Sheet, Stage } from "../lib/kit";
import { cn } from "@/lib/utils";

/** Someone does what they always do. */
const ASKED = {
  who: "Priya",
  did: "asked for a change",
  text: "Can the sleeves be two centimetres longer for spring?",
};
const EVENT = "New drawing, version 4";
/** And the product answers by itself, in the same place. This one is the point, so it has the accent. */
const ANSWERED = {
  who: "Sample room",
  did: "answered by itself",
  rows: [
    ["Pattern", "Ready"],
    ["Cost per piece", "Ready"],
  ],
  links: ["See the sample", "Compare with version 3"],
};

export function Thread({ className }: { className?: string }) {
  return (
    <Stage
      fade="right-bottom"
      label={`${ASKED.who} ${ASKED.did}, and ${ANSWERED.who} ${ANSWERED.did}`}
      className={className}
    >
      <div className="flex w-130 flex-col whitespace-nowrap">
        <Comment who={ASKED.who} did={ASKED.did}>
          <p className="px-4 py-2.5 text-muted-foreground">{ASKED.text}</p>
        </Comment>
        {/* the line that ties the two together */}
        <p className="ml-14 flex h-10 items-center gap-2.5 border-l border-foreground/15 pl-4 text-[13px] text-muted-foreground">
          {EVENT}
        </p>
        <Comment who={ANSWERED.who} did={ANSWERED.did} accent>
          <div className="px-4 py-2">
            {ANSWERED.rows.map(([name, status]) => (
              <p key={name} className="flex h-7 items-center gap-2.5">
                <Badge tone="good">{status}</Badge> {name}
              </p>
            ))}
            <p className="flex h-8 items-center gap-4 font-medium text-(--il-accent,var(--primary))">
              {ANSWERED.links.map((link) => (
                <span key={link}>{link}</span>
              ))}
            </p>
          </div>
        </Comment>
      </div>
    </Stage>
  );
}

function Comment({
  who,
  did,
  accent,
  children,
}: {
  who: string;
  did: string;
  accent?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <Avatar name={who} className="size-9 text-sm" />
      <Sheet className="flex-1 overflow-hidden rounded-lg">
        <p
          className={cn(
            "flex h-9 items-center gap-1.5 border-b border-foreground/10 px-4 text-muted-foreground",
            accent
              ? "bg-[color-mix(in_oklab,var(--il-accent,var(--primary))_10%,transparent)]"
              : "bg-foreground/3"
          )}
        >
          <span className="font-medium text-foreground">{who}</span> {did}
        </p>
        {children}
      </Sheet>
    </div>
  );
}
