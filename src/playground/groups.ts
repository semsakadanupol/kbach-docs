import { classesWithOffsets } from '@kbach/react/tools';

// Variant groups in the playground (2026-12-01, the user: "what about playground"): a class string
// like `p-4 hover:(bg-blue-7 underline)` is the classes it stands for, `p-4 hover:bg-blue-7
// hover:underline`, everywhere the playground reads classes, as in a real build (@kbach/react's
// plugin) or page (@kbach/browser). Until then the canvas split it on spaces, so it got no CSS and
// the checks called `hover:(bg-blue-7` and `underline)` unknown. Inside the canvas the same
// expanding is done by canvas-groups.js (no imports there); tests/groups.mjs holds both to the
// engine's own expand_groups.

/** Whether a class string has a group in it (a variant's `:` right before a `(`). */
export const hasGroup = (s: string): boolean => s.includes(':(');

/** The flat classes a class string stands for, joined by spaces. */
export function flatClasses(str: string): string {
  return hasGroup(str) ? classesWithOffsets(str).map((c) => c.cls).join(' ') : str;
}

/** HTML with every `class="…"` holding a group written as its flat classes (what the canvas renders). */
export function flatHtml(html: string): string {
  if (!hasGroup(html)) return html;
  return html.replace(/(\sclass\s*=\s*)(["'])([^"']*)\2/gi, (whole, attr: string, q: string, cls: string) => (hasGroup(cls) ? attr + q + flatClasses(cls) + q : whole));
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
