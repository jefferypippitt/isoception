// Types for a figure file, from the isoception skill. Sizes are in millimetres.
type Url = `https://${string}` | `http://${string}`;
type Vec2 = [number, number];
type Vec3 = [number, number, number];
type Axis = "x" | "y" | "z";
type Color = "ink" | "muted" | "edge" | "line" | "faint" | "accent" | "soft" | "page" | "top" | "front" | "shade" | "hole";

/** A published number needs its source, and an estimate needs its reason. */
export type Fact = { value: number; name: string } & (
  | { status: "official" | "reported"; source: Url; why?: string }
  | { status: "given"; source?: Url; why?: string }
  | { status: "estimated"; why: string; source?: Url }
);

/** Where a mark is at one moment: moved in mm, faded, stretched from its bottom left, or turned in degrees about its middle. */
type Pose = { x?: number; y?: number; o?: number; sx?: number; sy?: number; turn?: number };

/** A line or shape on a face, in mm from its top left as you see it. */
export type Mark = {
  color?: Color;
  /** How it moves: moments from 0 to 1 through the loop. It rests on the first one when motion is reduced. */
  keys?: [time: number, pose: Pose][];
  /** Starts this much of a loop later, from 0 to 1. */
  delay?: number;
  /** At one speed, instead of easing. */
  linear?: boolean;
} & (
  | { type: "rect"; at: Vec2; size: Vec2; r?: number; outline?: boolean }
  | { type: "dot"; at: Vec2; r?: number }
  | { type: "line"; points: Vec2[]; dashed?: boolean; weight?: number }
  | { type: "frame"; pad?: number; r?: number; fill?: Color }
  | { type: "path"; d: string; at?: Vec2; scale?: number; outline?: boolean }
  | { type: "text"; text: string; at: Vec2; fontSize?: number; bold?: boolean; mono?: boolean; anchor?: "middle" | "end"; /** Small on purpose: lettering that is on the real thing. */ fine?: boolean }
  | { type: "skeleton"; at: Vec2; size: [width: number]; rows?: number[]; gap?: number; thick?: number }
  | { type: "spark"; at: Vec2; size: Vec2; values: number[]; area?: boolean; weight?: number }
  | { type: "bars"; at: Vec2; size: Vec2; values: number[]; highlight?: number }
  | { type: "ticks"; at: Vec2; size: Vec2; n?: number; every?: number; weight?: number }
  | { type: "icon"; icon: string; at: Vec2; size?: number; weight?: number; duotone?: boolean }
);

export type Part<Id extends string = string, FactId extends string = string> = {
  id: Id;
  /** A part with a name becomes a component. It is also the word in its label. */
  name?: string;
  /** The side its label goes on, or `false` for no label. */
  label?: "left" | "right" | false;
  /** The named part this one belongs to. */
  of?: NoInfer<Id>;
  at: Vec3;
  size: Vec3;
  r?: number;
  axis?: Axis;
  /** How far the top comes in from the bottom, all round, or from its left, back, right and front. */
  taper?: number | [left: number, back: number, right: number, front: number];
  tone?: "plain" | "accent" | "ink" | "glass";
  line?: "strong" | "soft" | "faint";
  top?: Mark[];
  front?: Mark[];
  side?: Mark[];
  /** How far it travels when the figure opens: up, or along x, y and z. */
  lift?: number | Vec3;
  /** Left out when the figure is closed. */
  inside?: boolean;
  /** Really set into another part. Otherwise parts may touch, not overlap. */
  through?: boolean;
  /** How far it goes in when pressed. */
  press?: number;
  /** A knob: how many degrees it turns, end to end. For `motion: "touch"`. */
  turns?: number;
  /** The part whose dots a knob lights up, one after another. */
  lights?: NoInfer<Id>;
  /** The facts its size must agree with. */
  facts?: Partial<Record<Axis, NoInfer<FactId>>>;
};

/** What a helper returns: a part that doesn't say yet which one it belongs to. */
export type Solid<Id extends string = string, FactId extends string = never> = Omit<Part<Id, FactId>, "of" | "id" | "lights"> & { id: Id };

export type Figure<Id extends string = string, FactId extends string = string> = {
  name: string;
  /** What a screen reader says. */
  label?: string;
  brief: {
    view: "closed" | "exploded";
    labels: "none" | "dimensions" | "parts" | "both";
    motion: "none" | "loop" | "scroll" | "live" | "touch";
    about?: string;
  };
  /** Where the component goes. */
  out?: string;
  /** Light and dark. */
  accent?: string | [light: string, dark: string];
  /** Keeps `accent` whatever the site sets. */
  ownAccent?: boolean;
  frame?: [width: number, height: number];
  /** Seconds. */
  loop?: number;
  unit?: "mm" | "in";
  shadow?: boolean;
  /** Also writes where everything is, for drawing your own things on it and beside it. */
  space?: boolean;
  facts: Record<FactId, Fact>;
  parts: Part<Id, FactId>[];
  dims?: { part: NoInfer<Id>; axis: Axis; fact: NoInfer<FactId>; from?: number; to?: number; callout?: "left" | "right" }[];
};

/** Checks a figure as you write it: a missing source or a misspelled part is a type error. */
export function defineFigure<const Id extends string, const FactId extends string>(figure: Figure<Id, FactId>) {
  return figure;
}
