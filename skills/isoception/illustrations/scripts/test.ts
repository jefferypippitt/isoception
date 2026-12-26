#!/usr/bin/env node
// Every example renders clean, and the mistakes agents make are caught. Runs with the skill's own test.ts. Run after changing draw.ts.
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { alike, CAMERAS, draw, type Scene } from './draw.ts';
import { clean, react } from './logo.ts';
import { load } from '../../scripts/load.ts';
import type { Logo } from '../../scripts/types.ts';
let bad = 0; const ok = (c: unknown, m: string) => { if (!c) { bad++; console.log(`fail: ${m}`); } };
const dir = new URL('../examples/', import.meta.url), says = (s: Scene, re: RegExp) => draw(s).issues.some((i) => re.test(i.m));
for (const n of readdirSync(dir).filter((n) => n !== 'define-illustration.ts')) { const s = await load<Scene>(fileURLToPath(new URL(n, dir))), r = draw(s); ok(!r.issues.length, `${n}: ${r.issues.map((i) => i.m).join('; ')}`); ok(draw(s).svg === r.svg, `${n} is not repeatable`); ok(/prefers-reduced-motion/.test(r.svg), `${n} moves`);
  const z = draw(s, { static: true }), id = (v: { svg: string }) => v.svg.match(/id="(\w+)"/)?.[1]; ok(!z.issues.length && !/@keyframes|animation:/.test(z.svg), `${n} static: nothing moves`); ok(id(z) !== id(r), `${n} static: both fit on one page`); ok(draw({ ...s, motion: 'none' }).svg.includes('<path') && !/@keyframes/.test(draw({ ...s, motion: 'none' }).svg), `${n}: motion none`); }
const a = { type: 'slab', id: 'a', size: [40, 40, 10], tone: 'accent' }, b = { type: 'slab', id: 'b', size: [40, 40, 10] };
ok(says({ objects: [a, { ...b, at: [20, 20, 5] }] }, /run through/), 'overlapping solids');
ok(says({ objects: [a, { ...b, at: [0, 0, 30], keys: [[0, {}], [0.5, { z: -25 }], [1, {}]] }] }, /run through.*%/), 'a collision mid-loop');
ok(says({ objects: [{ ...a, keys: [[0, {}], [1, { z: 9 }]] }] }, /jumps/), 'a loop that jumps');
ok(says({ objects: [{ ...a, top: [{ type: 'text', text: 'far too long to fit', at: [2, 10] }] }] }, /runs past/), 'text off its face');
ok(says({ objects: [{ ...a, top: [{ type: 'icon', icon: 'nope' }] }] }, /no icon/), 'an unknown icon');
ok(draw({ objects: [{ ...a, keys: [[0, {}], [0.5, { z: 9 }], [1, {}]] }] }, { static: true }).issues.some((i) => /set "still"/.test(i.m)), 'a static version with no moment chosen');
ok(says({ objects: [b] }, /accent/), 'nothing accented');
const broken: [part: unknown, says: RegExp][] = [[[a, b], /objects\[1\] is a list/], [undefined, /objects\[1\] is undefined/], [{ ...b, type: 'cube' }, /objects\[1\] \(b\): unknown type "cube"/], [{ type: 'slab', id: 'c' }, /\(c\): wrong or missing size/], [{ ...b, at: [0, NaN, 0] }, /"at" is/], [{ type: 'wire', id: 'w' }, /"points" is a list/], [{ ...b, top: [{ type: 'rect', at: [1, 1] }] }, /b\.top mark 0 \(rect\): it needs "size"/]];
for (const [part, re] of broken) ok(says({ objects: [a, part] }, re), `a broken part is named: ${re}`);
ok(says({ objects: [a, ...['p', 'q', 'r'].map((id, i) => ({ ...a, id, at: [60 + i * 60, 0, 0] }))] }, /4 kinds of accented part \(a, p, q, r\)/), 'too much accent says what');
ok(says({ objects: [a, { ...b, at: [60, 0, 0] }] }, /too bare/), 'a bare scene');
ok(/clip-path/.test(draw({ objects: [{ ...a, clip: { at: [0, 0, 5], size: [40, 40, 9] } }] }).svg), 'a clipped part');
ok(draw({ objects: [{ ...a, top: [{ type: 'text', text: '<i>&"', at: [2, 10] }] }] }).svg.includes('&lt;i&gt;&amp;'), 'text is escaped');
const o = draw({ objects: [{ ...a, at: [0, 0, 10] }, b] }).svg; ok(o.lastIndexOf('fill="var(--_soft)"') > o.indexOf('fill="var(--_top)"'), 'the upper slab is drawn last');
// the order: worked out over the whole loop, also where numbers would go round in a ring
const row = (more = {}) => [0, 1, 2].flatMap((l) => [{ type: 'slab', id: `shelf-${l}`, at: [-2, -2, l * 12], size: [84, 22, 2], ...more }, ...[0, 1, 2, 3, 4].map((c) => ({ type: 'slab', id: `box-${c}-${l}`, at: [c * 16 + 1, 1, 2 + l * 12], size: [14, 17, 8], tone: c + l ? 'plain' : 'accent' }))]);
ok(!draw({ objects: row() }).issues.length, `shelves full of boxes: ${draw({ objects: row() }).issues.map((i) => i.m).join('; ')}`); ok(says({ objects: row({ order: 1 }) }, /shelf|box/) && says({ objects: row({ order: 1 }) }, /box-\S+ is drawn behind shelf-\d, and belongs in front/), 'parts that stand still in the wrong order');
const over = { ...b, id: 'mover', size: [10, 10, 10], keys: [[0, {}], [0.3, { x: 90 }], [0.7, { x: 90 }], [1, {}]] }, wall = { ...a, id: 'wall', at: [30, 0, 0], size: [10, 40, 40] };
ok(!says({ objects: [{ ...over, at: [60, 10, 0], keys: [[0, { z: 80, o: 0 }], [0.3, {}], [1, {}]] }, wall] }, /order|behind/), 'a part that comes in from above'); ok(says({ objects: [{ ...over, at: [30, 45, 0], keys: [[0, {}], [0.4, { x: -15, y: -35 }], [0.6, { x: -15, y: -35 }], [1, {}]] }, wall] }, /no order is right/), 'a part that is in front, and then behind');
const fed = (more?: object) => ({ objects: [{ ...a, id: 'job', size: [10, 10, 8], at: [10, 5, 0], through: true, clip: { at: [0, 0, 0], size: [42, 20, 20] }, keys: [[0, {}], [0.4, { x: 70 }], [0.8, { x: 70, o: 0 }], [0.9, { o: 0 }], [1, {}]], ...more }, { ...b, id: 'machine', at: [40, 0, 0], size: [20, 20, 20] }], still: 0.5 });
ok(!says(fed(), /drawn behind|no order/) && says(fed({ order: 5 }), /machine is drawn behind job/), 'a part that goes into a machine stays behind its wall');
// people, and a site that only knows .dark
const crowd = draw({ objects: [{ type: 'slab', id: 'floor', size: [80, 80, 4] }, ...[10, 30, 50].map((x, i) => ({ type: 'person', id: `p${i}`, at: [x, 30, 4], tone: i ? 'plain' : 'accent' }))] }); ok((crowd.svg.match(/<circle/g) ?? []).length === 6 && !crowd.issues.some((i) => i.level === 'error'), 'people'); ok(says({ objects: [{ type: 'person', id: 'p', size: [1, 2, 3] }] }, /one number/), 'a person with three sizes');
ok(/prefers-color-scheme/.test(draw({ objects: [a] }).svg) && !/prefers-color-scheme/.test(draw({ objects: [a] }, { dark: 'class' }).svg) && /\.dark/.test(draw({ dark: 'class', objects: [a] }).svg) && says({ dark: 'never', objects: [a] }, /unknown dark/), 'dark by the system, or only by a class');
// cameras: four of them, each its own view, and no two drawings on a page with the same base and camera
const view = (more: Scene) => draw({ ...more, objects: [a, { ...b, at: [60, 0, 0] }] }).svg.replace(/\bil[a-z0-9]{4,8}\b/g, 'il'), seen = Object.keys(CAMERAS).map((camera) => view({ camera })), on = (base: string, camera?: string, page = 'p') => ({ page, base, camera });
ok(new Set(seen).size === 4 && view({}) === seen[0] && says({ camera: 'sideways', objects: [a] }, /unknown camera/) && says({ page: 'p', objects: [a] }, /what it stands on/), 'cameras');
ok(alike([['x', on('plate')], ['y', on('plate', 'standard')], ['z', on('plate', 'low')], ['w', on('track')], ['v', on('plate', undefined, 'q')]]).length === 1, 'drawings of one page that look alike');
{ const { mkdtempSync, writeFileSync, existsSync, rmSync } = await import('node:fs'), { tmpdir } = await import('node:os'), { join } = await import('node:path'), { spawnSync } = await import('node:child_process');
  const box = mkdtempSync(join(tmpdir(), 'iso-')), put = (n: string, s: string) => writeFileSync(join(box, n), s), scene = (camera: string) => `export default { page: 'p', base: 'track', camera: '${camera}', objects: [] };`;
  put('one.ts', scene('low')); put('two.ts', `import { writeFileSync } from 'node:fs'; writeFileSync(new URL('./ran', import.meta.url), ''); ${scene('low')}`); put('three.ts', scene('high'));
  const out = spawnSync(process.execPath, [fileURLToPath(new URL('./illustrate.ts', import.meta.url)), join(box, 'one.ts')], { encoding: 'utf8' }).stdout;
  ok(/two\.ts both stand on "track"/.test(out) && !/three\.ts/.test(out), `the scenes beside it are compared: ${out}`); ok(!existsSync(join(box, 'ran')), 'a scene beside it is read, never run'); rmSync(box, { recursive: true }); }
// words and icons are for interface, not for a drawing
const worded = { objects: [{ ...a, top: [{ type: 'text', text: 'Hi', at: [2, 10] }, { type: 'icon', icon: 'bell', at: [20, 20], size: 12 }] }] };
ok(says(worded, /piece of text/) && says(worded, /1 icon:/) && !says({ ...worded, interface: true }, /piece of text|1 icon:/), 'words and icons in a drawing');
// stages: a pose stays until it is changed, the loop closes, and what can't be followed is caught
const three = [{ name: 'One', secs: 2 }, { name: 'Two', secs: 2 }, { name: 'Three', secs: 2 }], told = (stages: object, more: Scene = {}) => ({ stages: three, still: 'Three', ...more, objects: [{ ...a, front: [{ type: 'text', text: 'Hi', at: [2, 9], during: 'Two' }], stages }, b].map((q, i) => ({ ...q, at: [i * 60, 0, 0] })) });
const tale = draw(told({ Two: { z: 9 }, Three: { z: 20 }, One: {} })); ok(/ 6s /.test(tale.svg) && !/>(One|Two|Three)</.test(tale.svg) && !tale.issues.some((i) => /jumps|stage/.test(i.m)), `a loop in stages: ${tale.issues.map((i) => i.m).join('; ')}`);
ok(says(told({ Two: { z: 9, take: 2.5 }, One: {} }), /still moving when "Two"/), 'a move that outlasts its stage'); ok(says(told({ Two: { z: 9, take: 1.6 }, One: {} }), /"Two" rests/), 'a stage with no rest'); ok(says(told({ Two: { z: 9 }, One: {} }, { stages: [...three, { name: 'Four' }] }), /"Four": nothing/), 'a stage where nothing happens'); ok(says(told({ Nope: {} }), /no stage "Nope"/), 'an unknown stage');
ok(/timing-function:cubic-bezier\(\.3,1\.32/.test(draw(told({ Two: { z: 9, ease: 'spring' }, One: {} })).svg) && says(told({ Two: { z: 9, ease: 'boing' }, One: {} }), /unknown ease/), 'how a move feels');
ok(!/@keyframes/.test(draw(told({ Two: { z: 9 }, One: {} }), { static: true }).svg), 'stages, standing still');
// logos: only shapes get in, both versions are there, and their ids never meet
const refuses = (v: string) => { try { clean(v); return false; } catch { return true; } }, shape = (inner: string, root = '') => `<svg viewBox="0 0 10 10"${root}>${inner}</svg>`;
const nasty = clean(shape('<script>alert(1)</script><g onclick="x()"><path d="M0 0h9" onload=\'x()\' style="fill:url(https://e.test/a)" class="a"/><use href="https://e.test/#a"/><foreignObject><b>hi</b></foreignObject><a href="javascript:x()"><path d="M1 1h2"/></a></g>', ' onload="x()"')).body;
ok(!/script|on\w+=|https?:|foreignObject|<b|<a|class=|javascript/i.test(nasty) && (nasty.match(/<path/g) ?? []).length === 2, `a logo is cleaned: ${nasty}`);
ok(refuses(shape('<style>.a{fill:red}</style><path class="a" d="M0 0h9"/>')) && refuses(shape('<image href="data:x"/>')) && refuses('<p>no</p>') && refuses('<svg><path d="M0 0"/></svg>'), 'what is not a logo is refused');
ok(clean(shape('<path d="M0 0h9"/>')).body.startsWith('<g fill="#000">') && clean(shape('<path d="M0 0h9"/>', ' fill="none"')).body.startsWith('<g fill="none">'), 'black unless it says so');
const mark = { title: 'Acme', light: clean(shape('<defs><linearGradient id="g"><stop stop-color="red"/></linearGradient></defs><path fill="url(#g)" d="M0 0h9v9z"/>')), dark: clean(shape('<path fill="#fff" d="M0 0h9v9z"/>')) }, tiles = (logo: Partial<Logo>, size = 20) => draw({ objects: Array.from({ length: 9 }, (_, i) => ({ type: 'slab', id: `t${i}`, at: [i * 50, 0, 0], size: [40, 40, 6], tone: i ? 'plain' : 'accent', top: i > 6 ? [{ type: 'logo', logo, at: [10, 10], size }] : [] })) });
const lit = tiles(mark), ids = [...lit.svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
ok(!lit.issues.some((i) => /logo|Acme/.test(i.m)) && new Set(ids).size === ids.length && [...lit.svg.matchAll(/url\(#([^)]+)\)/g)].every((m) => ids.includes(m[1])), 'a logo twice, with a gradient'); ok(/class="il-light"/.test(lit.svg) && /class="il-dark"/.test(lit.svg) && /prefers-color-scheme:dark\)\{[^@]*\.il-dark\{display:inline\}/.test(lit.svg), 'a logo for light and for dark');
ok(!/prefers-color-scheme/.test(draw({ dark: 'class', objects: [{ ...a, top: [{ type: 'logo', logo: mark, at: [2, 2], size: 20 }] }] }).svg), 'a logo on a site that only knows .dark');
ok(!/class="il-dark"/.test(tiles({ title: 'One', light: mark.dark }).svg), 'a logo with one version'); ok(tiles({}).issues.some((i) => /logo\.ts/.test(i.m)), 'a logo that is not one'); ok(tiles(mark, 2).issues.some((i) => /too small/.test(i.m)), 'a logo too small to know');
const comp = react('acme', { ...mark, dark: mark.light }); ok(/AcmeMark\(/.test(comp) && /AcmeMarkDark\(/.test(comp) && /acme-g\\"/.test(comp) && /url\(#acme-dark-g\)/.test(comp) && !/url\(#g\)/.test(comp), 'a logo as components, light and dark with ids of their own');
// interfaces: every kind has its page and its code, the code follows the guardrails, and what breaks them is caught
const { KINDS, checkPiece, checkPage } = await import('./check-interface.ts'), { readFileSync } = await import('node:fs'), at = (p: string) => readFileSync(new URL(`../interface/${p}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const guide = at('index.md'), finds = (code: string, re: RegExp) => checkPiece(code).errors.some((e) => re.test(e));
for (const kind of Object.keys(KINDS)) { const code = at(`starters/${kind}.tsx`), { errors } = checkPiece(code), kept = errors.filter((e) => !/STARTER|starter says|has no copy/.test(e));
  ok(!kept.length, `${kind} starter: ${kept.join('; ')}`); ok(finds(code, /STARTER/) && finds(code, /has no copy/), `${kind}: a starter as it is`); ok(at(`kinds/${kind}.md`).includes(`starters/${kind}.tsx`) && at(`kinds/${kind}.md`).includes(`Fade: \`${KINDS[kind]}\``) && guide.includes(`kinds/${kind}.md`), `${kind}: its page`); }
const good = '// Section: Paid on time. Always.\n// Kind: checklist\n<Stage fade="none"><p className="text-sm">Hi</p></Stage>', swap = (to: string) => good.replace('text-sm', to);
ok(!checkPiece(good).errors.length, 'a good piece passes');
const breaks: [to: string, says: RegExp][] = [['blur-sm', /blur/], ['mask-t-from-80%', /fade of its own/], ['bg-linear-to-r', /gradient/], ['rotate-3', /tilt/], ['text-2xl', /text size/], ['text-[11px]', /text size/]];
for (const [to, re] of breaks) ok(finds(swap(to), re), `interface: ${to}`);
ok(finds(good.replace('Hi', '🔒'), /emoji/) && finds(good + "\nimport { Lock } from 'lucide-react'", /icon library/) && finds(good.replace('"none"', '"bottom"'), /fade is/) && finds(good.replace('checklist', 'padlock'), /not a kind/), 'interface: emoji, icons, fades and kinds');
const set = (...kinds: string[]) => checkPage(kinds.map((kind) => ({ name: kind, kind, fade: KINDS[kind], moves: false })));
ok(!set('feed', 'checklist', 'thread').length && set('menu', 'menu').length === 1 && set('feed', 'terminal').length === 1 && set('feed', 'alert', 'thread').length === 1, 'interface: pieces of one page');
console.log(bad ? `illustrations: ${bad} failed` : 'illustrations: all passed'); if (bad) process.exitCode = 1;
