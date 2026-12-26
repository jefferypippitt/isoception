// A team as islands. The goal lands on the lead's, comes apart into three tasks, each crosses to a specialist's own island, and they meet again on the last one as one answer.
import { defineIllustration, type Mark, type Move, type Slab, type Wire } from '../define-illustration';
import figma from '../logos/figma';
import github from '../logos/github';
import notion from '../logos/notion';

type Stage = 'Goal' | 'Split' | 'Work' | 'Merge';
type Point = [x: number, y: number, z: number];
const TEAM = [{ logo: github, v: 20 }, { logo: notion, v: 72 }, { logo: figma, v: 124 }]; // who's on the team, and where each island lies across the way
const Z = 8, C = 6, MID = 72, END = 228; // the top of an island, one tile, the middle of the way, and its length
const LEAD = 20, SPLIT = 54, WORK = [68, 160], FIELD = 104, JOIN = 174, DONE = 208; // along the way: `u`. Across it: `v`
const S = 15, PLY = 4, FLOORS = 3, HIGH = Z + FLOORS * 4;
const times = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
// the way goes up and to the right, against y
const slab = (id: string, u: number, v: number, lu: number, lv: number, z: number, h: number, more?: Partial<Slab<Stage>>): Slab<Stage> => ({ type: 'slab', id, at: [v, END - u - lu, z], size: [lv, lu, h], ...more }), on = (u: number, v: number, z = Z): Point => [v, END - u, z];
const island = (id: string, u: number, v: number, lu: number, lv: number, top: Mark<Stage>[] = []) => slab(id, u, v, lu, lv, 0, Z, { r: 7, line: 'strong', top: [{ type: 'frame', pad: 2.5, r: 5 }, ...top] });
const stack = (id: string, u: number, v: number) => times(FLOORS, (k) => slab(`${id}-${k}`, u - S / 2, v - S / 2, S, S, Z + k * 4, 3.2, { line: 'strong' }));
const stone = (id: string, u: number, v: number) => slab(id, u - 2.5, v - 2.5, 5, 5, Z - 1.6, 1.6, { r: 1, line: 'soft' });
// between the islands lie stepping stones: out of the lead's, along, and into each of the others
const cross = (name: string, at: number) => [stone(`${name}-in`, at - 8, MID), stone(`${name}-out`, at + 8, MID)], along = (name: string, at: number) => times(13, (i) => stone(`${name}-${i}`, at, TEAM[0].v + (i * (TEAM[2].v - TEAM[0].v)) / 12));
// a field of 8 by 5 tiles, and the way each of them works it
const WAYS: ((a: number, b: number) => boolean)[] = [(a) => a % 2 === 0, (a, b) => b % 2 === 0, (a, b) => (a + b) % 2 === 0];
const tiles = (list: number[][]) => list.map(([a, b]) => `M${(5 + b * C + 0.6).toFixed(1)} ${(WORK[1] - FIELD - (a + 1) * C + 0.6).toFixed(1)}h4.8v4.8h-4.8z`).join('');
const hide = { o: 0, take: 0.01 };

export default defineIllustration({
  section: { title: 'Agent teams', description: 'A lead agent splits a goal into tasks, hands them to specialist agents, and merges their results into one answer.' },
  page: '/examples/agent-teams', base: 'islands', camera: 'turned',
  width: 460, height: 340, maxScale: 2, pad: 8, still: 'Merge',
  stages: [{ name: 'Goal', secs: 2 }, { name: 'Split', secs: 3 }, { name: 'Work', secs: 2.3 }, { name: 'Merge', secs: 3.4 }],
  objects: [
    ...cross('split', SPLIT), ...along('split', SPLIT), ...cross('join', JOIN).slice(1), ...along('join', JOIN), ...TEAM.flatMap(({ v }, i) => (v === MID ? [] : [stone(`to-${i}`, SPLIT + 8, v)])), ...TEAM.map(({ v }, i) => stone(`from-${i}`, JOIN - 8, v)),
    island('answer-island', DONE - 20, MID - 20, 40, 40), slab('pad', DONE - S / 2, MID - S / 2, S, S, Z, 3.2, { line: 'strong' }),
    ...TEAM.flatMap(({ logo, v }, i) => [
      island(`island-${i}`, WORK[0], v - 20, WORK[1] - WORK[0], 40, [
        { type: 'path', at: [0, 0], color: 'shade', d: tiles(times(40, (k) => [k % 8, Math.floor(k / 8)])) },
        ...times(4, (k): Mark<Stage> => ({ type: 'path', at: [0, 0], color: 'edge', d: tiles(times(10, (q) => [k * 2 + (q % 2), Math.floor(q / 2)]).filter(([a, b]) => WAYS[i](a, b))), stages: { Goal: { o: 0, take: 0.3 }, Work: { after: 0.1 + k * 0.32 + i * 0.1, take: 0.12 } } })),
      ]),
      slab(`agent-${i}`, WORK[0] + 5, v - 13, 26, 26, Z, 7, { r: 6, line: 'strong', top: [{ type: 'logo', logo, at: [5.5, 5.5], size: 15, turn: -90 }] }),
    ]),
    island('lead-island', 0, MID - 20, 40, 40), ...stack('lead', LEAD, MID),
    // the way out, and the way back
    ...TEAM.flatMap(({ v }, i): Wire<Stage>[] => [
      { type: 'wire', id: `path[out-${i}]`, r: 2, points: [on(40, MID), on(SPLIT, MID), on(SPLIT, v), on(WORK[0], v)].filter((p, k, all) => !k || p.some((q, j) => q !== all[k - 1][j])), tone: 'accent', stages: { Goal: hide, Split: { after: 0.1, take: 0.25 }, Work: { o: 0, take: 0.3 } } },
      { type: 'wire', id: `path[back-${i}]`, r: 2, points: [on(WORK[1], v), on(JOIN, v), on(JOIN, MID), on(DONE - 20, MID)].filter((p, k, all) => !k || p.some((q, j) => q !== all[k - 1][j])), tone: 'accent', stages: { Goal: { o: 0, take: 0.3 }, Split: hide, Work: hide, Merge: { after: 0.1, take: 0.25 } } },
    ]),
    // the goal is three tasks thick, and so is the answer
    ...TEAM.map(({ v }, k) => {
      const up = 5 + k * 0.5, z = -k * PLY, x = v - MID, spot = FIELD + 24, go = (u: number, dx: number, more: Move): Move => ({ x: dx, y: LEAD - u, z: z + up, ...more }), down = Z - HIGH + z, end = { x: 0, y: LEAD - DONE, z: Z + 4 - HIGH };
      return slab(`task[${k}]`, LEAD - S / 2, MID - S / 2, S, S, HIGH + k * PLY, PLY - 0.6, { tone: 'accent', through: true, stages: {
        Goal: [{ ...end, z: end.z + 12, take: 0.3, ease: 'leave' }, { ...end, z: end.z + 18, o: 0, take: 0.12 }, { z: 34, o: 0, take: 0.01 }, { z: 28, take: 0.1 }, { take: 0.45, ease: 'land' }],
        Split: [{ z: z + up, after: 0.1 + (2 - k) * 0.16, take: 0.2 }, go(SPLIT, 0, { take: 0.4, ease: 'leave' }), go(SPLIT, x, { take: 0.4 }), go(spot, x, { take: 0.5, ease: 'land' }), go(spot, x, { z: down, take: 0.22, ease: 'land' })],
        Merge: [go(spot, x, { after: 0.1 + k * 0.18, take: 0.2 }), go(JOIN, x, { take: 0.5 }), go(JOIN, 0, { take: 0.4 }), go(DONE, 0, { take: 0.35, ease: 'land' }), { ...end, take: 0.25, ease: 'land' }],
      } });
    }),
  ],
});
