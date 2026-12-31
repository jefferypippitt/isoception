// What has curves: the examples are clean from every side, what is in front is worked out, and the mistakes are caught. Run it: node tests/curves.ts
import { fileURLToPath } from 'node:url';
import { check as checkCurve, componentOf as curveComponent, drawCurve, preview as curvePage, svgOf as curveSvg } from '../skills/isoception/scripts/curve.ts';
import { load } from '../skills/isoception/scripts/load.ts';
import { cornersOf } from '../skills/isoception/scripts/look.ts';
import { along, type Curve, ellipse, isometric, lathe, loft, mirror, move, type P2, type P3, place, rounded, shell, smooth, soften, spin, strip, sweep, tip, tube } from '../skills/isoception/templates/curve.ts';

const turns = (c: number[][]) => c.reduce((s, [x, y], i) => { const [p, q] = c[(i + 1) % 4]; return s + x * q - p * y; }, 0) > 0; // clockwise on a screen: not a mirror image
let bad = 0; const ok = (yes: unknown, m: string) => { if (yes) return; bad++; console.log('  FAILED: ' + m); };
type Solid = Curve['parts'][0]['solids'][0]; type Strip = Extract<Solid, { type: 'strip' }>;
const dir = new URL('../skills/isoception/examples/', import.meta.url), example = (n: string) => load<Curve>(fileURLToPath(new URL(`${n}.curve.ts`, dir)));
const [band, mug, phones] = await Promise.all(['band', 'mug', 'headphones'].map(example));
const but = (o: Partial<Curve>, f = band): Curve => ({ ...f, ...o }), says = (f: Curve, re: RegExp, level = 'error') => checkCurve(f).some((i) => i.level === level && re.test(i.m)), finds = (f: Curve, re: RegExp) => says(f, re);
const one = (solid: object, more = {}) => but({ parts: [...band.parts, { name: 'Extra', solids: [solid as Solid], ...more }] });
/** Only these parts, in this order, from here. */
const see = (parts: Record<string, object | object[]>, view: Curve['view'] = { yaw: 30, pitch: 20 }) => drawCurve(but({ view, labels: [], parts: Object.entries(parts).map(([name, s]) => ({ name, solids: [s].flat() as Solid[] })) }));
const skin = (rings: P3[][], more = {}) => ({ type: 'skin', rings, fill: 'front', line: 'edge', ...more }), block = (w: number, h: number, d: number, at: P3 = [0, 0, 0]) => ({ type: 'hull', fill: 'side', line: 'edge', points: move(shell(rounded(w, h, 1), [[-d / 2, 0], [d / 2, 0]]), at) });
const ball = (r: number, at: P3 = [0, 0, 0]) => skin(lathe(Array.from({ length: 25 }, (_, i): P2 => [r * Math.sin((Math.PI * i) / 24), -r * Math.cos((Math.PI * i) / 24)]), 'y', at)), names = (d: ReturnType<typeof see>) => d.parts.map((p) => p.key).join(), wide = (d: ReturnType<typeof see>, key: string) => { const [a, b, c, e] = d.parts.find((p) => p.key === key)!.box; return [c - a, e - b]; };

// the examples: nothing to say about them, and from any side nothing shows that is really behind
for (const [n, f] of Object.entries({ band, mug, headphones: phones })) {
  ok(!checkCurve(f).length, `${n}.curve.ts: ${checkCurve(f).map((i) => i.m).join('; ')}`); ok(curvePage(f, []).includes('<table>'), `${n}.curve.ts: preview`);
  for (let yaw = -165; yaw < 180; yaw += 60) for (const pitch of [-35, 25]) {
    const g = but({ view: { yaw, pitch } }, f), { share, lines } = drawCurve(g).wrong(), from = `${n}.curve.ts from ${yaw}, ${pitch}`;
    ok(!/NaN|undefined|Infinity/.test(curveSvg(g)), `${from}: a number is missing`); ok(share < 0.002, `${from}: ${(share * 100).toFixed(2)}% of it is really behind`); ok(lines < 40, `${from}: ${lines.toFixed()} px of line is really behind`);
  }
}
// the order they are given in doesn't matter
{ const back = drawCurve(but({ parts: [...phones.parts].reverse() }, phones)), was = drawCurve(phones); ok(back.wrong().share < 0.002 && back.width === was.width && back.height === was.height && [...names(back).split(',')].sort().join() === [...names(was).split(',')].sort().join(), 'another order gives another drawing'); }
{ const near = block(10, 10, 4, [0, 0, 20]), far = block(30, 30, 4); ok(names(see({ near, far })) === 'far,near' && names(see({ far, near })) === 'far,near' && names(see({ near, far }, { yaw: 180, pitch: 0 })) !== 'far,near', 'what is in front is painted last'); }
// two rings that go through each other: one of them is drawn in two turns, and has a component for each
{
  const ring = (at: P3, up: boolean) => { const r = tube(ellipse(20, 20, 60).map(([x, y]): P3 => (up ? [x, y, 0] : [x, 0, y])), 3, { loop: true }); return skin(move(r, at), { loop: true }); }, links = { one: ring([-13, 0, 0], true), two: ring([13, 0, 0], false) }, d = see(links, { yaw: 30, pitch: 25 });
  ok(d.parts.length === 3 && /(one|two)-behind/.test(names(d)) && d.wrong().share < 0.002 && !d.issues.length, `a chain is drawn as ${names(d)}: ${d.issues.join()}`);
  const code = curveComponent(but({ labels: [], view: { yaw: 30, pitch: 25 }, parts: Object.entries(links).map(([name, s]) => ({ name, solids: [s as Solid] })) }), { file: 'chain', from: 'x' }); ok(code.components.some((c) => /^Chain(One|Two)Behind$/.test(c)) && code.components.length === 3, 'a part drawn in turns has two components');
}
// one that goes into another stops there, and what is inside can't be seen
{ const whole = wide(see({ block: block(20, 20, 20), ball: ball(6, [0, 0, 40]) }, { yaw: 90, pitch: 0, far: 'flat' }), 'ball'), half = wide(see({ block: block(20, 20, 20), ball: ball(6, [0, 0, 10]) }, { yaw: 90, pitch: 0, far: 'flat' }), 'ball'), k = whole[0] / whole[1]; ok(Math.abs(k - 1) < 0.03 && Math.abs(half[0] / half[1] - 0.5) < 0.03, `a ball half in a block is ${(half[0] / half[1]).toFixed(2)} of itself`); ok(see({ block: block(20, 20, 20), ball: ball(6) }).issues.some((m) => /ball can't be seen/.test(m)), 'a ball inside a block'); }
// hollow: from above you see into it, and from below you don't
{ const from = (pitch: number) => drawCurve(but({ view: { yaw: 45, pitch }, labels: [] }, mug)); ok(names(from(50)).includes('tea') && !names(from(-40)).includes('tea') && !names(from(0)).includes('tea'), 'the tea is seen through the mug'); }
// a mark follows what it is laid on
{
  const mark = (at: P3, onto: P3 = [0, 0, -1]) => ({ type: 'patch', points: place(ellipse(6), 40, 'z', at), onto, fill: 'soft', line: 'accent' }), flat = { yaw: 90, pitch: 0, far: 'flat' } as const, on = see({ ball: [ball(20), mark([0, 0, 0])] }, flat), left = on.parts[0].shapes.filter((s) => s.fill === 'soft' || s.line === 'accent').flatMap((s) => (s.d.match(/-?[\d.]+ -?[\d.]+/g) ?? []).map((t) => Number(t.split(' ')[0]))), k = wide(on, 'ball')[1] / 40;
  // seen from its side, a round mark of 6 on a ball of 20 is as deep as the ball bends there
  ok(Math.abs((Math.max(...left) - Math.min(...left)) / k - (20 - Math.sqrt(400 - 36))) < 0.25, 'a mark is not on the ball'); ok(see({ ball: [ball(20), mark([18, 0, 0])] }).issues.some((m) => /laid next to/.test(m)) && see({ mark: mark([0, 0, 0]) }).issues.some((m) => /no solid to lay it on/.test(m)), 'a mark that has nothing under it');
}
// the helpers
{
  const flat = { yaw: 0, pitch: 0, far: 'flat' } as const, size = (rings: P3[][], more = {}) => { const w = wide(see({ it: skin(rings, more) }, flat), 'it'); return w[0] / w[1]; };
  ok(Math.abs(size(lathe([[0, 0], [10, 0], [10, 40], [0, 40]])) - 0.5) < 0.01 && Math.abs(size(tube([[-20, 0, 0], [20, 0, 0]], 5, { round: true })) - 5) < 0.1 && Math.abs(size(loft([{ shape: rounded(20, 10, 2), out: 0 }, { shape: ellipse(5, 5, 20), out: 30 }])) - 2) < 0.02, 'a solid from a helper is the wrong size');
  const arm = sweep(smooth<P3>([[0, 0, 0], [10, 20, 0], [40, 20, 0]]), rounded(4, 2, 1), { up: [0, 0, 1] }), a = see({ it: skin(arm) }, { yaw: 35, pitch: 0, far: 'flat' }), b = see({ it: skin(mirror(arm)) }, { yaw: -35, pitch: 0, far: 'flat' }); ok(a.parts[0].shapes.length === b.parts[0].shapes.length && Math.abs(wide(a, 'it')[1] - wide(b, 'it')[1]) < 0.3, 'the other one of a pair is not the same');
  ok(spin([1, 0, 0] as P3, 'z', 90).map((n) => Math.round(n)).join() === '0,1,0' && mirror([[1, 2, 3]] as P3[]).join() === '-1,2,3' && soften<P2>([[0, 0], [10, 0], [10, 10]], 2).every(([x, y]) => Math.hypot(x - 10, y) > 0.7), 'spin, mirror and soften');
}
// words and sizes
{
  const { labels: { texts, lines }, parts } = drawCurve(mug), box = parts.reduce(([a, b, c, d], p) => [Math.min(a, p.box[0]), Math.min(b, p.box[1]), Math.max(c, p.box[2]), Math.max(d, p.box[3])], [1e9, 1e9, -1e9, -1e9]); ok(texts.map((t) => t.say).sort().join() === '95 mm,Handle,Tea,≈ 82 mm', `words: ${texts.map((t) => t.say).join()}`); ok(texts.every((t) => t.at[0] < box[0] || t.at[0] > box[2] || t.at[1] > box[3]) && lines.length === 8, 'words stand on the drawing');
  ok(finds(but({ labels: [{ fact: 'height', from: [0, 0, 0], to: [0, 90, 0] }] }, mug), /runs 90 mm, but fact "height" says 95/) && finds(but({ labels: [{ fact: 'x', from: [0, 0, 0], to: [0, 9, 0] }] }, mug), /does not exist/) && says(but({ labels: [{ say: 'Foot', at: [0, 0, 0] }] }, mug), /out of sight/, 'warn'), 'a label that is wrong');
  ok(drawCurve(but({ unit: 'in' }, mug)).labels.texts.some((t) => t.say === '3.74 in'), 'inches'); ok(mug.view.yaw === isometric.yaw && /<text/.test(curveComponent(mug, { file: 'mug', from: 'x' }).code), 'a component with words');
}
// solids that can't be
ok(finds(one({ type: 'cube', fill: 'top' }), /type is skin, hull, patch or strip/) && finds(one(skin([place(ellipse(2), 0), place(ellipse(2, 2, 9), 5)])), /as many points as the others/) && finds(one(skin(lathe([[2, 0], [2, 5]]), { fill: ['top', 'side'] })), /or three/) && finds(one({ type: 'hull', fill: 'top', points: place(ellipse(3), 2) }), /is flat/), 'a solid that can not be');
// the rim of a strap goes round its ends: one piece, from where it turns away on one side to where it does on the other
const straight = along([[20, 30], [20, -30]]), lies = (more: Partial<Strip> = {}, round = true): Strip => ({ type: 'strip', axis: 'x', fill: 'side', rim: 'front', line: 'edge', ...more, rows: strip(straight, 0, 60, { thick: () => 3, half: (s) => 10 * (round ? tip(s, 60, 10) * tip(s, 0, -10) : 1) }) });
const rims = (solid: Strip, view = { yaw: 40, pitch: 0 }) => drawCurve(but({ view, parts: [{ name: 'Strap', solids: [solid] }] })).parts[0].shapes.filter((q) => q.fill === 'front').map((q) => (q.d.match(/-?[\d.]+ -?[\d.]+/g) ?? []).map((t) => t.split(' ').map(Number)));
for (const yaw of [-65, -40, -15, 15, 40, 65]) for (const pitch of [-35, 0, 35]) {
  const view = { yaw, pitch }, from = `from ${yaw}, ${pitch}`, found = rims(lies(), view), box = drawCurve(but({ view, parts: [{ name: 'Strap', solids: [lies()] }] })).parts[0].box; ok(found.length === 1, `a strap ${from} has ${found.length} pieces of rim`); if (!found[0]) continue;
  // seen from above it goes over the top end, and from below under the other one
  const ys = found[0].map((q) => q[1]); if (pitch) ok(pitch > 0 ? Math.min(...ys) - box[1] < 0.1 : box[3] - Math.max(...ys) < 0.1, `the rim stops before the tip ${from}`);
  // and it thins to nothing where it ends: both of its corners are sharp
  const p = found[0].filter((q, k, all) => q.join() !== all[(k + 1) % all.length].join()), sharp = p.filter((q, k) => { const [a, b] = [p[(k + p.length - 1) % p.length], p[(k + 1) % p.length]], u = [a[0] - q[0], a[1] - q[1]], v = [b[0] - q[0], b[1] - q[1]]; return (u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v) > 0.94; }); ok(sharp.length === 2, `the rim has ${sharp.length} sharp ends ${from}`);
}
{
  // where it goes into something, there is no rim
  const deep = (d: ReturnType<typeof see>) => { const p = d.parts.find((q) => q.key === 'strap')!; return p.shapes.filter((q) => q.fill === 'front').flatMap((q) => (q.d.match(/-?[\d.]+ -?[\d.]+/g) ?? []).map((t) => Number(t.split(' ')[1]))).reduce((m, y) => Math.max(m, y), -Infinity) - p.box[1]; }, body = { type: 'hull', fill: 'side', line: 'edge', points: [[-14, -40, -30], [14, -40, -30], [14, -40, -10], [-14, -40, -10], [-14, -20, -30], [14, -20, -30], [14, -20, -10], [-14, -20, -10]] }, view = { yaw: 40, pitch: 0, far: 'flat' } as const;
  const free = see({ strap: lies({}, false) }, view), held = see({ strap: lies({}, false), body }, view); ok(deep(held) / (held.parts.find((q) => q.key === 'body')!.box[3] - held.parts.find((q) => q.key === 'strap')!.box[1]) < 0.75 && deep(free) > 0, 'an end that goes into something has a rim');
}
const turns8 = along(Array.from({ length: 60 }, (_, i): [number, number] => [30 * Math.sin(i / 10), 30 * Math.cos(i / 10)])); let was = turns8.on(0).out, most = 0; for (let s = 0; s < turns8.length; s += 0.05) { const { out } = turns8.on(s); most = Math.max(most, Math.hypot(out[0] - was[0], out[1] - was[1])); was = out; } ok(most < 0.01, 'a strap turns in steps');
// what agents get wrong
ok(finds(but({ facts: { ...band.facts, width: { value: 25, name: 'Width', status: 'given' } } }), /drawn 21 mm, but fact "width" says 25/), 'a curve that disagrees with its fact');
ok(finds(but({ facts: { ...band.facts, width: { value: 21, name: 'Width', status: 'official' } as never } }), /needs the URL/) && finds(but({ facts: { ...band.facts, band: { value: 16, name: 'x', status: 'estimated' } as never } }), /say how/) && finds(but({ facts: { ...band.facts, band: { value: 16, name: 'x', status: 'given', source: 'javascript:alert(1)' } as never } }), /starts with https/), 'a curve with a number from nowhere');
ok(finds(one({ type: 'patch', points: place(ellipse(2), 9), fill: 'green' }), /no color "green"/) && finds(but({ colors: { ...band.colors, bad: ['red;}', '#fff'] } }), /two hex colors/), 'a color that is not there');
ok(finds(one({ type: 'patch', points: place(ellipse(2), 9) }), /can't be seen/) && finds(one({ type: 'patch', points: [[0, NaN, 0], [1, 1, 1], [2, 0, 0]], fill: 'top' }), /a number is missing/) && finds(but({ view: { yaw: 30, pitch: 0, far: 40 } }), /almost inside/) && finds(but({ parts: [...band.parts, band.parts[1]] }), /taken/), 'a curve that can not be drawn');
// the component
const made = curveComponent(band, { file: 'acme-band', from: 'x' }), js = curveComponent(band, { file: 'acme-band', from: 'x', ts: false }).code;
ok(made.components.join() === 'AcmeBandBand,AcmeBandBody,AcmeBandButton' && /export function AcmeBandRoot\(/.test(made.code) && !/"use client"|NaN|undefined/.test(made.code), 'a curve and its parts');
ok(made.code.split('className="iso-key"').length === 2 && /data-part=button\] \.iso-key:hover \.iso-press\{transform:translate\(/.test(made.code) && !/iso-press/.test(curveComponent(but({ parts: band.parts.slice(0, 2) }), { file: 'x', from: 'x' }).code), 'only a button goes in');
ok(!/: (RootProps|PartProps|Omit)|import \{[^}]*type /.test(js), 'a curve as .jsx has no types');
const refused = () => { try { cornersOf(band, 'front'); return false; } catch (e) { return /band, body, button/.test((e as Error).message); } }; ok(turns(cornersOf(band, 'body')) && refused(), 'a photo is laid on a part');
console.log(bad ? `${bad} failed` : 'all passed'); process.exitCode = bad ? 1 : 0;
