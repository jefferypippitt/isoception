/**
 * What a drawing file may contain: shapes, numbers and words, and imports of the skill's own helpers or of files beside it that follow the same rule.
 * An agent writes these files after reading web pages, so nothing in one gets to reach the internet, the computer or the page around the drawing.
 * This reads the file and doesn't run it. It can't catch everything: box.ts, where the file then runs, is the wall behind it.
 */
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { basename, dirname, extname, resolve } from 'node:path';

const HELPERS: Record<string, URL> = { 'define-figure': new URL('../examples/define-figure.ts', import.meta.url), illustration: new URL('../illustrations/templates/illustration.ts', import.meta.url), fold: new URL('../templates/fold.ts', import.meta.url), curve: new URL('../templates/curve.ts', import.meta.url) };
/** `window` and `top` are also words for things in a drawing, so those count only where they are used as the browser's. */
const used = (word: string) => new RegExp(`\\b${word}\\s*(?:\\?\\.|\\.(?=[\\w$])|\\[)|(?:=|=>|\\()\\s*${word}\\s*[;,)]`);
const NEVER: [what: string, found: RegExp][] = [
  ...['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'WebTransport', 'RTCPeerConnection', 'sendBeacon', 'importScripts', 'SharedWorker', 'globalThis', 'getBuiltinModule', 'localStorage', 'sessionStorage', 'indexedDB', 'innerHTML', 'outerHTML', 'insertAdjacentHTML'].map((word): [string, RegExp] => [word, new RegExp(`\\b${word}\\b`)]),
  ...['process', 'window', 'document', 'navigator', 'location', 'module'].map((word): [string, RegExp] => [word, used(word)]),
  ['require', /\brequire\s*\(/], ['import()', /\bimport\s*\(/], ['eval', /\beval\s*\(|\(\s*0\s*,\s*eval\s*\)/], ['Function', /\bFunction\s*(?:\(|`)/], ['Worker', /\bnew\s+Worker\b/],
  ['constructor', /\.\s*constructor\b|["'`]constructor["'`]/], ['a letter written as a code', /\\u(?:00[4-7][0-9a-f]|\{0*[4-7][0-9a-f]\})|\\x[4-7][0-9a-f]/i],
  ['a script', /<\s*script|javascript:/i], ['a page inside the picture', /<\s*(?:iframe|foreignObject|object|embed)\b/i], ['something that runs on an event', /[\s"'`]on(?:load|error|click|begin|end|repeat|focus\w*|mouse\w+|pointer\w+)\s*=\s*\\?["'`]/i],
];
const found = (code: string) => code.split(/\r?\n/).flatMap((line, i) => NEVER.filter(([, re]) => re.test(line)).map(([what]) => ({ what, line: i + 1 })));

export const helperOf = (spec: string) => { const name = spec.split('/').at(-1)!.replace(/\.ts$/, ''); return Object.hasOwn(HELPERS, name) ? HELPERS[name] : undefined; };
const real = (path: string) => { try { return realpathSync(path); } catch { return path; } };

/** Reads a drawing and everything it imports. Gives back those files, or stops with the line that has to go. */
export function allowed(file: string): string[] {
  const seen = new Set<string>(), refuse = (path: string, line: number, why: string) => { throw new Error(`line ${line}${path === real(resolve(file)) ? '' : ` of ${basename(path)}`} ${why}. A drawing has only shapes, numbers and words in it, so it was not run. Take that out; don't work around it`); };
  const visit = (path: string) => {
    if (seen.has(path)) return; seen.add(path);
    const code = readFileSync(path, 'utf8'), lineOf = (at: number) => code.slice(0, at).split('\n').length;
    // the project has its own copy of a helper, which plays in the browser: it may use what the skill's copy uses
    const helper = helperOf(path.replace(/\\/g, '/')), known = new Set(helper ? found(readFileSync(helper, 'utf8')).map((f) => f.what) : []);
    for (const { what, line } of found(code)) if (!known.has(what)) refuse(path, line, `has ${/^[a-z]+ /.test(what) ? what : `"${what}"`} in it`);
    for (const m of code.matchAll(/\b(?:import|export)\b(?!\s*type\b)(?:[^'"`;()=]*?\bfrom)?\s*(["'])([^"'\n]+)\1/g)) {
      const spec = m[2], line = lineOf(m.index), base = resolve(dirname(path), spec);
      if (!/^\.\.?\//.test(spec)) refuse(path, line, `imports "${spec}"`);
      const next = [base, `${base}.ts`, `${base}.mjs`, `${base}.js`].find((p) => /^\.(ts|mjs|js)$/.test(extname(p)) && existsSync(p));
      if (next) visit(real(next)); else if (!helperOf(spec)) refuse(path, line, `imports "${spec}", which isn't there`);
    }
  };
  if (!existsSync(file)) throw new Error("there is no such file");
  visit(real(resolve(file)));
  return [...seen];
}

/** For a page that shows a drawing on this computer: it may load only pictures from here, and send nothing. */
export const SHUT = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob: file:; form-action 'none'; base-uri 'none'">`;
/** What came out of the box: only shapes. A picture that loads or runs something is not one. */
export function onlyShapes(svg: string) {
  const bad = svg.match(/<\s*\/?\s*(?:script|foreignObject|iframe|object|embed)\b|\son[a-z]+\s*=|javascript:|@import|(?:href|src)\s*=\s*["']?(?!["']?(?:#|data:image\/))[^\s"'>]+|url\(\s*(?:&quot;|["'])?(?!(?:&quot;|["'])?(?:#|data:image\/))[^)]*\)/i);
  if (bad) throw new Error(`the picture has more in it than shapes: ${bad[0].trim().slice(0, 60)}`);
  return svg;
}
