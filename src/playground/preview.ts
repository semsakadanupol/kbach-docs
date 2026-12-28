// What the preview (and Open in a new tab) is made from: the page's CSS, the script built with the
// reader's own files, and the import map. Playground.tsx puts these into the canvas (canvas.ts).
import { cssForClasses, setProjectClasses, type PlaygroundCss } from './engine';
import { canvasBase, classesInCss, classesInHtml, inlineParts, scriptCandidates, tagsInCode } from './canvas';
import { pageParts } from './document';
import { NATIVE_BASE } from './nativeModule';
import { withMount } from './react';
import { compileScript, type ScriptLang } from './script';
import { STYLE_FILE } from './setupFiles';
import type { PlaygroundMode } from './share';
import { isFolder, type UserFiles } from './userFiles';
import { existsIn, linked, userModules, type FileProblem } from './userModules';

/** Where the main script is in the project a download gives (its imports are found from there). */
export const mainScriptPath = (mode: PlaygroundMode, lang: ScriptLang) => (mode === 'html' ? 'script.' + lang : (mode === 'react' ? 'src/App.' : 'App.') + (lang === 'ts' ? 'tsx' : 'jsx'));

/** index.html's <html> tag, its head and its <body> tag: when they change, the page is built again. */
export function pageHead(html: string): string {
  const p = pageParts(html);
  return p.htmlTag + p.head + p.bodyTag;
}

/** The reader's files' text, as one string: what the class checks read beside the main script. */
export const userText = (files: UserFiles) =>
  Object.entries(files)
    .filter(([p]) => !isFolder(p))
    .map(([, t]) => '\n' + t)
    .join('');

/**
 * The CSS for a canvas: its HTML's classes, the candidates in the script (and the reader's files,
 * `userText`) and in index.html's inline <script>s, and what a running script added. Classes an
 * inline <style>, or one of the reader's CSS files (`own`: cssClasses), defines are the reader's own,
 * never "unknown". An HTML page's basics aren't in it: they're its style.css (canvasSheet).
 */
export function canvasCss(html: string, script: string, added: Set<string>, mode: PlaygroundMode, extra: UserFiles): PlaygroundCss {
  const inHtml = classesInHtml(html);
  const inline = inlineParts(html);
  setProjectClasses(new Set([...inline.styleClasses, ...cssClasses(extra)]));
  // the tags in use: index.html's, and the ones the script writes (JSX, markup in strings)
  const tags = new Set([...inline.tags, ...tagsInCode(script), ...tagsInCode(inline.scripts)]);
  const result = cssForClasses([...new Set([...inHtml, ...added, ...scriptCandidates(script), ...scriptCandidates(inline.scripts)])], tags, mode === 'html' ? '' : canvasBase());
  // only a class really on the page is "unknown" (a word in the script that isn't a class is just a
  // word), and only one the code has: what a library or the preview puts there isn't the reader's
  const written = new Set([...scriptCandidates(script), ...scriptCandidates(inline.scripts)]);
  const real = new Set([...inHtml, ...[...added].filter((c) => written.has(c))]);
  return { ...result, unknown: result.unknown.filter((c) => real.has(c)) };
}

/** The classes the reader's own CSS files have rules for. */
export const cssClasses = (files: UserFiles): string[] => Object.entries(files).flatMap(([p, text]) => (p.endsWith('.css') ? classesInCss(text) : []));

/** Every class the page's first stylesheet has rules for, to have the engine make them ahead (warmRules). */
export function canvasClasses(html: string, script: string): Set<string> {
  return new Set([...classesInHtml(html), ...scriptCandidates(script), ...scriptCandidates(inlineParts(html).scripts)]);
}

/**
 * What the canvas's stylesheet holds. React: Kbach's CSS for the page (as the build plugin
 * writes kbach.css). HTML: only its style.css (the reader's, or the page basics it starts as): the page's own CDN script styles it,
 * as on a real page (cdn.ts), and the playground's CSS (the kbach.css tab) is just to look at.
 * React Native: only the screen (NATIVE_BASE): the app's styles are style objects, as on a phone.
 */
export function canvasSheet(result: PlaygroundCss, mode: PlaygroundMode, extra: UserFiles): string {
  return mode === 'react' ? result.stylesheet : mode === 'native' ? NATIVE_BASE : (extra[STYLE_FILE] ?? canvasBase());
}

/** App.jsx compiled for its kind: React's JSX, or React Native's through @kbach/react-native's runtime (as its babel plugin does). */
export const compileOptions = (mode: PlaygroundMode, guard = true, check = false) => ({
  ...(guard ? {} : { guard }),
  ...(check ? { check } : {}),
  jsx: mode !== 'html',
  ...(mode === 'native' ? { jsxImportSource: '@kbach/react-native' } : {}),
});

/** A page's package imports and the reader's modules, as one import map (none when both are empty). */
export function withModules(packages: Record<string, string> | undefined, modules: Record<string, string>): Record<string, string> | undefined {
  return packages || Object.keys(modules).length ? { ...packages, ...modules } : undefined;
}

/** The page's script, built: what runs, and what's wrong. */
export interface BuiltScript {
  /** What runs (for React, with the lines that mount App); null: nothing to run, or a problem stopped it. */
  code: string | null;
  /** The main script's compile error (`compile`), or App.jsx's mount problem (`mount`). */
  error?: { message: string; line: number | null; column?: number | null; stage: 'compile' | 'mount' };
  /** What's wrong in the reader's files, and imports of files that aren't there. */
  problems: FileProblem[];
  /** The reader's files, as import map entries (@play/<path>). */
  imports: Record<string, string>;
}

/**
 * The main script compiled for its kind, its relative imports pointed at the reader's files (each
 * a module of its own, userModules.ts), and, for React, App mounted. A file that doesn't compile,
 * or an import of one that isn't there, stops it as a build would: nothing runs, and `problems`
 * says why (the browser's own error would only repeat it). `guard`: loop guards, for the preview.
 * `check`: a closer look at the JSX (compileScript), for code the reader has edited.
 */
export async function buildScript(o: { script: string; lang: ScriptLang; mode: PlaygroundMode; extra: UserFiles; guard: boolean; check?: boolean }): Promise<BuiltScript> {
  const compiled = o.script.trim() ? await compileScript(o.script, o.lang, compileOptions(o.mode, o.guard, o.check)) : { code: null };
  const user = Object.keys(o.extra).length ? await userModules(o.extra, o.mode, o.guard, o.check) : { imports: {}, problems: [] };
  const problems = [...user.problems];
  let code = compiled.code === null ? null : linked(compiled.code, mainScriptPath(o.mode, o.lang), existsIn(o.extra), problems);
  let error: BuiltScript['error'] = compiled.error && { ...compiled.error, stage: 'compile' };
  if (problems.length) code = null;
  // React and React Native: the lines that mount the component App.jsx exports
  if (o.mode !== 'html' && code !== null) {
    const mounted = withMount(code, o.guard);
    if (mounted.error) {
      error = { message: mounted.error, line: null, stage: 'mount' };
      code = null;
    } else code = mounted.code;
  }
  return { code, error, problems, imports: user.imports };
}

/** A problem in one of the reader's files, as the console says it: the file, its line, what's wrong. */
export const problemText = (p: FileProblem) => p.file + (p.line ? ':' + p.line : '') + ': ' + p.message;
