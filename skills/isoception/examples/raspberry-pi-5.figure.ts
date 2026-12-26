// A real product, from its maker's mechanical drawing. x runs along the GPIO edge, y towards the HDMI ports.
import { defineFigure, type Fact, type Mark, type Solid } from './define-figure';

// `given`: read off a drawing that was handed over. Found it yourself? Then it's `official`, with its URL as `source`
const given = (value: number, name: string): Fact => ({ value, name, status: 'given', why: "on the maker's mechanical drawing, RP-008347-DS-1" });
const T = 1.4, on = (x: number, y: number): [number, number, number] => [x, y, T];
const dots = (n: number, step: number, at: [number, number], r: number, color: Mark['color']) => Array.from({ length: n }, (_, i): Mark => ({ type: 'dot', at: [at[0] + i * step, at[1]], r, color }));
const chip = <Id extends string>(id: Id, x: number, y: number, w: number, d: number, h: number, more: Partial<Omit<Solid<string, 'usb'>, 'id'>> = {}): Solid<Id, 'usb'> => ({ at: on(x, y), size: [w, d, h], line: 'soft', top: [{ type: 'frame', pad: 1.2, r: 0.4 }, { type: 'dot', at: [2.4, 2.4], r: 0.5, color: 'edge' }], ...more, id });
const hole = ([x, y]: number[]): Mark[] => [{ type: 'dot', at: [x, y], r: 3, color: 'shade' }, { type: 'dot', at: [x, y], r: 1.35, color: 'hole' }];
const socket = (y: number): Mark => ({ type: 'rect', at: [1.2, y], size: [11.6, 4.6], r: 0.4, color: 'hole' });
const usb = <Id extends string>(id: Id, y: number, more: Partial<Omit<Solid<string, 'usb'>, 'id'>> = {}): Solid<Id, 'usb'> => ({ at: on(71, y - 7), size: [17, 14, 15.6], line: 'strong', top: [{ type: 'frame', pad: 1.6, r: 0.6 }, { type: 'line', points: [[3, 7], [14, 7]], color: 'line' }], side: [socket(2), socket(9), ...[4, 11].map((q): Mark => ({ type: 'rect', at: [2.4, q], size: [9.2, 1.4], r: 0.2, color: 'shade' }))], ...more, id });
const hdmi = <Id extends string>(id: Id, x: number, more: Partial<Omit<Solid<string, 'usb'>, 'id'>> = {}): Solid<Id, 'usb'> => ({ at: on(x - 3.4, 49.5), size: [6.8, 8, 3.2], r: 0.5, line: 'soft', front: [{ type: 'rect', at: [0.9, 0.8], size: [5, 1.6], r: 0.5, color: 'hole' }], ...more, id });
const flex = <Id extends string>(id: Id, x: number, more: Partial<Omit<Solid<string, 'usb'>, 'id'>> = {}): Solid<Id, 'usb'> => ({ at: on(x, 39.8), size: [3, 15.2, 4.2], line: 'soft', top: [{ type: 'line', points: [[1, 1], [1, 14.2]], color: 'edge' }], ...more, id });

export default defineFigure({
  name: 'Raspberry Pi 5',
  brief: { view: 'closed', labels: 'both', motion: 'loop', about: 'which port is where' },
  accent: ['#5EA500', '#9AE600'],
  facts: {
    length: given(85, 'Board length'), width: given(56, 'Board width'), holes: given(58, 'Hole spacing'),
    board: { value: T, name: 'Board thickness', status: 'estimated', why: 'measured off the side view, which has no figure for it' },
    usb: { value: 15.6, name: 'USB stack height', status: 'estimated', why: 'measured off the side view' },
  },
  parts: [
    { id: 'board', name: 'Board', label: false, at: [0, 0, 0], size: [85, 56, T], r: 3, line: 'strong', facts: { x: 'length', y: 'width', z: 'board' }, top: [
      ...[[3.5, 3.5], [61.5, 3.5], [3.5, 52.5], [61.5, 52.5]].flatMap(hole),
      { type: 'path', d: 'M64 28.6L68.2 32.8L64 37L59.8 32.8Z', outline: true, color: 'edge' },
      ...[[15.5, 34.5], [18, 34.5], [15.5, 47], [17.6, 47], [19.7, 47], [44.5, 26], [44.5, 29], [44.5, 32], [22, 26], [22, 29]].map(([x, y]): Mark => ({ type: 'rect', at: [x, y], size: [1.3, 2], r: 0.2, color: 'shade' })),
      ...[30, 32, 34, 36].map((y): Mark => ({ type: 'line', points: [[47, y], [56, y]], color: 'line' })) ] },
    { id: 'gpio', name: 'GPIO header', label: 'right', at: on(7.1, 1), size: [50.8, 5, 2.5], line: 'soft', top: [...dots(20, 2.54, [1.27, 1.25], 0.55, 'edge'), ...dots(20, 2.54, [1.27, 3.75], 0.55, 'edge')] },
    chip('wifi', 7.1, 7.6, 10.6, 12.6, 1.6), chip('memory', 25.6, 12, 15, 10, 1.1),
    chip('processor', 24.4, 24.4, 17.6, 17.3, 2.4, { name: 'BCM2712', label: 'left', tone: 'accent', line: 'strong', top: [{ type: 'frame', pad: 2.4, r: 0.8 }, { type: 'dot', at: [3.8, 13.5], r: 0.6, color: 'accent' }] }),
    chip('rp1', 52.3, 15, 12, 12, 1.2), chip('power-chip', 7.9, 38, 6.1, 6, 1),
    { id: 'pcie', name: 'PCIe', label: 'left', at: on(1.3, 20.7), size: [3, 11.4, 2.6], line: 'soft', top: [{ type: 'line', points: [[1, 1], [1, 10.4]], color: 'edge' }] },
    { id: 'button', at: on(-0.8, 36.2), size: [2.8, 2.8, 1.8], line: 'soft' },
    { id: 'usb-c', name: 'USB-C power', label: 'left', at: on(6.7, 50), size: [9, 7.3, 3.2], r: 1, line: 'strong', front: [{ type: 'rect', at: [1, 0.8], size: [7, 1.6], r: 0.8, color: 'hole' }] },
    hdmi('hdmi-0', 25.8, { name: 'Micro HDMI × 2', label: 'left' }), { ...hdmi('hdmi-1', 39.2), of: 'hdmi-0' },
    flex('camera-0', 47), flex('camera-1', 53.2), { id: 'poe', at: on(59.4, 43.6), size: [4.8, 4.8, 4], line: 'soft', top: [1.3, 3.5].flatMap((y) => dots(2, 2.2, [1.3, y], 0.5, 'edge')) },
    { id: 'fan', at: on(65.2, 9), size: [3.4, 6.5, 4], line: 'soft' },
    usb('usb-a', 9, { name: 'USB × 4', facts: { z: 'usb' } }), { ...usb('usb-b', 26.9), of: 'usb-a' },
    { id: 'ethernet', name: 'Ethernet', at: on(66.6, 37.8), size: [21.4, 16, 13.5], line: 'strong', top: [{ type: 'frame', pad: 1.8, r: 0.6 }], side: [{ type: 'rect', at: [2.2, 2.4], size: [11.6, 8.8], r: 0.5, color: 'hole' }, { type: 'rect', at: [5.4, 10], size: [5.2, 2], r: 0.2, color: 'hole' }] },
  ],
  dims: [
    { part: 'board', axis: 'x', fact: 'length' }, { part: 'board', axis: 'x', from: 3.5, to: 61.5, fact: 'holes' },
    { part: 'board', axis: 'y', fact: 'width' },
  ],
});
