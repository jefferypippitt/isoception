// A behavior is a shape that makes something move: a cam. A library of them stands in a rack. Agents carry them to a shaft and fit them on (build),
// and another turns it (drive). Each cam lifts the rod above it, and that is what the control up there does.
import { arc, C, clamp, defineIllustration, lerp, mix, ramp, rounded, times, turned, type Point } from "../templates/illustration";

const PITCH = 52, FIRST = 18, SHAFT = 40, HUB = 3.6, THICK = 6, LOW = 13, HIGH = 25; // the shaft lies along x, this high. A cam is between LOW and HIGH from its middle
const PLATE = 98, RACK = 122, HOME = 84, REACH = 33, HEAD = 52; // the interface, the library, where the agents pick up and let go, and a cam on a head
const EACH = 1.7, TAKE = 1.9, BUILT = TAKE + 3 * EACH; // seconds
const wave = (n: number, deep = 1) => (u: number) => 1 - deep * (0.5 - 0.5 * Math.cos(2 * Math.PI * n * u));
const bite = (u: number, at: number, wide: number) => 1 - ramp(Math.abs(u - at), wide * 0.45, wide);
/** How far out it goes, 0 to 1, all the way round. Whatever passes the top is what the control does. */
type Profile = (u: number) => number;
const SWITCH: Profile = (u) => ramp(u, 0.12, 0.2) - ramp(u, 0.62, 0.7);
const SLIDER: Profile = (u) => 0.5 + 0.5 * Math.cos(2 * Math.PI * (u - 0.06));
const PRESS: Profile = (u) => 1 - 0.8 * (bite(u, 0.34, 0.08) + bite(u, 0.86, 0.08));
const MENU: Profile = (u) => (ramp(u, 0.1, 0.16) + ramp(u, 0.28, 0.34) + ramp(u, 0.46, 0.52)) / 3 - ramp(u, 0.8, 0.9);
// the four that get used stand among others that don't
const LIBRARY: Profile[] = [wave(5, 0.5), SWITCH, wave(2, 0.9), (u) => u * (1 - ramp(u, 0.92, 1)), SLIDER, wave(3, 0.75), (u) => 1 - 0.95 * bite(u, 0.3, 0.22), PRESS, wave(8, 0.35), (u) => 1 - u, MENU, wave(4, 0.6)];
const USED = [1, 4, 7, 10], NAMES = ["switch", "slider", "button", "menu"], ORDER = [0, 2, 1, 3]; // cam i is number ORDER[i] to go on
const slot = (k: number) => FIRST + (k - 1) * (PITCH / 3), dock = (i: number) => TAKE + ORDER[i] * EACH;

/** A cam from the side: open at one end, so that it slides onto the shaft. */
const cam = (profile: Profile, x: number, y: number, z: number, spin: number): Point[] => {
  const p: [number, number][] = [];
  for (let i = 0; i <= 54; i++) { const u = 0.02 + (0.96 * i) / 54, a = Math.PI * (1 + 2 * u), q = lerp(LOW, HIGH, clamp(profile(u))); p.push([q * Math.cos(a), q * Math.sin(a)]); }
  p[0][1] = -HUB; p[p.length - 1][1] = HUB; // the two sides of the opening
  for (const a of times(7, (i) => Math.PI * (0.5 - i / 6))) p.push([HUB * Math.cos(a), HUB * Math.sin(a)]);
  const c = Math.cos(-2 * Math.PI * spin), s = Math.sin(-2 * Math.PI * spin);
  return p.map(([a, b]) => [x, y + a * c - b * s, z + a * s + b * c]);
};
/** What is at the top when it has turned this far. The opening is at 0, and the top a quarter turn on. */
const top = (profile: Profile, spin: number) => { const u = (((0.75 + spin) % 1) + 1) % 1; return clamp(profile(clamp(u, 0.02, 0.98))); };
/** One turn between two cams, and once they are all on, on and on. */
const spun = (t: number) => { let n = 0; for (let i = 0; i < 4; i++) n += i < 3 ? ramp(t, TAKE + i * EACH + 0.05, TAKE + (i + 1) * EACH - 0.5) : 0; const u = Math.max(0, t - BUILT - 0.1); return n + 0.36 * (u < 1 ? (u * u) / 2 : u - 0.5); };

export default defineIllustration({
  section: { title: "Behaviors for agents", description: "A library of behaviors for agents to build and drive the next generation of user interfaces." },
  says: {
    "behaviors": "cams: each has the shape of what it makes a control do",
    "a library": "a rack with many of them, and you see which have been taken out",
    "for agents": "small robots do all of the work",
    "to build": "they carry the cams to the shaft and fit them on",
    "and drive": "one of them turns the shaft, and everything above moves because of it",
    "the next generation of user interfaces": "a switch, a slider, a button and a menu that are dead until their behavior is in, and then move by themselves",
  },
  width: 460, height: 372, origin: [176, 170], scale: 1.14, loop: 12, still: 9.24, motion: "scroll", scroll: [0, 12],
  moments: { picked: 0.5, carried: 1.1, "first one in": 2.6, "half way": 4.9, built: 7.4, driven: 10.9 },
  draw(t, { line, solid, text, plane, shape, keep }) {
    let art = "";
    const spin = spun(t), LIME: [string, string, string] = [C.accentTop, C.accentFront, C.accentSide];
    const robot = (x: number, y: number, turns: number, z = 0) => {
      const f = [Math.cos(2 * Math.PI * turns), Math.sin(2 * Math.PI * turns)], body = (w: number, e: number, q: number, up: number) => turned(rounded(x - w / 2, y - e / 2, w, e, q, z + up), [x, y], turns);
      let s = solid(body(9, 13, 3, 0), [0, 0, 9]) + solid(body(12.5, 18, 4, 9), [0, 0, 13.5]);
      const look = f[0] + f[1], eye = (side: number) => plane([x + f[0] * 6.3 - f[1] * side, y + f[1] * 6.3 + f[0] * side, z + 19], [f[1], -f[0]], [0, 0, -1], `<rect x="-1.3" y="0" width="2.6" height="4.8" rx="1.3" style="fill:${C.ink}"/>`);
      if (look > 0.25) s += eye(-3.6) + eye(3.6);
      return s;
    };
    const wheelOf = (x: number, y: number, z: number, radius: number): Point[] => arc(0, 0, radius).map(([a, b]) => [x, y + a, z + b]);

    // where each cam is: in the rack, on a head, or on the shaft
    const cams = USED.map((k, i) => {
      const at = dock(i), s = at - TAKE, x = slot(k), up = ramp(t, s, s + 0.55), walk = ramp(t, s + 0.45, s + 1.4), on = ramp(t, s + 1.35, at), feet = lerp(HOME, REACH, walk);
      return { x, on, live: ramp(t, at - 0.1, at + 0.25), there: t >= at, y: lerp(lerp(RACK, feet, up), 0, on), z: lerp(lerp(HIGH + 3, HEAD, up), SHAFT, on) + 9 * Math.sin(Math.PI * up) * (1 - on), profile: LIBRARY[k] };
    });
    const does = cams.map((c) => top(c.profile, spin) * c.live);

    // the shaft and what is on it, from the back to the front
    const beam = (from: number, to: number) => { if (to - from > 0.1) art += solid(wheelOf(from, 0, SHAFT, HUB - 0.3), [to - from, 0, 0]); };
    const END = FIRST + 3 * PITCH + 38, post = (x: number) => solid([[x, 5], [x, -5], [x, -5, SHAFT - 6], [x, -3, SHAFT + 5], [x, 3, SHAFT + 5], [x, 5, SHAFT - 6]], [4, 0, 0]);
    art += line([[-22, 0], [END + 10, 0]], { stroke: C.line, dash: "2 4" });
    beam(-18, -14); art += keep("post", () => post(-14));
    let from = -10;
    for (const c of cams) if (c.y < 12) {
      beam(from, c.x); art += solid(cam(c.profile, c.x, c.y, c.z, c.there ? spin : 0), [THICK, 0, 0], { tones: LIME, stroke: C.accent }); from = c.x + THICK;
    }
    beam(from, END); art += post(END); beam(END + 4, END + 9);

    // a rod stands on each cam and goes up through the plate
    cams.forEach((c, i) => {
      const x = c.x + THICK / 2, z = SHAFT + 3 + lerp(LOW, HIGH, does[i]), tint = mix(C.accent, C.edge, c.live);
      art += line([[[x - 1.3, 0, z + 4], [x - 1.3, 0, PLATE]], [[x + 1.3, 0, z + 4], [x + 1.3, 0, PLATE]]], { stroke: tint }) + solid(wheelOf(x - 2, 0, z, 3), [4, 0, 0], { stroke: tint, ...(c.live > 0.5 ? { tones: LIME } : {}) });
    });

    // the interface: four controls that do what their rod does
    const up = PLATE + 6;
    art += keep("plate", () => solid(rounded(-14, -36, 4 * PITCH + 4, 72, 9, PLATE), [0, 0, 6]));
    cams.forEach((c, i) => {
      const x = c.x + THICK / 2, v = does[i], edge = mix(C.edge, C.line, c.live), hot = (n: number) => mix(C.accent, edge, n), fill = (n: number): [string, string, string] => [mix(C.accentFront, C.top, n), mix(C.accentFront, C.front, n), mix(C.accentSide, C.side, n)];
      if (i > 0) art += line([[x - PITCH / 2, -30, up], [x - PITCH / 2, 30, up]], { stroke: C.faint });
      if (i === 0) art += solid(rounded(x - 10, -26, 20, 40, 10, up), [0, 0, 3], { stroke: hot(v), tones: fill(v) }) + solid(arc(x, lerp(4, -16, v), 7, up + 3), [0, 0, 5], { stroke: hot(v) });
      if (i === 1) {
        const y = lerp(12, -24, v);
        art += solid(rounded(x - 3, -29, 6, 46, 3, up), [0, 0, 1.5], { stroke: edge }) + (v > 0.03 ? shape(rounded(x - 3, y, 6, 17 - y, 3, up + 1.5), { fill: C.accent, stroke: C.accent, opacity: c.live }) : "") + solid(rounded(x - 9, y - 4, 18, 8, 4, up + 1.5), [0, 0, 6], { stroke: hot(c.live) });
      }
      if (i === 2) { const down = c.live * (1 - v); art += solid(rounded(x - 17, -23, 34, 34, 9, up), [0, 0, 1.5], { stroke: edge }) + solid(rounded(x - 13, -19, 26, 26, 6, up + 1.5), [0, 0, 11 - 9 * down], { stroke: hot(clamp(down * 1.5)), tones: fill(clamp(down * 1.5)) }); }
      if (i === 3) {
        for (let k = 0; k < 3; k++) { const open = clamp(v * 3 - k); if (open > 0.02) art += solid(rounded(x - 16, -15 + k * 10.5 - (1 - open) * 9, 32, 9, 2.5, up), [0, 0, 2.5], { stroke: C.accent, tones: fill(k === 0 ? 1 : 0), opacity: clamp(open * 2) }) + line([[x - 11, -10.5 + k * 10.5 - (1 - open) * 9, up + 2.5], [x + [7, 2, 5][k], -10.5 + k * 10.5 - (1 - open) * 9, up + 2.5]], { stroke: k === 0 ? C.accent : C.line, width: 1.6, opacity: open }); }
        art += solid(rounded(x - 16, -29, 32, 12, 3.5, up), [0, 0, 5], { stroke: hot(c.live) }) + line([[x + 7, -25, up + 5], [x + 9.5, -22, up + 5], [x + 12, -25, up + 5]], { stroke: hot(c.live), width: 1.3 });
      }
      art += text(NAMES[i], [x - 15, 31, up], { size: 7.5, color: mix(C.ink, C.muted, c.live) });
    });

    // the one that drives: its hand is on the wheel
    const wx = END + 9, a = -2 * Math.PI * spin - 0.6, hand: [number, number, number] = [wx + 8, 12 * Math.cos(a), SHAFT + 12 * Math.sin(a)], busy = t > TAKE ? 1 : 0;
    art += solid(wheelOf(wx, 0, SHAFT, 16), [3.5, 0, 0], { stroke: C.edge }) + shape([wheelOf(wx + 3.5, 0, SHAFT, 12)], { fill: C.top, stroke: C.line }) + line(times(3, (i): Point[] => { const b = a + (i * 2 * Math.PI) / 3; return [[wx + 3.5, 0, SHAFT], [wx + 3.5, 12 * Math.cos(b), SHAFT + 12 * Math.sin(b)]]; }), { stroke: C.line }) + solid(wheelOf(wx + 3.5, 0, SHAFT, 3), [2, 0, 0]);
    art += solid(arc(0, 0, 2).map(([p, q]): Point => [wx + 3.5, hand[1] + p, hand[2] + q]), [6, 0, 0], { stroke: C.accent, tones: LIME });
    const rx = wx + 7, ry = 33, bob = busy * 1.2 * (1 + Math.sin(a));
    art += robot(rx, ry, 0.06, bob) + line([[rx + 3, ry - 9, bob + 13], [rx + 7, ry - 15, bob + 12], [hand[0], hand[1], hand[2]]], { stroke: C.edge, width: 1.8 });

    // the ones that build, and the library in front of them. What is nearer goes on top
    const things: [depth: number, art: string][] = [];
    [[0, 1], [2, 3]].forEach((mine) => {
      const [one, two] = mine.map((i) => ({ x: cams[i].x, s: dock(i) - TAKE })), later = ramp(t, two.s - 0.75, two.s - 0.05), job = t < two.s - 0.4 ? one : two, s = job.s, away = ramp(t, s + 0.4, s + 1.4), back = ramp(t, s + 2.1, s + 2.95), last = job === two;
      const y = lerp(HOME, REACH, away) + (last ? 26 : HOME - REACH) * back, turns = 0.25 - 0.5 * ramp(t, s + 0.35, s + 0.7) + 0.5 * ramp(t, s + 1.95, s + 2.3), step = (away > 0 && away < 1) || (back > 0 && back < 1) ? Math.abs(Math.sin(t * 13)) * 1.6 : 0, x = lerp(one.x, two.x, later) + THICK / 2;
      things.push([x + y, robot(x, y, turns, step)]);
    });
    LIBRARY.forEach((profile, k) => {
      const i = USED.indexOf(k), c = cams[i]; if (c && c.y < 12) return;
      const [x, y, z] = c ? [c.x, c.y, c.z] : [slot(k), RACK, HIGH + 3], taken = c ? ramp(t, dock(i) - TAKE - 0.1, dock(i) - TAKE + 0.25) : 0;
      const one = () => solid(cam(profile, x, y, z, 0), [THICK, 0, 0], { stroke: mix(C.accent, C.edge, taken), tones: [mix(C.accentTop, C.top, taken), mix(C.accentFront, C.front, taken), mix(C.accentSide, C.side, taken)] });
      things.push([x + y + (c && y < RACK - 1 ? 14 : 0), taken || y < RACK ? one() : keep(`cam ${k}`, one)]);
    });
    const [left, long] = [slot(0) - 9, 11 * (PITCH / 3) + THICK + 18];
    art += solid(rounded(left, RACK - 13, long, 26, 4), [0, 0, 3]);
    art += things.sort((p, q) => p[0] - q[0]).map((q) => q[1]).join("");
    art += solid([[left + 3, RACK + 9], [left + long - 3, RACK + 9], [left + long - 3, RACK + 9, 12], [left + 3, RACK + 9, 12]], [0, 3, 0]) + text("library", [left + 8, RACK + 12, 3.5], { on: "front", size: 7.5 });
    return art;
  },
});
