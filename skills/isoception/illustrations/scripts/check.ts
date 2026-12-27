/** What can be counted about an illustration, and its pictures. This runs in the box (scripts/box.ts), because it runs the drawing. */
import { frame, type Illustration } from '../templates/illustration.ts';

export type Issue = { level: 'error' | 'warning'; m: string };
/** A drawing after it has been run: all of it but its function, with what was found and its moments as pictures. */
export type Drawn = { about: Omit<Illustration, 'draw'>; issues: Issue[]; frames: Record<string, string> };
/** Stands for the id in a picture, which is given to it when it goes into a page. */
export const ID = 'il0box';

// words that say nothing by themselves
const SMALL = new Set('a an the and or but of to in on at for with without from by as is are was be been it its this that these those you your yours we our they their them he she his her i me my so if then than when while where which who what how not no do does can will just any all every each more most into over out up down after before about via per'.split(' '));
const words = (s: string) => s.toLowerCase().replace(/[’']/g, '').match(/[\p{L}\p{N}][\p{L}\p{N}.%-]*[\p{L}\p{N}%]|[\p{L}\p{N}]/gu) ?? [];
/** The words of the copy that nothing in the picture is said to show. */
export function unsaid({ section, says }: Pick<Illustration, 'section' | 'says'>) { const said = new Set(Object.keys(says ?? {}).flatMap(words)); return [...new Set(words(`${section.title} ${section.description ?? ''}`))].filter((w) => !SMALL.has(w) && !said.has(w)); }

/** How many corners of one picture have nothing near them in the other. */
function strays(a: string, b: string) {
  const corners = (s: string) => [...s.matchAll(/ d="([^"]*)"/g)].flatMap((m) => [...m[1].matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((q) => [Math.round(+q[1] / 4), Math.round(+q[2] / 4)]));
  const [p, q] = [corners(a), corners(b)], has = new Set(q.map(String)); let n = 0;
  for (const [x, y] of p) { let near = false; for (let i = -1; i <= 1 && !near; i++) for (let j = -1; j <= 1 && !near; j++) near = has.has(`${x + i},${y + j}`); if (!near) n++; }
  return p.length ? n / p.length : 0;
}
export function check(d: Illustration): Issue[] {
  const out: Issue[] = [], error = (m: string) => out.push({ level: 'error', m }), warning = (m: string) => out.push({ level: 'warning', m });
  if (typeof d?.draw !== 'function') { error('it has no draw(t, pen). See references/pen.md'); return out; }
  if (!d.section?.title) error('no section title: a picture without a sentence has nothing to say');
  if (!Object.keys(d.says ?? {}).length) error('"says" is empty: list every part of the copy, and what shows it');
  else if (d.section?.title) { const left = unsaid(d); if (left.length) warning(`nothing is said to show: ${left.join(', ')}. Show it, or add it to a part in "says" that already does`); }
  if (!(d.loop > 0)) { error('"loop" has to be a number of seconds'); return out; }
  const N = 240, at = (t: number) => frame(d, t, 'il'), frames: string[] = [];
  try {
    const start = performance.now(); for (let i = 0; i < N; i++) frames.push(at((d.loop * i) / N)); const ms = (performance.now() - start) / N;
    if (at(d.still) !== at(d.still)) error('the same moment gives two different pictures: use chance(seed), not Math.random or the time of day');
    const bad = frames.findIndex((f) => /NaN|undefined|Infinity/.test(f)); if (bad >= 0) error(`a number is broken at ${((d.loop * bad) / N).toFixed(2)} s`);
    const kb = Math.max(...frames.map((f) => f.length)) / 1024; if (ms > 4) warning(`a frame takes ${ms.toFixed(1)} ms to work out: more than 4 drops frames on a phone`); if (kb > 260) warning(`a frame is ${kb.toFixed(0)} KB: draw long shapes in one path, and leave out what nobody sees`);
    if (!d.motion) {
      const [first, last] = [at(0), at(d.loop - 1e-4)], far = Math.max(strays(first, last), strays(last, first));
      if (far > 0.01) warning(`it doesn't end where it began: ${Math.ceil(far * 100)}% of it is somewhere else. Look at --at 0,${+(d.loop - 0.01).toFixed(2)}`);
    }
  } catch (e) { error(`it stops with: ${(e as Error).message}`); }
  if (!(d.still >= 0 && d.still <= d.loop)) error('"still" has to be a moment in the loop');
  for (const [name, t] of Object.entries(d.moments ?? {})) if (!(t >= 0 && t <= d.loop)) error(`the moment "${name}" is outside the loop`);
  if (Object.keys(d.moments ?? {}).length < 3) warning('name at least three moments, so that you look at more than one');
  return out;
}

/** Runs it: the checks, and a picture of every moment it names, and of `more`. */
export function inspect(d: Illustration, more: number[] = []): Drawn {
  const { draw, ...about } = d, issues = check(d), frames: Drawn['frames'] = {}; void draw;
  if (!issues.some((i) => i.level === 'error')) for (const t of [d.still, ...Object.values(d.moments ?? {}), ...more]) frames[t] ??= frame(d, t, ID);
  return { about, issues, frames };
}
