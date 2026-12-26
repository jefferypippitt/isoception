// A made-up phone that comes apart. Every part sits where it belongs when closed; `lift` is how far it travels.
import { defineFigure, type Fact, type Mark, type Solid } from './define-figure';

const W = 72, D = 148, H = 8;
const given = (value: number, name: string): Fact => ({ value, name, status: 'given', why: 'the brief' });
const inner = <Id extends string>(id: Id, [x, y]: [number, number], size: [number, number, number], more: Partial<Omit<Solid<string, 'battery'>, 'id'>> = {}): Solid<Id, 'battery'> => ({ inside: true, at: [x, y, 2.4], size, line: 'soft', lift: 34, ...more, id });
const lines = (n: number, x0: number, x1: number, y: number, step: number) => Array.from({ length: n }, (_, i): Mark => ({ type: 'line', points: [[x0, y + i * step], [x1, y + i * step]], color: 'line' }));
const lens = <Id extends string>(id: Id, y: number) => inner(id, [11, y], [15, 15, 4.4], { r: 7.5, top: [{ type: 'rect', at: [2, 2], size: [11, 11], r: 5.5, outline: true, color: 'edge' }, { type: 'dot', at: [7.5, 7.5], r: 3, color: 'shade' }] });

export default defineFigure({
  name: 'Phone',
  brief: { view: 'exploded', labels: 'parts', motion: 'loop', about: 'the battery takes half the body' },
  accent: ['#5EA500', '#9AE600'],
  facts: { length: given(D, 'Length'), width: given(W, 'Width'), depth: given(H, 'Thickness'), battery: given(72, 'Battery length') },
  parts: [
    { id: 'back', name: 'Back glass', at: [0, 0, 0], size: [W, D, 1], r: 11, line: 'strong', facts: { x: 'width', y: 'length' }, top: [
      { type: 'frame', pad: 3, r: 8 }, ...[25, 22, 19, 16].map((r): Mark => ({ type: 'rect', at: [W / 2 - r, 84 - r], size: [r * 2, r * 2], r, outline: true, color: 'line' })) ] },
    { id: 'frame', name: 'Frame', at: [0, 0, 1], size: [W, D, 6], r: 11, line: 'strong', lift: 28, top: [
      { type: 'frame', pad: 3, r: 8, fill: 'hole' }, ...[[7, 7], [65, 7], [7, 141], [65, 141], [7, 57], [65, 57]].map(([x, y]): Mark => ({ type: 'dot', at: [x, y], r: 1.3, color: 'edge' })) ] },
    { ...lens('camera-a', 13), name: 'Cameras', label: false }, { ...lens('camera-b', 32), of: 'camera-a' },
    inner('board', [31, 11], [33, 44, 1.6], { name: 'Logic board', top: [{ type: 'frame', pad: 2 }, ...lines(7, 4, 15, 29, 1.8), ...[0, 1, 2, 3].map((i): Mark => ({ type: 'rect', at: [19 + (i % 2) * 6, 29 + Math.floor(i / 2) * 6], size: [4, 4], r: 0, color: 'shade' }))] }),
    { ...inner('chip', [37, 17], [16, 16, 2.4], { top: [{ type: 'frame', pad: 3 }] }), at: [37, 17, 4], of: 'board' },
    inner('battery', [11, 60], [38, 72, 4], { name: 'Battery', tone: 'accent', line: 'strong', facts: { y: 'battery' }, top: [{ type: 'frame', pad: 3 }, { type: 'line', points: [[3, 14], [35, 14]], color: 'accent' }, { type: 'icon', icon: 'bolt', at: [12, 32], size: 14, color: 'accent' }] }),
    inner('haptics', [53, 60], [11, 38, 4], { name: 'Haptics', label: false, top: [{ type: 'frame', pad: 2 }] }),
    inner('speaker', [53, 102], [11, 30, 4], { name: 'Speaker', label: false, top: lines(8, 2.5, 8.5, 4, 3.1) }),
    { id: 'screen', name: 'Display', at: [0, 0, 7], size: [W, D, 1], r: 11, line: 'strong', lift: 84, top: [
      { type: 'frame', pad: 3, r: 8, fill: 'page' }, { type: 'rect', at: [28, 8], size: [16, 4.5], r: 2.2, color: 'edge' },
      { type: 'rect', at: [25, 139], size: [22, 1.6], r: 0.8, color: 'edge' } ] },
    { id: 'volume', of: 'frame', at: [W, 38, 3], size: [0.8, 18, 2.4], line: 'soft', lift: 28 }, { id: 'power', of: 'frame', at: [W, 62, 3], size: [0.8, 11, 2.4], line: 'soft', lift: 28 },
  ],
  dims: [{ part: 'back', axis: 'x', fact: 'width' }, { part: 'back', axis: 'y', fact: 'length' }],
});
