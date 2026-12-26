// What the two drawing engines work with. What people write is stricter: examples/define-figure.ts and
// illustrations/examples/define-illustration.ts. The engines check that at run time, since a file can be anything.
export type Vec = number[];
export type Issue = { level: 'warn' | 'error'; m: string };
/** Light and dark, or one for both. */
export type Accent = string | string[];

/** Where something is at one moment, counted from where it is drawn. */
export type Pose = { x?: number; y?: number; z?: number; o?: number; sx?: number; sy?: number; turn?: number; ease?: string };
/** The same with nothing left out. */
export type Place = { x: number; y: number; z: number; o: number; sx: number; sy: number; turn: number };
export type Key = [time: number, pose: Pose];
export type Move = Pose & { take?: number; after?: number };
export type Stages = Record<string, Move | Move[]>;
export type Pulse = Vec | string | { in: string; after?: number; take?: number };

/** What anything that moves has. */
export type Moving = { name?: string; type?: string; keys?: Key[]; delay?: number; linear?: boolean; seamless?: boolean; pose?: Pose; stages?: Stages; during?: string | string[]; pulse?: Pulse };

export type Art = { box: Vec; body: string };
export type Logo = { title: string; from?: string; rules?: string; light: Art; dark?: Art };

export type Mark = Moving & { at?: Vec; color?: string; bleed?: boolean; weight?: number; /** Lit by a knob: which light it is, and of how many. */ light?: Vec } & (
  | { type: 'text'; text: string; fontSize?: number; mono?: boolean; bold?: boolean; fine?: boolean; anchor?: 'middle' | 'end' }
  | { type: 'icon'; icon: string; size?: number; duotone?: boolean }
  | { type: 'rect'; size: Vec; r?: number; outline?: boolean }
  | { type: 'frame'; pad?: number; r?: number; fill?: string }
  | { type: 'ticks'; size: Vec; n?: number; every?: number }
  | { type: 'chip'; text: string; fontSize?: number }
  | { type: 'avatar'; text?: string; icon?: string; size?: number }
  | { type: 'dot'; r?: number }
  | { type: 'line'; points: Vec[]; dashed?: boolean }
  | { type: 'logo'; logo: Logo; size?: number | Vec; turn?: number }
  | { type: 'path'; d: string; scale?: number; outline?: boolean }
  | { type: 'skeleton'; size: Vec; rows?: Vec; gap?: number; thick?: number }
  | { type: 'bars'; size: Vec; values: Vec; highlight?: number }
  | { type: 'spark'; size: Vec; values: Vec; area?: boolean }
  | { type: 'toggle'; size?: number; on?: boolean }
);
export type Face = 'top' | 'front' | 'side';

/** One thing in a scene, after it was checked: a solid has a `size`, and a wire has `points`. */
export type Item = Moving & Partial<Record<Face | 'marks', Mark[]>> & {
  name: string;
  type: string;
  id?: string;
  at?: Vec;
  size: Vec;
  points: Vec[];
  r?: number;
  axis?: Axis;
  /** How far each edge of the top comes in: left, back, right, front. */
  taper?: Vec;
  square?: Vec;
  tone?: string;
  line?: string;
  color?: string;
  dashed?: boolean;
  o?: number;
  order?: number;
  through?: boolean;
  clip?: { at: Vec; size: Vec } | null;
  // flat things: a card, and in a figure a tag
  pin?: Vec;
  offset?: Vec;
  behind?: boolean;
  flat?: boolean;
  fade?: string;
  text?: string;
  icon?: string;
  fontSize?: number;
  lead?: string;
  // only in a figure
  shadow?: boolean | number;
  guides?: boolean | number;
  press?: Pose;
  /** A knob: how many degrees it turns, end to end. */
  turns?: number;
  part?: string | false;
  tip?: string;
  words?: boolean;
};
/** One thing as it is written: it can stand for several. */
export type Thing = Partial<Item> & { repeat?: { n?: number; step?: Vec; stagger?: number; each?: Record<string, Partial<Item>> } };
export type Axis = 'x' | 'y' | 'z';

/** A part of a figure as it comes in. */
export type Part = Partial<Record<Face, Mark[]>> & {
  id: string; name?: string; label?: string | false; of?: string; at: Vec; size: Vec; r?: number; axis?: Axis; tone?: string; line?: string;
  taper?: number | Vec; lift?: number | Vec; inside?: boolean; through?: boolean; press?: number; turns?: number; lights?: string; facts?: Record<string, string>;
};
export type Fact = { value: number; name?: string; status: string; source?: string; why?: string };
export type Brief = { view: string; labels: string; motion: string; about?: string };
/** A figure as it comes in. */
export type Fig = {
  name: string; label?: string; brief?: Partial<Brief>; out?: string; accent?: Accent; ownAccent?: boolean; frame?: Vec; loop?: number; unit?: string; shadow?: boolean; space?: boolean;
  facts?: Record<string, Fact>; parts: Part[];
  dims?: { part: string; axis: string; fact: string; from?: number; to?: number; callout?: string }[];
};
