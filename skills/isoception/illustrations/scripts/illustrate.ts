#!/usr/bin/env node
/**
 *   node illustrate.ts scene.ts -o out.svg            one illustration
 *   node illustrate.ts scene.ts -o Name.tsx           the same, as a React component
 *   node illustrate.ts *.ts --sheet sheet.html        all of them beside their copy, light and dark, every stage of each, on its way and at its end, and the ends again, large
 *   --static             nothing moves: it holds the scene's "still" moment
 *   --dark class         dark only when a parent says so (.dark or data-theme): for a site that doesn't follow the system by itself
 *   --accent "#5b5bd6"   the app's accent (or "light,dark")     --bg   paint the page colour behind it
 * Prints every issue it finds. Exits 1 on an error, 0 on warnings.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, resolve } from 'node:path';
import { load as read, missingTypes, typesOf } from '../../scripts/load.ts';
import { alike, draw, type Options, type Scene } from './draw.ts';

const files: string[] = [], opt: Options & { out?: string; sheet?: string } = {}, args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '-o' || a === '--out') opt.out = args[++i]; else if (a === '--sheet') opt.sheet = args[++i]; else if (a === '--dark') opt.dark = args[++i] ?? '';
  else if (a === '--accent') { const c = args[++i].split(/,(?![^(]*\))/); opt.accent = c.length > 1 ? c : c[0]; } else if (a === '--bg') opt.background = true; else if (a === '--static') opt.static = true;
  else if (a.startsWith('-')) { console.error(`unknown option ${a}`); process.exit(2); } else files.push(a);
}
if (!files.length) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\*\n/, '').replace(/^ \* ?/gm, '')); process.exit(2); }
if (opt.out && files.length > 1) { console.error('-o takes one scene; use --sheet for several'); process.exit(2); }
const save = (p: string, s: string) => { mkdirSync(dirname(resolve(p)), { recursive: true }); writeFileSync(p, s); console.log(`wrote ${p} (${(s.length / 1024).toFixed(1)} KB)`); };

const load = async (file: string): Promise<Scene> => {
  if (extname(file) === '.json') return JSON.parse(readFileSync(file, 'utf8'));
  const types = missingTypes(file, 'define-illustration'); if (types) save(types, typesOf('define-illustration'));
  return read<Scene>(file);
};
/** The other scenes in the same folder that go on the same page. Read as text and never imported: a file nobody asked to draw could do anything when it runs. */
const beside = (file: string, page?: string) => (page ? readdirSync(dirname(resolve(file))) : []).filter((n) => /\.(ts|mjs|json)$/.test(n) && n !== basename(file)).map((n) => { const code = readFileSync(resolve(dirname(file), n), 'utf8'), word = (k: string) => code.match(new RegExp(`(?:^|[\\s{,])["']?${k}["']?\\s*:\\s*(["'])(.*?)\\1`))?.[2]; const goes: [string, Pick<Scene, 'page' | 'base' | 'camera'>] = [n, { page: word('page'), base: word('base'), camera: word('camera') }]; return goes; }).filter(([, s]) => s.page === page);

type Cell = [section: NonNullable<Scene['section']>, svg: string, file: string, strip: [name: string, svg: string][], still: string];
let errors = 0; const cells: Cell[] = [];
for (const file of files) {
  const scene = await load(file), { svg, issues } = draw(scene, opt), bad = issues.filter((i) => i.level === 'error').length;
  errors += bad;
  for (const [a, b, m] of alike([[basename(file), scene], ...beside(file, scene.page)])) if (a === basename(file) || b === basename(file)) issues.push({ level: 'warn', m });
  console.log(`${basename(file)}: ${issues.length ? '' : 'clean'}`); for (const i of issues) console.log(`  ${i.level}: ${i.m}`);
  if (opt.out && !bad) {
    const ext = extname(opt.out);
    if (ext === '.tsx' || ext === '.jsx') {
      const name = basename(opt.out, ext).replace(/(^|[-_ ]+)(\w)/g, (_, a, c) => c.toUpperCase()), t = ext === '.tsx' ? ': { className?: string }' : '';
      save(opt.out, `// Generated from ${basename(file)}: edit that and render again.\nconst svg = ${JSON.stringify(svg)};\n\nexport function ${name}({ className }${t}) {\n  return <div className={className} dangerouslySetInnerHTML={{ __html: svg }} />;\n}\n`);
    } else save(opt.out, svg);
  }
  cells.push([scene.section ?? {}, svg, basename(file), bad ? [] : (scene.stages ?? []).flatMap(({ name, secs = 2.5 }, i, all) => { const sum = (n: number) => all.slice(0, n).reduce((s, q) => s + (q.secs ?? 2.5), 0), held = (still: string | number) => draw({ ...scene, still }, { ...opt, static: true }).svg; const pair: Cell[3] = [[`${name}, on its way`, held((sum(i) + secs * 0.28) / sum(all.length))], [name, held(name)]]; return pair; }), bad ? '' : draw(scene, { ...opt, static: true }).svg]);
}
if (opt.sheet) {
  const h = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const col = (mode: string) => `<section class="${mode}">${cells.map(([s, svg, f]) => `<article><p><b>${h(s.title ?? f)}</b> ${h(s.description)}</p>${svg.replace(/\bil[a-z0-9]{4,8}(?=["\s{\-).:g]|$)/g, (m) => m + mode[0])}</article>`).join('')}</section>`;
  save(opt.sheet, `<!doctype html><meta charset="utf-8"><title>Illustrations</title><style>body{margin:0;font:15px/1.5 ui-sans-serif,system-ui}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(440px,1fr));gap:1px;padding:24px}.light{background:#fff;color:#1b1c1f}.dark{background:#0e0f11;color:#f1f1ef}article{padding:24px}p{max-width:44ch;margin:0 0 16px;opacity:.75}b{font-weight:600}.strip{grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}.large{grid-template-columns:1fr;gap:32px}.large svg{width:min(100%,1100px);max-width:none!important;height:auto}figure{margin:0}figcaption{opacity:.6;font-size:13px}svg{display:block;margin:auto}</style>${col('light')}${col('dark')}${cells.filter((c) => c[3].length).map(([s, , f, strip]) => `<section class="light strip">${strip.map(([name, svg], i) => `<figure><figcaption>${h(s.title ?? f)}, ${(i >> 1) + 1}: ${h(name)}</figcaption>${svg}</figure>`).join('')}</section>`).join('')}${cells.map(([s, , f, strip, one]) => `<section class="light large">${(strip.length ? strip.filter((_, i) => i % 2) : one ? [['at rest', one]] as Cell[3] : []).map(([name, svg]) => `<figure><figcaption>${h(s.title ?? f)}: ${h(name)}</figcaption>${svg}</figure>`).join('')}</section>`).join('')}`);
}
process.exitCode = errors ? 1 : 0;
