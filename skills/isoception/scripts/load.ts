/** Reads a figure or a scene. Both are TypeScript, and Node runs that as it is: nothing to build or install. */
import { existsSync, readFileSync } from 'node:fs';
import * as nodeModule from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/** The types that go into a project with what is written in them, by the name they are imported under. */
const TYPES = { 'define-figure': new URL('../examples/define-figure.ts', import.meta.url), 'define-illustration': new URL('../illustrations/examples/define-illustration.ts', import.meta.url), fold: new URL('../templates/fold.ts', import.meta.url) };
export type TypesName = keyof typeof TYPES;
export const typesOf = (name: TypesName) => readFileSync(TYPES[name], 'utf8').replace(/\r/g, '');
/** Where a file imports its types from, if that isn't there yet. */
export function missingTypes(path: string, name: TypesName) {
  if (!/\.ts$/.test(path) || !existsSync(path)) return null;
  const from = readFileSync(path, 'utf8').match(new RegExp(`from\\s+["'](\\.[^"']*\\/${name})["']`))?.[1], file = from && join(dirname(path), `${from}.ts`);
  return file && !existsSync(file) ? file : null;
}

// both are in Node from 22.18 on, and its types may be older than that
type Context = { parentURL?: string };
type Next = (spec: string, context: Context) => unknown;
export const newer = nodeModule as unknown as { registerHooks(hooks: { resolve(spec: string, context: Context, next: Next): unknown }): void; stripTypeScriptTypes(code: string): string };

let ready = false;
function prepare() {
  if (ready) return;
  ready = true;
  // a project that doesn't say "type": "module" gets a remark about speed for every file. It is of no use here
  const say = process.emitWarning.bind(process) as (...all: unknown[]) => void;
  process.emitWarning = ((...all: unknown[]) => { if (!all.includes('MODULE_TYPELESS_PACKAGE_JSON') && (all[1] as { code?: string } | undefined)?.code !== 'MODULE_TYPELESS_PACKAGE_JSON') say(...all); }) as typeof process.emitWarning;
  // imports need no extension, as in the project's own code
  newer.registerHooks({ resolve(spec, context, next) {
    try { return next(spec, context); } catch (error) {
      if (!/^\.\.?\//.test(spec) || !context.parentURL) throw error;
      for (const ext of ['.ts', '.mjs', '.js']) { const file = new URL(spec + ext, context.parentURL); if (existsSync(file)) return next(file.href, context); }
      const name = spec.split('/').at(-1) as TypesName; if (name in TYPES) return next(TYPES[name].href, context);
      throw error;
    }
  } });
}
/** What a file has as its default export. */
export async function load<T>(path: string): Promise<T> {
  prepare();
  return ((await import(pathToFileURL(resolve(path)).href)) as { default: T }).default;
}
