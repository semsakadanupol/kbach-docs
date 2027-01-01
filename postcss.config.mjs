// Kbach's PostCSS plugin fills src/app/globals.css (between the kbach:start / kbach:end markers)
// with the CSS for every class in src/, using kbach.config.js.
//
// Page text lives in content/*.md, outside src/, so classes in code samples never reach the
// stylesheet. The classes of ```preview fences are safelisted, so a preview has its size from the
// first paint, no engine is loaded for it, and the page doesn't grow under the reader. So are the
// classes the "::animations" tiles play.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { classesWithOffsets } from 'kbach-react/tools';
import { expandClasses } from './src/reference/expand.ts';
import { onPickedScreen } from './src/reference/screens.ts';

// (Next.js runs this from this folder)
const content = join(process.cwd(), 'content');

// The classes a preview's `class` stands for: a variant group (`hover:(a b)`) is its flat
// classes, as Preview.tsx renders it. Each also as it's written when the reader picks a screen.
function previewClasses() {
  const out = new Set();
  for (const file of readdirSync(content).filter((f) => f.endsWith('.md'))) {
    const md = readFileSync(join(content, file), 'utf8').replace(/\r\n/g, '\n');
    for (const line of md.matchAll(/^::animations (.+)$/gm)) for (const name of expandClasses(line[1])) out.add('animate-' + name);
    for (const block of md.matchAll(/^```preview[^\n]*\n([\s\S]*?)^```/gm)) {
      for (const attr of block[1].matchAll(/\sclass="([^"]*)"/g)) {
        for (const { cls } of classesWithOffsets(attr[1])) out.add(cls).add(onPickedScreen(cls));
      }
    }
  }
  return [...out].sort();
}

const config = { plugins: { 'kbach-react/postcss': { safelist: previewClasses() } } };
export default config;
