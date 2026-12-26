/**
 * A drawn figure -> a React component made of parts: one component per named part, a root that holds
 * them, and one that puts them all together. figure.ts calls this for .tsx and .jsx.
 */
import { type Drawn, type Layer, touchCss } from './draw.ts';
import type { Brief, Issue, Item, Part, Vec } from './types.ts';

/** What figure() returns. */
export type Made = { svg: string; issues: Issue[]; brief: Brief; scale: number; space: Vec; drawn: Drawn; shown: Part[] };
/** A drawn thing, on its way to the part it goes in. */
type Piece = { o: Item; rank: number; group: string; wraps: string[]; s: string; outline: string | null; tip: string | null; skip: boolean; cuts?: number[] };
type Line = Pick<Piece, 'wraps' | 's' | 'cuts'>;

const kebab = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const pascal = (s: string) => kebab(s).replace(/(^|-)(\w)/g, (_, _a, c) => c.toUpperCase());
const RESERVED = ['Root', 'Labels', 'Dimensions'], EPS = 0.01;

const text = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const attr = (k: string) => (k === 'class' ? 'className' : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase()));
const plain = (s: string) => !/[{}<>&"'\\]|^\s|\s$/.test(s);

/** SVG text to JSX, one element a line. `ref` turns the drawing's own ids into the component's. */
function jsx(markup: string, depth: number, ref: (v: string) => string | null) {
  const lines: string[] = []; let level = depth;
  for (const [, close, tag, attrs, self, words] of markup.matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>([^<]*)/g)) {
    if (close) { level--; if (tag === 'text') lines[lines.length - 1] += '</text>'; else lines.push(`${'  '.repeat(level)}</${tag}>`); continue; }
    const props = [...attrs.matchAll(/([a-zA-Z-]+)="([^"]*)"/g)].map(([, k, v]) => `${attr(k)}=${ref(v) ?? (plain(text(v)) ? `"${v}"` : `{${JSON.stringify(text(v))}}`)}`);
    const said = text(words);
    lines.push(`${'  '.repeat(level)}<${[tag, ...props].join(' ')}${self ? ' /' : ''}>${plain(said) ? said : `{${JSON.stringify(said)}}`}`);
    if (!self) level++;
  }
  return lines.join('\n');
}

/** Which named part each solid goes with: its own name, the one it is `of`, or the one it touches most. */
function owners(shown: Part[]) {
  const byId = new Map(shown.map((p) => [p.id, p])), own = new Map<string, string>();
  for (const p of shown) { let q = p; for (let n = 0; q.of && byId.has(q.of) && n < 9; n++) q = byId.get(q.of)!; if (q.name) own.set(p.id, q.id); }
  if (!own.size) return null;
  const touch = (a: Part, b: Part) => {
    const over = [0, 1, 2].map((i) => Math.min(a.at[i] + a.size[i], b.at[i] + b.size[i]) - Math.max(a.at[i], b.at[i]));
    return Math.max(0, ...[0, 1, 2].map((i) => { const [u, v] = [0, 1, 2].filter((k) => k !== i); return over[i] > -0.06 && over[u] > 0 && over[v] > 0 ? over[u] * over[v] : 0; }));
  };
  for (let left = shown.filter((p) => !own.has(p.id)); left.length;) {
    let best: [much: number, part?: Part, to?: Part] = [0];
    for (const p of left) for (const q of shown) if (own.has(q.id)) { const t = touch(p, q); if (t > best[0]) best = [t, p, q]; }
    const [, p, q] = best;
    if (!p || !q) { const big = shown.filter((s) => own.get(s.id) === s.id).sort((a, b) => b.size[0] * b.size[1] - a.size[0] * a.size[1])[0]; for (const s of left) own.set(s.id, big.id); break; }
    // what is `of` it comes along
    for (const s of left) if (s === p || s.of === p.id) own.set(s.id, own.get(q.id)!);
    left = left.filter((s) => !own.has(s.id));
  }
  return own;
}

// Seen along the diagonal, two boxes share some of the page when all three of these ranges overlap.
const reach = ([lo, hi]: Vec[], d: Vec) => [[0, 1], [0, 2], [1, 2]].map(([a, b]) => [lo[a] + d[a] - hi[b] - d[b], hi[a] + d[a] - lo[b] - d[b]]);
const volume = (o: Item) => (o.points ? [0, 1].map((m) => [0, 1, 2].map((i) => Math[m ? 'max' : 'min'](...o.points.map((p) => p[i] ?? 0)))) : [o.at!, o.at!.map((v, i) => v + o.size[i])]);
/** Where it goes when the figure is closed, counted from where it is drawn. */
const closed = (o: Item) => { const k = o.pose ?? o.keys?.map((q) => q[1]).find((q) => q.x || q.y || q.z) ?? {}; return [k.x ?? 0, k.y ?? 0, k.z ?? 0]; };
const meet = (a: Item, b: Item) => [0, 0.25, 0.5, 0.75, 1].some((t) => { const [p, q] = [a, b].map((o) => reach(volume(o), closed(o).map((v) => v * t))); return p.every(([lo, hi], i) => lo < q[i][1] - EPS && q[i][0] < hi - EPS); });

/** -> { code, issues, live }. `made` is what figure() returned. */
export function parts(made: Made, { name, file, from, ts, lib = '.' }: { name: string; file: string; from: string; ts: boolean; lib?: string }) {
  const { drawn, shown } = made, { id, layers, css, defs, pal, frame, label } = drawn, live = made.brief.motion === 'live', opens = live && layers.some(({ o }) => o.pose);
  // a knob needs JavaScript. Keys that only go down don't
  const touch = made.brief.motion === 'touch', dial = touch ? shown.find((p) => p.turns) : undefined, needs = live ? 'live' as const : dial ? 'touch' as const : null;
  const issues: Issue[] = [], warn = (m: string) => issues.push({ level: 'warn', m });

  // 1. who is who
  let own = owners(shown); const heads = new Map<string, { key: string; component: string }>();
  if (!own) { own = new Map(shown.map((p) => [p.id, shown[0].id])); warn('no part has a "name", so the component is one piece: name the parts someone would restyle or click'); }
  for (const p of shown) if (own.get(p.id) === p.id) {
    const title = p.name ?? 'Body', base = kebab(title) || kebab(p.id) || 'part'; let key = RESERVED.includes(pascal(base)) ? `${base}-part` : base;
    for (let n = 2, k = key; [...heads.values()].some((h) => h.key === key); n++) key = `${k}-${n}`;
    if (p.name && key !== base) warn(`the part named "${title}" becomes ${name}${pascal(key)}: give it a name of its own`);
    heads.set(p.id, { key, component: `${name}${pascal(key)}` });
  }

  // 2. moves that are the same share one class
  const self = `[data-figure=${file}]`, moves = new Map<string, string>(), renamed = new Map<string, string>(), motion: string[] = [];
  const byClass = new Map<string, string[]>();
  for (const rule of css) { const c = rule.match(new RegExp(`${id}-[a-z]\\d+`))?.[0] ?? ''; byClass.set(c, [...(byClass.get(c) ?? []), rule]); }
  for (const [c, rules] of byClass) {
    const body = rules.join('\n').replaceAll(c, '@@');
    if (!moves.has(body)) {
      const n = moves.size + 1; moves.set(body, `iso-${n}`);
      motion.push(...body.split('\n').map((r) => r.replaceAll(`@keyframes @@`, `@keyframes ${file}-${n}`).replaceAll('animation:@@', `animation:${file}-${n}`)
        .replaceAll(`#${id}[data-open] .@@`, `${self}[data-open] ~~`).replaceAll('[data-down] .@@', `${self} [data-pressed] ~~`).replaceAll('[data-pressed] .@@', `${self} [data-pressed] ~~`).replace(/\.iso-key:(hover|active) \.@@/g, `${self} .iso-key:$1 ~~`).replaceAll('.@@', `${self} ~~`).replaceAll('~~', `.iso-${n}`).replaceAll(`--${id}`, `--${file}`)));
    }
    renamed.set(c, moves.get(body)!);
  }

  // 3. every solid goes to its part, and the parts are put in the order that keeps the most of them right
  const items = layers.map(({ o, kind, inner, outline }: Layer, rank): Piece => {
    const wraps: string[] = []; let s = inner;
    // what moves on a face keeps its class; what moves the whole solid is taken off, to be shared
    const faces = (t: string) => t.replace(new RegExp(`class="(${id}-m\\d+)"`, 'g'), (all, c) => (renamed.has(c) ? `class="${renamed.get(c)}"` : all));
    for (let m: RegExpMatchArray | null; (m = s.match(new RegExp(`^<g class="(${id}-m\\d+)">`)));) { wraps.push(renamed.get(m[1])!); s = s.slice(m[0].length, -4); }
    s = faces(s);
    const group = kind === 'ground' ? 'ground' : kind === 'solid' ? own.get(o.id!)! : o.tip || /-label$/.test(o.id!) ? 'labels' : 'dims';
    return { o, rank, group, wraps, s, outline, tip: o.tip && own.get(o.tip) === o.tip ? heads.get(o.tip)!.key : null, skip: !!o.tip && own.get(o.tip) !== o.tip };
  }).filter((q) => !q.skip);
  const solids = items.filter((q) => q.outline), before: [behind: Piece, front: Piece][] = [];
  for (let i = 0; i < solids.length; i++) for (let j = i + 1; j < solids.length; j++) if (solids[i].group !== solids[j].group && meet(solids[i].o, solids[j].o)) before.push([solids[i], solids[j]]);
  const order: string[] = [], left = [...new Set(solids.map((q) => q.group))];
  while (left.length) {
    const cost = (g: string) => before.filter(([a, b]) => b.group === g && a.group !== g && left.includes(a.group)).length;
    const next = left.map((g): [number, string] => [cost(g), g]).sort((a, b) => a[0] - b[0])[0][1]; order.push(next); left.splice(left.indexOf(next), 1);
  }

  // 4. two parts can each be partly in front of the other. What is now drawn over something it should be
  //    behind gets that shape cut out of it, for as long as the other part is there
  const cuts: { n: number; back: Piece; by: string; front: Piece[] }[] = [], place = (q: Piece) => (order.includes(q.group) ? order.indexOf(q.group) : 1e6);
  const hides = [...before, ...items.filter((q) => q.o.points).flatMap((w) => solids.filter((q) => q.rank > w.rank && meet(w.o, q.o)).map((q): [Piece, Piece] => [w, q]))].filter(([a, b]) => place(a) > place(b));
  for (const back of new Set(hides.map((h) => h[0]))) for (const group of new Set(hides.filter((h) => h[0] === back).map((h) => h[1].group))) {
    const front = hides.filter((h) => h[0] === back && h[1].group === group).map((h) => h[1]);
    if (front.some((q) => q.o.tone === 'glass')) warn(`${back.o.id} shows through ${front.find((q) => q.o.tone === 'glass')!.o.id}, which only works inside one part: give them one name, with "of"`);
    cuts.push({ n: cuts.length + 1, back, by: heads.get(group)!.key, front }); (back.cuts ??= []).push(cuts.length);
  }

  // 5. the JSX
  const ref = (v: string) => { if (v.startsWith(`url(#${id}-`)) return `{\`url(#\${id}-${v.slice(id.length + 6, -1)})\`}`; if (v.startsWith(`${id}-`)) return `{\`\${id}-${v.slice(id.length + 1)}\`}`; return null; };
  const nest = (list: Line[], depth: number, level = 0): string => {
    const out: string[] = [], pad = '  '.repeat(depth);
    for (let i = 0; i < list.length;) {
      const w = list[i].wraps[level]; let j = i + 1; while (w && j < list.length && list[j].wraps[level] === w) j++;
      if (w) out.push(`${pad}<g className="${w}">\n${nest(list.slice(i, j), depth + 1, level + 1)}\n${pad}</g>`); else out.push(jsx(list[i].s, depth, ref));
      i = j;
    }
    return out.join('\n');
  };
  const drawing = (list: Piece[], depth: number) => {
    const out: string[] = [], pad = '  '.repeat(depth); let run: Piece[] = []; const flush = () => { if (run.length) out.push(nest(run, depth)); run = []; };
    for (const q of list) {
      if (!q.cuts) { run.push(q); continue; }
      const behind = q.cuts; flush(); let s = nest([q], depth + behind.length);
      behind.forEach((n, i) => { const p = '  '.repeat(depth + behind.length - 1 - i); s = `${p}<g mask={\`url(#\${id}-cut-${n})\`} className="iso-cut-${n}">\n${s}\n${p}</g>`; });
      out.push(s);
    }
    flush();
    const masks = list.flatMap((q) => q.cuts ?? []).map((n) => `${pad}<mask id={\`\${id}-cut-${n}\`} maskUnits="userSpaceOnUse" x="0" y="0" width="${frame[0]}" height="${frame[1]}">\n${pad}  <rect width="${frame[0]}" height="${frame[1]}" fill="#fff" />\n${nest(cuts[n - 1].front.map((q) => ({ wraps: q.wraps, s: `<path d="${q.outline}" fill="#000" stroke="#000"/>` })), depth + 1)}\n${pad}</mask>`);
    const body = [...masks, ...out].join('\n');
    // the hatching and clips it uses come with it, so a part works alone
    const own = defs.filter((d) => { const k = d.match(/ id="([^"]+)"/)![1]; return body.includes(`\${id}-${k.slice(id.length + 1)})`); }).map((d) => jsx(d, depth, ref));
    return [...own, ...body ? [body] : []].join('\n');
  };
  const t = (s: string) => (ts ? s : ''), used: string[] = [], out: string[] = [];
  const uses = (s: string) => (s.includes('${id}') ? '  const id = useId();\n' : '');
  const write = (component: string, open: string, close: string, inner: string, type: string, note = '') => { used.push(component); out.push(`${note}export function ${component}(props${t(`: ${type}`)}) {\n${uses(inner)}  return (\n    ${open}\n${inner}\n    ${close}\n  );\n}`); };
  const byName = (g: string) => shown.find((p) => p.id === g)?.name ?? 'Knob';
  for (const g of order) {
    const { key, component } = heads.get(g)!, turns = !!dial && own.get(dial.id) === g, tag = live ? 'LiveFigurePart' : turns ? 'TouchFigureDial' : 'g', called = byName(g);
    write(component, `<${tag} ${live ? 'value' : 'data-part'}="${key}"${turns ? ` sweep={${dial.turns}} aria-label=${plain(called) ? `"${called}"` : `{${JSON.stringify(called)}}`}` : dial ? ' aria-hidden="true"' : ''} {...props}>`, `</${tag}>`, drawing(solids.filter((q) => q.group === g), 3), turns ? 'DialProps' : 'PartProps');
  }
  const dims = items.filter((q) => q.group === 'dims'), names = items.filter((q) => q.group === 'labels' && !q.tip), tips = items.filter((q) => q.tip);
  if (dims.length) write(`${name}Dimensions`, '<g className="iso-words" {...props}>', '</g>', drawing(dims, 3), 'ComponentProps<"g">', '/** The sizes. Keep them last, so they sit on top. */\n');
  if (names.length || tips.length) write(`${name}Labels`, `<g ${tips.length ? '' : 'className="iso-words" '}{...props}>`, '</g>', [
    ...(names.length ? [tips.length ? `      <g className="iso-words">\n${drawing(names, 4)}\n      </g>` : drawing(names, 3)] : []),
    ...tips.map((q) => `      <LiveFigureLabel value="${q.tip}" className="iso-label">\n${drawing([q], 4)}\n      </LiveFigureLabel>`),
  ].join('\n'), 'ComponentProps<"g">', '/** The names. Keep them last, so they sit on top. */\n');

  // 6. the styles: colours can be set on the figure or on one part
  const each = `:is(${self},${self} [data-part])`, all = out.join('\n');
  const styles = [
    `${self}{font-family:var(--iso-font,ui-sans-serif,system-ui,sans-serif)}`,
    `${each}{${pal[0]}}`, `@media (prefers-color-scheme:dark){${each}{${pal[1]}}}`, `:is(.light,[data-theme=light]) ${each}{${pal[0]}}`, `:is(.dark,[data-theme=dark]) ${each}{${pal[1]}}`,
    `${self} .il-e{fill:none;stroke-width:1;stroke-linejoin:round}`, `${self} .il-s{vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-linejoin:round}`,
    ...(all.includes('il-mono') ? [`${self} .il-mono{font-family:var(--iso-mono,ui-monospace,monospace)}`] : []),
    ...cuts.map(({ n, by }) => `${self}:not(:has([data-part=${by}])) .iso-cut-${n}{mask:none}`),
    ...(touch ? [touchCss(self, dial?.turns)] : []),
    ...(dial ? [`${self} [role=slider]{cursor:grab;touch-action:none;outline:none;-webkit-tap-highlight-color:transparent}`, `${self} [role=slider]:active{cursor:grabbing}`, `${self} [role=slider]:focus-visible .iso-dial>.iso-feel{stroke:var(--_ink);stroke-width:3;stroke-linejoin:round}`] : []),
    ...motion, ...(made.brief.motion === 'scroll' ? [`${self}{view-timeline:--${file} block}`] : []),
    ...(live ? [
      `${self}{outline:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent}`, `${self}:focus-visible{outline:1px solid var(--_accent);outline-offset:4px}`,
      `${self} [data-part][data-highlighted]{--_edge:var(--_accent);--_line:var(--_accent);--_faint:var(--_accent)}`,
      `${self} .iso-label{opacity:0;pointer-events:none;transition:opacity .15s}`, `${self} .iso-label[data-highlighted]{opacity:1}`,
      `@media (max-width:640px){${self} .iso-label{transform-box:fill-box;transform-origin:50% 100%;transform:scale(1.6)}}`] : []),
  ].join('\n').replace(/[\\`]|\$\{/g, '\\$&');

  const ground = items.filter((q) => q.group === 'ground'), under = ground.length ? `${drawing(ground, 3)}\n` : '', root = live ? 'LiveFigure' : dial ? 'TouchFigure' : 'svg';
  const react = [...((all + under).includes('${id}') ? ['useId'] : []), ...(ts ? ['type ComponentProps', 'type ReactNode'] : [])], alt = text(label);
  const code = `${needs ? '"use client";\n\n' : ''}// Drawn from ${from}. Change that and draw it again: anything changed here is lost.
${react.length ? `import { ${react.join(', ')} } from "react";\n` : ''}${live ? `import { LiveFigure, ${tips.length ? 'LiveFigureLabel, ' : ''}LiveFigurePart } from "${lib}/live-figure";\n` : dial ? `import { TouchFigure, TouchFigureDial } from "${lib}/touch-figure";\n` : ''}${ts ? `
type RootProps = Omit<ComponentProps<${root === 'svg' ? '"svg"' : `typeof ${root}`}>, "children"> & { children?: ReactNode };
type PartProps = Omit<ComponentProps<${live ? 'typeof LiveFigurePart' : '"g"'}>, "children"${live ? ' | "value"' : ''}>;${dial ? '\ntype DialProps = Omit<ComponentProps<typeof TouchFigureDial>, "children" | "sweep">;' : ''}
` : ''}
/** The whole figure. For your own version, put the parts you want in ${name}Root, in this order. */
export function ${name}(props${t(': Omit<RootProps, "children">')}) {
  return (
    <${name}Root {...props}>
${used.map((u) => `      <${u} />`).join('\n')}
    </${name}Root>
  );
}

export function ${name}Root({ children, ...props }${t(': RootProps')}) {
${uses(under)}  return (
    <${root}
      data-figure="${file}"
      viewBox="0 0 ${frame.join(' ')}"
      fill="none"
      ${live ? (opens ? '' : 'opens={false}\n      ') : dial ? '' : 'role="img"\n      '}aria-label=${plain(alt) ? `"${alt}"` : `{${JSON.stringify(alt)}}`}
      {...props}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
${under}      {children}
    </${root}>
  );
}

${out.join('\n\n')}

const CSS = \`
${styles}
\`;
`;
  return { code, issues, live, needs, components: used };
}
