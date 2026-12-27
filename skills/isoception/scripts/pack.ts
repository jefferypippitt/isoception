/** Data as text and back, with what JSON leaves out: a number that is broken has to arrive broken, so that the checks find it. */
const MARK = '\u0000';
export const pack = (value: unknown) => JSON.stringify(value, (_, v: unknown) => {
  if (v === undefined) return `${MARK}undefined`;
  if (typeof v === 'number' && !Number.isFinite(v)) return `${MARK}${v}`;
  if (typeof v === 'function' || typeof v === 'symbol' || typeof v === 'bigint') throw new Error(`it has a ${typeof v} in it, and a figure is only data`);
  return v;
});
const LOST: Record<string, unknown> = { undefined, NaN, Infinity, '-Infinity': -Infinity };
export function unpack<T>(text: string): T {
  const back = (v: unknown): unknown => {
    if (typeof v === 'string') return v.startsWith(MARK) ? LOST[v.slice(1)] : v;
    if (Array.isArray(v)) return v.map(back);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([k]) => k !== '__proto__').map(([k, x]) => [k, back(x)]));
    return v;
  };
  return back(JSON.parse(text)) as T;
}
