// Runs after `next build`. Puts each page's CSS in the page, so the first paint needs only the HTML
// and no extra round trip.
//
// Only the rules the page can use go in: a rule stays when every class in its selector appears in
// the page's HTML or in the scripts it loads, now or later.
//
// The <link> stays, because React looks for it when it starts and adds its own otherwise. It's
// `disabled` (not applied) and media="print" (fetched last). fullCss.ts turns it on at the first
// scroll, touch, key or mouse move, so pages opened from a link have every rule.
//
// Not Next.js's `experimental.inlineCss`: it also copies the CSS twice into the page data.
import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import postcss from 'postcss';

const out = join(process.cwd(), 'out');
// (an old release's copy has its folder in front: /v0.0.1/_next/…)
const BASE = process.env.KBACH_DOCS_BASE ?? '';
const LINK = /<link rel="stylesheet" href="((?:\/v[\w.-]+)?\/_next\/static\/[^"]+\.css)" data-precedence="([^"]+)"\/>/g;
const SCRIPT = /static\/chunks\/[\w.-]+\.js/g;
const files = new Map();
const sheets = new Map();
let pages = 0;
let before = 0;
let after = 0;

/** A file under out/, read once. */
function read(href) {
  if (BASE && href.startsWith(BASE)) href = href.slice(BASE.length);
  if (!files.has(href)) files.set(href, readFileSync(join(out, href), 'utf8'));
  return files.get(href);
}

/**
 * The scripts the page loads, and every chunk they can load later (named inside another chunk as
 * "static/chunks/….js").
 */
function scriptsOf(html) {
  const found = new Set();
  const todo = [html];
  while (todo.length) {
    for (const name of todo.pop().match(SCRIPT) ?? []) {
      if (found.has(name)) continue;
      found.add(name);
      todo.push(read('/_next/' + name));
    }
  }
  return [...found].map((name) => read('/_next/' + name));
}

/** A stylesheet, parsed once. `</style` can't appear in it, or the tag would end early. */
function sheet(href) {
  if (!sheets.has(href)) {
    const text = read(href);
    if (/<\/style/i.test(text)) throw new Error('inline-css: ' + href + ' contains "</style"');
    sheets.set(href, postcss.parse(text));
  }
  return sheets.get(href);
}

/**
 * Every word in `text` that could be a class, split with and without ' as a break, since a class
 * can hold one (content-['x']). An extra rule is harmless; a missing one isn't.
 */
function words(text) {
  const decoded = text
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
  const found = new Set();
  for (const t of [text, decoded]) {
    for (const w of t.split(/[\s"`\\]+/)) found.add(w);
    for (const w of t.split(/[\s"'`\\]+/)) found.add(w);
  }
  return found;
}

function unescape(name) {
  return name.replace(/\\([0-9a-fA-F]{1,6}) ?|\\(.)/g, (_, hex, ch) => (hex ? String.fromCodePoint(parseInt(hex, 16)) : ch));
}

/**
 * The class names in one selector (.md\:px-4 → md:px-4), skipping [attribute="values"] and
 * whatever is in parentheses: :not(.x) applies when x is missing, and :is(.a,.b) needs only one.
 */
function classesOf(selector) {
  const names = [];
  let depth = 0;
  for (let i = 0; i < selector.length; i++) {
    const c = selector[i];
    if (c === '\\') i++;
    else if (c === '(') depth++;
    else if (c === ')') depth--;
    else if (c === '[') {
      for (i++; i < selector.length && selector[i] !== ']'; i++) {
        const q = selector[i];
        if (q === '\\') i++;
        else if (q === '"' || q === "'") for (i++; i < selector.length && selector[i] !== q; i++) if (selector[i] === '\\') i++;
      }
    } else if (c === '.') {
      let j = i + 1;
      while (j < selector.length && (/[\w-]/.test(selector[j]) || selector.charCodeAt(j) > 127 || selector[j] === '\\')) j += selector[j] === '\\' ? 2 : 1;
      if (depth === 0) names.push(unescape(selector.slice(i + 1, j)));
      i = j - 1;
    }
  }
  return names;
}

/** The rules of `root` this page can use (see the top of the file). */
function purge(root, used) {
  const copy = root.clone();
  copy.walkRules((rule) => {
    if (rule.parent?.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return;
    if (!rule.selectors.some((s) => classesOf(s).every((n) => used.has(n)))) rule.remove();
  });
  // a @media / @container / @supports left with nothing in it
  let emptied = true;
  while (emptied) {
    emptied = false;
    copy.walkAtRules((at) => {
      if (at.nodes && at.nodes.length === 0) {
        at.remove();
        emptied = true;
      }
    });
  }
  return copy.toString();
}

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== '_next') walk(path);
    } else if (entry.name.endsWith('.html')) {
      const html = readFileSync(path, 'utf8');
      if (!LINK.test(html)) continue;
      LINK.lastIndex = 0;
      const used = words(html + '\n' + scriptsOf(html).join('\n'));
      const next = html.replace(LINK, (_, href, precedence) => {
        const css = purge(sheet(href), used);
        before += read(href).length;
        after += css.length;
        return (
          '<style data-inlined="' + href + '">' + css + '</style>' +
          '<link rel="stylesheet" href="' + href + '" data-precedence="' + precedence + '" media="print" disabled=""/>'
        );
      });
      writeFileSync(path, next);
      pages++;
    }
  }
}

if (statSync(out, { throwIfNoEntry: false })?.isDirectory()) {
  walk(out);
  console.log(
    'inline-css: put ' + sheets.size + ' stylesheets inline in ' + pages + ' pages under ' + relative(process.cwd(), out) + '/ ' +
      '(' + Math.round(after / pages / 1024) + ' KB a page of ' + Math.round(before / pages / 1024) + ' KB)',
  );
}
