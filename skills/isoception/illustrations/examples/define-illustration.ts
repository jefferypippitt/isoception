// Types for the source of an illustration, from the isoception skill.
type Vec2 = [x: number, y: number];
type Vec3 = [x: number, y: number, z: number];
export type Color = "ink" | "muted" | "line" | "accent" | "soft" | "edge" | "faint" | "hole" | "top" | "front" | "shade" | "page" | "onaccent";
export type Ease = "glide" | "land" | "leave" | "spring";

/** Where something is at one moment, counted from where it is drawn. What is left out is at rest. */
export type Pose = {
  x?: number;
  y?: number;
  z?: number;
  /** Opacity. */
  o?: number;
  /** Marks only: stretched from the bottom left. */
  sx?: number;
  sy?: number;
};
/** A pose to go to. A list of them is a path, one after the other. */
export type Move = Pose & {
  /** Seconds the move takes. */
  take?: number;
  /** Seconds it waits first. */
  after?: number;
  ease?: Ease;
};
type Moves<Stage extends string> = Partial<Record<Stage, Move | Move[]>>;

type Moving<Stage extends string> = {
  /** What changes in each stage. A pose stays until a later stage changes it. */
  stages?: Moves<Stage>;
  /** There in these stages, and gone in the others. */
  during?: Stage | Stage[];
  /** With no stages: moments from 0 to 1 through the loop. */
  keys?: [moment: number, pose: Pose][];
  /** Seconds with stages, and a part of the loop without. */
  delay?: number;
  linear?: boolean;
  seamless?: boolean;
};

type Art = { box: number[]; body: string };
/** A real logo, saved by the skill's logo script. */
export type Logo = { title: string; from?: string; rules?: string; light: Art; dark?: Art };

/** A line or a shape on a face, from its top left. */
export type Mark<Stage extends string = string> = Moving<Stage> & {
  color?: Color;
  weight?: number;
  /** Meant to run off its face. */
  bleed?: boolean;
} & (
    | { type: "frame"; pad?: number; r?: number; fill?: Color }
    | { type: "rect"; at: Vec2; size: Vec2; r?: number; outline?: boolean }
    | { type: "dot"; at: Vec2; r?: number }
    | { type: "line"; points: Vec2[]; dashed?: boolean }
    | { type: "path"; at?: Vec2; d: string; scale?: number; outline?: boolean }
    | { type: "ticks"; at: Vec2; size: Vec2; n?: number; every?: number }
    | { type: "logo"; at: Vec2; logo: Logo; size?: number | Vec2; turn?: number }
    | { type: "text"; at: Vec2; text: string; fontSize?: number; bold?: boolean; anchor?: "middle" | "end" }
  );

type Look = { tone?: "plain" | "accent" | "ink" | "glass"; line?: "strong" | "soft" | "faint" };
type Common<Stage extends string> = Moving<Stage> & {
  /** Parts with the same id up to a `[` are one kind. */
  id: string;
  /** Opacity, all the time. */
  o?: number;
  order?: number;
  repeat?: { n: number; step?: Vec3; stagger?: number; each?: Record<number, object> };
};

export type Slab<Stage extends string = string> = Common<Stage> &
  Look & {
    type: "slab";
    /** Its back corner. */
    at?: Vec3;
    size: Vec3;
    r?: number;
    /** Corners that stay sharp. 0 is the nearest, then clockwise. */
    square?: number[];
    top?: Mark<Stage>[];
    front?: Mark<Stage>[];
    side?: Mark<Stage>[];
    /** Only what is inside this volume shows. */
    clip?: { at: Vec3; size: Vec3 };
    /** Meant to pass into another part. */
    through?: boolean;
  };
export type Person<Stage extends string = string> = Common<Stage> &
  Look & {
    type: "person";
    at: Vec3;
    /** Their height. */
    size?: number;
    through?: boolean;
  };
export type Wire<Stage extends string = string> = Common<Stage> &
  Pick<Look, "tone"> & {
    type: "wire";
    points: Vec3[];
    r?: number;
    /** A bright dash runs along it, from the first point to the last. */
    pulse?: Stage | { in: Stage; after?: number; take?: number } | [start: number, end: number];
  };
export type Part<Stage extends string = string> = Slab<Stage> | Person<Stage> | Wire<Stage>;

export type Illustration<Stage extends string = string> = {
  /** The copy it goes with. */
  section: { title: string; description?: string };
  /** The page it goes on, and what it stands on, a word each. */
  page?: string;
  base: string;
  camera?: "standard" | "turned" | "low" | "high";
  width?: number;
  height?: number;
  pad?: number;
  scale?: number;
  maxScale?: number;
  origin?: Vec2;
  fade?: "right" | "bottom" | ("right" | "bottom")[];
  /** The loop as steps, 3 to 5 of them. */
  stages?: { name: Stage; secs: number }[];
  /** Seconds, with no stages. */
  loop?: number;
  /** What shows when nothing may move: a stage, or a moment from 0 to 1. */
  still?: NoInfer<Stage> | number;
  motion?: "none";
  /** Light and dark. */
  accent?: string | [light: string, dark: string];
  onAccent?: string;
  /** For screen readers, when it stands alone. */
  label?: string;
  dark?: "auto" | "class";
  objects: Part<NoInfer<Stage>>[];
};

/** Checks an illustration as you write it: a stage that doesn't exist or a missing size is a type error. */
export function defineIllustration<const Stage extends string = never>(illustration: Illustration<Stage>) {
  return illustration;
}
