#!/usr/bin/env node
// Every example draws clean, and the mistakes agents make are caught. Run `bun run test` after changing anything in the skill.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmdirSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { component, figure, load, type Options, preview, shared, spaceOf } from '../skills/isoception/scripts/figure.ts';
import type { Brief, Fig, Key, Part } from '../skills/isoception/scripts/types.ts';
import { fileURLToPath } from 'node:url';
let bad = 0; const ok = (c: unknown, m: string) => { if (!c) { bad++; console.log(`fail: ${m}`); } };
// an installer reads the top of SKILL.md as YAML, where a colon and a space inside a value end it: then nobody can install the skill
const top = readFileSync(new URL('../skills/isoception/SKILL.md', import.meta.url), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)?.[1].split(/\r?\n/) ?? [], meta = new Map(top.map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
ok(meta.get('name') === 'isoception' && meta.get('description'), 'SKILL.md needs a name and a description at the top');
for (const [k, v] of meta) { ok(!/:(\s|$)|\s#/.test(v) && !/^["'&*!|>%@`#{}[\],?-]/.test(v), `SKILL.md: "${k}" has a character that breaks installing it, such as a colon`); ok(v.length <= 1024, `SKILL.md: "${k}" is longer than 1024 characters`); }
// installers link to the skill from a project: every script has to run from there too, and with nothing to do it says how to use it
{
  const own = mkdtempSync(join(tmpdir(), 'iso-link-')), link = join(own, 'isoception'); symlinkSync(fileURLToPath(new URL('../skills/isoception', import.meta.url)), link, 'junction');
  for (const s of ['scripts/figure.ts', 'scripts/fold.ts', 'scripts/curve.ts', 'scripts/look.ts', 'illustrations/scripts/draw.ts', 'illustrations/scripts/logo.ts']) { let said = ''; try { said = execFileSync(process.execPath, [join(link, s)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { said = String((e as { stdout?: string }).stdout ?? ''); } ok(said.trim(), `${s} does nothing when the skill is a link`); }
  // only the link goes, never what it points to
  try { unlinkSync(link); } catch { rmdirSync(link); } rmdirSync(own);
}
const dir = new URL('../skills/isoception/examples/', import.meta.url);
for (const n of readdirSync(dir).filter((q) => q.includes('.figure.'))) {
  const fig = await load<Fig>(fileURLToPath(new URL(n, dir)));
  const runs = fig.parts.some((p) => !p.inside && [p.top, p.front, p.side].some((l) => l?.some((m) => m.keys)));
  for (const view of fig.parts.some((p) => p.lift) ? ['closed', 'exploded'] : ['closed']) for (const labels of ['none', 'dimensions', 'parts', 'both']) for (const motion of ['none', 'loop', 'scroll', 'live', 'touch']) {
    const r = figure(fig, { brief: { view, labels, motion } }), who = `${n} ${view} ${labels} ${motion}`, errors = r.issues.filter((i) => i.level === 'error');
    ok(!errors.length && r.svg, `${who}: ${errors.map((i) => i.m).join('; ')}`); ok(!/NaN|undefined/.test(r.svg), `${who}: a number is missing`);
    const c = component(r, { file: 'x', from: 'x' });
    ok(!c.issues.length, `${who}: ${c.issues.map((i) => i.m).join('; ')}`); ok(!/undefined|NaN|\biso[a-z0-9]{5,}-|~~|@@/.test(c.code), `${who}: something was left over in the component`);
    // every solid is in the component once, and every style it uses is there
    const count = (t: string, re: RegExp) => (t.match(re) ?? []).length, shapes = (t: string) => count(t, /<(path|rect|circle|text)\b/g);
    const bare = (t: string) => t.replace(/<(mask|pattern)[\s\S]*?<\/\1>/g, ''); ok(shapes(bare(c.code.split('const CSS')[0])) === shapes(bare(r.svg)), `${who}: the component lost or gained a shape`);
    for (const [, k] of c.code.matchAll(/className="(iso-\d+)"/g)) ok(c.code.split('const CSS')[1].includes(`.${k}{`), `${who}: ${k} has no style`);
    ok(c.live === (motion === 'live') && c.code.startsWith('"use client"') === c.live, `${who}: only a live component runs in the browser`);
    if (motion === 'none' || motion === 'loop') ok(/@keyframes/.test(r.svg) === (motion === 'loop' && (view === 'exploded' || /dimensions|both/.test(labels) || runs)), `${who}: motion`);
  }
  const r = figure(fig); ok(!r.issues.length, `${n}: ${r.issues.map((i) => i.m).join('; ')}`); ok(figure(fig).svg === r.svg, `${n} is not repeatable`); ok(preview(fig, r).includes('<table>'), `${n}: preview`);
}
const base = (o: Partial<Fig> = {}): Fig => ({ name: 'Box', facts: { w: { value: 40, status: 'given' } }, parts: [{ id: 'a', at: [0, 0, 0], size: [40, 40, 10], tone: 'accent', facts: { x: 'w' } }], ...o });
const says = (fig: Fig, re: RegExp, brief?: Partial<Brief>) => figure(fig, { brief }).issues.some((i) => re.test(i.m)), part = (o?: Partial<Part>): Part => ({ id: 'b', at: [0, 0, 10], size: [40, 40, 5], ...o });
ok(says(base({ facts: { w: { value: 41, status: 'given' } } }), /drawn 40 mm, but fact "w" says 41/), 'a part that disagrees with its fact');
ok(says(base({ facts: { w: { value: 40, status: 'official' } } }), /needs the URL/), 'an official number with no URL');
ok(says(base({ facts: { w: { value: 40, status: 'estimated' } } }), /say how/), 'an estimate with no reason');
ok(says(base({ dims: [{ part: 'a', axis: 'x', from: 0, to: 30, fact: 'w' }] }), /drawn 30 mm/), 'a dimension that disagrees');
ok(says(base({ parts: [...base().parts, part({ at: [20, 20, 5] })] }), /run through/), 'parts that overlap');
ok(says(base({ parts: [...base().parts, part({ id: 'a' })] }), /two parts/), 'one id twice');
ok(says(base({ parts: [part({ size: [40, 0, 5] })] }), /size is above 0/), 'a flat part');
ok(says(base(), /needs parts with a "lift"/, { view: 'exploded' }), 'nothing to explode');
ok(says(base(), /too bare/), 'a bare figure');
const cap = (o: Partial<Part>) => base({ parts: [...base().parts, part({ size: [20, 20, 8], ...o })] });
ok(figure(cap({ taper: 3 })).svg !== figure(cap({})).svg && figure(cap({ taper: 3 })).svg === figure(cap({ taper: [3, 3, 3, 3] })).svg, 'a part that narrows');
ok(figure(cap({ taper: 0 })).svg.replace(/iso\w+/g, '') === figure(cap({})).svg.replace(/iso\w+/g, ''), 'no taper changes nothing');
ok(says(cap({ taper: 10 }), /leave some top/), 'a taper with no top left');
ok(says(cap({ taper: 2, axis: 'x' }), /can taper/), 'a taper on its side');
ok(says(cap({ taper: 2, front: [{ type: 'dot', at: [5, 4] }] }), /it tapers/), 'marks on a slope');
ok(figure(base({ facts: { w: { value: 40, status: 'estimated', why: 'photo' } }, dims: [{ part: 'a', axis: 'x', fact: 'w' }] })).svg.includes('≈ 40 mm'), 'an estimate is marked');
ok(figure(base()).svg.includes('--_accent:var(--iso-accent,'), 'the site can set the accent');
ok(!figure(base({ accent: ['#2563eb', '#60a5fa'], ownAccent: true })).svg.includes('--iso-accent'), 'a figure can keep its own accent');
ok(figure(base({ unit: 'in', dims: [{ part: 'a', axis: 'x', fact: 'w' }] })).svg.includes('1.57 in'), 'inches');
const lens = { ...part({ size: [10, 10, 4], r: 5 }) }, called = (o: object) => base({ parts: [...base().parts, lens], facts: { ...base().facts, d: { value: 10, status: 'given' } }, dims: [{ part: 'b', axis: 'x', fact: 'd', ...o }] });
ok(figure(called({ callout: 'right' })).svg.includes('Ø 10 mm'), 'a round part is called out by its diameter');
ok(says(called({ callout: 'up' }), /callout is/), 'a callout to nowhere');
ok(figure(called({})).svg.includes('class="iso-words"') && !figure(called({}), { brief: { labels: 'none' } }).svg.includes('class="iso-words"'), 'words can be hidden');
ok(figure(base({ name: '<b>"&' })).svg.includes('&lt;b&gt;&quot;&amp;'), 'the name is escaped');
const open = (motion: string, o: Partial<Fig> = {}) => figure(base({ parts: [{ ...base().parts[0], name: 'Lid', lift: 30, press: 1 }, part({ id: 'c', at: [0, 0, 0], inside: true, name: '<In>' }), part({ of: 'a', lift: 30 })], ...o }), { brief: { view: 'exploded', labels: 'none', motion } });
const moving = open('live').svg;
ok(/data-opens/.test(moving) && /\[data-open\]/.test(moving), 'live opens');
ok((moving.match(/data-part="a"/g) ?? []).length === 2, 'a part lights up with the one it belongs to');
ok(/data-tip="c"/.test(moving) && moving.includes('&lt;In&gt;') && /data-press/.test(moving), 'live names and presses');
ok(!/@keyframes/.test(moving), 'live has no clock');
ok(/animation-timeline:--iso/.test(open('scroll').svg) && !/data-part|data-open/.test(open('scroll').svg), 'scroll is CSS only');
ok(says(base({ parts: [...base().parts, part({ of: 'nope' })] }), /which does not exist/), 'belongs to nothing');
ok(says(base(), /nothing answers/, { motion: 'live' }), 'live with no names');
const ruled = (o?: Partial<Fig>) => /fill="url\(#iso\w+-r\)"/.test(figure(base(o)).svg);
ok(!ruled() && ruled({ shadow: true }), 'a ruled shadow only when asked for');
// marks that move
const spin = (keys: Key[], brief?: Options['brief']) => figure(base({ parts: [{ ...base().parts[0], top: [{ type: 'dot', at: [20, 20], r: 4, keys }] }] }), { brief: { labels: 'none', ...brief } }), wheel: Key[] = [[0, { turn: 0 }], [1, { turn: 360 }]];
ok(/rotate\(360deg\)/.test(spin(wheel).svg) && !spin(wheel).issues.some((i) => /jumps/.test(i.m)), 'a full turn is not a jump');
ok(spin([[0, {}], [1, { x: 5 }]]).issues.some((i) => /jumps/.test(i.m)), 'a loop that jumps');
ok(!/@keyframes/.test(spin(wheel, { motion: 'none' }).svg), 'none holds the marks still');
const turned = component(spin(wheel), { file: 'x', from: 'x' }).code;
ok(/className="iso-1"/.test(turned) && /\.iso-1\{animation:x-1 /.test(turned) && !/"use client"/.test(turned), 'a mark that moves works in the component, with no JavaScript');
// the component and its parts
const made = (o: Partial<Fig>, brief?: Partial<Brief>, ts = true) => component(figure(base(o), { brief }), { file: 'my-box', from: 'x', ts }), two = (o: Partial<Part> = {}) => ({ parts: [{ ...base().parts[0], name: 'Lid', lift: 30, ...o }, part({ id: 'c', at: [0, 0, 0], inside: true, name: 'In <1> {x}' }), part({ id: 'd', at: [0, 0, 10], size: [5, 5, 2], lift: 30 })] });
const lone = made(two());
ok(lone.components.join() === 'MyBoxLid' && /export function MyBox\(props: /.test(lone.code) && /export function MyBoxRoot\(/.test(lone.code), 'a component, its root and its parts');
ok(!/"use client"|live-figure/.test(lone.code), 'a still figure needs nothing');
ok(/<g data-part="lid" \{\.\.\.props\}>/.test(lone.code), 'a part takes props');
ok(/:is\(\[data-figure=my-box\],\[data-figure=my-box\] \[data-part\]\)\{--_ink/.test(lone.code), 'one part can have its own colours');
const lively = made(two({ press: 1 }), { view: 'exploded', labels: 'none', motion: 'live' });
ok(lively.components.join() === 'MyBoxIn1X,MyBoxLid,MyBoxLabels' && /from "\.\/live-figure"/.test(lively.code) && !/opens=/.test(lively.code), 'a live component');
ok(lively.code.includes('{"In <1> {x}"}'), 'a name is safe in JSX'); ok(/\[data-pressed\] \.iso-/.test(lively.code), 'a button presses');
ok(/opens=\{false\}/.test(made(two(), { labels: 'none', motion: 'live' }).code), 'a closed live figure does not open');
ok(!/: (RootProps|PartProps|Omit)|import \{[^}]*type /.test(made(two(), { view: 'exploded', motion: 'live' }, false).code), '.jsx has no types');
ok(made({}).issues.some((i) => /one piece/.test(i.m)) && made({}).components.join() === 'MyBoxBody', 'a figure with no names');
const twin = made({ parts: [{ ...base().parts[0], name: 'Port' }, part({ name: 'Port' }), part({ id: 'l', at: [0, 0, 15], name: 'Labels' })] });
ok(twin.components.join() === 'MyBoxPort,MyBoxPort2,MyBoxLabelsPart' && twin.issues.length === 2, 'two parts with one name, and a name that is taken');
// touch: keys that go down alone, and a knob
const board = (knob: Partial<Part> = {}) => ({ parts: [{ ...base().parts[0], name: 'Case', press: undefined }, part({ id: 'k1', name: 'Keys', at: [2, 2, 10], size: [8, 8, 5], press: 2 }), part({ id: 'k2', of: 'k1', at: [12, 2, 10], size: [8, 8, 5], press: 2 }), part({ id: 'bar', name: 'Bar', at: [2, 30, 10], size: [12, 3, 1], top: [{ type: 'dot', at: [2, 1.5] }, { type: 'dot', at: [6, 1.5] }] }), part({ id: 'kn', name: 'Knob', at: [22, 22, 10], size: [16, 16, 5], r: 8, turns: 270, lights: 'bar', top: [{ type: 'path', d: 'M8 1V3' }], ...knob })] });
const touchy = { labels: 'none', motion: 'touch' } as const, keyed = made({ parts: board().parts.slice(0, 3) }, touchy), knobbed = made(board(), touchy);
ok(!keyed.needs && !/"use client"|touch-figure/.test(keyed.code) && keyed.code.split('className="iso-key"').length === 3 && /\.iso-key:hover \.iso-/.test(keyed.code), 'keys go down alone, with no JavaScript');
ok(knobbed.needs === 'touch' && /from "\.\/touch-figure"/.test(knobbed.code) && /<TouchFigureDial data-part="knob" sweep=\{270\} aria-label="Knob"/.test(knobbed.code) && !/role="img"/.test(knobbed.code), 'a knob that turns');
ok(knobbed.code.includes('<g data-part="keys" aria-hidden="true"') && !/data-part="knob"[^>]*aria-hidden/.test(knobbed.code), 'only the knob is read out');
ok(knobbed.code.split('var(--_level').length === 3, 'a light for each dot');
ok(!/iso-key|iso-turns|--_level/.test(made(board(), { labels: 'none', motion: 'none' }).code), 'still when it is not touch');
ok(says(base(board({ r: 2 })), /only a round part/, touchy) && says(base(board({ lights: 'k1' })), /no dots/, touchy) && says(base(), /nothing answers/, touchy), 'a knob that can not work');
// audio listens for what a touch figure draws, so the names have to agree
const heard = shared('audio', true);
ok(heard.includes('".iso-key"') && keyed.code.includes('className="iso-key"') && ['role: "slider"', '"aria-valuenow"', '"aria-valuetext"', 'lights off'].every((t) => shared('touch', true).includes(t)) && ['[role=slider]', 'aria-valuenow', 'aria-valuetext', 'lights off'].every((t) => heard.includes(t)), 'audio finds the keys and the knob');
// two parts that are each partly in front of the other
const hook = made({ parts: [{ id: 'a', name: 'A', at: [0, 0, 0], size: [40, 10, 10], facts: { x: 'w' } }, { id: 'b', name: 'B', at: [0, 10, 0], size: [10, 10, 10] }, { id: 'a2', of: 'a', at: [0, 20, 0], size: [40, 10, 10] }] });
ok(/mask id=\{`\$\{id\}-cut-1`\}/.test(hook.code) && /:not\(:has\(\[data-part=[ab]\]\)\) \.iso-cut-1\{mask:none\}/.test(hook.code), 'parts that interlock');
ok(component(figure(base()), { file: '3d-box', from: 'x' }).code.includes('export function Figure3dBox('), 'a file name that starts with a number');
for (const lib of [[shared('live', true), shared('live', false)], [shared('touch', true), shared('touch', false)], [shared('audio', true), shared('audio', false)]]) ok(lib.every((t) => t.startsWith('"use client"')) && !/ChangeReason|: string|<\{|interface |\bas /.test(lib[1].replace(/\/\/.*/g, '')), 'the shared files, with and without types');
// the positions written for `space` are the ones it was drawn with
const front = figure(await load<Fig>(fileURLToPath(new URL('phone-front.figure.ts', dir)))), place = await import(`data:text/javascript,${encodeURIComponent(spaceOf(front, false))}`);
const near = (a: number[], b: number[]) => a.length === 6 && a.every((n, i) => Math.abs(n - b[i]) < 0.02), nums = (t: string) => (t.match(/-?[\d.]+/g) ?? []).map(Number), drawn = [...front.svg.matchAll(/matrix\(([^)]+)\)/g)].map((m) => nums(m[1]));
ok(drawn.some((m) => near(nums(place.onTop(8)), m)), 'space: the glass is where it is drawn'); ok(drawn.some((m) => near(nums(place.onFront(148, 7)), m)), 'space: so is the port');
const plug = place.barY(36, 4, [8, 2], [148, 160], 1); ok(/^M[\d. L-]+Z$/.test(plug.all) && /^M[\d. L-]+Z$/.test(plug.face), 'space: a plug'); ok(!/: Point|: number|type /.test(spaceOf(front, false).replace(/\/\/.*|\/\*\*.*/g, '')), 'space without types');
// what folds: the examples are clean in every pose, and the mistakes are caught
const { check, componentOf, preview: foldPage, svgOf, text } = await import('../skills/isoception/scripts/fold.ts'), { cssOf, drawFold, loopOf, playAt, poseAt, turningAt, viewOf } = await import('../skills/isoception/templates/fold.ts');
type Fold = import('../skills/isoception/templates/fold.ts').Fold;
for (const n of readdirSync(dir).filter((q) => q.includes('.fold.'))) {
  const f = await load<Fold>(fileURLToPath(new URL(n, dir))), issues = check(f);
  ok(!issues.length, `${n}: ${issues.map((i) => i.m).join('; ')}`); ok(foldPage(f, issues).includes('<table>'), `${n}: preview`);
  for (let a = 0; a <= (f.limit ?? 180); a += 3) ok(!/NaN|undefined|Infinity/.test(svgOf(f, a)), `${n}: a number is missing at ${a}`);
  // nothing jumps: not in the loop, not where it starts again, and not on the way into it
  const steady = (at: (t: number) => { open: number; turn: number }, end: number) => { let was = at(0); for (let t = 16; t <= end; t += 16) { const now = at(t); if (Math.abs(now.open - was.open) + Math.abs(now.turn - was.turn) > 12) return false; was = now; } return true; };
  ok(steady((t) => poseAt(f, t), 2 * loopOf(f)) && steady((t) => playAt(f, t), 3000 + loopOf(f)) && playAt(f, 0).open === f.rest, `${n}: it jumps`);
}
const flip = await load<Fold>(fileURLToPath(new URL('flip-phone.fold.ts', dir))), lid = await load<Fold>(fileURLToPath(new URL('laptop.fold.ts', dir)));
const wrong = (f: Fold, re: RegExp) => check(f).some((i) => re.test(i.m)), to = (f: Fold, more: Partial<Fold>): Fold => ({ ...f, ...more });
ok(Math.abs(turningAt(flip, 180).at(10, 5, 0)[1] + 10) < 1e-6 && Math.abs(turningAt(flip, 180).at(10, 5, 0)[2]) < 1e-6, 'flat, the halves mirror each other');
ok(wrong(to(flip, { facts: { ...flip.facts, thick: { value: 16, name: 'x', status: 'given' } } }), /shut, the thickness is drawn 14.4 mm, but fact "thick" says 16/), 'a fold that disagrees with its fact');
ok(wrong(to(flip, { facts: { ...flip.facts, open: { ...flip.facts.open, status: 'official' } as never } }), /needs the URL/), 'a fold with no source');
ok(wrong(to(flip, { steps: [{ open: 0, move: 2000, rest: 900 }, { open: 90, move: 2000, rest: 900 }, { open: 180, move: 2000, rest: 900 }] }), /looks like a stall/), 'a stall while it opens');
ok(wrong(to(flip, { steps: [{ open: 0, move: 2000, rest: 900 }, { open: 0, turn: 180, move: 2000, rest: 900 }, { open: 180, move: 2000, rest: 900 }] }), /still rolled over/), 'opening it while it is rolled over');
ok(wrong(to(flip, { steps: [{ open: 0, move: 2000, rest: 1800 }, { open: 180, move: 2000, rest: 2200 }] }), /only a sliver/) && !wrong(lid, /only a sliver/), 'a hinge that is never seen');
ok(!/class=/.test(svgOf(flip, 90)) && /path\{vector-effect:non-scaling-stroke\}/.test(foldPage(flip, [])), 'every line has the same weight');
ok(/fill="var\(--_hole\)" stroke="var\(--_pit\)"/.test(svgOf(flip, 180)), 'a hole has an edge in the dark');
ok(wrong(to(flip, { still: { ...flip.still, inside: [{ type: 'rect', at: [0, 3], size: [8, 60], color: 'accent' }] } }), /patch of accent on the screen/), 'a stripe of accent on the screen');
ok(wrong(to(flip, { still: { ...flip.still, edge: [{ type: 'dot', at: [80, 3], r: 1 }] } }), /runs off its face/), 'a mark off its face');
ok(wrong(to(lid, { hinge: { ...lid.hinge, pivot: [30, 13.6], barrel: undefined } }), /goes .* mm into the other half/), 'a lid that goes into the base');
ok(/from "\.\.\/lib\/fold-figure"/.test(componentOf('acme', { lib: '../lib', from: '../lib/figures/acme.fold' })) && shared('foldFigure', true).includes('from "./fold"') && !/: Fold\b|as const|type Fold/.test(shared('foldFigure', false).replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '')), 'a component that folds finds what it needs');
for (const ts of [true, false]) ok(/^\/\/.*\n"use client";\n/.test(componentOf('acme', { ts })), 'a component that folds stays in the browser, so a visit does not measure it again');
// nothing pops from behind to in front: a lid and its hinge swap places only when the face between them is edge on
const layers = (f: Fold, a: number) => [...svgOf(f, a).matchAll(/data-part="(still|turning|hinge)"/g)].map((m) => m[1]).join();
for (let a = 1; a <= lid.limit!; a++) if (Math.abs(a - 135) > 1) ok(layers(lid, a) === layers(lid, a - 1), `the lid and its hinge swap places at ${a} degrees`);
ok(wrong(to(lid, { turning: { ...lid.turning, from: 4 } }), /starts inside the hinge/) && wrong(to(lid, { hinge: { ...lid.hinge, barrel: { r: 2.6, still: [[34, 60]], turning: [[50, 80]] } } }), /run into each other/), 'a hinge that can not be built');
// round edges, a block on its end, and two legs to stand on
const soft = to(lid, {
  still: { ...lid.still, hingeR: 2, bevel: [1.5, 1.5], seam: lid.still.thick / 2, cut: { from: 40, to: lid.length - 40, high: 4, deep: 12, r: 2 }, raised: [...(lid.still.raised ?? []), { on: 'end', at: [-1, 1], size: [9, 5], r: 1, to: 1.2, bevel: 0.6, tone: 'grey' }] },
  turning: { ...lid.turning, hingeR: 2, bevel: [1, 1] },
});
const legsOf = (f: Fold) => svgOf(f, 90).match(/<g data-part="still">[^]*?(?=<g data-part)/)?.[0] ?? '';
ok(!check(soft).some((i) => i.level === 'error') && legsOf(soft).length > legsOf(lid).length && !/NaN/.test(svgOf(soft, 90)), `a soft lid on legs: ${check(soft).map((i) => i.m).join('; ')}`);
ok(wrong(to(soft, { still: { ...soft.still, bevel: [9, 9] } }), /how round its edges are/) && wrong(to(soft, { still: { ...soft.still, cut: { ...soft.still.cut!, deep: 1 } } }), /leaves two legs/), 'edges and legs that can not be built');
// with no steps it stays still, open at `rest`
const calm = to(lid, { steps: [] });
ok(!check(calm).some((i) => i.level === 'error') && loopOf(calm) === 0 && poseAt(calm, 5000).open === calm.rest, 'a static one that folds');
// a photo is laid on the face it is of, the right way up
const { alone, browser, cornersOf, run, SEEN, suspects, testPage } = await import('../skills/isoception/scripts/look.ts'), cube = base({ parts: [{ id: 'a', at: [0, 0, 0], size: [40, 30, 10] }] });
const turns = (c: number[][]) => c.reduce((s, [x, y], i) => { const [p, q] = c[(i + 1) % 4]; return s + x * q - p * y; }, 0) > 0; // clockwise on a screen: not a mirror image
for (const face of ['top', 'front', 'side', 'a.top']) ok(turns(cornersOf(cube, face)), `${face} is mirrored`);
for (const face of ['still.inside', 'still.end', 'still.edge', 'turning.inside', 'turning.outside', 'turning.end', 'turning.edge']) ok(turns(cornersOf(lid, face)), `${face} is mirrored`);
const [tl, tr, , bl] = cornersOf(cube, 'front'); ok(tl[0] < tr[0] && tl[1] < bl[1] && tl[0] === bl[0], 'front: its top left');
// the flicker test finds nothing in the examples, and finds a hinge that jumps in front of its lid
const exe = browser();
if (!exe) console.log('no browser here: the flicker test itself was not tried');
else {
  const tmp = mkdtempSync(join(tmpdir(), 'isoception-test-')), hingeOf = /<g data-part="hinge">.*?<\/g>/, one = drawFold(lid, 60).map(text).join(''), pin = one.match(hingeOf)?.[0] ?? '';
  const jumped = [{ open: 60, turn: 0, a: one, b: one.replace(pin, '') + pin }], found = async (n: string, f: Fold, pairs: typeof jumped) => { const file = join(tmp, `${n}.html`), { width, height } = viewOf(f); writeFileSync(file, testPage(pairs, cssOf(f), alone(f), [width, height])); return (JSON.parse(await run(exe, file)) as { size: number }[]).filter((j) => j.size >= SEEN).length; };
  const [a, b, d, c] = await Promise.all([found('flip', flip, suspects(flip)), found('lid', lid, suspects(lid)), found('soft', soft, suspects(soft)), found('jumped', lid, jumped)]); rmSync(tmp, { recursive: true, force: true });
  ok(!a && !b, 'an example flickers'); ok(!d, 'round edges flicker'); ok(pin && c === 1, 'a hinge that jumps to the front is not found');
}
// one folder in a project: what a page imports, and beside it what that is made from
const { home, outOf, toLib } = await import('../skills/isoception/scripts/home.ts'), at = 'components/isoception';
ok(outOf(`src/${at}/lib/figures/acme.figure.ts`) === `src/${at}/figures/acme.tsx` && outOf(`${at}/lib/figures/acme.figure.mjs`) === `${at}/figures/acme.jsx` && outOf(`${at}/lib/figures/acme.fold.ts`) === `${at}/figures/acme.tsx` && outOf(`${at}/lib/figures/acme.curve.ts`) === `${at}/figures/acme.tsx` && !outOf('figures/acme.figure.ts'), 'where a component goes');
ok(toLib(`${at}/figures/a.tsx`) === '../lib' && toLib('C:\\x\\isoception\\illustrations\\a.tsx') === '../lib' && toLib('components/figures/a.tsx') === '.' && home(fileURLToPath(dir)) === at, 'where what it shares is');
ok(/from "\.\.\/lib\/live-figure"/.test(component(figure(base({ parts: [{ ...base().parts[0], name: 'Lid', lift: 30 }, part({ id: 'in', at: [0, 0, 0], name: 'In' })] }), { brief: { motion: 'live' } }), { file: 'x', from: 'x', lib: '../lib' }).code), 'a live component finds it');
console.log(bad ? `${bad} failed` : 'all passed'); process.exitCode = bad ? 1 : 0;
