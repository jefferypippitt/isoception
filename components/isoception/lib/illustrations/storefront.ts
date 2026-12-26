// A shop, seen from above: products on the shelves, orders on the wall, the till in the middle, and a truck at the back door.
// Around it stand three places to sell: a market stall, a phone and a laptop. Three products go through all of it, and are paid for on the way.
import { defineIllustration, type Color, type Mark, type Move, type Person, type Slab, type Wire } from '../define-illustration';

type Stage = 'Products' | 'Orders' | 'Payments' | 'Shipping';
type Point = [x: number, y: number, z: number];
const F = 140, Z = 8, T = 5, WALL = 50; // the floor, its top, and how thick and high the two walls are
const SOLD = [{ shelf: 3, slip: 2 }, { shelf: 5, slip: 7 }, { shelf: 7, slip: 10 }]; // one for each place to sell: where the product lies on the top shelf, and where its order hangs
const times = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
const box = (id: string, x: number, y: number, z: number, w: number, d: number, h: number, more?: Partial<Slab<Stage>>): Slab<Stage> => ({ type: 'slab', id, at: [x, y, z], size: [w, d, h], ...more });
const rect = (x: number, y: number, w: number, h: number, color: Color, more?: { r?: number; stages?: Mark<Stage>['stages'] }): Mark<Stage> => ({ type: 'rect', at: [x, y], size: [w, h], r: 1, color, ...more });
const away = { o: 0, take: 0.3 }, land = (h: number, after: number, take = 0.35): Move[] => [{ z: h, o: 0, after, take: 0.01 }, { z: h, take: 0.08 }, { take, ease: 'land' }];

// the shelves along one wall
const SX = 22, COL = 14, COLS = 8, TIER = 12, SY = T + 1, DEEP = 13, TOP = Z + 3 * TIER;
const good = (id: string, c: number, l: number) => { const kind = (c * 2 + l * 3) % 5, w = [11, 9, 11, 8, 10][kind], h = [8, 9, 6, 8.5, 9.5][kind]; return box(id, SX + 2 + c * COL + (11 - w) / 2, SY + 1.5, Z + l * TIER + 2, w, kind === 3 ? 8 : 10, h, { line: 'strong', r: kind === 3 ? 4 : 0, front: kind === 3 ? [] : [rect(w / 2 - 2.5, 2.5, 5, 2, 'line')] }); };
// the orders on the other wall
const OY = 32, SLIP = 14, slip = (id: string, i: number, more?: Partial<Slab<Stage>>) => box(id, T + 2, OY + 4 + (i % 6) * SLIP + 1.5, Z + 27 - Math.floor(i / 6) * 17, 1.2, 11, 14, { line: 'strong', side: [rect(2, 3, 5, 1.6, 'edge'), rect(2, 6, 7, 1.4, 'line'), rect(2, 8.6, 7, 1.4, 'line')], ...more });
// the belt to the back door, and the truck behind it
const BY = 30, BZ = Z + 4, DOCK = F + 5, BED = 48, GO = 22;
const drive: Move[] = [{ x: GO, after: 0.1, take: 0.5, ease: 'leave' }, { x: GO, o: 0, take: 0.1 }, { x: GO, o: 0, after: 0.1, take: 0.01 }, { x: GO, take: 0.1 }, { take: 0.6, ease: 'land' }];
const truck = (id: string, x: number, y: number, z: number, w: number, d: number, h: number, more?: Partial<Slab<Stage>>) => box(id, x, y, z, w, d, h, { line: 'strong', stages: { Products: drive }, ...more });
const wheel = (x: number, y: number): Mark<Stage>[] => [{ type: 'dot', at: [x, y], r: 4.6, color: 'edge', bleed: true }, { type: 'dot', at: [x, y], r: 1.5, color: 'front' }];
// the counter
const CX = 46, CY = 74, CH = 17;
// the three places to sell
const PLACE = [2, 50, 98], PW = 40, PY = F + 22, OUT = 34;
// a payment: a coin from each place, along the floor to the counter, up its front and onto its own stack
const STACK = [3, 5, 2], LANE = CY + 32, coinAt = (k: number): Point => [CX + 27.5 + k * 9.6, CY + 7.5, Z + CH + 3.5 + STACK[k] * 2];
const paid = (k: number): Move[] => { const [x, y, z] = coinAt(k), out = PLACE[k] + OUT - 4.5 - x, far = PY + 3 - y, near = LANE - 4.5 - y, floor = Z - z;
  return [{ x: out, y: far, z: floor + 10, o: 0, after: 0.1 + k * 0.2, take: 0.01 }, { x: out, y: far, z: floor + 10, take: 0.08 }, { x: out, y: far, z: floor, take: 0.2, ease: 'land' }, { x: out, y: near, z: floor, take: 0.5 }, { y: near, z: floor, take: 0.4 }, { y: near, z: 8, take: 0.3 }, { z: 8, take: 0.25 }, { take: 0.2, ease: 'land' }]; };
const buy = (k: number, x: number, y: number, w: number, h: number) => [rect(x, y, w, h, 'line'), rect(x, y, w, h, 'accent', { stages: { Products: away, Orders: { after: 0.1 + k * 0.25, take: 0.1 } } })];

export default defineIllustration({
  section: { title: 'Your whole shop in one place.', description: 'Products, orders, payments, and shipping, wherever you sell.' },
  page: 'store', base: 'shop', camera: 'turned',
  width: 460, height: 340, maxScale: 2, pad: 8, still: 'Shipping',
  stages: [{ name: 'Products', secs: 3.1 }, { name: 'Orders', secs: 2.9 }, { name: 'Payments', secs: 3.3 }, { name: 'Shipping', secs: 3.1 }],
  objects: [
    box('floor', 0, 0, 0, F, F, Z, { r: 3, square: [1, 2, 3], line: 'strong', top: [{ type: 'path', at: [0, 0], color: 'shade', d: times(14 * 14, (i) => [i % 14, Math.floor(i / 14)]).filter(([a, b]) => (a + b) % 2 && a + b).map(([a, b]) => `M${a * 10} ${b * 10}h10v10h-10z`).join('') }] }),
    box('wall-a', 0, 0, Z, F, T, WALL), box('wall-b', 0, T, Z, T, F - T, WALL),
    // products
    box('rack-back', SX, SY - 1, Z, COLS * COL + 2, 1, 3 * TIER), ...times(4, (l) => box(`shelf-${l}`, SX, SY, Z + l * TIER, COLS * COL + 2, DEEP, 2)),
    ...times(4 * COLS, (i) => [i % COLS, Math.floor(i / COLS)]).filter(([c, l]) => l < 3 || (c !== 1 && !SOLD.some((s) => s.shelf === c))).map(([c, l]) => good(`good-${c}-${l}`, c, l)),
    // orders
    box('board', T, OY, Z + 6, 2, 6 * SLIP + 8, 39, { side: [{ type: 'frame', pad: 2, r: 1 }] }),
    ...times(12, (i) => i).filter((i) => i !== 5 && !SOLD.some((s) => s.slip === i)).map((i) => slip(`slip-${i}`, i)),
    ...SOLD.map((s, k) => slip(`sale[order-${k}]`, s.slip, { tone: 'accent', through: true, side: [rect(2, 3, 5, 1.6, 'accent'), rect(2, 6, 7, 1.4, 'accent'), rect(2, 8.6, 7, 1.4, 'accent')], stages: { Products: [{ z: 8, take: 0.25, ease: 'leave' }, { z: 12, o: 0, take: 0.08 }], Orders: land(12, 1.1 + k * 0.25) } })),
    // payments: a counter with a till on it, and what came in beside it
    box('counter', CX, CY, Z, 58, 24, CH, { r: 0, front: [{ type: 'frame', pad: 3, r: 1 }, ...times(5, (i) => rect(5.5 + i * 9.6, 5.5, 8, CH - 11, 'shade'))], side: [{ type: 'frame', pad: 3, r: 1 }] }),
    box('top', CX - 1.5, CY - 1.5, Z + CH, 61, 27, 2),
    box('till', CX + 3, CY + 4, Z + CH + 2, 20, 16, 6, { front: [rect(3, 2, 14, 2, 'edge')], top: [{ type: 'path', at: [0, 0], color: 'edge', d: times(12, (i) => `M${3 + (i % 4) * 3.7} ${6.5 + Math.floor(i / 4) * 2.9}h2.6v2h-2.6z`).join('') }] }),
    box('sale[till]', CX + 4, CY + 5, Z + CH + 8, 18, 2, 10, { front: [{ type: 'frame', pad: 1.5, r: 0.8, fill: 'shade' }, rect(1.5, 1.5, 15, 7, 'accent', { r: 0.8, stages: { Products: away, Payments: { after: 2, take: 0.1 } } })] }),
    box('tray', CX + 26, CY + 3, Z + CH + 2, 31, 18, 1.5, { r: 2 }),
    ...[0, 1, 2].flatMap((k) => times(STACK[k], (i) => box(`coin-${k}-${i}`, CX + 27.5 + k * 9.6, CY + 7.5, Z + CH + 3.5 + i * 2, 9, 9, 1.8, { r: 4.5 }))),
    ...times(3, (k) => box(`sale[coin-${k}]`, ...coinAt(k), 9, 9, 1.8, { r: 4.5, tone: 'accent', through: true, stages: { Products: [{ z: 10, take: 0.25, ease: 'leave' }, { z: 14, o: 0, take: 0.08 }], Payments: paid(k) } })),
    { type: 'person', id: 'you', at: [CX + 30, CY - 22, Z], size: 34, line: 'strong' },
    // shipping: a belt out of the back door, parcels waiting beside it, and the truck
    box('belt', SX + 14, BY, Z, F - SX - 14, 18, 4, { top: times(20, (i): Mark<Stage> => ({ type: 'line', points: [[5 + i * 5, 2.5], [5 + i * 5, 15.5]], color: 'line' })) }),
    box('pallet', 112, 66, Z, 26, 26, 2.5),
    ...[[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [0, 1, 1], [1, 0, 1]].map(([a, b, l]) => box(`parcel-${a}${b}${l}`, 113 + a * 12.2, 67 + b * 12.2, Z + 2.5 + l * 9, 11.6, 11.6, 8.6, { top: [rect(4.6, 0, 2.4, 11.6, 'shade', { r: 0 })] })),
    box('road', DOCK - 2, BY - 8, 0, 92, 36, 2, { r: 3, top: [{ type: 'path', at: [0, 0], color: 'shade', d: times(8, (i) => `M${6 + i * 11} 31h7v2h-7z`).join('') }] }),
    truck('chassis', DOCK, BY - 1, 3, BED + 20, 20, BZ - 3, { front: [...wheel(12, 5.4), ...wheel(BED + 10, 5.4)] }),
    truck('side-far', DOCK, BY - 1, BZ, BED, 1.5, 5), truck('side-near', DOCK, BY + 17.5, BZ, BED, 1.5, 5),
    truck('cab', DOCK + BED + 1, BY - 1, BZ, 19, 20, 19, { r: 0, front: [rect(6, 3, 10, 7, 'line'), rect(3, 12, 4, 1.4, 'line')], side: [rect(2.5, 3, 15, 7.5, 'line'), rect(2.5, 14, 3, 2, 'edge'), rect(14.5, 14, 3, 2, 'edge')] }),
    // the three products that are sold
    ...SOLD.map((s, k) => { const x = SX + 2 + s.shelf * COL, y = SY + 1.5, z = TOP + 2, dy = BY + 3.5 - y, dz = BZ - z, dx = DOCK + 3 + k * 15 - x;
      return box(`sale[product-${k}]`, x, y, z, 11, 11, 10, { tone: 'accent', through: true, stages: {
        Products: [{ x: dx + GO, y: dy, z: dz, after: 0.1, take: 0.5, ease: 'leave' }, { x: dx + GO, y: dy, z: dz, o: 0, take: 0.1 }, { z: 14, o: 0, take: 0.01 }, { z: 14, after: 0.75 + k * 0.18, take: 0.08 }, { take: 0.4, ease: 'land' }],
        Shipping: [{ z: 3, after: 0.1 + (2 - k) * 0.22, take: 0.15 }, { y: dy, z: 3, take: 0.35 }, { y: dy, z: dz, take: 0.35, ease: 'land' }, { x: dx, y: dy, z: dz, take: 0.9 }],
      } }); }),
    // wherever you sell
    ...PLACE.map((x, k) => box(`place-${k}`, x, PY, 0, PW, 34, Z, { r: 5, line: 'strong', top: [{ type: 'frame', pad: 2.5, r: 3.5 }] })),
    ...PLACE.flatMap((x, k) => times(3, (i) => box(`stone-${k}-${i}`, x + OUT - 2.5, F + 3 + i * 6.3, Z - 1.6, 5, 4.4, 1.6, { r: 1, line: 'soft' }))),
    ...PLACE.map((x, k): Wire<Stage> => ({ type: 'wire', id: `path[${k}]`, r: 3, points: [[x + OUT, PY, Z], [x + OUT, F - 20, Z], [16, F - 20, Z], [16, CY + 12, Z], [T + 0.5, CY + 12, Z], [T + 0.5, CY + 12, Z + 6]], tone: 'accent', pulse: { in: 'Orders', after: 0.4 + k * 0.25, take: 0.7 }, stages: { Products: away, Orders: { after: 0.2 + k * 0.25, take: 0.15 }, Payments: { o: 0, take: 0.25 }, Shipping: { o: 0, take: 0.01 } } })),
    ...PLACE.map((x, k): Wire<Stage> => ({ type: 'wire', id: `path[paid-${k}]`, r: 3, points: [[x + OUT, PY, Z], [x + OUT, LANE, Z], [coinAt(k)[0] + 4.5, LANE, Z], [coinAt(k)[0] + 4.5, CY + 25, Z]], tone: 'accent', stages: { Products: { o: 0, take: 0.01 }, Payments: { after: 0.05 + k * 0.2, take: 0.15 }, Shipping: { o: 0, take: 0.25 } } })),
    // a market stall
    box('seller[stall]', 6, PY + 8, Z, 24, 12, 9, { front: [{ type: 'frame', pad: 1.5, r: 0.6 }, ...buy(0, 9, 3, 6, 3)] }),
    ...times(4, (i) => box(`stall-good-${i}`, 7.5 + i * 5.6, PY + 12, Z + 9, 4.6, 5, 3)),
    ...[7, 28].map((x, i) => box(`post-${i}`, x, PY + 8.5, Z + 9, 1.2, 1.2, 14)),
    box('awning-back', 5, PY + 6, Z + 23, 26, 8, 3, { top: times(3, (i) => rect(4.3 + i * 8.6, 0, 4.3, 8, 'edge', { r: 0 })) }),
    box('awning', 5, PY + 14, Z + 20, 26, 9, 4, { top: times(3, (i) => rect(4.3 + i * 8.6, 0, 4.3, 9, 'edge', { r: 0 })), front: times(3, (i) => rect(4.3 + i * 8.6, 0, 4.3, 4, 'edge', { r: 0 })) }),
    // a phone
    box('seller[phone]', PLACE[1] + 8, PY + 10, Z, 17, 3, 30, { front: [{ type: 'frame', pad: 1.5, r: 1.5 }, rect(4, 5, 9, 10, 'shade'), rect(4, 17, 6, 1.4, 'edge'), rect(4, 19.6, 9, 1.4, 'line'), ...buy(1, 4, 23, 9, 3.5)] }),
    // a laptop
    box('laptop', PLACE[2] + 4, PY + 6, Z, 25, 13.8, 1.8, { top: [{ type: 'path', at: [0, 0], color: 'line', d: times(24, (i) => `M${2.6 + (i % 8) * 2.5} ${2.4 + Math.floor(i / 8) * 2.5}h1.8v1.7h-1.8z`).join('') }, rect(9, 10.4, 7, 2.4, 'shade')] }),
    box('seller[laptop]', PLACE[2] + 4, PY + 5, Z + 1.8, 25, 1.6, 17, { front: [{ type: 'frame', pad: 1.3, r: 0.8 }, ...times(6, (i) => rect(3.2 + (i % 3) * 6.4, 3 + Math.floor(i / 3) * 4.6, 5.4, 3.6, 'shade')), ...buy(2, 13.5, 12, 8.4, 2.6)] }),
    // who buys there
    ...PLACE.map((x, k): Person<Stage> => ({ type: 'person', id: `buyer-${k}`, at: [x + 5, PY + 20, Z], size: 19, line: 'soft' })),
  ],
});
