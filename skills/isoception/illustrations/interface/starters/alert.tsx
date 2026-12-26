"use client";

// Section: "<the title and the description, word for word>"
// Kind: alert
// STARTER: replace everything in SCENES, then delete this line
import { type Tone, Avatar, MOVE, Sheet, Stage, Tray, TrayHeader } from "../lib/kit";
import { useClock } from "../lib/use-clock";
import { cn } from "@/lib/utils";

/** A reading, and the message it sends. The two are about the same number. */
type Scene = {
  message: { from: string; title: string; text: string };
  panel: {
    title: string;
    reading: string;
    tone: Tone;
    line?: number[];
    used?: number;
    note?: [string, string];
  };
};
const SCENES: Scene[] = [
  {
    message: { from: "Email", title: "Your shop needs you", text: "41 orders are not packed." },
    panel: {
      title: "To pack",
      reading: "41 orders",
      tone: "warn",
      line: [14, 16, 15, 24, 28, 41, 44, 58, 66, 79, 84],
    },
  },
  {
    message: { from: "Text", title: "Your shop needs you", text: "80% of ads are spent." },
    panel: {
      title: "Ads in March",
      reading: "€400",
      tone: "warn",
      used: 80,
      note: ["Starts again on 1 April", "€100 left"],
    },
  },
  {
    message: { from: "Email", title: "Your shop needs you", text: "18 returns since noon." },
    panel: {
      title: "Returns",
      reading: "18 today",
      tone: "bad",
      line: [12, 9, 14, 11, 10, 15, 22, 38, 52, 71, 78],
    },
  },
];
const BEAT = 5000;
const START = BEAT * SCENES.length + 2500;

const COLORS = {
  good: "bg-emerald-600 text-emerald-600",
  warn: "bg-amber-500 text-amber-500",
  bad: "bg-red-500 text-red-500",
  quiet: "bg-foreground/40 text-foreground/40",
};
/** The pile: the newest in front, and two more behind it. The one that comes next waits below. */
const PILE = [
  "translate-y-0 scale-100",
  "-translate-y-2.5 scale-92",
  "-translate-y-5 scale-84",
  "-translate-y-6 scale-80 opacity-0",
];

export function Alert({ className }: { className?: string }) {
  const { time, props } = useClock(START);
  const now = Math.floor(time / BEAT);
  const sceneOf = (id: number) => SCENES[((id % SCENES.length) + SCENES.length) % SCENES.length];
  return (
    <Stage
      {...props}
      fade="sides-bottom"
      label="A reading goes too far, and sends a message"
      className={className}
    >
      {[-1, 0, 1, 2].map((place) => (
        <Tray
          key={now + place}
          className={cn(
            "absolute top-28 left-1/2 h-45 w-[calc(100%-3rem)] max-w-96 transition-[translate,opacity]",
            MOVE,
            place !== 0 && "opacity-50"
          )}
          style={{ translate: `calc(-50% + ${place} * (100% + 12px)) 0` }}
        >
          <Panel {...sceneOf(now + place).panel} />
        </Tray>
      ))}
      <div className="absolute top-6 left-1/2 h-16 w-[calc(100%-5rem)] max-w-85 -translate-x-1/2">
        {[3, 2, 1, 0, -1].map((place) => {
          const { from, title, text } = sceneOf(now - place).message;
          return (
            <Sheet
              key={now - place}
              className={cn(
                "absolute inset-0 flex items-center gap-3.5 rounded-lg px-3 transition-[translate,scale,opacity]",
                MOVE,
                PILE[place] ?? "translate-y-4 opacity-0"
              )}
            >
              <Avatar
                name={from}
                className={cn(
                  "size-10 rounded-md text-sm transition-opacity duration-150",
                  place === 0 ? "delay-200" : "opacity-0"
                )}
              />
              <span
                className={cn(
                  "min-w-0 leading-5 transition-opacity duration-150",
                  place === 0 ? "delay-200" : "opacity-0"
                )}
              >
                <span className="block truncate font-medium">{title}</span>
                <span className="block truncate text-[13px] text-muted-foreground">{text}</span>
              </span>
            </Sheet>
          );
        })}
      </div>
    </Stage>
  );
}

function Panel({ title, reading, tone, line, used, note }: Scene["panel"]) {
  const points = line?.map((value, index) => `${(index / (line.length - 1)) * 100} ${100 - value}`).join("L");
  return (
    <>
      <TrayHeader title={title}>
        <span className="flex items-center gap-2">
          <span className={cn("h-2 w-[3px] rounded-full", COLORS[tone])} />
          <span className="font-semibold text-foreground">{reading}</span>
        </span>
      </TrayHeader>
      <Sheet className="h-32 px-3.5 pt-3.5 text-muted-foreground">
        {points && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="h-24 w-full overflow-visible fill-none"
          >
            <path
              d="M0 0H100M0 50H100M0 100H100"
              className="stroke-foreground/8"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={`M${points}`}
              className={cn("bg-transparent stroke-current", COLORS[tone].split(" ")[1])}
              strokeWidth={1.75}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
        {used !== undefined && (
          <>
            <p className="font-medium">{used}% is spent</p>
            <div className="my-3 h-1 rounded-full bg-foreground/8">
              <div
                className={cn("h-full rounded-full", COLORS[tone].split(" ")[0])}
                style={{ width: `${used}%` }}
              />
            </div>
            <p className="flex justify-between">
              {note?.[0]} <span className="font-medium text-foreground">{note?.[1]}</span>
            </p>
          </>
        )}
      </Sheet>
    </>
  );
}
