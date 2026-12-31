#!/usr/bin/env node
/**
 *   node figure.ts phone.figure.ts                      check it, and write the component
 *   node figure.ts phone.figure.ts -o Phone.tsx         or somewhere else: .tsx, .jsx or .svg
 *   node figure.ts phone.figure.ts --preview p.html     a page to look at: light, dark, and every number with its source
 *   --view closed|exploded  --labels none|dimensions|parts|both  --motion none|loop|scroll|live|touch     try another answer without editing the file
 *   --accent "#5EA500,#9AE600"                           light and dark
 *   --audio                                            also write what gives a "touch" figure its sound
 * Prints every problem it finds. Exits 1 on an error, and writes nothing.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { draw, textW } from './draw.ts';
import { outOf, started, toLib } from './home.ts';
import { live } from './live.ts';
import { allowed, onlyShapes, SHUT } from './allowed.ts';
import { load, missingTypes, newer, typesOf } from './load.ts';
import { type Made, parts as inParts, pascal } from './parts.ts';
import type { Accent, Axis, Brief, Fact, Fig, Issue, Item, Key, Mark, Part, Pose, Thing, Vec } from './types.ts';

export { load };
export type Options = { brief?: Partial<Brief>; accent?: Accent; background?: boolean; width?: number; height?: number };
/** A solid of the figure, in its place. */
type Solid = Thing & { id: string; at: Vec; size: Vec };

const VIEWS = ['closed', 'exploded'], LABELS = ['none', 'dimensions', 'parts', 'both'], MOTIONS = ['none', 'loop', 'scroll', 'live', 'touch'], STATUS = ['official', 'reported', 'given', 'estimated'];
const AXES: Record<string, number> = { x: 0, y: 1, z: 2 }, NEAR = 0.051;
const C = Math.SQRT1_2, S30 = Math.sin((35.264 * Math.PI) / 180), C30 = Math.cos((35.264 * Math.PI) / 180);
const flat = ([x, y, z = 0]: Vec) => [(x - y) * C, (x + y) * C * S30 - z * C30];
const add = (a: Vec, b: Vec) => a.map((v, i) => v + b[i]);
const show = (n: number) => String(+(+n).toFixed(2));

/** figure -> { svg, issues, scene }. The format is in references/figure.md. */
export function figure(fig: Fig, opt: Options = {}): Made {
  const issues: Issue[] = [], fail = (m: string) => issues.push({ level: 'error', m }), warn = (m: string) => issues.push({ level: 'warn', m });
  const brief: Brief = { view: 'closed', labels: 'dimensions', motion: 'loop', ...fig.brief, ...opt.brief };
  for (const [k, all] of [['view', VIEWS], ['labels', LABELS], ['motion', MOTIONS]] as const) if (!all.includes(brief[k])) fail(`brief.${k} is "${brief[k]}": use ${all.join(', ')}`);
  const parts = fig.parts ?? [], facts = fig.facts ?? {}, open = brief.view === 'exploded', loop = brief.motion === 'loop', alive = brief.motion === 'live', touch = brief.motion === 'touch', posed = alive || brief.motion === 'scroll';
  const none = (): Made => ({ svg: '', issues, brief, scale: 1, space: [], drawn: draw({ objects: [] }), shown: [] });
  if (!fig.name) fail('the figure has no name');
  if (!parts.length) fail('the figure has no parts');

  // 1. the numbers: each has a source, and the drawing agrees with it
  for (const [k, q] of Object.entries(facts)) {
    if (!(q.value > 0)) fail(`fact "${k}" has no value in mm`);
    if (!STATUS.includes(q.status)) fail(`fact "${k}" needs a status: ${STATUS.join(', ')}`);
    else if (['official', 'reported'].includes(q.status) && !/^https?:\/\//.test(q.source ?? '')) fail(`fact "${k}" is ${q.status}, so it needs the URL it came from`);
    else if (q.status === 'estimated' && !q.why) fail(`fact "${k}" is estimated: say how in "why"`);
  }
  const ids = new Set<string>(), used = new Set<string>(), byId = new Map<string, Part>();
  const agrees = (who: string, got: number, key: string) => {
    const q = facts[key]; used.add(key);
    if (!q) fail(`${who} points at fact "${key}", which does not exist`);
    else if (Math.abs(got - q.value) > NEAR) fail(`${who} is drawn ${show(got)} mm, but fact "${key}" says ${show(q.value)} mm`);
  };
  for (const p of parts) {
    if (!p.id) { fail('a part has no id'); continue; }
    if (ids.has(p.id)) fail(`two parts are called "${p.id}"`);
    ids.add(p.id); byId.set(p.id, p);
    if (p.at?.length !== 3 || p.size?.length !== 3 || [...p.at, ...p.size].some((v) => !Number.isFinite(v)) || p.size.some((v) => v <= 0)) fail(`${p.id}: "at" and "size" are three numbers in mm, and a size is above 0`);
    for (const [a, key] of Object.entries(p.facts ?? {})) { if (!(a in AXES)) fail(`${p.id}: facts are keyed x, y and z`); else agrees(`${p.id} on ${a}`, p.size?.[AXES[a]], key); }
  }
  if (issues.some((i) => i.level === 'error')) return none();
  if (!Object.keys(facts).length) warn('no facts: nothing says where the sizes came from');
  if (Object.keys(facts).length && !used.size) warn('no part points at a fact, so the sizes are not checked');

  // 2. the parts, in place or lifted apart
  const lift = (p: Part) => (open ? (Array.isArray(p.lift) ? p.lift : [0, 0, p.lift ?? 0]) : [0, 0, 0]);
  const shown = parts.filter((p) => open || !p.inside);
  if (!shown.length) { fail('every part is inside: nothing shows when it is closed'); return none(); }
  if (open && !parts.some((p) => lift(p).some(Boolean))) fail('an exploded view needs parts with a "lift"');
  const CLOSE = [0.44, 0.56, 0.72, 0.86];
  // closed, it rests in the middle of the space it opens into, so it parts both ways
  const middle = posed && open ? Math.max(0, ...shown.map((p) => lift(p)[2])) / 2 : 0;
  type Travel = { pose?: Pose; keys?: Key[] };
  const travel = (l: Vec): Travel => (posed && open && (middle || l.some(Boolean)) ? { pose: { x: -l[0], y: -l[1], z: middle - l[2] } } : loop && open && l.some(Boolean) ? { keys: [[0, {}], [CLOSE[0], {}], [CLOSE[1], { x: -l[0], y: -l[1], z: -l[2] }], [CLOSE[2], { x: -l[0], y: -l[1], z: -l[2] }], [CLOSE[3], {}], [1, {}]] } : {});
  const follow = (l: Vec): Travel => { const t = travel(l), page = (k: Pose) => { const [x, y] = flat([k.x ?? 0, k.y ?? 0, k.z ?? 0]); return { x, y }; }; return t.pose ? { pose: page(t.pose) } : t.keys ? { keys: t.keys.map(([at, k]): Key => [at, page(k)]) } : {}; };
  // `none` holds everything still, whatever the marks say
  const face = (list?: Mark[]) => (brief.motion === 'none' || touch ? list?.map((m) => ({ ...m, keys: undefined })) : list);
  const HAS = ['id', 'at', 'size', 'r', 'axis', 'taper', 'tone', 'line', 'top', 'front', 'side', 'through', 'lift', 'inside', 'name', 'label', 'of', 'press', 'turns', 'lights', 'facts'];
  // a knob's lights: the dots on top of the part it names, in the order they are written
  const lamps = new Set(touch ? parts.flatMap((p) => p.lights ?? []) : []);
  const lamp = (p: Part, list?: Mark[]) => { if (!lamps.has(p.id)) return list; const all = (list ?? []).filter((m) => m.type === 'dot'); return list?.map((m) => (m.type === 'dot' ? { ...m, light: [all.indexOf(m), all.length] } : m)); };
  for (const p of parts) {
    if (p.lights && !p.turns) fail(`${p.id}: "lights" goes on a part that "turns"`);
    if (p.lights && !byId.get(p.lights)?.top?.some((m) => m.type === 'dot')) fail(`${p.id}: "lights" points at "${p.lights}", which has no dots on its top`);
    if (p.turns != null && !((p.axis ?? 'z') === 'z' && p.turns > 0 && p.turns <= 360 && Math.abs(p.size[0] - p.size[1]) < NEAR && (p.r ?? 0) > p.size[0] / 2 - NEAR)) fail(`${p.id}: only a round part that lies flat "turns", by up to 360 degrees`);
  }
  if (touch && parts.filter((p) => p.turns).length > 1) fail('only one part can turn');
  if (touch && !parts.some((p) => p.press || p.turns)) warn('touch, but nothing answers: give the keys a "press", or a knob "turns"');
  const solids = shown.map((p): Solid => {
    const { id, at, size, r, axis, tone, line, top, front, side, through, inside, of, press } = p, t = p.taper;
    for (const k of Object.keys(p)) if (!HAS.includes(k)) warn(`${id}: "${k}" is not something a part has`);
    if (of && !byId.has(of)) fail(`${id}: "of" points at "${of}", which does not exist`);
    const taper = t == null ? undefined : Array.isArray(t) ? t : [t, t, t, t];
    if (taper) {
      if (taper.length !== 4 || taper.some((v) => !(v >= 0)) || taper[0] + taper[2] >= size[0] || taper[1] + taper[3] >= size[1]) fail(`${id}: "taper" is one number, or four (left, back, right, front), in mm, and it has to leave some top`);
      if ((axis ?? 'z') !== 'z') fail(`${id}: only a part that lies flat, axis "z", can taper`);
      if (front?.length || side?.length) warn(`${id}: it tapers, so marks on its front and side won't sit on the slope: put them on the top`);
    }
    const whole = byId.get(of ?? '') ?? p, push: Pose | undefined = press ? { [axis ?? 'z']: -press } : undefined;
    return { type: 'slab', id, ...(alive ? { part: whole.name ? whole.id : undefined, press: push } : touch ? { press: push, turns: p.turns } : {}), at: add(at, lift(p)), size, r, axis, taper, tone, line, top: lamp(p, face(top)), front: face(front), side: face(side), ...(through || inside || (loop || posed) && open ? { through: true } : {}), ...travel(lift(p)) };
  });
  // the check for parts that cross is done at rest, before anything moves
  const still = draw({ width: 760, height: 760, maxScale: 1e3, objects: solids.map((o) => ({ ...o, keys: undefined, pose: undefined, part: undefined, press: undefined, turns: undefined, through: byId.get(o.id)!.through })) });
  for (const i of still.issues) if (/run through each other/.test(i.m)) fail(`${i.m}: move one, or set "through": true if one is really set into the other`);

  // how far left and right the drawing reaches at one height on the page
  const reach = (y: number) => { const xs: Vec = []; for (const o of solids) { const c = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => flat(o.at.map((v, a) => v + (i >> a & 1) * o.size[a]))); for (const a of c) for (const b of c) if (a[1] <= y && b[1] >= y && a[1] < b[1]) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } return [Math.min(...xs), Math.max(...xs)]; };
  const lo = [0, 1, 2].map((a) => Math.min(...solids.map((o) => o.at[a]))), hi = [0, 1, 2].map((a) => Math.max(...solids.map((o) => o.at[a] + o.size[a])));
  const floor = Math.min(...solids.map((o) => o.at[2])), base = solids.filter((o) => o.at[2] < floor + 1e-6).sort((a, b) => b.size[0] * b.size[1] - a.size[0] * a.size[1])[0];
  if (fig.shadow) base.shadow = Math.min(base.size[0], base.size[1]) * 0.22;

  // 3. words are sized in pixels, so lay them out, draw, and correct until the scale settles
  const W = opt.width ?? fig.frame?.[0] ?? 760, pad = 20, wantDims = ['dimensions', 'both'].includes(brief.labels), wantParts = ['parts', 'both'].includes(brief.labels);
  const unit = fig.unit === 'in' ? { k: 1 / 25.4, s: ' in' } : { k: 1, s: ' mm' };
  const text = (mm: number, key: string) => `${facts[key]?.status === 'estimated' ? '≈ ' : ''}${show(mm * unit.k)}${unit.s}`;
  const labelled = solids.filter((o) => { const p = byId.get(o.id)!; return p.name && p.label !== false; });
  type Tag = Pick<Item, 'offset'> & Thing & { text: string; pin: Vec; offset: Vec };
  let H = opt.height ?? fig.frame?.[1] ?? 560, K = still.scale * 0.7, out = still, tags: Tag[] = [];
  for (let pass = 0; pass < 9; pass++) {
    const px = 1 / K, fs = 12 * px, th = fs * 2.3, tw = (t: string) => textW(t, fs) + fs * 1.8, objects: Thing[] = [...solids]; tags = [];
    const tag = (o: Tag) => { tags.push(o); objects.push({ type: 'tag', fontSize: fs, flat: true, words: true, ...o }); };
    if (wantDims) {
      const level: Record<string, number> = { x: 0, y: 0, z: 0 };
      for (const [n, q] of (fig.dims ?? []).entries()) {
        const p = byId.get(q.part), who = `dims[${n}]`, o = solids.find((s) => s.id === q.part);
        if (!p) { if (!pass) fail(`${who}: no part called "${q.part}"`); continue; }
        if (!o) continue;
        const a = AXES[q.axis]; if (a == null) { if (!pass) fail(`${who}: axis is x, y or z`); continue; }
        const from = q.from ?? 0, to = q.to ?? o.size[a], got = to - from; if (!pass && q.fact) agrees(who, got, q.fact); else if (!pass) warn(`${who}: no fact, so its number has no source`);
        if (q.callout) { // a size that belongs to one part: a leader from its rim, not lines across the drawing
          const right = q.callout === 'right', [x, y, z] = o.at, [w, d, h] = o.size, round = q.axis !== 'z' && (o.axis ?? 'z') === 'z' && Math.abs(w - d) < NEAR && (o.r ?? 0) > w / 2 - NEAR;
          if (!pass && !right && q.callout !== 'left') fail(`${who}: callout is "left" or "right"`);
          const e = (round ? Math.SQRT1_2 : 1) * (right ? 0.5 : -0.5), pin = [x + w * (0.5 + e), y + d * (0.5 - e), z + h], a = flat(pin), label = (round ? 'Ø ' : '') + text(got, q.fact), side = reach(a[1])[right ? 1 : 0];
          tag({ id: `${who}-t`, text: label, pin, offset: [(right ? side + 34 * px : side - 34 * px - tw(label)) - a[0], -th / 2], lead: right ? 'left' : 'right', ...follow(lift(p)) });
          continue;
        }
        const lv = level[q.axis]++, off = (42 + 40 * lv) * px, gap = 5 * px, t0 = 0.5 + Math.min(n, 5) * 0.06, moves = travel(lift(p));
        const beat: Travel = open ? moves : brief.motion === 'scroll' ? { pose: { o: 0 } } : loop ? { keys: [[0, {}], [0.42, {}], [0.47, { o: 0 }], [t0, { o: 0 }], [t0 + 0.06, {}], [1, {}]] } : {};
        const [x, y, z] = o.at, y1 = y + o.size[1];
        const put = (v: number, e: number) => (q.axis === 'x' ? [x + v, e, z] : q.axis === 'y' ? [e, y + v, z] : [e, y1, z + v]);
        const [edge, line, past] = q.axis === 'x' ? [y1 + gap, hi[1] + off, hi[1] + off + gap] : q.axis === 'y' ? [x + o.size[0] + gap, hi[0] + off, hi[0] + off + gap] : [x - gap, lo[0] - off, lo[0] - off - gap];
        for (const [i, v] of [from, to].entries()) objects.push({ type: 'wire', words: true, id: `${who}-e${i}`, points: [put(v, edge), put(v, past)], ...beat });
        objects.push({ type: 'wire', words: true, id: `${who}-l`, points: [put(from, line), put(to, line)], color: 'edge', ...beat });
        const label = text(got, q.fact), w = tw(label), pin = put(from + got * (lv % 2 ? 0.28 : 0.5), line);
        const fall = moves.pose || moves.keys ? follow(lift(p)) : beat;
        tag({ id: `${who}-t`, text: label, pin, offset: q.axis === 'z' ? [-w - 6 * px, -th / 2] : [-w / 2, -th / 2], lead: 'none', ...fall });
      }
    }
    if (wantParts) {
      const box = solids.flatMap((o) => [[0, 0], [1, 0], [0, 1], [1, 1]].flatMap(([i, j]) => [0, 1].map((k) => flat([o.at[0] + i * o.size[0], o.at[1] + j * o.size[1], o.at[2] + k * o.size[2]]))));
      const L = Math.min(...box.map((p) => p[0])), R = Math.max(...box.map((p) => p[0])), mid = (L + R) / 2, cols: Record<string, { id: string; text: string; pin: Vec; y: number; l: Vec }[]> = { left: [], right: [] };
      for (const o of labelled) {
        const p = byId.get(o.id)!, [x, y, z] = o.at, [w, d, h] = o.size, small = w * d < base.size[0] * base.size[1] * 0.3;
        const c = flat([x + w / 2, y + d / 2, z + h]), side = p.label || (c[0] < mid - (R - L) * 0.04 ? 'left' : 'right');
        if (!cols[side]) { if (!pass) fail(`${o.id}: label is "left", "right" or false`); continue; }
        const pin = small ? [x + w / 2, y + d / 2, z + h] : side === 'right' ? [x + w - (o.r ?? 0) * 0.3, y + (o.r ?? 0) * 0.3, z + h / 2] : [x + (o.r ?? 0) * 0.3, y + d - (o.r ?? 0) * 0.3, z + h / 2];
        cols[side].push({ id: `${o.id}-label`, text: p.name!, pin, y: flat(pin)[1], l: lift(p) });
      }
      for (const [side, list] of Object.entries(cols)) {
        list.sort((a, b) => a.y - b.y); const step = th * 1.3;
        for (let i = 1; i < list.length; i++) list[i].y = Math.max(list[i].y, list[i - 1].y + step);
        // two leaders that cross trade places
        const X = side === 'right' ? R + 34 * px : L - 34 * px, turn = (a: Vec, b: Vec, c: Vec) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
        type Name = (typeof list)[number]; const cross = (s: Name, t: Name) => { const a = flat(s.pin), b = [X, s.y], c = flat(t.pin), d = [X, t.y]; return turn(a, b, c) !== turn(a, b, d) && turn(c, d, a) !== turn(c, d, b); };
        for (let go = true, n = 0; go && n < 40; n++) { go = false; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (cross(list[i], list[j])) { [list[i].y, list[j].y] = [list[j].y, list[i].y]; go = true; } }
        const slip = list.length ? (list.reduce((s, t) => s + t.y - flat(t.pin)[1], 0) / list.length) : 0;
        for (const { id, text: t, pin, y } of list) {
          const a = flat(pin), x = side === 'right' ? R + 34 * px : L - 34 * px - tw(t);
          tag({ id, text: t, pin, offset: [x - a[0], y - slip - th / 2 - a[1]], lead: side === 'right' ? 'left' : 'right', ...(posed && open ? { pose: { o: 0 } } : loop && open ? { keys: [[0, {}], [CLOSE[0] - 0.06, {}], [CLOSE[0], { o: 0 }], [CLOSE[3], { o: 0 }], [CLOSE[3] + 0.06, {}], [1, {}]] } : {}) });
        }
      }
    }
    // live: every name is there, out of sight until its part is pointed at
    if (alive) for (const o of solids) { const p = byId.get(o.id)!, [x, y, z] = o.at, [w, d, h] = o.size; if (p.name) tag({ id: `${o.id}-tip`, tip: o.id, words: false, text: p.name, pin: [x + w / 2, y + d / 2, z + h], offset: [-tw(p.name) / 2, -th - 16 * px], ...follow(lift(p)) }); }
    out = draw({ play: brief.motion, ownAccent: fig.ownAccent, width: W, height: H, pad, loop: fig.loop ?? 8, still: 0, maxScale: 1e3, label: fig.label ?? `Isometric drawing of ${fig.name}`, objects }, { accent: opt.accent ?? fig.accent, background: opt.background });
    const b = out.bounds; if (!opt.height && !fig.frame) H = Math.round(Math.min(720, Math.max(300, ((b[3] - b[1]) / (b[2] - b[0])) * (W - 2 * pad) + 2 * pad)));
    if (Math.abs(out.scale / K - 1) < 0.002 && pass > 1) break;
    K = K + (out.scale - K) * 0.8;
  }

  // 4. what makes a figure good, as numbers
  const seen = new Set(issues.map((i) => i.m));
  for (const i of out.issues) if (!seen.has(i.m) && !/run through each other|wrong order/.test(i.m)) { seen.add(i.m); issues.push(i); }
  const boxes = tags.filter((t) => !t.tip).map((t) => { const [x, y] = add(flat(t.pin), t.offset), fs = 12 / K; return { text: t.text, box: [x, y, x + textW(t.text, fs) + fs * 1.8, y + fs * 2.3] }; });
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const [a, b] = [boxes[i].box, boxes[j].box], e = 1 / K; if (a[0] < b[2] - e && b[0] < a[2] - e && a[1] < b[3] - e && b[1] < a[3] - e) fail(`the labels "${boxes[i].text}" and "${boxes[j].text}" sit on each other: drop one, or set "label" to the other side`); }
  const drawnOn = shown.flatMap((p) => [p.top, p.front, p.side].flatMap((l) => l ?? [])), details = shown.length + drawnOn.length;
  if (details < 12) warn(`${details} parts and marks: too bare to look like the real thing. Add the buttons, ports, lenses, screws and seams it has`);
  const accents = shown.filter((p) => p.tone === 'accent').length;
  if (!accents && !fig.space && !drawnOn.some((m) => m.color === 'accent')) warn('nothing has the accent: give tone "accent" to the one part the figure is about'); else if (accents > 3) warn(`${accents} accented parts: keep it to the one idea`);
  for (const o of solids) if (Math.max(...o.size) * K < 2) warn(`${o.id} is under 2 px: leave it out, or draw a closer view`);
  if (wantDims && !(fig.dims ?? []).length) warn('labels ask for dimensions, but the figure has no "dims"');
  if (wantParts && !labelled.length) warn('labels ask for part names, but no part has a "name"');
  if (alive && !shown.some((p) => p.name)) warn('live, but no part has a "name": nothing answers when you point at it');
  if (posed && open && shown.some((p) => p.inside && lift(p).every((v) => !v)) && shown.every((p) => p.inside || !lift(p).some(Boolean))) warn('nothing outside lifts, so the inside never shows');
  if (brief.motion === 'scroll' && !open && !(wantDims && fig.dims?.length)) warn('nothing moves on scroll: open it with view "exploded", or give it dimensions');
  if (tags.filter((t) => !t.tip).length > 12) warn(`${tags.filter((t) => !t.tip).length} labels: more than anyone reads. Keep the ones the brief is about`);
  const [kx, ky] = flat([1, 0, 0]), space = [...(out.origin ?? [0, 0]), kx * out.scale, ky * out.scale, -flat([0, 0, 1])[1] * out.scale];
  return { svg: out.svg, issues, brief, scale: K, space, drawn: out, shown };
}

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const FILES = { fold: 'fold', foldFigure: 'fold-figure', live: 'live-figure', touch: 'touch-figure', audio: 'audio-figure', space: 'space' };
/** The files a component made of parts needs. One that is already there is left as it is. */
export function shared(name: keyof typeof FILES, ts: boolean) {
  const code = readFileSync(new URL(`../templates/${FILES[name]}.ts`, import.meta.url), 'utf8').replace(/\r/g, '');
  if (ts) return code;
  return newer.stripTypeScriptTypes(code).replace(/(\S) {2,}/g, '$1 ').replace(/ +([,;)])/g, '$1').replace(/, type \w+/g, '').replace(/,\s*\} from/g, ' } from').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').replace(/\n\s*\n(?=\s*\w+[?]?:)/g, '\n');
}
/** `space: true` -> where everything is, for drawing on the figure and beside it. Goes with the component. */
export const spaceOf = (made: Made, ts = true) => shared('space', ts).replace('[0, 0, 1, 1, 1]', `[${made.space.map((n) => +n.toFixed(4)).join(', ')}]`);
export const componentName = (file: string) => pascal(file).replace(/^(\d)/, 'Figure$1');
/** figure() -> the component's code, made of parts. */
export const component = (made: Made, { file, from, ts = true, lib = '.' }: { file: string; from: string; ts?: boolean; lib?: string }) => inParts(made, { name: componentName(file), file: file.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^(?=\d)/, 'figure-'), from, ts, lib });
export function preview(fig: Fig, { svg, issues, brief }: Pick<Made, 'svg' | 'issues' | 'brief'>) {
  const copy = (m: string) => svg.replace(/\biso[a-z0-9]{4,8}(?=["\s{\-).:;g[]|$)/g, (id) => id + m[0]);
  const row = ([k, q]: [string, Fact]) => `<tr><td>${esc(q.name ?? k)}</td><td>${q.status === 'estimated' ? '≈ ' : ''}${show(q.value)} mm</td><td>${esc(q.status)}</td><td>${/^https?:\/\//.test(q.source ?? '') ? `<a href="${esc(q.source)}">${esc(new URL(q.source!).hostname)}</a>` : esc(q.why ?? q.source ?? 'you')}</td></tr>`;
  return `<!doctype html><meta charset="utf-8">${SHUT}<meta name="viewport" content="width=device-width"><title>${esc(fig.name)}</title><style>body{margin:0;font:14px/1.5 ui-sans-serif,system-ui;color:#1b1c1f;background:#fff}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,520px),1fr))}main div{padding:32px;display:grid;place-items:center}.dark{background:#0a0a0a}section{padding:24px 32px;max-width:900px}h1{font-size:18px;margin:0}table{border-collapse:collapse;width:100%;margin-top:16px}td{padding:6px 16px 6px 0;border-top:1px solid #e5e5e5}li{margin:4px 0}</style><section><h1>${esc(fig.name)}</h1>${esc(Object.entries(brief ?? {}).map(([k, v]) => `${k}: ${v}`).join(' · '))}</section><main><div class="light">${copy('light')}</div><div class="dark">${copy('dark')}</div></main><section>${issues.length ? `<ul>${issues.map((i) => `<li>${i.level}: ${esc(i.m)}</li>`).join('')}</ul>` : ''}<table>${Object.entries(fig.facts ?? {}).map(row).join('')}</table></section>${brief?.motion === 'live' ? `<script>${live.toString()};document.querySelectorAll('main>div').forEach(live)</script>` : ''}`;
}

if (started(import.meta.url)) {
  const files: string[] = [], opt: Options & { brief: Partial<Brief>; out?: string; preview?: string; audio?: boolean } = { brief: {} }, args = process.argv.slice(2);
  const usage: () => never = () => { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].replace(/^#!.*\r?\n\/\*\*\r?\n/, '').replace(/^ \* ?/gm, '')); process.exit(2); };
  for (let i = 0; i < args.length; i++) {
    const a = args[i], next = () => args[++i] ?? usage();
    if (a === '-o') opt.out = next(); else if (a === '--preview') opt.preview = next(); else if (a === '--audio') opt.audio = true; else if (['--view', '--labels', '--motion'].includes(a)) opt.brief[a.slice(2) as 'view' | 'labels' | 'motion'] = next();
    else if (a === '--accent') { const c = next().split(/,(?![^(]*\))/); opt.accent = c.length > 1 ? c : c[0]; } else if (a.startsWith('-')) usage(); else files.push(a);
  }
  if (files.length !== 1) usage();
  const say = (issues: Issue[]) => { for (const i of issues) console.log(`  ${i.level}: ${i.m}`); };
  const save = (p: string, s: string) => { mkdirSync(dirname(resolve(p)), { recursive: true }); writeFileSync(p, s); console.log(`wrote ${p} (${(s.length / 1024).toFixed(1)} KB)`); };
  const beside = (p: string, s: string) => { if (!existsSync(p)) save(p, s); else if (readFileSync(p, 'utf8').replace(/\r/g, '') !== s) console.log(`kept ${p}: it is not the skill's version, so check the figure against it`); };
  const src = files[0], types = missingTypes(src, 'define-figure');
  let fig: Fig;
  try {
    allowed(src); if (types) save(types, typesOf('define-figure'));
    fig = await load<Fig>(src); if (!fig?.parts) throw new Error(/\.fold\./.test(src) ? 'this one folds: draw it with fold.ts' : /\.curve\./.test(src) ? 'this one has curves: draw it with curve.ts' : 'it has no figure as its default export');
  } catch (error) { console.error(`${basename(src)}: ${(error as Error).message}`); process.exit(1); }
  // the file may name its component, but not send it out of the project
  if (!opt.out && fig.out && /^(\.\.|[\\/]|\w:)/.test(relative(process.cwd(), resolve(fig.out)))) { console.error(`${basename(src)}: "out" is outside of this project: ${fig.out}`); process.exit(1); }
  const made = figure(fig, opt), out = opt.out ?? fig.out ?? outOf(src), ext = out ? extname(out) : '', jsx = ext === '.tsx' || ext === '.jsx', ts = ext === '.tsx', lib = out ? toLib(out) : '.', near = (name: string) => join(dirname(out ?? ''), lib, name).replace(/\\/g, '/');
  try { onlyShapes(made.svg); } catch (error) { console.error(`${basename(src)}: ${(error as Error).message}`); process.exit(1); }
  const bad = made.issues.some((i) => i.level === 'error'), rel = relative(process.cwd(), resolve(src)).replace(/\\/g, '/');
  const split = !bad && out && jsx ? component(made, { file: basename(out, ext), from: rel.startsWith('..') || /^\w:/.test(rel) ? basename(src) : rel, ts, lib }) : null, issues = [...made.issues, ...(split?.issues ?? [])];
  console.log(`${basename(src)}: ${issues.length ? '' : 'clean'}`); say(issues);
  if (!bad) {
    if (opt.preview) save(opt.preview, preview(fig, { ...made, issues }));
    if (opt.preview && !opt.out) { /* only a look */ }
    else if (split && out) {
      save(out, split.code); console.log(`  parts: ${split.components.join(', ')}`);
      if (fig.space) save(near(`${lib === '.' ? '' : 'figures/'}${basename(out, ext)}.space.${ts ? 'ts' : 'js'}`), spaceOf(made, ts));
      if (split.needs) {
        beside(near(`${FILES[split.needs]}.${ts ? 'ts' : 'js'}`), shared(split.needs, ts));
        let has: Record<string, string> = {}; for (let d = resolve(dirname(out)); ; d = dirname(d)) { const p = join(d, 'package.json'); if (existsSync(p)) { const j = JSON.parse(readFileSync(p, 'utf8')); has = { ...j.dependencies, ...j.devDependencies }; break; } if (d === dirname(d)) break; }
        const need = ['@ui-sdk/core', '@ui-sdk/react'].filter((n) => !has[n]); if (need.length) console.log(`  still to install: ${need.join(' ')}`);
      }
    }
    else if (ext === '.svg' && made.brief.motion === 'live') { console.error('a live figure has to be a component: write .tsx or .jsx, or give the .svg another motion'); process.exitCode = 2; }
    else if (out && ext === '.svg') save(out, made.svg); else if (out) { console.error(`cannot write ${ext || 'that'}: use .tsx, .jsx or .svg`); process.exitCode = 2; }
  }
  if (opt.audio && !bad && !(opt.preview && !opt.out)) {
    if (made.brief.motion !== 'touch') { console.error('--audio is for a figure with motion "touch": this one has nothing to press'); process.exitCode = 2; }
    else if (!split) { console.error('sound needs a component: write .tsx or .jsx'); process.exitCode = 2; }
    else beside(near(`${FILES.audio}.${ts ? 'ts' : 'js'}`), shared('audio', ts));
  }
  if (bad) process.exitCode = 1;
}
