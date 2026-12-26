// A map of the world with nine regions on it. People light up in one place, your app lands on the region beside them, and it answers them.
import { defineIllustration, type Mark, type Slab, type Wire } from '../define-illustration';

type Stage = 'People' | 'Land' | 'Answer';
type Cell = [column: number, row: number];
const C = 6, X = 8, Y = 8, Z = 9; // one cell of the map, where the map starts, and the top of the base
// each row of the map from north to south, as [first, last] cells of land
const LAND: Cell[][] = [
  [[9, 12], [15, 19], [30, 30], [33, 37]], [[1, 13], [16, 17], [19, 19], [23, 42]], [[2, 10], [12, 14], [21, 21], [23, 23], [25, 40]], [[6, 14], [21, 39], [41, 41]],
  [[7, 14], [22, 38]], [[7, 12], [21, 21], [24, 37], [39, 39]], [[8, 12], [21, 36], [38, 38]], [[9, 10], [20, 28], [31, 36]], [[10, 11], [20, 28], [31, 32], [34, 35], [37, 37]],
  [[11, 14], [20, 28], [31, 31], [34, 34], [37, 37]], [[12, 15], [23, 27], [34, 36]], [[12, 17], [23, 26], [34, 36], [39, 39]], [[12, 17], [23, 26], [38, 39]], [[13, 16], [23, 27], [37, 39]],
  [[13, 15], [24, 26], [36, 40]], [[13, 14], [24, 25], [36, 40]], [[13, 14], [39, 39], [43, 43]],
];
const REGIONS: Cell[] = [[7, 5], [10, 5], [12, 4], [13, 2], [21, 4], [24, 3], [34, 9], [39, 5], [40, 15]], NEAR = 5;
const PEOPLE: Cell[] = [[22, 8], [27, 1], [28, 4], [25, 7]];
const mid = ([c, r]: Cell): Cell => [X + (c + 0.5) * C, Y + (r + 0.5) * C], [hx, hy] = mid(REGIONS[NEAR]);
const COLS = 44, S = 9, W = COLS * C + 2 * X, D = LAND.length * C + 2 * Y;
const tile = (c: number, r: number, more: Pick<Mark<Stage>, 'color' | 'stages'>): Mark<Stage> => ({ type: 'rect', at: [X + c * C + 0.6, Y + r * C + 0.6], size: [C - 1.2, C - 1.2], r: 1, ...more });

export default defineIllustration({
  section: { title: 'Deploy close to your users.', description: 'Choose from 9 regions across the US, Canada, Europe, and Asia Pacific.' },
  base: 'map', camera: 'high',
  width: 460, height: 340, maxScale: 2, pad: 8, still: 'Answer',
  stages: [{ name: 'People', secs: 2.6 }, { name: 'Land', secs: 2.2 }, { name: 'Answer', secs: 3.2 }],
  objects: [
    { type: 'slab', id: 'base', size: [W, D, Z], r: 5, line: 'strong', top: [
      { type: 'frame', pad: 3, r: 3 },
      ...LAND.flatMap((runs, r) => runs.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => tile(a + i, r, { color: 'shade' })))),
      ...PEOPLE.map(([c, r], i) => tile(c, r, { color: 'accent', stages: { People: [{ o: 0, take: 0.3 }, { after: 0.4 + i * 0.22, take: 0.1 }] } })),
    ] },
    ...PEOPLE.map((p, i): Wire<Stage> => { const [x, y] = mid(p); return { type: 'wire', id: `path[${i}]`, r: 2, points: [[hx, hy, Z], [x, hy, Z], [x, y, Z]], tone: 'accent', pulse: { in: 'Answer', after: 0.3 + i * 0.1, take: 0.8 }, stages: { People: { o: 0, take: 0.3 }, Land: { o: 0, take: 0.01 }, Answer: { after: 0.1, take: 0.2 } } }; }),
    ...REGIONS.flatMap((p, i) => { const [x, y] = mid(p); return Array.from({ length: 3 }, (_, k): Slab<Stage> => ({ type: 'slab', id: `region-${i}-${k}`, at: [x - S / 2, y - S / 2, Z + k * 4], size: [S, S, 3.2], line: i === NEAR ? 'strong' : 'soft' })); }),
    { type: 'slab', id: 'app', at: [hx - S / 2, hy - S / 2, Z + 12], size: [S, S, 9], tone: 'accent', stages: { People: [{ z: 30, take: 0.3, ease: 'leave' }, { z: 38, o: 0, take: 0.1 }], Land: [{ z: 38, after: 0.1, take: 0.1 }, { take: 0.6, ease: 'land' }] } },
  ],
});
