import runtime from './canvas-runtime.js?raw';
import storage from './canvas-storage.js?raw';
import groups from './canvas-groups.js?raw';
import { SCRIPT_MARK } from './cdn';
import { sansStack } from './engine';
import { darkHtmlTag, pageParts, parseInert } from './document';
import { importMap } from './react';
import { flatClasses, flatHtml, hasGroup } from './groups';

// The canvas document. It's sandboxed with allow-scripts but WITHOUT
// allow-same-origin: the reader's script runs in an opaque origin and can't
// touch the docs page (its DOM, storage or cookies), which matters because a
// shared link carries someone else's script. The page talks to it only
// through postMessage (see canvas-runtime.js).

export const CANVAS_SANDBOX = 'allow-scripts allow-forms';

const FONTS =
  'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Geist:wght@400;500;600;700;800;900&family=Geist+Mono:wght@400;500&display=swap';

/** Page basics for the canvas, placed between the reset and the utilities. */
export function canvasBase(): string {
  return (
    'html { color-scheme: light; } html.dark { color-scheme: dark; }' +
    // (html body: above the reset's body rule, which sets its margin and padding, wherever that
    // comes (an HTML page's CDN script adds it after this), and still below any class on the body)
    ' html body { margin: 0; padding: 1.5rem; min-height: 100vh; box-sizing: border-box; font-family: ' +
    sansStack() +
    '; -webkit-font-smoothing: antialiased; }' +
    // The colors in :where(), so a class on the body always wins (html.dark body would beat
    // .bg-surface).
    ' :where(html) body { color: #1f272b; background: #ffffff; }' +
    ' :where(html.dark) body { color: #ece6d8; background: #12181b; }'
  );
}

/**
 * A whole canvas document: the stylesheet, the runtime, the reader's HTML,
 * and their script (already compiled to JavaScript) as a module at the end.
 * `gen` stamps the runtime's messages, so ones from a replaced canvas are ignored.
 */
export function canvasDocument(opts: {
  html: string;
  css: string;
  /**
   * an HTML page: Kbach's CSS for its first moments, until its CDN script has made the same rules,
   * so the page isn't drawn unstyled and then jump. The runtime removes it (canvas-runtime.js).
   */
  first?: string;
  dark: boolean;
  script: string | null;
  gen: number;
  inspecting?: boolean;
  /** where the last canvas was scrolled to: a re-run lands in the same place */
  scroll?: { x: number; y: number } | null;
  /** React or React Native: the import map for react and react-dom goes first (react.ts) */
  react?: boolean;
  /** more in the import map: @kbach/react (kbachModule.ts), or React Native's modules (nativeModule.ts) */
  imports?: Record<string, string>;
  /** a phone or tablet in the device view (touch), or Desktop; none for Fill (canvas-runtime.js) */
  device?: CanvasDevice | null;
}): string {
  // index.html's own head (its <style>s, <title>) after Kbach's stylesheet; its body as the body
  // a variant group in index.html is written as its flat classes, as a real page's script does
  const page = pageParts(flatHtml(opts.html));
  const head =
    '<!doctype html>' +
    // index.html's own <html> tag (lang, its classes); dark adds the class and data-theme="dark",
    // so dark: works with any darkMode in kbach.config.js (for 'media', the runtime switches the
    // prefers-color-scheme rules)
    (opts.dark ? darkHtmlTag(page.htmlTag) : page.htmlTag) +
    page.headTag +
    // first, before the page's own scripts (an HTML page's CDN script): a localStorage that works
    '<script>' + storage + '</script>' +
    // the variant-group expander, for the runtime: classes React or a script writes (canvas-groups.js)
    '<script>' + groups + '</script>' +
    (opts.react || opts.imports ? importMap(opts.imports, true) : '') +
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<link rel="stylesheet" href="' +
    FONTS +
    '"><style id="kb-css">' +
    opts.css.replace(/<\/style/gi, '<\\/style') +
    '</style>' +
    page.head +
    // (after the page's own <style>s, where the CDN script puts its rules)
    // (without --kb-dark-mode, the mark of a project's own kbach.css: with it the CDN script would
    // leave every class here to this sheet, and the page would lose them when it goes)
    (opts.first ? '<style id="kb-first">' + opts.first.replace(/--kb-dark-mode\s*:[^;}]*;?/g, '').replace(/<\/style/gi, '<\\/style') + '</style>' : '');
  const body = '</head>' + page.bodyTag + page.body;
  // The script goes where index.html loads it (SCRIPT_MARK, in place of its tag: an HTML page,
  // cdn.ts), else at the end of the body (React, which mounts App.jsx itself).
  const RT = '\u0000runtime\u0000';
  const doc = head + RT + body + (opts.html.includes(SCRIPT_MARK) ? '' : '\n' + SCRIPT_MARK) + '</body></html>';
  const at = doc.indexOf(SCRIPT_MARK);
  if (opts.script === null) return doc.replace(SCRIPT_MARK, '').replace(RT, runtimeTag(opts.gen, 0, opts.inspecting, opts.scroll, opts.device));
  // The script's first line is the document's line OFFSET + 1, so the runtime
  // can turn an error's line in the document into a line in the Script tab.
  // The offset's digits never add a line, so measure with a placeholder.
  const before = doc.slice(0, at).replace(RT, runtimeTag(opts.gen, 0, opts.inspecting, opts.scroll, opts.device)) + '<script type="module">\n';
  const offset = before.split('\n').length - 1;
  return doc
    .replace(RT, runtimeTag(opts.gen, offset, opts.inspecting, opts.scroll, opts.device))
    .replace(SCRIPT_MARK, () => '<script type="module">\n' + opts.script!.replace(/<\/script/gi, '<\\/script') + '\n</script>');
}

/**
 * The device the canvas emulates: its size, whether it's touch, and which way it's turned. `safe`:
 * a React Native app's safe area (it draws under the bars); a web page's is zero, as the bars are
 * around it.
 */
export interface CanvasDevice {
  touch: boolean;
  landscape: boolean;
  w: number;
  h: number;
  safe?: { t: number; r: number; b: number; l: number };
}

function runtimeTag(gen: number, offset: number, inspecting = false, scroll?: { x: number; y: number } | null, device?: CanvasDevice | null): string {
  return (
    '<script data-gen="' + gen + '" data-offset="' + offset + '"' +
    (inspecting ? ' data-inspect' : '') +
    (device ? ' data-device="' + [device.touch ? 1 : 0, device.landscape ? 1 : 0, device.w, device.h, ...(device.safe ? [device.safe.t, device.safe.r, device.safe.b, device.safe.l] : [])].join(',') + '"' : '') +
    (scroll && (scroll.x || scroll.y) ? ' data-scroll="' + Math.round(scroll.x) + ',' + Math.round(scroll.y) + '"' : '') +
    '>' + runtime + '</script>'
  );
}

/**
 * The page as a file of its own, with nothing from the playground. A React page: its CSS
 * (reset, theme and every class it uses) written in, no Kbach install needed. An HTML page:
 * as the reader wrote it, Kbach from its own CDN script (cdn.ts), plus the preview's page
 * basics (`css`: canvasBase). `sandboxed`: it opens in a frame with no origin ("Open in a new
 * tab", sandboxedTab), so it first gets the canvas's localStorage (canvas-storage.js).
 */
export function exportDocument(opts: { html: string; css: string; dark: boolean; script: string | null; react?: boolean; native?: boolean; imports?: Record<string, string>; sandboxed?: boolean }): string {
  const page = pageParts(withFullUrls(opts.html));
  const own = page.head.trim();
  const lines = [
    '<!doctype html>',
    opts.dark ? darkHtmlTag(page.htmlTag).replace(/ data-theme="dark">$/, '>') : page.htmlTag,
    page.headTag,
    ...(opts.sandboxed ? ['<script>' + storage + '</script>'] : []),
    // React mode: react and react-dom, from esm.sh (and @kbach/react, when the code imports it;
    // a React Native page's modules)
    ...(opts.react || opts.imports ? [importMap(opts.imports)] : []),
    // index.html's own head (its meta tags and title); a page from before index.html had one gets these
    ...(own ? [own] : ['<meta charset="utf-8">', '<meta name="viewport" content="width=device-width, initial-scale=1">', '<title>Kbach playground</title>']),
    opts.native
      ? '<!-- Made in the Kbach playground: a React Native app, drawn with react-native-web as a phone draws it. Its styles are style objects; the CSS below is only the screen. -->'
      : opts.react
      ? '<!-- Made in the Kbach playground. The CSS below is what Kbach generated for the classes on this page. -->'
      : '<!-- Made in the Kbach playground. Kbach styles the page from its CDN script, above; the CSS below is only the playground preview’s page basics (its padding and colors). -->',
    '<link rel="stylesheet" href="' + FONTS + '">',
    '<style>',
    opts.css.replace(/<\/style/gi, '<\\/style'),
    '</style>',
    '</head>',
    page.bodyTag,
    page.body.trim(),
  ];
  // the script where index.html loads it (SCRIPT_MARK: an HTML page), else at the end (React)
  const code = opts.script ? '<script type="module">\n' + opts.script.replace(/<\/script/gi, '<\\/script') + '\n</script>' : '';
  if (code && !opts.html.includes(SCRIPT_MARK)) lines.push(code);
  lines.push('</body>', '</html>', '');
  return lines.join('\n').replace(SCRIPT_MARK, () => code);
}

/**
 * Site-relative URLs (src="/kbach-logo-64.png") made full: in the preview
 * they load from this site, but a downloaded file, or a tab opened from a
 * blob, has no site to resolve them against. Not "#top" or "page.html": those
 * mean the same wherever the file is.
 */
export function withFullUrls(html: string): string {
  return html.replace(/(\s(?:src|href|poster)\s*=\s*["'])\/(?!\/)/gi, (_, attr: string) => attr + location.origin + '/');
}

/**
 * A page that shows an exported document in a sandboxed frame. "Open in a new
 * tab" uses this: the tab itself is on this site, so the reader's script runs
 * inside the frame (no allow-same-origin), never on the docs site's origin.
 */
export function sandboxedTab(doc: string): string {
  const escaped = doc.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  return (
    '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Kbach playground</title><style>html,body{margin:0;height:100%}iframe{display:block;border:0;width:100%;height:100%}</style></head>' +
    '<body><iframe sandbox="allow-scripts allow-forms allow-modals allow-popups" title="Kbach playground page" srcdoc="' + escaped + '"></iframe></body></html>'
  );
}

/** The class names a stylesheet has rules for. */
export const classesInCss = (css: string): string[] => [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]);

/**
 * What index.html carries besides its markup, parsed inert: the code of its
 * inline <script>s (their class names get CSS up front, like the script
 * file's), the classes its inline <style>s define (the reader's own CSS, so
 * never "unknown"), and the tags it uses (the reset keeps only theirs, as the
 * build plugin does).
 */
export function inlineParts(html: string): { scripts: string; styleClasses: Set<string>; tags: Set<string> } {
  const doc = parseInert(html);
  const scripts = [...doc.querySelectorAll('script')].map((s) => s.textContent ?? '').join('\n');
  const css = [...doc.querySelectorAll('style')].map((s) => s.textContent ?? '').join('\n');
  const styleClasses = new Set(classesInCss(css));
  const tags = new Set([...doc.body.querySelectorAll('*')].map((el) => el.tagName.toLowerCase()));
  return { scripts, styleClasses, tags };
}

/**
 * The tags a script writes: JSX elements (`<a href…>`, `<button>`) and markup in its strings (`'<li
 * class="…">'`), lowercase only. The reset keeps only the rules of tags in use, and a React page's
 * index.html is just <div id="root">.
 */
export function tagsInCode(code: string): Set<string> {
  return new Set([...code.matchAll(/<([a-z][a-z0-9]*)(?=[\s>/])/g)].map((m) => m[1]));
}

/** Every class used in an HTML string (parsed inert, nothing loads or runs). */
export function classesInHtml(html: string): string[] {
  const doc = parseInert(html);
  const out = new Set<string>();
  doc.querySelectorAll('[class]').forEach((el) => {
    for (const c of flatClasses(el.getAttribute('class') ?? '').split(/\s+/)) if (c) out.add(c);
  });
  return [...out];
}

/**
 * Words in a script that could be classes, the way Kbach's own scanner reads
 * source: anything between quotes, backticks or spaces. Their CSS is made up
 * front, so a class the script adds later is styled the moment it lands
 * (a transition plays on its first use, too). A class built from pieces at
 * runtime still works: the canvas reports it and its CSS follows.
 */
export function scriptCandidates(script: string): string[] {
  const out = new Set<string>();
  for (const m of script.matchAll(/(["'`])((?:(?!\1)[^\\\n]|\\.)*)\1/g)) {
    // a string with a variant group: its flat classes too (hover:(a b) is hover:a and hover:b)
    if (hasGroup(m[2])) for (const c of flatClasses(m[2]).split(/\s+/)) if (c.length > 1 && c.length < 80) out.add(c);
    for (const word of m[2].split(/[\s"'`]+/)) {
      if (word.length > 1 && word.length < 80 && /^[!-~]+$/.test(word) && !/[${}<>;]/.test(word) && /[a-z]/.test(word)) out.add(word);
    }
  }
  return [...out];
}
