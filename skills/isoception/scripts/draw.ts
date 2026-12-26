/** scene -> { svg, issues, scale, bounds }. No dependencies. figure.ts turns a figure file into the scene this draws. */
import { ICONS } from './icons.ts';
import type { Accent, Axis, Face, Issue, Item, Key, Mark, Move, Moving, Place, Pose, Thing, Vec } from './types.ts';

export type Scene = {
  width?: number; height?: number; pad?: number; loop?: number; still?: number; scale?: number; maxScale?: number; origin?: Vec; fade?: string | string[];
  camera?: { yaw?: number; pitch?: number }; objects?: Thing[]; play?: string; label?: string; accent?: Accent; onAccent?: string; ownAccent?: boolean;
};
/** One thing as it was drawn, for the component to be made from. */
export type Layer = { o: Item; kind: 'ground' | 'solid' | 'wire' | 'card'; inner: string; outline: string | null };
/** All of it. When something is wrong there is no drawing, and only `svg` (empty) and `issues` are there. */
export type Drawn = { svg: string; issues: Issue[]; id: string; scale: number; origin: Vec; bounds: Vec; layers: Layer[]; css: string[]; defs: string[]; pal: string[]; frame: Vec; label: string };

const f = (n: number) => String(+(+n).toFixed(2));
const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const esc = (s: string) => String(s).replace(/[&<>"]/g, (c) => ESC[c]);
/** What a figure you can touch needs, whatever is on it: used by the .svg and by the component. */
export const touchCss = (sel: string, turns?: number) => [
  `${sel} .iso-feel{fill:none;pointer-events:all}`, `${sel} text{user-select:none;-webkit-user-select:none}`, `${sel} .iso-key{-webkit-tap-highlight-color:transparent}`, `@media (hover:hover){${sel} .iso-key:hover{--_muted:var(--_accent)}}`, `${sel} .iso-key:active{--_muted:var(--_accent)}`,
  ...(turns ? [`${sel} .iso-turns{transform-box:fill-box;transform-origin:50% 50%;rotate:calc((var(--_spin,.6) - .5)*${turns}deg)}`, `${sel} .iso-turns>rect:first-child{fill:none}`] : []),
].join('\n');
export const textW = (t: string, size: number, mono?: boolean) => [...String(t)].reduce((w, c) => w + (mono ? 0.61 : /[ilI.,:;'|! ]/.test(c) ? 0.3 : /[MWmw@%]/.test(c) ? 0.86 : /[A-Z0-9]/.test(c) ? 0.64 : 0.54), 0) * size;
const TONES = ['plain', 'accent', 'ink', 'glass', 'none'], LINES = ['strong', 'soft', 'faint'], COLORS: Record<string, string> = { ink: 'ink', muted: 'muted', line: 'line', accent: 'accent', soft: 'soft', page: 'page', onaccent: 'on', top: 'top', front: 'front', shade: 'side', faint: 'faint', edge: 'edge', hole: 'hole' };
const LIGHT: Record<string, string> = { ink: '#1c1e22', muted: '#70747e', edge: '#878b96', line: '#c9cbd3', faint: '#e3e4e9', page: '#fcfcfd', top: '#fefefe', front: '#f5f5f8', side: '#e7e8ed', accent: '#f04e16', soft: 'color-mix(in srgb,var(--_accent) 11%,var(--_top))', on: '#ffffff', hole: '#2b2d33', dark: '#25272c', dark2: '#15161a' };
const DARK: Record<string, string> = { ink: '#f2f2f3', muted: '#9a9ea8', edge: '#7c808b', line: '#454852', faint: '#2c2e35', page: '#0c0d0f', top: '#212329', front: '#191b1f', side: '#121317', accent: '#ff6a35', soft: 'color-mix(in srgb,var(--_accent) 15%,var(--_top))', on: '#160a06', hole: '#050506', dark: '#0d0e10', dark2: '#060607' };

const hull = (pts: Vec[]): Vec[] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o: Vec, a: Vec, b: Vec) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (l: Vec[]) => { const h: Vec[] = []; for (const q of l) { while (h.length > 1 && cr(h.at(-2)!, h.at(-1)!, q) <= 1e-9) h.pop(); h.push(q); } h.pop(); return h; };
  return [...half(p), ...half(p.reverse())];
};
const poly = (pts: Vec[], close = true) => 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L') + (close ? 'Z' : '');

export function draw(scene: Scene, { accent, background }: { accent?: Accent; background?: boolean } = {}): Drawn {
  const issues: Issue[] = [], warn = (m: string) => issues.push({ level: 'warn', m }), fail = (m: string) => issues.push({ level: 'error', m });
  const none = (): Drawn => ({ svg: '', issues, id: '', scale: 1, origin: [0, 0], bounds: [0, 0, 1, 1], layers: [], css: [], defs: [], pal: [], frame: [0, 0], label: '' });
  const W = scene.width ?? 480, H = scene.height ?? 360, pad = scene.pad ?? 20, T = scene.loop ?? 6, still = scene.still ?? 0;
  const yaw = ((scene.camera?.yaw ?? 45) * Math.PI) / 180, pitch = ((scene.camera?.pitch ?? 35.264) * Math.PI) / 180;
  const ca = Math.cos(yaw), sa = Math.sin(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
  const P0 = ([x, y, z = 0]: Vec): Vec => [x * ca - y * sa, (x * sa + y * ca) * sp - z * cp];

  // 1. expand `repeat`
  const items: Item[] = [];
  for (const [i, o] of (scene.objects ?? []).entries()) {
    const { repeat, ...one } = o, n = repeat?.n ?? 1, key = o.type !== 'card' && o.pin ? 'pin' : 'at';
    for (let j = 0; j < n; j++) {
      const it = { ...structuredClone(one) as Item, name: `${o.id ?? `${o.type}#${i}`}${n > 1 ? `[${j}]` : ''}`, delay: (o.delay ?? 0) + j * (repeat?.stagger ?? 0) };
      const move = (p: Vec) => p.map((v, a) => v + j * (repeat?.step?.[a] ?? 0));
      if (repeat) { if (it.points) it.points = it.points.map((p) => move([...p, 0].slice(0, 3))); else it[key] = move(it[key] ?? [0, 0, 0]); }
      if (repeat?.each?.[j]) Object.assign(it, structuredClone(repeat.each[j]));
      items.push(it);
    }
  }

  // 2. where everything is, at scale 1
  const at = (keys: Key[], t: number): Place => {
    const k = [...keys].sort((a, b) => a[0] - b[0]), g = (s: Pose, p: keyof Place) => s[p] ?? (['o', 'sx', 'sy'].includes(p) ? 1 : 0), out = {} as Place;
    let a = k[0], b = k.at(-1)!;
    for (let i = 0; i < k.length - 1; i++) if (t >= k[i][0] && t <= k[i + 1][0]) { a = k[i]; b = k[i + 1]; break; }
    const u = t <= k[0][0] ? 0 : t >= k.at(-1)![0] ? 1 : (t - a[0]) / (b[0] - a[0] || 1);
    if (t <= k[0][0]) b = a; if (t >= k.at(-1)![0]) a = b;
    for (const p of ['x', 'y', 'z', 'o', 'sx', 'sy', 'turn'] as const) out[p] = g(a[1], p) + (g(b[1], p) - g(a[1], p)) * u;
    return out;
  };
  const stillAt = (o: Moving) => (((still - (o.delay ?? 0)) % 1) + 1) % 1;
  const outline = (o: Pick<Item, 'at' | 'size' | 'r'>, k = 1) => {
    const [x, y, z = 0] = o.at ?? [0, 0, 0], [w, d] = o.size, r = Math.min(o.r ?? 0, w / 2, d / 2), n = r ? Math.max(4, Math.min(18, Math.ceil((r * k) / 2))) : 0, pts: Vec[] = [];
    for (const [cx, cy, q] of [[x + w - r, y + d - r, 0], [x + r, y + d - r, 1], [x + r, y + r, 2], [x + w - r, y + r, 3]])
      for (let i = 0; i <= n; i++) { const a = ((q + (n ? i / n : 0.5)) * Math.PI) / 2; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), z]); }
    return pts;
  };
  // the outline at both ends of a solid, near end last. `axis` is the way it was pushed: z lies flat, x and y stand up
  const AX = { x: 0, y: 1, z: 2 };
  const ends = (o: Item, k = 1) => {
    const a = AX[o.axis ?? 'z'], [u, v] = [[1, 2], [0, 2], [0, 1]][a], q = o.at ?? [0, 0, 0], c = [q[0], q[1], q[2] ?? 0];
    const flat = outline({ at: [c[u], c[v], 0], size: [o.size[u], o.size[v]], r: o.r }, k), [l, b, r, e] = o.taper ?? [0, 0, 0, 0];
    // a taper moves each point of the far outline in with the edge it is on
    const near = o.taper ? flat.map((p) => [p[0] < c[u] + o.size[u] / 2 ? p[0] + l : p[0] - r, p[1] < c[v] + o.size[v] / 2 ? p[1] + b : p[1] - e]) : flat;
    return [flat, near].map((ring, i) => ring.map((p) => { const t = [0, 0, 0]; t[u] = p[0]; t[v] = p[1]; t[a] = c[a] + i * o.size[a]; return t; }));
  };
  const isSolid = (o: Item) => o.type === 'slab' || o.type === 'ghost', isFlat = (o: Item) => o.type === 'card' || o.type === 'tag';
  for (const o of items) {
    if (!['slab', 'ghost', 'wire', 'card', 'tag'].includes(o.type)) fail(`${o.name}: unknown type "${o.type}"`);
    if ((isSolid(o) && o.size?.length !== 3) || (o.type === 'card' && o.size?.length !== 2)) { fail(`${o.name}: wrong or missing size`); return none(); }
    if (o.tone && !TONES.includes(o.tone)) fail(`${o.name}: unknown tone "${o.tone}"`);
    if (o.type === 'tag') { const s = o.fontSize ?? 9; o.size = [textW(o.text ?? '', s) + (o.icon ? s * 1.6 : 0) + s * 1.8, s * 2.3]; }
  }
  const shade = (o: Item) => (typeof o.shadow === 'number' ? o.shadow : Math.min(46, 8 + o.size[2] * 0.5));
  const origin = (o: Item): Vec => (o.pin ? P0(o.pin).map((v, i) => v + (o.offset?.[i] ?? 0)) : o.type === 'tag' ? P0(o.at ?? [0, 0, 0]) : o.at ?? [0, 0]);
  const extent = (o: Item): Vec[] => {
    if (isFlat(o)) { const [x, y] = origin(o), [w, h] = o.size; return [[x, y], [x + w, y + h], ...(o.pin ? [P0(o.pin)] : [])]; }
    if (o.type === 'wire') return o.points.map(P0);
    const [x, y, z = 0] = o.at ?? [0, 0, 0], [w, d, h] = o.size, l = o.shadow ? shade(o) : 0, e = o.guides ? (o.guides === true ? 34 : o.guides) * 0.7 : 0;
    const under = [...(l ? [[x + w + l, y - l * 0.45, z], [x + w + l, y + d - l * 0.45, z]] : []), ...(e ? [[x - e, y + d, z], [x + w + e, y + d, z], [x + w, y - e, z], [x + w, y + d + e, z]] : [])];
    return [...ends(o).flat().map(P0), ...under.map(P0)];
  };
  const box = (pts: Vec[]) => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
  const shift = (o: Item, k: { x: number; y: number; z: number }) => (isFlat(o) ? [k.x, k.y] : P0([k.x, k.y, k.z]));
  const all = items.flatMap((o) => { const e = extent(o); if (o.pose && (o.pose.o ?? 1) > 0) { const s = shift(o, { x: 0, y: 0, z: 0, ...o.pose }); return [...e, ...e.map((p) => [p[0] + s[0], p[1] + s[1]])]; } return o.keys ? o.keys.filter((k) => (k[1].o ?? 1) > 0).flatMap((k) => { const s = shift(o, { x: 0, y: 0, z: 0, ...k[1] }); return e.map((p) => [p[0] + s[0], p[1] + s[1]]); }) : e; });
  if (!all.length) { fail('nothing to draw'); return none(); }
  const B = box(all), K = scene.scale ?? Math.min((W - 2 * pad) / (B[2] - B[0] || 1), (H - 2 * pad) / (B[3] - B[1] || 1), scene.maxScale ?? 1.6);
  const [ox, oy] = scene.origin ?? [W / 2 - (K * (B[0] + B[2])) / 2, H / 2 - (K * (B[1] + B[3])) / 2];
  if (scene.scale && !scene.origin && (K * (B[2] - B[0]) > W || K * (B[3] - B[1]) > H)) warn(`the drawing is ${f(K * (B[2] - B[0]))}×${f(K * (B[3] - B[1]))} px, larger than its ${W}×${H} frame`);
  const S = ([x, y]: Vec) => [ox + K * x, oy + K * y], P = (p: Vec) => S(P0(p));

  // 3. ids and keyframes
  let hash = 5381; for (const c of JSON.stringify(scene)) hash = ((hash * 33) ^ c.charCodeAt(0)) >>> 0;
  const id = `iso${hash.toString(36)}`, defs: string[] = [], css: string[] = []; let n = 0;
  const animate = (o: Moving, inner: string, toPx: (k: Place) => Vec): string => {
    // two poses and no clock: `pose` is where it rests, and the drawing itself is where it goes, by pointer or by scroll
    if (o.pose) {
      const c = `${id}-m${n++}`, k: Place = { x: 0, y: 0, z: 0, o: 1, sx: 1, sy: 1, turn: 0, ...o.pose }, [x, y] = toPx(k), rest = `transform:translate(${f(x)}px,${f(y)}px);opacity:${f(k.o)}`;
      if (scene.play === 'scroll') css.push(`@media (prefers-reduced-motion:no-preference){@supports (animation-timeline:view()){@keyframes ${c}{from{${rest}}}.${c}{animation:${c} linear both;animation-timeline:--${id};animation-range:cover 25% cover 60%}}}`);
      else css.push(`.${c}{${rest}}#${id}[data-open] .${c}{transform:none;opacity:1}`, `@media (prefers-reduced-motion:no-preference){.${c}{transition:transform .7s cubic-bezier(.6,0,.2,1),opacity .3s}}`);
      return `<g class="${c}">${inner}</g>`;
    }
    if (!o.keys) return inner;
    if (o.keys.some((k) => k[0] < 0 || k[0] > 1)) fail(`${o.name ?? o.type}: key times run from 0 to 1`);
    const c = `${id}-m${n++}`, scales = o.keys.some((k) => 'sx' in k[1] || 'sy' in k[1]), turns = o.keys.some((k) => 'turn' in k[1]);
    const decl = (k: Place) => { const [x, y] = toPx(k); return `transform:translate(${f(x)}px,${f(y)}px)${turns ? ` rotate(${f(k.turn)}deg)` : ''}${scales ? ` scale(${f(k.sx)},${f(k.sy)})` : ''};opacity:${f(k.o)}`; };
    const ts = [...new Set([0, ...o.keys.map((k) => k[0]), 1])].sort((a, b) => a - b), a0 = decl(at(o.keys, 0)), a1 = decl(at(o.keys, 1)), whole = (d: string) => d.replace(/rotate\((-?[\d.]+)deg\)/, (_, q) => `rotate(${((+q % 360) + 360) % 360})`); // a full turn ends where it began
    if (!o.seamless && whole(a0) !== whole(a1) && at(o.keys, 0).o > 0.01 && at(o.keys, 1).o > 0.01) warn(`${o.name ?? o.type}: the loop jumps, its last key differs from its first`);
    css.push(`.${c}{${decl(at(o.keys, stillAt(o)))}${turns ? ';transform-box:fill-box;transform-origin:50% 50%' : scales ? ';transform-box:fill-box;transform-origin:0 100%' : ''}}`,
      `@keyframes ${c}{${ts.map((t) => `${f(t * 100)}%{${decl(at(o.keys!, t))}}`).join('')}}`,
      `@media (prefers-reduced-motion:no-preference){.${c}{animation:${c} ${T}s ${o.linear ? 'linear' : 'cubic-bezier(.6,0,.2,1)'} ${f(((o.delay ?? 0) - Math.ceil(o.delay ?? 0)) * T)}s infinite}}`);
    return `<g class="${c}">${inner}</g>`;
  };

  // 4. marks: the same vocabulary on a face of a solid and on a card
  const color = (c?: string, d = 'ink') => (c == null || c in COLORS ? `var(--_${COLORS[c ?? d]})` : (fail(`unknown color "${c}": use ${Object.keys(COLORS).join(', ')}`), 'none'));
  const accented = new Set<string>();
  const marks = (list: Mark[] | undefined, [w, h]: Vec, owner: string, base?: string): string => (list ?? []).map((m, i) => {
    const x = m.at?.[0] ?? 0, y = m.at?.[1] ?? 0, who = `${owner} mark ${i} (${m.type})`, c = color(m.color, base), sw = f(m.weight ?? 1.25);
    if (m.color === 'accent') accented.add(owner.split(/[[.]/)[0]);
    let s = '', bx = [x, y, x, y];
    if (m.type === 'text') {
      const fs = m.fontSize ?? 8, tw = textW(m.text, fs, m.mono), l = m.anchor === 'middle' ? x - tw / 2 : m.anchor === 'end' ? x - tw : x;
      bx = [l, y - fs * 0.75, l + tw, y + fs * 0.2];
      if (fs * K < 8 && !m.fine) warn(`${who}: "${m.text}" is ${f(fs * K)} px, under 8 px at ${W}×${H}`);
      s = `<text x="${f(x)}" y="${f(y)}" font-size="${+fs.toFixed(4)}" fill="${c}"${m.bold ? ' font-weight="600"' : ''}${m.mono ? ' class="il-mono"' : ''}${m.anchor ? ` text-anchor="${m.anchor}"` : ''}>${esc(m.text)}</text>`;
    } else if (m.type === 'icon') {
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
      const fs = m.fontSize ?? 12, tw = textW(m.text, fs) + fs * 1.3, th = fs * 1.75; bx = [x, y, x + tw, y + th];
      const on = m.color === 'accent'; s = `<rect x="${f(x)}" y="${f(y)}" width="${f(tw)}" height="${f(th)}" rx="4" fill="var(--_${on ? 'soft' : 'front'})" stroke="var(--_${on ? 'accent' : 'line'})" stroke-opacity="${on ? 0.35 : 1}"/><text x="${f(x + tw / 2)}" y="${f(y + th / 2 + fs * 0.35)}" font-size="${f(fs)}" font-weight="500" text-anchor="middle" fill="${m.color ? c : 'var(--_muted)'}">${esc(m.text)}</text>`;
    } else if (m.type === 'avatar') { // a round badge: initials or an icon
      const d = m.size ?? 28; bx = [x, y, x + d, y + d]; const on = m.color === 'accent';
      s = `<circle cx="${f(x + d / 2)}" cy="${f(y + d / 2)}" r="${f(d / 2)}" fill="var(--_${on ? 'accent' : 'top'})" stroke="var(--_${on ? 'accent' : 'line'})"/>` + (m.icon ? `<path transform="translate(${f(x + d * 0.22)} ${f(y + d * 0.22)}) scale(${f((d * 0.56) / 24)})" d="${ICONS[m.icon] ?? (fail(`${who}: no icon "${m.icon}"`), '')}" stroke="var(--_${on ? 'on' : 'muted'})" stroke-width="1.5" class="il-s"/>` : `<text x="${f(x + d / 2)}" y="${f(y + d / 2 + d * 0.13)}" font-size="${f(d * 0.38)}" font-weight="600" text-anchor="middle" fill="var(--_${on ? 'on' : 'muted'})">${esc(m.text ?? '')}</text>`);
    } else if (m.type === 'dot') {
      const r = m.r ?? 2; bx = [x - r, y - r, x + r, y + r]; s = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}"/>`;
    } else if (m.type === 'line') {
      bx = box(m.points); s = `<path d="${poly(m.points, false)}" fill="none" stroke="${c}" stroke-width="${sw}"${m.dashed ? ' stroke-dasharray="3 3"' : ''} class="il-s"/>`;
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
    if (m.light) { const c = `${id}-m${n++}`; css.push(`.${c}{opacity:clamp(.15,calc(var(--_level,.6)*${m.light[1]} - ${m.light[0]}),1);transition:opacity .12s}`); return `<g class="${c}">${s}</g>`; }
    return animate({ ...m, name: who }, s, (k) => [k.x, k.y]);
  }).join('');

  // 5. solids
  const vars = (t?: string) => (t === 'accent' ? ['soft', 'soft', 'soft'] : t === 'ink' ? ['dark', 'dark2', 'dark2'] : ['top', 'front', 'side']);
  const solid = (o: Item) => {
    const [w, d, h] = o.size, [x, y, z = 0] = o.at ?? [0, 0, 0], a3 = AX[o.axis ?? 'z'], [far, nearEnd] = ends(o, K), acc = o.tone === 'accent';
    const top = nearEnd.map(P), body = hull([...top, ...far.map(P)]), level = o.line ?? 'strong';
    if (!LINES.includes(level)) fail(`${o.name}: unknown line "${level}"`);
    // two weights of grey: the outline is dark, the edges inside it pale
    const edge = acc ? 'accent' : o.tone === 'ink' ? (level === 'faint' ? 'line' : 'edge') : ({ strong: 'edge', soft: 'line', faint: 'faint' } as Record<string, string>)[level], inner = acc ? 'accent' : o.tone === 'ink' ? 'muted' : level === 'strong' ? 'line' : 'faint';
    const [tl, tb, tr, tf] = o.taper ?? [0, 0, 0, 0], near = P([x + w - tr, y + d - tf, z + h]), foot = P([x + w, y + d, z]), sharp = !((o.r ?? 0) > 0);
    const creases = (sharp ? poly([P([x + tl, y + d - tf, z + h]), near, P([x + w - tr, y + tb, z + h])], false) : poly(top)) + (sharp && h ? poly([near, foot], false) : '');
    if (o.type === 'ghost') return `<path d="${poly(body)}${creases}" fill="none" stroke="var(--_${acc ? 'accent' : 'edge'})" stroke-dasharray="3 3"/>`;
    if (acc) accented.add(o.name.split('[')[0]);
    // walls: every stretch of the outline that faces the viewer, toned by the axis it faces most
    const [ct, cf, cs] = vars(o.tone), tones = [cs, cf, ct], see = o.tone === 'glass' ? ' fill-opacity=".45"' : '', eye = [sa * cp, ca * cp, sp];
    const uv = [[1, 2], [0, 2], [0, 1]][a3], mid = [x + w / 2, y + d / 2, z + h / 2], runs: { tone: number; start: number; end: number }[] = [];
    for (let i = 0; i < nearEnd.length; i++) {
      const p = nearEnd[i], q = nearEnd[(i + 1) % nearEnd.length], e = [0, 1, 2].map((k) => q[k] - p[k]), nrm = [0, 0, 0];
      nrm[uv[0]] = e[uv[1]]; nrm[uv[1]] = -e[uv[0]];
      if (uv.reduce((t, k) => t + nrm[k] * ((p[k] + q[k]) / 2 - mid[k]), 0) < 0) for (const k of uv) nrm[k] *= -1;
      const facing = nrm.reduce((t, v, k) => t + v * eye[k], 0) > 1e-9 && Math.hypot(...e) > 1e-9, tone = facing ? (nrm[uv[0]] >= nrm[uv[1]] ? uv[0] : uv[1]) : -1, last = runs.at(-1);
      if (last?.tone === tone && last.end === i - 1) last.end = i; else runs.push({ tone, start: i, end: i });
    }
    const wallOf = ({ start, end }: { start: number; end: number }) => { const ix = Array.from({ length: end - start + 2 }, (_, k) => (start + k) % nearEnd.length); return poly([...ix.map((k) => P(nearEnd[k])), ...ix.reverse().map((k) => P(far[k]))]); };
    let s = `<path d="${poly(body)}" fill="var(--_${tones[a3 === 2 ? 1 : a3]})"${see}/>`;
    if (o.size[a3]) for (const r of runs) if (r.tone >= 0) { const dd = wallOf(r); s += `<path d="${dd}" fill="var(--_${tones[r.tone]})"${see}/>${acc && r.tone === 0 ? `<path d="${dd}" fill="url(#${id}-ra)"/>` : ''}`; }
    s += `<path d="${poly(top)}" fill="var(--_${tones[a3]})"${see}/>${h ? `<path d="${creases}" class="il-e" stroke="var(--_${inner})"${acc ? ' stroke-opacity=".45"' : ''}/>` : ''}<path d="${poly(body)}" class="il-e" stroke="var(--_${edge})"/>`;
    const face = (name: Face, size: Vec, o3: Vec, u: Vec, v: Vec) => {
      if (!o[name]) return '';
      const drawn = marks(o[name], size, `${o.name}.${name}`, o.tone === 'ink' ? 'muted' : 'ink'), a = P(o3), b = P(o3.map((q, i) => q + u[i])), c = P(o3.map((q, i) => q + v[i]));
      return `<g transform="matrix(${[b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1], a[0], a[1]].map((q) => +q.toFixed(4)).join(' ')})">${o.turns && name === 'top' ? `<g class="iso-turns"><rect width="${f(size[0])}" height="${f(size[1])}"/>${drawn}</g>` : drawn}</g>`;
    };
    return s + face('top', [w - tl - tr, d - tb - tf], [x + tl, y + tb, z + h], [1, 0, 0], [0, 1, 0]) + face('front', [w, h], [x, y + d, z + h], [1, 0, 0], [0, 0, -1]) + face('side', [d, h], [x + w, y + d, z + h], [0, -1, 0], [0, 0, -1]);
  };

  /** Only what is inside this volume shows: a part coming out of a slot, or up through a surface. */
  const clipped = (o: Item, inner: string) => {
    if (!o.clip) return inner;
    const c = `${id}-c${n++}`, [x, y, z = 0] = o.clip.at, [w, d, h] = o.clip.size;
    defs.push(`<clipPath id="${c}"><path d="${poly(hull([x, x + w].flatMap((a) => [y, y + d].flatMap((b) => [z, z + h].map((e) => P([a, b, e]))))))}"/></clipPath>`);
    return `<g clip-path="url(#${c})">${inner}</g>`;
  };

  // 6. draw order: a solid is in front when it is past another on x, y or z
  const pose = (o: Item) => { const k = o.keys ? at(o.keys, stillAt(o)) : { x: 0, y: 0, z: 0 }; return [k.x, k.y, k.z]; };
  const vol = (o: Item) => { const a = (o.at ?? [0, 0, 0]).map((v, i) => v + pose(o)[i]); return [a, a.map((v, i) => v + o.size[i])]; };
  type Solid = { o: Item; v: Vec[]; b: Vec; over: Set<Solid> };
  const world: Solid[] = items.filter((o) => isSolid(o) || o.type === 'wire').map((o) => {
    const p = pose(o), v = isSolid(o) ? vol(o) : [0, 1].map((m) => [0, 1, 2].map((i) => Math[m ? 'max' : 'min'](...o.points.map((q) => q[i] ?? 0)) + p[i]));
    const s = P0(p); return { o, v, b: box(extent(o).map((q) => [q[0] + s[0], q[1] + s[1]])), over: new Set() };
  });
  for (let i = 0; i < world.length; i++) for (let j = i + 1; j < world.length; j++) {
    const a = world[i], b = world[j], E = 1e-6;
    if (a.b[2] <= b.b[0] + E || b.b[2] <= a.b[0] + E || a.b[3] <= b.b[1] + E || b.b[3] <= a.b[1] + E) continue;
    const ab = [2, 0, 1].some((k) => a.v[0][k] >= b.v[1][k] - E), ba = [2, 0, 1].some((k) => b.v[0][k] >= a.v[1][k] - E);
    if (a.o.order != null || b.o.order != null) (((a.o.order ?? 0) > (b.o.order ?? 0)) ? a.over.add(b) : b.over.add(a));
    else if (ab && !ba) a.over.add(b); else if (ba && !ab) b.over.add(a);
    else if (ab && ba) { const near = (q: Solid) => q.v[0][0] * sa * cp + q.v[0][1] * ca * cp + q.v[0][2] * sp; near(a) >= near(b) ? a.over.add(b) : b.over.add(a); }
    else { if (a.o.type === 'slab' && b.o.type === 'slab' && !a.o.through && !b.o.through && !a.o.clip && !b.o.clip && [a, b].every((q) => !q.o.keys || at(q.o.keys, stillAt(q.o)).o > 0.05)) fail(`${a.o.name} and ${b.o.name} run through each other`); b.over.add(a); }
  }
  const order: Item[] = [], seen = new Map<Solid, number>();
  const visit = (q: Solid) => { if (seen.get(q)) return; seen.set(q, 1); for (const u of q.over) visit(u); order.push(q.o); };
  world.forEach(visit);

  // the order is fixed for the whole loop, so check it holds while things move
  const rank = new Map(order.map((o, i) => [o, i])), slabs = items.filter((o) => o.type === 'slab' && !o.through && !o.clip);
  const during = (o: Item, t: number) => {
    const k = o.keys ? at(o.keys, (((t - (o.delay ?? 0)) % 1) + 1) % 1) : { x: 0, y: 0, z: 0, o: 1 }, d = [k.x, k.y, k.z], s = P0(d);
    const lo = (o.at ?? [0, 0, 0]).map((q, u) => q + d[u]);
    return { lo, hi: lo.map((q, u) => q + o.size[u]), o: k.o, b: box(extent(o).map((q) => [q[0] + s[0], q[1] + s[1]])) };
  };
  for (let i = 0; i < slabs.length; i++) for (let j = i + 1; j < slabs.length; j++) {
    const [low, high] = [slabs[i], slabs[j]].sort((a, b) => rank.get(a)! - rank.get(b)!); if (!low.keys && !high.keys) continue;
    for (let q = 0; q < 24; q++) {
      const a = during(low, q / 24), b = during(high, q / 24), past = (p: { lo: Vec; hi: Vec }, r: { lo: Vec; hi: Vec }) => [0, 1, 2].some((u) => p.lo[u] >= r.hi[u] - 1e-6);
      if (a.o < 0.05 || b.o < 0.05 || a.b[2] <= b.b[0] || b.b[2] <= a.b[0] || a.b[3] <= b.b[1] || b.b[3] <= a.b[1] || past(b, a)) continue;
      warn(`${low.name} and ${high.name} ${past(a, b) ? 'are drawn in the wrong order' : 'run through each other'} at ${Math.round((q / 24) * 100)}% of the loop`); break;
    }
  }

  const wire = (o: Item) => {
    const p = o.points.map(P), r = (o.r ?? 5) * K, seg = [`M${f(p[0][0])} ${f(p[0][1])}`];
    for (let i = 1; i < p.length; i++) {
      if (i === p.length - 1) { seg.push(`L${f(p[i][0])} ${f(p[i][1])}`); break; }
      const to = (a: Vec, b: Vec) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.min(r, l / 2) / (l || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
      const a = to(p[i], p[i - 1]), b = to(p[i], p[i + 1]); seg.push(`L${f(a[0])} ${f(a[1])}Q${f(p[i][0])} ${f(p[i][1])} ${f(b[0])} ${f(b[1])}`);
    }
    const d = seg.join(''); let s = `<path d="${d}" class="il-e" stroke="var(--_${o.tone === 'accent' ? 'accent' : o.color ?? 'line'})"${o.dashed ? ' stroke-dasharray="1 4" stroke-linecap="round"' : ''}/>`;
    if (o.pulse) {
      const c = `${id}-p${n++}`, [t0, t1] = Array.isArray(o.pulse) ? o.pulse : [0, 0.5];
      css.push(`.${c}{opacity:0}@keyframes ${c}{0%,${f(t0 * 100)}%{stroke-dashoffset:14;opacity:1}${f(t1 * 100)}%,100%{stroke-dashoffset:-100;opacity:1}}`, `@media (prefers-reduced-motion:no-preference){.${c}{animation:${c} ${T}s linear ${f(((o.delay ?? 0) - Math.ceil(o.delay ?? 0)) * T)}s infinite}}`);
      s += `<path d="${d}" pathLength="100" stroke-linecap="round" stroke-dasharray="14 200" stroke-dashoffset="14" class="il-e ${c}" stroke="var(--_accent)" style="stroke-width:2.250"/>`;
    }
    return s;
  };
  const flat = (o: Item) => {
    const [x, y] = S(origin(o)), [w, h] = o.size, tag = o.type === 'tag', ink = o.tone === 'ink', acc = o.tone === 'accent';
    if (acc) accented.add(o.name.split('[')[0]);
    const r = o.r ?? (tag ? h / 2 : 7), fs = o.fontSize ?? 9; let s = '';
    if (tag && o.pin && o.offset && o.lead !== 'none') { const a = P(o.pin), e = o.lead === 'left' ? [x, y + (K * h) / 2] : o.lead === 'right' ? [x + K * w, y + (K * h) / 2] : [x + (K * w) / 2, y + (a[1] > y ? K * h : 0)]; s += `<path d="${poly([a, e], false)}" class="il-e" stroke="var(--_edge)"/><circle cx="${f(a[0])}" cy="${f(a[1])}" r="2" fill="var(--_edge)"/>`; }
    const fill = ink ? 'ink' : acc && tag ? 'accent' : 'top', on = ink ? 'page' : acc && tag ? 'onaccent' : 'ink';
    const inner: Mark[] | undefined = tag ? [...(o.icon ? [{ type: 'icon' as const, icon: o.icon, at: [fs * 0.8, h / 2 - fs * 0.6], size: fs * 1.2, color: on }] : []), { type: 'text', text: o.text ?? '', at: [fs * 0.9 + (o.icon ? fs * 1.6 : 0), h / 2 + fs * 0.35], fontSize: fs, bold: true, color: on }] : o.marks;
    let mask = '';
    if (o.fade) { const m = `${id}-f${n++}`, [x2, y2] = o.fade === 'bottom' ? [0, 1] : [1, 0]; mask = ` mask="url(#${m})"`; defs.push(`<linearGradient id="${m}g" x2="${x2}" y2="${y2}"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${m}" maskUnits="userSpaceOnUse" x="-2" y="-2" width="${f(w + 4)}" height="${f(h + 4)}"><rect x="-2" y="-2" width="${f(w + 4)}" height="${f(h + 4)}" fill="url(#${m}g)"/></mask>`); }
    return s + `<g transform="translate(${f(x)} ${f(y)}) scale(${+K.toFixed(4)})"><g${mask}>${o.flat ? '' : [[5, 0.02], [3, 0.03], [1.25, 0.05]].map(([y, q]) => `<rect y="${y}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" fill="#000" fill-opacity="${q}"/>`).join('')}<rect width="${f(w)}" height="${f(h)}" rx="${f(r)}"${o.tone === 'none' ? ' visibility="hidden"' : ''} fill="var(--_${fill})" ${ink || (acc && tag) ? '' : `stroke="var(--_${acc ? 'accent' : 'line'})" class="il-s"`}/>${marks(inner, [w, h], o.name, ink ? 'page' : 'ink')}</g></g>`;
  };
  // on the ground, under everything: a ruled shadow, and hairlines that carry the footprint's edges on and fade
  const ground = (o: Item) => {
    const [w, d] = o.size, [x, y, z = 0] = o.at ?? [0, 0, 0]; let s = '';
    if (o.shadow) { const l = shade(o), q = outline(o, K), far = q.map((p) => [p[0] + l, p[1] - l * 0.45, z]); s += `<path d="${poly(hull([...q, ...far].map(P)))}" fill="url(#${id}-r)"/>`; }
    if (o.guides) { const e = typeof o.guides === 'number' ? o.guides : 34;
      for (const [a, b] of [[[x - e, y + d, z], [x + w + e, y + d, z]], [[x + w, y - e, z], [x + w, y + d + e, z]]]) { const c = `${id}-g${n++}`, A = P(a), Z = P(b), k = e / (e * 2 + (a[1] === b[1] ? w : d)); defs.push(`<linearGradient id="${c}" gradientUnits="userSpaceOnUse" x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(Z[0])}" y2="${f(Z[1])}"><stop stop-color="var(--_edge)" stop-opacity="0"/><stop offset="${f(k)}" stop-color="var(--_edge)"/><stop offset="${f(1 - k)}" stop-color="var(--_edge)"/><stop offset="1" stop-color="var(--_edge)" stop-opacity="0"/></linearGradient>`); s += `<path d="${poly([A, Z], false)}" class="il-e" stroke="url(#${c})"/>`; } }
    return s;
  };
  /** Goes in by itself, under the pointer. What is below the surface is cut off, and the shape that feels the pointer stays put, or it would slip out from under it. */
  const sunk = (o: Item, inner: string) => {
    const c = `${id}-m${n++}`, k = `${id}-k${n++}`, [x, y] = shift(o, { x: 0, y: 0, z: 0, ...o.press }).map((v) => v * K), at = `transform:translate(${f(x)}px,${f(y)}px)`;
    const shape = hull(ends(o, K).flat().map(P)), mid = [0, 1].map((i) => shape.reduce((t, p) => t + p[i], 0) / shape.length), wide = shape.map((p) => { const l = Math.hypot(p[0] - mid[0], p[1] - mid[1]) || 1; return p.map((v, i) => v + (v - mid[i]) / l); });
    defs.push(`<clipPath id="${k}"><path d="${poly(wide)}"/></clipPath>`);
    css.push(`.${c}{pointer-events:none;transition:transform .22s cubic-bezier(.2,.8,.3,1)}`, ...(o.turns ? [`[data-pressed] .${c}{${at};transition-duration:.05s}`] : [`@media (hover:hover){.iso-key:hover .${c}{${at};transition-duration:.05s}}`, `.iso-key:active .${c}{${at};transition-duration:.05s}`]), `@media (prefers-reduced-motion:reduce){.${c}{transition:none}}`);
    return `<g class="${o.turns ? 'iso-dial' : 'iso-key'}" clip-path="url(#${k})"><g class="${c}">${inner}</g><path d="${poly(shape)}" class="iso-feel"/></g>`;
  };
  const layers: Layer[] = [], px = (o: Item) => (k: Place) => shift(o, k).map((v) => v * K), put = (o: Item, fn: (o: Item) => string) => { const s = clipped(o, animate(o, fn(o), px(o))); let g = o.o != null ? `<g opacity="${f(o.o)}">${s}</g>` : s; if (o.press && scene.play === 'touch') g = sunk(o, g); else if (o.press) { const c = `${id}-m${n++}`, [x, y] = shift(o, { x: 0, y: 0, z: 0, ...o.press }).map((v) => v * K); css.push(`.${c}{transition:transform .1s}[data-down] .${c}{transform:translate(${f(x)}px,${f(y)}px)}`); g = `<g data-press><g class="${c}">${g}</g></g>`; } layers.push({ o, kind: fn === ground ? 'ground' : fn === solid ? 'solid' : fn === wire ? 'wire' : 'card', inner: g.replace(/^<g data-press>(.*)<\/g>$/, '$1'), outline: fn === solid ? g.match(/ d="([^"]+)"/)![1] : null }); if (o.part) g = `<g data-part="${esc(o.part)}">${g}</g>`; if (o.tip) g = `<g data-tip="${esc(o.tip)}">${g}</g>`; return o.words ? `<g class="iso-words">${g}</g>` : g; }, cards = items.filter(isFlat);
  let body = [...items.filter((o) => o.shadow || o.guides).map((o) => put({ ...o, name: `${o.name} ground`, clip: null, keys: o.keys?.map(([t, k]) => [t, { ...k, z: 0 }]) }, ground)), ...cards.filter((o) => o.behind).map((o) => put(o, flat)), ...order.map((o) => put(o, o.type === 'wire' ? wire : solid)), ...cards.filter((o) => !o.behind).map((o) => put(o, flat))].join('\n');

  for (const side of [scene.fade ?? []].flat()) {
    const m = `${id}-v${n++}`, [x2, y2] = side === 'bottom' ? [0, 1] : [1, 0];
    defs.push(`<linearGradient id="${m}g" x2="${x2}" y2="${y2}"><stop offset=".74" stop-color="#fff"/><stop offset=".99" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${m}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#${m}g)"/></mask>`);
    body = `<g mask="url(#${m})">${body}</g>`;
  }

  const L = { ...LIGHT }, Dk = { ...DARK }, ac = accent ?? scene.accent;
  if (ac) { const [l, d] = Array.isArray(ac) ? ac : [ac, ac]; L.accent = l; Dk.accent = d; if (scene.onAccent) L.on = Dk.on = scene.onAccent; }
  const pal = (t: Record<string, string>) => Object.entries(t).map(([k, v]) => (k === 'accent' && scene.ownAccent ? `--_accent:${v}` : `--_${k}:var(--iso-${k},${v})`)).join(';'), sel = `#${id}`;
  const style = `${sel}{${pal(L)};font-family:var(--iso-font,ui-sans-serif,system-ui,sans-serif)}@media (prefers-color-scheme:dark){${sel}{${pal(Dk)}}}:is(.light,[data-theme=light]) ${sel}{${pal(L)}}:is(.dark,[data-theme=dark]) ${sel}{${pal(Dk)}}`
    + `${sel} .il-e{fill:none;stroke-width:1;stroke-linejoin:round}${sel} .il-s{vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-linejoin:round}${sel} .il-mono{font-family:var(--iso-mono,ui-monospace,monospace)}` + css.join('')
    + (scene.play === 'scroll' ? `${sel}{view-timeline:--${id} block}` : '')
    + (scene.play === 'live' ? `${sel}{outline:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent}${sel}:focus-visible{outline:1px solid var(--_accent);outline-offset:4px}${sel} [data-part][data-on]{--_edge:var(--_accent);--_line:var(--_accent);--_faint:var(--_accent)}${sel} [data-tip]{opacity:0;pointer-events:none;transition:opacity .15s}${sel} [data-tip][data-on]{opacity:1}@media (max-width:640px){${sel} [data-tip]{transform-box:fill-box;transform-origin:50% 100%;transform:scale(1.6)}}` : '');
  const touch = scene.play === 'touch' ? touchCss(sel, items.find((o) => o.turns)?.turns) : '';
  for (const [q, c] of [['r', 'line'], ['ra', 'accent']]) defs.push(`<pattern id="${id}-${q}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(${q === 'r' ? 60 : 0})"><path d="M.5 0V3" stroke="var(--_${c})" stroke-width=".7" opacity="${q === 'r' ? 0.9 : 0.4}"/></pattern>`);
  const svg = `<svg id="${id}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" fill="none" style="max-width:100%;height:auto"${scene.play === 'live' && items.some((o) => o.pose) ? ' data-opens' : ''} ${scene.label ? `role="img" aria-label="${esc(scene.label)}"` : 'aria-hidden="true"'}>\n<style>${style}${touch}</style>\n<defs>${defs.join('')}</defs>\n${background ? `<rect width="${W}" height="${H}" fill="var(--_page)"/>\n` : ''}${body}\n</svg>\n`;
  if (/NaN|undefined/.test(svg)) fail('a number is missing somewhere: the SVG holds NaN or undefined');
  return { svg, issues, id, scale: K, origin: [ox, oy], bounds: B, layers, css, defs, pal: [pal(L), pal(Dk)], frame: [W, H], label: esc(scene.label ?? '') };
}
