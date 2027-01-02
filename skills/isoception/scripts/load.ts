/**
 * Reads a figure or an illustration. Both are TypeScript, and Node runs that as it is: nothing to build or install.
 * They are code, so each is read first (allowed.ts), and then runs in a process of its own that can do nothing but draw (box.ts).
 */
import { execFile } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import * as nodeModule from 'node:module';
import { dirname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Drawn } from '../illustrations/scripts/check.ts';
import type { Look } from '../illustrations/templates/illustration.ts';
import { allowed, onlyShapes } from './allowed.ts';
import { unpack } from './pack.ts';

/** The types that go into a project with what is written in them, by the name they are imported under. */
const TYPES = { 'define-figure': new URL('../examples/define-figure.ts', import.meta.url), illustration: new URL('../illustrations/templates/illustration.ts', import.meta.url), fold: new URL('../templates/fold.ts', import.meta.url), curve: new URL('../templates/curve.ts', import.meta.url) };
export type TypesName = keyof typeof TYPES;
export const typesOf = (name: TypesName) => readFileSync(TYPES[name], 'utf8').replace(/\r/g, '');
/** Where a file imports its types from, if that isn't there yet. */
export function missingTypes(path: string, name: TypesName) {
  if (!/\.ts$/.test(path) || !existsSync(path)) return null;
  const from = readFileSync(path, 'utf8').match(new RegExp(`from\\s+["'](\\.[^"']*\\/${name})["']`))?.[1], file = from && join(dirname(path), `${from}.ts`);
  return file && !existsSync(file) ? file : null;
}

// it is in Node from 22.18 on, and its types may be older than that
export const newer = nodeModule as unknown as { stripTypeScriptTypes(code: string): string };

type Result = { data?: unknown; drawing?: Drawn; error?: string };
const SKILL = fileURLToPath(new URL('..', import.meta.url)), BOX = fileURLToPath(new URL('./box.ts', import.meta.url));
/** Runs a drawing file where it can only read itself and the skill. It gets none of the user's settings, and a minute. */
const box = (path: string, moments?: number[], look?: Look) => inBox(allowed(path), moments, look);
export function inBox(files: string[], moments?: number[], look?: Look): Promise<Result> {
  const { SystemRoot } = process.env;
  const limits = ['--permission', '--disallow-code-generation-from-strings', `--allow-fs-read=${SKILL.endsWith(sep) ? SKILL : SKILL + sep}*`, ...files.map((f) => `--allow-fs-read=${f}`)];
  return new Promise((done, fail) => {
    execFile(process.execPath, [...limits, BOX, JSON.stringify({ files, moments, look })], { env: { NODE_NO_WARNINGS: '1', ...(SystemRoot ? { SystemRoot } : {}) } as unknown as NodeJS.ProcessEnv, encoding: 'utf8', timeout: 60000, maxBuffer: 2 ** 28, windowsHide: true }, (error, stdout, stderr) => {
      if (error?.killed) return fail(new Error('it was still not done after a minute'));
      if (!stdout) return fail(new Error(stderr.trim().split('\n').find((l) => /Error/.test(l)) ?? 'it stopped without a word'));
      if (stderr.trim()) console.error(stderr.trim());
      const result = unpack<Result>(stdout); if (result.error) fail(new Error(result.error)); else done(result);
    });
  });
}
/** What a figure's file has as its default export: only data. */
export async function load<T>(path: string): Promise<T> {
  const { data, drawing } = await box(path); if (drawing) throw new Error('this is an illustration: draw it with illustrations/scripts/draw.ts');
  return data as T;
}
/** An illustration, checked, with the pictures of its moments and of `more`, in its own look or in another. */
export async function loadDrawing(path: string, more?: number[], look?: Look): Promise<Drawn> {
  const { drawing } = await box(path, more, look); if (!drawing) throw new Error('it has no draw(t, pen). See references/pen.md');
  Object.values(drawing.frames).forEach(onlyShapes); return drawing;
}
