/** scene (JSON) -> { svg, issues }. No dependencies; the format is in ../references/format.md. */
import { ICONS } from '../../scripts/icons.ts';
import type { Accent, Art, Face, Issue, Item, Key, Mark, Move, Moving, Place, Pose, Thing, Vec } from '../../scripts/types.ts';

/** A scene as it comes in. What is in `objects` is checked before it is drawn. */
export type Scene = {
  section?: { title?: string; description?: string }; page?: string; base?: string; camera?: string; interface?: boolean;
  width?: number; height?: number; pad?: number; scale?: number; maxScale?: number; origin?: Vec; fade?: string | string[];
  stages?: { name: string; secs?: number }[]; loop?: number; still?: string | number; motion?: string;
  accent?: Accent; onAccent?: string; label?: string; dark?: string; objects?: readonly unknown[];
};
export type Options = { accent?: Accent; background?: boolean; static?: boolean; dark?: string };

const f = (n: number) => String(+(+n).toFixed(2));
const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const esc = (s: string) => String(s).replace(/[&<>"]/g, (c) => ESC[c]);
const textW = (t: string, size: number, mono?: boolean) => [...String(t)].reduce((w, c) => w + (mono ? 0.61 : /[ilI.,:;'|! ]/.test(c) ? 0.3 : /[MWmw@%]/.test(c) ? 0.86 : /[A-Z0-9]/.test(c) ? 0.64 : 0.54), 0) * size;
const TONES = ['plain', 'accent', 'ink', 'glass', 'none'], LINES = ['strong', 'soft', 'faint'], COLORS: Record<string, string> = { ink: 'ink', muted: 'muted', line: 'line', accent: 'accent', soft: 'soft', page: 'page', onaccent: 'on', top: 'top', front: 'front', shade: 'side', faint: 'faint', edge: 'edge', hole: 'hole' };
const LIGHT: Record<string, string> = { ink: '#1c1e22', muted: '#70747e', edge: '#878b96', line: '#c9cbd3', faint: '#e3e4e9', page: '#fcfcfd', top: '#fefefe', front: '#f5f5f8', side: '#e7e8ed', accent: '#f04e16', soft: 'color-mix(in srgb,var(--_accent) 11%,var(--_top))', on: '#ffffff', hole: '#2b2d33', dark: '#25272c', dark2: '#15161a' };
const DARK: Record<string, string> = { ink: '#f2f2f3', muted: '#9a9ea8', edge: '#7c808b', line: '#454852', faint: '#2c2e35', page: '#0c0d0f', top: '#212329', front: '#191b1f', side: '#121317', accent: '#ff6a35', soft: 'color-mix(in srgb,var(--_accent) 15%,var(--_top))', on: '#160a06', hole: '#050506', dark: '#ececee', dark2: '#b9bbc2' };

// how a move feels. `spring` goes a little past and comes back
const EASE: Record<string, string> = { glide: 'cubic-bezier(.6,0,.2,1)', land: 'cubic-bezier(.2,.7,.2,1)', leave: 'cubic-bezier(.5,0,.9,.5)', spring: 'cubic-bezier(.3,1.32,.5,1)' };

const hull = (pts: Vec[]): Vec[] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o: Vec, a: Vec, b: Vec) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (l: Vec[]) => { const h: Vec[] = []; for (const q of l) { while (h.length > 1 && cr(h.at(-2)!, h.at(-1)!, q) <= 1e-9) h.pop(); h.push(q); } h.pop(); return h; };
  return [...half(p), ...half(p.reverse())];
};
const poly = (pts: Vec[], close = true) => 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L') + (close ? 'Z' : '');

/** The angles there are: the standard one and three others. More than that and a page of drawings falls apart. */
export const CAMERAS: Record<string, { yaw: number; pitch: number }> = { standard: { yaw: 45, pitch: 35.264 }, turned: { yaw: 62, pitch: 33 }, low: { yaw: 24, pitch: 20 }, high: { yaw: 38, pitch: 54 } };
/** Drawings on the same page that stand on the same base and are seen from the same side. */
export const alike = (scenes: [name: string, scene: Pick<Scene, 'page' | 'base' | 'camera'>][]) => scenes.flatMap(([a, s], i) => scenes.slice(i + 1).filter(([, t]) => s.page && s.page === t.page && s.base && s.base === t.base && (s.camera ?? 'standard') === (t.camera ?? 'standard')).map(([b, t]) => [a, b, `on ${t.page}, ${a} and ${b} both stand on "${t.base}" and share the ${t.camera ?? 'standard'} camera: change one of the two in one of them`]));

export function draw(scene: Scene, { accent, background, static: frozen = scene.motion === 'none', dark = scene.dark ?? 'auto' }: Options = {}): { svg: string; issues: Issue[]; id: string } {
  const issues: Issue[] = [], warn = (m: string) => issues.push({ level: 'warn', m }), fail = (m: string) => issues.push({ level: 'error', m });
  const W = scene.width ?? 480, H = scene.height ?? 360, pad = scene.pad ?? 20;
  // a loop in stages: each has a name and a length in seconds, and together they are the loop
  const steps = scene.stages ?? [], T = steps.length ? steps.reduce((s, q) => s + (q.secs ?? 2.5), 0) : scene.loop ?? 6, starts = steps.map((_, i) => steps.slice(0, i).reduce((s, q) => s + (q.secs ?? 2.5), 0)), ends = steps.map((q, i) => starts[i] + (q.secs ?? 2.5));
  const stageOf = (name: string, who: string) => { const i = steps.findIndex((q) => q.name === name); if (i < 0) fail(`${who}: no stage "${name}"`); return i; };
  const still = typeof scene.still === 'string' ? (ends[Math.max(0, stageOf(scene.still, 'still'))] - 0.05) / T : scene.still ?? 0;
  if (frozen && scene.still === undefined && JSON.stringify(scene).includes('"keys"')) warn('a static version of something that moves: set "still" to the moment that explains it best');
  if (!['auto', 'class'].includes(dark)) fail(`unknown dark ${JSON.stringify(dark)}: use auto (the system's, and a class on a parent wins) or class (only a class on a parent)`);
  const camera = CAMERAS[scene.camera ?? 'standard'];
  if (!camera) fail(`unknown camera ${JSON.stringify(scene.camera)}: use ${Object.keys(CAMERAS).join(', ')}`);
  if (scene.page && !scene.base) warn('it is on a page with others: say what it stands on ("base"), so that no two are the same');
  const view = camera ?? CAMERAS.standard, yaw = (view.yaw * Math.PI) / 180, pitch = (view.pitch * Math.PI) / 180;
  const ca = Math.cos(yaw), sa = Math.sin(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
  const P0 = ([x, y, z = 0]: Vec): Vec => [x * ca - y * sa, (x * sa + y * ca) * sp - z * cp];

  // 0. is every part one we can draw? A mistake here is named, and nothing after it has to guess
  const SHAPES = ['slab', 'person', 'ghost', 'wire', 'card'], nums = (v: unknown, n: Vec) => Array.isArray(v) && n.includes(v.length) && v.every(Number.isFinite), broken = issues.length;
  for (const [i, raw] of (scene.objects ?? []).entries()) {
    const o = raw as Thing | null | undefined, who = `objects[${i}]${o?.id ? ` (${o.id})` : ''}`;
    if (Array.isArray(o)) fail(`${who} is a list of parts: put ... in front of what makes it`);
    else if (!o || typeof o !== 'object') fail(`${who} is ${JSON.stringify(o) ?? 'undefined'}, not a part`);
    else if (!SHAPES.includes(o.type ?? '')) fail(`${who}: unknown type "${o.type}"`);
    else if (o.type === 'wire') { if (!o.points || o.points.length < 2 || !o.points.every((p) => nums(p, [2, 3]))) fail(`${who}: "points" is a list of two or more [x, y, z]`); }
    else {
      if (o.at !== undefined && !nums(o.at, [2, 3])) fail(`${who}: "at" is ${JSON.stringify(o.at)}, not [x, y, z]`);
      if (o.type !== 'person' && !nums(o.size, [o.type === 'card' ? 2 : 3])) fail(`${who}: wrong or missing size`);
    }
  }
  if (issues.slice(broken).some((i) => i.level === 'error')) return { svg: '', issues, id: '' };

  // 1. expand `repeat`
  const items: Item[] = [];
  for (const [i, o] of ((scene.objects ?? []) as Thing[]).entries()) {
    const { repeat, ...one } = o, n = repeat?.n ?? 1, key = o.type !== 'card' && o.pin ? 'pin' : 'at';
    for (let j = 0; j < n; j++) {
      const it = { ...structuredClone(one) as Item, name: `${o.id ?? `${o.type}#${i}`}${n > 1 ? `[${j}]` : ''}`, delay: (o.delay ?? 0) + j * (repeat?.stagger ?? 0) };
      const move = (p: Vec) => p.map((v, a) => v + j * (repeat?.step?.[a] ?? 0));
      if (repeat) { if (it.points) it.points = it.points.map((p) => move([...p, 0].slice(0, 3))); else it[key] = move(it[key] ?? [0, 0, 0]); }
      if (repeat?.each?.[j]) Object.assign(it, structuredClone(repeat.each[j]));
      items.push(it);
    }
  }

  // stages -> keys. A pose stays until a later stage changes it, and the first stage brings everything back
  const last = steps.map(() => 0);
  const staged = (o: Moving & Partial<Record<Face | 'marks', Mark[]>>, name: string) => {
    if (o.during != null) {
      const on = [o.during].flat(); on.forEach((q) => stageOf(q, name));
      o.stages = Object.fromEntries(steps.flatMap((q, i) => { const now = on.includes(q.name), was = on.includes(steps.at(i - 1)!.name); return now === was ? [] : [[q.name, now ? { after: 0.25, take: 0.3 } : { o: 0, take: 0.25 }]]; }));
      if (!Object.keys(o.stages).length) delete o.stages;
    }
    if (o.stages) {
      const wait = o.delay ?? 0, moves: [from: number, to: number, pose: Pose, ease?: string][] = []; delete o.delay;
      for (const q of Object.keys(o.stages)) stageOf(q, name);
      for (const [i, q] of steps.entries()) {
        let t = starts[i] + (o.stages[q.name] ? wait : 0);
        for (const { after = 0, take = 0.7, ease, ...pose } of [o.stages[q.name] ?? []].flat() as Move[]) { const from = t + after; t = from + take; moves.push([from, t, pose, ease]); if (ease && !EASE[ease]) fail(`${name}: unknown ease "${ease}": use ${Object.keys(EASE).join(', ')}`); last[i] = Math.max(last[i], t - starts[i]); }
        if (t > ends[i] + 1e-6) fail(`${name}: still moving when "${q.name}" is over, ${f(t - ends[i])} s too long`);
      }
      let now = moves.at(-1)?.[2] ?? {}; o.keys = [[0, now]];
      for (const [a, b, pose, ease] of moves) { o.keys.push([a / T, ease ? { ...now, ease } : now], [b / T, pose]); now = pose; }
      o.keys.push([1, now]);
    }
    if (typeof o.pulse === 'string' || (o.pulse && !Array.isArray(o.pulse))) { const { in: q, after = 0, take = 0.7 } = typeof o.pulse === 'string' ? { in: o.pulse } : o.pulse, i = Math.max(0, stageOf(q, name)), a = (starts[i] ?? 0) + after + (o.delay ?? 0); delete o.delay; o.pulse = [a / T, (a + take) / T]; last[i] = Math.max(last[i], a + take - starts[i]); }
    for (const face of ['top', 'front', 'side', 'marks'] as const) for (const [i, m] of (o[face] ?? []).entries()) staged(m, `${name}.${face} mark ${i}`);
  };
  if (steps.length) {
    if (steps.length < 3 || steps.length > 5) warn(`${steps.length} stages: 3 to 5 tell a story people can follow`);
    items.forEach((o) => staged(o, o.name));
    steps.forEach((q, i) => { const rest = ends[i] - starts[i] - last[i]; if (!last[i]) warn(`stage "${q.name}": nothing happens in it`); else if (rest < 0.8) warn(`stage "${q.name}" rests ${f(rest)} s after its last move: give it 0.8 or more, or nobody can read it`); });
  }

  // 2. where everything is, at scale 1
  const at = (keys: Key[], t: number): Place => {
    const k = [...keys].sort((a, b) => a[0] - b[0]), g = (s: Pose, p: keyof Place) => s[p] ?? (['o', 'sx', 'sy'].includes(p) ? 1 : 0), out = {} as Place;
    let a = k[0], b = k.at(-1)!;
    for (let i = 0; i < k.length - 1; i++) if (t >= k[i][0] && t <= k[i + 1][0]) { a = k[i]; b = k[i + 1]; break; }
    const u = t <= k[0][0] ? 0 : t >= k.at(-1)![0] ? 1 : (t - a[0]) / (b[0] - a[0] || 1);
    if (t <= k[0][0]) b = a; if (t >= k.at(-1)![0]) a = b;
    for (const p of ['x', 'y', 'z', 'o', 'sx', 'sy'] as const) out[p] = g(a[1], p) + (g(b[1], p) - g(a[1], p)) * u;
    return out;
  };
  const stillAt = (o: Moving) => (((still - (o.delay ?? 0)) % 1) + 1) % 1;
  const outline = (o: Item, k = 1) => {
    const [x, y, z = 0] = o.at ?? [0, 0, 0], [w, d] = o.size, r = Math.min(o.r ?? 0, w / 2, d / 2), n = r ? Math.max(4, Math.min(18, Math.ceil((r * k) / 2))) : 0, pts: Vec[] = [];
    for (const [cx, cy, q] of [[x + w - r, y + d - r, 0], [x + r, y + d - r, 1], [x + r, y + r, 2], [x + w - r, y + r, 3]])
      if (r && o.square?.includes(q)) pts.push([[x + w, y + d, z], [x, y + d, z], [x, y, z], [x + w, y, z]][q]);
      else for (let i = 0; i <= n; i++) { const a = ((q + (n ? i / n : 0.5)) * Math.PI) / 2; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), z]); }
    return pts;
  };
  const isSolid = (o: Item) => o.type === 'slab' || o.type === 'ghost' || o.type === 'person', isFlat = (o: Item) => o.type === 'card';
  // a person is as wide as half their height, and round
  for (const o of items) if (o.type === 'person') { const size: unknown = o.size, h = typeof size === 'number' ? size : size === undefined ? 18 : NaN; if (!(h > 0)) fail(`${o.name}: the size of a person is one number, their height`); o.size = [h * 0.56, h * 0.56, h || 18]; o.r = h * 0.28; }
  for (const o of items) {
    if (!['slab', 'person', 'ghost', 'wire', 'card'].includes(o.type)) fail(`${o.name}: unknown type "${o.type}"`);
    if ((isSolid(o) && o.size?.length !== 3) || (o.type === 'card' && o.size?.length !== 2)) { fail(`${o.name}: wrong or missing size`); return { svg: '', issues, id: '' }; }
    if (o.tone && !TONES.includes(o.tone)) fail(`${o.name}: unknown tone "${o.tone}"`);
  }
  const origin = (o: Item): Vec => (o.pin ? P0(o.pin).map((v, i) => v + (o.offset?.[i] ?? 0)) : o.at ?? [0, 0]);
  const extent = (o: Item): Vec[] => {
    if (isFlat(o)) { const [x, y] = origin(o), [w, h] = o.size; return [[x, y], [x + w, y + h], ...(o.pin ? [P0(o.pin)] : [])]; }
    if (o.type === 'wire') return o.points.map(P0);
    const h = o.size[2];
    return outline(o).flatMap((p) => [P0(p), P0([p[0], p[1], p[2] + h])]);
  };
  const box = (pts: Vec[]) => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
  const shift = (o: Item, k: { x: number; y: number; z: number }) => (isFlat(o) ? [k.x, k.y] : P0([k.x, k.y, k.z]));
  const all = items.flatMap((o) => { const e = extent(o); return o.keys ? o.keys.filter((k) => (k[1].o ?? 1) > 0).flatMap((k) => { const s = shift(o, { x: 0, y: 0, z: 0, ...k[1] }); return e.map((p) => [p[0] + s[0], p[1] + s[1]]); }) : e; });
  if (!all.length) { fail('nothing to draw'); return { svg: '', issues, id: '' }; }
  const B = box(all), K = scene.scale ?? Math.min((W - 2 * pad) / (B[2] - B[0] || 1), (H - 2 * pad) / (B[3] - B[1] || 1), scene.maxScale ?? 1.6);
  const [ox, oy] = scene.origin ?? [W / 2 - (K * (B[0] + B[2])) / 2, H / 2 - (K * (B[1] + B[3])) / 2];
  if (scene.scale && !scene.origin && (K * (B[2] - B[0]) > W || K * (B[3] - B[1]) > H)) warn(`the drawing is ${f(K * (B[2] - B[0]))}×${f(K * (B[3] - B[1]))} px, larger than its ${W}×${H} frame`);
  const S = ([x, y]: Vec) => [ox + K * x, oy + K * y], P = (p: Vec) => S(P0(p));

  // 3. ids and keyframes
  let hash = 5381; for (const c of JSON.stringify(scene)) hash = ((hash * 33) ^ c.charCodeAt(0)) >>> 0;
  // both versions can be on one page
  const id = `il${hash.toString(36)}${frozen ? 's' : ''}`, defs: string[] = [], css: string[] = []; let n = 0;
  const animate = (o: Moving, inner: string, toPx: (k: Place) => Vec): string => {
    if (!o.keys) return inner;
    if (o.keys.some((k) => k[0] < 0 || k[0] > 1)) fail(`${o.name ?? o.type}: key times run from 0 to 1`);
    const c = `${id}-m${n++}`, scales = o.keys.some((k) => 'sx' in k[1] || 'sy' in k[1]);
    const decl = (k: Place) => { const [x, y] = toPx(k); return `transform:translate(${f(x)}px,${f(y)}px)${scales ? ` scale(${f(k.sx)},${f(k.sy)})` : ''};opacity:${f(k.o)}`; };
    const ts = [...new Set([0, ...o.keys.map((k) => k[0]), 1])].sort((a, b) => a - b), a0 = decl(at(o.keys, 0)), a1 = decl(at(o.keys, 1));
    const easeAt = (t: number) => { const e = o.keys?.find((k) => k[0] === t && k[1].ease)?.[1].ease; return e ? `;animation-timing-function:${EASE[e]}` : ''; };
    if (!o.seamless && a0 !== a1 && at(o.keys, 0).o > 0.01 && at(o.keys, 1).o > 0.01) warn(`${o.name ?? o.type}: the loop jumps, its last key differs from its first`);
    css.push(`.${c}{${decl(at(o.keys, stillAt(o)))}${scales ? ';transform-box:fill-box;transform-origin:0 100%' : ''}}`);
    if (!frozen) css.push(`@keyframes ${c}{${ts.map((t) => `${f(t * 100)}%{${decl(at(o.keys!, t))}${easeAt(t)}}`).join('')}}`,
      `@media (prefers-reduced-motion:no-preference){.${c}{animation:${c} ${T}s ${o.linear ? 'linear' : 'cubic-bezier(.6,0,.2,1)'} ${f(((o.delay ?? 0) - Math.ceil(o.delay ?? 0)) * T)}s infinite}}`);
    return `<g class="${c}">${inner}</g>`;
  };

  // 4. marks: the same vocabulary on a face of a solid and on a card
  const color = (c?: string, d = 'ink') => (c == null || c in COLORS ? `var(--_${COLORS[c ?? d]})` : (fail(`unknown color "${c}": use ${Object.keys(COLORS).join(', ')}`), 'none'));
  const accented = new Set<string>(); let words = 0, icons = 0, themed = false;
  const marks = (list: Mark[] | undefined, [w, h]: Vec, owner: string, base?: string): string => (list ?? []).map((m, i) => {
    const x = m.at?.[0] ?? 0, y = m.at?.[1] ?? 0, who = `${owner} mark ${i} (${m.type})`, c = color(m.color, base), sw = f(m.weight ?? 1.25);
    if (m.color === 'accent') accented.add(owner.split(/[[.]/)[0]);
    const needs = ({ rect: 'size', ticks: 'size', line: 'points', path: 'd' } as Record<string, string>)[m.type], has = (m as unknown as Record<string, unknown>)[needs];
    if (needs && !(needs === 'd' ? typeof has === 'string' : Array.isArray(has))) { fail(`${who}: it needs "${needs}"`); return ''; }
    let s = '', bx = [x, y, x, y];
    if (m.type === 'text') {
      const fs = m.fontSize ?? 8, tw = textW(m.text, fs, m.mono), l = m.anchor === 'middle' ? x - tw / 2 : m.anchor === 'end' ? x - tw : x; words++;
      bx = [l, y - fs * 0.75, l + tw, y + fs * 0.2];
      if (fs * K < 8 && !m.fine) warn(`${who}: "${m.text}" is ${f(fs * K)} px, under 8 px at ${W}×${H}`);
      s = `<text x="${f(x)}" y="${f(y)}" font-size="${f(fs)}" fill="${c}"${m.bold ? ' font-weight="600"' : ''}${m.mono ? ' class="il-mono"' : ''}${m.anchor ? ` text-anchor="${m.anchor}"` : ''}>${esc(m.text)}</text>`;
    } else if (m.type === 'icon') {
      icons++;
      const z = m.size ?? 16; bx = [x, y, x + z, y + z];
      if (!ICONS[m.icon]) fail(`${who}: no icon "${m.icon}"`);
      s = `<path transform="translate(${f(x)} ${f(y)}) scale(${f(z / 24)})" d="${ICONS[m.icon] ?? ''}" fill="${m.duotone ? (m.color === 'accent' ? 'var(--_soft)' : 'var(--_faint)') : 'none'}" stroke="${c}" stroke-width="${f(m.weight ?? 1.5)}" class="il-s"/>`;
    } else if (m.type === 'rect') {
      const [rw, rh] = m.size; bx = [x, y, x + rw, y + rh];
      s = `<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rh)}" rx="${f(m.r ?? 2)}" ${m.outline ? `fill="none" stroke="${c}" class="il-s"` : `fill="${c}"`}/>`;
    } else if (m.type === 'frame') { // the second line inside a face, which makes a plain slab read as a made thing
      const q = m.pad ?? 5; bx = [q, q, w - q, h - q];
      s = `<rect x="${f(q)}" y="${f(q)}" width="${f(w - 2 * q)}" height="${f(h - 2 * q)}" rx="${f(m.r ?? 3)}" fill="${m.fill ? color(m.fill) : 'none'}" stroke="${m.color ? c : 'var(--_line)'}" class="il-s"/>`;
    } else if (m.type === 'ticks') { // a ruler: every nth mark is long
      const [rw, rh] = m.size, k = m.n ?? 20; bx = [x, y, x + rw, y + rh];
      s = `<path d="${Array.from({ length: k + 1 }, (_, j) => `M${f(x + (rw * j) / k)} ${f(y)}v${f(j % (m.every ?? 5) ? rh * 0.5 : rh)}`).join('')}" stroke="${m.color ? c : 'var(--_edge)'}" stroke-width="${sw}" class="il-s"/>`;
    } else if (m.type === 'chip') { // a status pill that fits its text
      const fs = m.fontSize ?? 12, tw = textW(m.text, fs) + fs * 1.3, th = fs * 1.75; bx = [x, y, x + tw, y + th]; words++;
      const on = m.color === 'accent'; s = `<rect x="${f(x)}" y="${f(y)}" width="${f(tw)}" height="${f(th)}" rx="4" fill="var(--_${on ? 'soft' : 'front'})" stroke="var(--_${on ? 'accent' : 'line'})" stroke-opacity="${on ? 0.35 : 1}"/><text x="${f(x + tw / 2)}" y="${f(y + th / 2 + fs * 0.35)}" font-size="${f(fs)}" font-weight="500" text-anchor="middle" fill="${m.color ? c : 'var(--_muted)'}">${esc(m.text)}</text>`;
    } else if (m.type === 'avatar') { // a round badge: initials or an icon
      const d = m.size ?? 28; bx = [x, y, x + d, y + d]; const on = m.color === 'accent';
      s = `<circle cx="${f(x + d / 2)}" cy="${f(y + d / 2)}" r="${f(d / 2)}" fill="var(--_${on ? 'accent' : 'top'})" stroke="var(--_${on ? 'accent' : 'line'})"/>` + (m.icon ? `<path transform="translate(${f(x + d * 0.22)} ${f(y + d * 0.22)}) scale(${f((d * 0.56) / 24)})" d="${ICONS[m.icon] ?? (fail(`${who}: no icon "${m.icon}"`), '')}" stroke="var(--_${on ? 'on' : 'muted'})" stroke-width="1.5" class="il-s"/>` : `<text x="${f(x + d / 2)}" y="${f(y + d / 2 + d * 0.13)}" font-size="${f(d * 0.38)}" font-weight="600" text-anchor="middle" fill="var(--_${on ? 'on' : 'muted'})">${esc(m.text ?? '')}</text>`);
    } else if (m.type === 'dot') {
      const r = m.r ?? 2; bx = [x - r, y - r, x + r, y + r]; s = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}"/>`;
    } else if (m.type === 'line') {
      bx = box(m.points); s = `<path d="${poly(m.points, false)}" fill="none" stroke="${c}" stroke-width="${sw}"${m.dashed ? ' stroke-dasharray="3 3"' : ''} class="il-s"/>`;
    } else if (m.type === 'logo') { // a real one, saved by logo.ts. It keeps its own colours, and has a version for dark
      const [lw, lh] = Array.isArray(m.size) ? m.size : [m.size ?? 24, m.size ?? 24]; bx = [x, y, x + lw, y + lh];
      if (!m.logo?.light?.body) fail(`${who}: "logo" is a file made by logo.ts`);
      else {
        if (Math.min(lw, lh) * K < 12) warn(`${who}: ${m.logo.title} is ${f(Math.min(lw, lh) * K)} px, too small to know`);
        const show = ({ box: b, body }: Art, only?: string) => { const q = `${id}-l${n++}-`; return `<svg x="${f(x)}" y="${f(y)}" width="${f(lw)}" height="${f(lh)}" viewBox="${b.join(' ')}"${only ? ` class="il-${only}"` : ''}>${body.replace(/\bid="/g, `id="${q}`).replace(/url\((&quot;|')?#/g, (_, t = '') => `url(${t}#${q}`).replace(/href="#/g, `href="#${q}`)}</svg>`; };
        s = m.logo.dark ? show(m.logo.light, 'light') + show(m.logo.dark, 'dark') : show(m.logo.light); themed ||= !!m.logo.dark;
        if (m.turn) s = `<g transform="rotate(${f(m.turn)} ${f(x + lw / 2)} ${f(y + lh / 2)})">${s}</g>`;
      }
    } else if (m.type === 'path') { // the app's own logo or glyph
      bx = [x, y, x, y]; s = `<path transform="translate(${f(x)} ${f(y)}) scale(${f(m.scale ?? 1)})" d="${esc(m.d)}" ${m.outline ? `fill="none" stroke="${c}" class="il-s"` : `fill="${c}"`}/>`;
    } else if (m.type === 'skeleton') {
      const [rw] = m.size, rows = m.rows ?? [1, 0.7], g = m.gap ?? 7, t = m.thick ?? 3; bx = [x, y, x + rw, y + (rows.length - 1) * g + t];
      s = rows.map((q, j) => `<rect x="${f(x)}" y="${f(y + j * g)}" width="${f(rw * q)}" height="${f(t)}" rx="${f(t / 2)}" fill="${m.color ? c : 'var(--_faint)'}"/>`).join('');
    } else if (m.type === 'bars') {
      const [rw, rh] = m.size, v = m.values, st = rw / v.length; bx = [x, y, x + rw, y + rh];
      s = v.map((q, j) => `<rect x="${f(x + j * st)}" y="${f(y + rh * (1 - q))}" width="${f(st * 0.6)}" height="${f(rh * q)}" rx="1" fill="${j === m.highlight ? 'var(--_accent)' : m.color ? c : 'var(--_faint)'}"/>`).join('');
    } else if (m.type === 'spark') {
      const [rw, rh] = m.size, pts = m.values.map((q, j) => [x + (j / (m.values.length - 1)) * rw, y + rh * (1 - q)]); bx = [x, y, x + rw, y + rh];
      s = (m.area ? `<path d="${poly([...pts, [x + rw, y + rh], [x, y + rh]])}" fill="var(--_soft)"/>` : '') + `<path d="${poly(pts, false)}" fill="none" stroke="${c}" stroke-width="${f(m.weight ?? 1.75)}" class="il-s"/>`;
    } else if (m.type === 'toggle') {
      const z = m.size ?? 10; bx = [x, y, x + z * 1.8, y + z];
      s = `<rect x="${f(x)}" y="${f(y)}" width="${f(z * 1.8)}" height="${f(z)}" rx="${f(z / 2)}" fill="${m.on ? 'var(--_accent)' : 'var(--_faint)'}"/><circle cx="${f(x + (m.on ? z * 1.3 : z / 2))}" cy="${f(y + z / 2)}" r="${f(z * 0.34)}" fill="var(--_page)"/>`;
    } else fail(`${who}: unknown mark`);
    if (bx[0] < -0.5 || bx[1] < -0.5 || bx[2] > w + 0.5 || bx[3] > h + 0.5) (m.bleed ? () => {} : warn)(`${who}${'text' in m && m.text ? ` "${m.text}"` : ''} runs past its ${f(w)}×${f(h)} surface`);
    return animate({ ...m, name: who }, s, (k) => [k.x, k.y]);
  }).join('');

  // 5. solids
  const vars = (t?: string) => (t === 'accent' ? ['soft', 'soft', 'soft'] : t === 'ink' ? ['dark', 'dark2', 'dark2'] : ['top', 'front', 'side']);
  const solid = (o: Item) => {
    const [w, d, h] = o.size, [x, y, z = 0] = o.at ?? [0, 0, 0], low = outline(o, K), hi = low.map((p) => [p[0], p[1], z + h]), acc = o.tone === 'accent';
    const top = hi.map(P), body = hull([...top, ...low.map(P)]), level = o.line ?? 'strong';
    if (!LINES.includes(level)) fail(`${o.name}: unknown line "${level}"`);
    // two weights of grey: the outline is dark, the edges inside it pale
    const edge = acc ? 'accent' : o.tone === 'ink' ? 'dark2' : ({ strong: 'edge', soft: 'line', faint: 'faint' } as Record<string, string>)[level], inner = acc ? 'accent' : o.tone === 'ink' ? 'muted' : level === 'strong' ? 'line' : 'faint';
    if (o.type === 'person') { // round from every side: shoulders, and a head on them
      if (acc) accented.add(o.name.split('[')[0]);
      const [, cf, cs] = vars(o.tone), R = (w / 2) * K, c = [x + w / 2, y + d / 2], up = (v: number) => P([...c, z + h * v]), foot = up(0), arm = up(0.36), dome = Math.hypot(R * sp, h * 0.24 * K * cp), head = up(0.8), q = h * 0.2 * K, line = `class="il-e" stroke="var(--_${edge})"`;
      const bust = `M${f(foot[0] - R)} ${f(foot[1])}A${f(R)} ${f(R * sp)} 0 0 0 ${f(foot[0] + R)} ${f(foot[1])}V${f(arm[1])}A${f(R)} ${f(dome)} 0 0 0 ${f(arm[0] - R)} ${f(arm[1])}Z`, shade = `M${f(foot[0] + R * 0.25)} ${f(foot[1] + R * sp * 0.968)}A${f(R)} ${f(R * sp)} 0 0 0 ${f(foot[0] + R)} ${f(foot[1])}V${f(arm[1])}A${f(R)} ${f(dome)} 0 0 0 ${f(arm[0] + R * 0.25)} ${f(arm[1] - dome * 0.968)}Q${f(arm[0] + R * 0.5)} ${f(arm[1])} ${f(foot[0] + R * 0.25)} ${f(foot[1] + R * sp * 0.968)}Z`;
      return `<path d="${bust}" fill="var(--_${cf})"/><path d="${shade}" fill="var(--_${cs})"/>${acc ? `<path d="${shade}" fill="url(#${id}-ra)"/>` : ''}<path d="${bust}" ${line}/><circle cx="${f(head[0])}" cy="${f(head[1])}" r="${f(q)}" fill="var(--_${vars(o.tone)[0]})"/><path d="M${f(head[0] + q * 0.3)} ${f(head[1] - q * 0.954)}A${f(q)} ${f(q)} 0 0 1 ${f(head[0] + q * 0.3)} ${f(head[1] + q * 0.954)}A${f(q * 1.3)} ${f(q * 1.3)} 0 0 0 ${f(head[0] + q * 0.3)} ${f(head[1] - q * 0.954)}Z" fill="var(--_${cs})"/><circle cx="${f(head[0])}" cy="${f(head[1])}" r="${f(q)}" ${line}/>`;
    }
    const near = P([x + w, y + d, z + h]), foot = P([x + w, y + d, z]), sharp = !((o.r ?? 0) > 0);
    const creases = (sharp ? poly([P([x, y + d, z + h]), near, P([x + w, y, z + h])], false) : poly(top)) + (sharp && h ? poly([near, foot], false) : '');
    if (o.type === 'ghost') return `<path d="${poly(body)}${creases}" fill="none" stroke="var(--_${acc ? 'accent' : 'edge'})" stroke-dasharray="3 3"/>`;
    if (acc) accented.add(o.name.split('[')[0]);
    const [ct, cf, cs] = vars(o.tone);
    const cx = x + w / 2, cy = y + d / 2, r = Math.min(o.r ?? 0, w / 2, d / 2), run = r ? low.filter((p) => { const nx = Math.max(0, Math.abs(p[0] - cx) - (w / 2 - r)) * Math.sign(p[0] - cx), ny = Math.max(0, Math.abs(p[1] - cy) - (d / 2 - r)) * Math.sign(p[1] - cy); return nx > 0 && nx >= ny - 1e-9 && nx * sa + ny * ca >= -1e-9; }).sort((a, b) => b[1] - a[1]) : [[x + w, y + d, z], [x + w, y, z]];
    const wall = h && run.length > 1 ? poly([...run.map(P), ...run.slice().reverse().map((p) => P([p[0], p[1], z + h]))]) : '', see = o.tone === 'glass' ? ' fill-opacity=".45"' : '';
    let s = `<path d="${poly(body)}" fill="var(--_${cf})"${see}/>`;
    if (wall) s += `<path d="${wall}" fill="var(--_${cs})"${see}/>${acc ? `<path d="${wall}" fill="url(#${id}-ra)"/>` : ''}`;
    s += `<path d="${poly(top)}" fill="var(--_${ct})"${see}/>${h ? `<path d="${creases}" class="il-e" stroke="var(--_${inner})"${acc ? ' stroke-opacity=".45"' : ''}/>` : ''}<path d="${poly(body)}" class="il-e" stroke="var(--_${edge})"/>`;
    return s + faces(o);
  };
  /** What is on the top, the front and the side of a solid. */
  const faces = (o: Item) => {
    const [w, d, h] = o.size, [x, y, z = 0] = o.at ?? [0, 0, 0];
    const face = (name: Face, size: Vec, o3: Vec, u: Vec, v: Vec) => {
      if (!o[name]) return '';
      const a = P(o3), b = P(o3.map((q, i) => q + u[i])), c = P(o3.map((q, i) => q + v[i]));
      return `<g transform="matrix(${[b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1], a[0], a[1]].map((q) => +q.toFixed(4)).join(' ')})">${marks(o[name], size, `${o.name}.${name}`, o.tone === 'ink' ? 'page' : 'ink')}</g>`;
    };
    return face('top', [w, d], [x, y, z + h], [1, 0, 0], [0, 1, 0]) + face('front', [w, h], [x, y + d, z + h], [1, 0, 0], [0, 0, -1]) + face('side', [d, h], [x + w, y + d, z + h], [0, -1, 0], [0, 0, -1]);
  };

  /** Only what is inside this volume shows: a part coming out of a slot, or up through a surface. */
  const clipped = (o: Item, inner: string) => {
    if (!o.clip) return inner;
    const c = `${id}-c${n++}`, [x, y, z = 0] = o.clip.at, [w, d, h] = o.clip.size;
    defs.push(`<clipPath id="${c}"><path d="${poly(hull([x, x + w].flatMap((a) => [y, y + d].flatMap((b) => [z, z + h].map((e) => P([a, b, e]))))))}"/></clipPath>`);
    return `<g clip-path="url(#${c})">${inner}</g>`;
  };

  // 6. draw order. It is fixed for the whole loop, so two parts are compared at every moment they cover each other.
  // One is in front when it is past the other on x, y or z. Past on one axis and behind on another: neither covers the other
  const moment = (o: Item, t: number) => {
    const k = o.keys ? at(o.keys, (((t - (o.delay ?? 0)) % 1) + 1) % 1) : { x: 0, y: 0, z: 0, o: 1 }, d = [k.x, k.y, k.z], s = P0(d), move = ([x, y]: Vec) => [x + s[0], y + s[1]];
    const v = isSolid(o) ? [o.at ?? [0, 0, 0], (o.at ?? [0, 0, 0]).map((q, u) => q + o.size[u])] : [Math.min, Math.max].map((m) => [0, 1, 2].map((u) => m(...o.points.map((q) => q[u] ?? 0))));
    return { lo: v[0].map((q, u) => q + d[u]), hi: v[1].map((q, u) => q + d[u]), o: k.o, s, move };
  };
  const FRAMES = 48, times = [still, ...Array.from({ length: FRAMES }, (_, q) => q / FRAMES)];
  type Moment = ReturnType<typeof moment> & { pts: Vec[]; b: Vec };
  type Solid = { o: Item; over: Set<Solid>; seen: Moment[] };
  const world: Solid[] = items.filter((o) => isSolid(o) || o.type === 'wire').map((o) => { const shape = hull(extent(o)); return { o, over: new Set<Solid>(), seen: (o.keys ? times : [still]).map((t) => { const m = moment(o, t);
    // of a clipped part only what shows counts: inside a machine or behind a wall it covers nothing
    if (o.clip) { const { at: from, size } = o.clip; m.lo = m.lo.map((q, u) => Math.max(q, from[u] ?? 0)); m.hi = m.hi.map((q, u) => Math.min(q, (from[u] ?? 0) + size[u])); if (m.lo.some((q, u) => q >= m.hi[u])) m.o = 0; }
    const pts = o.clip ? hull([0, 1].flatMap((a) => [0, 1].flatMap((b) => [0, 1].map((c) => P0([[m.lo, m.hi][a][0], [m.lo, m.hi][b][1], [m.lo, m.hi][c][2]]))))) : shape.map(m.move); return { ...m, pts, b: box(pts) }; }) }; });
  /** Two outlines on the screen that cover more than a hair of each other. */
  const covers = (p: Vec[], q: Vec[], E = 0.05) => ![p, q].some((r) => r.some((a, i) => { const b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-6) return false; const m = [(b[1] - a[1]) / l, (a[0] - b[0]) / l], on = (s: Vec[]) => s.map((c) => c[0] * m[0] + c[1] * m[1]), u = on(p), w = on(q); return Math.max(...u) <= Math.min(...w) + E || Math.max(...w) <= Math.min(...u) + E; }));
  /** At each moment the two cover each other: which one is in front, 'cut' when they are inside each other. */
  const meet = (a: Solid, b: Solid) => (a.seen.length > 1 || b.seen.length > 1 ? times : [still]).flatMap((t, i) => {
    const p = a.seen[i] ?? a.seen[0], q = b.seen[i] ?? b.seen[0], past = (r: Moment, s: Moment) => [0, 1, 2].some((u) => r.lo[u] >= s.hi[u] - 1e-6);
    if (p.o < 0.05 || q.o < 0.05 || p.b[2] <= q.b[0] || q.b[2] <= p.b[0] || p.b[3] <= q.b[1] || q.b[3] <= p.b[1] || !covers(p.pts, q.pts)) return [];
    const pq = past(p, q), qp = past(q, p); return pq && qp ? [] : [{ t, i, front: pq ? a : qp ? b : 'cut' as const }];
  });
  for (let i = 0; i < world.length; i++) for (let j = i + 1; j < world.length; j++) {
    const a = world[i], b = world[j];
    if (a.o.order != null || b.o.order != null) { ((a.o.order ?? 0) > (b.o.order ?? 0) ? a : b).over.add((a.o.order ?? 0) > (b.o.order ?? 0) ? b : a); continue; }
    const met = meet(a, b), clear = met.filter((m) => m.front !== 'cut');
    if (met.some((m) => m.i === 0 && m.front === 'cut') && [a, b].every((q) => q.o.type !== 'wire' && !q.o.through && !q.o.clip)) fail(`${a.o.name} and ${b.o.name} run through each other`);
    const front = clear.find((m) => m.i === 0)?.front ?? clear[0]?.front ?? (met.length ? b : null); if (front && front !== 'cut') front.over.add(front === a ? b : a);
  }
  const order: Item[] = [], seen = new Map<Solid, number>();
  const visit = (q: Solid) => { if (seen.get(q)) return; seen.set(q, 1); for (const u of q.over) visit(u); order.push(q.o); };
  world.forEach(visit);

  // does that order hold? For parts that stand still too: a ring of three, each in front of the next, has no right one
  const rank = new Map(order.map((o, i) => [o, i])), solids = world.filter((q) => q.o.type !== 'wire'), when = (t: number) => { const i = ends.findIndex((e) => t * T <= e); return steps.length ? `in "${steps[Math.max(0, i)].name}"` : `at ${Math.round(t * 100)}% of the loop`; };
  for (let i = 0; i < solids.length; i++) for (let j = i + 1; j < solids.length; j++) {
    const [low, high] = [solids[i], solids[j]].sort((a, b) => rank.get(a.o)! - rank.get(b.o)!), met = meet(low, high), wrong = met.find((m) => m.front === low), right = met.find((m) => m.front === high), inside = met.find((m) => m.front === 'cut');
    if (wrong && right) warn(`${low.o.name} is in front of ${high.o.name} ${when(wrong.t)} and behind it ${when(right.t)}: no order is right for both. Move one of them, or its path, so they don't cover each other then`);
    else if (wrong) warn(`${low.o.name} is drawn behind ${high.o.name}, and belongs in front of it ${when(wrong.t)}: give ${low.o.name} the higher "order"`);
    else if (inside && (low.seen.length > 1 || high.seen.length > 1 || low.o.order != null || high.o.order != null) && [low, high].every((q) => !q.o.through && !q.o.clip)) warn(`${low.o.name} and ${high.o.name} run through each other ${when(inside.t)}`);
  }

  const wire = (o: Item) => {
    const p = o.points.map(P), r = (o.r ?? 5) * K, seg = [`M${f(p[0][0])} ${f(p[0][1])}`];
    for (let i = 1; i < p.length; i++) {
      if (i === p.length - 1) { seg.push(`L${f(p[i][0])} ${f(p[i][1])}`); break; }
      const to = (a: Vec, b: Vec) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.min(r, l / 2) / (l || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
      const a = to(p[i], p[i - 1]), b = to(p[i], p[i + 1]); seg.push(`L${f(a[0])} ${f(a[1])}Q${f(p[i][0])} ${f(p[i][1])} ${f(b[0])} ${f(b[1])}`);
    }
    const d = seg.join(''); let s = `<path d="${d}" class="il-e" stroke="var(--_${o.tone === 'accent' ? 'accent' : 'line'})"/>`;
    if (o.pulse) {
      const c = `${id}-p${n++}`, [t0, t1] = Array.isArray(o.pulse) ? o.pulse : [0, 0.5];
      // standing still, it is halfway along
      // before and after, it is a bit past the ends: a round cap that stops right at one leaves a dot there
      if (frozen) css.push(`.${c}{${steps.length && (still < t0 || still > t1) ? 'opacity:0' : 'stroke-dashoffset:-43'}}`);
      else css.push(`.${c}{opacity:0}@keyframes ${c}{0%,${f(t0 * 100)}%{stroke-dashoffset:18;opacity:1}${f(t1 * 100)}%,100%{stroke-dashoffset:-104;opacity:1}}`, `@media (prefers-reduced-motion:no-preference){.${c}{animation:${c} ${T}s linear ${f(((o.delay ?? 0) - Math.ceil(o.delay ?? 0)) * T)}s infinite}}`);
      s += `<path d="${d}" pathLength="100" stroke-linecap="round" stroke-dasharray="14 200" stroke-dashoffset="14" class="il-e ${c}" stroke="var(--_accent)" style="stroke-width:2.250"/>`;
    }
    return s;
  };
  const flat = (o: Item) => {
    const [x, y] = S(origin(o)), [w, h] = o.size, ink = o.tone === 'ink', acc = o.tone === 'accent';
    if (acc) accented.add(o.name.split('[')[0]);
    const r = o.r ?? 7;
    let mask = '';
    if (o.fade) { const m = `${id}-f${n++}`, [x2, y2] = o.fade === 'bottom' ? [0, 1] : [1, 0]; mask = ` mask="url(#${m})"`; defs.push(`<linearGradient id="${m}g" x2="${x2}" y2="${y2}"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${m}" maskUnits="userSpaceOnUse" x="-2" y="-2" width="${f(w + 4)}" height="${f(h + 4)}"><rect x="-2" y="-2" width="${f(w + 4)}" height="${f(h + 4)}" fill="url(#${m}g)"/></mask>`); }
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(K)})"><g${mask}>${o.flat ? '' : [[5, 0.02], [3, 0.03], [1.25, 0.05]].map(([y, q]) => `<rect y="${y}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" fill="#000" fill-opacity="${q}"/>`).join('')}<rect width="${f(w)}" height="${f(h)}" rx="${f(r)}"${o.tone === 'none' ? ' visibility="hidden"' : ''} fill="var(--_${ink ? 'dark' : 'top'})" ${ink ? '' : `stroke="var(--_${acc ? 'accent' : 'line'})" class="il-s"`}/>${marks(o.marks, [w, h], o.name, ink ? 'page' : 'ink')}</g></g>`;
  };
  const px = (o: Item) => (k: Place) => shift(o, k).map((v) => v * K), put = (o: Item, fn: (o: Item) => string) => { const s = clipped(o, animate(o, fn(o), px(o))); return o.o != null ? `<g opacity="${f(o.o)}">${s}</g>` : s; }, cards = items.filter(isFlat);
  let body = [...cards.filter((o) => o.behind).map((o) => put(o, flat)), ...order.map((o) => put(o, o.type === 'wire' ? wire : solid)), ...cards.filter((o) => !o.behind).map((o) => put(o, flat))].join('\n');

  for (const side of [scene.fade ?? []].flat()) {
    const m = `${id}-v${n++}`, [x2, y2] = side === 'bottom' ? [0, 1] : [1, 0];
    defs.push(`<linearGradient id="${m}g" x2="${x2}" y2="${y2}"><stop offset=".74" stop-color="#fff"/><stop offset=".99" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${m}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#${m}g)"/></mask>`);
    body = `<g mask="url(#${m})">${body}</g>`;
  }

  // 7. art direction, as numbers
  if (!accented.size && !items.some((o) => o.pulse)) warn('nothing carries the accent: pick the one part the title is about');
  if (accented.size > 3) warn(`${accented.size} kinds of accented part (${[...accented].join(', ')}): keep it to the one idea, 3 at most. Parts whose id is the same up to a "[" are one kind`);
  if (!scene.interface && words) warn(`${words} ${words > 1 ? 'pieces' : 'piece'} of text: the copy beside the drawing says it already. Draw a picture people know without it: commands/new.md, step 2`);
  if (!scene.interface && icons) warn(`${icons} ${icons > 1 ? 'icons' : 'icon'}: it names a thing and does nothing. Draw a picture people know: commands/new.md, step 2`);
  if (words > 28) warn(`${words} pieces of text: the section already has a title, cut to what the picture needs`);
  if (world.length && world.length < 8) warn(`${world.length} solids: too bare to look made. Slice it, stack it, frame its faces or repeat what there would really be many of`);
  if (K < 0.6) warn(`drawn at ${f(K)} scale: too much in the frame, or too large a scene`);

  const L = { ...LIGHT }, Dk = { ...DARK }, ac = accent ?? scene.accent;
  if (ac) { const [l, d] = Array.isArray(ac) ? ac : [ac, ac]; L.accent = l; Dk.accent = d; if (scene.onAccent) L.on = Dk.on = scene.onAccent; }
  const pal = (t: Record<string, string>) => Object.entries(t).map(([k, v]) => `--_${k}:var(--il-${k},${v})`).join(';'), sel = `#${id}`;
  const auto = (rules: string) => (dark === 'auto' ? `@media (prefers-color-scheme:dark){${rules}}` : '');
  const style = `${sel}{${pal(L)};font-family:var(--il-font,ui-sans-serif,system-ui,sans-serif)}${auto(`${sel}{${pal(Dk)}}`)}:is(.light,[data-theme=light]) ${sel}{${pal(L)}}:is(.dark,[data-theme=dark]) ${sel}{${pal(Dk)}}`
    + `${sel} .il-e{fill:none;stroke-width:1;stroke-linejoin:round}${sel} .il-s{vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-linejoin:round}${sel} .il-mono{font-family:var(--il-mono,ui-monospace,monospace)}` + (themed ? ['light', 'dark'].map((t) => { const off = t === 'light' ? 'dark' : 'light', sw = (at: string) => `${at} .il-${t}{display:inline}${at} .il-${off}{display:none}`; return t === 'light' ? sw(sel) + auto(`${sel} .il-dark{display:inline}${sel} .il-light{display:none}`) + sw(`:is(.light,[data-theme=light]) ${sel}`) : sw(`:is(.dark,[data-theme=dark]) ${sel}`); }).join('') : '') + css.join('');
  defs.push(`<pattern id="${id}-ra" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M.5 0V3" stroke="var(--_accent)" stroke-width=".7" opacity="0.4"/></pattern>`);
  const svg = `<svg id="${id}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" fill="none" style="max-width:100%;height:auto" ${scene.label ? `role="img" aria-label="${esc(scene.label)}"` : 'aria-hidden="true"'}>\n<style>${style}</style>\n<defs>${defs.join('')}</defs>\n${background ? `<rect width="${W}" height="${H}" fill="var(--_page)"/>\n` : ''}${body}\n</svg>\n`;
  if (/NaN|undefined/.test(svg)) fail('a number is missing somewhere: the SVG holds NaN or undefined');
  return { svg, issues, id };
}
