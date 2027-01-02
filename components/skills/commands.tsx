"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { Iphone18ProInside } from "@/components/isoception/figures/iphone-18-pro-inside";
import { Iphone18ProFrontBody, Iphone18ProFrontRoot } from "@/components/isoception/figures/iphone-18-pro-front";
import { cellClass, Grid } from "@/components/layout/grid";
import { Section } from "@/components/layout/section";
import { HomeScreen } from "@/components/skills/home-screen";
import { typeClass } from "@/lib/type-scale";
import { cn } from "@/lib/utils";

// these only load once their card is picked
const IphoneDuo = dynamic(
  () => import("@/components/isoception/figures/iphone-duo").then((mod) => mod.IphoneDuo),
  { ssr: false }
);
const GameBoyAdvanceSp = dynamic(
  () => import("@/components/isoception/figures/game-boy-advance-sp").then((mod) => mod.GameBoyAdvanceSp),
  { ssr: false }
);
const Keyboard = dynamic(
  () => import("@/components/skills/keyboard").then((mod) => mod.Keyboard),
  { ssr: false }
);
const Regions = dynamic(
  () => import("@/components/isoception/illustrations/regions").then((mod) => mod.Regions),
  { ssr: false }
);
const Doorstep = dynamic(
  () => import("@/components/isoception/illustrations/doorstep").then((mod) => mod.Doorstep),
  { ssr: false }
);

const COMMANDS = [
  {
    command: "exploded",
    does: "Every part, taken apart and named.",
  },
  {
    command: "plain",
    does: "The device, with no callouts.",
  },
  {
    command: "animate",
    does: "A weather widget on its screen.",
  },
  {
    command: "fold",
    does: "A phone that opens and shuts.",
  },
  {
    command: "edit",
    does: "Make it static, with no accent.",
  },
  {
    command: "touch",
    does: "Press the keys, turn the knob.",
  },
  {
    command: "audio",
    does: "Hear the keys and the knob.",
  },
  {
    command: "illustrate",
    does: "Art for a section of your page.",
  },
  {
    command: "restyle",
    does: "A new look for all your art.",
  },
  {
    command: "scroll",
    does: "Art that moves as you scroll.",
  },
] as const;

type Command = (typeof COMMANDS)[number]["command"];

/** The commands. Picking one does it to the iPhone beside them, or shows an illustration in its place. */
export function Commands() {
  const [command, setCommand] = useState<Command>("exploded");
  const [open, setOpen] = useState(true);
  // turning it over waits until it is back together
  const [closing, setClosing] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  // it moves for as long as it is there, so it goes once it has faded out
  const [duo, setDuo] = useState(false);
  const [gameBoy, setGameBoy] = useState(false);
  // the one illustration, as it is and in another look
  const [regions, setRegions] = useState(false);
  const [tinted, setTinted] = useState(false);
  const [doorstep, setDoorstep] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const story = useRef<HTMLDivElement>(null);

  const exploded = command === "exploded",
    turned = command === "animate",
    edited = command === "edit",
    touched = command === "touch" || command === "audio",
    folded = command === "fold",
    illustrated = command === "illustrate",
    restyled = command === "restyle",
    scrolled = command === "scroll";
  const away = turned || edited || touched || folded || illustrated || restyled || scrolled;
  const fade = cn(
    "transition-[opacity,visibility] duration-300 motion-reduce:transition-none",
    closing && "delay-500"
  );

  const pick = (next: Command) => {
    setClosing(open && next !== "exploded");
    setCommand(next);
    if (next === "touch" || next === "audio") setKeyboard(true);
    if (next === "fold") setDuo(true);
    if (next === "edit") setGameBoy(true);
    if (next === "illustrate") setRegions(true);
    if (next === "restyle") setTinted(true);
    if (next === "scroll") {
      setDoorstep(true);
      if (!scrolled) story.current?.scrollTo({ top: 0, behavior: "instant" });
    }
    setOpen(next === "exploded");
    // beside the commands it is already in view
    if (matchMedia("(min-width: 64rem)").matches) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    stage.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  };

  return (
    <Section flush fill className="flex flex-col lg:grid lg:grid-cols-[17rem_1fr]">
      <Grid
        role="group"
        aria-label="Try a command"
        // the rows share the height of the drawing beside them
        className="grid-cols-6 lg:h-[calc(100%+1px)] lg:grid-cols-1"
      >
        {COMMANDS.map(({ command: name, does }) => (
          <button
            key={name}
            type="button"
            aria-pressed={command === name}
            onClick={() => pick(name)}
            className={cn(
              cellClass,
              typeClass("body"),
              "flex cursor-pointer flex-col gap-0.5 text-left transition-colors duration-80 outline-none hover:bg-hover focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)] focus-visible:ring-inset aria-pressed:bg-active justify-center max-lg:col-span-2 max-lg:nth-last-[-n+4]:col-span-3 max-sm:items-center max-sm:px-1 max-sm:py-3 sm:py-3 lg:gap-[clamp(0px,2.5svh-18px,2px)] lg:py-[clamp(3px,3svh-21px,6px)]"
            )}
          >
            <span className="font-mono text-foreground">
              <span className="max-sm:sr-only">/isoception </span>
              {/* small text, so the light theme's lime is darkened until it reads on white */}
              <span className="text-[color-mix(in_oklab,var(--fluid-accent)_70%,black)] dark:text-[color:var(--fluid-accent)]">
                {name}
              </span>
            </span>
            <span className="text-muted-foreground max-sm:sr-only">{does}</span>
          </button>
        ))}
      </Grid>
      {/* on a phone the cards only have room for their names */}
      <p aria-hidden className={cn(typeClass("body"), "border-t px-4 py-2 text-center text-muted-foreground sm:hidden")}>
        {COMMANDS.find((c) => c.command === command)?.does}
      </p>

      {/* It takes the height the screen has left, and the drawings are sized by it (cqh), so the page fits on one screen. */}
      <div
        ref={stage}
        className="@container-size relative flex min-h-72 flex-1 items-center justify-center overflow-clip border-t px-4 sm:min-h-100 lg:min-h-88 lg:border-t-0 lg:border-l"
      >
        {/* closed, it takes less room, so it comes closer */}
        <div
          className={cn(
            "relative w-full max-w-[min(47.5rem,calc((100cqh-1.5rem)*1.244))] transition-transform duration-700 ease-[cubic-bezier(.6,0,.2,1)] motion-reduce:transition-none",
            !open && "scale-140"
          )}
        >
          <Iphone18ProInside
            opens={exploded}
            open={open}
            // Pointing at it can't close it here. A key or a tap can, and opens it again.
            onOpenChange={(next, { reason }) => {
              if (next || reason === "trigger-press" || reason === "escape-key") setOpen(next);
            }}
            // together, it has nothing to name
            part={exploded ? undefined : null}
            aria-hidden={away}
            // Every callout shows once there is room. On a phone, tapping a part names it.
            className={cn(
              "w-full sm:[&_.iso-label]:hidden max-sm:[&_.iso-words]:hidden",
              fade,
              away && "invisible opacity-0"
            )}
          />
          {/* the same phone at the same size, so its outline lands on the other one's */}
          <Iphone18ProFrontRoot
            aria-label="iPhone 18 Pro, screen up, with a weather widget running on it"
            aria-hidden={!turned}
            className={cn(
              "pointer-events-none absolute top-[28.135%] left-[23.591%] w-[54.496%] overflow-visible",
              fade,
              !turned && "invisible opacity-0"
            )}
          >
            <Iphone18ProFrontBody />
            <HomeScreen shown={turned} weather={turned} />
          </Iphone18ProFrontRoot>
        </div>
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center p-4",
            fade,
            !touched && "invisible opacity-0"
          )}
        >
          {keyboard && <Keyboard audio={command === "audio"} className="w-full max-w-[min(47.5rem,calc((100cqh-1.5rem)*1.557))]" />}
        </div>
        <div
          aria-hidden={!folded}
          onTransitionEnd={() => !folded && setDuo(false)}
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center justify-center p-4",
            fade,
            !folded && "invisible opacity-0"
          )}
        >
          {duo && <IphoneDuo className="w-full max-w-[min(42.5rem,calc((100cqh-1.5rem)*1.224))]" />}
        </div>
        <div
          aria-hidden={!edited}
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center justify-center p-4",
            fade,
            !edited && "invisible opacity-0"
          )}
        >
          {/* held at one angle, with the grey of its outlines for an accent */}
          {gameBoy && (
            <GameBoyAdvanceSp
              angle={145}
              aria-label="Game Boy Advance SP, open and still, with no accent"
              className="w-full max-w-[min(38rem,calc((100cqh-1.5rem)*1.079))] [--iso-accent:var(--_edge)]"
            />
          )}
        </div>
        <div
          role="img"
          aria-label="An illustration of a globe drawn in dashes: a database jumps from region to region, and the land lights up where it lands"
          aria-hidden={!illustrated}
          onTransitionEnd={() => !illustrated && setRegions(false)}
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center justify-center p-4",
            fade,
            !illustrated && "invisible opacity-0"
          )}
        >
          {regions && <Regions className="w-full max-w-[min(47.5rem,calc((100cqh-1.5rem)*1.041))]" />}
        </div>
        {/* the same drawing at the same size, in the accent colour */}
        <div
          role="img"
          aria-label="The same illustration, drawn in the accent colour"
          aria-hidden={!restyled}
          onTransitionEnd={() => !restyled && setTinted(false)}
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center justify-center p-4",
            fade,
            !restyled && "invisible opacity-0"
          )}
        >
          {tinted && <Regions look="tint" className="w-full max-w-[min(47.5rem,calc((100cqh-1.5rem)*1.041))]" />}
        </div>
        {/* A page of its own: it scrolls inside the frame while the drawing stays put. */}
        <div
          ref={story}
          tabIndex={0}
          role="region"
          aria-label="An illustration that moves as you scroll it"
          aria-hidden={!scrolled}
          className={cn(
            "absolute inset-0 overflow-y-auto [scrollbar-width:thin] outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)] focus-visible:ring-inset",
            fade,
            !scrolled && "invisible opacity-0"
          )}
        >
          <div data-il-story className="relative motion-safe:h-[500cqh]">
            <div
              role="img"
              aria-label="An order on its way: a pointer presses buy, a mug comes off the shelf and drops into a box, and a van takes the box to the door with the same number"
              className="sticky top-0 flex h-[100cqh] items-center justify-center p-4"
            >
              {doorstep && (
                <Doorstep className="w-full max-w-[min(47.5rem,calc((100cqh-1.5rem)*0.98))]" />
              )}
            </div>
            {/* it scrolls away with the first turn of the wheel */}
            <p
              aria-hidden
              className={cn(
                typeClass("body"),
                "absolute inset-x-0 top-[calc(100cqh-2.5rem)] hidden text-center text-muted-foreground motion-safe:block"
              )}
            >
              Scroll
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
