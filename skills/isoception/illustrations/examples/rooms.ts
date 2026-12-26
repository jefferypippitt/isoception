// The floor plan of everything an app needs. Four rooms: databases, object storage, queues with their workers, and a cache. The app stands in the hall in the middle, and is swapped for one in another language: the rooms stay as they are.
import { defineIllustration, type Mark, type Move, type Slab, type Wire } from './define-illustration';

type Stage = 'Land' | 'Connect' | 'Swap' | 'Again';
type Spot = [x: number, y: number];
const APPS: ((i: number) => boolean)[] = [(i) => i % 2 === 0, (i) => i % 3 !== 1, (i) => i > 2]; // the same place, for an app written in anything: each has a pattern of its own (or a real logo)
const F = 212, MID = F / 2, Z = 8, OUT = 40, IN = 8, T = 5, HALL = 36; // the floor, its top, the outer and inner walls, how thick they are, and half the hall
const times = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
const box = (id: string, x: number, y: number, z: number, w: number, d: number, h: number, more?: Partial<Slab<Stage>>): Slab<Stage> => ({ type: 'slab', id, at: [x, y, z], size: [w, d, h], ...more });
const tiles = (x: number, y: number, c: number, r: number, step: number, gap = 1.4) => times(c * r, (i) => `M${x + (i % c) * step + gap / 2} ${y + Math.floor(i / c) * step + gap / 2}h${step - gap}v${step - gap}h-${step - gap}z`).join('');
// what lights up in a room once the app is there, one room after the other
const lit = (k: number): Pick<Mark<Stage>, 'stages'> => ({ stages: { Land: { o: 0, take: 0.3 }, Connect: { after: 0.55 + k * 0.4, take: 0.12 } } });
const drop = (k: number, h: number): Partial<Slab<Stage>> => ({ through: true, stages: { Land: [{ z: h * 0.6, take: 0.25, ease: 'leave' }, { z: h, o: 0, take: 0.08 }], Connect: [{ z: h, after: 0.5 + k * 0.4, take: 0.08 }, { take: 0.35, ease: 'land' }] } });
const step = (i: number, k: number, after: number): Move => ({ x: k * STEP, o: +(i - 3 + k >= 0), after, take: 0.5 }); // one place up. It shows once it is in the room
const drum = (id: string, x: number, y: number, n: number) => times(n, (k) => box(`${id}-${k}`, x, y, Z + k * 11, 30, 30, 9.6, { r: 15, line: 'strong' }));
const way = (k: number, points: Spot[]): Wire<Stage> => ({ type: 'wire', id: `path[${k}]`, r: 3, points: points.map(([x, y]) => [x, y, Z]), tone: 'accent', pulse: { in: 'Connect', after: 0.2 + k * 0.4, take: 0.6 }, stages: { Land: { o: 0, take: 0.3 }, Connect: { after: 0.1 + k * 0.4, take: 0.15 } } });
const [RX, RY, BW, BH] = [120, 9, 16, 10], FREE = [3, 2]; // the shelves, one box on them, and the place that is still free
const BELT = [5, 66], LANES = [138, 176], ITEM = 13, STEP = 18; // where the belts start and how long they are, their two lanes, and what lies on them

export default defineIllustration({
  section: { title: 'Every resource your app needs.', description: 'Databases, caches, object storage, and worker queues, regardless of your language or framework.' },
  page: 'resources', base: 'rooms', camera: 'standard',
  width: 460, height: 340, maxScale: 2, pad: 8, still: 'Connect',
  stages: [{ name: 'Land', secs: 2.2 }, { name: 'Connect', secs: 3.6 }, { name: 'Swap', secs: 2.4 }, { name: 'Again', secs: 2.4 }],
  objects: [
    box('floor', 0, 0, 0, F, F, Z, { r: 4, line: 'strong', top: [{ type: 'path', at: [0, 0], color: 'shade', d: tiles(MID - HALL, MID - HALL, 6, 6, 12) }] }),
    // two high walls at the back, and low ones between the rooms
    box('wall-a', 0, 0, Z, F, T, OUT, { line: 'strong' }), box('wall-b', 0, T, Z, T, F - T, OUT, { line: 'strong' }),
    box('wall-1', MID - T / 2, T, Z, T, MID - HALL - T, IN), box('wall-2', T, MID - T / 2, Z, MID - HALL - T, T, IN), box('wall-3', MID - T / 2, MID + HALL, Z, T, MID - HALL, IN), box('wall-4', MID + HALL, MID - T / 2, Z, MID - HALL, T, IN),
    ...([[[MID, MID], [MID - 18, MID], [MID - 18, 29], [74, 29]], [[MID, MID], [MID + 12, MID], [MID + 12, 52], [RX + 58, 52], [RX + 58, RY + 20]], [[MID, MID], [MID - 12, MID], [MID - 12, 150]], [[MID, MID], [MID + 12, MID], [MID + 12, 176], [148, 176]]] as Spot[][]).map((p, k) => way(k, p)),
    // databases
    ...drum('db-a', 14, 14, 3), ...drum('db-b', 14, 56, 2), ...drum('db-c', 56, 14, 2),
    box('in[db]', 56, 14, Z + 22, 30, 30, 9.6, { r: 15, tone: 'accent', ...drop(0, 24) }),
    // object storage: shelves full of boxes
    ...times(3, (l) => box(`shelf-${l}`, RX - 2, RY - 2, Z + l * (BH + 2), 5 * BW + 4, 22, 2, { line: 'strong' })),
    ...times(15, (i) => [i % 5, Math.floor(i / 5)]).filter(([c, l]) => c !== FREE[0] || l !== FREE[1]).map(([c, l]) => box(`box-${c}-${l}`, RX + c * BW + 1, RY + 1, Z + 2 + l * (BH + 2), BW - 2, 17, BH - 2, { front: [{ type: 'rect', at: [4, 3], size: [6, 2], r: 1, color: 'line' }] })),
    box('in[box]', RX + FREE[0] * BW + 1, RY + 1, Z + 2 + FREE[1] * (BH + 2), BW - 2, 17, BH - 2, { tone: 'accent', ...drop(1, 24) }),
    box('pallet', 146, 60, Z, 44, 30, 3, { r: 2, line: 'strong' }),
    ...[[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1]].map(([c, d, l], i) => box(`stock-${i}`, 148 + c * 13.6, 62 + d * 13.4, Z + 3 + l * 10, 12.6, 12.4, 9, { front: [{ type: 'rect', at: [3.5, 3], size: [5.5, 2], r: 1, color: 'line' }] })),
    // two queues: what waits comes in through the wall, moves up, and goes into a worker
    ...LANES.flatMap((y, l) => [
      box(`belt-${l}`, BELT[0], y, Z, BELT[1], 22, 6, { r: 2, line: 'strong', front: [{ type: 'ticks', at: [4, 1.5], size: [58, 3], n: 14 }] }),
      ...times(7, (i) => box(`job-${l}-${i}`, BELT[0] + 5 + (i - 3) * STEP, y + 4.5, Z + 6, ITEM, ITEM, 9, { r: 2, line: 'strong', through: true, clip: { at: [BELT[0], y, Z], size: [BELT[1], 22, 30] }, stages: { Land: { o: +(i > 2), take: 0.01 }, Connect: step(i, 1, 1.35 + l * 0.15), Swap: step(i, 2, 0.9 + l * 0.15), Again: step(i, 3, 0.9 + l * 0.15) } })),
      box(`in[worker-${l}]`, 68, y - 3, Z, 28, 28, 26, { r: 3, line: 'strong', through: true, front: [{ type: 'ticks', at: [6, 6], size: [16, 5], n: 5 }], top: [{ type: 'frame', pad: 4, r: 1.5 }, { type: 'rect', at: [9, 9], size: [10, 10], r: 1.5, color: 'shade' }, { type: 'rect', at: [9, 9], size: [10, 10], r: 1.5, color: 'accent', ...lit(2 + l * 0.3) }] }),
    ]),
    // a cache: small, flat, and right at hand
    box('tray', 148, 148, Z, 56, 56, 4, { r: 4, line: 'strong' }),
    ...times(16, (i) => { const hot = [1, 6, 8, 11, 14].indexOf(i), x = 151 + (i % 4) * 12.7, y = 151 + Math.floor(i / 4) * 12.7; return box(`in[key-${i}]`, x, y, Z + 4, 11.5, 11.5, 5, { r: 2, top: hot < 0 ? [] : [{ type: 'rect', at: [2, 2], size: [7.5, 7.5], r: 1, color: 'accent', stages: { Land: { o: 0, take: 0.3 }, Connect: { after: 1.75 + hot * 0.07, take: 0.08 } } }] }); }),
    // the app. Its place is always the same, whatever it is written in
    box('place', MID - 25, MID - 25, Z, 50, 50, 5, { r: 7, tone: 'accent' }),
    ...APPS.map((on, i) => { const come: Move[] = [{ z: 30, after: i ? 0.45 : 0.4, take: 0.08 }, { take: 0.4, ease: 'land' }], leave: Move[] = [{ z: 20, after: 0.05, take: 0.25, ease: 'leave' }, { z: 30, o: 0, take: 0.08 }], away = { z: 30, o: 0, take: 0.01 };
      return box(`app-${i}`, MID - 20, MID - 20, Z + 5, 40, 40, 12, { r: 7, line: 'strong', through: true, top: [{ type: 'frame', pad: 4, r: 4 }, { type: 'path', at: [0, 0], color: 'edge', d: times(9, (k) => k).filter(on).map((k) => `M${9.5 + (k % 3) * 7.5} ${9.5 + Math.floor(k / 3) * 7.5}h6v6h-6z`).join('') }],
        stages: i === 0 ? { Land: come, Swap: leave } : i === 1 ? { Land: away, Swap: come, Again: leave } : { Land: leave, Again: come } }); }),
  ],
});
