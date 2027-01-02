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
import { check, ID, inspect, lettering, unsaid } from '../skills/isoception/illustrations/scripts/check.ts';
import { alike, live, svg } from '../skills/isoception/illustrations/scripts/draw.ts';
import { clean, react } from '../skills/isoception/illustrations/scripts/logo.ts';

// an example names its imports without an ending, as a project does
type Next = (spec: string, context: object) => { url: string };
(nodeModule as unknown as { registerHooks(hooks: { resolve(spec: string, context: object, next: Next): { url: string } }): void }).registerHooks({ resolve: (spec, context, next) => { try { return next(spec, context); } catch (e) { if (/^\.\.?\//.test(spec)) return next(`${spec}.ts`, context); throw e; } } });

let bad = 0; const ok = (yes: unknown, what: string) => { if (!yes) { bad++; console.error(`failed: ${what}`); } };
const dir = (p: string) => fileURLToPath(new URL(p, import.meta.url)), says = (d: Illustration, m: RegExp) => check(d).some((i) => m.test(i.m));
const base = (more: Partial<Illustration> = {}) => defineIllustration({ section: { title: 'Boxes rise.' }, says: { 'boxes rise': 'a box that rises' }, view: 'iso', width: 200, height: 200, origin: [100, 100], loop: 4, still: 1, moments: { a: 0, b: 1, c: 2 }, draw: (t, { box }) => box([0, 0], [20, 20, 10 + 5 * Math.sin((2 * Math.PI * t) / 4)]), ...more });

// the examples: nothing to correct, in every look, and they start and stop well
for (const name of ['regions', 'terminal', 'doorstep']) {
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
const pen = makePen({ origin: [0, 0], width: 100, height: 100, look: 'plain' }, 'p'), faces = (s: string) => (s.match(/<path/g) ?? []).length;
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

// drafted, which it is unless it says otherwise: thinner lines inside, and letters made of strokes
const board = makePen({ origin: [0, 0], width: 100, height: 100 }, 'b'), big: [number, number][] = [[0, 0], [30, 0], [30, 30], [0, 30]];
ok(faces(board.solid(big, [0, 0, 20])) === 4 && faces(board.box([0, 0], [30, 30, 20])) === 3, 'nothing is drawn on the sides');
ok(board.text('read', [0, 0]) === board.text('READ', [0, 0]) && !board.text('read #1', [0, 0]).includes('<text') && board.text('né', [0, 0]).includes('<text') && board.text('a < b & c', [0, 0]).includes('A &lt; B &amp; C'), 'letters are strokes, and what is not on the board is in the font');
ok(board.text('Read me', [0, 0], { font: 'sans' }).includes('>Read me<') && board.text('Read me', [0, 0], { font: 'sans' }).includes('--il-sans') && !board.text('Read me', [0, 0], { font: 'mono' }).includes('--il-sans'), 'words as they are on a screen');

// round: what is turned towards you is in the middle, what is behind is behind, and the way between two places is the short one
const earth = makePen({ origin: [0, 0], width: 100, height: 100, view: 'flat' }, 'g').globe([0, 0], 100, [20, 30]), whole = (p: readonly number[]) => p.map((v) => Math.round(v) || 0).join();
ok(whole(earth.on([20, 30])) === '0,0' && whole(earth.on([20, 90])) === '0,-87' && earth.on([40, 30])[0] > 0 && earth.on([20, 30], 50).every((v) => Math.abs(v) < 1e-9), 'places on a globe');
ok(Math.abs(earth.near([20, 30]) - 1) < 1e-9 && earth.near([200, -30]) < -0.99, 'the far side'); ok(Math.abs(earth.apart([0, 0], [90, 0]) - 90) < 1e-6 && whole(earth.between([170, 0], [-170, 0], 0.5).map(Math.abs)) === '180,0', 'the short way round');
ok(earth.ring([20, 30], 10).every((p) => Math.abs(Math.hypot(p[0], p[1]) - 100 * Math.sin(Math.PI / 18)) < 1e-6), 'a circle on the ground'); ok(earth.word('hi', [20, 30]).art.includes('il-word') && earth.word('hi', [200, -30]).art === '' && earth.word('hi', [20, 30], { opacity: 0 }).art === '', 'a word on the ground');
ok(says(base({ view: undefined }), /from where it is seen/), 'no angle is the usual one'); ok([...lettering(base({ view: 'flat', draw: (_, { globe }) => globe([0, 0], 50, [0, 0]).word('hi', [0, 0], { size: 2 }).art }))].join() === 'hi,3.4', 'words on a globe are measured');

// facing you: x right, y down, and z lifts a thing so that its front edge shows
const sheet = makePen({ origin: [5, 5], width: 100, height: 100, view: 'flat', look: 'plain' }, 's'), key = sheet.solid(big, [0, 0, 6]);
ok(sheet.at([10, 20]).join() === '15,25' && sheet.at([10, 20, 6]).join() === '15,19', 'where points are, facing you'); ok(faces(key) === 3 && key.includes(`fill:${C.front}`) && !key.includes(`fill:${C.side}`) && key.lastIndexOf(`fill:${C.top}`) > key.lastIndexOf(`fill:${C.front}`), 'a thing that faces you shows its front edge and its top'); ok(faces(sheet.box([0, 0], [30, 30, 6])) === 2, 'and so does a box');
const label = pen.facing([10, 0, 5], 2); ok(label.at([0, 0]).join() === pen.at([10, 0, 5]).join() && label.at([3, 4]).map((n) => Math.round(n * 100) / 100).join() === '14.66,8', 'something that faces you in a picture that does not'); ok(pen.blend([0, 0], [1, 0], []).color !== label.blend([0, 0], [1, 0], []).color, 'the two never use one name twice');
{ const d = mkdtempSync(join(tmpdir(), 'layout-')); for (const [f, l] of [['a', 'a row'], ['b', 'A row '], ['c', 'a map']]) writeFileSync(join(d, `${f}.ts`), `export default {\n  layout: "${l}",\n};`); ok(alike(join(d, 'a.ts'), 'a row').join() === 'b.ts' && !alike(join(d, 'c.ts'), 'a map').length && !alike(join(d, 'c.ts')).length, 'two that are laid out the same'); rmSync(d, { recursive: true }); }
const middle = (s: string) => { const xs = [...s.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => +m[1]); return (Math.min(...xs) + Math.max(...xs)) / 2; }; ok(Math.abs(middle(board.text('HOH', [0, 0], { on: 'front', align: 'middle' }))) < 0.05 && pen.text('a', [0, 0], { align: 'middle' }).includes('text-anchor="middle"'), 'words in the middle');
ok(board.line(big, { stroke: C.line }).includes('*0.55') && !pen.line(big, { stroke: C.line }).includes('*0.55'), 'what is not an outline is thin'); ok(frame(base(), 1, 'a') === frame(base({ look: 'drafted' }), 1, 'a') && styles('a', {}) === styles('a', { look: 'drafted' }), 'drafted unless it says otherwise');
{ const d = base({ draw: (_, { keep, text }) => keep('word', () => text('word', [0, 0])) }); ok(frame({ ...d, look: 'plain' }, 1, 'a') !== frame({ ...d, look: 'drafted' }, 1, 'a'), 'what is kept is kept for each look'); ok(inspect(d, [], 'plain').about.look === 'plain' && inspect(d, [], 'plain').frames[1] !== inspect(d).frames[1], 'it can be looked at in another look'); }

// a camera: the place it looks at is in the middle, and what is beside it keeps its size
const cam = pen.camera(pen.at([10, 0]), 2); ok(cam.facing([10, 0]).at([0, 0]).join() === '50,50' && cam.facing([20, 0]).at([0, 0]).map((n) => Math.round(n * 100) / 100).join() === '67.32,60', 'where things are through the camera');
ok(cam.see('x').includes('translate(32.68 40) scale(2)') && !cam.see('x').includes('mask') && cam.see('x', 10).includes('mask'), 'what it sees');
const tag = (size: number, times = 1) => base({ width: 340, draw: (_, { text, camera }) => { const c = camera([0, 0], times); return c.see(text('far', [0, 0], { size })) + c.facing([0, 0]).text('near', [0, 0], { size: 8 }); } });
ok(lettering(tag(5, 2)).get('far') === 10 && lettering(tag(5, 2)).get('near') === 8, 'how large words are'); ok(says(tag(5), /too small to read on a phone: "far"\./) && !says(tag(5, 2), /too small/), 'words too small for a phone');

// logos: only shapes get through, and two of the same don't share ids
const drawn = clean('<svg viewBox="0 0 10 10"><defs><linearGradient id="g"><stop offset="0"/></linearGradient></defs><path fill="url(#g)" onclick="x()" d="M0 0h10v10z"/><script>x()</script></svg>'); ok(!/script|onclick/.test(drawn.body) && drawn.body.includes('url(#g)'), 'a logo is cleaned');
const logo: Logo = { title: 'Acme', light: drawn, dark: drawn }, two = pen.logo(logo, [0, 0], 10), ids = [...two.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]); ok(ids.length === 2 && ids[0] !== ids[1] && ids.every((i) => two.includes(`url(#${i})`)), 'ids'); ok(/AcmeMark\b/.test(react('acme', logo)), 'a logo as a component');

// the script itself: a component in a project, with what it needs beside it
const tmp = mkdtempSync(join(tmpdir(), 'isoception-')), run = (...a: string[]) => execFileSync(process.execPath, [dir('../skills/isoception/illustrations/scripts/draw.ts'), ...a], { cwd: tmp, encoding: 'utf8' });
try {
  const { mkdirSync } = await import('node:fs'), at = 'components/isoception'; mkdirSync(join(tmp, at, 'lib/illustrations'), { recursive: true });
  writeFileSync(join(tmp, at, 'lib/illustrations/terminal.ts'), readFileSync(dir('../skills/isoception/illustrations/examples/terminal.ts'), 'utf8').replace('../templates/illustration', '../illustration'));
  run(`${at}/lib/illustrations/terminal.ts`, '-o', `${at}/illustrations/terminal.tsx`); const made = readFileSync(join(tmp, at, 'illustrations/terminal.tsx'), 'utf8');
  ok(existsSync(join(tmp, at, 'lib/illustration.ts')) && existsSync(join(tmp, at, 'lib/illustration-view.tsx')) && made.includes('from "../lib/illustrations/terminal"') && made.includes('from "../lib/illustration-view"') && /export function Terminal\(/.test(made), 'a component');
  run(`${at}/lib/illustrations/terminal.ts`, '-o', 'terminal.svg', '--accent', '#123456'); const one = readFileSync(join(tmp, 'terminal.svg'), 'utf8'); ok(one.startsWith('<svg') && one.includes('width="452"') && one.includes('#123456'), 'a file');
} finally { rmSync(tmp, { recursive: true, force: true }); }
const still = (d: Illustration) => svg(d, inspect(d).frames[d.still]); ok(still(base({ label: 'a "box"' })).includes('aria-label="a &quot;box&quot;"') && still(base()).includes('aria-hidden') && !still(base()).includes(ID), 'for screen readers');
console.log(bad ? `illustrations: ${bad} failed` : 'illustrations: all passed'); if (bad) process.exitCode = 1;
