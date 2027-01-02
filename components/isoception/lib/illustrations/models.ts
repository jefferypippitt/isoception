// One screen, made of nothing but fine lines. You type what you want, and the same lines do it: they get thick and thin, and it is an image;
// they run, and it is a shot; they come closer, and it is another; they shake, and it speaks; they swing like strings, and there is music.
// From the copy: the four names, which stand under the field you type in. The project has nothing about video, so the sailboat and what is typed are made up.
import { C, clamp, defineIllustration, lerp, mix, mod, ramp, rounded, times, type Point } from "../illustration";

const LOOP = 15, WIDE = 436, HIGH = 262, LEFT = 22, TOP = 16, ROWS = 54, COLS = 150, ROOM = HIGH / ROWS, SEA = 172, SUN = [318, 122, 42];
/** What you type, from when on, and who does it. It happens as soon as it is typed. */
const ASKED = [
  { at: 0.3, words: "a sailboat at dusk", who: 0 },
  { at: 3.5, words: "let it sail", who: 1 },
  { at: 6.1, words: "come closer", who: 2 },
  { at: 8.6, words: '"almost home"', who: 3 },
  { at: 10.7, words: "soft piano", who: 3 },
].map((a) => ({ ...a, done: a.at + 0.055 * a.words.length }));
const [IMAGE, SAIL, CLOSER, VOICE, MUSIC] = ASKED.map((a) => a.done + 0.1), ENDS = 13.5;
const MODELS = [{ name: "Nano Banana", x: 66, wide: 88 }, { name: "Kling", x: 187, wide: 38 }, { name: "Seedance", x: 294, wide: 70 }, { name: "ElevenLabs", x: 420, wide: 78 }];
// the piano: when a key goes down, and which line of the water it is
const NOTES = times(13, (i) => ({ at: MUSIC + i * 0.2, row: [39, 47, 43, 51, 41, 49, 45, 52, 40, 48, 44, 50, 42][i] }));

const hill = (x: number) => 126 - 50 * Math.exp(-(((x - 62) / 58) ** 2)) - 26 * Math.exp(-(((x - 158) / 44) ** 2)) + 42 * clamp((x - 150) / 110) + 2.5 * Math.sin(x / 8);
/** How dark the picture is at a place, 0 to 1. The boat is at `boat`, and everything that moves goes by `run`. */
function dark(x: number, y: number, ridge: number, boat: number, run: number, lean: number, bob: number) {
  const u = x - boat - (y - 200) * lean, v = y - 200 - bob;
  if (u > -50 && u < 75 && v < -5 && v > -126) { // the two sails, with the mast as the gap between them
    if (u > 2 && u < 2 + 62 * ((v + 126) / 121) ** 0.85) return 0.86;
    if (u < -2 && v > -104 && u > -2 - 38 * ((v + 104) / 99) ** 0.85) return 0.72;
  }
  if (v >= 0 && v < 15 && u > -48 + v * 1.2 && u < 72 - v * 1.9) return 1;
  if (y < SEA) {
    if (y > ridge) return 0.5;
    return (x - SUN[0]) ** 2 + (y - SUN[1]) ** 2 < SUN[2] ** 2 ? 0 : 0.13 + 0.15 * (1 - y / SEA);
  }
  const wave = Math.sin(x / 16 + y * 1.7 + run * 1.4) * Math.sin(x / 39 - run * 0.7 + y * 0.9), near = (y - SEA) / 90;
  return Math.abs(x - SUN[0] + 10 * wave) < 22 + 26 * near && wave > -0.3 ? 0.05 : 0.3 + 0.15 * wave + 0.1 * near;
}
const n1 = (n: number) => Math.round(n * 10) / 10;

export default defineIllustration({
  section: { title: "Works with the tools you already use.", description: "Leading AI models, built in. Generate shots, images, voiceover, and music with Seedance, Kling, Nano Banana, and ElevenLabs." },
  says: {
    "works with the tools you already use": "the names you know stand right under the field you type in, and the one at work is lit",
    "leading ai models, built in": "four models and one screen: the field, the picture and the lines stay the same, whoever is at work",
    "generate": "you type it, and the lines do it",
    "shots": "the boat sails, and then the camera comes closer",
    "images": "the flat lines get thick and thin, from the top down, and there is a boat at dusk",
    "voiceover": "the lines of the sky shake with what is said",
    "music": "the lines of the water are plucked like strings, one for every note",
    "with seedance, kling, nano banana, and elevenlabs": "each gets its turn, and the mark slides to its name",
  },
  layout: "a screen of lines",
  view: "flat", width: 480, height: 364, origin: [0, 0], loop: LOOP, still: 11.95,
  moments: { "flat": 0.2, "you type": 1, "an image comes": 2, "an image": 3.2, "a shot": 5.6, "closer": 7.6, "a voice": 9.9, "and music": 11.95, "gone again": 14 },
  draw(t, { shape, line, text, group, keep }) {
    const time = mod(t, LOOP), run = Math.max(0, time - SAIL) * ramp(time, SAIL, SAIL + 0.8), gone = ramp(time, ENDS, ENDS + 1);
    const boat = 168 + 15 * run, zoom = 1 + 0.62 * ramp(time, CLOSER, CLOSER + 1.5), see = [lerp(WIDE / 2, boat - 16, ramp(time, CLOSER, CLOSER + 1.5)), lerp(HIGH / 2, 150, ramp(time, CLOSER, CLOSER + 1.5))];
    const lean = 0.045 * Math.sin(run * 1.5), bob = 1.6 * Math.sin(run * 1.9);
    const talk = ramp(time, VOICE, VOICE + 0.25) * (1 - ramp(time, ENDS - 0.5, ENDS));
    const onScreen = WIDE / 2 + (boat - see[0]) * zoom;
    // along the screen: the same for every line, so worked out once
    const along = times(COLS + 1, (c) => { const x = (c / COLS) * WIDE, wx = see[0] + (x - WIDE / 2) / zoom, tied = Math.min(1, x / 26, (WIDE - x) / 26);
      const clear = 1 - Math.exp(-(((x - onScreen - 14) / 105) ** 6)); return { x, wx, ridge: hill(wx), string: clear, say: tied * (1 - 0.93 * Math.exp(-(((x - onScreen - 10) / 84) ** 4))) * Math.abs(Math.sin(x / 23 + time * 2.6) * Math.sin(x / 61 - time * 3.7)) }; });

    // the sun is the one thing that is not a line: a disc behind them, so that it is light on a dark page as well
    const sun = [LEFT + WIDE / 2 + (SUN[0] - see[0]) * zoom, TOP + HIGH / 2 + (SUN[1] - see[1]) * zoom], there = ramp(time, IMAGE + 0.7, IMAGE + 1.8) * (1 - ramp(time, ENDS, ENDS + 0.7));
    let art = there > 0 ? group(there, shape(times(72, (i): Point => [Math.min(LEFT + WIDE, sun[0] + (SUN[2] * zoom - 1) * Math.cos((i / 36) * Math.PI)), sun[1] + (SUN[2] * zoom - 1) * Math.sin((i / 36) * Math.PI)]), { fill: mix(C.faint, C.top, 0.36), stroke: "none" })) : "";
    for (let r = 0; r < ROWS; r++) {
      const y = (r + 0.5) * ROOM, wy = see[1] + (y - HIGH / 2) / zoom;
      const starts = IMAGE + r * 0.019, come = clamp((time - starts) / 0.5), some = come > 0 && gone < 1, back = clamp(gone * 2.2 - (1 - r / ROWS) * 1.2);
      const loud = 15 * talk * Math.exp(-(((y - 66) / 40) ** 2));
      let pluck = 0; for (const note of NOTES) { const age = time - note.at; if (age > 0) pluck += Math.exp(-(((r - note.row) / 0.6) ** 2)) * Math.exp(-1.5 * age) * clamp(age * 14) * (1 - gone); }
      const swing = 9 * Math.min(1, pluck) * Math.cos(time * 31 + r), half = 2 + (r % 3);
      // what is at work is in the accent: a line that is being drawn, one that speaks, one that was plucked. The boat makes no sound, and stays as it is
      const pass = [SAIL, CLOSER].reduce((m, s) => Math.max(m, Math.exp(-(((time - s - r * 0.014) / 0.2) ** 2))), 0);
      const drawn = Math.max(come > 0 ? (1 - ramp(time, starts + 0.6, starts + 1.5)) * clamp(come * 4) : 0, 0.8 * pass), sound = Math.max(clamp(loud / 11), clamp(pluck * 1.5)), split = sound > 0.05;
      const ink = (hot: number) => mix(C.accent, C.edge, Math.round(hot * 20) / 20), loudly = ink(Math.max(drawn, sound)), calm = split ? ink(drawn) : loudly;
      let up: string[] = [], down: string[] = [], was = "", held = "", ship = false;
      const end = () => { if (up.length > 1) art += `<path d="M${up.join("L")}L${down.reverse().join("L")}z" style="fill:${ship ? calm : loudly}"/>`; };
      for (let c = 0; c <= COLS; c++) {
        const a = along[c], here = some ? clamp(come * (WIDE + 90) / 90 - a.x / 90) * (1 - back) : 0, deep = here > 0 ? dark(a.wx, wy, a.ridge, boat, run, lean, bob) : 0;
        const d = lerp(0.1, deep, here), h = 0.1 + 0.47 * ROOM * d;
        const mid = TOP + y + (loud > 0.2 ? loud * a.say * Math.sin(a.x / 4.1 - time * 9 + r * 0.2) : 0) + (pluck > 0.01 ? swing * a.string * Math.sin((a.x / WIDE) * Math.PI * half) : 0);
        const top = n1(mid - h), low = n1(mid + h), now = top + " " + low, px = n1(LEFT + a.x), turns = split && deep >= 0.7 !== ship;
        // a straight piece needs only its two ends
        if (now === was && c < COLS && !turns) { held = String(px); continue; }
        if (held) { const [p, q] = was.split(" "); up.push(held + " " + p); down.push(held + " " + q); held = ""; }
        // at the boat's edge one piece ends and the next begins, so that the whole slope of it is the boat's
        const into = turns && !ship && up.length > 0;
        if (into) { const p = up[up.length - 1], q = down[down.length - 1]; end(); up = [p]; down = [q]; ship = true; }
        up.push(px + " " + top); down.push(px + " " + low); was = now;
        if (turns && !into) { end(); up = [px + " " + top]; down = [px + " " + low]; ship = !ship; }
      }
      end();
    }
    const frame = rounded(LEFT - 9, TOP - 9, WIDE + 18, HIGH + 18, 13);
    art += keep("frame", () => line([...frame, frame[0]], { stroke: C.edge, width: 1 }));

    // the field, and under it who can do it
    const i = Math.max(0, ASKED.filter((a) => time >= a.at - 0.25).length - 1), asked = ASKED[i], size = 16;
    const shown = Math.round(asked.words.length * clamp((time - asked.at) / (asked.done - asked.at))), old = time < asked.at && i ? ASKED[i - 1].words : "";
    const left = old ? Math.round(old.length * clamp((asked.at - time) / 0.25)) : 0, words = (old ? old.slice(0, left) : asked.words.slice(0, shown)).slice(0, gone > 0 ? Math.round(20 * (1 - gone * 1.4)) : 99), end = LEFT - 4 + words.length * size * 0.6;
    if (words) art += text(words, [LEFT - 4, 314], { font: "mono", size, color: C.ink });
    const typing = time < asked.done + 0.1, blink = typing || mod(time, 1) < 0.55 ? 1 : 0.15;
    art += group(blink, line([[end + 2, 300], [end + 2, 318]], { stroke: C.accent, width: 1.3 }));
    art += keep("rule", () => line([[LEFT - 4, 328], [LEFT + WIDE + 4, 328]], { stroke: C.line, width: 0.9 }));
    const slide = (k: "x" | "wide") => ASKED.reduce((v, a, n) => n ? lerp(v, MODELS[a.who][k], ramp(time, a.done - 0.3, a.done + 0.1)) : MODELS[a.who][k], 0), on = ramp(time, ASKED[0].done - 0.3, ASKED[0].done) * (1 - gone);
    const at = slide("x"), wide = slide("wide");
    if (on > 0) art += line([[at - (wide / 2) * on, 328], [at + (wide / 2) * on, 328]] as Point[], { stroke: C.accent, width: 2.2 });
    for (const m of MODELS) art += text(m.name, [m.x, 350], { font: "sans", size: 15, align: "middle", color: mix(C.accent, C.muted, on * clamp(1 - Math.abs(at - m.x) / 40)) });
    return art;
  },
});
