// The reader's own files: what the Explorer's New File and New Folder make, beside a kind's main
// files (index.html, the script or App.jsx, kbach.config.js) and its setup files. Each is kept by
// its path in the project a download gives (src/components/Button.jsx, styles.css); a path that
// ends in / is a folder with nothing in it yet.
//
// How they run (userModules.ts builds them):
//   - a script imports one: import Button from './components/Button' (the extension, and
//     /index.js, can be left out, as a bundler allows). Each file is its own module, under a
//     name of its own in the canvas's import map (@play/<path>), so files can import each other,
//     in a circle too.
//   - a CSS file imported by a script is put in the page; a JSON file is its value; an SVG is its
//     data: URL; any other file is its text.
//   - in an HTML page, index.html's <link rel="stylesheet" href="…">, <script src="…"> and
//     src="…" of an image point at them (withUserFiles).
// (No imports: Node's test runner reads this file as it is: tests/user-files.mjs.)

/** Path → text. A path that ends in / is an empty folder. */
export type UserFiles = Record<string, string>;

/** The names a script's import may leave off, in the order a bundler tries them. */
export const CODE_EXTENSIONS = ['.tsx', '.ts', '.jsx', '.js'];

/** What a user file's module is called in the canvas's import map. */
export const MODULE_PREFIX = '@play/';

export const isFolder = (path: string) => path.endsWith('/');

/** A file's extension, lowercase, with its dot ('' if none). */
export function extensionOf(path: string): string {
  const name = path.slice(path.lastIndexOf('/') + 1);
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot).toLowerCase() : '';
}

/** Whether a file is a script that's compiled and can import others. */
export const isCode = (path: string) => CODE_EXTENSIONS.includes(extensionOf(path));

/** The folder a path is in ('' at the top), with its trailing /. */
export function folderOf(path: string): string {
  const trimmed = isFolder(path) ? path.slice(0, -1) : path;
  return trimmed.slice(0, trimmed.lastIndexOf('/') + 1);
}

/** `spec` (./x, ../y/z) from the file at `from`: a project path, or null if it leaves the project. */
export function joinPath(from: string, spec: string): string | null {
  const parts = folderOf(from).split('/').filter(Boolean);
  for (const part of spec.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') {
      if (parts.length === 0) return null;
      parts.pop();
    } else parts.push(part);
  }
  return parts.join('/');
}

/**
 * The file a relative import or link names, as a bundler finds it: the path itself, then with
 * an extension, then its folder's index file. `exists`: whether the project has that file.
 */
export function resolveFile(from: string, spec: string, exists: (path: string) => boolean): string | null {
  const base = joinPath(from, spec);
  if (base === null || base === '') return null;
  const tries = [base, ...CODE_EXTENSIONS.map((e) => base + e), base + '.json', ...CODE_EXTENSIONS.map((e) => base + '/index' + e)];
  return tries.find(exists) ?? null;
}

/**
 * Why a name typed in the Explorer can't be a file's or folder's (null: it can). A name may hold
 * folders: components/Button.jsx makes the folder too.
 */
export function nameProblem(name: string): string | null {
  const n = name.trim();
  if (!n) return 'Type a name';
  if (n.length > 120) return 'That name is too long';
  if (n.includes('\\')) return 'Use / between folders, not \\';
  if (n.startsWith('/') || n.endsWith('/')) return 'A name can’t start or end with /';
  if (/[<>:"|?*\u0000-\u001f]/.test(n)) return 'A name can’t have < > : " | ? or *';
  if (n.split('/').some((p) => p === '' || p === '.' || p === '..')) return 'Each part of the path needs a name (no //, . or ..)';
  return null;
}

/** Every folder a set of paths makes, with its trailing / (src/, src/components/). */
export function foldersIn(paths: string[]): Set<string> {
  const out = new Set<string>();
  for (const p of paths) {
    const parts = (isFolder(p) ? p.slice(0, -1) : p).split('/');
    const upTo = isFolder(p) ? parts.length : parts.length - 1;
    for (let i = 1; i <= upTo; i++) out.add(parts.slice(0, i).join('/') + '/');
  }
  return out;
}

/**
 * Whether a new path would clash with what's there: the same file, or a file where there's a
 * folder (or the other way round). `paths`: every file in the project, the kind's own included.
 */
export function clashes(path: string, paths: string[]): boolean {
  const folders = foldersIn(paths);
  if (isFolder(path)) return folders.has(path) || paths.includes(path.slice(0, -1));
  return paths.includes(path) || folders.has(path + '/') || [...foldersIn([path])].some((f) => paths.includes(f.slice(0, -1)));
}

/** The files with `from` (a file, or a folder and all in it) moved to `to`. */
export function renamed(files: UserFiles, from: string, to: string): UserFiles {
  const out: UserFiles = {};
  for (const [path, text] of Object.entries(files)) {
    if (path === from) out[to] = text;
    else if (isFolder(from) && path.startsWith(from)) out[to + path.slice(from.length)] = text;
    else out[path] = text;
  }
  return out;
}

/** The files without `path` (a file, or a folder and all in it). A folder left empty stays, as a folder. */
export function removed(files: UserFiles, path: string): UserFiles {
  const out: UserFiles = {};
  for (const [p, text] of Object.entries(files)) if (p !== path && !(isFolder(path) && p.startsWith(path))) out[p] = text;
  const parent = folderOf(path);
  if (parent && !Object.keys(out).some((p) => p.startsWith(parent))) out[parent] = '';
  return out;
}

/** A file added (its folder's empty-folder entry goes: the folder has a file now). */
export function added(files: UserFiles, path: string, text = ''): UserFiles {
  const out: UserFiles = {};
  for (const [p, t] of Object.entries(files)) if (!(isFolder(p) && path.startsWith(p))) out[p] = t;
  out[path] = text;
  return out;
}

// a relative import: from './x', import './x', import('./x'), export … from './x'
const RELATIVE_IMPORT = /((?:\bfrom|\bimport)\s*\(?\s*)(['"])(\.\.?\/[^'"\n]+)\2/g;

/**
 * A compiled script with its relative imports pointed at the user files' modules
 * (@play/<path>). `missing` hears each one that names no file; it becomes a name the import map
 * doesn't have (@play/missing/…), so the page stops there, as a build would, and asks the server
 * for nothing.
 */
export function rewriteImports(code: string, from: string, exists: (path: string) => boolean, missing: (spec: string) => void): string {
  return code.replace(RELATIVE_IMPORT, (whole, head: string, q: string, spec: string) => {
    const path = resolveFile(from, spec, exists);
    if (path === null) {
      missing(spec);
      return head + q + MODULE_PREFIX + 'missing/' + spec + q;
    }
    return head + q + MODULE_PREFIX + path + q;
  });
}

/**
 * Dragging `paths` (files and folders) into `folder` ('' is the project's top): what moves, and
 * each path's new one. `all`: every path in the project. A folder brings what's in it (a path in
 * a folder also being moved isn't moved twice). null: nothing would change.
 */
export function moveInto(paths: string[], folder: string, all: string[]): { moving: string[]; moved: (path: string) => string } | { problem: string } | null {
  const name = (p: string) => (isFolder(p) ? p.slice(0, -1) : p).split('/').pop()!;
  const into = (p: string) => folder + name(p) + (isFolder(p) ? '/' : '');
  const top = paths.filter((p) => !paths.some((q) => q !== p && isFolder(q) && p.startsWith(q)));
  const moving = top.filter((p) => into(p) !== p);
  if (!moving.length) return null;
  const inside = moving.find((p) => isFolder(p) && folder.startsWith(p));
  if (inside) return { problem: 'The folder ' + name(inside) + ' can’t go inside itself' };
  const gone = (p: string) => moving.some((m) => p === m || (isFolder(m) && p.startsWith(m)));
  const rest = all.filter((p) => !gone(p));
  const taken = new Set<string>();
  for (const p of moving) {
    if (clashes(into(p), rest) || taken.has(name(p))) return { problem: 'A file or folder ' + name(p) + ' is already in ' + (folder ? folder.slice(0, -1) : 'the project’s folder') + '. Choose another place, or rename it first.' };
    taken.add(name(p));
  }
  const moved = (p: string) => {
    for (const m of moving) {
      if (p === m) return into(m);
      if (isFolder(m) && p.startsWith(m)) return into(m) + p.slice(m.length);
    }
    return p;
  };
  return { moving, moved };
}

/** `to` as a relative import in the file at `from`: ./x, ../y/z. */
export function relativeSpec(from: string, to: string): string {
  const here = folderOf(from).split('/').filter(Boolean);
  const there = to.split('/');
  let same = 0;
  while (same < here.length && same < there.length - 1 && here[same] === there[same]) same++;
  const ups = here.length - same;
  return (ups ? '../'.repeat(ups) : './') + there.slice(same).join('/');
}

/**
 * `code`, the file that was at `from` and is now at `to`, with each relative import pointed at
 * where its file went, as VS Code does when files move. `moved`: a path's new path (the same if
 * it stays); `exists`: whether the project had a file, before the move. An import keeps its form:
 * one that left out the extension or /index still does. An import of no file stays as it is.
 */
export function movedImports(code: string, from: string, to: string, moved: (path: string) => string, exists: (path: string) => boolean): string {
  return code.replace(RELATIVE_IMPORT, (whole, head: string, q: string, spec: string) => {
    const target = resolveFile(from, spec, exists);
    if (target === null) return whole;
    // what the spec left out: '', an extension, or /index and one
    const suffix = target.slice(joinPath(from, spec)!.length);
    const next = moved(target);
    if (!next.endsWith(suffix)) return whole;
    const spec2 = relativeSpec(to, next.slice(0, next.length - suffix.length));
    return spec2 === spec ? whole : head + q + spec2 + q;
  });
}

/**
 * index.html with each src="…" and href="…" that names a moved file pointed at its new path, in
 * the same form (./x, /x or x). Addresses that name no file of the project stay.
 */
export function movedLinks(html: string, moved: (path: string) => string, exists: (path: string) => boolean): string {
  return html.replace(/(\s(?:src|href)\s*=\s*)(["'])([^"'\s]+)\2/gi, (whole, head: string, q: string, url: string) => {
    if (/^(?:[a-z][\w+.-]*:|\/\/|#)/i.test(url)) return whole;
    const lead = url.startsWith('./') ? './' : url.startsWith('/') ? '/' : '';
    const path = joinPath('index.html', url.slice(lead === '/' ? 1 : 0));
    if (!path || !exists(path)) return whole;
    const next = moved(path);
    return next === path ? whole : head + q + lead + next + q;
  });
}

const svgUrl = (svg: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

/**
 * index.html with what it loads from the reader's files put in (a preview has no folder to load
 * them from): a stylesheet's <link> becomes a <style>, a module <script src> imports it from the
 * import map (@play/<path>), a classic one has its text, and an SVG image's src its data: URL.
 * Addresses that aren't user files (a CDN, kbach.config.js, the script) stay.
 */
export function withUserFiles(html: string, files: UserFiles): string {
  const has = (p: string) => p in files && !isFolder(p);
  const local = (url: string) => (/^(?:[a-z][\w+.-]*:|\/\/|#)/i.test(url) ? null : resolveFile('index.html', url.startsWith('/') ? '.' + url : url.startsWith('.') ? url : './' + url, has));
  return html
    .replace(/<link\b([^>]*)>/gi, (tag, attrs: string) => {
      if (!/\brel\s*=\s*["']?stylesheet/i.test(attrs)) return tag;
      const href = /\bhref\s*=\s*(["'])(.*?)\1/i.exec(attrs)?.[2];
      const path = href ? local(href) : null;
      return path ? '<style data-file="' + path + '">' + files[path].replace(/<\/style/gi, '<\\/style') + '</style>' : tag;
    })
    .replace(/<script\b([^>]*)>\s*<\/script>/gi, (tag, attrs: string) => {
      const src = /\bsrc\s*=\s*(["'])(.*?)\1/i.exec(attrs)?.[2];
      const path = src ? local(src) : null;
      if (!path) return tag;
      return /\btype\s*=\s*["']?module/i.test(attrs)
        ? '<script type="module">import ' + JSON.stringify(MODULE_PREFIX + path) + ';</script>'
        : '<script data-file="' + path + '">\n' + files[path].replace(/<\/script/gi, '<\\/script') + '\n</script>';
    })
    .replace(/(<img\b[^>]*?\bsrc\s*=\s*)(["'])(.*?)\2/gi, (whole, head: string, q: string, src: string) => {
      const path = local(src);
      return path && extensionOf(path) === '.svg' ? head + q + svgUrl(files[path]) + q : whole;
    });
}

/** Whether index.html loads any of the reader's files (then a change to it is a fresh page). */
export function pageUsesUserFiles(html: string, files: UserFiles): boolean {
  return Object.keys(files).length > 0 && withUserFiles(html, files) !== html;
}

/**
 * A user file as the source of its own module, before compiling: a script is itself; the others
 * become one. `kind`: React Native has no CSS, so an imported CSS file only says so.
 */
export function moduleSource(path: string, text: string, kind: 'html' | 'react' | 'native'): { source: string; error?: string } {
  const ext = extensionOf(path);
  if (isCode(path)) return { source: text };
  if (ext === '.css') {
    if (kind === 'native')
      return { source: 'console.warn(' + JSON.stringify(path + ': React Native has no CSS. On a phone, style with className (or style objects) instead.') + ');' };
    return {
      source:
        'const style = document.createElement("style");\nstyle.dataset.file = ' +
        JSON.stringify(path) +
        ';\nstyle.textContent = ' +
        JSON.stringify(text) +
        ';\ndocument.head.appendChild(style);',
    };
  }
  if (ext === '.json') {
    try {
      return { source: 'export default ' + JSON.stringify(JSON.parse(text || 'null')) + ';' };
    } catch (e) {
      return { source: 'export default null;', error: 'isn’t valid JSON: ' + (e as Error).message };
    }
  }
  if (ext === '.svg') return { source: 'export default ' + JSON.stringify(svgUrl(text)) + ';' };
  return { source: 'export default ' + JSON.stringify(text) + ';' };
}

/** The editor's mode for a user file, by its extension. */
export function editorModeFor(path: string): 'html' | 'js' | 'ts' | 'jsx' | 'tsx' | 'style' | 'json' | 'text' {
  const ext = extensionOf(path);
  if (ext === '.html' || ext === '.htm' || ext === '.svg') return 'html';
  if (ext === '.css') return 'style';
  if (ext === '.json') return 'json';
  if (isCode(path)) return ext.slice(1) as 'js' | 'ts' | 'jsx' | 'tsx';
  return 'text';
}
