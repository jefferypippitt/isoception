/**
 * Where everything goes in a project: one folder, `isoception`, beside the project's other components.
 *   figures/ and illustrations/   what the pages import
 *   lib/                          what those are made from (figures/, illustrations/, logos/), and what they share
 */
import { existsSync, realpathSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const home = (root = '.') => (existsSync(join(root, 'src')) && !existsSync(join(root, 'components')) ? 'src/components/isoception' : 'components/isoception');
/** Is this the script that was started, and not one that another imports? Installers often put a link to the skill in a project, so it follows links. */
export const started = (url: string) => { try { return realpathSync(process.argv[1] ?? '') === realpathSync(fileURLToPath(url)); } catch { return false; } };
/** The way from a component to what it shares with others. Somewhere else than in the folder above, that is right beside it. */
export const toLib = (out: string) => (/(^|[\\/])isoception[\\/](figures|illustrations)[\\/][^\\/]+$/.test(out) ? '../lib' : '.');
/** Where a figure's component goes when the figure doesn't say: isoception/lib/figures/x.figure.ts -> isoception/figures/x.tsx */
export const outOf = (src: string) => { const m = basename(src).match(/^(.+)\.(?:figure|fold|curve)\.(ts|mjs|js)$/); return m && /(^|[\\/])isoception[\\/]lib[\\/]figures$/.test(dirname(src)) ? join(dirname(src), '../../figures', `${m[1]}.${m[2] === 'ts' ? 'tsx' : 'jsx'}`).replace(/\\/g, '/') : undefined; };
