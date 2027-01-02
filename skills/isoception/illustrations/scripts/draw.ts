#!/usr/bin/env node
/**
 *   node draw.ts regions.ts --look-at folder          pictures of its moments, light, dark and as small as on a phone, and live.html, where it plays. Look at them
 *   node draw.ts regions.ts --look-at folder --at 3.2   that moment alone, large (several: 1,3.2,7)
 *   node draw.ts regions.ts -o Regions.tsx            the React component, and the files it needs beside it
 *   node draw.ts regions.ts -o regions.svg            its still moment, as a file: for print, email or slides
 *   --look bold          painted another way: drafted, plain, outline, soft, bold or tint. "all", with --look-at, shows every one
 *   --accent "#5b5bd6"   the app's accent (or "light,dark")
 * It also checks what can be counted: that every word of the copy is accounted for, that the loop closes, that its words can be read on a phone, and what a frame costs.
 * Whether it is any good is for you to see. Exits 1 on an error.
 */
import { execFile } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { allowed, SHUT } from '../../scripts/allowed.ts';
import { started, toLib } from '../../scripts/home.ts';
import { loadDrawing, newer } from '../../scripts/load.ts';
import { browser } from '../../scripts/look.ts';
import { LOOKS, styles, type Illustration, type Look } from '../templates/illustration.ts';
import { type Drawn, ID, PHONE } from './check.ts';

const TEMPLATES = new URL('../templates/', import.meta.url), template = (name: string) => fileURLToPath(new URL(name, TEMPLATES));
const esc = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** What a page needs to know of a drawing: everything but the function that draws it, which only the box runs. */
type About = Drawn['about'];
export const svg = (d: About, picture: string, id = 'il', alone = false) => `<svg id="${id}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${d.width} ${d.height}"${alone ? ` width="${d.width}" height="${d.height}"` : ''} fill="none"${d.label ? ` role="img" aria-label="${esc(d.label)}"` : ' aria-hidden="true"'}><style>${styles(id, d)}</style><g>${picture.replaceAll(ID, id)}</g></svg>`;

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
const copy = (d: About) => `<p>${esc(d.section.title)} <span>${esc(d.section.description)}</span></p>`;
/** The page where it plays, in light and dark, and by the scroll if that is how it moves. */
export function live(d: About, picture: string, file: string) {
  const { code, pen, it } = script(file), one = (mode: string) => `<div class="card ${mode}"${d.motion === 'scroll' ? ' data-il-story style="height:400vh"' : ''}><div${d.motion === 'scroll' ? ' style="position:sticky;top:24px"' : ''}>${copy(d)}${svg(d, picture, `il${mode}`)}</div></div>`;
  return `<!doctype html><meta charset="utf-8">${SHUT}<title>${esc(d.section.title)}</title><style>${PAGE}body{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr))}</style>${one('light')}${one('dark')}<script>${code}\nfor (const s of document.querySelectorAll("svg[id]")) ${pen}.play(s.querySelector(":scope > g"), ${d.look ? `{ ...${it}.default, look: ${JSON.stringify(d.look)} }` : `${it}.default`}, s.id);</script>`;
}
/** The drawings beside this one that say they are laid out the same way. They are read, not run. */
export function alike(file: string, layout?: string) {
  const dir = dirname(resolve(file)), plain = (s: string) => s.trim().toLowerCase();
  return layout ? readdirSync(dir).filter((f) => f.endsWith('.ts') && f !== basename(file) && plain(readFileSync(join(dir, f), 'utf8').match(/^\s*layout:\s*["']([^"']+)["']/m)?.[1] ?? '') === plain(layout)) : [];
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
  if (files.length !== 1 || !(opt.out || opt.dir)) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].replace(/^#!.*\r?\n\/\*\*\r?\n/, '').replace(/^ \* ?/gm, '')); process.exitCode = 2; return; }
  const [file] = files, name = basename(file).replace(/\.\w+$/, ''), all = opt.look === 'all'; if (opt.look && !all && !(opt.look in LOOKS)) throw new Error(`there is no look "${opt.look}": ${Object.keys(LOOKS).join(', ')}`);
  allowed(file); // before anything is written
  // the pen goes beside the drawings, once, and is the project's own from then on
  const wants = readFileSync(file, 'utf8').match(/from\s+["'](\.[^"']*\/illustration)["']/)?.[1], pen = wants && resolve(dirname(file), `${wants}.ts`); if (pen && !existsSync(pen)) { mkdirSync(dirname(pen), { recursive: true }); copyFileSync(template('illustration.ts'), pen); console.log(`wrote ${relative('.', pen)}`); }
  const { about: source, issues, frames } = await loadDrawing(file, opt.at, all ? undefined : (opt.look as Look | undefined)), at = (t: number) => frames[t], d: About = { ...source, ...(opt.accent ? { accent: opt.accent } : {}) };
  console.log(`${basename(file)}: ${issues.length ? '' : 'nothing to correct'}`); for (const i of issues) console.log(`  ${i.level}: ${i.m}`);
  const same = alike(file, source.layout); if (same.length) console.log(`  note: ${same.join(', ')} ${same.length > 1 ? 'are' : 'is'} laid out as "${source.layout}" too. On the same page, one of them should be another`);
  if (issues.some((i) => i.level === 'error')) { process.exitCode = 1; return; }
  if (opt.out) {
    const ext = extname(opt.out), it = basename(opt.out, ext).replace(/(^|[-_ ]+)(\w)/g, (_, a, c) => c.toUpperCase()); mkdirSync(dirname(resolve(opt.out)), { recursive: true });
    if (ext === '.svg') writeFileSync(opt.out, svg(d, at(opt.at?.[0] ?? d.still), `il-${name}`, true));
    else if (ext === '.tsx') {
      const lib = pen && !resolve(pen).startsWith(resolve(template('.'))) ? dirname(pen) : resolve(dirname(opt.out), toLib(opt.out.replace(/\\/g, '/'))), to = (p: string) => { const q = relative(dirname(resolve(opt.out!)), p).replace(/\\/g, '/').replace(/\.tsx?$/, ''); return q.startsWith('.') ? q : `./${q}`; };
      mkdirSync(lib, { recursive: true }); for (const f of ['illustration.ts', 'illustration-view.tsx']) if (!existsSync(join(lib, f))) { copyFileSync(template(f), join(lib, f)); console.log(`wrote ${relative('.', join(lib, f))}`); }
      writeFileSync(opt.out, `"use client";\n\nimport type { ComponentProps } from "react";\nimport drawing from "${to(resolve(file))}";\nimport { IllustrationView } from "${to(join(lib, 'illustration-view'))}";\n\n/** ${[d.section.title, d.section.description].filter((s) => !!s).map((s) => s!.trim().replace(/([^.!?])$/, '$1.')).join(' ').replace(/\*\//g, '')} */\nexport function ${it}(props: Omit<ComponentProps<typeof IllustrationView>, "drawing">) {\n  return <IllustrationView drawing={drawing}${opt.look && !all ? ` look="${opt.look}"` : ''} {...props} />;\n}\n`);
    } else throw new Error('-o takes a .tsx or a .svg'); console.log(`wrote ${opt.out}`);
  }
  if (opt.dir) {
    mkdirSync(opt.dir, { recursive: true }); const dir = resolve(opt.dir), jobs: [string, Promise<boolean>][] = [], W = 1500;
    const cell = (label: string, mode: string, x: About, t: number, i: number, picture = at(t)) => `<div class="card ${mode}"><small>${esc(label)}, ${+t.toFixed(2)} s</small>${svg(x, picture, `il${i}`)}</div>`;
    const grid = (cells: string[], cols: number) => `<!doctype html><meta charset="utf-8">${SHUT}<style>${PAGE}body{display:grid;grid-template-columns:repeat(${cols},1fr)}.card{padding:20px}</style>${cells.join('')}`, tall = (n: number, cols: number) => Math.ceil(n / cols) * Math.ceil(((W / cols - 40) * d.height) / d.width + 58);
    const put = (png: string, html: string, h: number) => jobs.push([png, shoot(html, join(dir, png), W, h)]);
    if (opt.at) opt.at.forEach((t, i) => put(`${name}-at-${t}.png`, grid([cell('large', 'light', d, t, i)], 1), tall(1, 1)));
    else if (all) { const looks = Object.keys(LOOKS) as Look[], stills = await Promise.all(looks.map(async (look) => (await loadDrawing(file, [], look)).frames[d.still])), cells = looks.flatMap((look, i) => [cell(look, 'light', { ...d, look }, d.still, i, stills[i]), cell(look, 'dark', { ...d, look }, d.still, i + 10, stills[i])]); put(`${name}-looks.png`, grid(cells, 2), tall(cells.length, 2)); }
    else {
      const list = Object.entries({ ...d.moments, still: d.still }), cells = [...list.map(([n, t], i) => cell(n, 'light', d, t, i)), ...list.map(([n, t], i) => cell(n, 'dark', d, t, i + 20))];
      put(`${name}-moments.png`, grid(cells.slice(0, list.length), 3), tall(list.length, 3)); put(`${name}-dark.png`, grid(cells.slice(list.length), 3), tall(list.length, 3)); put(`${name}-still.png`, grid([cell('still', 'light', d, d.still, 1)], 1), tall(1, 1));
      const four = Math.ceil(list.length / 4) * Math.ceil((PHONE * d.height) / d.width + 58); put(`${name}-phone.png`, grid(list.map(([n, t], i) => cell(n, 'light', d, t, i)), 4).replace('repeat(4,1fr)', `repeat(4,${PHONE + 32}px)`).replace('.card{padding:20px}', '.card{padding:16px}'), four);
      writeFileSync(join(dir, `${name}-live.html`), live(d, at(d.still), file)); console.log(`wrote ${join(opt.dir, `${name}-live.html`)}: open it and watch it play`);
    }
    for (const [png, job] of jobs) console.log((await job) ? `wrote ${join(opt.dir, png)}` : `no picture of ${png}: no browser was found. Open the live page yourself`);
  }
}
if (started(import.meta.url)) await main(process.argv.slice(2)).catch((e: Error) => { console.error(e.message); process.exitCode = 1; });
