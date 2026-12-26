import type { ComponentProps, ComponentType, ReactNode, SVGProps } from "react";
import { cn } from "@/lib/utils";

// What every piece of interface is made of. The sizes are the guardrails: change what a piece says, and not these.

const FADES = {
  /** Complete: you see its four sides. */
  none: "",
  right: "overflow-hidden mask-r-from-75% mask-r-to-98%",
  bottom: "overflow-hidden mask-b-from-70%",
  "right-bottom": "overflow-hidden mask-r-from-75% mask-r-to-98% mask-b-from-70%",
  sides: "overflow-hidden mask-x-from-85%",
  "sides-bottom": "overflow-hidden mask-x-from-90% mask-b-from-70%",
};
const HEIGHTS = { cell: "h-60", hero: "h-105" };

type StageProps = ComponentProps<"div"> & {
  /** Where it goes on. There is none at the top: that is where people start to read. */
  fade: keyof typeof FADES;
  /** `cell` for one of several on a page, `hero` for one large one. */
  size?: keyof typeof HEIGHTS;
  /** What it shows, for people who can't see it. Leave it out when it has real controls. */
  label?: string;
};

/** The space a piece stands in. It is the same for all on a page, and it never changes its height. */
export function Stage({ fade, size = "cell", label, className, ...props }: StageProps) {
  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label}
      className={cn("relative w-full p-px text-sm text-foreground", HEIGHTS[size], FADES[fade], className)}
      {...props}
    />
  );
}

const TRAY = "bg-[color-mix(in_oklab,var(--background),var(--foreground)_2.5%)]";

/** The paper at the back: a step off the page, with a faint edge. A `Sheet` lies in it, 4 from its sides. */
export function Tray({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn("rounded-lg p-1 shadow-xs ring-1 ring-foreground/10", TRAY, className)} {...props} />
  );
}

/** The line at the top of a tray: what it is at the left, and one reading or status at the right. */
export function TrayHeader({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex h-10 items-center justify-between gap-3 px-3 font-medium whitespace-nowrap text-muted-foreground">
      <span className="truncate">{title}</span>
      <span className="flex items-center gap-4 text-[13px]">{children}</span>
    </div>
  );
}

/** The paper in front. Its edge is darker than that of the tray, which is what lifts it. */
export function Sheet({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-md bg-background shadow-sm ring-1 ring-foreground/20 dark:bg-[color-mix(in_oklab,var(--background),var(--foreground)_7%)]",
        className
      )}
      {...props}
    />
  );
}

/** One line of a list. It gets a soft ground under the pointer, and does nothing else. */
export function Row({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex h-10 items-center gap-2 rounded-sm px-2 whitespace-nowrap hover:bg-foreground/4",
        className
      )}
      {...props}
    />
  );
}

const TONES = {
  good: "bg-emerald-500/8 text-emerald-700 ring-emerald-600/20 dark:text-emerald-400",
  warn: "bg-amber-500/10 text-amber-700 ring-amber-600/25 dark:text-amber-400",
  bad: "bg-red-500/8 text-red-700 ring-red-600/20 dark:text-red-400",
  quiet: "bg-foreground/4 text-muted-foreground ring-foreground/10",
};
export type Tone = keyof typeof TONES;

/** A status, in one word. The only place for green, amber and red. */
export function Badge({ tone, className, ...props }: ComponentProps<"span"> & { tone: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-sm px-1.5 text-xs font-medium ring-1 ring-inset",
        TONES[tone],
        className
      )}
      {...props}
    />
  );
}

/** Someone or something with a name and no logo: its first letter, in a circle. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-5 shrink-0 place-items-center rounded-full bg-foreground/8 text-xs font-medium text-foreground/70",
        className
      )}
    >
      {name[0]}
    </span>
  );
}

type Mark = ComponentType<SVGProps<SVGSVGElement>>;

/** A logo that `logo.ts --react` saved, as one component: `const Slack = logo(SlackMark)`. Give it the version for dark if there is one. */
export function logo(Light: Mark, Dark?: Mark) {
  return function Logo({ className }: { className?: string }) {
    const size = cn("size-5 shrink-0", className);
    if (!Dark) return <Light aria-hidden className={size} />;
    return (
      <>
        <Light aria-hidden className={cn(size, "dark:hidden")} />
        <Dark aria-hidden className={cn(size, "hidden dark:block")} />
      </>
    );
  };
}

/** Points down, on a field that opens. */
export function Chevron({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className={cn("size-4 shrink-0 fill-none stroke-current text-muted-foreground", className)}
    >
      <path d="M5 6.5l3 3 3-3" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The arrow of a mouse. Only in a `window`, where it does the work. */
export function Pointer({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden
      className={cn("absolute size-5 drop-shadow-sm", className)}
      {...props}
    >
      <path
        d="M3 2l13 7.2-5.8 1.5L7.3 16z"
        className="fill-foreground stroke-background"
        strokeWidth={1.25}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** How things move: they start fast and land softly. */
export const MOVE = "duration-500 ease-[cubic-bezier(0.3,0.9,0.3,1)] motion-reduce:transition-none";
