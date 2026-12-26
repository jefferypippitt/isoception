#!/usr/bin/env node
// Checks pieces of interface against the guardrails in interface/index.md and interface/system.md.
//   node check-interface.ts components/isoception/illustrations/orders-feed.tsx components/isoception/illustrations/stock-alert.tsx
// Give it all the pieces of one page, in the order of the page: some rules are about how they go together.
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const STARTERS = join(dirname(fileURLToPath(import.meta.url)), '../interface/starters');
/** Each kind, and the one way it ends. */
export const KINDS: Record<string, string> = {
  alert: 'sides-bottom',
  feed: 'right-bottom',
  terminal: 'right-bottom',
  checklist: 'none',
  menu: 'none',
  thread: 'right-bottom',
  deck: 'none',
  picker: 'right-bottom',
  calculator: 'none',
  map: 'sides',
  window: 'bottom',
};
const MOVES_BY_ITSELF = /\buseClock\(/;

const NEVER: [pattern: RegExp, what: string][] = [
  [/\bmask-(?!none)[\w[-]/, 'a fade of its own. Use `fade` on Stage'],
  [/\b(backdrop-)?blur(-\w+|\()/, 'blur'],
  [/\b(bg-(linear|radial|conic|gradient)|(linear|radial|conic)-gradient)/, 'a gradient'],
  [/\b(-?(rotate|skew)-(?!none|0\b)|perspective|rotate[XYZ3]?d?\(|skew[XY]?\(|matrix)/, 'tilt or perspective. An interface is flat'],
  [/from ['"](lucide|@heroicons|react-icons|@tabler\/icons|@phosphor|@radix-ui\/react-icons|@hugeicons)/, 'an icon library. Use a name, or a real logo'],
  [/#[\da-f]{3,8}\b(?=['"\];])/i, 'a fixed colour. Use the theme, or --il-accent'],
  [/\p{Extended_Pictographic}/u, 'an emoji'],
  [/\btext-(base|lg|[2-9]xl)\b|\btext-\[(?!13px|52px|color|var)\d/, 'a text size that is not in the system: 12, 13, 14, or 20 for one number'],
  [/<img\b|next\/image/, 'a picture. Build it, or save a logo with logo.ts --react'],
];

/** Sentences of a starter that someone could forget to replace. */
const wordsOf = (code: string) =>
  new Set([...code.replace(/^\s*\/\/.*$/gm, '').matchAll(/"([A-Z][^"\n]*\s[^"\n]*)"/g)].map((match) => match[1]));

export type Piece = { name: string; kind?: string; fade?: string; moves: boolean; errors: string[] };

export function checkPiece(code: string, name = 'piece'): Piece {
  const errors: string[] = [];
  const kind = code.match(/^\/\/ Kind: ([\w-]+)/m)?.[1], ends = KINDS[kind ?? ''];
  if (!kind) errors.push('has no line `// Kind: <kind>`');
  else if (!ends) errors.push(`"${kind}" is not a kind. They are: ${Object.keys(KINDS).join(', ')}`);
  const section = code.match(/^\/\/ Section: (.*)/m)?.[1];
  if (!section || section.includes('<the title')) errors.push('has no copy in the line `// Section:`');
  if (/^\/\/ STARTER/m.test(code)) errors.push('still has the line `// STARTER`');

  if (ends && existsSync(join(STARTERS, `${kind}.tsx`))) {
    const left = [...wordsOf(readFileSync(join(STARTERS, `${kind}.tsx`), 'utf8'))].filter((words) => code.includes(`"${words}"`));
    if (left.length) errors.push(`still says what the starter says: ${left.slice(0, 3).map((words) => `"${words}"`).join(', ')}`);
  }
  const lines = code.split('\n');
  for (const [pattern, what] of NEVER) {
    const at = lines.findIndex((line) => !/^\s*(\/\/|\*|\/\*)/.test(line) && pattern.test(line));
    if (at >= 0) errors.push(`line ${at + 1}: ${what}`);
  }
  if ((code.match(/<Stage\b/g) ?? []).length !== 1) errors.push('has to have one Stage, from the kit');
  const fade = code.match(/<Stage\b[^>]*?\bfade="([\w-]+)"/)?.[1] ?? code.match(/\bfade="([\w-]+)"/)?.[1];
  if (ends && fade !== ends) errors.push(`fade is "${fade}". For ${kind} it is "${ends}"`);
  if (/\b(useClock|useState|useEffect)\(/.test(code) && !/^['"]use client['"]/m.test(code)) errors.push('needs "use client" at the top');
  return { name, kind, fade, moves: MOVES_BY_ITSELF.test(code), errors };
}

/** What only shows when you see them together, in the order of the page. */
export function checkPage(pieces: Omit<Piece, 'errors'>[]) {
  const errors: string[] = [];
  pieces.forEach(({ name, kind, fade }, index) => {
    const twin = pieces.findIndex((other) => other.kind === kind);
    if (kind && twin < index) errors.push(`${pieces[twin].name} and ${name} are both ${kind}. Give one another kind, or draw it`);
    const before = pieces[index - 1];
    if (before && fade !== 'none' && before.fade === fade) errors.push(`${before.name} and ${name} are next to each other and end the same way`);
  });
  if (pieces.length > 2 && pieces.every(({ fade }) => fade !== 'none')) errors.push('all of them fade. Show one that is complete');
  const moving = pieces.filter(({ moves }) => moves).length;
  if (pieces.length > 2 && moving > Math.ceil(pieces.length / 2)) errors.push(`${moving} of ${pieces.length} move by themselves. At most half should`);
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = process.argv.slice(2);
  const missing = files.filter((file) => !existsSync(file));
  if (!files.length) {
    console.error('Give it the files: node check-interface.ts components/isoception/illustrations/orders-feed.tsx');
    process.exit(2);
  }
  if (missing.length) {
    console.error(`Can't find ${missing.join(', ')}`);
    process.exit(2);
  }
  const pieces = files.filter((file) => basename(file) !== 'kit.tsx').map((file) => checkPiece(readFileSync(file, 'utf8').replaceAll('\r\n', '\n'), basename(file)));
  let bad = 0;
  for (const { name, kind, errors } of pieces) {
    console.log(errors.length ? `✗ ${name}` : `✓ ${name} (${kind})`);
    for (const error of errors) console.log(`    ${error}`);
    bad += errors.length;
  }
  for (const error of checkPage(pieces)) {
    console.log(`✗ together: ${error}`);
    bad++;
  }
  if (!bad) console.log('Now look at it: light, dark, and 390 wide.');
  process.exit(bad ? 1 : 0);
}
