// What every illustration is drawn with, from the isoception skill: a pen that knows the angle, the light and the colours, and a clock.
export type Point = [x: number, y: number, z?: number];
export type Art = { box: number[]; body: string };
/** A real logo, saved by the skill's logo script. */
export type Logo = { title: string; from?: string; rules?: string; light: Art; dark?: Art };

export type Illustration = {
  /** The copy it goes with. */
  section: { title: string; description?: string };
  /** Every part of that copy, word for word, and what shows it in the picture. */
  says: Record<string, string>;
  width: number;
  height: number;
  /** Where 0,0,0 is, in the drawing. */
  origin: [x: number, y: number];
  /** Pixels for one unit. */
  scale?: number;
  /** Seconds until it is back where it began. */
  loop: number;
  /** The moment that says it best: shown before it plays, and when nothing may move. */
  still: number;
  /** Moments worth looking at, by name. */
  moments: Record<string, number>;
  /** Left out, it loops. */
  motion?: "scroll" | "none";
  /** By scroll: the moments it starts and ends at. */
  scroll?: [from: number, to: number];
  /** Light and dark. */
  accent?: string | [light: string, dark: string];
  /** How it is painted: `drafted`, like an engineering drawing, if it says nothing. */
  look?: Look;
  /** From where it is seen. Always say it: `flat` is facing you, x right and y down, and z lifts a thing a little, so that you see its front edge. `iso` is from above a corner. */
  view?: View;
  /** How it is laid out, in a word or two from the skill's list, so that the next one on the page can be another. */
  layout?: string;
  /** `class`: dark only when a parent says so. */
  dark?: "auto" | "class";
  /** For screen readers, when it stands alone. */
  label?: string;
  /** The whole picture at one moment. The same moment always gives the same picture. */
  draw: (t: number, pen: Pen) => string;
};
export const defineIllustration = (illustration: Illustration) => illustration;

// ---- numbers

export const clamp = (n: number, low = 0, high = 1) => Math.max(low, Math.min(high, n));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const mod = (n: number, by: number) => ((n % by) + by) % by;
/** 0 before `from`, 1 after `to`, and smooth in between. */
export const ramp = (t: number, from: number, to: number) => { const u = clamp((t - from) / (to - from)); return u * u * (3 - 2 * u); };
/** The same, and it goes a little past the end and comes back. */
export const spring = (t: number, from: number, to: number) => { const u = clamp((t - from) / (to - from)); return u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(8 * u) * (1 - u); };
/** A smooth line through [moment, value] pairs. */
export const through = (plan: [at: number, value: number][], t: number) => { for (let i = 1; i < plan.length; i++) if (t <= plan[i][0]) { const [a, v] = plan[i - 1], [b, w] = plan[i]; return lerp(v, w, 0.5 - 0.5 * Math.cos(Math.PI * clamp((t - a) / (b - a)))); } return plan[plan.length - 1][1]; };
export const times = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
/** Always the same "random" number for the same seed. */
export const chance = (seed: number) => { const s = Math.sin(seed * 127.1) * 43758.5453; return s - Math.floor(s); };

/** A circle, or part of one, lying on the ground. `turns` go from x towards y. */
export const arc = (x: number, y: number, radius: number, z = 0, [from, to] = [0, 1], n = 28): Point[] => times(to - from >= 1 ? n : n + 1, (i): Point => { const a = 2 * Math.PI * lerp(from, to, i / n); return [x + radius * Math.cos(a), y + radius * Math.sin(a), z]; });
/** A rectangle with round corners, lying on the ground, from its back corner. */
export const rounded = (x: number, y: number, w: number, e: number, radius: number, z = 0): Point[] => { const q = Math.min(radius, w / 2, e / 2), n = q > 10 ? 10 : 5; return [arc(x + w - q, y + e - q, q, z, [0, 0.25], n), arc(x + q, y + e - q, q, z, [0.25, 0.5], n), arc(x + q, y + q, q, z, [0.5, 0.75], n), arc(x + w - q, y + q, q, z, [0.75, 1], n)].flat(); };
/** An outline turned round a place on the ground, by so many turns. */
export const turned = (outline: Point[], [x, y]: Point, turns: number): Point[] => { const c = Math.cos(2 * Math.PI * turns), s = Math.sin(2 * Math.PI * turns); return outline.map(([a, b, z = 0]) => [x + (a - x) * c - (b - y) * s, y + (a - x) * s + (b - y) * c, z]); };

/** Points turned round a line along x or y, which goes through `at` (its other two numbers): a lid, a key, a die. `turns` take what is up towards you. */
export const tilted = (points: Point[], axis: "x" | "y", [a, b]: [number, number], turns: number): Point[] => { const c = Math.cos(2 * Math.PI * turns), s = Math.sin(2 * Math.PI * turns); return points.map(([x, y, z = 0]) => { const p = (axis === "x" ? y : x) - a, q = z - b, u = a + p * c + q * s, v = b - p * s + q * c; return axis === "x" ? [x, u, v] : [u, y, v]; }); };

// ---- colours

const NAMES = ["page", "ink", "muted", "edge", "line", "faint", "top", "front", "side", "accent", "accentTop", "accentFront", "accentSide"] as const;
type Name = (typeof NAMES)[number];
/** They follow the theme and the site. `top`, `front` and `side` are the three faces a solid shows, and `edge`, `line` and `faint` its lines. */
export const C = Object.fromEntries(NAMES.map((n) => [n, `var(--_${n})`])) as Record<Name, string>;
/** `amount` of the first colour in the second. */
export const mix = (a: string, b: string, amount: number) => (amount <= 0.005 ? b : amount >= 0.995 ? a : `color-mix(in srgb,${a} ${Math.round(amount * 100)}%,${b})`);

type Palette = Record<Name, string> & { weight: string };
const tone = (page: string, accent: number[]): Partial<Palette> => ({ accentTop: `color-mix(in srgb,var(--_accent) ${accent[0]}%,${page})`, accentFront: `color-mix(in srgb,var(--_accent) ${accent[1]}%,${page})`, accentSide: `color-mix(in srgb,var(--_accent) ${accent[2]}%,${page})` });
const LIGHT = { weight: "1", page: "#fcfcfd", ink: "#1c1e22", muted: "#7b7f8a", edge: "#8b8f9a", line: "#d5d7de", faint: "#e6e7ec", top: "#ffffff", front: "#f5f5f8", side: "#e9eaee", accent: "#f04e16", ...tone("#fff", [9, 22, 36]) } as Palette;
const DARK = { weight: "1", page: "#0b0c0e", ink: "#f0f0f2", muted: "#8d919b", edge: "#6d717c", line: "#363941", faint: "#26282e", top: "#1f2126", front: "#17181c", side: "#101114", accent: "#ff6a35", ...tone("#0b0c0e", [26, 19, 12]) } as Palette;
const shades = (base: string, to: string, amounts: Partial<Record<Name, number>>) => Object.fromEntries(Object.entries(amounts).map(([n, v]) => [n, `color-mix(in srgb,${base} ${v}%,${to})`]));
/** Ways to paint the same drawing: what differs from the colours above. `drafted` also changes how the pen draws: what is not an outline is thinner, and its lettering is made of strokes. */
export const LOOKS = {
  drafted: [{ weight: "1.25", edge: "#1c1e22", line: "#6b707b", faint: "#b9bdc7", muted: "#686d78", front: "#f3f4f7", side: "#e3e5eb", ...tone("#fff", [38, 54, 70]) }, { weight: "1.25", edge: "#dcdde1", line: "#858a95", faint: "#454953", muted: "#a0a5b0", top: "#1d1f24", front: "#16181c", side: "#101114", ...tone("#15171b", [50, 38, 27]) }],
  plain: [{}, {}],
  outline: [{ top: "var(--_page)", front: "var(--_page)", side: "var(--_page)", edge: "#4b4f59", line: "#b3b6bf", accentTop: "var(--_page)", accentFront: "var(--_page)", accentSide: "var(--_page)" }, { top: "var(--_page)", front: "var(--_page)", side: "var(--_page)", edge: "#b4b8c2", line: "#4a4e58", accentTop: "var(--_page)", accentFront: "var(--_page)", accentSide: "var(--_page)" }],
  soft: [{ edge: "#c3c7d1", line: "#dfe1e8", front: "#eff0f5", side: "#dfe2ea", ...tone("#fff", [16, 30, 46]) }, { edge: "#4a4e59", line: "#363941", top: "#2a2d34", front: "#1f2227", side: "#15171b", ...tone("#0b0c0e", [40, 30, 20]) }],
  bold: [{ weight: "1.8", edge: "#1c1e22", line: "#9a9da7", front: "#eceef2", side: "#d2d5dd", ...tone("#fff", [45, 70, 92]) }, { weight: "1.8", edge: "#e4e5e8", line: "#6d717c", ...tone("#0b0c0e", [80, 60, 42]) }],
  tint: [shades("var(--_accent)", "#fff", { edge: 62, line: 32, faint: 20, top: 4, front: 12, side: 22 }), shades("var(--_accent)", "#0b0c0e", { edge: 52, line: 26, faint: 16, top: 14, front: 9, side: 5 })],
} satisfies Record<string, [Partial<Palette>, Partial<Palette>]>;
export type Look = keyof typeof LOOKS;
const DEFAULT: Look = "drafted";

/** The colours, for the svg with this id. A site changes any of them with `--il-accent`, `--il-page` and so on. */
export function styles(id: string, { accent, dark = "auto", look = DEFAULT }: Pick<Illustration, "accent" | "dark" | "look">) {
  const [light, night] = [accent ?? []].flat().length > 1 ? (accent as [string, string]) : [accent as string | undefined, accent as string | undefined], [a, b] = LOOKS[look], me = `#${id}`;
  const list = (p: Partial<Palette>, own?: string) => Object.entries({ ...p, ...(own ? { accent: own } : {}) }).map(([k, v]) => `--_${k}:var(--il-${k},${v})`).join(";");
  const day = list({ ...LIGHT, ...a }, light), dusk = list({ ...DARK, ...b }, night);
  return `${me}{${day}}${dark === "auto" ? `@media (prefers-color-scheme:dark){${me}{${dusk}}}` : ""}:is(.light,[data-theme=light]) ${me}{${day}}:is(.dark,[data-theme=dark]) ${me}{${dusk}}${me} path{stroke-width:var(--_weight);stroke-linejoin:round;stroke-linecap:round}${me} text{font-family:var(--il-mono,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace);font-weight:500}`
    + `${me} .il-dark{display:none}` + (dark === "auto" ? `@media (prefers-color-scheme:dark){${me} .il-dark{display:inline}${me} .il-dark~.il-light{display:none}}:is(.light,[data-theme=light]) ${me} .il-dark{display:none}:is(.light,[data-theme=light]) ${me} .il-dark~.il-light{display:inline}` : "") + `:is(.dark,[data-theme=dark]) ${me} .il-dark{display:inline}:is(.dark,[data-theme=dark]) ${me} .il-dark~.il-light{display:none}`;
}

// ---- lettering, as on a drawing board: capitals made of single strokes, 10 high. A point with a third number is a round corner of that size

type Corner = [x: number, y: number, round?: number];
type Glyph = { wide: number; strokes: Corner[][] };
const g = (wide: number, ...strokes: Corner[][]): Glyph => ({ wide, strokes });
/** A closed one starts and ends in the middle of its top. */
const ring = (x0: number, y0: number, x1: number, y1: number, q: number): Corner[] => { const m = (x0 + x1) / 2; return [[m, y0], [x1, y0, q], [x1, y1, q], [x0, y1, q], [x0, y0, q], [m, y0]]; };
const BOWL: Corner[] = [[0, 10], [0, 0], [6, 0, 2.7], [6, 5.4, 2.7], [0, 5.4]], SIX: Corner[] = [[5, 0], [0, 0, 4.5], [0, 10, 2.7], [5.6, 10, 2.7], [5.6, 4.4, 2.7], [0, 4.4, 2.2], [0, 6.6]];
const LETTERS: Record<string, Glyph> = {
  A: g(6.4, [[0, 10], [3.2, 0], [6.4, 10]], [[1.1, 6.7], [5.3, 6.7]]), B: g(6, [[0, 4.8], [0, 0], [5.5, 0, 2.4], [5.5, 4.8, 2.4], [0, 4.8]], [[0, 4.8], [6, 4.8, 2.6], [6, 10, 2.6], [0, 10], [0, 4.8]]), C: g(6, [[6, 3], [6, 0, 3], [0, 0, 3], [0, 10, 3], [6, 10, 3], [6, 7]]),
  D: g(6, [[0, 10], [0, 0], [6, 0, 3.4], [6, 10, 3.4], [0, 10]]), E: g(5.4, [[5.4, 0], [0, 0], [0, 10], [5.4, 10]], [[0, 4.9], [4.4, 4.9]]), F: g(5.2, [[5.2, 0], [0, 0], [0, 10]], [[0, 4.9], [4.4, 4.9]]), G: g(6, [[6, 3], [6, 0, 3], [0, 0, 3], [0, 10, 3], [6, 10, 3], [6, 5.4], [3.4, 5.4]]),
  H: g(6, [[0, 0], [0, 10]], [[6, 0], [6, 10]], [[0, 4.9], [6, 4.9]]), I: g(0, [[0, 0], [0, 10]]), J: g(4, [[4, 0], [4, 10, 2], [0, 10, 2], [0, 8]]), K: g(6, [[0, 0], [0, 10]], [[5.8, 0], [0, 6.2]], [[2.1, 4], [6, 10]]), L: g(5, [[0, 0], [0, 10], [5, 10]]),
  M: g(7, [[0, 10], [0, 0], [3.5, 6], [7, 0], [7, 10]]), N: g(6, [[0, 10], [0, 0], [6, 10], [6, 0]]), O: g(6, ring(0, 0, 6, 10, 3)), P: g(6, BOWL), Q: g(6, ring(0, 0, 6, 10, 3), [[3.8, 7.4], [6.4, 10.6]]), R: g(6, BOWL, [[2.8, 5.4], [6, 10]]),
  S: g(6, [[5.9, 2.4], [5.9, 0, 2.4], [0.1, 0, 2.4], [0.1, 4.8, 2.4], [6, 4.8, 2.6], [6, 10, 2.6], [0, 10, 2.6], [0, 7.4]]), T: g(6, [[0, 0], [6, 0]], [[3, 0], [3, 10]]), U: g(6, [[0, 0], [0, 10, 3], [6, 10, 3], [6, 0]]), V: g(6.4, [[0, 0], [3.2, 10], [6.4, 0]]),
  W: g(8.4, [[0, 0], [2.1, 10], [4.2, 2.4], [6.3, 10], [8.4, 0]]), X: g(6, [[0, 0], [6, 10]], [[6, 0], [0, 10]]), Y: g(6, [[0, 0], [3, 5], [6, 0]], [[3, 5], [3, 10]]), Z: g(6, [[0, 0], [6, 0], [0, 10], [6, 10]]),
  0: g(5.6, ring(0, 0, 5.6, 10, 2.8)), 1: g(2.4, [[0, 2.2], [2.4, 0], [2.4, 10]]), 2: g(5.6, [[0, 2.5], [0, 0, 2.5], [5.6, 0, 2.5], [5.6, 4.4, 1.8], [0, 10], [5.6, 10]]), 3: g(5.7, [[0, 2], [0, 0, 2], [5.4, 0, 2.3], [5.4, 4.7, 2.3], [2, 4.7]], [[2, 4.7], [5.7, 4.7, 2.6], [5.7, 10, 2.6], [0, 10, 2.4], [0, 7.6]]),
  4: g(6, [[3.6, 0], [0, 7.2], [6, 7.2]], [[4.4, 4.6], [4.4, 10]]), 5: g(5.6, [[5.2, 0], [0.5, 0], [0.2, 4.4], [5.6, 4.4, 2.7], [5.6, 10, 2.7], [0, 10, 2], [0, 8]]), 6: g(5.6, SIX), 7: g(5.6, [[0, 0], [5.6, 0], [1.8, 10]], [[1.9, 5], [5.2, 5]]), 8: g(5.6, ring(0.4, 0, 5.2, 4.5, 2.2), ring(0, 4.5, 5.6, 10, 2.6)), 9: g(5.6, SIX.map(([x, y, q]): Corner => [5.6 - x, 10 - y, q])),
  "#": g(6.2, [[2.2, 0.6], [1.3, 9.4]], [[4.9, 0.6], [4, 9.4]], [[0.3, 3.4], [6.2, 3.4]], [[0, 6.6], [5.9, 6.6]]), "-": g(3.4, [[0, 5.4], [3.4, 5.4]]), "+": g(5, [[0, 5.4], [5, 5.4]], [[2.5, 2.9], [2.5, 7.9]]), "=": g(5, [[0, 4], [5, 4]], [[0, 6.8], [5, 6.8]]), "/": g(4.4, [[4.4, 0], [0, 10]]), "%": g(7.4, [[6.4, 0], [1, 10]], ring(0, 0, 2.6, 3.8, 1.3), ring(4.8, 6.2, 7.4, 10, 1.3)),
  ".": g(0.2, [[0, 9.9], [0.2, 9.9]]), ",": g(0.8, [[0.8, 9.4], [0.1, 11.6]]), ":": g(0.2, [[0, 3.6], [0.2, 3.6]], [[0, 9.9], [0.2, 9.9]]), "'": g(0, [[0, 0], [0, 2.4]]), "!": g(0.2, [[0.1, 0], [0.1, 6.8]], [[0, 9.9], [0.2, 9.9]]), "?": g(5, [[0, 2.4], [0, 0, 2.4], [5, 0, 2.4], [5, 4.6, 2], [2.5, 5.4, 0.8], [2.5, 7]], [[2.4, 9.9], [2.6, 9.9]]),
  "(": g(2, [[2, -0.6], [0, 1.6, 2], [0, 8.4, 2], [2, 10.6]]), ")": g(2, [[0, -0.6], [2, 1.6, 2], [2, 8.4, 2], [0, 10.6]]), "$": g(6, [[5.9, 2.9], [5.9, 1, 1.9], [0.1, 1, 1.9], [0.1, 4.9, 1.9], [6, 4.9, 2], [6, 9, 2], [0, 9, 2], [0, 7.1]], [[3, -0.6], [3, 10.6]]), "&": g(6.6, [[6.4, 10], [1, 3, 1.4], [1, 0, 1.4], [4.6, 0, 1.4], [4.6, 3.2, 1.6], [0, 5.6, 2], [0, 10, 2.2], [5, 10, 2.4], [6.4, 6]]),
};
/** Pairs that would stand too far apart. */
const CLOSER: Record<string, number> = { AT: 1.9, TA: 1.9, AY: 1.9, YA: 1.9, AV: 1.9, VA: 1.9, PA: 1.5, LT: 1.6, LY: 1.6, AC: 0.5, RT: 0.4 };
/** From where one letter starts to where the next one does. */
const advance = (c: string, next = "") => (LETTERS[c] ? LETTERS[c].wide + 2.3 - (CLOSER[c + next] ?? 0) : 5);
/** One stroke as a path, with its corners bent round. */
const bend = (points: Corner[], put: (x: number, y: number) => string) => {
  const towards = (a: Corner, b: Corner, by: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return put(a[0] + ((b[0] - a[0]) / l) * by, a[1] + ((b[1] - a[1]) / l) * by); };
  return points.map((p, i) => { const q = p[2] ?? 0, a = points[i - 1], b = points[i + 1], to = i ? "L" : "M"; return q && a && b ? `${to}${towards(p, a, q)}C${towards(p, a, q * 0.4477)} ${towards(p, b, q * 0.4477)} ${towards(p, b, q)}` : to + put(p[0], p[1]); }).join("");
};

// ---- the pen

export type Paint = { fill?: string; stroke?: string; /** Times the usual line. */ width?: number; opacity?: number; dash?: string };
export type Pen = ReturnType<typeof makePen>;
export type View = "iso" | "flat";
const r = (n: number) => { const v = Math.round(n * 100) / 100; return v === 0 ? "0" : String(v); };
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

type Sheet = Pick<Illustration, "origin" | "scale" | "width" | "height" | "look" | "view">;
function tools({ origin, scale = 1, width, height, look = DEFAULT, view = "iso" }: Sheet, id: string, kept: Map<string, string>, count: { n: number }) {
  const drafted = look === "drafted", THIN = 0.55; // on a drawing board what goes round a thing is thick, and the rest is thin
  const flatly = view === "flat", name = () => `${id}-${count.n++}`;
  /** How near something is to whoever looks. */
  const near3 = ([x, y, z]: number[]) => (flatly ? 0 : x) + y + z;
  /** Where a point is on the page. x runs right and down, y left and down, both towards you, and z is up. */
  const at = ([x, y, z = 0]: Point): [number, number] => flatly ? [origin[0] + x * scale, origin[1] + (y - z) * scale] : [origin[0] + (x - y) * 0.866 * scale, origin[1] + ((x + y) * 0.5 - z) * scale];
  const d = (points: Point[], close: boolean) => "M" + points.map((p) => at(p).map(r).join(" ")).join("L") + (close ? "Z" : "");
  const paint = ({ fill = "none", stroke = "none", width: wide = 1, opacity = 1, dash }: Paint) => { const w = drafted && (stroke === C.line || stroke === C.faint) ? wide * THIN : wide; return `style="fill:${fill};stroke:${stroke}${w === 1 ? "" : `;stroke-width:calc(var(--_weight)*${r(w)})`}"${opacity < 1 ? ` opacity="${r(Math.max(0, opacity))}"` : ""}${dash ? ` stroke-dasharray="${dash}"` : ""}`; };
  /** A closed shape through these points. More than one list: the others are holes, or islands. */
  const shape = (points: Point[] | Point[][], p: Paint = {}) => (p.opacity !== undefined && p.opacity <= 0.004 ? "" : `<path d="${(Array.isArray(points[0][0]) ? (points as Point[][]) : [points as Point[]]).map((q) => d(q, true)).join("")}" fill-rule="evenodd" ${paint({ fill: C.top, stroke: C.edge, ...p })}/>`);
  /** An open line through these points, or several of them in one. */
  const line = (points: Point[] | Point[][], p: Paint = {}) => (p.opacity !== undefined && p.opacity <= 0.004 ? "" : `<path d="${(Array.isArray(points[0][0]) ? (points as Point[][]) : [points as Point[]]).map((q) => d(q, false)).join("")}" ${paint({ stroke: C.edge, ...p })}/>`);
  /** The colour of a face that looks this way: up it is `top`, towards y `front`, towards x `side`, and in between a mix. */
  const lit = ([x, y, z]: number[], [top, front, side] = [C.top, C.front, C.side]) => { const [a, b, c] = [x, y, z].map((v) => Math.max(0, v) ** 2), sum = a + b + c || 1, six = (v: number) => Math.round(v * 8) / 8; return mix(top, mix(side, front, six(a / (a + b || 1))), six(c / sum)); };
  /** Any flat outline, pushed along `by` towards you: a gear, a letter, a rounded plate, a turned wheel. Only what you would see is drawn. */
  const solid = (from: Point[], to: Point, { tones = [C.top, C.front, C.side] as [string, string, string], stroke = C.edge, near, ...p }: Omit<Paint, "fill"> & { tones?: [top: string, front: string, side: string]; near?: string } = {}) => {
    // pushed away from you is the same thing, seen from its other end
    const away = near3([to[0], to[1], to[2] ?? 0]) < 0, by: Point = away ? [-to[0], -to[1], -(to[2] ?? 0)] : to, outline = away ? from.map((q): Point => [q[0] + to[0], q[1] + to[1], (q[2] ?? 0) + (to[2] ?? 0)]) : from;
    const three = (q: Point) => [q[0], q[1], q[2] ?? 0], move = (q: Point): Point => [q[0] + by[0], q[1] + by[1], (q[2] ?? 0) + (by[2] ?? 0)], n = outline.length, flat = outline.map(at), [ox, oy] = [at(by)[0] - at([0, 0])[0], at(by)[1] - at([0, 0])[1]], b = three(by);
    // which way round it goes, in space: on the page that is lost when it is seen from its edge
    const turn = Math.sign(outline.reduce((sum, q, i) => { const [x, y, z] = three(q), [u, v, w] = three(outline[(i + 1) % n]); return sum + (y * w - z * v) * b[0] + (z * u - x * w) * b[1] + (x * v - y * u) * b[2]; }, 0));
    const faces = outline.map((q, i) => { const w = outline[(i + 1) % n], [fx, fy] = flat[i], [gx, gy] = flat[(i + 1) % n], e = three(w).map((v, k) => v - three(q)[k]), c = [e[1] * b[2] - e[2] * b[1], e[2] * b[0] - e[0] * b[2], e[0] * b[1] - e[1] * b[0]], l = Math.hypot(...c) || 1, seen = ((gx - fx) * oy - (gy - fy) * ox) * turn > 1e-6, m = c.map((v) => v / l), out = near3(m) < 0 ? m.map((v) => -v) : m; return { q, w, seen, out }; });
    const deep = ({ q, w }: { q: Point; w: Point }) => near3(three(q)) + near3(three(w));
    const sides = faces.filter((f) => f.seen).sort((f, g) => deep(f) - deep(g)).map(({ q, w, out }) => { const fill = lit(out, tones); return shape([q, w, move(w), move(q)], { fill, stroke: fill, width: 0.6 }); }).join("");
    // a line where it turns away from you, and at a real corner, but not between the pieces of a curve
    const ribs = faces.flatMap((f, i): Point[][] => { const g = faces[(i + n - 1) % n]; return f.seen !== g.seen || (f.seen && f.out[0] * g.out[0] + f.out[1] * g.out[1] + f.out[2] * g.out[2] < 0.8) ? [[f.q, move(f.q)]] : []; }), foot = faces.filter((f) => f.seen).map(({ q, w }): Point[] => [q, w]), l = Math.hypot(...b) || 1;
    // in an outline with a hollow in it, a nearer side can cover a line
    const bent = outline.some((q, i) => { const [f, g] = [three(q), three(outline[(i + 1) % n])], h = three(outline[(i + 2) % n]), [e, d] = [g.map((v, k) => v - f[k]), h.map((v, k) => v - g[k])]; return ((e[1] * d[2] - e[2] * d[1]) * b[0] + (e[2] * d[0] - e[0] * d[2]) * b[1] + (e[0] * d[1] - e[1] * d[0]) * b[2]) * turn < -1e-6; });
    const covered = ([from, to]: Point[]) => { const m = three(from).map((v, k) => (v + three(to)[k]) / 2), [x, y] = at(m as Point);
      // by the end that faces you
      const end = three(move(outline[0])); let under = false; flat.forEach(([fx, fy], i) => { const [gx, gy] = flat[(i + 1) % n], v = y - oy; if (fy > v !== gy > v && x - ox < ((gx - fx) * (v - fy)) / (gy - fy) + fx) under = !under; });
      if (under && b.reduce((sum, v, k) => sum + v * (end[k] - m[k]), 0) / near3(b) > 0.5) return true;
      return faces.some((f, i) => { if (!f.seen) return false; const q = three(f.q), nearer = f.out.reduce((sum, v, k) => sum + v * (q[k] - m[k]), 0) / near3(f.out); if (nearer < 0.5) return false; const [fx, fy] = flat[i], [gx, gy] = flat[(i + 1) % n], [ex, ey, dx, dy] = [gx - fx, gy - fy, x - fx, y - fy], det = ex * oy - ey * ox, u = (dx * oy - dy * ox) / det, v = (ex * dy - ey * dx) / det; return u >= 0 && u <= 1 && v >= 0 && v <= 1; }); };
    const lines = bent ? [...ribs.flatMap(([q, w]) => { const parts = times(8, (i): Point[] => [i, i + 1].map((k) => three(q).map((v, d) => lerp(v, three(w)[d], k / 8)) as Point)); return parts.some(covered) ? parts.filter((part) => !covered(part)) : [[q, w]]; }), ...foot.filter((part) => !covered(part))] : [...ribs, ...foot];
    const end = outline.map(move), facing = { fill: near ?? lit(b.map((v) => v / l), tones), stroke, width: p.width, dash: p.dash };
    const all = sides + (lines.length ? line(lines, { stroke, width: p.width, dash: p.dash }) : "") + shape(end, facing);
    return p.opacity === undefined || p.opacity >= 0.996 ? all : p.opacity <= 0.004 ? "" : `<g opacity="${r(p.opacity)}">${all}</g>`;
  };
  /** Anything flat, on a plane: from `o`, its x runs along `u` and its y along `v`. */
  const plane = (o: Point, u: Point, v: Point, inner: string, opacity = 1) => { const [a, b, c] = [at(o), at([o[0] + u[0], o[1] + u[1], (o[2] ?? 0) + (u[2] ?? 0)]), at([o[0] + v[0], o[1] + v[1], (o[2] ?? 0) + (v[2] ?? 0)])]; return opacity <= 0.004 ? "" : `<g transform="matrix(${[b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1], ...a].map((q) => +q.toFixed(4)).join(" ")})"${opacity < 1 ? ` opacity="${r(opacity)}"` : ""}>${inner}</g>`; };
  /** Its two directions, when it is none of the four. */
  type On = "ground" | "across" | "front" | "side" | [u: Point, v: Point];
  const PLANES: Record<"ground" | "across" | "front" | "side", [Point, Point]> = { ground: [[1, 0], [0, 1]], across: [[0, -1], [1, 0]], front: [[1, 0], [0, 0, -1]], side: [[0, -1], [0, 0, -1]] };
  return {
    at, shape, line, plane, lit, solid,
    /** A box from its back corner: three faces. For anything else, draw its faces yourself. */
    box: ([x, y, z = 0]: Point, [w, e, h]: [number, number, number], { top = C.top, front = C.front, side = C.side, ...p }: Omit<Paint, "fill"> & { top?: string; front?: string; side?: string } = {}) =>
      shape([[x, y + e, z + h], [x + w, y + e, z + h], [x + w, y + e, z], [x, y + e, z]], { fill: front, ...p }) + (flatly ? "" : shape([[x + w, y + e, z + h], [x + w, y, z + h], [x + w, y, z], [x + w, y + e, z]], { fill: side, ...p })) + shape([[x, y, z + h], [x + w, y, z + h], [x + w, y + e, z + h], [x, y + e, z + h]], { fill: top, ...p }),
    /** A word or two, lying on the ground along x (`ground`) or y (`across`), or on an upright face (`front`, `side`). `p` is where its line starts, or its middle with `align`. Drafted, it is in capitals made of strokes. `font`: in the letters of a page instead, for what really is on a screen. In `mono` every letter is 0.6 of `size` wide, whatever the font, so that a caret knows where to stand. */
    text: (words: string, p: Point, { on = "ground", size = 9.5, color = C.muted, opacity = 1, align = "start", font }: { on?: On; size?: number; color?: string; opacity?: number; align?: "start" | "middle"; font?: "sans" | "mono" } = {}) => {
      const [u, v] = typeof on === "string" ? PLANES[on] : on, strokes = drafted && !font, big = [...(strokes ? words.toUpperCase().replace(/[’‘]/g, "'").replace(/[–—]/g, "-") : words)], middle = align === "middle";
      // a letter that isn't on the board: all of it in the font
      if (!strokes || big.some((c) => c !== " " && !LETTERS[c])) return plane(p, u, v, `<text font-size="${r(size)}"${middle ? ' text-anchor="middle"' : ""}${font === "mono" && big.length ? ` textLength="${r(big.length * 0.6 * size)}"` : ""} style="fill:${color}${font === "mono" ? ";white-space:pre" : ""}${font === "sans" ? ";font-family:var(--il-sans,ui-sans-serif,system-ui,sans-serif)" : ""}">${escape(big.join(""))}</text>`, opacity);
      const s = size * 0.07, starts = big.reduce<number[]>((all, c, i) => [...all, all[i] + advance(c, big[i + 1])], [0]), back = middle ? (starts[big.length] - 2.3) / 2 : 0;
      const path = big.flatMap((c, i) => (LETTERS[c]?.strokes ?? []).map((part) => bend(part, (x, y) => { const a = (starts[i] - back + x) * s, b = (y - 10) * s; return at([0, 1, 2].map((k) => (p[k] ?? 0) + (u[k] ?? 0) * a + (v[k] ?? 0) * b) as Point).map(r).join(" "); }))).join("");
      return path && opacity > 0.004 ? `<path class="il-word" d="${path}" style="fill:none;stroke:${color};stroke-width:${r(size * scale * 0.083)}"${opacity < 1 ? ` opacity="${r(opacity)}"` : ""}/>` : "";
    },
    /** A real logo, `size` wide and high, on a plane. */
    logo: ({ light, dark }: Logo, p: Point, size: number, on: On = "ground") => { const one = ({ box, body }: Art, cls: string) => { const q = `${name()}-`; return `<svg class="${cls}" width="${size}" height="${size}" viewBox="${box.join(" ")}">${body.replace(/\bid="/g, `id="${q}`).replace(/url\((&quot;|')?#/g, (_, t = "") => `url(${t}#${q}`).replace(/href="#/g, `href="#${q}`)}</svg>`; }; return plane(p, ...(typeof on === "string" ? PLANES[on] : on), dark ? one(dark, "il-dark") + one(light, "il-light") : one(light, "il-light")); },
    /** A colour that changes from one place to another, to use as `fill` or `stroke`. Put `defs` in the picture as well. */
    blend: (from: Point, to: Point, stops: [offset: number, color: string, opacity?: number][]) => { const q = name(), [a, b] = [at(from), at(to)]; return { defs: `<linearGradient id="${q}" gradientUnits="userSpaceOnUse" x1="${r(a[0])}" y1="${r(a[1])}" x2="${r(b[0])}" y2="${r(b[1])}">${stops.map(([o, c, v = 1]) => `<stop offset="${o}" style="stop-color:${c}" stop-opacity="${v}"/>`).join("")}</linearGradient>`, color: `url(#${q})` }; },
    /** Lets a picture dissolve along x or y: gone at `from`, there at `full`, still there at `until` and gone at `to`. */
    fade: (axis: "x" | "y", [from, full, until, to]: [number, number, number, number], inner: string) => { const q = name(), a = at(axis === "x" ? [from, 0] : [0, from]), l = (to - from) * scale, s = axis === "x" ? 1 : -1, o = (v: number) => r((v - from) / (to - from)); return `<linearGradient id="${q}g" gradientUnits="userSpaceOnUse" x1="${r(a[0])}" y1="${r(a[1])}" x2="${r(a[0] + (flatly ? (axis === "x" ? l : 0) : s * 0.433 * l))}" y2="${r(a[1] + (flatly ? (axis === "x" ? 0 : l) : 0.75 * l))}"><stop stop-color="#fff" stop-opacity="0"/><stop offset="${o(full)}" stop-color="#fff"/><stop offset="${o(until)}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${q}" maskUnits="userSpaceOnUse" x="${-width}" y="${-height}" width="${3 * width}" height="${3 * height}"><rect x="${-width}" y="${-height}" width="${3 * width}" height="${3 * height}" fill="url(#${q}g)"/></mask><g mask="url(#${q})">${inner}</g>`; },
    /** What stands still, drawn once and used again in every frame. Not for `blend`, `fade` or `logo`. */
    keep: (key: string, make: () => string) => { let s = kept.get(key); if (s === undefined) kept.set(key, (s = make())); return s; },
    group: (opacity: number, inner: string) => (opacity <= 0.004 ? "" : opacity >= 0.996 ? inner : `<g opacity="${r(opacity)}">${inner}</g>`),
  };
}
/** The pen for one picture. `facing` gives another one that draws what faces you, from a place in this one: a card, a label, a screen. */
export function makePen(sheet: Sheet, id: string, kept = new Map<string, string>()) {
  const count = { n: 0 }, pen = tools(sheet, id, kept, count);
  return { ...pen, /** Its 0,0 is at `p`, and it is drawn `size` times as large. */ facing: (p: Point, size = 1) => tools({ ...sheet, view: "flat", origin: pen.at(p), scale: (sheet.scale ?? 1) * size }, id, kept, count),
    /** A ball that faces you, such as the earth, `radius` large and with its middle at `p`. `[lon, lat]` is the place that is turned towards you, in degrees. It is a pen as well: its 0,0 is the middle of the ball. */
    globe: (p: Point, radius: number, [lon0, lat0]: [lon: number, lat: number]) => {
      const flat = tools({ ...sheet, view: "flat", origin: pen.at(p) }, id, kept, count), rad = Math.PI / 180, [s0, c0] = [Math.sin(lat0 * rad), Math.cos(lat0 * rad)];
      type Place = [lon: number, lat: number];
      const spread = ([lon, lat]: Place) => { const a = (lon - lon0) * rad, c = Math.cos(lat * rad), z = Math.sin(lat * rad), d = c * Math.cos(a); return [c * Math.sin(a), s0 * d - c0 * z, s0 * z + c0 * d]; };
      const vector = ([lon, lat]: Place) => [Math.cos(lat * rad) * Math.cos(lon * rad), Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad)], place = ([x, y, z]: number[]): Place => [Math.atan2(y, x) / rad, Math.atan2(z, Math.hypot(x, y)) / rad];
      /** Where a place is, `up` above the ground. */
      const on = (q: Place, up = 0): [number, number] => { const [x, y] = spread(q); return [x * (radius + up), y * (radius + up)]; };
      /** 1 in the middle, 0 at the rim, and less than 0 on the far side. */
      const near = (q: Place) => spread(q)[2];
      /** How far apart two places are, in degrees. */
      const apart = (a: Place, b: Place) => { const [v, w] = [vector(a), vector(b)]; return Math.acos(clamp(v[0] * w[0] + v[1] * w[1] + v[2] * w[2], -1, 1)) / rad; };
      return {
        ...flat, on, near, apart,
        /** The place that is `k` of the way from one to another, the shortest way round. */
        between: (a: Place, b: Place, k: number): Place => { const far = apart(a, b) * rad; if (far < 1e-4) return b; const [v, w] = [vector(a), vector(b)], [m, n] = [Math.sin((1 - k) * far) / Math.sin(far), Math.sin(k * far) / Math.sin(far)]; return place(v.map((c, i) => c * m + w[i] * n)); },
        /** A circle on the ground, `size` degrees from its middle to its edge. It lies on the ball, so it gets narrow towards the rim. */
        ring: ([lon, lat]: Place, size: number, steps = 40) => { const [s, c, k, l] = [Math.sin(lat * rad), Math.cos(lat * rad), Math.sin(size * rad), Math.cos(size * rad)]; return times(steps, (i): Point => { const a = (i / steps) * 2 * Math.PI, z = s * l + c * k * Math.cos(a); return on([lon + Math.atan2(Math.sin(a) * k * c, l - s * z) / rad, Math.asin(clamp(z, -1, 1)) / rad]); }); },
        /** A word written on the ground, with its middle at a place. It bends with the ball. `wide` tells how many degrees it takes. */
        word: (words: string, [lon, lat]: Place, { size = 12, color = C.ink, opacity = 1 }: { size?: number; color?: string; opacity?: number } = {}) => {
          const big = [...words.toUpperCase()], step = (size * 0.07) / radius / rad / Math.cos(lat * rad), wide = big.reduce((sum, c, i) => sum + advance(c, big[i + 1]), -2.3) * step; let x = lon - wide / 2;
          const art = opacity <= 0.004 ? "" : big.map((c, i) => { const q: Place = [x, lat]; x += advance(c, big[i + 1]) * step; const [a, e, n] = [on(q), on([q[0] + 1 / Math.cos(lat * rad), lat]), on([q[0], lat - 1])], u = radius * rad; return c === " " || near(q) < 0.1 ? "" : flat.text(c, a, { size, color, opacity, on: [[(e[0] - a[0]) / u, (e[1] - a[1]) / u], [(n[0] - a[0]) / u, (n[1] - a[1]) / u]] }); }).join("");
          return { art, wide };
        },
      };
    },
    /** The picture seen from closer by, with `middle` (a place on the page, from `at`) in its middle. `see` takes the whole of it, and lets it dissolve over `edge` at its borders. Its own `facing` is for what goes along with a place in there and doesn't get larger: a name, a pointer. */
    camera: (middle: [number, number], times: number) => {
      const { width: w, height: h } = sheet, page = tools({ ...sheet, view: "flat", origin: [0, 0], scale: 1 }, id, kept, count), put = ([x, y]: [number, number]): [number, number] => [w / 2 + (x - middle[0]) * times, h / 2 + (y - middle[1]) * times];
      return {
        see: (art: string, edge = 0) => { const [x, y] = put([0, 0]), seen = `<g transform="translate(${r(x)} ${r(y)}) scale(${+times.toFixed(4)})">${art}</g>`; return edge > 0 ? page.fade("x", [0, edge, w - edge, w], page.fade("y", [0, edge, h - edge, h], seen)) : seen; },
        facing: (p: Point, size = 1) => tools({ ...sheet, view: "flat", origin: put(pen.at(p)), scale: (sheet.scale ?? 1) * size }, id, kept, count),
      };
    },
  };
}
const KEPT = new WeakMap<Illustration["draw"], Map<string, Map<string, string>>>();
/** The picture at one moment. */
export function frame(drawing: Illustration, t: number, id: string) { const look = drawing.look ?? DEFAULT; let looks = KEPT.get(drawing.draw); if (!looks) KEPT.set(drawing.draw, (looks = new Map())); let kept = looks.get(look); if (!kept) looks.set(look, (kept = new Map())); return drawing.draw(t, makePen(drawing, id, kept)); }

// ---- the clock

/** Plays a drawing in its `<g>`: by the clock while it is in view, or by the scroll. Gives back what stops it. */
export function play(target: SVGGElement, drawing: Illustration, id: string, motion = drawing.motion) {
  const svg = target.ownerSVGElement;
  if (!svg || motion === "none") return () => {};
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0, seen = false, t = drawing.still, last = 0;
  const [from, to] = drawing.scroll ?? [0, drawing.loop], show = () => { target.innerHTML = frame(drawing, t, id); };
  // a tall parent with data-il-story holds the drawing while its story is told
  const story = svg.closest("[data-il-story]"), scroller = (() => { for (let e = svg.parentElement; e && e !== document.body; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowY)) return e; return null; })();
  const goal = () => {
    const box = (story ?? svg).getBoundingClientRect(), view = scroller?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight, height: innerHeight };
    return lerp(from, to, story ? clamp((view.top - box.top) / Math.max(1, box.height - view.height)) : clamp(((view.bottom - box.top) / (view.height + box.height) - 0.25) / 0.4));
  };
  const tick = (now: number) => {
    raf = 0;
    if (!seen || calm.matches) return;
    if (motion === "scroll") {
      // a wheel jumps: it follows a little behind
      const g = goal(), next = Math.abs(g - t) < 0.004 ? g : lerp(t, g, 0.2);
      if (next === t) return;
      t = next;
    } else { t += Math.min(0.1, last ? (now - last) / 1000 : 0); last = now; }
    show();
    raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
  const rest = () => { if (calm.matches) { t = drawing.still; show(); } else { if (motion === "scroll") { t = goal(); show(); } wake(); } };
  const eye = new IntersectionObserver(([e]) => { const first = !seen && e.isIntersecting; seen = e.isIntersecting; if (first) rest(); });
  eye.observe(svg); calm.addEventListener("change", rest);
  if (motion === "scroll") { addEventListener("scroll", wake, { capture: true, passive: true }); addEventListener("resize", wake); }
  return () => { cancelAnimationFrame(raf); eye.disconnect(); calm.removeEventListener("change", rest); removeEventListener("scroll", wake, { capture: true }); removeEventListener("resize", wake); };
}
