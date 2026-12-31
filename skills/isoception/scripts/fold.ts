#!/usr/bin/env node
/**
 *   node fold.ts phone.fold.ts                      check it, and write the component
 *   node fold.ts phone.fold.ts -o Phone.tsx         or somewhere else: .tsx or .jsx
 *   node fold.ts phone.fold.ts --preview p.html     a page to look at: every pose, light and dark, moving, and every number with its source
 * Prints every problem it finds. Exits 1 on an error, and writes nothing.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { cssOf, drawFold, type Fact, type Fold, loopOf, type Mark, poseAt, type Shape, shutSize, turningAt, viewOf } from '../templates/fold.ts';
import { componentName, shared } from './figure.ts';
import { outOf, started, toLib } from './home.ts';
import { allowed, SHUT } from './allowed.ts';
import { load, missingTypes, typesOf } from './load.ts';

type Issue = { level: 'error' | 'warn'; m: string };
const STATUS = ['official', 'reported', 'given', 'estimated'], NEAR = 0.051, show = (n: number) => String(+n.toFixed(2));
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const NAMES: Record<string, string> = { className: 'class', strokeWidth: 'stroke-width' };
export const text = ({ tag, attrs, children = [] }: Shape): string => `<${tag}${Object.entries(attrs).map(([k, v]) => ` ${NAMES[k] ?? k}="${esc(String(v))}"`).join('')}>${children.map(text).join('')}</${tag}>`;
/** One pose, as it would be on a page. */
export function svgOf(f: Fold, open: number, turn = 0) {
  const { width, height } = viewOf(f);
  return `<svg xmlns="http://www.w3.org/2000/svg" data-figure="${f.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}" viewBox="0 0 ${width} ${height}" fill="none" stroke-linejoin="round" stroke-linecap="round">${drawFold(f, open, turn).map(text).join('')}</svg>`;
}

/** Everything that is wrong with it, in words that say what to do. */
export function check(f: Fold): Issue[] {
  const issues: Issue[] = [], fail = (m: string) => issues.push({ level: 'error', m }), warn = (m: string) => issues.push({ level: 'warn', m });
  const { still, turning, hinge, screen, facts = {}, measure, steps = [], length, limit = 180 } = f;
  if (!f.name) fail('it has no name');
  if (!still || !turning || !hinge || !(length > 0)) { fail('it needs a length, a still half, a turning half and a hinge'); return issues; }
  for (const [who, h] of [['still', still], ['turning', turning]] as const) if (![h.to, h.thick, h.r].every(Number.isFinite) || h.to <= (h.from ?? 0) || h.thick <= 0) fail(`${who}: "to", "thick" and "r" are numbers in mm, and it has to have a size`);
  for (const [who, h] of [['still', still], ['turning', turning]] as const) {
    const { bevel, cut, thick } = h, least = Math.min(h.r, h.hingeR ?? 0.3);
    if (bevel && (bevel.length !== 2 || bevel.some((n) => !(n >= 0)) || Math.max(...bevel) > least + NEAR || bevel[0] + bevel[1] > thick)) fail(`${who}.bevel is how round its edges are, [outside, inside]: no more than its smallest corner, which is ${show(least)}`);
    if (h.seam !== undefined && !(h.seam > 0 && h.seam < thick)) fail(`${who}.seam is how far up it runs: between 0 and ${show(thick)}`);
    if (cut && !(cut.from >= h.r + cut.r && cut.to <= length - h.r - cut.r && cut.to - cut.from > 2 * cut.r && cut.high > 0 && cut.high < thick && cut.deep >= cut.high && cut.deep < h.to - (h.from ?? 0))) fail(`${who}.cut leaves two legs: start and stop ${show(h.r + cut.r)} mm or more from the ends, stay lower than ${show(thick)}, and go at least as deep as it is high`);
    if (cut && who === 'turning') fail('only the half that lies still can stand on legs');
  }
  if (hinge.path && (hinge.path.at.length !== 10 || hinge.path.at.some((p) => p.length !== 2 || !p.every(Number.isFinite)))) fail('hinge.path needs ten places: at 0, 10, 20 … 90 degrees');
  if (hinge.path && hinge.pivot) fail('hinge has a path and a pivot: a lid has a pivot, a bending screen has a path');
  if (!hinge.pivot && Math.abs(still.thick - turning.thick) > NEAR) fail(`the halves are ${show(still.thick)} and ${show(turning.thick)} mm thick: for that, the lid needs a "pivot"`);
  if (screen && hinge.pivot) fail('one screen across both halves can not turn about a pivot: leave "pivot" out, or draw the screen among the marks on one half');
  if (screen && !(screen.bend > 0 && screen.bend < Math.min(still.to, turning.to) / 2)) fail('screen.bend is how far the curve reaches from the fold: more than 0, and less than half of a half');
  if (hinge.barrel && !hinge.pivot) fail('a "barrel" is for a lid, so it needs a "pivot": the middle of the round bar');
  if (hinge.barrel && hinge.pivot) {
    const { r, still: base = [], turning: arms = [] } = hinge.barrel, all = [...base, ...arms].sort((a, b) => a[0] - b[0]);
    if (all.some(([a, b], i) => a < -NEAR || b > length + NEAR || b <= a || (i > 0 && a < all[i - 1][1] - NEAR))) fail('the pieces of the hinge run into each other, or off the end');
    if ((turning.from ?? 0) < hinge.pivot[0] + r) fail(`the lid starts inside the hinge: "from" has to be more than ${show(hinge.pivot[0] + r)}`);
    if (!base.length || !arms.length) warn('a hinge has pieces on both halves: "still" ones stand up from the base, and "turning" ones are joined to the lid');
  }
  if (issues.some((i) => i.level === 'error')) return issues;

  // the numbers: each has a source, and the drawing agrees with it
  for (const [k, q] of Object.entries(facts)) {
    if (!(q.value > 0)) fail(`fact "${k}" has no value in mm`);
    if (!STATUS.includes(q.status)) fail(`fact "${k}" needs a status: ${STATUS.join(', ')}`);
    else if (['official', 'reported'].includes(q.status) && !/^https?:\/\//.test(q.source ?? '')) fail(`fact "${k}" is ${q.status}, so it needs the URL it came from`);
    else if (q.status === 'estimated' && !q.why) fail(`fact "${k}" is estimated: say how in "why"`);
  }
  const shut = shutSize(f), flat = turningAt(f, 180), got = { length, shut: shut.deep, thick: shut.thick, thin: still.thick, open: still.to - Math.min(flat.at(turning.to, 0, 0)[1], still.from ?? 0) };
  for (const k of ['length', 'shut', 'thick'] as const) if (!measure?.[k]) fail(`measure.${k} says which fact that size has to agree with`);
  for (const [k, key] of Object.entries(measure ?? {}) as [keyof typeof got, string][]) {
    if (!facts[key]) fail(`measure.${k} points at fact "${key}", which does not exist`);
    else if (Math.abs(got[k] - facts[key].value) > NEAR) fail(`${{ length: 'the length', shut: 'shut, the width', thick: 'shut, the thickness', thin: 'one half', open: 'open, the width' }[k]} is drawn ${show(got[k])} mm, but fact "${key}" says ${show(facts[key].value)} mm`);
  }

  // how it moves
  if (limit > 180 || limit <= 0) fail('limit is how far it opens, up to 180: one that folds all the way round can not be drawn');
  if (f.rest < 1 || f.rest > limit) fail(`it rests ${f.rest} degrees open, and has to be between shut and ${limit}`);
  for (const [i, s] of steps.entries()) {
    if (s.open < 0 || s.open > limit) fail(`steps[${i}] opens to ${s.open}, past its limit of ${limit}`);
    if (s.turn && s.open >= 1) fail(`steps[${i}] rolls over while it is open: only a shut one can`);
    if (!(s.move > 0) || !(s.rest >= 0)) fail(`steps[${i}] needs "move" above 0 and "rest", in ms`);
    if (s.open >= 1 && steps.at(i - 1)!.turn) fail(`steps[${i}] opens it while it is still rolled over: roll it back first`);
  }
  if (steps.length && steps.at(-1)!.turn) fail('the last step leaves it rolled over: end with it the right way up');
  for (const [i, s] of steps.entries()) if (s.open > 10 && s.open < limit - 10 && s.rest && steps.at(i - 1)!.open < s.open && steps[(i + 1) % steps.length].open > s.open) warn(`steps[${i}] stops half way while it opens, and that looks like a stall: go straight to ${limit}`);
  if (steps.length && loopOf(f) < 6000) warn(`the loop is ${show(loopOf(f) / 1000)} s: under 6 is hard to follow`);
  if (hinge.spine && !hinge.pivot && steps.some((s) => s.open < 1) && !steps.some((s) => s.turn)) warn('shut, the back of the hinge faces away and only a sliver of it shows: roll it over with "turn", unless they asked for no turning');
  if (hinge.pivot) for (let a = 0; a <= limit; a += 5) {
    const p = turningAt(f, a), low = [0, turning.thick].map((w) => p.at(turning.from ?? 0, 0, w)).find(([, y, z]) => y > 0.05 && y < still.to && z < still.thick - 0.05);
    if (low) { fail(`${a} degrees open, the lid goes ${show(still.thick - low[2])} mm into the other half: move the pivot up, or start the lid further from the hinge with "from"`); break; }
  }

  // what is on it
  let count = 0;
  for (const [who, h] of [['still', still], ['turning', turning]] as const) {
    const faces = { inside: [h.to, length], outside: [h.to, length], end: [h.to, h.thick], edge: [length, h.thick] } as const;
    for (const [face, [a, b]] of Object.entries(faces) as [keyof typeof faces, readonly [number, number]][]) for (const [i, m] of (h[face] ?? ([] as Mark[])).entries()) {
      count++;
      if (m.type === 'path') continue;
      const [lo, hi] = m.type === 'dot' ? [m.at.map((n) => n - m.r), m.at.map((n) => n + m.r)] : [m.at, m.at.map((n, k) => n + m.size[k])];
      if (lo[0] < -NEAR || lo[1] < -NEAR || hi[0] > a + NEAR || hi[1] > b + NEAR) fail(`${who}.${face}[${i}] runs off its face, which is ${show(a)} × ${show(b)} mm`);
      if (m.color === 'accent' && screen && face === 'inside' && (hi[0] - lo[0]) * (hi[1] - lo[1]) > 60) warn(`${who}.inside[${i}] is a patch of accent on the screen: put it on the part itself`);
    }
    for (const [i, p] of (h.raised ?? []).entries()) { count++; const side = p.on === 'end', over = side ? 2 : NEAR; if (p.at.some((n) => n < -over) || p.at[0] + p.size[0] > h.to + over || p.at[1] + p.size[1] > (side ? h.thick : length) + over) fail(`${who}.raised[${i}] hangs over the edge`); }
    if (!(h.end?.length || h.edge?.length) && !(hinge.pivot && who === 'turning')) warn(`${who}: its sides are blank. Look for its ports, buttons and seams`);
    if (!h.outside?.length && !h.raised?.some((r) => r.on === 'outside') && who === 'turning') warn('turning: its outside is blank, and that is what you see when it is shut');
  }
  if (count < 12) warn(`only ${count} marks and raised parts: at least 12 make it look real`);
  if (!hinge.caps && !hinge.barrel && !hinge.spine) warn('the hinge does not show: give it "caps" and a "spine", or a "barrel"');
  if (screen && !hinge.caps) warn('no "caps": the hinge shows only from outside');
  if (!issues.some((i) => i.level === 'error')) for (let i = 0, loop = loopOf(f); i <= 60; i++) {
    const { open, turn } = loop ? poseAt(f, (loop * i) / 60) : { open: (limit * i) / 60, turn: 0 };
    if (/NaN|Infinity|undefined/.test(svgOf(f, open, turn))) { fail(`a number is missing when it is ${show(open)} degrees open`); break; }
  }
  return issues;
}

/**
 * The component: the shared one, given this device. "use client" keeps the device's file in the browser. Without it a
 * server sends the whole device again with every visit, and the browser measures it from the start each time.
 */
export function componentOf(file: string, { ts = true, lib = '.', from = './x.fold' } = {}) {
  const name = componentName(file);
  return ts
    ? `// Written by the isoception skill from ${basename(from)}. Change that, then run fold.ts again.\n"use client";\n\nimport { FoldFigure, type FoldFigureProps } from "${lib}/fold-figure";\nimport figure from "${from}";\n\nexport const ${name} = (props: FoldFigureProps) => <FoldFigure figure={figure} {...props} />;\n`
    : `// Written by the isoception skill from ${basename(from)}. Change that, then run fold.ts again.\n"use client";\n\nimport { FoldFigure } from "${lib}/fold-figure";\nimport figure from "${from}";\n\nexport const ${name} = (props) => <FoldFigure figure={figure} {...props} />;\n`;
}

export function preview(f: Fold, issues: Issue[]) {
  const limit = f.limit ?? 180, most = Math.max(0, ...f.steps.map((s) => s.turn ?? 0));
  const poses: [number, number][] = [[f.rest, 0], [limit, 0], [60, 0], [25, 0], [0, 0], ...(most ? ([[0, most / 2], [0, most]] as [number, number][]) : [])];
  const row = ([k, q]: [string, Fact]) => `<tr><td>${esc(q.name ?? k)}</td><td>${q.status === 'estimated' ? '≈ ' : ''}${show(q.value)} mm</td><td>${esc(q.status)}</td><td>${q.source ? `<a href="${esc(q.source)}">${esc(new URL(q.source).hostname)}</a>` : esc(q.why ?? 'you')}</td></tr>`;
  const cells = (theme: string) => `<main class="${theme}">${poses.map(([o, t]) => `<figure>${svgOf(f, o, t)}<figcaption>${show(o)}° open${t ? `, rolled ${show(t)}°` : ''}</figcaption></figure>`).join('')}</main>`;
  // the loop as pictures, 12 a second: enough to see whether the order is right
  const loop = loopOf(f), frames = loop ? Array.from({ length: Math.round(loop / 83) }, (_, i) => { const p = poseAt(f, i * 83); return `<g${i ? ' hidden' : ''}>${drawFold(f, p.open, p.turn).map(text).join('')}</g>`; }) : [], { width, height } = viewOf(f);
  const film = frames.length ? `<main class="light"><figure><svg id="film" data-figure="${f.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}" viewBox="0 0 ${width} ${height}" fill="none" stroke-linejoin="round" stroke-linecap="round">${frames.join('')}</svg><figcaption>moving, ${show(loop / 1000)} s</figcaption></figure></main><script>{const f=[...document.querySelectorAll('#film>g')];let i=0;setInterval(()=>{f[i].setAttribute('hidden','');i=(i+1)%f.length;f[i].removeAttribute('hidden')},83)}</script>` : '';
  return `<!doctype html><meta charset="utf-8">${SHUT}<meta name="viewport" content="width=device-width"><title>${esc(f.name)}</title><style>${cssOf(f)}\nbody{margin:0;font:14px/1.5 ui-sans-serif,system-ui;color:#1b1c1f;background:#fff}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))}figure{margin:0;padding:20px;color:#777}g[hidden]{display:none}.dark{background:#0a0a0a}section{padding:24px 32px;max-width:900px}h1{font-size:18px;margin:0}table{border-collapse:collapse;width:100%;margin-top:16px}td{padding:6px 16px 6px 0;border-top:1px solid #e5e5e5}</style><section><h1>${esc(f.name)}</h1></section>${cells('light')}${cells('dark')}${film}<section>${issues.length ? `<ul>${issues.map((i) => `<li>${i.level}: ${esc(i.m)}</li>`).join('')}</ul>` : ''}<table>${Object.entries(f.facts).map(row).join('')}</table></section>`;
}

if (started(import.meta.url)) {
  const usage: () => never = () => { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].replace(/^#!.*\r?\n\/\*\*\r?\n/, '').replace(/^ \* ?/gm, '')); process.exit(2); };
  const args = process.argv.slice(2), files: string[] = []; let look: string | undefined, to: string | undefined;
  for (let i = 0; i < args.length; i++) { const a = args[i], next = () => args[++i] ?? usage(); if (a === '-o') to = next(); else if (a === '--preview') look = next(); else if (a.startsWith('-')) usage(); else files.push(a); }
  if (files.length !== 1) usage();
  const save = (p: string, s: string) => { mkdirSync(dirname(resolve(p)), { recursive: true }); writeFileSync(p, s); console.log(`wrote ${p} (${(s.length / 1024).toFixed(1)} KB)`); };
  const beside = (p: string, s: string) => { if (!existsSync(p)) save(p, s); else if (readFileSync(p, 'utf8').replace(/\r/g, '') !== s) console.log(`kept ${p}: it is not the skill's version, so check the figure against it`); };
  const src = files[0], types = missingTypes(src, 'fold');
  let f: Fold;
  try {
    allowed(src); if (types) save(types, typesOf('fold'));
    f = await load<Fold>(src);
    if (!f?.still) throw new Error('it has no defineFold as its default export');
  } catch (error) { console.error(`${basename(src)}: ${(error as Error).message}`); process.exit(1); }
  const issues = check(f), bad = issues.some((i) => i.level === 'error');
  console.log(`${basename(src)}: ${issues.length ? '' : 'clean'}`); for (const i of issues) console.log(`  ${i.level}: ${i.m}`);
  if (bad) process.exitCode = 1;
  else if (look) save(look, preview(f, issues));
  if (!bad && (!look || to)) {
    const out = to ?? outOf(src), ext = out ? extname(out) : '';
    if (!out || !['.tsx', '.jsx'].includes(ext)) { console.error('it moves in the browser, so it has to be a component: write .tsx or .jsx'); process.exitCode = 2; }
    else {
      const ts = ext === '.tsx', lib = toLib(out), end = ts ? 'ts' : 'js', dir = join(dirname(out), lib);
      let from = resolve(src).replace(/\\/g, '/'); const base = resolve(dirname(out)).replace(/\\/g, '/').split('/'), all = from.split('/'); let n = 0; while (base[n] === all[n]) n++;
      from = `${'../'.repeat(base.length - n) || './'}${all.slice(n).join('/')}`.replace(/\.(ts|js|mjs)$/, (e) => (e === '.ts' ? '' : e));
      save(out, componentOf(basename(out, ext), { ts, lib, from }));
      beside(join(dir, `fold.${end}`).replace(/\\/g, '/'), shared('fold', ts)); beside(join(dir, `fold-figure.${end}`).replace(/\\/g, '/'), shared('foldFigure', ts));
    }
  }
}
