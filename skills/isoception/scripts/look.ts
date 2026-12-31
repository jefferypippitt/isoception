#!/usr/bin/env node
/**
 *   node look.ts phone.figure.ts -o folder            pictures of it, light and dark, to open and look at
 *   node look.ts phone.fold.ts -o folder              the same in every pose, and a test for flicker at every angle
 *   --photo side.jpg                                  a photo beside the drawing. Give it again for another photo
 *   --face front --corners "12,80 910,76 915,300 14,310"   after a --photo: lay it on that face of the drawing, and see if everything lines up.
 *                      The four corners of the face in the photo, clockwise from its top left, in pixels or as shares of its size (0 to 1).
 *                      A figure has top, front and side, of its biggest part or of one you name: lens.top
 *                      One that folds has inside, outside, end and edge, of each half: still.inside, turning.outside
 *                      One with curves has its parts, by name: case. Then the corners are those of the box around that part in the photo, which has to be taken from the same side
 *   --open 120         with --photo, for one that folds: how far open it is in the photo
 * It uses the Chrome, Edge or Chromium that is installed (or BROWSER_PATH), without opening a window. With none, it writes the pages for you to open.
 * Exits 1 when something flickers.
 */
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { cssOf, drawFold, type Fold, slug, turningAt, viewOf } from '../templates/fold.ts';
import type { Curve } from '../templates/curve.ts';
import { check as checkCurve, drawCurve, svgOf as curveOf } from './curve.ts';
import { figure } from './figure.ts';
import { check, svgOf, text } from './fold.ts';
import { onlyShapes, SHUT } from './allowed.ts';
import { started } from './home.ts';
import { load } from './load.ts';
import type { Fig } from './types.ts';

type P2 = [number, number];
type Photo = { file: string; face?: string; corners?: P2[]; open?: number };
/** Two moments right next to each other, where the drawing is made differently: `order` is what is in front of what. */
export type Pair = { open: number; turn: number; a: string; b: string; order?: string };
export type Jump = { i: number; size: number; at: P2 };
const esc = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), show = (n: number) => String(+n.toFixed(1));

// — flicker —

/** What a drawing is made of, and its numbers. A path counts as the box around it, so a corner more or less on a curve is no change. */
function parse(inner: string) {
  const nums: number[] = [], keep = (n: string) => (nums.push(Number(n)), '#');
  const made = inner.replace(/ d="([^"]*)"/g, (_, d: string) => {
    const n = (d.match(/-?[\d.]+/g) ?? []).map(Number), x = n.filter((_, i) => i % 2 === 0), y = n.filter((_, i) => i % 2);
    nums.push(Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y));
    return ' d';
  }).replace(/-?\d+(\.\d+)?/g, keep);
  return { inner, made, nums };
}
/**
 * Every place where it might flicker. What moves smoothly changes less and less between two moments as they come closer. What
 * pops up or jumps to the front changes just as much however close they are, so each change is followed down to a moment.
 */
export function suspects(f: Fold): Pair[] {
  const out: Pair[] = [], TINY = 0.002;
  const scan = (end: number, at: (n: number) => [open: number, turn: number]) => {
    const seen = new Map<number, ReturnType<typeof parse>>(), frame = (n: number) => { let q = seen.get(n); if (!q) seen.set(n, (q = parse(drawFold(f, ...at(n)).map(text).join('')))); return q; };
    const order = (s: string) => [...s.matchAll(/data-part="(\w+)"/g)].map((m) => m[1]).join(', ');
    const into = (from: number, to: number) => {
      const a = frame(from), b = frame(to), far = 32 * (to - from) + 0.5; // three times as far as the tip of it moves
      if (a.made === b.made && a.nums.every((n, i) => Math.abs(n - b.nums[i]) <= far)) return;
      if (to - from > TINY) { const half = (from + to) / 2; into(from, half); into(half, to); return; }
      const [open, turn] = at(to), [was, now] = [order(a.inner), order(b.inner)];
      out.push({ open, turn, a: a.inner, b: b.inner, order: was === now ? undefined : `from back to front it goes from "${was}" to "${now}"` });
    };
    for (let n = 0; n < end; n += 0.5) into(n, Math.min(n + 0.5, end));
  };
  scan(f.limit ?? 180, (n) => [n, 0]);
  const most = Math.max(0, ...f.steps.map((s) => s.turn ?? 0)); if (most) scan(most, (n) => [0, n]);
  return out;
}
/** The page that tests them. */
export const testPage = (pairs: Pair[], css: string, open: string, box: number[]) => `<!doctype html><meta charset="utf-8">${SHUT}<title>Flicker</title><p>Every place where it might flicker, by number, and how much changes there. ${SEEN} or more is a flicker.</p><pre id="result">working</pre><script>(${compare.toString()})(${[pairs.map(({ a, b }) => ({ a, b })), css, open, box].map((v) => JSON.stringify(v).replace(/</g, '\\u003c')).join()})</script>`;
/** The start of a drawing that stands alone, at twice its size. */
export const alone = (f: Fold) => { const { width: w, height: h } = viewOf(f); return `<svg xmlns="http://www.w3.org/2000/svg" data-figure="${slug(f.name)}" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}" fill="none" stroke-linejoin="round" stroke-linecap="round">`; };
/** Runs in the page: draws both sides of each pair, and says which ones look different. */
async function compare(pairs: Pair[], css: string, open: string, [w, h]: number[]) {
  const S = 2, canvas = document.createElement('canvas'), x = canvas.getContext('2d', { willReadFrequently: true })!; canvas.width = w * S; canvas.height = h * S;
  const pixels = async (inner: string) => {
    const image = new Image(); image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`${open}<style>${css}</style>${inner}</svg>`)}`; await image.decode();
    x.fillStyle = '#fff'; x.fillRect(0, 0, canvas.width, canvas.height); x.drawImage(image, 0, 0, canvas.width, canvas.height);
    return x.getImageData(0, 0, canvas.width, canvas.height).data;
  };
  const jumps: Jump[] = [], T = 20, across = Math.ceil(canvas.width / T);
  for (const [i, { a, b }] of pairs.entries()) {
    const p = await pixels(a), q = await pixels(b), W = canvas.width, tiles: Record<number, number> = {}, changed = new Uint8Array(W * canvas.height); let size = 0;
    for (let n = 0; n < changed.length; n++) { const k = n * 4; changed[n] = Number(Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]) > 24); }
    // a line that gets another shade as a face turns away is no flicker. What counts is wider than a line: a spot with everything around it changed too
    const wide = (n: number) => { for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (!changed[n + v * W + u]) return false; return true; };
    for (let n = 0; n < changed.length; n++) if (changed[n] && wide(n)) { const t = Math.floor(Math.floor(n / W) / T) * across + Math.floor((n % W) / T); size += 1 / (S * S); tiles[t] = (tiles[t] ?? 0) + 1; }
    const worst = Object.entries(tiles).sort((m, n) => n[1] - m[1])[0];
    if (worst) jumps.push({ i, size: Math.round(size * 10) / 10, at: [((Number(worst[0]) % across) + 0.5) * T / S, (Math.floor(Number(worst[0]) / across) + 0.5) * T / S] });
  }
  document.getElementById('result')!.textContent = JSON.stringify(jumps);
}
/** Less than this, in pixels of a drawing 600 wide, nobody sees. */
export const SEEN = 2;

// — a photo on the drawing —

/** Where the corners of a face are in the drawing, clockwise from the top left of a photo of it. */
export function cornersOf(thing: Fig | Fold | Curve, face: string, open?: number): P2[] {
  if ('view' in thing) {
    const { parts } = drawCurve(thing), part = parts.find((p) => p.key === face); if (!part) throw new Error(`a face of one with curves is one of its parts: ${parts.map((p) => p.key).join(', ')}`);
    const [x, y, X, Y] = part.box; return [[x, y], [X, y], [X, Y], [x, Y]];
  }
  const [who, name] = face.includes('.') ? face.split('.') : [undefined, face];
  if ('still' in thing) {
    const f = thing, half = who === 'still' || who === 'turning' ? f[who] : undefined;
    if (!half || !['inside', 'outside', 'end', 'edge'].includes(name)) throw new Error('a face of one that folds is still. or turning. and then inside, outside, end or edge');
    const { scale, x, y } = viewOf(f), at = who === 'still' ? (u: number, v: number, w: number) => [v, u, w] : turningAt(f, open ?? (name === 'inside' ? f.rest : 0)).at;
    const { from: a = 0, to: b, thick: t } = half, L = f.length, [up, down] = who === 'still' ? [t, 0] : [0, t]; // shut, the lid lies with its outside up
    const inside = [[a, 0, t], [a, L, t], [b, L, t], [b, 0, t]], corners = name === 'inside' ? (who === 'still' ? inside : [inside[3], inside[2], inside[1], inside[0]])
      : name === 'outside' ? [[a, 0, 0], [a, L, 0], [b, L, 0], [b, 0, 0]] : name === 'end' ? [[b, L, up], [a, L, up], [a, L, down], [b, L, down]] : [[b, 0, up], [b, L, up], [b, L, down], [b, 0, down]];
    return corners.map(([u, v, w]) => { const [p, q, r] = at(u, v, w); return [(p - q) * (Math.sqrt(3) / 2) * scale + x, ((p + q) / 2 - r) * scale + y]; });
  }
  const big = [...thing.parts].filter((p) => (who ? p.id === who : !p.inside)).sort((a, b) => b.size.reduce((m, n) => m * n) - a.size.reduce((m, n) => m * n))[0];
  if (!big) throw new Error(`there is no part "${who}"`);
  const [X0, Y0, K, HALF, UP] = figure(thing, { brief: { view: 'closed', labels: 'none', motion: 'none' } }).space, [x, y, z] = big.at, [X, Y, Z] = big.at.map((n, i) => n + big.size[i]);
  const faces: Record<string, number[][]> = { top: [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], front: [[x, Y, Z], [X, Y, Z], [X, Y, z], [x, Y, z]], side: [[X, Y, Z], [X, y, Z], [X, y, z], [X, Y, z]] };
  if (!faces[name]) throw new Error('a face is top, front or side');
  return faces[name].map(([p, q, r]) => [X0 + K * (p - q), Y0 + HALF * (p + q) - UP * r]);
}
/** Runs in the page: stretches each photo until the corners of the face lie on the same corners in the drawing. It waits for nothing, or the picture is taken before it is done. */
function lay() {
  for (const img of document.querySelectorAll<HTMLImageElement>('img[data-from]')) {
    const w = img.naturalWidth, h = img.naturalHeight, given = JSON.parse(img.dataset.from!) as P2[], to = JSON.parse(img.dataset.to!) as P2[], share = given.flat().every((n) => n <= 1);
    const from = given.map(([x, y]) => (share ? [x * w, y * h] : [x, y]));
    // eight unknowns, two for each corner
    const rows = from.flatMap(([x, y], i) => [[x, y, 1, 0, 0, 0, -x * to[i][0], -y * to[i][0], to[i][0]], [0, 0, 0, x, y, 1, -x * to[i][1], -y * to[i][1], to[i][1]]]);
    for (let c = 0; c < 8; c++) {
      const best = rows.slice(c).reduce((m, r, i) => (Math.abs(r[c]) > Math.abs(rows[m][c]) ? c + i : m), c); [rows[c], rows[best]] = [rows[best], rows[c]];
      for (let r = 0; r < 8; r++) if (r !== c) { const k = rows[r][c] / rows[c][c]; for (let n = c; n < 9; n++) rows[r][n] -= k * rows[c][n]; }
    }
    const [a, b, c, d, e, f, g, i] = rows.map((r, n) => r[8] / r[n]);
    img.style.cssText = `position:absolute;left:0;top:0;max-width:none;width:${w}px;height:${h}px;transform-origin:0 0;transform:matrix3d(${[a, d, 0, g, b, e, 0, i, 0, 0, 1, 0, c, f, 0, 1]});${img.dataset.whole ? '' : `clip-path:polygon(${from.map(([x, y]) => `${x}px ${y}px`)})`}`;
  }
}

// — the pages, and the browser —

const page = (title: string, body: string, css = '', script = '') => `<!doctype html><meta charset="utf-8">${SHUT}<title>${esc(title)}</title><style>${css}
body{margin:0;font:14px/20px ui-sans-serif,system-ui;color:#1b1c1f;background:#fff}main{display:flex;flex-wrap:wrap;width:1600px}figure{margin:0;box-sizing:border-box;padding:12px 16px;overflow:hidden;position:relative}figcaption{height:20px;color:#777;white-space:nowrap}figure>svg,figure>img{display:block;width:100%;height:calc(100% - 20px);object-fit:contain}.dark{background:#0a0a0a}.stage{position:relative;overflow:hidden}.stage>div{position:absolute;transform-origin:0 0}.stage svg{position:absolute;left:0;top:0;width:100%;height:100%}.over{background:#fff;filter:url(#ink)}</style><svg width="0" height="0" style="position:absolute"><filter id="ink" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .9 0 0 0 0 .05 0 0 0 0 .25 -1.6 -1.6 -1.6 4.2 0" result="all"/><feMorphology operator="erode" radius="0.8" result="within"/><feComposite in="all" in2="within" operator="out"/></filter></svg><main>${body}</main>${script}`;
const cell = (w: number, h: number, caption: string, body: string, dark = false) => `<figure class="${dark ? 'dark' : 'light'}" style="width:${w}px;height:${h}px"><figcaption>${esc(caption)}</figcaption>${body}</figure>`;
/** A piece of the drawing, larger. `box` is x, y, width and height in its own pixels. */
const zoom = (w: number, h: number, [x, y, bw, bh]: number[], [width, height]: number[], inside: string) => { const k = Math.min(w / bw, h / bh); return `<div class="stage" style="width:${w}px;height:${h}px"><div style="width:${width}px;height:${height}px;transform:translate(${(w - bw * k) / 2 - x * k}px,${(h - bh * k) / 2 - y * k}px) scale(${k})">${inside}</div></div>`; };

export function browser() {
  const { BROWSER_PATH, LOCALAPPDATA = '', PROGRAMFILES = '', PATH = '' } = process.env, x86 = process.env['PROGRAMFILES(X86)'] ?? '';
  const all = process.platform === 'win32' ? [PROGRAMFILES, x86, LOCALAPPDATA].filter(Boolean).flatMap((d) => [join(d, 'Google/Chrome/Application/chrome.exe'), join(d, 'Microsoft/Edge/Application/msedge.exe'), join(d, 'Chromium/Application/chrome.exe')])
    : process.platform === 'darwin' ? ['Google Chrome', 'Microsoft Edge', 'Chromium'].map((n) => `/Applications/${n}.app/Contents/MacOS/${n}`)
    : PATH.split(':').flatMap((d) => ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].map((n) => join(d, n)));
  return [BROWSER_PATH, ...all].find((p) => p && existsSync(p));
}
/** Opens a page without a window: takes its picture, or gives back what is in #result. */
export async function run(exe: string, file: string, shot?: { to: string; height: number }): Promise<string> {
  const own = mkdtempSync(join(tmpdir(), 'isoception-'));
  try {
    const args = ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${own}`, ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), '--virtual-time-budget=100000000', ...(shot ? [`--window-size=1600,${shot.height}`, `--screenshot=${resolve(shot.to)}`] : ['--dump-dom']), pathToFileURL(resolve(file)).href];
    const out = await new Promise<string>((done, fail) => execFile(exe, args, { timeout: 90000, maxBuffer: 2 ** 28, windowsHide: true }, (error, stdout) => (error ? fail(error) : done(stdout))));
    if (shot && !existsSync(shot.to)) throw new Error('it took no picture');
    return out.match(/<pre id="result"[^>]*>([^<]*)/)?.[1] ?? '';
  } finally { try { rmSync(own, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* the browser is still closing: the system clears its temporary folder */ } }
}

if (started(import.meta.url)) {
  const usage: (m?: string) => never = (m) => { console.log(m ?? readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].replace(/^#!.*\r?\n\/\*\*\r?\n/, '').replace(/^ \* ?/gm, '')); process.exit(2); };
  const args = process.argv.slice(2), files: string[] = [], photos: Photo[] = []; let dir = '';
  for (let i = 0; i < args.length; i++) {
    const a = args[i], next = () => args[++i] ?? usage(), last = () => photos.at(-1) ?? usage(`${a} goes after the --photo it is about`);
    if (a === '-o') dir = next(); else if (a === '--photo') photos.push({ file: next() }); else if (a === '--face') last().face = next(); else if (a === '--open') last().open = Number(next());
    else if (a === '--corners') { const c = next().trim().split(/\s+/).map((p) => p.split(',').map(Number) as P2); if (c.length !== 4 || c.some((p) => p.length !== 2 || !p.every(Number.isFinite))) usage('--corners needs four places: "x,y x,y x,y x,y"'); last().corners = c; }
    else if (a.startsWith('-')) usage(); else files.push(a);
  }
  if (files.length !== 1 || !dir) usage();
  for (const p of photos) { if (!existsSync(p.file)) usage(`there is no photo at ${p.file}`); if (!p.face !== !p.corners) usage('--face and --corners go together'); if (p.open !== undefined && !Number.isFinite(p.open)) usage('--open is a number of degrees'); }

  const src = files[0], thing = await load<Fig | Fold | Curve>(src).catch((error: Error) => { console.error(`${basename(src)}: ${error.message}`); process.exit(1); }), fold = thing && 'still' in thing ? thing : undefined, curve = thing && 'view' in thing ? thing : undefined;
  if (!thing || (!fold && !('parts' in thing))) usage(`${basename(src)} has no figure as its default export`);
  const wrong = fold || curve ? (fold ? check(fold) : checkCurve(curve!)).filter((i) => i.level === 'error') : figure(thing as Fig).issues.filter((i) => i.level === 'error');
  if (wrong.length) { console.log(`${basename(src)}: fix these first`); for (const i of wrong) console.log(`  error: ${i.m}`); process.exit(1); }
  mkdirSync(dir, { recursive: true });
  const css = fold ? cssOf(fold) : '', shots: { name: string; html: string; height: number }[] = [], exe = browser();
  // a second copy of a figure on one page needs ids of its own
  let copies = 0; const drawing = (open?: number, turn = 0) => { if (fold) return svgOf(fold, open ?? fold.rest, turn); if (curve) return curveOf(curve, `c${copies++}`); const c = String.fromCharCode(97 + (copies++ % 26)); return still.svg.replace(/\biso[a-z0-9]{4,8}(?=["\s{\-).:;g[]|$)/g, (id) => id + c); };
  const still = fold ? { svg: '' } : curve ? { svg: curveOf(curve) } : figure(thing as Fig, { brief: { view: 'closed', labels: 'none', motion: 'none' } });
  onlyShapes(still.svg);
  const box = fold ? [viewOf(fold).width, viewOf(fold).height] : (still.svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)?.slice(1).map(Number) ?? [600, 400]);

  // 1. what it looks like
  const looks = fold ? [[fold.rest, 0], [fold.limit ?? 180, 0], [60, 0], [25, 0], [0, 0], ...(fold.steps.some((s) => s.turn) ? [[0, 90], [0, 180]] : [])].filter(([o], i, all) => o <= (fold.limit ?? 180) && all.findIndex((q) => q.join() === all[i].join()) === i) : [[0, 0]];
  const w = fold ? 400 : 800, h = Math.min(1000, Math.round((w * box[1]) / box[0]) + 44), rows = Math.ceil((looks.length * 2 * w) / 1600);
  const poses = ['light', 'dark'].flatMap((theme) => looks.map(([o, t]) => { const [own, all] = [drawing(o, t), theme === 'dark']; return cell(w, h, fold ? `${show(o)}° open${t ? `, rolled ${t}°` : ''}` : theme, own, all); }));
  shots.push({ name: 'poses', html: page(thing.name, poses.join(''), css), height: rows * h });

  // 2. each photo: beside the drawing, and laid on it
  for (const [i, p] of photos.entries()) {
    const url = pathToFileURL(resolve(p.file)).href, cells = [cell(800, 620, 'the photo', `<img src="${esc(url)}" alt="">`), cell(800, 620, 'the drawing', drawing(p.open))];
    if (p.face && p.corners) {
      let to: P2[]; try { to = cornersOf(thing, p.face, p.open); } catch (error) { usage((error as Error).message); }
      const [xs, ys] = [to.map((c) => c[0]), to.map((c) => c[1])], pad = 14, area = curve ? [0, 0, ...box] : [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + 2 * pad, Math.max(...ys) - Math.min(...ys) + 2 * pad];
      const open = p.open ?? (p.face.endsWith('.outside') || p.face === 'turning.end' || p.face === 'turning.edge' ? 0 : undefined);
      const photo = `<img alt="" src="${esc(url)}" ${curve ? 'data-whole="1" ' : ''}data-from="${JSON.stringify(p.corners)}" data-to="${JSON.stringify(to)}">`;
      cells.push(cell(800, 780, `${p.face}, as drawn`, zoom(768, 736, area, box, drawing(open))), cell(800, 780, 'the photo laid on it, with the drawing in red', zoom(768, 736, area, box, `${photo}<div class="over" style="position:absolute;inset:0">${drawing(open)}</div>`)));
    }
    shots.push({ name: `photo-${i + 1}`, html: page(`${thing.name}: photo ${i + 1}`, cells.join(''), css, `<script>onload=${lay.toString()}</script>`), height: p.face ? 1400 : 620 });
  }

  // 3. whether it flickers
  const save = (name: string, html: string) => { const file = join(dir, `${name}.html`).replace(/\\/g, '/'); writeFileSync(file, html); return file; };
  const pairs = fold ? suspects(fold) : [], head = fold ? alone(fold) : '';
  const test = pairs.length ? save('flicker-test', testPage(pairs, css, head, box)) : '';
  const written = shots.map((s) => ({ ...s, file: save(s.name, s.html) }));
  if (!exe) {
    console.log(`no Chrome, Edge or Chromium found. Open these in any browser, or set BROWSER_PATH:\n${[...written.map((s) => s.file), test].filter(Boolean).map((f) => `  ${f}`).join('\n')}`);
    process.exit(0);
  }
  try {
    const take = (file: string, name: string, height: number) => run(exe, file, { to: join(dir, `${name}.png`), height }).then(() => console.log(`look at ${join(dir, `${name}.png`).replace(/\\/g, '/')}`));
    const [found] = await Promise.all([test ? run(exe, test).then((r) => (r.startsWith('[') ? r : run(exe, test))) : '[]', ...written.map((s) => take(s.file, s.name, s.height))]);
    if (!fold) process.exit();
    if (!found.startsWith('[')) throw new Error('the flicker test did not finish');
    const jumps = (JSON.parse(found) as Jump[]).filter((j) => j.size >= SEEN).sort((a, b) => b.size - a.size);
    if (!jumps.length) console.log(`flicker: none, from shut to ${fold.limit ?? 180}°${fold.steps.some((s) => s.turn) ? ' and rolling over' : ''}`);
    else {
      process.exitCode = 1;
      for (const j of jumps) { const p = pairs[j.i]; console.log(`  flicker: at ${show(p.open)}° open${p.turn ? `, rolled ${show(p.turn)}°` : ''}, something changes all at once${p.order ? `: ${p.order}` : ''}`); }
      const R = 60, near = jumps.slice(0, 5).flatMap((j) => { const p = pairs[j.i], area = [j.at[0] - R, j.at[1] - R, 2 * R, 2 * R], one = (inner: string) => `${head}${inner}</svg>`; return [cell(800, 480, `${show(p.open)}° open, one moment`, zoom(768, 436, area, box, one(p.a))), cell(800, 480, 'and the next', zoom(768, 436, area, box, one(p.b)))]; });
      await take(save('flicker', page('Flicker', near.join(''), css)), 'flicker', near.length * 240);
    }
  } catch (error) { console.error(`the browser did not work (${(error as Error).message.split('\n')[0]}). Open the pages in ${dir} yourself`); process.exitCode = 1; }
}
