// A running track. Five versions of a change, five lanes, and the same tests across all of them. Each leaves a mark on every test it passes, and only the one with no gaps crosses the finish line, to your users.
import { defineIllustration, type Mark, type Move, type Slab, type Wire } from '../define-illustration';
import openai from '../logos/openai';

type Stage = 'Change' | 'Test' | 'Score' | 'Ship';
const RUNS = openai; // what the changes are made to
const FAILS = [[3, 8], [6], [], [1, 5, 10], [7]], GOOD = 2; // the tests each change doesn't pass
const Z = 8, X = 25, P = 12, TESTS = 12, LANE = 25, WIDE = 20, LONG = X + TESTS * P + 12; // the top of a lane, where its tests start, how far apart they are, and its size
const S = 17, H = 9, FROM = 3, LINE = LONG - 8, STOP = LINE - S - 2, GOAL = LONG + 6, HOME = GOAL + 27; // a change, where it starts, the bar, where the others stop, and where the good one ends up
const D = 4 * LANE + WIDE, times = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i)), mid = (r: number) => r * LANE + WIDE / 2;
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h-${w}z`, test = (c: number) => box(X + c * P + 0.8, 4, P - 1.6, WIDE - 8), dot = ([x, y]: number[]) => box(x - 2.7, y - 2.7, 5.4, 5.4);
const PEOPLE = [[24, 14], [44, 24], [60, 12], [63, 42], [61, 76], [22, 96], [42, 104], [60, 100]]; // your users, beyond the line
const CROWD = [[33, 7], [52, 33], [21, 30], [35, 32], [66, 27], [50, 7], [68, 58], [52, 88], [33, 88], [32, 111], [52, 113], [68, 90], [21, 80], [70, 108]];
// a move that starts and ends gently: when it has got to a share u of the way
const when = (u: number) => { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; m * m * (3 - 2 * m) < u ? (a = m) : (b = m); } return a; };
const go = 2.1, at = (c: number) => 0.15 + go * when((X + c * P + P / 2 - FROM - S / 2) / (STOP - FROM));
const far = STOP - FROM, home = HOME - FROM, land: Move[] = [{ z: 22, after: 0.1, take: 0.08 }, { take: 0.35, ease: 'land' }], hide = { o: 0, take: 0.01 }, clear = { o: 0, take: 0.3 };

export default defineIllustration({
  section: { title: 'Evals', description: 'Score prompt and model changes against your own test cases before they reach users.' },
  page: '/examples/agent-teams', base: 'track', camera: 'high',
  width: 460, height: 340, maxScale: 2, pad: 8, still: 'Ship',
  stages: [{ name: 'Change', secs: 2.2 }, { name: 'Test', secs: 3.4 }, { name: 'Score', secs: 1.7 }, { name: 'Ship', secs: 3.4 }],
  objects: [
    ...FAILS.map((fails, r): Slab<Stage> => ({ type: 'slab', id: `lane-${r}`, order: 0.1 * r, at: [0, r * LANE, 0], size: [LONG, WIDE, Z], r: 5, line: 'strong', top: [
      { type: 'path', at: [0, 0], color: 'shade', d: times(TESTS, test).join('') },
      ...times(TESTS, (c) => c).filter((c) => !fails.includes(c)).map((c): Mark<Stage> => ({ type: 'path', at: [0, 0], color: 'edge', d: test(c), stages: { Change: clear, Test: { after: at(c) + r * 0.05, take: 0.08 } } })),
      ...(r === GOOD ? times(TESTS, (c): Mark<Stage> => ({ type: 'path', at: [0, 0], color: 'accent', d: test(c), stages: { Change: clear, Test: hide, Score: { after: 0.1 + (TESTS - c) * 0.03, take: 0.1 } } })) : []),
    ] })),
    // the far side of the line, with its two rows of squares
    { type: 'slab', id: 'users', order: 1, at: [GOAL, 0, 0], size: [76, D, Z], r: 5, line: 'strong', top: [
      { type: 'path', at: [0, 0], color: 'edge', d: times(22, (i) => i).map((i) => box(4 + (i % 2) * 5, 5 + i * 5, 5, 5)).join('') },
      { type: 'path', at: [0, 0], color: 'shade', d: [...CROWD, ...PEOPLE].map(dot).join('') },
      ...PEOPLE.map((p, i): Mark<Stage> => ({ type: 'path', at: [0, 0], color: 'accent', d: dot(p), stages: { Change: clear, Test: hide, Score: hide, Ship: { after: 1.75 + i * 0.05, take: 0.1 } } })),
    ] },
    ...PEOPLE.map(([x, y], i): Wire<Stage> => ({ type: 'wire', id: `path[${i}]`, order: 2 + i * 0.1, r: 2, points: [[HOME + S / 2, mid(GOOD), Z], [GOAL + x, mid(GOOD), Z], [GOAL + x, y, Z]], tone: 'accent', stages: { Change: clear, Test: hide, Score: hide, Ship: { after: 1.45, take: 0.25 } } })),
    ...FAILS.flatMap((_, r): Slab<Stage>[] => {
      const good = r === GOOD, run = { x: far, after: 0.15, take: go }, slab: Omit<Slab<Stage>, 'id'> = { type: 'slab', at: [FROM, mid(r) - S / 2, Z], size: [S, S, H], r: 3, through: true, delay: r * 0.05, top: [{ type: 'logo', logo: RUNS, at: [2.5, 2.5], size: 12 }] };
      return [
        { ...slab, id: `change-${r}`, order: 10 + r * 10, line: 'strong', stages: { Change: good ? [{ z: 26, o: 0, take: 0.01 }, { z: 22, after: 0.45, take: 0.08 }, { take: 0.35, ease: 'land' }] : [{ x: far, z: 10, take: 0.25, ease: 'leave' }, { x: far, z: 16, o: 0, take: 0.1 }, { z: 26, o: 0, take: 0.01 }, ...land], Test: run, ...(good ? { Score: { x: far, o: 0, after: 0.4, take: 0.1 }, Ship: { x: far, ...hide } } : {}) } },
        ...(good ? [{ ...slab, id: 'passed', order: 11 + r * 10, tone: 'accent', stages: { Change: [{ x: home, z: 10, take: 0.25, ease: 'leave' }, { x: home, z: 16, o: 0, take: 0.1 }], Test: { x: far, ...hide }, Score: { x: far, after: 0.38, take: 0.1 }, Ship: { x: home, after: 0.5, take: 0.9 } } }] satisfies Slab<Stage>[] : []),
        // the bar at the end of the lane. Only for the one with no gaps it goes down
        { type: 'slab', id: `bar-${r}`, order: 15 + r * 10, at: [LINE, r * LANE + 2, Z], size: [3.5, WIDE - 4, 7], line: 'strong', through: true, clip: { at: [LINE, r * LANE, Z], size: [3.5, WIDE, 20] }, ...(good ? { stages: { Change: { after: 0.5, take: 0.4 }, Ship: [{ z: -8, take: 0.4 }, { z: -8, o: 0, take: 0.02 }] } } : {}) },
      ];
    }),
  ],
});
