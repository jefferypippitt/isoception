#!/usr/bin/env node
// node tests/illustrations.ts: checks the pen, the checks themselves, and the examples
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import * as nodeModule from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadDrawing } from '../skills/isoception/scripts/load.ts';
import { C, defineIllustration, frame, LOOKS, makePen, mod, ramp, rounded, spring, styles, through, turned, type Illustration, type Logo, type Look } from '../skills/isoception/illustrations/templates/illustration.ts';
import { check, ID, inspect, unsaid } from '../skills/isoception/illustrations/scripts/check.ts';
import { live, svg } from '../skills/isoception/illustrations/scripts/draw.ts';
import { clean, react } from '../skills/isoception/illustrations/scripts/logo.ts';

// an example names its imports without an ending, as a project does
type Next = (spec: string, context: object) => { url: string };
(nodeModule as unknown as { registerHooks(hooks: { resolve(spec: string, context: object, next: Next): { url: string } }): void }).registerHooks({ resolve: (spec, context, next) => { try { return next(spec, context); } catch (e) { if (/^\.\.?\//.test(spec)) return next(`${spec}.ts`, context); throw e; } } });

let bad = 0; const ok = (yes: unknown, what: string) => { if (!yes) { bad++; console.error(`failed: ${what}`); } };
const dir = (p: string) => fileURLToPath(new URL(p, import.meta.url)), says = (d: Illustration, m: RegExp) => check(d).some((i) => m.test(i.m));
const base = (more: Partial<Illustration> = {}) => defineIllustration({ section: { title: 'Boxes rise.' }, says: { 'boxes rise': 'a box that rises' }, width: 200, height: 200, origin: [100, 100], loop: 4, still: 1, moments: { a: 0, b: 1, c: 2 }, draw: (t, { box }) => box([0, 0], [20, 20, 10 + 5 * Math.sin((2 * Math.PI * t) / 4)]), ...more });

// the examples: nothing to correct, in every look, and they start and stop well
for (const name of ['day', 'cams']) {
  const file = dir(`../skills/isoception/illustrations/examples/${name}.ts`), d = ((await import(pathToFileURL(file).href)) as { default: Illustration }).default, boxed = await loadDrawing(file), issues = check(d);
  ok(boxed.frames[d.still] === frame(d, d.still, ID) && boxed.about.section.title === d.section.title, `${name} comes out of the box the same`); ok(!issues.filter((i) => !/ms to work out/.test(i.m)).length, `${name}: ${issues.map((i) => i.m).join('; ')}`);
  ok(frame(d, d.still, 'a').length > 5000 && d.moments && Object.values(d.moments).every((t) => frame(d, t, 'a') !== frame(d, d.still, 'a') || t === d.still), `${name} has moments that differ`);
  const page = live(boxed.about, boxed.frames[d.still], file); ok(/\.play\(/.test(page) && !/^\s*import /m.test(page) && !/^export /m.test(page), `${name} plays on a page of its own`);
  const code = page.match(/<script>([\s\S]*)\nfor \(const s of/)?.[1] ?? ''; ok(new Function(`${code}; return m0.frame(m1.default, ${d.still}, "a")`)() === frame(d, d.still, 'a'), `${name} is the same in the browser`);
}

// what the checks find
ok(!check(base()).length, `a good one: ${check(base()).map((i) => i.m).join('; ')}`);
ok(unsaid(base({ section: { title: 'Boxes rise', description: 'in 40 ms, for every team.' } })).join() === '40,ms,team', 'words nobody shows');
ok(says(base({ says: {} }), /"says" is empty/), 'no says'); ok(says(base({ draw: (t, { box }) => box([0, 0], [20, 20, 10 + 9 * t]) }), /where it began/), 'a loop that jumps');
ok(!says(base({ motion: 'scroll', draw: (t, { box }) => box([0, 0], [20, 20, 10 + 9 * t]) }), /where it began/), 'by scroll it may end elsewhere');
ok(says(base({ draw: (_, { box }) => box([0, 0], [20, 20, 10 + Math.random() * 9]) }), /two different pictures/), 'chance'); ok(says(base({ draw: (t, { box }) => box([0, 0], [20, 20, t > 2 ? NaN : 9]) }), /broken at/), 'a broken number');
ok(says(base({ still: 9 }), /still/) && says(base({ moments: { a: 7 } }), /outside the loop/), 'moments outside'); ok(says(base({ draw: () => { throw new Error('oh'); } }), /stops with: oh/), 'one that stops');

// the pen
const pen = makePen({ origin: [0, 0], width: 100, height: 100 }, 'p'), faces = (s: string) => (s.match(/<path/g) ?? []).length;
ok(pen.at([10, 0]).join() === '8.66,5' && pen.at([0, 10]).join() === '-8.66,5' && pen.at([0, 0, 10]).join() === '0,-10', 'where points are');
const square: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]], up = pen.solid(square, [0, 0, 5]), other = pen.solid([...square].reverse(), [0, 0, 5]);
ok(faces(up) === 4 && faces(other) === 4, 'a solid shows two sides, its lines and its top'); ok(up.includes(`fill:${C.front}`) && up.includes(`fill:${C.side}`) && up.lastIndexOf(`fill:${C.top}`) > up.lastIndexOf(`fill:${C.side}`), 'each side has its own shade, and the top comes last');
ok(pen.solid(square, [0, 0, 5]).includes('M0 10L-8.66 5L-8.66 5') === false && /M8\.66 5L0 10L0 5L8\.66 0Z/.test(up), 'the sides that show are the near ones');
ok(pen.lit([0, 0, 1]) === C.top && pen.lit([0, 1, 0]) === C.front && pen.lit([1, 0, 0]) === C.side, 'light'); ok(pen.shape(square, { opacity: 0 }) === '' && pen.group(0, 'x') === '', 'nothing is drawn of what cannot be seen');
ok(pen.keep('a', () => 'one') === 'one' && pen.keep('a', () => 'two') === 'one', 'keep'); ok(pen.text('a < b & c', [0, 0]).includes('a &lt; b &amp; c'), 'words are escaped');
ok(ramp(0, 1, 2) === 0 && ramp(1.5, 1, 2) === 0.5 && ramp(3, 1, 2) === 1 && spring(2, 1, 2) === 1 && mod(-1, 4) === 3 && Math.abs(through([[0, 0], [2, 8]], 1) - 4) < 1e-9 && through([[0, 0], [2, 8]], 9) === 8, 'numbers');
ok(rounded(0, 0, 10, 10, 99).every(([x, y]) => x >= -1e-9 && x <= 10 && y >= -1e-9 && y <= 10) && turned([[1, 0]], [0, 0], 0.25)[0].map((n) => Math.round(n ?? 0)).join() === '0,1,0', 'outlines');
for (const look of Object.keys(LOOKS) as Look[]) ok(!/undefined/.test(styles('a', { look })) && styles('a', { look }).includes('--_side:'), `the look ${look}`);
ok(!styles('a', { dark: 'class' }).includes('prefers-color-scheme') && styles('a', {}).includes('prefers-color-scheme') && styles('a', { accent: ['#111111', '#eeeeee'] }).includes('--il-accent,#eeeeee'), 'dark, and the accent');

// logos: only shapes get through, and two of the same don't share ids
const drawn = clean('<svg viewBox="0 0 10 10"><defs><linearGradient id="g"><stop offset="0"/></linearGradient></defs><path fill="url(#g)" onclick="x()" d="M0 0h10v10z"/><script>x()</script></svg>'); ok(!/script|onclick/.test(drawn.body) && drawn.body.includes('url(#g)'), 'a logo is cleaned');
const logo: Logo = { title: 'Acme', light: drawn, dark: drawn }, two = pen.logo(logo, [0, 0], 10), ids = [...two.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]); ok(ids.length === 2 && ids[0] !== ids[1] && ids.every((i) => two.includes(`url(#${i})`)), 'ids'); ok(/AcmeMark\b/.test(react('acme', logo)), 'a logo as a component');

// the script itself: a component in a project, with what it needs beside it
const tmp = mkdtempSync(join(tmpdir(), 'isoception-')), run = (...a: string[]) => execFileSync(process.execPath, [dir('../skills/isoception/illustrations/scripts/draw.ts'), ...a], { cwd: tmp, encoding: 'utf8' });
try {
  const { mkdirSync } = await import('node:fs'), at = 'components/isoception'; mkdirSync(join(tmp, at, 'lib/illustrations'), { recursive: true });
  writeFileSync(join(tmp, at, 'lib/illustrations/day.ts'), readFileSync(dir('../skills/isoception/illustrations/examples/day.ts'), 'utf8').replace('../templates/illustration', '../illustration'));
  run(`${at}/lib/illustrations/day.ts`, '-o', `${at}/illustrations/day.tsx`); const made = readFileSync(join(tmp, at, 'illustrations/day.tsx'), 'utf8');
  ok(existsSync(join(tmp, at, 'lib/illustration.ts')) && existsSync(join(tmp, at, 'lib/illustration-view.tsx')) && made.includes('from "../lib/illustrations/day"') && made.includes('from "../lib/illustration-view"') && /export function Day\(/.test(made), 'a component');
  run(`${at}/lib/illustrations/day.ts`, '-o', 'day.svg', '--accent', '#123456'); const one = readFileSync(join(tmp, 'day.svg'), 'utf8'); ok(one.startsWith('<svg') && one.includes('width="524"') && one.includes('#123456'), 'a file');
} finally { rmSync(tmp, { recursive: true, force: true }); }
const still = (d: Illustration) => svg(d, inspect(d).frames[d.still]); ok(still(base({ label: 'a "box"' })).includes('aria-label="a &quot;box&quot;"') && still(base()).includes('aria-hidden') && !still(base()).includes(ID), 'for screen readers');
console.log(bad ? `illustrations: ${bad} failed` : 'illustrations: all passed'); if (bad) process.exitCode = 1;
