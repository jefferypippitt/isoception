// A desk calendar, a page for each month. You tell the agent something on three of them, newer months land in front, and when it matters those three pages come up again.
import { defineIllustration, type Color, type Mark, type Move, type Slab, type Wire } from '../define-illustration';

type Stage = 'Tell it' | 'Months pass' | 'Recall';
type Kind = 'chat' | 'file' | 'decision';
const PAGES = 6, STEP = 13, THICK = 3, C = 11, R = 10.5, W = 7 * C + 12, H = 69; // how many pages and how far apart, one day, and the size of a page
const TOLD: { kind: Kind; day: number }[] = [{ kind: 'chat', day: 4 }, { kind: 'file', day: 1 }, { kind: 'decision', day: 5 }]; // what you told it on the first three, and on which day of the top row
const LIFT = 23, UP = [3 * LIFT, 2 * LIFT, LIFT, 0, 0, 0]; // how high a page comes up. The one furthest back comes up most
const BUSY = [[9, 18, 26], [12, 20, 31], [8, 17, 24], [3, 11, 22, 30], [5, 10, 19, 27], [2, 9, 13]], NOW = 16; // days with something on them, and today
const FRONT = PAGES * STEP + 9, [ax, ay, S] = [58, FRONT + 9, 17]; // where the agent stands, in front of the pages
const times = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
const day = (d: number) => [6 + (d % 7) * C + 1, 13.5 + Math.floor(d / 7) * R + 1], cell = (d: number) => { const [x, y] = day(d); return `M${x} ${y}h${C - 2}v${R - 2}h-${C - 2}z`; };
const days = (list: number[], color: Color): Mark<Stage> => ({ type: 'path', at: [0, 0], color, d: list.map(cell).join('') });
/** What it was told: a chat is round, a file is lines, a decision is solid. */
const told = (kind: Kind, d: number, more: Pick<Mark<Stage>, 'stages'>): Mark<Stage>[] => { const [x, y] = day(d), at = (dx: number, dy: number, w: number, h: number, r: number): Mark<Stage> => ({ type: 'rect', at: [x + dx, y + dy], size: [w, h], r, color: 'accent', ...more }); return [{ ...at(0, 0, C - 2, R - 2, 0), color: 'soft' }, ...{ chat: [at(1, 0.75, 7, 7, 3.5)], file: times(3, (i) => at(0.5, 0.6 + i * 2.8, i === 2 ? 5 : 8, 1.7, 0.6)), decision: [at(0, 0, C - 2, R - 2, 0.6)] }[kind]]; };
const LANDS = [0.4, 1.05, 1.7], gone = (z: number): Move[] => [{ z: z + 10, take: 0.2, ease: 'leave' }, { z: z + 16, o: 0, take: 0.1 }, { z: 26, o: 0, take: 0.01 }], land = (after: number): Move[] => [{ z: 22, after, take: 0.08 }, { take: 0.32, ease: 'land' }];

export default defineIllustration({
  section: { title: 'Long-term memory', description: 'Agents recall past conversations, files, and decisions, so you don’t explain the same context twice.' },
  page: '/examples/agent-teams', base: 'pages', camera: 'low',
  width: 460, height: 340, maxScale: 2, pad: 8, still: 'Recall',
  stages: [{ name: 'Tell it', secs: 3.6 }, { name: 'Months pass', secs: 2.5 }, { name: 'Recall', secs: 3.8 }],
  objects: [
    { type: 'slab', id: 'base', order: 0, at: [-10, -8, -7], size: [W + 34, FRONT + 44, 7], r: 6, line: 'strong', top: [{ type: 'frame', pad: 3, r: 4 }, ...times(PAGES, (k): Mark<Stage> => ({ type: 'rect', at: [9, 8 + k * STEP - 1], size: [W + 2, THICK + 2], r: 1.5, color: 'shade' }))] },
    ...times(PAGES, (k): Slab<Stage> => ({ type: 'slab', id: `month[${k}]`, order: 10 + k, at: [0, k * STEP, 0], size: [W, THICK, H], line: 'strong', through: true,
      front: [
        { type: 'rect', at: [7, 5], size: [[25, 31, 20, 28, 22, 30][k], 3.6], r: 1.8, color: 'edge' },
        // the holes it hangs by
        ...[0, 1, 2].map((i): Mark<Stage> => ({ type: 'dot', at: [W - 26 + i * 8, 6.8], r: 1.8, color: 'line' })),
        days(times(35, (d) => d), 'shade'), days(times(k === PAGES - 1 ? NOW : 35, (d) => d).filter((d) => k > 2 || d !== TOLD[k].day), 'line'), days(BUSY[k], 'edge'),
        ...(k < 3 ? told(TOLD[k].kind, TOLD[k].day, { stages: { 'Tell it': [{ o: 0, after: 0.3, take: 0.01 }, { after: LANDS[k] + 0.17, take: 0.12 }] } }) : []),
      ],
      stages: { 'Tell it': [...gone(UP[k]), ...(k < 3 ? land(LANDS[k] - 0.31) : [])], ...(k < 3 ? {} : { 'Months pass': land(0.1 + (k - 3) * 0.4) }), ...(k < 3 ? { Recall: { z: UP[k], after: 0.1 + k * 0.14, take: 0.7, ease: 'spring' } } : {}) } })),
    // from the foot of each of the three, along the base, to the agent
    ...TOLD.map((_, k): Wire<Stage> => ({ type: 'wire', id: `path[${k}]`, order: 7 + k * 0.1, r: 3, points: [[W, k * STEP + 1.5, 0], [W + 14, k * STEP + 1.5, 0], [W + 14, ay + S / 2, 0], [ax + S, ay + S / 2, 0]], tone: 'accent', pulse: { in: 'Recall', after: 1.05 + k * 0.12, take: 0.7 }, stages: { 'Tell it': { o: 0, take: 0.2 }, 'Months pass': { o: 0, take: 0.01 }, Recall: { after: 0.85, take: 0.2 } } })),
    ...times(3, (k): Slab<Stage> => ({ type: 'slab', id: `agent-${k}`, order: 30 + k, at: [ax, ay, k * 5], size: [S, S, 4], line: 'strong' })),
    ...times(3, (k): Slab<Stage> => ({ type: 'slab', id: `recalled[${k}]`, order: 40 + k, at: [ax, ay, 15 + k * 5], size: [S, S, 4], tone: 'accent', through: true,
      stages: { 'Tell it': [{ z: 10, take: 0.2, ease: 'leave' }, { z: 16, o: 0, take: 0.1 }], 'Months pass': { z: 18, o: 0, take: 0.01 }, Recall: [{ z: 14, after: 1.6 + k * 0.22, take: 0.08 }, { take: 0.3, ease: 'land' }] } })),
  ],
});
