#!/usr/bin/env node
/**
 *   node draw.ts regions.ts --look-at folder          pictures of its moments, light and dark, and live.html, where it plays. Look at them
 *   node draw.ts regions.ts --look-at folder --at 3.2   that moment alone, large (several: 1,3.2,7)
 *   node draw.ts regions.ts -o Regions.tsx            the React component, and the files it needs beside it
 *   node draw.ts regions.ts -o regions.svg            its still moment, as a file: for print, email or slides
 *   --look bold          painted another way: plain, outline, soft, bold or tint. "all", with --look-at, shows every one
 *   --accent "#5b5bd6"   the app's accent (or "light,dark")
 * It also checks what can be counted: that every word of the copy is accounted for, that the loop closes, and what a frame costs.
 * Whether it is any good is for you to see. Exits 1 on an error.
 */
import { execFile } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { toLib } from '../../scripts/home.ts';
import { load, newer } from '../../scripts/load.ts';
import { browser } from '../../scripts/look.ts';
import { frame, LOOKS, styles, type Illustration, type Look } from '../templates/illustration.ts';

export type Issue = { level: 'error' | 'warning'; m: string };
const TEMPLATES = new URL('../templates/', import.meta.url), template = (name: string) => fileURLToPath(new URL(name, TEMPLATES));
const esc = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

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

export const svg = (d: Illustration, t = d.still, id = 'il', alone = false) => `<svg id="${id}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${d.width} ${d.height}"${alone ? ` width="${d.width}" height="${d.height}"` : ''} fill="none"${d.label ? ` role="img" aria-label="${esc(d.label)}"` : ' aria-hidden="true"'}><style>${styles(id, d)}</style><g>${frame(d, t, id)}</g></svg>`;

/** A drawing and everything it imports, in one script for a page. */
export function script(file: string) {
  const done = new Map<string, string>(), order: string[] = [];
  const add = (path: string): string => {
    const known = done.get(path); if (known) return known;
    const me = `m${done.size}`; done.set(path, me);
    const names: string[] = [];
    let code = newer.stripTypeScriptTypes(readFileSync(path, 'utf8').replace(/\r/g, '')).replace(/^\s*import\s+(?:([\w$]+)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s*["']([^"']+)["'];?/gm, (_, main?: string, list?: string, from = '') => {
      const base = resolve(dirname(path), from), found = [base, `${base}.ts`, `${base}.js`, `${base}.mjs`].find((p) => extname(p) && existsSync(p)) ?? (basename(from) === 'illustration' ? template('illustration.ts') : undefined); if (!found) throw new Error(`${basename(path)} imports ${from}, which isn't there`);
      const m = add(found); return `${main ? `const ${main} = ${m}.default;` : ''}${list?.trim() ? `const {${list.replace(/([\w$]+)\s+as\s+([\w$]+)/g, '$1: $2')}} = ${m};` : ''}`;
    });
    code = code.replace(/^export\s+(const|let|function|class)\s+([\w$]+)/gm, (_, kind, name) => { names.push(name); return `${kind} ${name}`; }).replace(/^export\s+default\s+/m, 'E.default = ');
    order.push(`const ${me} = (() => { const E = {};\n${code}\n;return Object.assign(E, { ${names.join(', ')} }); })();`);
    return me;
  };
  // this part of Node is new, and it says so every time
  const say = process.emitWarning; process.emitWarning = (() => {}) as typeof say; try {
  const pen = add(template('illustration.ts')), it = add(resolve(file));
  return { code: order.join('\n').replace(/<\/script/g, '<\\/script'), pen, it };
  } finally { process.emitWarning = say; }
}

const PAGE = 'body{margin:0;font:600 17px/1.5 ui-sans-serif,system-ui,sans-serif;letter-spacing:-.01em}.card{padding:32px 36px;box-sizing:border-box}.light{background:#fcfcfd;color:#1c1e22}.dark{background:#0b0c0e;color:#f0f0f2}.card p{max-width:46ch;margin:0 0 8px}.card p span{opacity:.55}.card small{display:block;font:500 12px/1.4 ui-monospace,Consolas,monospace;opacity:.6}svg{display:block;width:100%;height:auto}';
const copy = (d: Illustration) => `<p>${esc(d.section.title)} <span>${esc(d.section.description)}</span></p>`;
/** The page where it plays, in light and dark, and by the scroll if that is how it moves. */
export function live(d: Illustration, file: string) {
  const { code, pen, it } = script(file), one = (mode: string) => `<div class="card ${mode}"${d.motion === 'scroll' ? ' data-il-story style="height:400vh"' : ''}><div${d.motion === 'scroll' ? ' style="position:sticky;top:24px"' : ''}>${copy(d)}${svg(d, d.still, `il${mode}`)}</div></div>`;
  return `<!doctype html><meta charset="utf-8"><title>${esc(d.section.title)}</title><style>${PAGE}body{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr))}</style>${one('light')}${one('dark')}<script>${code}\nfor (const s of document.querySelectorAll("svg[id]")) ${pen}.play(s.querySelector(":scope > g"), ${it}.default, s.id);</script>`;
}
async function shoot(html: string, png: string, w: number, h: number) {
  const exe = browser(); if (!exe) return false;
  const dir = mkdtempSync(join(tmpdir(), 'isoception-')); const page = join(dir, 'page.html'); writeFileSync(page, html);
  await new Promise<void>((done) => execFile(exe, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--user-data-dir=${join(dir, 'profile')}`, `--window-size=${w},${h}`, `--screenshot=${png}`, pathToFileURL(page).href], { timeout: 45000 }, () => done()));
  try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* the browser may still hold it for a moment */ }
  return existsSync(png);
}

async function main(args: string[]) {
  const files: string[] = [], opt: { out?: string; at?: number[]; dir?: string; look?: string; accent?: Illustration['accent'] } = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '-o') opt.out = args[++i]; else if (a === '--look-at') opt.dir = args[++i]; else if (a === '--at') opt.at = args[++i].split(',').map(Number); else if (a === '--look') opt.look = args[++i];
    else if (a === '--accent') { const c = args[++i].split(/,(?![^(]*\))/); opt.accent = c.length > 1 ? [c[0], c[1]] : c[0]; } else if (a.startsWith('-')) throw new Error(`unknown option ${a}`); else files.push(a);
  }
  if (files.length !== 1 || !(opt.out || opt.dir)) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\*\n/, '').replace(/^ \* ?/gm, '')); process.exitCode = 2; return; }
  const [file] = files, name = basename(file).replace(/\.\w+$/, ''), all = opt.look === 'all'; if (opt.look && !all && !(opt.look in LOOKS)) throw new Error(`there is no look "${opt.look}": ${Object.keys(LOOKS).join(', ')}`);
  // the pen goes beside the drawings, once, and is the project's own from then on
  const wants = readFileSync(file, 'utf8').match(/from\s+["'](\.[^"']*\/illustration)["']/)?.[1], pen = wants && resolve(dirname(file), `${wants}.ts`); if (pen && !existsSync(pen)) { mkdirSync(dirname(pen), { recursive: true }); copyFileSync(template('illustration.ts'), pen); console.log(`wrote ${relative('.', pen)}`); }
  const source = await load<Illustration>(file), d: Illustration = { ...source, ...(opt.look && !all ? { look: opt.look as Look } : {}), ...(opt.accent ? { accent: opt.accent } : {}) };
  const issues = check(d); console.log(`${basename(file)}: ${issues.length ? '' : 'nothing to correct'}`); for (const i of issues) console.log(`  ${i.level}: ${i.m}`);
  if (issues.some((i) => i.level === 'error')) { process.exitCode = 1; return; }
  if (opt.out) {
    const ext = extname(opt.out), it = basename(opt.out, ext).replace(/(^|[-_ ]+)(\w)/g, (_, a, c) => c.toUpperCase()); mkdirSync(dirname(resolve(opt.out)), { recursive: true });
    if (ext === '.svg') writeFileSync(opt.out, svg(d, opt.at?.[0], `il-${name}`, true));
    else if (ext === '.tsx') {
      const lib = pen && !resolve(pen).startsWith(resolve(template('.'))) ? dirname(pen) : resolve(dirname(opt.out), toLib(opt.out.replace(/\\/g, '/'))), to = (p: string) => { const q = relative(dirname(resolve(opt.out!)), p).replace(/\\/g, '/').replace(/\.tsx?$/, ''); return q.startsWith('.') ? q : `./${q}`; };
      mkdirSync(lib, { recursive: true }); for (const f of ['illustration.ts', 'illustration-view.tsx']) if (!existsSync(join(lib, f))) { copyFileSync(template(f), join(lib, f)); console.log(`wrote ${relative('.', join(lib, f))}`); }
      writeFileSync(opt.out, `"use client";\n\nimport type { ComponentProps } from "react";\nimport drawing from "${to(resolve(file))}";\nimport { IllustrationView } from "${to(join(lib, 'illustration-view'))}";\n\n/** ${[d.section.title, d.section.description].filter((s) => !!s).map((s) => s!.trim().replace(/([^.!?])$/, '$1.')).join(' ').replace(/\*\//g, '')} */\nexport function ${it}(props: Omit<ComponentProps<typeof IllustrationView>, "drawing">) {\n  return <IllustrationView drawing={drawing}${opt.look && !all ? ` look="${opt.look}"` : ''} {...props} />;\n}\n`);
    } else throw new Error('-o takes a .tsx or a .svg'); console.log(`wrote ${opt.out}`);
  }
  if (opt.dir) {
    mkdirSync(opt.dir, { recursive: true }); const dir = resolve(opt.dir), jobs: [string, Promise<boolean>][] = [], W = 1500;
    const cell = (label: string, mode: string, x: Illustration, t: number, i: number) => `<div class="card ${mode}"><small>${esc(label)}, ${+t.toFixed(2)} s</small>${svg(x, t, `il${i}`)}</div>`;
    const grid = (cells: string[], cols: number) => `<!doctype html><meta charset="utf-8"><style>${PAGE}body{display:grid;grid-template-columns:repeat(${cols},1fr)}.card{padding:20px}</style>${cells.join('')}`, tall = (n: number, cols: number) => Math.ceil(n / cols) * Math.ceil(((W / cols - 40) * d.height) / d.width + 58);
    const put = (png: string, html: string, h: number) => jobs.push([png, shoot(html, join(dir, png), W, h)]);
    if (opt.at) opt.at.forEach((t, i) => put(`${name}-at-${t}.png`, grid([cell('large', 'light', d, t, i)], 1), tall(1, 1)));
    else if (all) { const looks = Object.keys(LOOKS) as Look[], cells = looks.flatMap((look, i) => [cell(look, 'light', { ...d, look }, d.still, i), cell(look, 'dark', { ...d, look }, d.still, i + 10)]); put(`${name}-looks.png`, grid(cells, 2), tall(cells.length, 2)); }
    else {
      const list = Object.entries({ ...d.moments, still: d.still }), cells = [...list.map(([n, t], i) => cell(n, 'light', d, t, i)), ...list.map(([n, t], i) => cell(n, 'dark', d, t, i + 20))];
      put(`${name}-moments.png`, grid(cells.slice(0, list.length), 3), tall(list.length, 3)); put(`${name}-dark.png`, grid(cells.slice(list.length), 3), tall(list.length, 3)); put(`${name}-still.png`, grid([cell('still', 'light', d, d.still, 1)], 1), tall(1, 1));
      writeFileSync(join(dir, `${name}-live.html`), live(d, file)); console.log(`wrote ${join(opt.dir, `${name}-live.html`)}: open it and watch it play`);
    }
    for (const [png, job] of jobs) console.log((await job) ? `wrote ${join(opt.dir, png)}` : `no picture of ${png}: no browser was found. Open the live page yourself`);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main(process.argv.slice(2)).catch((e: Error) => { console.error(e.message); process.exitCode = 1; });
