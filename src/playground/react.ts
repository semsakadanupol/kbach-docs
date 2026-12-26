// React mode: the reader writes App.jsx (or App.tsx), and the canvas runs real React. Classes in
// the source get their CSS up front (scriptCandidates reads every quoted string), and classes React
// adds later are reported by the canvas and get theirs then.
//
// React comes from esm.sh, pinned, through an import map in the canvas. The compiled App is the
// canvas's module script, so error lines map as in HTML mode; a few lines at its end mount the
// default export into #root.

export const REACT_VERSION = '19.2.0';

const IMPORTS = {
  react: `https://esm.sh/react@${REACT_VERSION}`,
  'react/': `https://esm.sh/react@${REACT_VERSION}/`,
  'react-dom': `https://esm.sh/react-dom@${REACT_VERSION}`,
  'react-dom/': `https://esm.sh/react-dom@${REACT_VERSION}/`,
};

/**
 * The import map that lets `import { useState } from 'react'` work in the canvas (and in an
 * exported file), with `extra` entries: '@kbach/react' (kbachModule.ts's data: URL), or a React
 * Native page's 'react-native' and '@kbach/react-native' (nativeModule.ts).
 */
export function importMap(extra: Record<string, string> = {}): string {
  return '<script type="importmap">' + JSON.stringify({ imports: { ...IMPORTS, ...extra } }) + '</script>';
}

/** index.html for a React page: the element the App is mounted in. */
export const REACT_INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React page</title>
  </head>
  <body>
    <!-- App.jsx is mounted here -->
    <div id="root"></div>
  </body>
</html>
`;

/**
 * A React page's index.html made from an HTML page's: REACT_INDEX_HTML with its <html>, <title>
 * and <body> tags (its body's classes, its language) and the <link>s in its head (its fonts), so
 * both look the same.
 */
export function reactIndexFor(html: string): string {
  const tag = (name: string) => new RegExp('<' + name + '(?:\\s[^>]*)?>', 'i').exec(html)?.[0];
  const title = /<title>[\s\S]*?<\/title>/i.exec(html)?.[0];
  const head = /<head[\s>][\s\S]*?<\/head>/i.exec(html)?.[0] ?? '';
  const links = [...head.matchAll(/^([ \t]*)<link\b[^>]*>/gim)].map((m) => '    ' + m[0].trim());
  let page = REACT_INDEX_HTML;
  const htmlTag = tag('html');
  const bodyTag = tag('body');
  if (htmlTag) page = page.replace('<html lang="en">', htmlTag);
  if (title) page = page.replace('<title>React page</title>', title);
  if (links.length) page = page.replace('  </head>', links.join('\n') + '\n  </head>');
  if (bodyTag) page = page.replace('<body>', bodyTag);
  return page;
}

/**
 * The compiled App, with the lines that mount it. The component is what the file exports by
 * default: a named one (export default function App) keeps its name; an unnamed default
 * export (an arrow function) is given one. Added on the last line, so line numbers don't move.
 */
export function withMount(code: string): { code: string; error?: string } {
  let name: string | null = null;
  const named = /\bexport\s+default\s+(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)/.exec(code) ?? /\bexport\s+default\s+class\s+([A-Za-z_$][\w$]*)/.exec(code);
  if (named) name = named[1];
  else {
    const ident = /\bexport\s+default\s+([A-Za-z_$][\w$]*)\s*;?\s*$/m.exec(code);
    if (ident && !['function', 'class', 'async'].includes(ident[1])) name = ident[1];
  }
  if (!name && /\bexport\s+default\b/.test(code)) {
    code = code.replace(/\bexport\s+default\b/, 'const __KbachApp =');
    name = '__KbachApp';
  }
  if (!name) return { code, error: 'App.jsx needs a component to show: export default function App() { … }' };
  const mount =
    "import { createRoot as __kbCreateRoot } from 'react-dom/client'; import { jsx as __kbJsx } from 'react/jsx-runtime'; " +
    "__kbCreateRoot(document.getElementById('root') ?? document.body.appendChild(document.createElement('div'))).render(__kbJsx(" + name + ', {}));';
  return { code: code.replace(/\s*$/, '') + '\n' + mount + '\n' };
}

/** Every className="…" (or className={'…'}) value in `source` with exactly these classes. */
function classLiterals(source: string, want: string): { from: number; to: number }[] {
  const found: { from: number; to: number }[] = [];
  for (const m of source.matchAll(/\bclassName\s*=\s*(?:\{\s*)?(["'`])((?:(?!\1)[^\\$])*)\1/g)) {
    if (m[2].split(/\s+/).filter(Boolean).sort().join(' ') !== want) continue;
    const from = m.index! + m[0].length - 1 - m[2].length;
    found.push({ from, to: from + m[2].length });
  }
  return found;
}

/**
 * Where exactly these classes are written as one className="…" value, in App.jsx or one of the
 * reader's files (a component): the Inspector's way to change a React element's classes in the
 * code. `files` is each file's key (whatever names it to the caller) and text. Null when no
 * literal has them (classes built with clsx(), a variable or state) or more than one does (it
 * can't tell which element is which).
 */
export function classLiteralIn<K extends string>(files: [K, string][], classes: string[]): { file: K; from: number; to: number } | null {
  const want = [...classes].sort().join(' ');
  if (!want) return null;
  const found = files.flatMap(([file, text]) => classLiterals(text, want).map((at) => ({ file, ...at })));
  return found.length === 1 ? found[0] : null;
}

/**
 * The class lists written in JSX (className="…", className={'…'}, className={`…`} without
 * ${…}, and the string arguments of clsx() / cn()), as <div class="…"> markup: what the React
 * Native tab turns into style objects, one per distinct list.
 */
export function jsxClassMarkup(source: string): string {
  const lists: string[] = [];
  for (const m of source.matchAll(/\bclassName\s*=\s*(?:\{\s*)?(["'`])((?:(?!\1)[^\\$]|\\.)*)\1/g)) lists.push(m[2]);
  for (const m of source.matchAll(/\b(?:clsx|cn)\(([^)]*)\)/g)) for (const s of m[1].matchAll(/(["'`])((?:(?!\1)[^\\$])*)\1/g)) lists.push(s[2]);
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return lists
    .map((l) => l.trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .map((l) => '<div class="' + esc(l) + '"></div>')
    .join('\n');
}
