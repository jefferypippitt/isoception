// Seen from its lower left. x runs from the console's top edge to its bottom edge, y from its right side to its left side.
import { defineFigure, type Fact, type Mark, type Solid } from '../define-figure';

const W = 78, L = 133.5, T = 27.4, SPEC = 'https://www.nintendo.co.jp/n02/dmg/hardware/gbtaihi/index.html';
const PHOTO = 'https://commons.wikimedia.org/wiki/File:Game-Boy-Color-Purple.jpg';
const official = (value: number, name: string): Fact => ({ value, name, status: 'official', source: SPEC });
const measured = (value: number, name: string): Fact => ({ value, name, status: 'estimated', source: PHOTO, why: 'measured on a straight-on photo, 6.22 px per mm from the official width and height' });

// a point on the face, from the console's own top left: `u` across, `v` down
const on = (u: number, v: number): [number, number] => [v, W - u];
const SEAM = 21.4, BELLY = 15.4;
const dot = (u: number, v: number, r: number, color: Mark['color']): Mark => ({ type: 'dot', at: on(u, v), r, color });
const box = (v: number, z: number, w: number, h: number, r: number, color: Mark['color']): Mark => ({ type: 'rect', at: [v, z], size: [w, h], r, color });

// the control pad: two bars, with the whole cross drawn on both tops so no seam shows
const PAD = 19, ARM = 6.3, pad = { u: 16.2, v: 89.1 }, a = (PAD - ARM) / 2, b = a + ARM;
const cross = (dx: number, dy: number): Mark[] => {
  const p = (x: number, y: number) => `${+(x - dx).toFixed(2)} ${+(y - dy).toFixed(2)}`, m = PAD / 2;
  const arrow = (x: number, y: number, ax: number, ay: number): Mark => ({ type: 'path', color: 'page', outline: true, d: `M${p(x + ax * 1.5, y + ay * 1.5)}L${p(x - ax * 0.8 + ay * 1.5, y - ay * 0.8 + ax * 1.5)}L${p(x - ax * 0.8 - ay * 1.5, y - ay * 0.8 - ax * 1.5)}Z` });
  return [
    { type: 'path', color: 'accent', d: `M${p(a, 0)}L${p(b, 0)}L${p(b, a)}L${p(PAD, a)}L${p(PAD, b)}L${p(b, b)}L${p(b, PAD)}L${p(a, PAD)}L${p(a, b)}L${p(0, b)}L${p(0, a)}L${p(a, a)}Z` },
    { type: 'rect', at: [m - dx - 1.7, m - dy - 1.7], size: [3.4, 3.4], r: 1.7, outline: true, color: 'page' },
    arrow(3, m, -1, 0), arrow(PAD - 3, m, 1, 0), arrow(m, 3, 0, -1), arrow(m, PAD - 3, 0, 1),
  ];
};
const px = pad.v - PAD / 2, py = W - pad.u - PAD / 2;

const D = 9, round = <Id extends string>(id: Id, name: string, u: number, v: number, letter: string): Solid<Id, 'button'> => ({
  id, name, at: [v - D / 2, W - u - D / 2, T], size: [D, D, 1.8], r: D / 2, tone: 'ink', facts: { x: 'button', y: 'button' },
  top: [{ type: 'dot', at: [D / 2, D / 2], r: D / 2 - 0.25, color: 'accent' }, { type: 'path', d: letter, at: [D / 2, D / 2], outline: true, color: 'page' }],
});
const oval = <Id extends string>(id: Id, u: number): Solid<Id, never> => ({ id, at: [111.1 - 1.3, W - u - 3.55, T], size: [2.6, 7.1, 1], r: 1.3, tone: 'ink' });

// staggered holes, inside a circle
const holes = [-3, -2, -1, 0, 1, 2, 3].flatMap((row) => [-3, -2, -1, 0, 1, 2, 3].map((n) => [(n + (row % 2 ? 0.5 : 0)) * 2.9, row * 2.5]))
  .filter(([x, y]) => Math.hypot(x, y) < 8.6).map(([x, y]) => dot(64.2 + x, 117.3 + y, 0.62, 'hole'));
const ribs = [12.6, 16, 19.4, 22.8];

export default defineFigure({
  name: 'Game Boy Color',
  brief: { view: 'closed', labels: 'both', motion: 'loop', about: 'the controls and the face' },
  accent: ['#5EA500', '#9AE600'],
  facts: {
    width: official(W, 'Width'), height: official(L, 'Height'), depth: official(T, 'Thickness'),
    screen: { value: 44, name: 'Screen width', status: 'official', source: 'https://www.nintendo.com/en-gb/Hardware/Nintendo-History/Game-Boy-Color/Game-Boy-Color-627137.html' },
    screenHeight: { value: 39, name: 'Screen height', status: 'official', source: 'https://www.nintendo.com/en-gb/Hardware/Nintendo-History/Game-Boy-Color/Game-Boy-Color-627137.html' },
    pad: measured(PAD, 'Control pad width'), button: measured(D, 'A and B diameter'),
    lens: measured(68.5, 'Screen lens width'),
    front: { value: T - SEAM, name: 'Front housing depth', status: 'estimated', why: 'proportion of the whole in an angled photo of the left side, so good to about 1 mm' },
  },
  parts: [
    // the rear housing: the deep part stops short of the top edge, where a Game Pak slides in
    { id: 'belly', of: 'rear', at: [25, 5, 0], size: [103, W - 10, 8.4], r: 6, line: 'soft' },
    { id: 'belly-top', of: 'rear', at: [20.3, 1, 8.4], size: [L - 22, W - 2, BELLY - 8.4], r: 4.5, line: 'soft', front: [box(41, 3.6, 4, 3.4, 0.6, 'shade')] },
    { id: 'rear', name: 'Rear housing', label: false, at: [0, 0, BELLY], size: [L, W, SEAM - BELLY], r: 4.5, front: [
      box(4.6, 0, 4.2, 1.7, 0, 'hole'), ...ribs.map((v) => box(v, 0, 1.3, 3.6, 0.5, 'shade')),
      { type: 'line', points: [[55, 1.3], [L - 4.5, 1.3]], color: 'line' } ], side: [
      { type: 'dot', at: [33, 3], r: 2.2, color: 'shade' }, { type: 'dot', at: [33, 3], r: 1.5, color: 'hole' }, { type: 'dot', at: [33, 3], r: 0.5, color: 'edge' },
      { type: 'dot', at: [44.5, 3], r: 2.6, color: 'shade' }, { type: 'dot', at: [44.5, 3], r: 1.8, color: 'hole' } ] },
    { id: 'front', name: 'Front housing', label: false, at: [0, 0, SEAM], size: [L, W, T - SEAM], r: 4.5, line: 'strong', facts: { x: 'height', y: 'width', z: 'front' }, front: [
      box(4.6, 2.7, 4.2, 3.3, 0, 'hole'), ...ribs.map((v) => box(v, 2.6, 1.3, 3.4, 0.5, 'shade')), box(41.3, 3.4, 10.4, 2.6, 0.4, 'hole') ], top: [
      { type: 'path', d: `M4 1.8H126Q130.4 2 130.8 6Q134 39 130.8 72Q130.4 76 126 76.2H4Q1.8 76.2 1.8 74V4Q1.8 1.8 4 1.8Z`, outline: true, color: 'line' },
      { type: 'rect', at: [0.1, W - 23.2], size: [0.9, 13], r: 0.2, color: 'hole' },
      { type: 'rect', at: [73.2, W - 50.2], size: [4.2, 22.5], r: 2.1, outline: true, color: 'line' },
      ...[33.3, 44.7].map((u): Mark => ({ type: 'rect', at: [115.4, W - u - 3.4], size: [1, 6.8], r: 0.3, color: 'faint' })),
      ...holes ] },
    { id: 'lens', name: 'Screen lens', label: false, at: [6.9, 4.8, T], size: [59.5, 68.5, 0.5], r: 2, tone: 'ink', facts: { y: 'lens' }, top: [
      { type: 'path', d: 'M2 0H56.6Q59.4 0 59.7 2.6Q64.1 34.25 59.7 65.9Q59.4 68.5 56.6 68.5H2A2 2 0 0 1 0 66.5V2A2 2 0 0 1 2 0Z', color: 'hole' },
      { type: 'path', d: 'M2 0H56.6Q59.4 0 59.7 2.6Q64.1 34.25 59.7 65.9Q59.4 68.5 56.6 68.5H2A2 2 0 0 1 0 66.5V2A2 2 0 0 1 2 0Z', outline: true, color: 'edge' },
      { type: 'dot', at: [18.8, 65.8], r: 0.95, color: 'accent' },
      ...[9.8, 11.6, 13.4].map((u): Mark => ({ type: 'path', at: [18.8, W - u - 4.8], d: 'M-1.1 .5Q0 -.9 1.1 .5', outline: true, color: 'muted' })) ] },
    { id: 'screen', name: 'Screen', at: [14, W - 39 - 22, T + 0.5], size: [39, 44, 0.3], r: 0.6, line: 'soft', facts: { x: 'screenHeight', y: 'screen' }, top: [{ type: 'frame', pad: 0, r: 0.6, fill: 'faint' }, { type: 'frame', pad: 1.4, r: 0.4 }] },
    { id: 'pad', name: 'Control pad', at: [px, py + a, T], size: [PAD, ARM, 2], r: 0.6, tone: 'ink', facts: { x: 'pad' }, through: true, top: cross(0, a) },
    { id: 'pad-across', of: 'pad', at: [px + a, py, T], size: [ARM, PAD, 2], r: 0.6, tone: 'ink', facts: { y: 'pad' }, through: true, top: cross(a, 0) },
    round('b', 'B button', 52.3, 91.7, 'M2.4 1.6H-2.4V-.3A1.2 1.2 0 0 1 0 -.3V1.6M0 -.5A1.2 1.2 0 0 1 2.4 -.5V1.6'),
    round('a', 'A button', 66.6, 87.3, 'M2.4 1.9L-2.4 0L2.4 -1.9M.8 1.3V-1.3'),
    { ...oval('select', 33.3), name: 'Select, Start' }, { ...oval('start', 44.7), of: 'select' },
    { id: 'link', name: 'Link port', label: false, at: [27.4, W, 14.8], size: [11.4, 0.7, 6.4], r: 1.4, axis: 'y', front: [box(1, 0.8, 9.4, 4.8, 1.4, 'hole'), box(2.6, 2.5, 6.2, 1.3, 0.3, 'edge')] },
    { id: 'volume', name: 'Volume dial', label: false, at: [42, W, 22], size: [9, 0.7, 1.9], tone: 'ink', front: Array.from({ length: 8 }, (_, i): Mark => ({ type: 'line', points: [[1 + i, 0.2], [1 + i, 1.7]], color: 'edge' })) },
  ],
  // the overall sizes hang from the lowest part, so their lines run along the ground
  dims: [
    { part: 'belly', axis: 'x', from: -25, to: L - 25, fact: 'height' }, { part: 'belly', axis: 'y', from: -5, to: W - 5, fact: 'width' },
    { part: 'front', axis: 'z', from: -SEAM, to: T - SEAM, fact: 'depth' },
    { part: 'screen', axis: 'y', fact: 'screen', callout: 'right' },
  ],
});
