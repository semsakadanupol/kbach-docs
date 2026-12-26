import { useEffect, useState } from 'react';

/** Types each line letter by letter, waits, rubs it out and types the next. Gives the text so far. */
export function useTypewriter(lines: string[], speed = 45, hold = 2200): string {
  const [{ line, at, back }, setState] = useState({ line: 0, at: 0, back: false });
  const text = lines[line];
  const full = at === text.length;
  useEffect(() => {
    const timer = setTimeout(
      () =>
        setState((s) => {
          if (!s.back) return full ? { ...s, back: true } : { ...s, at: s.at + 1 };
          if (s.at > 0) return { ...s, at: s.at - 1 };
          return { line: (s.line + 1) % lines.length, at: 0, back: false };
        }),
      full && !back ? hold : back ? speed / 2 : speed,
    );
    return () => clearTimeout(timer);
  }, [lines, at, back, full, speed, hold]);
  return text.slice(0, at);
}
