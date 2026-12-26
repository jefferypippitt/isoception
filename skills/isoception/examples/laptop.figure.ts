// A made-up laptop, open. The screen stands up: `axis: 'y'` rounds the corners you see on its front.
import { defineFigure, type Fact, type Solid } from './define-figure';

const W = 304, D = 212, H = 11, S = 200, KEY = 16.6, STEP = 18.9;
const given = (value: number, name: string): Fact => ({ value, name, status: 'given', why: 'the brief' });
const rows = [14, 13, 13, 12, 9]; // keys in a row; the last one runs to the edge
const keys = rows.flatMap((n, r) => Array.from({ length: n }, (_, i): Solid<`key-${number}-${number}`> => ({ id: `key-${r}-${i}`, at: [19 + i * STEP, 34 + r * STEP, H], size: [i === n - 1 ? W - 38 - i * STEP : KEY, KEY, 1.6], r: 2.4, line: 'soft', ...(r === 2 && i === n - 1 ? { name: 'Return key', label: false, tone: 'accent', line: 'strong' } : {}) })));

export default defineFigure({
  name: 'Laptop',
  brief: { view: 'closed', labels: 'dimensions', motion: 'loop', about: 'one key does the work' },
  accent: ['#5EA500', '#9AE600'],
  facts: { width: given(W, 'Width'), depth: given(D, 'Depth'), screen: given(S, 'Screen height') },
  parts: [
    { id: 'base', name: 'Base', at: [0, 0, 0], size: [W, D, H], r: 13, line: 'strong', facts: { x: 'width', y: 'depth' }, top: [
      { type: 'rect', at: [15, 30], size: [274, 98], r: 5, color: 'shade' }, { type: 'rect', at: [92, 140], size: [120, 62], r: 5, color: 'front' }, { type: 'rect', at: [92, 140], size: [120, 62], r: 5, outline: true, color: 'edge' } ],
      side: [{ type: 'rect', at: [150, 4], size: [13, 3.4], r: 1.7, color: 'hole' }, { type: 'rect', at: [172, 4], size: [13, 3.4], r: 1.7, color: 'hole' }] },
    { id: 'hinge', of: 'screen', at: [40, 3, H], size: [224, 5, 4], line: 'soft' },
    { id: 'screen', name: 'Screen', axis: 'y', at: [0, 3, H + 4], size: [W, 5, S], r: 11, line: 'strong', facts: { z: 'screen' }, front: [
      { type: 'frame', pad: 6, r: 6, fill: 'page', color: 'edge' } ] },
    { ...keys[0], name: 'Keys', label: false }, ...keys.slice(1).map((k) => (k.name ? k : { ...k, of: 'key-0-0' as const })),
  ],
  dims: [{ part: 'base', axis: 'x', fact: 'width' }, { part: 'base', axis: 'y', fact: 'depth' }, { part: 'screen', axis: 'z', fact: 'screen' }],
});
