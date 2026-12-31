/**
 * From solids in millimetres to flat shapes, from the back to the front. Every solid becomes a surface of triangles, and the rest follows from that:
 * which of it faces you, where one goes into another, what is in front of what, and where something has to be drawn in two turns because it goes round something.
 */
import { place, type P2, type P3, type Solid } from '../templates/curve.ts';

/** A corner: its name, where it is, and which way is out there. Two triangles that meet have corners with the same name. */
type V = { k: string; p: P3; n: P3 };
type Tri = [V, V, V];
type Mesh = { v: P3[]; tris: [number, number, number][]; tag: (string | undefined)[]; group: number[]; groups: { normals: Map<number, P3>; tag?: string }[]; low: P3; high: P3; closed: boolean };
type Edge = { a: V; b: V; tri: number };
type Item = { /** It has no hollows, so none of it is behind the rest of it. */ plain?: boolean; /** Which solid it is of, and for a mark, which ones it lies on. */ of: number; mark?: Set<number>; at: number; part: number; name: string; fill?: string; line?: string; tris: Tri[]; edges: Edge[]; loops: V[][]; front?: Set<number>; after?: Item; raster?: Raster; open?: boolean };
type Raster = { x: number; y: number; w: number; h: number; d: Float32Array };
export type Camera = { eye(p: P3): P3; flat(p: P3): P2; depth(p: P3): number; /** straight across the page, for what is between two corners */ on(d: number): number; off(q: number): number };
/** One shape: lines that are closed or not, in mm on the page. */
export type Flat = { lines: { pts: P2[]; open: boolean }[]; fill?: string; line?: string };
export type Piece = { part: number; shapes: Flat[] };

const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a: P3, b: P3, k = 1): P3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: P3): P3 => { const s = Math.hypot(...a) || 1; return [a[0] / s, a[1] / s, a[2] / s]; }, mix = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export function camera({ yaw, pitch, far }: { yaw: number; pitch: number; far?: number | 'flat' }, reach: number): Camera {
  const [a, b] = [yaw, pitch].map((d) => (d * Math.PI) / 180), [sy, cy, sp, cp] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b)];
  const way: P3 = [sy * cp, sp, cy * cp], r = far === 'flat' ? 0 : far ?? 7 * reach, depth = (p: P3) => dot(p, way);
  const eye = add([0, 0, 0], way, r), right: P3 = [cy, 0, -sy], up = cross(way, right);
  return {
    eye: r ? (p) => sub(eye, p) : () => way, depth,
    flat: (p) => { const k = r ? r / (r - depth(p)) : 1; return [dot(p, right) * k, -dot(p, up) * k]; },
    on: r ? (d) => 1 / (r - d) : (d) => d, off: r ? (q) => r - 1 / q : (q) => q,
  };
}

// — surfaces —

/** Triangles for an outline that lies about flat, hollows and all. */
function fill(ring: number[], v: P3[]): [number, number, number][] {
  const list = ring.filter((q, i) => q !== ring[(i + 1) % ring.length]); if (list.length < 3) return [];
  let n: P3 = [0, 0, 0]; list.forEach((q, i) => { n = add(n, cross(v[q], v[list[(i + 1) % list.length]])); }); if (Math.hypot(...n) < 1e-9) return []; n = unit(n);
  const x = unit(cross(Math.abs(n[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0], n)), y = cross(n, x), at = new Map(list.map((q): [number, P2] => [q, [dot(v[q], x), dot(v[q], y)]]));
  const area = (a: number, b: number, c: number) => { const [p, q, r] = [at.get(a)!, at.get(b)!, at.get(c)!]; return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); };
  const out: [number, number, number][] = [], left = [...list], tiny = 1e-9;
  while (left.length > 3) {
    const m = left.length, i = left.findIndex((b, k) => { const a = left[(k + m - 1) % m], c = left[(k + 1) % m]; return area(a, b, c) > tiny && !left.some((q) => q !== a && q !== b && q !== c && area(a, b, q) >= -tiny && area(b, c, q) >= -tiny && area(c, a, q) >= -tiny); });
    if (i < 0) { left.splice(left.findIndex((b, k) => Math.abs(area(left[(k + m - 1) % m], b, left[(k + 1) % m])) <= tiny) + 1 || 1, 1); continue; }
    out.push([left[(i + m - 1) % m], left[i], left[(i + 1) % m]]); left.splice(i, 1);
  }
  if (area(left[0], left[1], left[2]) > tiny) out.push(left as [number, number, number]);
  return out;
}
/** A surface, and where it has edges: between two triangles that turn more than `crease` degrees, or have another color. */
function mesh(points: P3[], faces: { t: [number, number, number]; tag?: string }[], crease: number, closed = true): Mesh {
  const names = new Map<string, number>(), v: P3[] = [], at = points.map((p) => { const k = p.map((n) => Math.round(n * 1e4)).join(); let i = names.get(k); if (i === undefined) { i = v.length; names.set(k, i); v.push(p); } return i; });
  let kept = faces.map(({ t, tag }) => ({ t: t.map((i) => at[i]) as [number, number, number], tag })).filter(({ t: [a, b, c] }) => a !== b && b !== c && a !== c);
  const across = ([a, b, c]: [number, number, number]) => cross(sub(v[b], v[a]), sub(v[c], v[a]));
  kept = kept.filter(({ t }) => Math.hypot(...across(t)) > 1e-9);
  if (closed && kept.reduce((sum, { t: [a, b, c] }) => sum + dot(v[a], cross(v[b], v[c])), 0) < 0) kept = kept.map(({ t: [a, b, c], tag }) => ({ t: [a, c, b], tag }));
  const tris = kept.map((f) => f.t), tag = kept.map((f) => f.tag), big = tris.map(across), out = big.map(unit), beside = new Map<string, number[]>(), key = (a: number, b: number) => (a < b ? `${a},${b}` : `${b},${a}`);
  tris.forEach((t, i) => t.forEach((a, j) => { const k = key(a, t[(j + 1) % 3]), l = beside.get(k); if (l) l.push(i); else beside.set(k, [i]); }));
  const group = tris.map(() => -1), groups: Mesh['groups'] = [], least = Math.cos((crease * Math.PI) / 180);
  tris.forEach((_, first) => {
    if (group[first] >= 0) return; const g = groups.length, normals = new Map<number, P3>(), todo = [first]; group[first] = g; groups.push({ normals, tag: tag[first] });
    while (todo.length) { const i = todo.pop()!, t = tris[i]; for (const q of t) normals.set(q, add(normals.get(q) ?? [0, 0, 0], big[i])); t.forEach((a, j) => { for (const o of beside.get(key(a, t[(j + 1) % 3]))!) if (group[o] < 0 && tag[o] === tag[first] && dot(out[i], out[o]) >= least) { group[o] = g; todo.push(o); } }); }
    for (const [q, n] of normals) normals.set(q, unit(n));
  });
  const end = (f: (...n: number[]) => number) => [0, 1, 2].map((k) => v.reduce((m, p) => f(m, p[k]), v[0]?.[k] ?? 0)) as P3;
  return { v, tris, tag, group, groups, low: end(Math.min), high: end(Math.max), closed };
}
/** The solid with no hollows around some points. */
function around(points: P3[]): Mesh {
  const seen = new Set<string>(), size = Math.max(...[0, 1, 2].map((k) => points.reduce((m, p) => Math.max(m, p[k]), -Infinity) - points.reduce((m, p) => Math.min(m, p[k]), Infinity)));
  let seed = 1; const shake = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647 - 0.5) * size * 2e-6; };
  const real = points.filter((p) => { const k = p.map((n) => n.toFixed(4)).join(); return !seen.has(k) && seen.add(k); }), v = real.map((p): P3 => [p[0] + shake(), p[1] + shake(), p[2] + shake()]);
  const most = (f: (p: P3) => number) => v.reduce((best, p, i) => (f(p) > f(v[best]) ? i : best), 0);
  const a = most((p) => -p[0] - p[1] * 1e-3), b = most((p) => Math.hypot(...sub(p, v[a]))), c = most((p) => Math.hypot(...cross(sub(v[b], v[a]), sub(p, v[a])))), n0 = cross(sub(v[b], v[a]), sub(v[c], v[a])), d = most((p) => Math.abs(dot(n0, sub(p, v[a])))), mid = [a, b, c, d].reduce<P3>((m, i) => add(m, v[i], 0.25), [0, 0, 0]);
  type Face = { t: [number, number, number]; n: P3; d: number };
  const face = (x: number, y: number, z: number): Face => { let t: [number, number, number] = [x, y, z], n = unit(cross(sub(v[y], v[x]), sub(v[z], v[x]))); if (dot(n, sub(mid, v[x])) > 0) { t = [x, z, y]; n = [-n[0], -n[1], -n[2]]; } return { t, n, d: dot(n, v[x]) }; };
  let faces = [face(a, b, c), face(a, b, d), face(a, c, d), face(b, c, d)];
  v.forEach((p, i) => {
    if (i === a || i === b || i === c || i === d) return; const gone = faces.filter((f) => dot(f.n, p) > f.d + 1e-12); if (!gone.length) return;
    const sides = new Set(gone.flatMap(({ t }) => t.map((q, j) => `${q},${t[(j + 1) % 3]}`))), hit = new Set(gone);
    faces = faces.filter((f) => !hit.has(f)); for (const s of sides) { const [x, y] = s.split(',').map(Number); if (!sides.has(`${y},${x}`)) faces.push(face(x, y, i)); }
  });
  return mesh(real, faces.map(({ t }) => ({ t })), 24);
}
/** What a solid is made of, as a surface. A patch has none of its own. */
export function surface(s: Solid): Mesh | undefined {
  if (s.type === 'patch') return;
  if (s.type === 'hull') return around(s.points);
  let rings: P3[][], tags: (j: number) => string | undefined = () => undefined, loop = false, crease = 24, ends: string | undefined;
  if (s.type === 'skin') { rings = s.rings; loop = !!s.loop; crease = s.crease ?? 24; }
  else {
    // a strap: across its outside, down its edge, back along its inside, and up the other edge
    const { rows, axis, domed = 0, inside, rim } = s, widest = rows.reduce((m, r) => Math.max(m, r.half), 1e-9), cols = Array.from({ length: 25 }, (_, i) => i / 12 - 1); ends = 'rim'; crease = 60;
    rings = rows.map(({ at, out, half, outer, thick }) => { const on = (x: number, far: number) => place([[at[0] + out[0] * far, at[1] + out[1] * far]], x * half, axis)[0], dome = Math.min(domed, thick * 0.45), full = 1 - (1 - half / widest) ** 2.5; return [...cols.map((x) => on(x, outer - dome * (1 - (1 - Math.abs(x) ** 2.5) * full))), on(1, outer - thick), on(-1, outer - thick)]; });
    tags = (j) => (j < 24 ? undefined : j === 25 ? (inside ? 'inside' : undefined) : rim ? 'rim' : undefined); if (!rim) ends = undefined;
  }
  const n = rings[0].length, m = rings.length, points = rings.flat(), faces: { t: [number, number, number]; tag?: string }[] = [];
  for (let i = 0; i < (loop ? m : m - 1); i++) for (let j = 0; j < n; j++) { const [a, b, c, d] = [i * n + j, i * n + ((j + 1) % n), ((i + 1) % m) * n + ((j + 1) % n), ((i + 1) % m) * n + j], tag = tags(j); faces.push({ t: [a, b, c], tag }, { t: [a, c, d], tag }); }
  if (!loop) for (const i of [0, m - 1]) {
    // points that lie on each other are one, or the ends don't join up
    const first = new Map<string, number>(), ring = rings[i].map((p, j) => { const k = p.map((q) => Math.round(q * 1e4)).join(); if (!first.has(k)) first.set(k, i * n + j); return first.get(k)!; });
    if (first.size > 2) for (const [a, b, c] of fill(ring, points)) faces.push({ t: i ? [a, b, c] : [a, c, b], tag: ends });
  }
  return mesh(points, faces, crease);
}
/** Whether a place is inside of a solid. A line that grazes an edge can be wrong, so when two of them differ a third one decides. */
function insideOf(m: Mesh) {
  const [a, b, c] = [through(m, [0.9213, 0.2131, 0.3257]), through(m, [-0.2417, 0.8923, 0.3811]), through(m, [0.3119, -0.4173, 0.8536])];
  return (p: P3) => { if (p.some((n, k) => n < m.low[k] || n > m.high[k])) return false; const [x, y] = [a(p), b(p)]; return x === y ? x : c(p); };
}
/** How often a line goes through a surface: an odd number of times from inside. */
function through(m: Mesh, across: P3) {
  const X = unit(across), Z = unit(cross(X, [0.1171, 0.5517, -0.7839])), Y = cross(Z, X), to = (p: P3): P3 => [dot(p, X), dot(p, Y), dot(p, Z)], v = m.v.map(to), N = 48;
  const lo = [0, 1].map((k) => v.reduce((a, p) => Math.min(a, p[k]), Infinity)), hi = [0, 1].map((k) => v.reduce((a, p) => Math.max(a, p[k]), -Infinity)), cell = (n: number, k: number) => Math.max(0, Math.min(N - 1, Math.floor(((n - lo[k]) / (hi[k] - lo[k] || 1)) * N))), bins: number[][] = Array.from({ length: N * N }, () => []);
  m.tris.forEach((t, i) => { const xs = t.map((q) => v[q][0]), ys = t.map((q) => v[q][1]); for (let x = cell(Math.min(...xs), 0); x <= cell(Math.max(...xs), 0); x++) for (let y = cell(Math.min(...ys), 1); y <= cell(Math.max(...ys), 1); y++) bins[y * N + x].push(i); });
  return (place3: P3) => {
    const [x, y, z] = to(place3); let odd = false;
    for (const i of bins[cell(y, 1) * N + cell(x, 0)]) { const [a, b, c] = m.tris[i].map((q) => v[q]), w = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), s = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / w, t = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / w; if (s >= 0 && t >= 0 && s + t <= 1 && s * a[2] + t * b[2] + (1 - s - t) * c[2] > z) odd = !odd; }
    return odd;
  };
}

// — what is left of a surface —

/** Only the part of the triangles where `value` is above 0. `cut` finds where it changes between two corners. */
function keep(tris: Tri[], tag: string, value: (v: V) => number, cut: (a: V, b: V) => number): Tri[] {
  const known = new Map<string, number>(), made = new Map<string, V>(), of = (v: V) => { let n = known.get(v.k); if (n === undefined) known.set(v.k, (n = value(v) || 1e-12)); return n; };
  const between = (p: V, q: V) => { const [a, b] = p.k < q.k ? [p, q] : [q, p], k = `${tag}(${a.k}|${b.k})`; let v = made.get(k); if (!v) { const t = cut(a, b); made.set(k, (v = { k, p: mix(a.p, b.p, t), n: unit(mix(a.n, b.n, t)) })); } return v; };
  return tris.flatMap((t): Tri[] => {
    const yes = t.map((v) => of(v) > 0); if (yes.every(Boolean)) return [t]; if (!yes.some(Boolean)) return [];
    const out: V[] = []; t.forEach((v, i) => { const w = t[(i + 1) % 3]; if (yes[i]) out.push(v); if (yes[i] !== yes[(i + 1) % 3]) out.push(between(v, w)); });
    return out.slice(2).map((v, i): Tri => [out[0], out[i + 1], v]);
  });
}
/** The sides that belong to one triangle alone: its outline, its creases and its hollows. */
function edgesOf(tris: Tri[]): Edge[] {
  const all = new Map<string, Edge>(); tris.forEach((t, tri) => t.forEach((a, i) => { const b = t[(i + 1) % 3]; all.set(`${a.k}>${b.k}`, { a, b, tri }); }));
  return [...all.values()].filter(({ a, b }) => !all.has(`${b.k}>${a.k}`));
}
/** Sides joined up into lines. */
function join(edges: Edge[]): V[][] {
  const from = new Map<string, Edge[]>(), into = new Map<string, number>(), used = new Set<Edge>(), out: V[][] = [];
  for (const e of edges) { const l = from.get(e.a.k); if (l) l.push(e); else from.set(e.a.k, [e]); into.set(e.b.k, (into.get(e.b.k) ?? 0) + 1); }
  // the ones that start somewhere first, and what is left goes round
  for (const start of [...edges.filter((e) => !into.has(e.a.k)), ...edges]) { if (used.has(start)) continue; const line = [start.a]; let e: Edge | undefined = start; while (e) { used.add(e); line.push(e.b); e = from.get(e.b.k)?.find((q) => !used.has(q)); } out.push(line); }
  return out;
}
/** Cuts every side that is longer than `most` in two, until there is none. */
function finer(tris: Tri[], most: number): Tri[] {
  let now = tris; const mids = new Map<string, V>(), mid = (p: V, q: V) => { const [a, b] = p.k < q.k ? [p, q] : [q, p], k = `(${a.k}~${b.k})`; let v = mids.get(k); if (!v) mids.set(k, (v = { k, p: mix(a.p, b.p, 0.5), n: unit(mix(a.n, b.n, 0.5)) })); return v; }, long = (a: V, b: V) => Math.hypot(...sub(a.p, b.p)) > most;
  for (let i = 0; i < 12 && now.length < 60000; i++) {
    let cut = false;
    now = now.flatMap((t): Tri[] => {
      const which = t.map((v, k) => long(v, t[(k + 1) % 3])), n = which.filter(Boolean).length; if (!n) return [t]; cut = true;
      // turned so that the side that is alone in being cut, or in being whole, comes first
      const k = n === 1 ? which.indexOf(true) : n === 2 ? which.indexOf(false) : 0, [a, b, c] = [t[k], t[(k + 1) % 3], t[(k + 2) % 3]];
      if (n === 1) { const m = mid(a, b); return [[a, m, c], [m, b, c]]; }
      const [y, z] = [mid(b, c), mid(c, a)]; if (n === 2) return [[a, b, y], [a, y, z], [z, y, c]]; const x = mid(a, b); return [[a, x, z], [x, b, y], [z, y, c], [x, y, z]];
    });
    if (!cut) break;
  }
  return now;
}
/** Where a line from a place along `way` first meets a surface. */
function hit(m: Mesh, from: P3, way: P3): { p: P3; n: P3; far: number } | undefined {
  let best = Infinity, found: { p: P3; n: P3; far: number } | undefined;
  m.tris.forEach((t, i) => {
    const [a, b, c] = t.map((q) => m.v[q]), e = sub(b, a), f = sub(c, a), h = cross(way, f), w = dot(e, h); if (Math.abs(w) < 1e-12) return;
    const s = sub(from, a), u = dot(s, h) / w, q = cross(s, e), r = dot(way, q) / w, far = dot(f, q) / w; if (u < -1e-6 || r < -1e-6 || u + r > 1 + 1e-6 || far >= best || far < -1e-6) return;
    const { normals } = m.groups[m.group[i]]; best = far; found = { far, p: add(from, way, far), n: unit(add(add(add([0, 0, 0], normals.get(t[0])!, 1 - u - r), normals.get(t[1])!, u), normals.get(t[2])!, r)) };
  });
  return found;
}

// — the page —

/** Everything on the page, from the back to the front. `K` is how many pixels a millimetre gets, to look at it with. */
export function paint(parts: { name: string; solids: Solid[] }[], cam: Camera, size: number): { pieces: Piece[]; issues: string[]; nearest(p: P3): number; wrong(): { share: number; lines: number; names: string[] } } {
  const issues: string[] = [], thin = size * 0.0015, items: Item[] = [];
  const solids = parts.flatMap((p, part) => p.solids.map((s, i) => ({ s, part, name: `${p.name}[${i}]`, m: surface(s) }))), tests = solids.map(({ m }) => (m?.closed ? insideOf(m) : undefined));
  const facing = (v: V) => dot(v.n, cam.eye(v.p)), turn = (a: V, b: V) => { const [x, y] = [facing(a), facing(b)]; return x === y ? 0.5 : Math.min(1, Math.max(0, x / (x - y))); };
  const push = (it: Omit<Item, 'at' | 'loops' | 'edges'> & { edges?: Edge[] }) => { const edges = it.edges ?? edgesOf(it.tris); if (it.tris.length || edges.length) items.push({ ...it, at: items.length, edges, loops: it.open ? [] : join(edges) }); };
  solids.forEach(({ s, part, name, m }, me) => {
    if (s.type === 'patch') {
      const own = solids.map((o, i) => ({ m: o.m!, i, part: o.part })).filter((o) => o.m && o.part === part), before = own.filter((o) => o.i < me), below = !s.onto ? [] : before.length ? before : solids.map((o, i) => ({ m: o.m!, i })).filter((o) => o.m), mark = new Set(s.onto ? [] : own.map((o) => o.i));
      if (s.faces && dot(s.faces, cam.eye(s.points[0])) <= 0) return;
      const n = s.faces ?? [0, 0, 1], corner = (p: P3, i: number): V => ({ k: `p${me}.${i}`, p, n }), { fill: color, line } = s;
      let lost = false; const lay = (v: V): V => { if (!s.onto) return v; const at = below.flatMap((b) => { const h = hit(b.m, v.p, unit(s.onto!)); return h ? [{ ...h, i: b.i }] : []; }).sort((a, b) => a.far - b.far)[0]; if (!at) { lost = true; return v; } mark.add(at.i); return { ...v, p: at.p, n: at.n }; };
      if (s.onto && !below.length) { issues.push(`${name}: there is no solid to lay it on`); return; }
      if (s.open) {
        let line3 = s.points.map(corner); if (s.onto) line3 = s.points.flatMap((p, i) => (i ? Array.from({ length: 40 }, (_, k) => mix(s.points[i - 1], p, (k + 1) / 40)) : [p])).map(corner).map(lay);
        push({ plain: true, mark, of: me, part, name, line, tris: [], open: true, edges: line3.slice(1).flatMap((b, i) => { const a = line3[i], [x, y] = s.onto ? [facing(a), facing(b)] : [1, 1]; if (x <= 0 && y <= 0) return []; const t = turn(a, b), c = { k: `${a.k}|`, p: mix(a.p, b.p, t), n: a.n }; return [{ a: x > 0 ? a : c, b: y > 0 ? b : c, tri: -1 }]; }) });
      } else {
        const v = s.points.map(corner), keys = new Map<string, number>(), ring = s.points.map((p, i) => { const k = p.map((q) => Math.round(q * 1e4)).join(); if (!keys.has(k)) keys.set(k, i); return keys.get(k)!; });
        let tris = fill(ring, s.points).map((t) => t.map((i) => v[i]) as Tri); if (s.onto) { const laid = new Map<string, V>(); tris = keep(finer(tris, size / 40).map((t) => t.map((q) => { let r = laid.get(q.k); if (!r) laid.set(q.k, (r = lay(q))); return r; }) as Tri), 'f', facing, turn); }
        // seen from its back it goes round the other way
        push({ plain: true, mark, of: me, part, name, fill: color, line, tris });
      }
      if (lost) issues.push(`${name}: part of it is laid next to what it should be on`);
      return;
    }
    if (!m) return;
    const near = solids.map((o, i) => ({ ...o, i })).filter(({ m: o, i }) => i !== me && o?.closed && o.low.every((n, k) => n <= m.high[k] && o.high[k] >= m.low[k]));
    const joined: Tri[] = [];
    m.groups.forEach(({ normals, tag }, g) => {
      let tris: Tri[] = []; m.tris.forEach((t, i) => { if (m.group[i] === g) tris.push(t.map((q): V => ({ k: `${me}.${q}`, p: m.v[q], n: normals.get(q)! })) as Tri); });
      if (s.type !== 'hull') tris = finer(tris, size / 24);
      // with no hollows, the sides that face you are all there is to it
      tris = s.type === 'hull' ? tris.filter(([a, b, c]) => dot(cross(sub(b.p, a.p), sub(c.p, a.p)), cam.eye(a.p)) > 0) : keep(tris, `g${g}`, facing, turn);
      // what is inside another solid can't be seen, and where it goes in there is a line. Two that only touch are both left whole
      for (const { i } of near) { const inside = tests[i]!, out = (v: V) => (inside(add(v.p, v.n, thin)) ? -1 : 1); tris = keep(tris, `i${i}`, out, (a, b) => { let [x, y] = [0, 1]; const first = out(a); for (let k = 0; k < 9; k++) { const t = (x + y) / 2; if (out({ k: '', p: mix(a.p, b.p, t), n: unit(mix(a.n, b.n, t)) }) === first) x = t; else y = t; } return (x + y) / 2; }); }
      if (!tris.length) return; if (s.type === 'hull') { joined.push(...tris); return; }
      let color: string | undefined; const { line } = s;
      if (s.type === 'strip') color = tag === 'rim' ? s.rim : tag === 'inside' ? s.inside : s.fill;
      else if (s.type === 'skin' && Array.isArray(s.fill)) { const n = unit(tris.reduce<P3>((sum, t) => add(sum, cross(sub(t[1].p, t[0].p), sub(t[2].p, t[0].p))), [0, 0, 0])); color = s.fill[n[1] > 0.75 ? 0 : Math.abs(n[2]) >= Math.abs(n[0]) ? 1 : 2]; }
      else color = s.fill as string | undefined;
      push({ of: me, part, name, fill: color, line, tris });
    });
    if (joined.length) push({ plain: true, of: me, part, name, fill: s.fill as string | undefined, line: s.line, tris: joined });
  });
  if (!items.length) return { pieces: [], issues: [...issues, 'nothing in it can be seen from here'], nearest: () => -Infinity, wrong: () => ({ share: 0, lines: 0, names: [] }) };

  // a picture of how near each one is, to compare them with
  const ends = items.flatMap((it) => it.edges.flatMap((e) => [cam.flat(e.a.p), cam.flat(e.b.p)])), least = (k: 0 | 1) => ends.reduce((m, p) => Math.min(m, p[k]), Infinity), most = (k: 0 | 1) => ends.reduce((m, p) => Math.max(m, p[k]), -Infinity), [x0, y0] = [least(0), least(1)], K = 620 / Math.max(most(0) - x0, most(1) - y0, 1e-6), page = (p: P3): P2 => { const [x, y] = cam.flat(p); return [(x - x0) * K + 4, (y - y0) * K + 4]; }, W = 630;
  const raster = (it: Item, only?: (tri: number) => boolean): Raster => {
    const pts = [...it.tris.flat(), ...it.edges.flatMap((e) => [e.a, e.b])].map((v) => page(v.p)), x = Math.max(0, Math.floor(pts.reduce((m, p) => Math.min(m, p[0]), W))), y = Math.max(0, Math.floor(pts.reduce((m, p) => Math.min(m, p[1]), W))), w = Math.min(W, Math.ceil(pts.reduce((m, p) => Math.max(m, p[0]), 0)) + 1) - x, h = Math.min(W, Math.ceil(pts.reduce((m, p) => Math.max(m, p[1]), 0)) + 1) - y, d = new Float32Array(Math.max(0, w * h)).fill(-Infinity);
    it.tris.forEach((t, i) => {
      if (only && !only(i)) return; const [a, b, c] = t.map((v) => page(v.p)), q = t.map((v) => cam.on(cam.depth(v.p))), area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(area) < 1e-9) return;
      for (let py = Math.max(y, Math.floor(Math.min(a[1], b[1], c[1]))); py <= Math.min(y + h - 1, Math.max(a[1], b[1], c[1])); py++) for (let px = Math.max(x, Math.floor(Math.min(a[0], b[0], c[0]))); px <= Math.min(x + w - 1, Math.max(a[0], b[0], c[0])); px++) {
        const [cx, cy] = [px + 0.5, py + 0.5], s = ((b[0] - cx) * (c[1] - cy) - (b[1] - cy) * (c[0] - cx)) / area, r = ((c[0] - cx) * (a[1] - cy) - (c[1] - cy) * (a[0] - cx)) / area; if (s < -1e-6 || r < -1e-6 || s + r > 1 + 1e-6) continue;
        const near = cam.off(s * q[0] + r * q[1] + (1 - s - r) * q[2]), k = (py - y) * w + px - x; if (near > d[k]) d[k] = near;
      }
    });
    // a line has no inside, so it counts where it runs
    if (it.open) for (const { a, b } of it.edges) { const [p, q] = [page(a.p), page(b.p)], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1])) + 1; for (let i = 0; i <= n; i++) { const t = i / n, px = Math.floor(p[0] + (q[0] - p[0]) * t) - x, py = Math.floor(p[1] + (q[1] - p[1]) * t) - y; if (px >= 0 && py >= 0 && px < w && py < h) d[py * w + px] = Math.max(d[py * w + px], cam.depth(mix(a.p, b.p, t))); } }
    return { x, y, w, h, d };
  };
  // specks, where something only just faces you
  for (const it of items) if (!it.open) {
    const speck = new Set(it.loops.filter((l) => { const p = l.map((v) => page(v.p)); return Math.abs(p.reduce((sum, [x, y], i) => { const [X, Y] = p[(i + 1) % p.length]; return sum + x * Y - X * y; }, 0)) < 6 && p.every(([x, y]) => Math.hypot(x - p[0][0], y - p[0][1]) < 14); }));
    if (speck.size) { const gone = new Set([...speck].flatMap((l) => l.slice(1).map((v, i) => `${l[i].k}>${v.k}`))); it.loops = it.loops.filter((l) => !speck.has(l)); it.edges = it.edges.filter((e) => !gone.has(`${e.a.k}>${e.b.k}`)); }
  }
  for (const it of [...items]) if (!it.open && !it.loops.length) items.splice(items.indexOf(it), 1);
  for (const it of items) it.raster = raster(it);
  const top = new Float32Array(W * W).fill(-Infinity); for (const { raster: r } of items) for (let j = 0; j < r!.h; j++) for (let i = 0; i < r!.w; i++) { const n = r!.d[j * r!.w + i], k = (r!.y + j) * W + r!.x + i; if (n > top[k]) top[k] = n; }
  for (const it of [...items]) { const r = it.raster!; let any = false; for (let j = 0; j < r.h && !any; j++) for (let i = 0; i < r.w; i++) { const d = r.d[j * r.w + i]; if (d !== -Infinity && d >= top[(r.y + j) * W + r.x + i] - (it.mark ? 3 : 1) * thin) { any = true; break; } } if (!any) items.splice(items.indexOf(it), 1); }
  /** The triangles of one, to look up by where they are on the page. */
  type Sheet = (x: number, y: number) => { near: number; deep: number; in: boolean }[];
  const sheets = new WeakMap<Tri[], Sheet>(), sheet = (list: Tri[]): Sheet => {
    const before = sheets.get(list); if (before) return before;
    const N = 60, bins = new Map<number, number[]>(), cell = (n: number) => Math.floor((n / W) * N), tris = list.map((t) => { const d = t.map((v) => cam.depth(v.p)); return { p: t.map((v) => page(v.p)), q: d.map(cam.on), deep: Math.max(...d) - Math.min(...d) }; });
    tris.forEach(({ p }, i) => { const xs = p.map((r) => r[0]), ys = p.map((r) => r[1]); for (let x = cell(Math.min(...xs)); x <= cell(Math.max(...xs)); x++) for (let y = cell(Math.min(...ys)); y <= cell(Math.max(...ys)); y++) { const l = bins.get(y * N + x); if (l) l.push(i); else bins.set(y * N + x, [i]); } });
    const at: Sheet = (x, y) => (bins.get(cell(y) * N + cell(x)) ?? []).flatMap((i) => { const { p: [p, q, r], q: w, deep } = tris[i], area = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); if (Math.abs(area) < 1e-9) return []; const s = ((q[0] - x) * (r[1] - y) - (q[1] - y) * (r[0] - x)) / area, t = ((r[0] - x) * (p[1] - y) - (r[1] - y) * (p[0] - x)) / area; return s < -1e-6 || t < -1e-6 || s + t > 1 + 1e-6 ? [] : [{ near: cam.off(s * w[0] + t * w[1] + (1 - s - t) * w[2]), deep, in: s > 0.01 && t > 0.01 && s + t < 0.99 }]; });
    sheets.set(list, at); return at;
  };
  /** A mark is on top of what it lies on, even where that bulges a little. */
  const lift = (a: Item, b: Item) => (a.mark?.has(b.of) ? 2 * thin : b.mark?.has(a.of) ? -2 * thin : 0);
  /** How much of `a` is in front of `b`, and of `b` in front of `a`, where one of them is what you see. */
  const compare = (a: Item, b: Item): [number, number, number, number, number] => {
    const [p, q] = [a.raster!, b.raster!], x = Math.max(p.x, q.x), y = Math.max(p.y, q.y), X = Math.min(p.x + p.w, q.x + q.w), Y = Math.min(p.y + p.h, q.y + q.h), wide = Math.max(0, X - x), row = new Int8Array(wide + 1), thinOnes = a.open || b.open, up2 = lift(a, b); let [f, g, same, f1, g1] = [0, 0, 0, 0, 0];
    // only what is two pixels wide: an edge that is a hair off isn't in front of anything
    for (let j = y; j < Y; j++) { let last = 0, corner = 0; for (let i = x; i < X; i++) { const m = p.d[(j - p.y) * p.w + i - p.x] + up2, n = q.d[(j - q.y) * q.w + i - q.x], k = i - x + 1, is = m === -Infinity || n === -Infinity || Math.max(m, n) < top[j * W + i] - (a.mark || b.mark ? 3 : 1) * thin ? 0 : m > n + thin ? 1 : n > m + thin ? 2 : 3, up = row[k]; if (is === 1) f1++; else if (is === 2) g1++; if (is === 3) same++; else if (is && (thinOnes || (last === is && up === is && corner === is))) { if (is === 1) f++; else g++; } else if (is) same++; corner = up; last = is; row[k] = is; } }
    return [f, g, same, f1, g1];
  };
  /** Draws the part of `a` that is in front of `b` a second time, over it: cut where one goes through the other. */
  const split = (a: Item, b: Item): Item | undefined => {
    if (a.open || !a.tris.length || b.open) return; const fine = finer(a.tris, 14 / K), at = sheet(b.tris), higher = lift(b, a);
    // a place right between two triangles can miss both, so it looks beside it too
    const over = (p: P3) => { const [x, y] = page(p); let l = at(x, y); for (const [u, v] of [[0.2, 0.1], [-0.1, 0.2], [-0.2, -0.1], [0.1, -0.2]]) { if (l.length) break; l = at(x + u, y + v); } return l.length ? cam.depth(p) - l.reduce((m, h) => Math.max(m, h.near), -Infinity) - higher : undefined; };
    const seen = new Map<string, number | undefined>(), look = (v: V) => { if (!seen.has(v.k)) seen.set(v.k, over(v.p)); return seen.get(v.k); }, front = new Set<number>(), same = fine.length === a.tris.length;
    fine.forEach((t, i) => { if (same && a.front?.has(i)) return; if (t.some((v) => (look(v) ?? 0) > thin) || (over(mix(mix(t[0].p, t[1].p, 0.5), t[2].p, 1 / 3)) ?? 0) > thin) front.add(i); });
    if (!front.size) return;
    // and the ones beside those, or the edge of `b` shows between two of them
    const beside = new Set([...front].flatMap((i) => fine[i].map((v) => v.k))); fine.forEach((t, i) => { if (!front.has(i) && t.some((v) => beside.has(v.k)) && t.every((v) => (look(v) ?? 1) >= 0)) front.add(i); });
    const value = (p: P3) => over(p) ?? 1, part = keep(fine.filter((_, i) => front.has(i)), `s${b.at}`, (v) => look(v) ?? 1, (p, q) => { let [x, y] = [0, 1]; const first = value(p.p) >= 0; for (let k = 0; k < 10; k++) { const t = (x + y) / 2; if (value(mix(p.p, q.p, t)) >= 0 === first) x = t; else y = t; } return (x + y) / 2; });
    if (!part.length || (front.size === fine.length && part.length === fine.length)) return;
    // its own outline has a line, and where it was cut has none
    const edges = edgesOf(fine), own = new Set(edges.map((e) => `${e.a.k}>${e.b.k}`)), from = (k: string) => { const m = k.startsWith(`s${b.at}(`) ? k.slice(`s${b.at}(`.length, -1) : ''; if (!m) return [k]; let deep = 0; for (let i = 0; i < m.length; i++) { if (m[i] === '(') deep++; else if (m[i] === ')') deep--; else if (m[i] === '|' && !deep) return [m.slice(0, i), m.slice(i + 1)]; } return [k]; };
    const real = (e: Edge) => { const ends = [...new Set([...from(e.a.k), ...from(e.b.k)])]; return ends.length === 2 && (own.has(ends.join('>')) || own.has([...ends].reverse().join('>'))); }, border = edgesOf(part);
    const next: Item = { ...a, at: a.at + 0.001 * items.length, tris: part, edges: border.filter(real), loops: join(border), front: undefined, after: a }; next.raster = raster(next);
    a.tris = fine; a.edges = edges; a.front = new Set([...(same ? a.front ?? [] : []), ...front]); a.raster = raster(a, (i) => !a.front!.has(i)); return next;
  };
  const under = new Map<Item, Set<Item>>(), few = (n: number, m: number) => n <= Math.max(5, m * 0.01), weight = new Map<string, number>();
  const relate = (a: Item, b: Item, tries = 0): void => {
    under.get(a)!.delete(b); under.get(b)!.delete(a); if (a.after === b) { under.get(a)!.add(b); return; } if (b.after === a) { under.get(b)!.add(a); return; }
    const [f, g, same, f1, g1] = compare(a, b); if (f + g + same === 0) return;
    if (!few(f, g) && !few(g, f) && tries < 2) { for (const [x, y] of a.tris.length >= b.tris.length ? [[a, b], [b, a]] : [[b, a], [a, b]]) { const over = split(x, y); if (over) { items.push(over); under.set(over, new Set()); for (const o of items) if (o !== over) relate(over, o, tries + 1); for (const o of items) if (o !== x && o !== over && o !== y) relate(x, o, tries + 1); relate(a, b, tries + 1); return; } } if (a.name !== b.name) issues.push(`${a.name} and ${b.name} are each partly in front of the other`); }
    const [p, q] = f + g > Math.max(3, same * 0.02) ? [f, g] : f1 + g1 > (same - f1 - g1) * 0.3 ? [f1, g1] : [0, 0], front = p === q ? a.at > b.at : p > q; weight.set(`${a.at}|${b.at}`, f + g); under.get(front ? a : b)!.add(front ? b : a);
  };
  for (const it of items) under.set(it, new Set());
  { const all = [...items]; all.forEach((a, i) => { for (const b of all.slice(i + 1)) relate(a, b); }); }

  // what has nothing left under it can be drawn. A part stays together for as long as it can
  const left = new Set(items), order: Item[] = []; let now = -1, cuts = 0;
  const free = (it: Item) => [...under.get(it)!].every((o) => !left.has(o)), whole = (part: number) => [...left].filter((o) => o.part === part).every((o) => [...under.get(o)!].every((u) => !left.has(u) || u.part === part));
  while (left.size) {
    const can = [...left].filter(free).sort((a, b) => a.at - b.at); let next = can.find((o) => o.part === now) ?? can.find((o) => whole(o.part)) ?? can[0];
    if (!next) {
      // three that lie over each other in a ring: one of them is drawn in two turns
      const path: Item[] = [[...left][0]]; while (path.indexOf(path[path.length - 1]) === path.length - 1) path.push([...under.get(path[path.length - 1])!].find((o) => left.has(o))!);
      const ring = path.slice(path.indexOf(path[path.length - 1]), -1); let done = false;
      for (const it of cuts++ < 40 ? [...ring].sort((a, b) => b.tris.length - a.tris.length) : []) { const o = [...under.get(it)!].find((u) => ring.includes(u))!, over = split(it, o); if (!over) continue; items.push(over); left.add(over); under.set(over, new Set()); for (const q of left) if (q !== over) relate(over, q, 2); for (const q of left) if (q !== it && q !== over) relate(it, q, 2); done = true; break; }
      if (done) continue;
      const pair = (it: Item) => { const o = [...under.get(it)!].find((u) => ring.includes(u))!; return weight.get(`${it.at}|${o.at}`) ?? weight.get(`${o.at}|${it.at}`) ?? 0; }; next = ring.sort((a, b) => pair(a) - pair(b))[0];
    }
    left.delete(next); order.push(next); now = next.part;
  }

  // what is on top at each place, once it is all painted
  const what = new Int32Array(W * W).fill(-1), deep = new Float32Array(W * W).fill(-Infinity);
  order.forEach((it, n) => { if (it.open) return; const r = it.front ? raster(it) : it.raster!; for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) { const d = r.d[j * r.w + i]; if (d === -Infinity) continue; const k = (r.y + j) * W + r.x + i; what[k] = n; deep[k] = d; } });
  /** Whether everything about a place on the page is nearer than this. */
  const buried = (p: P3) => { const [x, y] = page(p).map(Math.floor), d = cam.depth(p) + 6 * thin; for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (!(top[j * W + i] > d)) return false; return true; };
  const linesOf = (it: Item): V[][] => {
    if (it.open) return it.line ? join(it.edges.filter((e) => !buried(mix(e.a.p, e.b.p, 0.5)))) : [];
    // a line that goes behind the solid it belongs to isn't seen there
    const at = sheet(it.tris), steep = (v: V) => Math.abs(facing(v)) < 0.02 * Math.hypot(...cam.eye(v.p));
    const hidden = ({ a, b }: Edge) => {
      const m = mix(a.p, b.p, 0.5); if (it.plain) return false; const d = cam.depth(m), [x, y] = page(m); if (at(x, y).some((h) => h.in && h.near > d + thin * 4 + 2 * h.deep)) return true;
      // where it turns away from you, a step or two outward is off this side of it, so whatever is there is something nearer
      const n = unit(mix(a.n, b.n, 0.5)); return steep(a) && steep(b) && [1.5, 4].every((far) => { const [x, y] = page(add(m, n, far / K)); return at(x, y).some((h) => h.near > d + thin * 6); });
    };
    const seen: Edge[] = [], long = ({ a, b }: Edge) => { const [p, q] = [page(a.p), page(b.p)]; return Math.hypot(p[0] - q[0], p[1] - q[1]); }, by = new Map(it.edges.map((e) => [`${e.a.k}>${e.b.k}`, e]));
    for (const l of join(it.edges)) {
      const edges = l.slice(1).map((v, i) => by.get(`${l[i].k}>${v.k}`)!), out = edges.map(hidden), n = edges.length, round = l[0].k === l[n].k, first = round ? Math.max(0, out.findIndex((h, i) => h !== out[(i + n - 1) % n])) : 0;
      // a dash or a gap of a few pixels is the same as what is around it
      for (let i = 0; i < n;) { let j = i, far = 0; const is = out[(first + i) % n]; while (j < n && out[(first + j) % n] === is) far += long(edges[(first + j++) % n]); if (far < (is ? 8 : 14) && j - i < n) for (let k = i; k < j; k++) out[(first + k) % n] = !is; i = j; }
      edges.forEach((e, i) => { if (!out[i]) seen.push(e); });
    }
    // what is painted over later can stay: then its lines and its fill are one shape
    const last = order.indexOf(it), covered = (e: Edge) => { const [x, y] = page(mix(e.a.p, e.b.p, 0.5)).map(Math.floor); return (what[y * W + x] ?? -1) > last; };
    if (seen.length === it.edges.length && !it.after && seen.every((e) => !buried(mix(e.a.p, e.b.p, 0.5)) || covered(e))) return it.loops;
    return join(seen.filter((e) => !buried(mix(e.a.p, e.b.p, 0.5)))).filter((l) => it.mark || l.slice(1).reduce((sum, v, i) => { const [p, q] = [page(l[i].p), page(v.p)]; return sum + Math.hypot(p[0] - q[0], p[1] - q[1]); }, 0) > 12);
  };
  const shapes = (it: Item): Flat[] => {
    const flat = (l: V[]) => ({ pts: l.map((v) => cam.flat(v.p)), open: l[0].k !== l[l.length - 1].k });
    const drawn = it.line ? linesOf(it) : []; if (it.open) return drawn.length ? [{ lines: drawn.map((l) => ({ ...flat(l), open: true })), line: it.line }] : [];
    if (drawn === it.loops) return [{ lines: it.loops.map(flat), ...(it.fill ? { fill: it.fill } : {}), line: it.line }];
    return [...(it.fill ? [{ lines: it.loops.map(flat), fill: it.fill }] : []), ...(drawn.length ? [{ lines: drawn.map(flat), line: it.line }] : [])];
  };
  /** Paints it all, one over the other, and compares: how much of it shows something that is really behind. */
  const wrong = () => {
    let [all, bad] = [0, 0]; const who = new Map<string, number>();
    const off = (k: number) => deep[k] < top[k] - 5 * thin && what[k] >= 0;
    // two pixels each way, so that a soft edge doesn't count
    for (let j = 0; j < W - 1; j++) for (let i = 0; i < W - 1; i++) { const k = j * W + i; if (what[k] < 0) continue; all++; if (off(k) && off(k + 1) && off(k + W) && off(k + W + 1)) { bad++; const { name } = order[what[k]]; who.set(name, (who.get(name) ?? 0) + 1); } }
    let far = 0;
    order.forEach((it, n) => { if (it.line) for (const l of linesOf(it)) for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], m = mix(a.p, b.p, 0.5), [x, y] = page(m).map(Math.floor), d = cam.depth(m), size = Math.hypot(page(a.p)[0] - page(b.p)[0], page(a.p)[1] - page(b.p)[1]); let [over, back] = [false, true]; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const k = (y + v) * W + x + u; if (what[k] > n) over = true; if (!(top[k] > d + 6 * thin)) back = false; } if (!over && back) { far += size; who.set(it.name, (who.get(it.name) ?? 0) + size); } } });
    return { lines: far, share: all ? bad / all : 0, names: [...who].sort((a, b) => b[1] - a[1]).map(([n]) => n) };
  };
  return {
    wrong, pieces: order.map((it) => ({ part: it.part, shapes: shapes(it) })), issues: [...new Set(issues)],
    nearest: (p) => { const [x, y] = page(p); let best = -Infinity; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const px = Math.floor(x) + i, py = Math.floor(y) + j; if (px >= 0 && py >= 0 && px < W && py < W) best = Math.max(best, -top[py * W + px]); } return -best; },
  };
}
