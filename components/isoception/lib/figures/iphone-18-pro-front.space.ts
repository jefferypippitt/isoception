// Where things are on this figure, for drawing on it and beside it. All in millimetres, from the same corner as the
// parts: x runs right and down, y runs left and down, z is up. Written with the figure, so draw that again and this follows.
const [X0, Y0, K, HALF, UP] = [516.3267, 39.7088, 3.4884, 2.014, 4.0281];

export type Point = [x: number, y: number];

/** A place in space, in the figure's own pixels. */
export const point = (x: number, y: number, z = 0): Point => [X0 + K * (x - y), Y0 + HALF * (x + y) - UP * z];
/** The same, as text for a path: `M${at(0, 0, 8)}L${at(20, 0, 8)}`. */
export const at = (x: number, y: number, z = 0) => point(x, y, z).map((n) => n.toFixed(2)).join(" ");

const matrix = (a: number, b: number, c: number, d: number, from: Point) => `matrix(${[a, b, c, d, ...from].map((n) => n.toFixed(4)).join(" ")})`;
/** For `transform`: a flat drawing laid on a level face, such as a screen. Its 0, 0 is x 0, y 0. */
export const onTop = (z: number) => matrix(K, HALF, -K, HALF, point(0, 0, z));
/** Standing on the face at the front left. Its 0, 0 is the top left as you see it. */
export const onFront = (y: number, z: number) => matrix(K, HALF, 0, UP, point(0, y, z));
/** Standing on the face at the front right. Its 0, 0 is the top of the near corner, and it runs away from you. */
export const onSide = (x: number, y: number, z: number) => matrix(K, -HALF, 0, UP, point(x, y, z));
/** How far a move in millimetres is in pixels, for `transform: translate(…)`. */
export const move = (x: number, y: number, z = 0) => `translate(${(K * (x - y)).toFixed(2)}px,${(HALF * (x + y) - UP * z).toFixed(2)}px)`;

const line = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`;
// a rounded rectangle about 0, 0
const rounded = (w: number, h: number, r: number) =>
  Array.from({ length: 64 }, (_, i): Point => {
    const a = ((i + 0.5) / 64) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    return [Math.sign(c) * (w / 2 - r) + c * r, Math.sign(s) * (h / 2 - r) + s * r];
  });
// the line around a set of points
function around(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (from: Point[]) => {
    const out: Point[] = [];
    for (const p of from) {
      while (out.length > 1) {
        const a = out[out.length - 2], b = out[out.length - 1];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

/** The two paths of a solid: `all` is its whole outline, `face` is the side turned to us. Fill `all`, then draw `face` over it. */
export type Shape = { all: string; face: string };
const solid = (ring: (end: number) => Point[], far: number, near: number): Shape => ({ all: line(around([...ring(far), ...ring(near)])), face: line(ring(near)) });

/** A box standing on z, w by d about its middle, with corners of r. `face` is its top. */
export const box = (x: number, y: number, [w, d]: [w: number, d: number], [from, to]: [from: number, to: number], r = 0) =>
  solid((z) => rounded(w, d, r).map(([a, b]) => point(x + a, y + b, z)), from, to);
/** A bar along y, such as a plug going into a port at the front left. x and z are its middle. */
export const barY = (x: number, z: number, [w, h]: [w: number, h: number], [from, to]: [from: number, to: number], r = 0) =>
  solid((y) => rounded(w, h, r).map(([a, b]) => point(x + a, y, z + b)), from, to);
/** A bar along x, going into a port at the front right. y and z are its middle. */
export const barX = (y: number, z: number, [d, h]: [d: number, h: number], [from, to]: [from: number, to: number], r = 0) =>
  solid((x) => rounded(d, h, r).map(([a, b]) => point(x, y + a, z + b)), from, to);
