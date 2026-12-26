"use client";

// Section: "<the title and the description, word for word>"
// Kind: terminal
// STARTER: replace everything in FOLDER, COMMAND and LINES, then delete this line
import type { ReactNode } from "react";
import { Sheet, Stage } from "../lib/kit";
import { useClock } from "../lib/use-clock";
import { cn } from "@/lib/utils";

const FOLDER = "~/work/harbor-shop";
const COMMAND = "harbor release";
const Value = ({ children }: { children: ReactNode }) => <span className="text-foreground">{children}</span>;
/** What it says back: questions in grey, and the answers in the text colour. */
const LINES: ReactNode[] = [
  <>
    Found 14 changes since <Value>version 2.8, on Monday afternoon</Value>
  </>,
  <>
    ? Name of the release <Value>› Spring prices</Value>
  </>,
  <>
    ? Who gets it first <Value>› Five of your shops, and the rest tomorrow</Value>
  </>,
  <>
    ? Tell the shops <Value>› Yes, by email at nine in the morning</Value>
  </>,
  <>
    <span className="text-emerald-700 dark:text-emerald-400">Released</span>{" "}
    <Value>version 2.9 to Lisbon</Value>
  </>,
  <>
    <span className="text-emerald-700 dark:text-emerald-400">Released</span>{" "}
    <Value>version 2.9 to Porto</Value>
  </>,
];

const TYPE = 80;
const TYPED = 700 + COMMAND.length * TYPE;
const LINE = 650;
/** Everything is there. Then it rests, and starts again. */
const DONE = TYPED + 400 + LINES.length * LINE;
const ROUND = DONE + 6000;

export function Terminal({ className }: { className?: string }) {
  const { time, props } = useClock(DONE);
  const since = time % ROUND;
  const typed = Math.max(0, Math.floor((since - 700) / TYPE));
  return (
    <Stage {...props} fade="right-bottom" label={`A terminal that runs ${COMMAND}`} className={className}>
      <Sheet className="h-120 w-150 overflow-hidden rounded-lg">
        <div className="flex h-10 items-center border-b border-foreground/10 bg-foreground/3 px-4 text-[13px] text-muted-foreground">
          {FOLDER}
        </div>
        <div className="p-5 font-mono text-[13px] leading-6 whitespace-nowrap text-muted-foreground">
          <p>
            $ <span className="font-medium text-foreground">{COMMAND.slice(0, typed)}</span>
            {since < TYPED + 300 && (
              <span className="ml-px inline-block h-4 w-1.5 bg-(--il-accent,var(--primary)) align-[-3px]" />
            )}
          </p>
          {LINES.map((line, index) => (
            <p key={index} className={cn(since < TYPED + 400 + index * LINE && "opacity-0")}>
              {line}
            </p>
          ))}
        </div>
      </Sheet>
    </Stage>
  );
}
