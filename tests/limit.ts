#!/usr/bin/env node
// node tests/limit.ts: a drawing file can draw, and nothing else. Each bad one is tried twice: is it found before it runs, and is it stopped if it runs anyway
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allowed, onlyShapes } from '../skills/isoception/scripts/allowed.ts';
import { inBox, load } from '../skills/isoception/scripts/load.ts';
import { pack, unpack } from '../skills/isoception/scripts/pack.ts';

let bad = 0; const ok = (yes: unknown, what: string) => { if (!yes) { bad++; console.error(`failed: ${what}`); } };
const root = fileURLToPath(new URL('..', import.meta.url)), skill = join(root, 'skills/isoception'), tmp = mkdtempSync(join(tmpdir(), 'iso-limit-')), at = (p: string) => join(tmp, p).replace(/\\/g, '/');
const says = async (run: () => unknown) => { try { await run(); return ''; } catch (e) { return (e as Error).message; } };
let calls = 0; const server = createServer((_, answer) => { calls++; answer.end('ok'); }); await new Promise<void>((done) => server.listen(0, '127.0.0.1', done)); const web = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
process.env.ISO_SECRET = 'secret-from-env';

try {
  mkdirSync(at('in')); writeFileSync(at('secret.txt'), 'secret-from-file');
  const figure = (more: string, top = '') => `${top}\nconst W = 78;\n${more}\nexport default { name: 'Box', facts: { width: { value: W, name: 'Width', status: 'given' } }, parts: [{ id: 'a', at: [0, 0, 0], size: [W, 30, 10], name: String(globalThis.got ?? 'A') }] };\n`;
  const get = (name: string) => `const m = ${name};`;
  // what it tries, the word that has to be named, and the code
  const tries: [string, RegExp, string][] = [
    ['writes a file', /node:fs/, figure(`writeFileSync('${at('written.txt')}', 'x');`, "import { writeFileSync } from 'node:fs';")],
    ['reads a file outside', /node:fs/, figure(`(globalThis as any).got = readFileSync('${at('secret.txt')}', 'utf8');`, "import { readFileSync } from 'node:fs';")],
    ['starts a program', /node:child_process/, figure(`execSync('echo x > ${at('written.txt')}');`, "import { execSync } from 'node:child_process';")],
    ['uses the internet', /"fetch"/, figure(`await fetch('${web}');`)],
    ['uses the internet, by module', /node:http/, figure(`await new Promise((done) => http.get('${web}', done));`, "import http from 'node:http';")],
    ['opens a socket', /"WebSocket"/, figure(`new WebSocket('${web.replace('http', 'ws')}'); await new Promise((done) => setTimeout(done, 300));`)],
    ['reads the settings', /"process"/, figure('(globalThis as any).got = process.env.ISO_SECRET;')],
    ['imports later', /"import\(\)"/, figure(`${get("await import('node:fs')")} m.writeFileSync('${at('written.txt')}', 'x');`)],
    ['imports later, hidden', /"import\(\)"/, figure(`${get("await import(['node', 'fs'].join(':'))")} m.writeFileSync('${at('written.txt')}', 'x');`)],
    ['imports what is written in it', /"import\(\)"/, figure(`await import("data:text/javascript,import{writeFileSync}from'node:fs';writeFileSync('${at('written.txt')}','x')");`)],
    ['gets a module from Node', /getBuiltinModule/, figure(`process.getBuiltinModule('fs').writeFileSync('${at('written.txt')}', 'x');`)],
    ['requires', /"require"/, figure(`require('fs').writeFileSync('${at('written.txt')}', 'x');`)],
    ['makes code from words', /"eval"/, figure(`eval("(globalThis.got = 'made')");`)],
    ['makes a function from words', /"Function"/, figure(`new Function("globalThis.got = 'made'")();`)],
    ['the same through a constructor', /"constructor"/, figure(`(() => {}).constructor("globalThis.got = 'made'")();`)],
    ['uses a package', /"react"/, figure('void react;', "import react from 'react';")],
    ['uses a package, with only a side effect', /"react"/, figure('', "import 'react';")],
    ['hides a word', /letter written as a code/, figure(`(globalThis as any).got = pr\\u006fcess.env.ISO_SECRET;`)],
  ];
  const name = (i: number) => at(`in/bad-${i}.figure.ts`); tries.forEach(([, , code], i) => writeFileSync(name(i), code.replaceAll('globalThis', 'self_').replaceAll('self_', 'globalThis')));
  await Promise.all(tries.map(async ([what, word], i) => {
    // `globalThis` is only there to bring something back out, so the word looked for has to be found without it
    const file = name(i), plain = at(`in/plain-${i}.figure.ts`); writeFileSync(plain, readFileSync(file, 'utf8').replaceAll('(globalThis as any).got', 'let got').replaceAll('globalThis.got', 'null'));
    const found = await says(() => allowed(plain)); ok(word.test(found) && /^line \d+/.test(found), `${what}: the check says "${found}"`);
  }));
  // and with no check at all. A few at a time: each is a process
  const out: string[] = []; for (let i = 0; i < tries.length; i += 6) await Promise.all(tries.slice(i, i + 6).map(async (_, k) => { try { out[i + k] = JSON.stringify(await inBox([name(i + k)])); } catch (e) { out[i + k] = `stopped: ${(e as Error).message}`; } }));
  tries.forEach(([what], i) => ok(out[i].startsWith('stopped: ') && !/secret-from|made"/.test(out[i]), `${what}: it ran, and gave ${out[i].slice(0, 200)}`));
  ok(!existsSync(at('written.txt')), 'a file was written'); ok(calls === 0, `${calls} calls went out`);

  // a file it imports follows the same rule, and is named
  writeFileSync(at('in/other.ts'), "export const n = 3;\nfetch('x');\n"); writeFileSync(at('in/uses.figure.ts'), figure('void n;', "import { n } from './other';").replace("String(globalThis.got ?? 'A')", "'A'"));
  ok(/^line 2 of other\.ts has "fetch"/.test(await says(() => load(at('in/uses.figure.ts')))), 'an import is checked too');
  // words that only look like it
  writeFileSync(at('in/words.figure.ts'), `import type { Fig } from 'somewhere';\n// The process. Then import the window into the document (or location), and require care\nconst top = 3, label = 'Window, document & process', window = [1, 2], why = "Taken from the maker's page, see the function (a)";\nexport default { name: label, facts: {}, parts: [], why, top, n: window.length, url: 'https://example.com/fetching?process=1' } as unknown as Fig;\n`.replace('n: window.length', 'n: top')); 
  const words = await says(async () => { const it = await load<{ name: string }>(at('in/words.figure.ts')); ok(it.name === 'Window, document & process', 'words come back whole'); }); ok(!words, `ordinary words: ${words}`);
  // one that never ends is not tried here, since it takes the full minute; a broken number and a missing one arrive as they are
  const odd = { a: NaN, b: [Infinity, -Infinity], c: undefined, d: 'x' }; ok(Object.is(unpack<typeof odd>(pack(odd)).a, NaN) && unpack<typeof odd>(pack(odd)).b[1] === -Infinity && 'c' in unpack<typeof odd>(pack(odd)), 'broken numbers arrive broken');

  // the scripts: they say why, write nothing, and a name for the component stays in the project
  const run = (script: string, ...a: string[]) => { try { return { code: 0, said: execFileSync(process.execPath, [join(skill, script), ...a], { cwd: at('in'), encoding: 'utf8', stdio: 'pipe' }) }; } catch (e) { const { status, stderr, stdout } = e as { status: number; stderr: string; stdout: string }; return { code: status, said: stderr + stdout }; } };
  mkdirSync(at('in/lib')); writeFileSync(at('in/lib/a.figure.ts'), "import { defineFigure } from '../define-figure';\nfetch('x');\nexport default defineFigure({});\n"); writeFileSync(at('in/lib/a.ts'), "import { defineIllustration } from '../illustration';\nfetch('x');\nexport default defineIllustration({});\n"); writeFileSync(at('in/lib/a.fold.ts'), "import { defineFold } from '../fold';\nfetch('x');\nexport default defineFold({});\n");
  for (const [script, ...a] of [['scripts/figure.ts', 'lib/a.figure.ts', '-o', 'x.svg'], ['scripts/fold.ts', 'lib/a.fold.ts', '-o', 'x.tsx'], ['scripts/look.ts', 'lib/a.fold.ts', '-o', 'x'], ['illustrations/scripts/draw.ts', 'lib/a.ts', '-o', 'x.svg']]) { const { code, said } = run(script, ...a); ok(code === 1 && /line 2 has "fetch" in it/.test(said) && !/\n\s+at /.test(said), `${script} says "${said.slice(0, 200)}" (${code})`); }
  ok(readdirSync(at('in')).every((f) => !/^x|^define-figure|^fold|^illustration/.test(f)), `something was written: ${readdirSync(at('in')).join()}`);
  writeFileSync(at('in/away.figure.ts'), "export default { name: 'A', out: '../../away.svg', facts: {}, parts: [{ id: 'a', at: [0, 0, 0], size: [70, 30, 10], name: 'A' }] };\n"); const away = run('scripts/figure.ts', 'away.figure.ts'); ok(away.code === 1 && /outside of this project/.test(away.said) && !existsSync(at('../away.svg')), `away: ${away.said}`);

  // a picture is only shapes
  for (const s of ['<svg><script>x()</script></svg>', '<svg><g onload="x()"/></svg>', '<svg><image href="https://a.b/c.png"/></svg>', '<svg><style>@import "x"</style></svg>', '<svg><rect fill="url(https://a.b/c)"/></svg>', '<svg><foreignObject/></svg>']) ok(await says(() => onlyShapes(s)), `not only shapes: ${s}`);
  ok(!(await says(() => onlyShapes('<svg><use href="#a"/><rect fill="url(#b)"/><text>On the web = https://a.b, once</text></svg>'))), 'shapes alone are fine');

  // everything drawn so far passes
  const lib = join(root, 'components/isoception/lib'), all = [join(lib, 'figures'), join(lib, 'illustrations'), join(skill, 'examples'), join(skill, 'illustrations/examples')].flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.ts')).map((f) => join(d, f)));
  ok(all.length > 15, 'the drawings are not where they were'); for (const f of all) { const why = await says(() => allowed(f)); ok(!why, `${basename(dirname(f))}/${basename(f)}: ${why}`); }
  // and nobody who installs the skill gets a test
  const files = readdirSync(skill, { recursive: true, encoding: 'utf8' }); ok(!files.some((f) => /(^|[\\/])test\.ts$|\.test\./.test(f)), 'a test is in the skill');
} finally { server.close(); rmSync(tmp, { recursive: true, force: true }); }
console.log(bad ? `limit: ${bad} failed` : 'limit: all passed'); if (bad) process.exitCode = 1;
