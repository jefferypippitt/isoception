// A made-up flip phone: one screen that bends, and a small one on the outside. The hinge runs across it.
// u runs from the hinge to the free edge, v from its left side to its right, w from the outside to the screen.
// In a project the import is ../fold
import { defineFold, type Fact, type Mark } from '../templates/fold';

const W = 72, U = 83, T = 7, R = 9, EDGE = 3, SPINE = 1.4, MID = T / 2;
const given = (value: number, name: string): Fact => ({ value, name, status: 'given', why: 'the brief' });
const seam = (at: number): Mark => ({ type: 'path', d: `M${at} 0V${T}M${at + 1.2} 0V${T}`, color: 'line', outline: true });
const hole = (at: number): Mark => ({ type: 'dot', at: [at, MID], r: 0.7, color: 'hole' });
const button = (from: number, long: number): Mark => ({ type: 'rect', at: [from, MID - 1.3], size: [long, 2.6], r: 1.3, color: 'front', rim: 'edge' });
const lens = (v: number) => ({ on: 'outside' as const, at: [60, v] as [number, number], size: [14, 14] as [number, number], r: 7, to: 1.6, tone: 'dark' as const, top: [{ type: 'dot', at: [7, 7], r: 4.4, outline: true }, { type: 'dot', at: [7, 7], r: 1.6 }] satisfies Mark[] });

export default defineFold({
  name: 'Flip Phone',
  accent: ['#5EA500', '#9AE600'],
  facts: { width: given(W, 'Width'), open: given(2 * U, 'Length, open'), shut: given(U + SPINE, 'Length, shut'), thin: given(T, 'Thickness, open'), thick: given(2 * T + 0.4, 'Thickness, shut') },
  measure: { length: 'width', open: 'open', shut: 'shut', thin: 'thin', thick: 'thick' },
  length: W,
  screen: { edge: EDGE, r: R - EDGE, bend: 9 },
  still: {
    to: U, thick: T, r: R,
    outside: [{ type: 'rect', at: [1.4, 1.4], size: [U - 2.8, W - 2.8], r: [1, R - 1.4], color: 'line', outline: true }],
    end: [seam(66)],
    edge: [seam(12), { type: 'rect', at: [W / 2 - 4.5, MID - 1.4], size: [9, 2.8], r: 1.4, color: 'hole' }, ...[48, 50.4, 52.8, 55.2].map(hole), seam(W - 13)],
  },
  turning: {
    to: U, thick: T, r: R,
    inside: [{ type: 'dot', at: [U - 8, W / 2], r: 1.9, color: 'dark', rim: 'edge' }],
    outside: [{ type: 'rect', at: [3, 3], size: [U - 6, W - 6], r: [2, R - 3], color: 'page', rim: 'edge' }],
    end: [button(26, 12), button(44, 18), seam(68)],
    edge: [seam(12), hole(W / 2), seam(W - 13)],
    raised: [lens(8), lens(26)],
  },
  // no published path, so it turns about one point on each side of the middle, `gap` apart
  hinge: { gap: 0.4, spine: { half: 4.6, reach: SPINE, inset: 1 }, caps: { half: 5.4, from: 0.8, to: 2.5 } },
  rest: 104,
  steps: [
    { open: 0, move: 2000, rest: 1600 },
    { open: 0, turn: 180, move: 1800, rest: 1800 }, // over, to the back of the hinge
    { open: 0, move: 1600, rest: 0 }, // back, and on into opening without a stop
    { open: 180, move: 2000, rest: 2200 },
  ],
});
