#!/usr/bin/env node
/**
 *   node curve.ts watch.curve.ts                      check it, and write the component
 *   node curve.ts watch.curve.ts -o Watch.tsx         or somewhere else: .tsx, .jsx or .svg
 *   node curve.ts watch.curve.ts --preview p.html     a page to look at: light, dark, and every number with its source
 * Prints every problem it finds. Exits 1 on an error, and writes nothing.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, resolve } from 'node:path';
import { type Curve, type P2, type P3, place, type Solid } from '../templates/curve.ts';
import { componentName } from './figure.ts';
import { outOf, started } from './home.ts';
import { allowed, onlyShapes, SHUT } from './allowed.ts';
import { load, missingTypes, typesOf } from './load.ts';
import { pascal } from './parts.ts';
import { camera, paint as paintAll } from './solid.ts';

type Issue = { level: 'error' | 'warn'; m: string };
type Shape = { d: string; fill?: string; line?: string };
const plus = (a: P3, b: P3, k = 1): P3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
type Drawn = { name: string; key: string; shapes: Shape[]; box: [x: number, y: number, x2: number, y2: number]; press?: { move: P2; room: string; feel: string } };
const STATUS = ['official', 'reported', 'given', 'estimated'], NEAR = 0.051, SIZE = 640, PAD = 12;
const show = (n: number) => String(+n.toFixed(2));
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (s: string) => pascal(s).replace(/(?<=[a-z0-9])(?=[A-Z])/g, '-').toLowerCase();

/** The figure's colors. A site can set each one, as `--iso-…`. */
const COLORS: Record<string, [light: string, dark: string]> = {
  ink: ['#1c1e22', '#f2f2f3'], muted: ['#70747e', '#9a9ea8'], edge: ['#878b96', '#7c808b'], line: ['#c9cbd3', '#454852'], faint: ['#e3e4e9', '#2c2e35'], page: ['#fcfcfd', '#0c0d0f'],
  top: ['#fefefe', '#212329'], front: ['#f5f5f8', '#191b1f'], side: ['#e7e8ed', '#121317'], accent: ['#f05a28', '#ff7a45'], soft: ['color-mix(in srgb,var(--_accent) 11%,var(--_top))', 'color-mix(in srgb,var(--_accent) 15%,var(--_top))'],
  hole: ['#0e0f11', '#050506'], dark: ['#15171a', '#0d0e10'],
};
const colorsOf = (f: Curve): typeof COLORS => ({ ...COLORS, ...(f.accent ? { accent: f.accent } : {}), ...f.colors });

// — drawing —

const line = (pts: P2[], close = 'Z') => { const out: string[] = []; for (const [x, y] of pts) { const s = `${show(x)} ${show(y)}`; if (out.at(-1) !== s) out.push(s); } return `M${out.join('L')}${close}`; };
/** The outline around points. */
function around(points: P2[]): P2[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: P2[]) => { const h: P2[] = []; for (const q of list) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (q[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (q[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(q); } return h.slice(0, -1); };
  return [...half(p), ...half(p.reverse())];
}
const DOWN: Record<string, 0 | 1 | 2> = { x: 0, y: 1, z: 2 };
/** The same line with no more points than it needs. */
function lean(pts: P2[], most = 0.05): P2[] {
  if (pts.length < 3) return pts; const keep = new Uint8Array(pts.length), todo: P2[] = [[0, pts.length - 1]]; keep[0] = keep[pts.length - 1] = 1;
  while (todo.length) { const [i, j] = todo.pop()!, [a, b] = [pts[i], pts[j]], size = Math.hypot(b[0] - a[0], b[1] - a[1]); let [far, at] = [most, -1]; for (let k = i + 1; k < j; k++) { const [x, y] = pts[k], d = size < 1e-6 ? Math.hypot(x - a[0], y - a[1]) : Math.abs((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / size; if (d > far) [far, at] = [d, k]; } if (at > 0) { keep[at] = 1; todo.push([i, at], [at, j]); } }
  return pts.filter((_, i) => keep[i]);
}
const sizeOf = (f: Curve, k: string) => { const q = f.facts[k], n = f.unit === 'in' ? `${+(q.value / 25.4).toFixed(2)} in` : `${show(q.value)} mm`; return `${q.status === 'estimated' ? '≈ ' : ''}${n}`; };
const pointsOf = (s: Solid): P3[] => (s.type === 'skin' ? s.rings.flat() : s.type === 'strip' ? s.rows.flatMap((r) => [-1, 1].flatMap((x) => [r.outer, r.outer - r.thick].map((o) => place([[r.at[0] + r.out[0] * o, r.at[1] + r.out[1] * o]], x * r.half, s.axis)[0]))) : s.points);
type Text = { at: P2; say: string; anchor: 'start' | 'middle' | 'end'; accent?: boolean };
type Page = { width: number; height: number; parts: Drawn[]; labels: { lines: P2[][]; dots: P2[]; texts: Text[] }; issues: string[]; wrong(): { share: number; lines: number; names: string[] } };
const FONT = 13, textW = (s: string) => s.length * FONT * 0.56, known = new WeakMap<Curve, Page>();

/** Everything in it, on the page: shapes from the back to the front, for each part. */
export function drawCurve(f: Curve): Page {
  const before = known.get(f); if (before) return before;
  const all = f.parts.flatMap((p) => p.solids.flatMap(pointsOf)), size = Math.max(...[0, 1, 2].map((k) => all.reduce((m, p) => Math.max(m, p[k]), -Infinity) - all.reduce((m, p) => Math.min(m, p[k]), Infinity)));
  const cam = camera(f.view, size), { pieces, issues, nearest, wrong } = paintAll(f.parts, cam, size);
  const every = pieces.flatMap((p) => p.shapes.flatMap((s) => s.lines.flatMap((l) => l.pts))), least = (k: 0 | 1) => every.reduce((m, p) => Math.min(m, p[k]), Infinity), most = (k: 0 | 1) => every.reduce((m, p) => Math.max(m, p[k]), -Infinity);
  const [x0, y0, x1, y1] = [least(0), least(1), most(0), most(1)], scale = (SIZE - 2 * PAD) / Math.max(x1 - x0, y1 - y0);
  // words stand beside it, each across from what it names, and none on another
  /** A size with no place of its own goes just outside the drawing: beside it when it runs up, and under it when it runs across. */
  const clear = (a: P2, b: P2, side?: string): { at: P2[]; from: P2[]; way: P2 } => {
    const k = Math.abs(b[1] - a[1]) >= Math.abs(b[0] - a[0]) * 1.2 ? 1 : 0, to = k ? ((side ?? ((a[0] + b[0]) / 2 < wide / 2 ? 'left' : 'right')) === 'left' ? -1 : 1) : side === 'above' ? -1 : 1, on = (n: number) => a[1 - k] + ((b[1 - k] - a[1 - k]) * (n - a[k])) / (b[k] - a[k] || 1), low = Math.min(a[k], b[k]), high = Math.max(a[k], b[k]);
    let off = 0; const out = [a[1 - k], b[1 - k]];
    for (const p of pieces) for (const s of p.shapes) for (const { pts } of s.lines) pts.forEach((q, i) => {
      const [e, d] = [first(q), first(pts[(i + 1) % pts.length])]; if (e[k] >= low && e[k] <= high) off = Math.max(off, (e[1 - k] - on(e[k])) * to);
      [a, b].forEach((end, m) => { if ((e[k] <= end[k]) === (d[k] <= end[k])) return; const n = e[1 - k] + ((d[1 - k] - e[1 - k]) * (end[k] - e[k])) / (d[k] - e[k]); if ((n - out[m]) * to > 0) out[m] = n; off = Math.max(off, (n - end[1 - k]) * to); });
    });
    const place2 = (n: number, m: number): P2 => (k ? [n, [a, b][m][1]] : [[a, b][m][0], n]);
    return { at: [a, b].map((p, m) => place2(p[1 - k] + (off + 18) * to, m)), from: out.map((n, m) => place2(n + 4 * to, m)), way: k ? [to, 0] : [0, to] };
  };
  const first = ([x, y]: P2): P2 => [(x - x0) * scale + PAD, (y - y0) * scale + PAD], [wide, high] = [(x1 - x0) * scale + 2 * PAD, (y1 - y0) * scale + 2 * PAD], lines: P2[][] = [], dots: P2[] = [], texts: Text[] = [], names = (f.labels ?? []).flatMap((l) => ('say' in l ? [{ ...l, to: first(cam.flat(l.at)) }] : []));
  for (const l of names) if (nearest(l.at) > cam.depth(l.at) + size * 0.1) issues.push(`label "${l.say}" points at something that is out of sight`);
  for (const l of f.labels ?? []) if (!('say' in l) && f.facts[l.fact]) {
    let [a, b] = [l.from, l.to].map((p) => first(cam.flat(p))), [c, d] = [l.from, l.to].map((p) => first(cam.flat(plus(p, l.off ?? [0, 0, 0])))), way: P2;
    if (l.off) { const out: P2 = [(c[0] + d[0] - a[0] - b[0]) / 2, (c[1] + d[1] - a[1] - b[1]) / 2], s = Math.hypot(...out); way = s < 1 ? [0, -1] : [out[0] / s, out[1] / s]; }
    else { const own = clear(a, b, l.side); [a, b] = own.from; [c, d] = own.at; way = own.way; }
    const say = sizeOf(f, l.fact), mid: P2 = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2], across = Math.abs(way[0]) < 0.35, slope = across ? Math.min(1, Math.abs((d[1] - c[1]) / (d[0] - c[0] || 1))) : 0;
    if (Math.hypot(c[0] - a[0], c[1] - a[1]) > 1) lines.push([a, [c[0] + way[0] * 5, c[1] + way[1] * 5]], [b, [d[0] + way[0] * 5, d[1] + way[1] * 5]]); lines.push([c, d]);
    // under a line that slants, the words go down until they are clear of it
    texts.push({ at: [mid[0] + way[0] * 9, mid[1] + way[1] * (9 + (slope * textW(say)) / 2) + FONT * (0.35 + way[1] * 0.45)], say, anchor: across ? 'middle' : way[0] > 0 ? 'start' : 'end' });
  }
  const span = (t: Text): [number, number, number, number] => { const w = textW(t.say), x = t.anchor === 'start' ? t.at[0] : t.anchor === 'end' ? t.at[0] - w : t.at[0] - w / 2; return [x, t.at[1] - FONT, x + w, t.at[1] + 4]; }, sizes = texts.map(span), edge = [Math.min(0, ...sizes.map((q) => q[0]), ...lines.flat().map((q) => q[0])), Math.max(wide, ...sizes.map((q) => q[2]), ...lines.flat().map((q) => q[0]))];
  for (const side of ['left', 'right'] as const) {
    const here = names.filter((l) => (l.side ?? (l.to[0] < wide / 2 ? 'left' : 'right')) === side).sort((a, b) => a.to[1] - b.to[1]), gap = 24, ys = here.map((l) => l.to[1]);
    for (let k = 0; k < 60; k++) for (let i = 1; i < ys.length; i++) { const need = gap - (ys[i] - ys[i - 1]); if (need > 0) { ys[i - 1] -= need / 2; ys[i] += need / 2; } }
    // nor through a number
    for (let i = 0; i < ys.length; i++) for (const q of sizes) if (ys[i] > q[1] - 5 && ys[i] < q[3] + 5 && (side === 'left' ? q[0] < wide / 2 : q[2] > wide / 2)) ys[i] = ys[i] < (q[1] + q[3]) / 2 ? q[1] - 5 : q[3] + 5;
    here.forEach((l, i) => { const x = side === 'left' ? edge[0] - 14 : edge[1] + 14; dots.push(l.to); lines.push([l.to, [side === 'left' ? Math.min(l.to[0], 6) : Math.max(l.to[0], wide - 6), ys[i]], [x, ys[i]]]); texts.push({ at: [x + (side === 'left' ? -6 : 6), ys[i] + FONT * 0.35], say: l.say, anchor: side === 'left' ? 'end' : 'start' }); });
  }
  const wordsAt = texts.map(span), ends = [...lines.flat(), ...dots];
  wordsAt.forEach((p, i) => wordsAt.slice(i + 1).forEach((q, j) => { if (p[0] < q[2] && q[0] < p[2] && p[1] < q[3] && q[1] < p[3]) issues.push(`the words "${texts[i].say}" and "${texts[i + 1 + j].say}" are on each other: give one another \`side\` or \`off\``); }));
  const L = Math.min(0, ...ends.map((p) => p[0] - 4), ...wordsAt.map((w) => w[0] - 6)), T = Math.min(0, ...ends.map((p) => p[1] - 4), ...wordsAt.map((w) => w[1] - 6)), R = Math.max(wide, ...ends.map((p) => p[0] + 4), ...wordsAt.map((w) => w[2] + 6)), B = Math.max(high, ...ends.map((p) => p[1] + 4), ...wordsAt.map((w) => w[3] + 6));
  const shift = ([x, y]: P2): P2 => [x - L, y - T], page = (p: P2) => shift(first(p)), turns = f.parts.map((): number[] => []); pieces.forEach((p, i) => { const l = turns[p.part]; if (pieces[i - 1]?.part !== p.part) l.push(i); });
  // a part that goes round another one is drawn in turns: the last one, in front, has its name
  const parts = pieces.flatMap((first3, i): Drawn[] => {
    if (pieces[i - 1]?.part === first3.part) return []; const p = f.parts[first3.part], nth = turns[first3.part].length - 1 - turns[first3.part].indexOf(i), name = nth ? `${p.name} behind${nth > 1 ? ` ${nth}` : ''}` : p.name, shapes: Shape[] = []; let end = i; while (pieces[end]?.part === first3.part) end++;
    const own = pieces.slice(i, end), pts = own.flatMap((q) => q.shapes.flatMap((s) => s.lines.flatMap((l) => l.pts.map(page))));
    for (const q of own) for (const s of q.shapes) { const d = s.lines.map((l) => line(lean(l.pts.map(page)), l.open ? '' : 'Z')).filter((t) => t.includes('L')).join(''); if (d) shapes.push({ d, ...(s.fill ? { fill: s.fill } : {}), ...(s.line ? { line: s.line } : {}) }); }
    const out: Drawn = { name, key: slug(name), shapes, box: pts.reduce<Drawn['box']>(([a, b, c, d], [x, y]) => [Math.min(a, x), Math.min(b, y), Math.max(c, x), Math.max(d, y)], [Infinity, Infinity, -Infinity, -Infinity]) };
    if (p.press && turns[first3.part].length > 1) issues.push(`${p.name} goes round something else, so it can't be pressed as one`);
    else if (p.press) {
      // it is seen only where it stood, and further out: so it goes into what is behind it, and not over it
      const solid = p.solids.flatMap((s) => (s.type === 'patch' ? [] : pointsOf(s))), far = Math.hypot(...p.press), mid = page(cam.flat(solid[0])), moved = page(cam.flat(plus(solid[0], p.press)));
      const room = around([...solid, ...solid.map((q) => plus(q, p.press!, -1 / far))].map((q) => page(cam.flat(q))).flatMap(([x, y]) => [0, 1, 2, 3, 4, 5, 6, 7].map((k): P2 => [x + 0.7 * Math.cos((k * Math.PI) / 4), y + 0.7 * Math.sin((k * Math.PI) / 4)])));
      out.press = { move: [moved[0] - mid[0], moved[1] - mid[1]], room: line(room), feel: line(around(solid.map((q) => page(cam.flat(q))))) };
    }
    return [out];
  });
  f.parts.forEach((p, i) => { if (!turns[i].length) issues.push(`${p.name} can't be seen from here`); });
  const made: Page = { width: Math.ceil(R - L), height: Math.ceil(B - T), parts, labels: { lines: lines.map((l) => l.map(shift)), dots: dots.map(shift), texts: texts.map((t) => ({ ...t, at: shift(t.at) })) }, issues, wrong };
  known.set(f, made); return made;
}

const paint = ({ fill, line: l }: Shape, cls: string) => `${fill ? ` fill="var(--_${fill})"` : ''}${l ? ` ${cls}="il-e" stroke="var(--_${l})"` : ''}`;
/** Its styles. `self` picks the figure. */
export function cssOf(f: Curve, self: string, drawn = drawCurve(f)) {
  const each = `:is(${self},${self} [data-part])`, used = new Set([...drawn.parts.flatMap((p) => p.shapes.flatMap((s) => [s.fill, s.line])), ...(drawn.labels.texts.length ? ['ink', 'muted'] : [])]), all = colorsOf(f);
  for (const c of [...used]) for (const [, name] of (all[c ?? ''] ?? []).join().matchAll(/var\(--_([\w-]+)\)/g)) used.add(name);
  const vars = (k: 0 | 1) => Object.entries(all).filter(([c]) => used.has(c)).map(([c, v]) => `--_${c}:var(--iso-${c},${v[k]})`).join(';');
  const press = drawn.parts.filter((p) => p.press).flatMap(({ key, press }) => { const at = `${self} [data-part=${key}] .iso-key`, to = `.iso-press{transform:translate(${press!.move.map((n) => `${show(n)}px`).join()});transition-duration:.05s}`; return [`@media (hover:hover){${at}:hover ${to}}`, `${at}:active ${to}`]; });
  return [`${each}{${vars(0)}}`, `@media (prefers-color-scheme:dark){${each}{${vars(1)}}}`, `:is(.light,[data-theme=light]) ${each}{${vars(0)}}`, `:is(.dark,[data-theme=dark]) ${each}{${vars(1)}}`,
    `${self} .il-e{stroke-width:1;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}`,
    ...(drawn.labels.texts.length ? [`${self} .iso-words{font:500 ${FONT}px var(--iso-font,ui-sans-serif,system-ui,sans-serif)}`] : []),
    ...(press.length ? [`${self} .iso-feel{fill:none;pointer-events:all}`, `${self} .iso-key{-webkit-tap-highlight-color:transparent}`, `${self} .iso-press{pointer-events:none;transition:transform .22s cubic-bezier(.2,.8,.3,1)}`, ...press, `@media (prefers-reduced-motion:reduce){${self} .iso-press{transition:none}}`] : [])].join('\n');
}
/** The words, and the lines from them. */
const words = ({ lines, dots, texts }: Page['labels'], cls: string, say: (s: string) => string, pad = '') => [
  `<path d="${lines.map((l) => line(l, '')).join('')}" ${cls}="il-e" stroke="var(--_muted)"${pad ? ' ' : ''}/>`,
  ...dots.map(([x, y]) => `<circle cx="${show(x)}" cy="${show(y)}" r="2" fill="var(--_ink)"${pad ? ' ' : ''}/>`),
  ...texts.map((t) => `<text x="${show(t.at[0])}" y="${show(t.at[1])}" ${cls === 'class' ? 'text-anchor' : 'textAnchor'}="${t.anchor}" fill="var(--_ink)">${say(t.say)}</text>`),
].map((l) => pad + l).join(pad ? '\n' : '');
/** The whole drawing as text. `id` keeps two on one page apart. */
export function svgOf(f: Curve, id = 'iso') {
  const d = drawCurve(f), file = slug(f.name), draw = (p: Drawn) => p.shapes.map((s) => `<path d="${s.d}"${paint(s, 'class')}/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" data-figure="${file}" viewBox="0 0 ${d.width} ${d.height}" fill="none" role="img" aria-label="Drawing of ${esc(f.name)}"><style>${cssOf(f, `[data-figure=${file}]`, d)}</style>${d.parts.map((p) => `<g data-part="${p.key}">${p.press ? `<clipPath id="${id}-${p.key}"><path d="${p.press.room}"/></clipPath><g class="iso-key" clip-path="url(#${id}-${p.key})"><g class="iso-press">${draw(p)}</g><path d="${p.press.feel}" class="iso-feel"/></g>` : draw(p)}</g>`).join('')}${d.labels.texts.length ? `<g data-part="labels" class="iso-words">${words(d.labels, 'class', esc)}</g>` : ''}</svg>`;
}

/** Everything that is wrong with it, in words that say what to do. */
export function check(f: Curve): Issue[] {
  const issues: Issue[] = [], fail = (m: string) => issues.push({ level: 'error', m }), warn = (m: string) => issues.push({ level: 'warn', m });
  const { name, view, parts = [], facts = {}, colors = {}, accent } = f;
  if (!name) fail('it has no name');
  if (!view || ![view.yaw, view.pitch, view.far === 'flat' ? 0 : view.far ?? 0].every(Number.isFinite) || Math.abs(view.pitch) > 85) fail('view needs a yaw and a pitch, in degrees. The pitch is between -85 and 85. `far` is in mm, or "flat"');
  if (!parts.length) fail('it has no parts');
  for (const [k, v] of Object.entries({ ...colors, ...(accent ? { accent } : {}) })) if (!/^[a-z][a-z0-9-]*$/.test(k) || !Array.isArray(v) || v.length !== 2 || !v.every((c) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c))) fail(`color "${k}" is two hex colors, [light, dark], and its name is small letters`);
  if (issues.length) return issues;

  for (const [k, q] of Object.entries(facts)) {
    if (!(q.value > 0)) fail(`fact "${k}" has no value in mm`);
    if (!STATUS.includes(q.status)) fail(`fact "${k}" needs a status: ${STATUS.join(', ')}`);
    else if (['official', 'reported'].includes(q.status) && !/^https?:\/\//.test(q.source ?? '')) fail(`fact "${k}" is ${q.status}, so it needs the URL it came from`);
    else if (q.source && !/^https?:\/\//.test(q.source)) fail(`fact "${k}": its source is a URL that starts with https://`);
    else if (q.status === 'estimated' && !q.why) fail(`fact "${k}" is estimated: say how in "why"`);
  }
  const known = colorsOf(f), keys = new Set<string>(); let count = 0, sized = 0, reach = 0, marked = false;
  for (const p of parts) {
    const key = slug(p.name ?? ''); if (!key) fail('every part needs a name'); else if (key === 'root' || key === 'labels' || keys.has(key)) fail(`"${p.name}" is a name that is taken: give the part another one`); keys.add(key);
    if (!p.solids?.length) { fail(`${p.name}: it has no solids`); continue; }
    if (p.press && (p.press.length !== 3 || !p.press.every(Number.isFinite) || !p.press.some(Boolean) || !p.solids.some((s) => s.type !== 'patch'))) fail(`${p.name}.press is how far it goes in along x, y and z, for a part with a solid in it`);
    for (const [i, s] of p.solids.entries()) {
      const who = `${p.name}[${i}]`; count++;
      if (!['skin', 'hull', 'patch', 'strip'].includes(s.type)) { fail(`${who}: type is skin, hull, patch or strip`); continue; }
      if (Array.isArray(s.fill) && s.fill.length !== 3) fail(`${who}: fill is one color, or three: top, front and side`);
      for (const c of [s.fill, s.line, ...(s.type === 'strip' ? [s.inside, s.rim] : [])].flat()) { if (c && !Object.hasOwn(known, c)) fail(`${who}: there is no color "${c}". Add it under "colors", or use one of ${Object.keys(COLORS).join(', ')}`); if (c === 'accent') marked = true; }
      if (!s.fill && !s.line) fail(`${who} has no fill and no line, so it can't be seen`);
      const list = s.type === 'strip' ? s.rows : s.type === 'skin' ? s.rings : s.points, few = s.type === 'hull' ? 4 : s.type === 'patch' && !s.open ? 3 : 2;
      if (!Array.isArray(list) || list.length < few) { fail(`${who}: it needs ${few} ${s.type === 'strip' ? 'rows' : s.type === 'skin' ? 'rings' : 'points'} or more`); continue; }
      if (s.type === 'skin' && s.rings.some((r) => r.length < 3 || r.length !== s.rings[0].length)) { fail(`${who}: every ring needs as many points as the others, and three or more`); continue; }
      const pts = pointsOf(s); if (!pts.every((q) => q.length === 3 && q.every(Number.isFinite))) { fail(`${who}: a number is missing in its points`); continue; }
      if (pts.length > 40000) { fail(`${who}: it has ${pts.length} points, and 40000 is plenty`); continue; }
      const sizes = [0, 1, 2].map((k) => pts.reduce((m, q) => Math.max(m, q[k]), -Infinity) - pts.reduce((m, q) => Math.min(m, q[k]), Infinity));
      if (s.type === 'hull' && Math.min(...sizes) < 1e-4) fail(`${who} is flat: make it a patch, or give it some depth`);
      if (s.type !== 'patch') reach = pts.reduce((m, q) => Math.max(m, Math.hypot(...q)), reach);
      if (s.type === 'strip' && s.rows.some((r) => !(r.half >= 0) || !(r.thick > 0) || !Number.isFinite(r.outer))) fail(`${who}: a strap is thicker than 0, and its width isn't below 0`);
      if (s.type === 'hull' || s.type === 'skin') for (const [axis, k] of Object.entries(s.facts ?? {})) {
        const size = sizes[DOWN[axis]]; sized++;
        if (!facts[k]) fail(`${who} points at fact "${k}", which does not exist`); else if (Math.abs(size - facts[k].value) > NEAR) fail(`${who}: along ${axis} it is drawn ${show(size)} mm, but fact "${k}" says ${show(facts[k].value)} mm`);
      }
    }
  }
  if (typeof view.far === 'number' && view.far < 2.5 * reach) fail(`view.far is ${show(view.far)} mm, which is almost inside of it: at least ${Math.ceil(2.5 * reach)}. Leave it out for one that suits its size`);
  for (const [i, l] of (f.labels ?? []).entries()) {
    if ('say' in l ? !l.say || !l.at?.every(Number.isFinite) : ![l.from, l.to].every((p) => p?.length === 3 && p.every(Number.isFinite))) { fail(`labels[${i}] has { at, say }, or { fact, from, to }`); continue; }
    if ('say' in l) continue; const size = Math.hypot(...plus(l.to, l.from, -1)); sized++;
    if (!facts[l.fact]) fail(`labels[${i}] points at fact "${l.fact}", which does not exist`); else if (Math.abs(size - facts[l.fact].value) > NEAR) fail(`labels[${i}]: it runs ${show(size)} mm, but fact "${l.fact}" says ${show(facts[l.fact].value)} mm`);
  }
  if (issues.some((i) => i.level === 'error')) return issues;
  if (!sized) warn('nothing is checked against a fact: give the biggest solid "facts", such as { x: "width" }');
  if (!marked) warn('nothing has the accent: put it on the part the figure is about');
  if (count < 4) warn(`only ${count} solids: it will look bare. Look for its buttons, ports and seams`);
  const d = drawCurve(f), off = d.wrong(); for (const m of d.issues) warn(m);
  if (off.share > 0.002 || off.lines > 40) warn(`${off.share > 0.002 ? `${(off.share * 100).toFixed(1)}% of it` : 'a line'} shows something that is really behind: look at ${off.names.slice(0, 3).join(', ')}, and at what runs through it`);
  if (/NaN|Infinity|undefined/.test(svgOf(f))) fail('a number is missing in the drawing');
  return issues;
}

/** The component: a root, and one for each part. Plain markup and CSS. */
export function componentOf(f: Curve, { file, from, ts = true }: { file: string; from: string; ts?: boolean }) {
  const name = componentName(file); file = file.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^(?=\d)/, 'figure-');
  const d = drawCurve(f), t = (s: string) => (ts ? s : ''), self = `[data-figure=${file}]`, alt = `Drawing of ${f.name}`;
  const draw = (p: Drawn, pad: string) => p.shapes.map((s) => `${pad}<path d="${s.d}"${paint(s, 'className')} />`).join('\n'), keyed = d.parts.some((p) => p.press);
  const made = d.parts.map((p) => {
    const component = `${name}${pascal(p.name)}`, inner = !p.press ? draw(p, '      ') : `      <clipPath id={\`\${id}-room\`}>
        <path d="${p.press.room}" />
      </clipPath>
      <g className="iso-key" clipPath={\`url(#\${id}-room)\`}>
        <g className="iso-press">
${draw(p, '          ')}
        </g>
        <path d="${p.press.feel}" className="iso-feel" />
      </g>`;
    return { component, code: `export function ${component}(props${t(': PartProps')}) {\n${p.press ? '  const id = useId();\n' : ''}  return (\n    <g data-part="${p.key}" {...props}>\n${inner}\n    </g>\n  );\n}` };
  });
  const said = d.labels.texts.length > 0, all = [...made.map((m) => m.component), ...(said ? [`${name}Labels`] : [])];
  const react = [...(keyed ? ['useId'] : []), ...(ts ? ['type ComponentProps', 'type ReactNode'] : [])];
  const code = `// Drawn from ${from}. Change that and draw it again: anything changed here is lost.
${react.length ? `import { ${react.join(', ')} } from "react";\n` : ''}${ts ? `
type RootProps = Omit<ComponentProps<"svg">, "children"> & { children?: ReactNode };
type PartProps = Omit<ComponentProps<"g">, "children">;
` : ''}
/** The whole figure. For your own version, put the parts you want in ${name}Root, in this order. */
export function ${name}(props${t(': Omit<RootProps, "children">')}) {
  return (
    <${name}Root {...props}>
${all.map((m) => `      <${m} />`).join('\n')}
    </${name}Root>
  );
}

export function ${name}Root({ children, ...props }${t(': RootProps')}) {
  return (
    <svg
      data-figure="${file}"
      viewBox="0 0 ${d.width} ${d.height}"
      fill="none"
      role="img"
      aria-label={${JSON.stringify(alt)}}
      {...props}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {children}
    </svg>
  );
}

${made.map((m) => m.code).join('\n\n')}${said ? `

/** The words. Keep them last, so they sit on top. */
export function ${name}Labels(props${t(': PartProps')}) {
  return (
    <g data-part="labels" className="iso-words" {...props}>
${words(d.labels, 'className', (s) => `{${JSON.stringify(s)}}`, '      ')}
    </g>
  );
}` : ''}

const CSS = \`
${cssOf(f, self, d)}
\`;
`;
  return { code, components: all };
}

export function preview(f: Curve, issues: Issue[]) {
  const row = ([k, q]: [string, Curve['facts'][string]]) => `<tr><td>${esc(q.name ?? k)}</td><td>${q.status === 'estimated' ? '≈ ' : ''}${show(q.value)} mm</td><td>${esc(q.status)}</td><td>${q.source ? `<a href="${esc(q.source)}">${esc(new URL(q.source).hostname)}</a>` : esc(q.why ?? 'you')}</td></tr>`;
  return `<!doctype html><meta charset="utf-8">${SHUT}<meta name="viewport" content="width=device-width"><title>${esc(f.name)}</title><style>body{margin:0;font:14px/1.5 ui-sans-serif,system-ui;color:#1b1c1f;background:#fff}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))}figure{margin:0;padding:32px}svg{display:block;width:100%;max-height:80vh}.dark{background:#0a0a0a}section{padding:24px 32px;max-width:900px}h1{font-size:18px;margin:0}table{border-collapse:collapse;width:100%;margin-top:16px}td{padding:6px 16px 6px 0;border-top:1px solid #e5e5e5}</style><section><h1>${esc(f.name)}</h1></section><main><figure class="light">${svgOf(f, 'a')}</figure><figure class="dark">${svgOf(f, 'b')}</figure></main><section>${issues.length ? `<ul>${issues.map((i) => `<li>${i.level}: ${esc(i.m)}</li>`).join('')}</ul>` : ''}<table>${Object.entries(f.facts).map(row).join('')}</table></section>`;
}

if (started(import.meta.url)) {
  const usage: () => never = () => { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].replace(/^#!.*\r?\n\/\*\*\r?\n/, '').replace(/^ \* ?/gm, '')); process.exit(2); };
  const args = process.argv.slice(2), files: string[] = []; let look: string | undefined, to: string | undefined;
  for (let i = 0; i < args.length; i++) { const a = args[i], next = () => args[++i] ?? usage(); if (a === '-o') to = next(); else if (a === '--preview') look = next(); else if (a.startsWith('-')) usage(); else files.push(a); }
  if (files.length !== 1) usage();
  const save = (p: string, s: string) => { mkdirSync(dirname(resolve(p)), { recursive: true }); writeFileSync(p, s); console.log(`wrote ${p} (${(s.length / 1024).toFixed(1)} KB)`); };
  const src = files[0], types = missingTypes(src, 'curve');
  let f: Curve;
  try {
    allowed(src); if (types) save(types, typesOf('curve'));
    f = await load<Curve>(src);
    if (!f?.view) throw new Error('it has no defineCurve as its default export');
  } catch (error) { console.error(`${basename(src)}: ${(error as Error).message}`); process.exit(1); }
  const issues = check(f), bad = issues.some((i) => i.level === 'error');
  console.log(`${basename(src)}: ${issues.length ? '' : 'clean'}`); for (const i of issues) console.log(`  ${i.level}: ${i.m}`);
  if (bad) process.exitCode = 1;
  else {
    onlyShapes(svgOf(f));
    if (look) save(look, preview(f, issues));
    if (!look || to) {
      const out = to ?? outOf(src), ext = out ? extname(out) : '';
      if (!out || !['.tsx', '.jsx', '.svg'].includes(ext)) { console.error('where to? Give it -o and a name that ends in .tsx, .jsx or .svg'); process.exitCode = 2; }
      else if (ext === '.svg') save(out, svgOf(f));
      else { const { code, components } = componentOf(f, { file: basename(out, ext), from: src.replace(/\\/g, '/'), ts: ext === '.tsx' }); save(out, code); console.log(`  parts: ${components.join(', ')}`); }
    }
  }
}
