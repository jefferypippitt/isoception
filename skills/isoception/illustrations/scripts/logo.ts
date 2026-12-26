#!/usr/bin/env node
/**
 *   node logo.ts github vercel                      save these, with their light and dark versions
 *   node logo.ts --search git                       list what there is
 *   node logo.ts --file mark.svg [dark.svg] --name acme     the user's own
 *   --react      as React components, for a page or an interface 
 *   --wordmark   the logo with its name written out     -o dir   where to save (components/isoception/lib/logos)
 * Each one becomes <name>.ts, to import in a scene. Nothing is fetched when the scene is drawn.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { home } from '../../scripts/home.ts';
import { typesOf } from '../../scripts/load.ts';
import type { Art, Logo } from '../../scripts/types.ts';

type Attrs = [name: string, value: string][];
/** One entry of the library. */
type Found = { title: string; route: string | { light: string; dark: string }; wordmark?: string | { light: string; dark: string }; brandUrl?: string };

// the library of logos: the one address this skill fetches from
const HOST = 'svgl.app', API = `https://api.${HOST}`;
const TAGS = new Set('g path rect circle ellipse line polyline polygon defs linearGradient radialGradient stop clipPath mask use symbol pattern filter feBlend feColorMatrix feComposite feFlood feGaussianBlur feMerge feMergeNode feOffset'.split(' '));
const outside = (v: string) => /url\(\s*(?!["']?#)|@import|expression|javascript:|\\/i.test(v.replace(/&quot;|&apos;/g, "'"));

/** Someone else's SVG goes straight into a page, so only shapes, paint and links to itself get through. */
export function clean(svg: string): Art {
  if (/<style[\s>]/i.test(svg)) throw new Error('it is coloured by a stylesheet. Export it with "presentation attributes" instead');
  if (/<!ENTITY|<image[\s>]|<text[\s>]/i.test(svg)) throw new Error('it holds a picture or live text, not only shapes');
  const attrs = (t: string): Attrs => [...t.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => [m[1], (m[2] ?? m[3]).replace(/"/g, '&quot;').replace(/</g, '&lt;')]);
  const src = svg.replace(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<(title|desc|metadata|script|foreignObject)\b(?:[^>]*\/>|[\s\S]*?<\/\1\s*>)/gi, '');
  const root = src.match(/<svg\b([^>]*)>([\s\S]*)<\/svg>/i); if (!root) throw new Error('it is not an SVG');
  const own: Record<string, string | undefined> = Object.fromEntries(attrs(root[1])), box = own.viewBox?.trim().split(/[\s,]+/).map(Number) ?? [0, 0, parseFloat(own.width ?? ''), parseFloat(own.height ?? '')];
  if (box.length !== 4 || box.some((n) => !Number.isFinite(n)) || box[2] <= 0 || box[3] <= 0) throw new Error('it has no viewBox');
  const keep = (list: Attrs) => list.filter(([k, v]) => !/^on|^xmlns|^data-|^class$|^(?:xml|sodipodi|inkscape):/i.test(k) && !(/href$/i.test(k) && !v.startsWith('#')) && !outside(v)).map(([k, v]) => ` ${k}="${v}"`).join('');
  const body = (root[2].match(/<\/?[\w:-]+(?:"[^"]*"|'[^']*'|[^"'>])*>/g) ?? []).map((t) => {
    const [, end, tag] = t.match(/^<(\/?)([\w:-]+)/)!; if (!TAGS.has(tag)) return '';
    return end ? `</${tag}>` : `<${tag}${keep(attrs(t.slice(tag.length + 1)))}${/\/>$/.test(t) ? '/' : ''}>`;
  }).join('');
  if (!/<(path|rect|circle|ellipse|line|poly|use)/.test(body)) throw new Error('nothing is left to draw');
  // what the root says about paint goes on a group. With nothing said, SVG means black
  const paint = attrs(root[1]).filter(([k]) => /^(fill|stroke|color|opacity|style$)/.test(k)); if (!paint.some(([k]) => k === 'fill')) paint.push(['fill', '#000']);
  return { box, body: `<g${keep(paint)}>${body}</g>` };
}

/** The same logo as components: `SlackMark`, and `SlackMarkDark` if there is one. Their ids are their own, so both can be on one page. */
export function react(slug: string, logo: Logo) {
  const name = slug.replace(/(^|-)(\w)/g, (_, a, c) => c.toUpperCase()).replace(/^\d/, (d) => `Logo${d}`);
  const one = ({ box, body }: Art, tail: string) => { const own = (id: string) => `${slug}${tail && '-dark'}-${id}`;
    const html = body.replace(/(\s)id="([^"]+)"/g, (_, s, id) => `${s}id="${own(id)}"`).replace(/url\((?:&quot;|')?#([^)'&]+)(?:&quot;|')?\)/g, (_, id) => `url(#${own(id)})`).replace(/href="#([^"]+)"/g, (_, id) => `href="#${own(id)}"`);
    return `\nexport function ${name}Mark${tail}(props: SVGProps<SVGSVGElement>) {\n  return <svg viewBox="${box.join(' ')}" {...props} dangerouslySetInnerHTML={{ __html: ${JSON.stringify(html)} }} />;\n}\n`; };
  return `import type { SVGProps } from "react";\n${one(logo.light, '')}${logo.dark ? one(logo.dark, 'Dark') : ''}`;
}

async function main(args: string[]) {
  const names: string[] = [], files: string[] = [], opt: { out?: string; name?: string; wordmark?: boolean; react?: boolean; search?: string } = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '-o') opt.out = args[++i]; else if (a === '--name') opt.name = args[++i]; else if (a === '--wordmark') opt.wordmark = true; else if (a === '--react') opt.react = true; else if (a === '--search') opt.search = args[++i];
    else if (a === '--file') { while (args[i + 1] && !args[i + 1].startsWith('-')) files.push(args[++i]); } else if (a.startsWith('-')) throw new Error(`unknown option ${a}`); else names.push(a);
  }
  const out = opt.out ?? `${home()}/lib/logos`;
  const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const get = async (url: string | URL) => { const r = await fetch(url, { signal: AbortSignal.timeout(15000) }); if (r.status === 404) return null; if (!r.ok) throw new Error(`the library answered ${r.status}${r.status === 429 ? ': too many requests, wait a minute' : ''}`); return r; };
  const find = async (q: string): Promise<Found[]> => { const r = await get(`${API}?search=${encodeURIComponent(q)}`), list = r ? await r.json() : []; return Array.isArray(list) ? list : []; };
  // "nextjs" is "Next.js" there, which its search doesn't see. Asked for once, and only then
  let all: Promise<Found[]> | undefined; const everything = () => (all ??= get(API).then((r) => r?.json() ?? []));
  const save = (name: string, logo: Logo) => {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), path = `${out}/${slug}.${opt.react ? 'tsx' : 'ts'}`, head = `// ${logo.title}. Belongs to its owner: use it as it is.\n`, code = head + (opt.react ? react(slug, logo) : `import type { Logo } from "../define-illustration";\n\nexport default ${JSON.stringify(logo, null, 2)} satisfies Logo;\n`);
    const types = resolve(out, '../define-illustration.ts'); mkdirSync(resolve(out), { recursive: true }); writeFileSync(path, code); if (!opt.react && !existsSync(types)) writeFileSync(types, typesOf('define-illustration'));
    const [, , w, h] = logo.light.box; console.log(`wrote ${path} (${(code.length / 1024).toFixed(1)} KB, ${(w / h).toFixed(2)} wide to 1 high, ${logo.dark ? 'light and dark' : 'one version: check it on dark'})`);
    if (code.length > 20000) console.log('  large: use it once in a scene, not in a loop');
  };
  if (opt.search) { const list = await find(opt.search); console.log(list.length ? list.map((l) => `${l.title}${l.wordmark ? '  (has a wordmark)' : ''}`).join('\n') : 'nothing by that name'); return; }
  if (files.length) { if (!opt.name) throw new Error('--file needs a --name'); const [light, dark] = files.map((p) => clean(readFileSync(p, 'utf8'))); save(opt.name, { title: opt.name, light, ...(dark ? { dark } : {}) }); return; }
  if (!names.length) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\*\n/, '').replace(/^ \* ?/gm, '')); process.exitCode = 2; return; }
  for (const name of names) {
    try {
      const same = (l: Found) => key(l.title) === key(name), list = await find(name), hit = list.find(same) ?? (await everything()).find(same); if (!hit) throw new Error(list.length ? `no exact match. There is: ${list.slice(0, 8).map((l) => l.title).join(', ')}` : 'it is not there. Ask the user for the file, then use --file');
      const route = opt.wordmark ? hit.wordmark : hit.route; if (!route) throw new Error('it has no wordmark');
      const load = async (url: string) => { const u = new URL(url); if (u.hostname !== HOST) throw new Error(`unexpected address ${u.hostname}`); const r = await get(`${API}/svg/${u.pathname.replace(/^\/library\//, '')}`) ?? await get(u); if (!r) throw new Error('its file is missing'); return clean(await r.text()); };
      const both = typeof route === 'object' ? route : { light: route, dark: route }, light = await load(both.light), dark = both.dark !== both.light ? await load(both.dark) : null;
      save(opt.wordmark ? `${name}-wordmark` : name, { title: hit.title, ...(hit.brandUrl ? { rules: hit.brandUrl } : {}), light, ...(dark ? { dark } : {}) });
    } catch (e) { console.error(`${name}: ${(e as Error).message}`); process.exitCode = 1; }
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main(process.argv.slice(2)).catch((e: Error) => { console.error(e.message); process.exitCode = 1; });
