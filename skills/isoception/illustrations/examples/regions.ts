// The earth, drawn in dashes. A database jumps to the nine places you can choose from, one after the other, and where it lands
// the land around it lights up: those are the people it is close to now. It goes round the world once, and the earth turns with it.
import { C, clamp, defineIllustration, lerp, mix, mod, ramp, times, type Point } from "../templates/illustration";

// where there is land: a row for every 2.3 degrees from north to south, each with its runs from west to east
const LAND = [
  "-60,-28", "-63,-25", "-67,-22", "-58,-20 93,111", "-107,-104 -85,-80 -56,-21 70,122", "-157,-148 -116,-102 -94,-91 -85,-69 -55,-21 24,28 69,164", "-162,-116 -99,-83 -76,-65 -54,-28 15,37 49,183",
  "-167,-83 -73,-62 -52,-36 -20,-14 11,189", "-166,-87 -68,-64 -49,-41 -20,-18 8,20 23,182", "-164,-91 -77,-72 -46,-43 6,18 22,161 162,175", "-162,-152 -138,-93 -77,-66 6,18 25,149 159,167",
  "-134,-90 -77,-62 -5,-2 8,11 13,17 22,143 157,163", "-130,-81 -79,-59 -8,-6 -4,0 8,11 19,137 157,162", "-128,-80 -79,-56 -4,1 5,141 157,159", "-125,-65 -1,141",
  "-124,-64 -3,140", "-124,-62 -1,14 14,31 38,136", "-124,-70 -9,4 12,16 18,29 40,132 141,145", "-124,-72 -9,2 14,18 20,25 33,130 140,143", "-122,-75 -9,0 22,24 28,120 126,129 140,141",
  "-120,-76 0,11 36,121 126,129 135,141", "-117,-77 -7,11 36,120 132,135", "-116,-80 -8,19 35,122", "-115,-112 -112,-91 -83,-80 -10,34 35,49 50,122", "-113,-111 -110,-97 -12,36 36,51 56,121",
  "-108,-97 -14,36 37,52 54,58 67,118", "-106,-97 -15,37 39,60 71,90 92,113", "-104,-95 -89,-87 -16,38 40,57 73,86 93,107", "-99,-87 -16,40 41,55 73,83 94,107 121,123",
  "-93,-84 -16,41 42,50 74,81 98,109 121,123", "-88,-83 -16,43 75,80 98,109 121,124", "-85,-83 -73,-63 -14,51 77,80 98,100 104,108 122,125", "-83,-78 -76,-58 -13,50 99,100 122,126",
  "-77,-54 -10,49 100,102 116,118", "-77,-50 9,48 97,99 101,103 113,118", "-78,-50 9,46 98,101 110,118", "-80,-48 9,44 100,103 110,118 120,124", "-80,-42 11,41 102,104 111,117 120,123 133,142",
  "-80,-36 12,40 135,145", "-79,-35 13,40 106,115 138,148", "-78,-37 13,40", "-77,-38 13,40 130,137", "-75,-39 13,40 47,50 127,138 141,144", "-71,-39 13,39 45,50 124,140 141,145",
  "-70,-40 13,36 44,49 120,147", "-70,-40 14,35 44,49 116,149", "-70,-43 15,35 44,48 115,151", "-70,-46 15,35 115,153", "-70,-49 16,33 115,153", "-71,-51 17,31 115,152",
  "-71,-53 18,29 115,126 136,152", "-72,-57 140,151", "-72,-57 143,150 173,178", "-73,-62 173,177", "-74,-64 146,148 171,175", "-74,-65 169,173", "-74,-65",
  "-74,-66", "-74,-67", "", "",
];
type Place = [lon: number, lat: number];
// the nine places from west to east, and where the name is written on the ground beside them
const STOPS: { at: Place; name: string; spot: Place }[] = [
  { at: [-119, 41], name: "US", spot: [-119, 28] }, { at: [-83, 34], name: "US", spot: [-83, 21] }, { at: [-75, 50], name: "Canada", spot: [-75, 72] },
  { at: [-8, 53], name: "Europe", spot: [-37, 49] }, { at: [9, 45], name: "Europe", spot: [9, 32] }, { at: [25, 61], name: "Europe", spot: [29, 47] },
  { at: [77, 20], name: "Asia Pacific", spot: [77, 6] }, { at: [138, 36], name: "Asia Pacific", spot: [138, 22] }, { at: [147, -32], name: "Asia Pacific", spot: [147, -46] },
];
const R = 168, REST = 0.9, far = ([a, b]: Place, [c, d]: Place) => { const k = Math.PI / 180; return Math.acos(clamp(Math.sin(b * k) * Math.sin(d * k) + Math.cos(b * k) * Math.cos(d * k) * Math.cos((a - c) * k), -1, 1)) / k; };
// a long jump takes longer, and goes higher
const JUMPS = STOPS.map(({ at }, i) => { const way = far(at, STOPS[(i + 1) % 9].at); return { way, time: 0.5 + way * 0.0065, high: 24 + way * 0.62 }; });
const LANDS = JUMPS.reduce<number[]>((all, { time }) => [...all, all[all.length - 1] + REST + time], [0]), LOOP = LANDS[9];
// every dash, on land and, shorter, on the sea, with how far it is from each of the nine. Right beside one there is none
const DASHES = LAND.flatMap((row, r) => {
  const lat = 82 - r * 2.3, wide = Math.cos((lat * Math.PI) / 180), n = Math.round((360 * wide) / 3), runs = row ? row.split(" ").map((run) => run.split(",").map(Number)) : [];
  return times(n, (i) => { const lon = -170 + ((i + (r % 2) / 2) * 360) / n, land = runs.some(([a, b]) => lon >= a && lon <= b); return { at: [lon, lat] as Place, half: (land ? 0.95 : 0.2) / wide, land }; }).filter(({ land }, i) => land || (r % 2 === 0 && i % 2 === 0)).map((dash) => ({ ...dash, from: STOPS.map((stop) => far(dash.at, stop.at)) })).filter(({ land, from }) => !land || Math.min(...from) > 5);
});

export default defineIllustration({
  section: { title: "Deploy close to your users", description: "Choose from 9 regions across the US, Canada, Europe, and Asia Pacific." },
  says: {
    "deploy": "the database lands in a place, and the place opens up under it",
    "close to your users": "the land around it lights up as soon as it is there",
    "choose": "it can go to any of the rings, and goes to all of them",
    "9 regions": "nine rings on the earth",
    "across the us, canada, europe, and asia pacific": "the jumps go across them, and the name is written on the ground where it lands",
  },
  layout: "a globe that turns",
  view: "flat", width: 404, height: 388, origin: [202, 206], loop: LOOP, still: LANDS[4] + 0.55,
  moments: { us: 0.55, canada: LANDS[2] + 0.55, "over the atlantic": LANDS[3] - 0.5, landing: LANDS[3] + 0.08, europe: LANDS[4] + 0.55, "to asia": LANDS[6] - 0.45, asia: LANDS[7] + 0.55, australia: LANDS[8] + 0.55, "over the pacific": LOOP - 0.55 },
  draw(t, { globe, line, group }) {
    const time = mod(t, LOOP); let i = 0; while (time >= LANDS[i + 1]) i++;
    const here = STOPS[i], next = STOPS[(i + 1) % 9], u = time - LANDS[i], { time: long, high } = JUMPS[i], k = clamp((u - REST) / long);
    // the earth turns under it
    const turn = ramp(u, REST - 0.1, REST + long + 0.02), east = mod(next.at[0] - here.at[0], 360);
    const earth = globe([0, 0], R, [here.at[0] + east * turn, 9 + 0.5 * lerp(here.at[1], next.at[1], turn)]), { on, near, ring } = earth;

    const reach = 23 * ramp(u, 0, 0.7) * (1 - ramp(u, REST - 0.15, REST + 0.45)), wave = 30 * clamp(u / 0.8), swell = 7 * (1 - clamp(u / 0.8));
    const said = ramp(u, 0.1, 0.4) * (1 - ramp(u, REST - 0.1, REST + 0.2)), spot = here.spot, name = earth.word(here.name, spot, { size: 15, color: C.ink, opacity: said });
    const inks: Record<string, Point[][]> = {};
    for (const { at, half, land, from } of DASHES) {
      const n = near(at);
      if (n < 0.03) continue;
      const d = from[i];
      if (said > 0.02 && Math.abs(at[1] - spot[1]) < 4.6 && Math.abs(mod(at[0] - spot[0] + 180, 360) - 180) < name.wide / 2 + 3) continue;
      const up = swell * Math.max(0, 1 - Math.abs(d - wave) / 7), ink = land ? (d < reach ? "on" : n > 0.55 ? "near" : n > 0.25 ? "side" : "rim") : n > 0.25 ? "sea" : "seaside";
      (inks[ink] ??= []).push([on([at[0] - half, at[1]], up), on([at[0] + half, at[1]], up)]);
    }
    const INK: Record<string, [string, number]> = { sea: [C.faint, 1.6], seaside: [mix(C.faint, C.page, 0.6), 0.8], rim: [mix(C.line, C.page, 0.32), 0.95], side: [mix(C.line, C.page, 0.6), 1.1], near: [mix(C.edge, C.line, 0.35), 1.25], on: [C.accent, 1.7] };
    let art = Object.keys(INK).map((ink) => (inks[ink] ? line(inks[ink], { stroke: INK[ink][0], width: INK[ink][1] }) : "")).join("");

    // the nine places
    STOPS.forEach((stop, s) => {
      const n = near(stop.at), open = s === i ? ramp(u, -0.1, 0.25) * (1 - ramp(u, REST, REST + 0.3)) : 0;
      if (n < 0.06) return;
      // a circle with a ring that goes out from it, and a pad to stand on when it is the one
      const beat = mod((10 * time) / LOOP + s * 0.37, 1);
      art += group(clamp(n * 4), earth.shape(ring(stop.at, 8.2 * open), { fill: C.accentTop, stroke: C.accent, width: 1.1, opacity: open })
        + earth.shape(ring(stop.at, 2.9 + 4 * beat), { fill: "none", stroke: C.line, opacity: (1 - beat) * (1 - open) }) + earth.shape(ring(stop.at, 2.9), { fill: C.page, stroke: C.edge, width: 1.5, opacity: 1 - open }));
    });
    art += name.art;

    // the way it came
    const over = (v: number): [number, number] => on(earth.between(here.at, next.at, v), high * 4 * v * (1 - v));
    const tail = clamp((u - REST - 0.38) / long), cuts = times(13, (n) => lerp(tail, k, n / 12));
    if (k > 0 && k > tail) for (let n = 0; n < 12; n++) art += line([over(cuts[n]), over(cuts[n + 1])], { stroke: C.accent, width: 1.7, opacity: ((n + 1) / 12) ** 1.5 });

    // the database: three discs that come apart in the air, and clap together when they land
    const [x, y] = k > 0 ? over(k) : on(here.at), lean = (x / R) * 0.45 + 0.35 * Math.sin(2 * Math.PI * k) * (k > 0 ? 1 : 0), duck = ramp(u, REST - 0.22, REST - 0.05) * (1 - ramp(u, REST - 0.05, REST + 0.05)), hit = Math.exp(-u * 9) * Math.cos(u * 22);
    const flat = 1 - 0.28 * duck - 0.26 * hit * (u < REST ? 1 : 0) + 0.12 * Math.sin(Math.PI * k), wide = 1 / Math.sqrt(flat), apart = 5 * Math.sin(Math.PI * k) + 4 * Math.exp(-u * 11);
    const put = (a: number, b: number): Point => { const [p, q] = [a * wide, -b * flat]; return [x + p * Math.cos(lean) - q * Math.sin(lean), y + p * Math.sin(lean) + q * Math.cos(lean)]; };
    const A = 14.5, B = 5, H = 8.6, half = (from: number, z: number) => times(17, (n) => { const a = from + (n / 16) * Math.PI; return put(A * Math.cos(a), z - B * Math.sin(a)); });
    times(3, (n) => {
      const z = n * (H + 2.2 + apart);
      art += earth.shape([...half(0, z), ...half(Math.PI, z + H)], { fill: C.accent, stroke: C.page, width: 1.4 }) + earth.shape([...half(0, z + H), ...half(Math.PI, z + H)], { fill: C.accentTop, stroke: C.accent, width: 0.8 });
    });
    return art;
  },
});
