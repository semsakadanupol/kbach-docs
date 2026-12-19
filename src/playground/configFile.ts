// kbach.config.js's frame in the playground (2026-12-19, the user: "make kbach config js like html
// tag in playground delete, replace, etc"), as index.html has its skeleton (document.ts): the line
// that opens the config and the }; that closes it stay, what's between them is the reader's.
//
//   /** @type {import('@kbach/react').KbachConfig} */   the reader's (comments)
//   window.kbachConfig = {                               stays (module.exports = { on a React page)
//     …                                                  the reader's
//   };                                                   stays
//
// Plain text in, plain text out; configLock.ts puts it on the editor. (No imports: Node's own test
// runner reads this file as it is, tests/config-file.mjs.)

/** Whose file: a plain HTML page's (window.kbachConfig) or the build plugin's, React (module.exports). */
export type ConfigKind = 'page' | 'plugin';

interface Range {
  from: number;
  to: number;
}

const START = { page: 'window.kbachConfig = ', plugin: 'module.exports = ' };
const OPENS = /(?:module\.exports\s*=|export\s+default|window\.kbachConfig\s*=)\s*\{/;
/** The line a whole config has, at the start of a line (its value may be a name: export default config). */
const WHOLE = /^[ \t]*(?:module\.exports\s*=|export\s+default\b|window\.kbachConfig\s*=)\s*/m;
/** Comments, strings and braces: a brace in a comment or a string is text. */
const TOKENS = /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:\\.|[^'\\\n])*'?|"(?:\\.|[^"\\\n])*"?|`(?:\\[\s\S]|[^`\\])*`?|[{}]/g;

/** Where the braces are: the one that closes the one at `open` (-1: none does), and the file's last }. */
function braces(text: string, open: number): { close: number; last: number } {
  let depth = 0;
  let close = -1;
  let last = -1;
  for (const m of text.slice(open).matchAll(TOKENS)) {
    if (m[0] === '{') depth++;
    else if (m[0] === '}') {
      last = open + m.index;
      if (--depth === 0 && close < 0) close = last;
    }
  }
  return { close, last };
}

/** Comments only, or one being typed ("/", "/*"). */
function commentsOnly(text: string): boolean {
  return /^[\s/*]*$/.test(text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ''));
}

export interface ConfigParts {
  /** the line that opens the config, and the } (and its ;) that closes it */
  open: Range;
  close: Range;
  /** what's between them */
  body: Range;
}

/** Where the frame is, or null when the file has none (export default config, or not a config at all). */
export function configParts(text: string): ConfigParts | null {
  const m = OPENS.exec(text);
  if (!m) return null;
  const bodyAt = m.index + m[0].length;
  // (the last }, not the one that matches: an extra } typed in the body is the reader's to take out)
  const end = braces(text, bodyAt - 1).last;
  if (end < bodyAt) return null;
  const semi = /^\s*;/.exec(text.slice(end + 1));
  return { open: { from: m.index, to: bodyAt }, body: { from: bodyAt, to: end }, close: { from: end, to: end + 1 + (semi ? semi[0].length : 0) } };
}

/** Whether `text` is a whole config: the frame, its braces matching, nothing but comments after it. */
export function isWholeConfig(text: string): boolean {
  const m = OPENS.exec(text);
  if (!m) return false;
  const { close } = braces(text, m.index + m[0].length - 1);
  return close >= 0 && commentsOnly(text.slice(close + 1).replace(/^\s*;/, ''));
}

/** Whether there's only comments around the frame (code there would have to run: config.ts says no). */
export function cleanAround(text: string): boolean {
  const parts = configParts(text);
  return !!parts && commentsOnly(text.slice(0, parts.open.from)) && commentsOnly(text.slice(parts.close.to));
}

/** A whole config in this kind of page's form: window.kbachConfig = on a plain page, module.exports = in React. */
export function configAs(kind: ConfigKind, text: string): string {
  const m = WHOLE.exec(text);
  if (!m || /window\.kbachConfig/.test(m[0]) === (kind === 'page')) return text;
  return text.slice(0, m.index) + START[kind] + text.slice(m.index + m[0].length);
}

/** Pasted text that is a whole config: the file it becomes. null: a piece of one, pasted as usual. */
export function pastedConfig(kind: ConfigKind, pasted: string): string | null {
  return WHOLE.test(pasted) ? configAs(kind, pasted.trim() + '\n') : null;
}

const TYPE = "/** @type {import('@kbach/react').KbachConfig} */\n";
// (the preview's moon button works with any darkMode; 'class' is what the default file has)
const DARK_MODE = "  // 'class' (the preview's moon button), 'attribute' or 'media'\n  darkMode: 'class',\n";

/**
 * The file when everything in it is replaced (select all, then typing, pasting a piece, Backspace,
 * Delete or Cut; '' for those): a working config with `text` inside, and where the cursor goes.
 * The dark mode setting stays unless the text has its own.
 */
export function configWith(kind: ConfigKind, text: string): { code: string; cursor: number } {
  let inside = text.trim();
  // the object alone, { … }: its braces are the frame's
  const object = /^\{([\s\S]*)\}\s*;?$/.exec(inside);
  if (object && braces(inside, 0).close === inside.lastIndexOf('}')) inside = object[1].trim();
  const own = /(?:^|[\s{,'"])darkMode['"]?\s*:/.test(inside);
  const before = TYPE + START[kind] + '{\n' + (own ? '' : DARK_MODE) + '  ' + indented(inside);
  return { code: before + '\n};\n', cursor: before.length };
}

/** `text`'s lines 2 in from the frame, however deep they were. */
function indented(text: string): string {
  const [first, ...rest] = text.split('\n');
  const depth = Math.min(...rest.filter((l) => l.trim()).map((l) => /^[ \t]*/.exec(l)![0].length));
  return [first, ...rest.map((l) => (l.trim() ? '  ' + l.slice(depth) : ''))].join('\n');
}

export interface Change extends Range {
  insert: string;
}

/**
 * What an edit of the file may do. 'keep': it goes through (it's inside the frame, in the comments
 * around it, or it makes a whole config). Else the file it makes instead: everything replaced
 * starts from configWith; any other edit keeps only its part inside the frame. null: nothing.
 */
export function configEdit(kind: ConfigKind, before: string, changes: Change[]): 'keep' | { changes: Change[]; cursor?: number } | null {
  let after = '';
  let at = 0;
  for (const c of changes) {
    after += before.slice(at, c.from) + c.insert;
    at = c.to;
  }
  after += before.slice(at);
  const parts = configParts(before);
  const first = changes[0];
  const end = changes[changes.length - 1].to;
  const everything = (code: string, cursor: number) => ({ changes: [{ from: 0, to: before.length, insert: code }], cursor });

  if (!parts) {
    // no frame to keep (an empty file, export default config): only replacing it all gives it one
    if (before.slice(0, first.from).trim() || before.slice(end).trim() || isWholeConfig(after)) return 'keep';
    const made = configWith(kind, after);
    return everything(made.code, made.cursor);
  }

  const touches = (r: Range) => changes.some((c) => c.to > r.from && c.from < r.to);
  const locked = touches(parts.open) || touches(parts.close);
  if (locked ? isWholeConfig(after) : true) {
    if (cleanAround(after) || !cleanAround(before)) {
      const code = locked ? configAs(kind, after) : after;
      return code === after ? 'keep' : everything(code, code.length);
    }
  }

  // Everything replaced: from the opening line (or the top) to the closing brace, in one change
  if (changes.length === 1 && first.from <= parts.open.from && first.to > parts.close.from) {
    // (comments above the frame that weren't selected aren't part of what was typed. A change that
    // starts inside them shares its first characters with them: browsers report the smallest change)
    const above = before.slice(0, parts.open.from);
    const left = above.trim() && !above.slice(first.from).trim() ? first.from : 0;
    const made = configWith(kind, after.slice(left));
    return everything(made.code, made.cursor);
  }

  // the parts inside the frame, its first and last line breaks kept (the frame stays on its own lines)
  const body = before.slice(parts.body.from, parts.body.to);
  const lead = /^[ \t]*\n/.exec(body)?.[0].length ?? 0;
  const tail = lead < body.length ? (/\n[ \t]*$/.exec(body)?.[0].length ?? 0) : 0;
  const inner = { from: parts.body.from + lead, to: Math.max(parts.body.from + lead, parts.body.to - tail) };
  const kept = changes
    .filter((c) => c.to > c.from && c.to > parts.body.from && c.from < parts.body.to)
    .map((c) => ({ from: Math.max(inner.from, c.from), to: Math.min(inner.to, c.to), insert: c.insert }))
    .filter((c) => c.from <= c.to && (c.to > c.from || c.insert));
  return kept.length ? { changes: kept } : null;
}
