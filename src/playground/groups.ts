import { classesWithOffsets } from '@kbach/react/tools';

// Variant groups in the playground: `p-4 hover:(bg-blue-7 underline)` is read as `p-4
// hover:bg-blue-7 hover:underline` everywhere the playground reads classes, as a real build or page
// does. Inside the canvas, canvas-groups.js does the same (no imports there); tests/groups.mjs
// holds both to the engine's expand_groups.

/** Whether a class string has a group in it (a variant's `:` right before a `(`). */
export const hasGroup = (s: string): boolean => s.includes(':(');

/**
 * A class list's text, as the source of a capturing group: no quote in it, except the other kind
 * inside an arbitrary value's brackets (class="before:content-['hi'] p-4"). Only there: in '<p
 * class="' + name + '">' the quote after class=" ends the string. `quote` is the number of the
 * group that captured the opening quote.
 */
export const classListText = (quote: number): string => '((?:[^"\'`]|(?!\\' + quote + ')(?<=\\[[^\\s\\]]*)["\'])*)';
const GROUPED = new RegExp('(\\sclass\\s*=\\s*)(["\'])' + classListText(2) + '\\2', 'gi');

/** The flat classes a class string stands for, joined by spaces. */
export function flatClasses(str: string): string {
  return hasGroup(str) ? classesWithOffsets(str).map((c) => c.cls).join(' ') : str;
}

/** HTML with every `class="…"` holding a group written as its flat classes (what the canvas renders). */
export function flatHtml(html: string): string {
  if (!hasGroup(html)) return html;
  return html.replace(GROUPED, (whole, attr: string, q: string, cls: string) => (hasGroup(cls) ? attr + q + flatClasses(cls) + q : whole));
}

/**
 * What to write in place of `written` (a class as it's written, maybe inside a group) so the
 * flat class `cls` becomes `fix`: inside `hover:(…)`, `bg-blue-500` (cls `hover:bg-blue-500`)
 * becomes `bg-blue-6` for the fix `hover:bg-blue-6`. Null when the fix doesn't keep the group's
 * variants, so it can't be written there.
 */
export function writtenFix(cls: string, written: string, fix: string): string | null {
  if (cls === written) return fix;
  if (!cls.endsWith(written)) return null; // a group's `!` added to it: leave it
  const prefix = cls.slice(0, cls.length - written.length);
  return fix.startsWith(prefix) ? fix.slice(prefix.length) : null;
}

/**
 * A class list as it's written, without the flat classes in `remove` and with `add` at the end. Its
 * groups stay groups (one left empty goes); one class replaced by another that fits its group
 * is replaced where it is.
 */
export function editClassList(written: string, remove: string[], add: string[]): string {
  let out = written;
  let rest = add;
  for (const c of classesWithOffsets(written).reverse()) {
    if (!remove.includes(c.cls)) continue;
    const swap = remove.length === 1 && add.length === 1 ? writtenFix(c.cls, written.slice(c.start, c.end), add[0]) : null;
    if (swap !== null) rest = [];
    out = out.slice(0, c.start) + (swap ?? '') + out.slice(c.end);
  }
  // (from the inside out: md:(hover:()) is empty too)
  for (let before = ''; before !== out; ) {
    before = out;
    out = out.replace(/(^|[\s(])[^\s()]+:\(\s*\)!?(?=[\s)]|$)/g, '$1');
  }
  if (remove.length) out = out.replace(/[ \t]{2,}/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim();
  return [out.trimEnd(), ...rest].filter(Boolean).join(' ');
}

/** `code` with each grouped class that `fixes` names (flat class → its fix) fixed where it's written. */
export function fixInGroups(code: string, fixes: Map<string, string>): string {
  if (!hasGroup(code) || fixes.size === 0) return code;
  return code.replace(/(["'`])((?:(?!\1)[^\\]|\\.)*)\1/g, (whole, q: string, body: string) => {
    if (!hasGroup(body)) return whole;
    let out = body;
    // from the end, so the earlier offsets still hold
    for (const c of classesWithOffsets(body).reverse()) {
      const fix = fixes.get(c.cls);
      const w = fix ? writtenFix(c.cls, body.slice(c.start, c.end), fix) : null;
      if (w !== null) out = out.slice(0, c.start) + w + out.slice(c.end);
    }
    return q + out + q;
  });
}
