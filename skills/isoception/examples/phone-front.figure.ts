// The phone, closed, with a plain screen and a port to plug into. `space` lets you draw on it and beside it: references/scene.md.
import { defineFigure, type Mark } from './define-figure';
import phone from './phone.figure';

const hole = (x: number): Mark => ({ type: 'dot', at: [x, 3], r: 0.7, color: 'edge' });

export default defineFigure({
  ...phone,
  name: 'Phone, front',
  brief: { view: 'closed', labels: 'none', motion: 'none', about: 'what goes on its screen' },
  space: true,
  parts: phone.parts.map((p) => (p.id === 'frame'
    ? { ...p, front: [{ type: 'rect', at: [31.5, 1.5], size: [9, 3], r: 1.5, color: 'hole' } as Mark, ...[14, 17, 20, 23, 49, 52, 55, 58].map(hole)] }
    : p)),
});
