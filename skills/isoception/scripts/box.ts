/**
 * The one place where a drawing file runs. load.ts starts this in a process of its own, where Node allows no writing, no other programs, and no reading
 * outside the skill and the files of the drawing. Before the file runs, what could reach the internet goes too: every import but its own, `fetch`, `process`.
 * What comes back is data, as text. The file never chooses where that is saved.
 */
import * as nodeModule from 'node:module';
import { extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { helperOf } from './allowed.ts';
import { inspect } from '../illustrations/scripts/check.ts';
import type { Illustration, Look } from '../illustrations/templates/illustration.ts';
import { pack } from './pack.ts';

const own = process, { files, moments, look } = JSON.parse(own.argv[2]) as { files: string[]; moments?: number[]; look?: Look }, may = new Set(files.map((f) => pathToFileURL(f).href));
const send = (result: unknown) => new Promise<void>((done) => { own.stdout.write(pack(result), () => done()); });

// it is in Node from 22.15 on, and its types may be older than that
type Found = { url: string; shortCircuit?: boolean };
type Hooks = { resolve(spec: string, context: object, next: (spec: string, context: object) => Found): Found; load(url: string, context: object, next: (url: string, context: object) => unknown): unknown };
(nodeModule as unknown as { registerHooks(hooks: Hooks): void }).registerHooks({
  resolve(spec, context, next) {
    if (!/^(\.\.?\/|file:)/.test(spec)) throw new Error(`it imports "${spec}"`);
    let to: Found | undefined;
    for (const end of ['', '.ts', '.mjs', '.js']) { try { const it = next(spec + end, context); if (may.has(it.url)) return it; to = it; } catch { /* the next one */ } }
    const helper = helperOf(spec); if (helper && !to) return { url: helper.href, shortCircuit: true };
    throw new Error(`it imports "${spec}"`);
  },
  // always as a module: the older kind comes with a way to import anything
  load: (url, context, next) => next(url, { ...context, format: extname(fileURLToPath(url)) === '.ts' ? 'module-typescript' : 'module' }),
});
for (const name of ['process', 'fetch', 'WebSocket', 'EventSource', 'XMLHttpRequest', 'navigator', 'BroadcastChannel', 'Request', 'Response', 'global', 'require', 'module', 'localStorage', 'sessionStorage']) Reflect.deleteProperty(globalThis, name);
const say = (...words: unknown[]) => { own.stderr.write(`${words.map(String).join(' ')}\n`); };
Object.defineProperty(globalThis, 'console', { value: { log: say, info: say, warn: say, error: say, debug: say } });

try {
  const it = ((await import(pathToFileURL(files[0]).href)) as { default: unknown }).default;
  await send(typeof (it as Illustration | undefined)?.draw === 'function' ? { drawing: inspect(it as Illustration, moments, look) } : { data: it });
} catch (error) { await send({ error: String((error as Error)?.message ?? error) }); }
own.exit();
