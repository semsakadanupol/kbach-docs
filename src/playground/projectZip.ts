// Download: the page as a project, one file each, in a .zip with one folder.
//
//   An HTML page: index.html, kbach.config.js, script.js (with script.ts, the script.js it
//   compiles to, since a browser can't run TypeScript), kbach.css (the CSS for its classes, so
//   the page is styled from the first paint; the CDN script styles what a script adds later and
//   runs dark mode), and its setup files.
//   A React page: a Vite project as the Installation page sets one up: index.html, src/App,
//   src/kbach.css (the plugin rewrites it on the first run), kbach.config.js and its setup files.
//   A React Native page: an Expo app: App.jsx, kbach.config.js and its setup files.
// The setup files (package.json, vite.config, app.json, README.md, …) are the ones the
// playground's Explorer shows: setupFiles.ts. The reader's own files (userFiles.ts) go in at
// their paths; an empty folder keeps a .gitkeep, as git can't hold an empty one.
import { strToU8, zipSync } from 'fflate';
import { renameScriptTag } from './cdn';
import { nativePackages, setupFiles, STYLE_FILE, usesIcons, usesSafeArea, usesSvg } from './setupFiles';

export interface ProjectInput {
  mode: 'html' | 'react' | 'native';
  /** the folder's name (and the .zip's) */
  name: string;
  html: string;
  script: string;
  lang: 'js' | 'ts';
  config: string;
  /** an HTML page in TypeScript: script.ts compiled to JavaScript, the script.js index.html loads */
  compiled: string | null;
  /** kbach.css: the CSS Kbach generated for the page's classes (the kbach.css tab) */
  kbachCss: string;
  /** an HTML page's style.css: the reader's CSS, or what it starts as */
  style: string;
  /** Kbach's version, for package.json */
  kbachVersion: string;
  /** the reader's own files, by path (a path ending in / is an empty folder) */
  extra?: Record<string, string>;
}

/** One line before the line that holds `close` (a closing tag), indented as that tag's children. */
function insertBefore(html: string, close: RegExp, line: string): string {
  const m = new RegExp('^([ \\t]*)' + close.source, 'm').exec(html);
  if (!m) return html;
  return html.slice(0, m.index) + m[1] + '  ' + line + '\n' + html.slice(m.index);
}

const withNewline = (text: string) => (text.endsWith('\n') ? text : text + '\n');

/** The project's files, by path inside its folder. */
export function projectFiles(p: ProjectInput): Record<string, string> {
  const files = p.mode === 'react' ? reactProject(p) : p.mode === 'native' ? nativeProject(p) : htmlProject(p);
  // (the kind's own files win a clash: the playground never lets one happen)
  for (const [path, text] of Object.entries(p.extra ?? {})) {
    const at = path.endsWith('/') ? path + '.gitkeep' : path;
    if (!(at in files)) files[at] = text;
  }
  return files;
}

/** The kind's setup files (setupFiles.ts), by path. */
function setup(p: ProjectInput): Record<string, string> {
  const code = [p.script, ...Object.values(p.extra ?? {})];
  const opts = { hasScript: !!p.script.trim(), safeArea: code.some(usesSafeArea), icons: p.mode !== 'html' && code.some(usesIcons), svg: code.some(usesSvg), packages: nativePackages(code) };
  return Object.fromEntries(setupFiles(p.mode, p.lang, p.name, p.kbachVersion, opts).map((f) => [f.path, f.text]));
}

function htmlProject(p: ProjectInput): Record<string, string> {
  const ts = p.lang === 'ts';
  // a browser loads script.js: the TypeScript page's tag points at what script.ts compiles to
  let html = ts ? renameScriptTag(p.html, 'js') : p.html;
  html = insertBefore(html, /<\/head>/, '<link rel="stylesheet" href="kbach.css" />');
  // (unless the reader linked it)
  if (!/<link\b[^>]*\bhref\s*=\s*["']?(?:\.?\/)?style\.css\b/i.test(html)) html = insertBefore(html, /<\/head>/, '<link rel="stylesheet" href="style.css" />');
  const files: Record<string, string> = {
    'index.html': html,
    'kbach.config.js': withNewline(p.config),
    'kbach.css': withNewline(p.kbachCss),
    [STYLE_FILE]: withNewline(p.style),
  };
  if (p.script.trim()) {
    if (ts) {
      files['script.ts'] = p.script;
      files['script.js'] = '// script.ts, compiled to JavaScript (a browser runs this one; index.html loads it)\n' + (p.compiled ?? '');
    } else {
      files['script.js'] = p.script;
    }
  }
  return { ...files, ...setup(p) };
}

function reactProject(p: ProjectInput): Record<string, string> {
  const x = p.lang === 'ts' ? 'tsx' : 'jsx';
  const html = insertBefore(p.html, /<\/body>/, '<script type="module" src="/src/main.' + x + '"></script>');
  const { 'package.json': pkg, ...rest } = setup(p);
  return {
    'package.json': pkg,
    ...rest,
    'index.html': html,
    ['src/App.' + x]: p.script,
    'src/kbach.css': withNewline(p.kbachCss),
    'kbach.config.js': withNewline(p.config),
  };
}

function nativeProject(p: ProjectInput): Record<string, string> {
  const x = p.lang === 'ts' ? 'tsx' : 'jsx';
  const { 'package.json': pkg, ...rest } = setup(p);
  return {
    'package.json': pkg,
    ...rest,
    ['App.' + x]: p.script,
    'kbach.config.js': withNewline(p.config),
  };
}

/** The project as a .zip, its files in one folder named after it. */
export function projectZip(p: ProjectInput): Uint8Array {
  const files = projectFiles(p);
  return zipSync(Object.fromEntries(Object.entries(files).map(([path, text]) => [p.name + '/' + path, strToU8(text)])), { level: 6 });
}
