// What went wrong in the reader's code, for the error screen over the result (ErrorScreen.tsx):
// a file that doesn't compile (preview.ts), or an error in the running page (canvas-runtime.js).
import type { FileProblem } from './userModules';

/** A step of a call stack, or a component of the tree. */
export interface ErrorFrame {
  /** the function's or component's name; '' when it has none */
  name: string;
  /** one of the project's files, as its path; null: a library's code */
  file: string | null;
  /** which library, when it's known */
  lib: string | null;
  line: number | null;
}

export interface PageError {
  /** compile: nothing ran; run: it ran, and this was thrown */
  stage: 'compile' | 'run';
  /** ReferenceError, TypeError …; '' for what isn't an Error */
  name: string;
  message: string;
  file: string | null;
  line: number | null;
  column: number | null;
  /** innermost first */
  stack: ErrorFrame[];
  /** React's: the components it was drawing, innermost first */
  components: ErrorFrame[];
}

/** A file that doesn't compile (or an import of one that isn't there), as an error to show. */
export const compileError = (p: FileProblem): PageError => ({
  stage: 'compile',
  name: '',
  message: p.message,
  file: p.file,
  line: p.line,
  column: p.column ?? null,
  stack: [],
  components: [],
});

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
const count = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v > 0 ? v : null);

/**
 * An error the canvas reports, checked: the page that sends it runs the reader's code, so nothing
 * in the message is taken as it comes. `main` is the main script's path, `lines` how long each file
 * is: a frame past its end is the preview's own (the lines that mount App). `written`: where a
 * component is written, for one React only gives the name of.
 */
export function canvasError(
  d: Record<string, unknown>,
  main: string,
  lines: (file: string) => number,
  written: (name: string) => { file: string; line: number } | null = () => null,
): PageError {
  const frames = (v: unknown): ErrorFrame[] =>
    (Array.isArray(v) ? v.slice(0, 60) : []).flatMap((f: Record<string, unknown> | null) => {
      if (!f || typeof f !== 'object') return [];
      const file = f.file === true ? main : text(f.file, 300) || null;
      const line = count(f.line);
      if (file && line && line > lines(file)) return [];
      return [{ name: text(f.name, 120), file: file && lines(file) ? file : null, lib: text(f.lib, 120) || null, line }];
    });
  const stack = frames(d.stack);
  const components = frames(d.components)
    .map((f) => (f.file || f.lib ? f : { ...f, ...written(f.name) }))
    // (React Native's own elements, and the preview's, aren't the reader's)
    .filter((f) => f.file);
  const at = stack.find((f) => f.file);
  // a syntax error has no stack: the browser says where it is
  const own = frames([{ file: d.file, line: d.line }])[0];
  const place = at ?? (own?.file ? own : components.find((f) => f.file));
  return {
    stage: 'run',
    name: text(d.name, 80),
    message: text(d.message, 4000) || 'Something was thrown that isn’t an Error',
    file: place?.file ?? null,
    line: place?.line ?? null,
    column: place === own && !at ? count(d.column) : null,
    stack,
    components,
  };
}

/** Where a component (or any function) is written, among the project's scripts. */
export function whereWritten(files: [path: string, source: string][], name: string): { file: string; line: number } | null {
  if (!/^[A-Za-z_$][\w$]*$/.test(name)) return null;
  const said = new RegExp('^\\s*(?:export\\s+(?:default\\s+)?)?(?:async\\s+)?(?:function|class|const|let|var)\\s+' + name.replace(/\$/g, '\\$') + '(?![\\w$])');
  for (const [file, source] of files) {
    if (!/\.[jt]sx?$/.test(file)) continue;
    const at = source.split('\n').findIndex((l) => said.test(l));
    if (at >= 0) return { file, line: at + 1 };
  }
  return null;
}

/** The error in one line, as the browser's console has it. */
export const errorTitle = (e: PageError) => (e.name && !e.message.startsWith(e.name) ? e.name + ': ' : '') + e.message;

/** The same error as another: thrown again by the next run, or by the same button. */
export const sameError = (a: PageError, b: PageError) => a.message === b.message && a.name === b.name && a.file === b.file && a.line === b.line;

export interface FrameLine {
  n: number;
  text: string;
  /** the line the error is on */
  at: boolean;
}

/** The code around the error, without the indent all its lines share, and where on the line it is. */
export function codeFrame(source: string, line: number, column: number | null, message: string): { lines: FrameLine[]; caret: { from: number; length: number } | null } {
  const all = source.split('\n');
  if (line < 1 || line > all.length) return { lines: [], caret: null };
  const from = Math.max(1, line - 3);
  const shown = all.slice(from - 1, line + 2).map((t) => t.replace(/\r$/, '').replace(/\t/g, '  '));
  const indent = Math.min(...shown.filter((t) => t.trim()).map((t) => t.length - t.trimStart().length));
  const cut = Number.isFinite(indent) ? indent : 0;
  const lines = shown.map((t, i) => ({ n: from + i, text: t.slice(cut), at: from + i === line }));
  const own = lines.find((l) => l.at)!.text;
  // A runtime error's column is the compiled code's, not this file's: the name in the message is
  // looked for on the line instead.
  const name =
    /(?:^|\s|["'‘“`])([\w$.]+)["'’”`]?\s+is not (?:defined|a function|a constructor|iterable)/.exec(message)?.[1] ??
    /\(?reading ['"]([\w$]+)['"]/.exec(message)?.[1] ??
    /can’t find (".*?")/.exec(message)?.[1];
  const last = name?.startsWith('"') ? name.slice(1, -1) : name?.split('.').pop();
  if (last) {
    const found = new RegExp('(?<![\\w$])' + last.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w$])').exec(own);
    if (found) return { lines, caret: { from: found.index, length: last.length } };
  }
  const before = all[line - 1].slice(0, (column ?? 0) - 1).replace(/\t/g, '  ').length;
  return { lines, caret: column !== null && before >= cut && before - cut <= own.length ? { from: before - cut, length: 1 } : null };
}

/** What to do about it, for the errors people meet most. Null for the rest: the message is enough. */
export function errorHelp(e: PageError, native: boolean): string | null {
  const m = e.message;
  if (/^can’t find /.test(m)) return 'Check the spelling, or make the file: Menu, All files.';
  const bare = /(?:Failed to resolve module specifier|Module name,?|The specifier) ["“']?([^"”'\s]+)/i.exec(m)?.[1];
  if (bare) return `The playground has no package called “${bare.replace(/[.,]$/, '')}”. In a real project you’d install it with npm.`;
  if (/invalid hook call/i.test(m)) return 'Hooks such as useState only work at the top of a component.';
  if (/rendered (?:more|fewer) hooks/i.test(m)) return 'Call every hook on every draw: not inside an if, a loop, or after a return.';
  if (/too many re-renders|maximum update depth/i.test(m)) return 'State is set while drawing, which draws again. Set it in an event: onClick={() => setOpen(true)}, not onClick={setOpen(true)}.';
  if (/objects are not valid as a react child/i.test(m)) return 'Show one of its values, or go through the list with .map().';
  if (/element type is invalid/i.test(m)) return 'Often a mix-up of import X and import { X }, or a file that doesn’t export its component.';
  if (native && /text strings must be rendered|unexpected text node/i.test(m)) return 'On a phone, words go inside <Text>.';
  if (/cannot read propert(?:y|ies) of (undefined|null)|(undefined|null) is not an object|can't access property/i.test(m)) return 'What’s before the dot is empty here. Check where it comes from, or use ?. to skip it.';
  if (/closing tag for/i.test(m)) return 'Every tag that opens has to close, in the same order.';
  return null;
}

/** Everything about the error as text, to paste into a search or a chat. */
export function errorText(e: PageError, source: string | null): string {
  const out = [errorTitle(e)];
  if (e.file) {
    out.push('', e.file + (e.line ? ':' + e.line : ''));
    if (source !== null && e.line) for (const l of codeFrame(source, e.line, e.column, e.message).lines) out.push((l.at ? '> ' : '  ') + String(l.n).padStart(4) + ' | ' + l.text);
  }
  const list = (title: string, frames: ErrorFrame[]) => {
    if (frames.length) out.push('', title, ...frames.map((f) => '  at ' + (f.name || '(anonymous)') + (f.file ? ' (' + f.file + (f.line ? ':' + f.line : '') + ')' : f.lib ? ' (' + f.lib + ')' : '')));
  };
  list('Components:', e.components);
  list('Call stack:', e.stack);
  return out.join('\n');
}
