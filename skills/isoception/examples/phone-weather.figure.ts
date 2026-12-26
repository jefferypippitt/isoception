// The phone, closed, with a weather widget that runs on its screen. Only marks move, so it needs no JavaScript.
import { defineFigure, type Mark } from './define-figure';
import phone from './phone.figure';

const [X, Y] = [10, 20]; // where the widget sits on the display
const cloud = 'M6 14a5 5 0 0 1 .6-9.9A7 7 0 0 1 20 5.5 4.3 4.3 0 0 1 19.5 14Z';
const rays = Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4, at = (r: number) => `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`; return `M${at(5.6)}L${at(7.4)}`; }).join('');

const weather: Mark[] = [
  { type: 'rect', at: [X, Y], size: [52, 34], r: 5, color: 'front' },
  // the sun turns, once a loop
  { type: 'path', at: [X + 38, Y + 11], d: rays, outline: true, color: 'accent', linear: true, keys: [[0, { turn: 0 }], [1, { turn: 360 }]] },
  { type: 'dot', at: [X + 38, Y + 11], r: 3.8, color: 'accent' },
  // it rains, and stops
  ...[0, 1, 2, 3].map((i): Mark => ({ type: 'line', points: [[X + 27 + i * 3.5, Y + 24], [X + 26 + i * 3.5, Y + 27]], color: 'accent', delay: i * 0.03, linear: true, keys: [[0, {}], [0.12, { x: -1.2, y: 3.6, o: 0 }], [0.13, { o: 0 }], [0.2, {}], [0.32, { x: -1.2, y: 3.6, o: 0 }], [0.33, { o: 0 }], [0.9, { o: 0 }], [1, {}]] })),
  // the cloud drifts a little further off the sun, and back
  { type: 'path', at: [X + 22, Y + 11], d: cloud, scale: 0.8, color: 'page', keys: [[0, {}], [0.35, {}], [0.5, { x: -3 }], [0.8, { x: -3 }], [0.95, {}], [1, {}]] },
  { type: 'path', at: [X + 22, Y + 11], d: cloud, scale: 0.8, outline: true, color: 'edge', keys: [[0, {}], [0.35, {}], [0.5, { x: -3 }], [0.8, { x: -3 }], [0.95, {}], [1, {}]] },
  { type: 'text', text: '18°', at: [X + 4, Y + 13], fontSize: 9, bold: true },
  { type: 'skeleton', at: [X + 4, Y + 22], size: [15], rows: [1, 0.7], gap: 4.5, thick: 2, color: 'shade' },
];

export default defineFigure({
  ...phone,
  name: 'Phone with weather',
  brief: { view: 'closed', labels: 'none', motion: 'loop', about: 'the weather on its screen' },
  dims: [],
  parts: phone.parts.map((p) => (p.id === 'screen'
    ? { ...p, top: [...p.top!, ...weather] }
    : p)),
});
