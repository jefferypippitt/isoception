// A map of the world, cut into slices along its latitudes. The farther a place is from your app, the higher its land stands.
// Put the app down somewhere and the land around it sinks, until the people there are level with it.
import { C, clamp, defineIllustration, lerp, mix, mod, ramp, times, type Point } from "../illustration";

type Place = [lon: number, lat: number];
// the nine regions, where such places often are. Put yours here
const REGIONS: Place[] = [[-119, 45], [-78, 38], [-73, 47], [-7, 53], [9, 50], [18, 60], [103, 2], [139, 36], [150, -33]];
// where the people are, one place after another, and the region that is close to them
const STOPS: { region: number; people: Place[] }[] = [
  { region: 1, people: [[-92, 44], [-100, 36], [-86, 33]] },
  { region: 4, people: [[-4, 40], [23, 44], [27, 53]] },
  { region: 7, people: [[127, 37], [114, 37], [118, 29]] },
];
const EACH = 5, LOOP = EACH * STOPS.length, LIFT = 1.4, LAND = 2.4, SINK = 1.3; // seconds
const ACROSS = 1.28, DOWN = 2.15, STEP = 3, TALL = 52, THICK = 2.8, SPEED = 0.13; // the size of a degree, a slice every 3 of them, and how fast a request goes: half the world in 8 s

// the coasts, roughly, as [longitude, latitude]. Those in QUIET have no region, so they are drawn softer
const COASTS: Place[][] = [
  [[-168, 66], [-162, 70], [-156, 71], [-141, 70], [-128, 70], [-115, 68], [-108, 68], [-96, 68], [-94, 72], [-86, 69], [-82, 69], [-81, 67], [-87, 64], [-94, 61], [-94, 58], [-88, 57], [-82, 55], [-80, 51], [-79, 55], [-77, 58], [-78, 62], [-73, 62], [-69, 59], [-65, 60], [-62, 57], [-56, 53], [-58, 51], [-66, 50], [-65, 48], [-61, 46], [-66, 44], [-70, 43], [-70, 41.5], [-74, 40], [-76, 37], [-76, 35], [-81, 31], [-80, 26], [-82, 28], [-84, 30], [-90, 29], [-94, 29.5], [-97, 27], [-97, 22], [-95, 18.5], [-91, 19], [-90, 21], [-87, 21], [-88, 16], [-83, 15], [-83, 10], [-78, 9], [-80, 7.5], [-85, 10], [-92, 14], [-97, 16], [-105, 20], [-106, 23], [-112, 29], [-114, 31], [-109.5, 23], [-115, 29], [-117, 33], [-121, 35], [-124, 40], [-124, 47], [-128, 51], [-133, 56], [-140, 60], [-146, 61], [-152, 59], [-158, 56.5], [-164, 54.5], [-158, 58.5], [-165, 61], [-166, 64]],
  [[-58, 75], [-20, 75], [-22, 71], [-40, 65], [-44, 60], [-51, 64], [-54, 70]], [[-90, 73], [-80, 73.5], [-68, 70], [-62, 66], [-66, 62], [-78, 65], [-73, 68]], [[-117, 72], [-105, 73], [-102, 69], [-115, 69]], [[-84, 23], [-75, 20.8], [-74, 20], [-77, 20], [-83, 22]],
  [[-78, 9], [-72, 12], [-62, 10.5], [-52, 5], [-50, 0], [-44, -2.5], [-35, -6], [-39, -13], [-41, -22], [-48, -26], [-54, -34], [-58, -38], [-65, -42], [-68, -50], [-68, -55], [-74, -51], [-73, -38], [-71, -30], [-70, -18], [-76, -14], [-81, -6], [-80, 1]],
  [[-6, 36], [10, 37], [11, 33], [20, 31], [32, 31], [37, 22], [43, 12], [51, 12], [47, 4], [40, -4], [40, -15], [35, -21], [33, -27], [27, -34], [18, -34], [12, -17], [13, -6], [9, 1], [9, 4], [-8, 4.5], [-13, 8], [-17, 14], [-16, 22], [-10, 30]], [[49, -12], [50, -16], [47, -25], [44, -23], [44, -17]],
  [[-9, 37], [-9, 43], [-2, 43.5], [-1, 46], [-5, 48.5], [2, 51], [5, 53.5], [8, 54], [8, 57], [11, 57.5], [10, 54.5], [14, 54], [20, 54.5], [21, 57], [24, 59.5], [30, 60], [23, 60], [21, 61], [25, 65.5], [22, 66], [17, 61], [19, 60], [16, 56.5], [13, 55.5], [11, 59], [6, 58.5], [5, 62], [12, 66], [19, 70], [28, 71], [41, 67], [44, 66], [44, 68.5], [54, 68.5], [68, 69], [68, 73], [73, 72], [80, 73], [104, 77], [113, 74], [130, 71], [140, 72.5], [160, 70], [170, 69], [178, 69], [178, 63], [170, 60], [163, 59], [162, 56], [157, 51], [155, 57], [163, 62], [155, 59.5], [143, 59], [135, 55], [141, 53], [140, 48], [132, 43], [128, 40], [129, 36], [126, 34.5], [126, 38], [121, 39.5], [118, 39], [122, 37], [119, 35], [122, 31], [120, 26], [114, 22.5], [108, 21.5], [106, 19], [109, 13], [105, 9], [101, 13], [100, 9], [104, 2], [103, 1], [98, 8], [98, 16], [94, 17], [91, 22.5], [87, 21.5], [80, 15], [80, 11], [77, 8], [73, 17], [72, 21], [67, 25], [57, 26], [50, 30], [48, 30], [51, 25], [56, 26], [60, 22.5], [55, 17], [44, 12.5], [39, 21], [35, 28], [34, 31], [36, 36], [31, 36.5], [27, 37], [27, 40.5], [36, 41.5], [41, 41.5], [38, 44.5], [39, 47], [33, 46], [29, 45], [28, 41.5], [23, 40.5], [23, 37], [21, 37.5], [19, 42], [13, 45.5], [14, 42.5], [18, 40], [16, 38], [12, 42], [9, 44], [3, 43], [0, 40], [-2, 37], [-6, 36]],
  [[-5, 50], [1, 51], [1, 53], [-2, 56], [-3, 58.5], [-6, 57], [-3, 54], [-5, 52]], [[-10, 52], [-6, 52], [-6, 55], [-10, 54]], [[-24, 65.5], [-14, 65], [-19, 63]], [[130, 33], [136, 34], [141, 35], [142, 39.5], [141, 41.5], [139, 38], [133, 35.5]], [[140, 41.5], [145, 43], [142, 45.5]], [[120, 14], [122, 18.5], [122, 14]], [[122, 7], [126, 9], [126, 5.5]],
  [[95, 5.5], [104, -2], [106, -6], [102, -4]], [[105, -6], [114, -7], [114, -8.7], [106, -7.6]], [[109, 1.5], [117, 7], [119, 1], [116, -4], [110, -3]], [[119, -5], [120, 1], [124, 1.5], [122, -5]], [[131, -1], [141, -2.5], [147, -6], [150, -10.5], [143, -9], [138, -8], [133, -4]],
  [[114, -22], [122, -18], [126, -14], [131, -12], [136, -12], [136, -15], [140, -17.5], [142, -11], [146, -19], [153, -26], [153, -31], [150, -37.5], [144, -38.5], [138, -35], [135, -34.5], [131, -31.5], [124, -33], [118, -35], [115, -34], [113, -26]], [[173, -35], [178, -38], [175, -41.5], [174, -39]], [[172, -41], [174, -42], [169, -46.5], [167, -45.5]],
];
const QUIET = [5, 6, 7];
/** A place on the ground: west and east are left and right on the page. `right` and `near` move it, on the page. */
const on = ([lon, lat]: Place, z = 0, right = 0, near = 0): Point => { const u = ((lon - 5) * ACROSS + right) * Math.SQRT1_2, v = (near - lat * DOWN) * Math.SQRT1_2; return [u + v, v - u, z]; };
/** How far one place is from another, the short way round. 1 is the other side of the world. */
const apart = ([a, b]: Place, [c, d]: Place) => { const r = Math.PI / 180; return Math.acos(clamp(Math.sin(b * r) * Math.sin(d * r) + Math.cos(b * r) * Math.cos(d * r) * Math.cos((a - c) * r), -1, 1)) / Math.PI; };
const all = (p: Place) => STOPS.map((stop) => apart(p, REGIONS[stop.region]));
const wait = (far: number) => 2 + TALL * ramp(far, 0.02, 0.7);

// every slice: where it runs, and how far each point of it is from each stop
type Run = { lat: number; lons: number[]; far: number[][]; quiet: boolean };
const RUNS: Run[] = times(40, (i) => 73.5 - i * STEP).flatMap((lat) => COASTS.flatMap((coast, c): Run[] => {
  const cuts = coast.flatMap(([a, b], i): number[] => { const [e, d] = coast[(i + 1) % coast.length]; return b > lat !== d > lat ? [a + ((e - a) * (lat - b)) / (d - b)] : []; }).sort((a, b) => a - b);
  return times(cuts.length / 2, (i) => [cuts[2 * i], cuts[2 * i + 1]]).filter(([a, b]) => b - a > 1).map(([a, b]) => { const n = Math.max(1, Math.round((b - a) / 7)), lons = times(n + 1, (k) => lerp(a, b, k / n)); return { lat, lons, far: lons.map((lon) => all([lon, lat])), quiet: QUIET.includes(c) }; });
}));
const SPOTS = REGIONS.map((p) => ({ p, far: all(p) })), PEOPLE = STOPS.flatMap(({ people }, stop) => people.map((p) => ({ p, stop, far: all(p) })));

export default defineIllustration({
  section: { title: "Run your app near the people who use it.", description: "Pick one of nine regions in the US, Canada, Europe and Asia Pacific." },
  says: {
    "run your app": "your app is set down on a region",
    "near the people who use it": "land far from the app stands high. It sinks around the app, until the people there are level with it",
    "pick one of nine regions": "nine places it fits in, and it goes to the one beside the people who ask",
    "in the US, Canada, Europe and Asia Pacific": "they are where they are on the map, with those names beside them",
  },
  width: 560, height: 268, origin: [278, 172], loop: LOOP, still: EACH + 4.3,
  moments: { "in the US": 4.3, "Europe asks": EACH + 1.35, flying: EACH + 1.9, sinking: EACH + 3, "from Japan": 1.9, "in Europe": EACH + 4.3, "in Japan": 2 * EACH + 4.3 },
  draw(t, { line, shape, box, text }) {
    const n = Math.floor(t / EACH), now = mod(n, STOPS.length), was = mod(n - 1, STOPS.length), s = t - n * EACH;
    const height = (far: number[]) => { const start = LAND - 0.05 + far[now] * 1.5; return lerp(wait(far[was]), wait(far[now]), ramp(s, start, start + SINK)); };
    const near = (far: number[]) => Math.max(clamp(1 - far[was] / 0.15) * (1 - ramp(s, LIFT, LIFT + 0.9)), clamp(1 - far[now] / 0.15) * ramp(s, LAND, LAND + SINK));
    const spot = (p: Place, z: number, size: number): Point => { const [x, y] = on(p); return [x - size / 2, y - size / 2, z]; };
    const app = (p: Place, z: number) => box(spot(p, z, 10), [10, 10, 10], { top: C.accentTop, front: C.accentFront, side: C.accentSide, stroke: C.accent });

    // what stands on the land, by how far north it is: the land in front of it can hide it
    const stand: [lat: number, art: string][] = [];
    for (const { p, far } of SPOTS) { const z = height(far), here = spot(p, z, 12); stand.push([p[1] - 4, box(here, [12, 12, 2.5]) + box([here[0] + 2, here[1] + 2, z + 2.5], [8, 8, 0], { top: C.side, stroke: C.line })]); }
    for (const { p, far, stop } of PEOPLE) {
      const z = height(far), live = stop === now ? ramp(s, -0.1, 0.35) : stop === was ? 1 - ramp(s, LIFT, LIFT + 0.5) : 0;
      const body: Point[] = [[-3.4, 0], [-3.4, 3.4], [-2.4, 5.4], [0, 6.2], [2.4, 5.4], [3.4, 3.4], [3.4, 0]].map(([a, b]) => on(p, z + b, a)), head = times(14, (i) => { const a = (2 * Math.PI * i) / 14; return on(p, z + 9 + 2.5 * Math.sin(a), 2.5 * Math.cos(a)); });
      const paint = { fill: mix(C.accent, C.edge, live), stroke: C.page, width: 0.8 };
      stand.push([p[1] - 1.5, shape(body, paint) + shape(head, paint)]);
    }
    const from = SPOTS[STOPS[was].region], to = SPOTS[STOPS[now].region], go = ramp(s, LIFT, LAND), away = go > 0 && go < 1, home = go < 1 ? from : to;
    if (!away) stand.push([home.p[1] - 4.1, app(home.p, height(home.far) + 2.5)]);
    stand.sort((a, b) => b[0] - a[0]);

    let art = "", up = 0;
    for (const [words, lon, lat] of [["US", -142, 34], ["Canada", -52, 54], ["Europe", -40, 39], ["Asia Pacific", 63, -29]] as const) art += text(words, on([lon, lat]), { on: [on([5, 0], 0, 0.82), on([5, 0], 0, 0, 1.2)] });
    for (const { lat, lons, far, quiet } of RUNS) {
      while (up < stand.length && stand[up][0] > lat) art += stand[up++][1];
      const hs = far.map(height), front = lons.map((lon, i) => on([lon, lat], hs[i], 0, THICK)), back = lons.map((lon, i) => on([lon, lat], hs[i])), foot = [lons[lons.length - 1], lons[0]].map((lon) => on([lon, lat], 0, 0, THICK)), warm = far.map(near), soft = quiet ? C.faint : C.line;
      art += shape([...back, ...[...front].reverse()], { fill: C.top, stroke: soft }) + shape([...front, ...foot], { fill: C.front, stroke: soft });
      // how high that is, marked on the wall
      const marks: Point[][] = [];
      if (!quiet) for (let m = 13; m < TALL; m += 13) { let from = -1; hs.forEach((h, i) => { const over = h > m + 1; if (over && from < 0) from = i; if (from >= 0 && (!over || i === hs.length - 1)) { const to = over ? i : i - 1; if (to > from) marks.push([on([lons[from], lat], m, from ? 0 : 1, THICK), on([lons[to], lat], m, to < hs.length - 1 ? 0 : -1, THICK)]); from = -1; } }); }
      if (marks.length) art += line(marks, { stroke: C.faint });
      art += line(front, { stroke: quiet ? C.line : C.edge });
      // the land beside the app is alive
      for (let i = 1; i < lons.length; i++) { const w = (warm[i] + warm[i - 1]) / 2; if (w > 0.02) art += shape([back[i - 1], back[i], front[i], front[i - 1]], { fill: C.accentSide, stroke: "none", opacity: w }) + line([front[i - 1], front[i]], { stroke: C.accent, width: 1 + 0.6 * w, opacity: w }); }
    }
    while (up < stand.length) art += stand[up++][1];

    // what the people ask, always at the same speed: far away it is still on its way when the near ones have had many answers
    const ask = (p: Place, goal: Place, gone: number, opacity: number) => {
      const far = apart(p, goal), side = mod(goal[0] - p[0] + 180, 360) - 180, stop = Math.max(0.3, 1 - 9 / Math.hypot(side * ACROSS * 1.22, (goal[1] - p[1]) * DOWN * 0.7)), trip = mod(gone / far, 2), k = (trip < 1 ? trip : 2 - trip) * stop, tail = (0.02 / far) * (trip < 1 ? -1 : 1);
      const over = (q: number): Point => { const place: Place = [p[0] + side * q, lerp(p[1], goal[1], q)]; return on(place, height(all(place)) + 5); }, first = Math.min(1, gone / far) * stop;
      return line(times(9, (i) => over((first * i) / 8)), { stroke: C.accent, opacity: opacity * 0.5 }) + line(times(4, (i) => over(clamp(k + (tail * i) / 3, 0, stop))), { stroke: C.accent, width: 2.4, opacity });
    };
    STOPS[now].people.forEach((p, i) => { const late = 0.15 + i * 0.12; if (s > late && s < LAND) art += ask(p, from.p, (s - late) * SPEED, ramp(s, late, late + 0.15) * (1 - ramp(s, LIFT + 0.3, LAND))); if (s > LAND + 0.8) art += ask(p, to.p, (s - LAND - 0.8 - late) * SPEED + 1, ramp(s, LAND + 0.8, LAND + 1.1)); });
    STOPS[was].people.forEach((p, i) => { if (s < LIFT) art += ask(p, from.p, (s + EACH - LAND - 0.95 - i * 0.12) * SPEED + 1, 1 - ramp(s, LIFT - 0.3, LIFT)); });
    if (away) art += app([lerp(from.p[0], to.p[0], go), lerp(from.p[1], to.p[1], go)], lerp(height(from.far), height(to.far), go) + 2.5 + 46 * Math.sin(Math.PI * go));
    return art;
  },
});
