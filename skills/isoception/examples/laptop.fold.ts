// A made-up laptop that shuts: a stiff lid on round hinges. u runs from the hinge towards you, v from left to right, w from the outside in.
// In a project the import is ../fold
import { defineFold, type Fact, type Mark } from '../templates/fold';

const W = 304, D = 212, H = 11, LID = 5, R = 12, PIN = 3, GAP = 0.6, START = 7;
const given = (value: number, name: string): Fact => ({ value, name, status: 'given', why: 'the brief' });
const rows = [14, 13, 13, 12, 9]; // keys in a row; the last one runs to the edge
const keys = rows.flatMap((n, r) => Array.from({ length: n }, (_, i): Mark => ({ type: 'rect', at: [34 + r * 18.9, 19 + i * 18.9], size: [16.6, i === n - 1 ? W - 38 - i * 18.9 : 16.6], r: 2.4, color: 'top', rim: 'edge' })));
const port = (u: number, long: number): Mark => ({ type: 'rect', at: [u, H / 2 - 1.7], size: [long, 3.4], r: 1.7, color: 'hole' });

export default defineFold({
  name: 'Folding Laptop',
  accent: ['#5EA500', '#9AE600'],
  facts: { width: given(W, 'Width'), depth: given(D, 'Depth, shut'), thick: given(H + LID + GAP, 'Thickness, shut') },
  measure: { length: 'width', shut: 'depth', thick: 'thick' },
  length: W,
  still: {
    to: D, thick: H, r: R, hingeR: 5,
    inside: [
      { type: 'rect', at: [30, 15], size: [100, W - 30], r: 5, color: 'side' }, ...keys,
      { type: 'rect', at: [140, 92], size: [62, 120], r: 5, color: 'front', rim: 'edge' },
    ],
    end: [port(24, 13), port(44, 13)],
    edge: [{ type: 'path', d: `M${W / 2 - 22} ${H}q2 -3 5 -3h34q3 0 5 3`, color: 'line', outline: true }],
  },
  turning: {
    from: START, to: D, thick: LID, r: R, hingeR: 3,
    inside: [{ type: 'rect', at: [START + 8, 6], size: [D - START - 14, W - 12], r: [3, 7], color: 'page', rim: 'edge' }, { type: 'dot', at: [D - 3, W / 2], r: 1, color: 'hole' }],
    outside: [{ type: 'rect', at: [START + 4, 4], size: [D - START - 8, W - 8], r: [2, R - 4], color: 'line', outline: true }],
  },
  // the lid starts in front of the hinge, so the hinge shows on both sides of it
  hinge: { pivot: [PIN, H + PIN - 0.4], gap: GAP, barrel: { r: PIN - 0.4, still: [[34, 46], [70, 82], [W - 82, W - 70], [W - 46, W - 34]], turning: [[46.5, 69.5], [W - 69.5, W - 46.5]] } },
  rest: 108,
  limit: 130,
  steps: [{ open: 0, move: 2000, rest: 1600 }, { open: 108, move: 2000, rest: 3000 }],
});
