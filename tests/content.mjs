// The docs' pages against the engine: every class in a live example, a ::classes table or an ::animations gallery makes CSS
// (or is only a name the example uses, listed here), every marked class is in its example, and every
// link goes to a page and a section that exist.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { generate_css } from 'kbach-core-engine/node';
import { classesWithOffsets, withColorVariables } from 'kbach-react/tools';
import { createRequire } from 'node:module';
import { expandClasses } from '../src/reference/expand.ts';
import { themeFromConfig } from '../src/playground/config.ts';

// (the site's own theme: a few pages show a config's colors live)
const theme = JSON.stringify(withColorVariables(themeFromConfig(createRequire(import.meta.url)('../kbach.config.js'))));
const root = join(import.meta.dirname, '..', 'content');
const pages = Object.fromEntries(readdirSync(root).filter((f) => f.endsWith('.md')).map((f) => [f.slice(0, -3), readFileSync(join(root, f), 'utf8').replace(/\r\n/g, '\n')]));
const bad = [];

/** Names with no CSS of their own: for a parent or a sibling to look at. */
const NAMES = /^(group|peer|not-prose)(\/[\w-]+)?$/;
const known = new Map();
const makesCss = (cls) => {
  if (!known.has(cls)) known.set(cls, NAMES.test(cls) || JSON.parse(generate_css(cls, theme)).rules.length > 0);
  return known.get(cls);
};

const slug = (t) => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');
const ids = Object.fromEntries(
  Object.entries(pages).map(([name, text]) => {
    const prose = text.replace(/^```[\s\S]*?^```/gm, '');
    return [name, new Set([...prose.matchAll(/^#{2,4} (.*?)\s*(?:\{#([\w-]+)\})?$/gm)].map((m) => m[2] ?? slug(m[1].replace(/`/g, ''))))];
  }),
);

let examples = 0;
for (const [name, text] of Object.entries(pages)) {
  for (const [, info, html] of text.matchAll(/^```preview([^\n]*)\n([\s\S]*?)^```/gm)) {
    examples++;
    const used = new Set();
    for (const [, cls] of html.matchAll(/\sclass="([^"]*)"/g)) for (const c of classesWithOffsets(cls)) used.add(c.cls);
    for (const c of used) if (!makesCss(c)) bad.push(name + ': no CSS for "' + c + '" in an example');
    for (const [, src] of html.matchAll(/ src="(\/[^"]+)"/g)) if (!existsSync('public' + src)) bad.push(name + ': no picture ' + src);
    for (const c of info.match(/mark="([^"]*)"/)?.[1].split(/[\s()]+/).filter(Boolean) ?? []) if (!html.split(/[\s"()]+/).includes(c)) bad.push(name + ': "' + c + '" is marked but not in the example');
  }
  for (const [, args] of text.matchAll(/^::classes (.*)$/gm)) for (const c of expandClasses(args)) if (!makesCss(c)) bad.push(name + ': no CSS for "' + c + '" in a class table');
  for (const [, args] of text.matchAll(/^::animations (.*)$/gm)) for (const c of expandClasses(args)) if (!makesCss('animate-' + c)) bad.push(name + ': no animation "' + c + '"');
  const prose = text.replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`\n]*`/g, '');
  for (const [, href] of prose.matchAll(/\]\((\/[^)\s]*|#[^)\s]*)\)/g)) {
    const [path, hash] = href.split('#');
    const page = path === '' ? name : path.slice(1).split('?')[0];
    if (['', 'kbach-icons', 'llms.txt', 'llms-full.txt'].includes(page) && path !== '') continue;
    if (!pages[page]) bad.push(name + ': a link to ' + href + ', no such page');
    else if (hash && !ids[page].has(hash)) bad.push(name + ': a link to ' + href + ', no such section');
  }
}
if (bad.length) {
  console.log(bad.map((b) => 'FAIL ' + b).join('\n'));
  process.exit(1);
}
console.log('content: ' + examples + ' examples and ' + Object.keys(pages).length + ' pages: every class makes CSS, every link lands. all passed');
