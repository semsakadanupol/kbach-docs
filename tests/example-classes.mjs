// Every class in every playground example (content/playground/*/: each file, components
// included) is a real Kbach class with the example's own kbach.config.js, as the engine says. In
// a React Native example, none is web only (grid, gradients, animations…: a phone has no style for
// them). Classes are read where Kbach's build finds them: class="…", className="…" and the
// strings in a clsx(…) call. (No browser.)
//
//   node tests/example-classes.mjs [id]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { generate_css, expand_groups } from '@kbach/core-engine/node';
import { withColorVariables } from '@kbach/react/tools';
import { parseConfig, themeFromConfig } from '../src/playground/config.ts';

const DIR = 'content/playground';
const only = process.argv[2];
const MARKER = /^(?:(?:group|peer)(?:\/[\w-]+)?|dark)$/;
// web only (the React Native package's AGENTS.md): no style on a phone, and no warning
const WEB_ONLY = /(?:^|:)(?:grid|grid-cols-|grid-rows-|col-span|row-span|bg-linear|bg-radial|bg-conic|from-|via-|to-|animate-|transition|duration-|ease-|delay-|ring|blur|backdrop-|filter|drop-shadow|stagger-|group|peer|has-|clip-|text-gradient|pt-safe|h-screen|h-dvh|min-h-screen)/;
const NATIVE_VARIANTS = /(?:^|:)(?:group-|peer-|has-|\*:|before:|after:|@)/;

let failures = 0;
const fail = (msg) => {
  failures++;
  console.log('FAIL ' + msg);
};

/** The class strings in a file, with their line, where Kbach's build reads them. */
function classStrings(path, text) {
  const out = [];
  const lineAt = (i) => text.slice(0, i).split('\n').length;
  // class="…" and className="…" (also class='…', and inside JS template strings)
  for (const m of text.matchAll(/\bclass(?:Name)?=(["'])([^"']*)\1/g)) out.push({ s: m[2], line: lineAt(m.index) });
  // the strings in clsx(…) and in className={…}: up to the closing parenthesis or brace
  for (const m of text.matchAll(/\bclsx\(|\bclassName=\{/g)) {
    const [open, close] = m[0].endsWith('(') ? ['(', ')'] : ['{', '}'];
    let depth = 0;
    let i = m.index + m[0].length - 1;
    for (; i < text.length; i++) {
      if (text[i] === open) depth++;
      else if (text[i] === close && --depth === 0) break;
    }
    const call = text.slice(m.index, i);
    for (const s of call.matchAll(/(["'`])((?:(?!\1)[^\\\n])*)\1/g)) {
      // (a string in a comparison is a value, not classes: tone === 'sky', as Kbach's scanner reads it)
      if (/[=!]==?\s*$/.test(call.slice(Math.max(0, s.index - 4), s.index)) || /^\s*[=!]==?/.test(call.slice(s.index + s[0].length))) continue;
      out.push({ s: s[2], line: lineAt(m.index) });
    }
  }
  // any other string in a script that reads as a list of classes (most of its words are), so a
  // typo in a class kept in a variable is caught too
  if (/\.[jt]sx?$/.test(path)) {
    for (const m of text.matchAll(/(["'`])((?:(?!\1)[^\\\n$])*)\1/g)) {
      const words = m[2].trim().split(/\s+/);
      if (words[0] && words.every((w) => /^[a-z!@*\[-][!-~]*$/.test(w))) out.push({ s: m[2], line: lineAt(m.index), loose: true });
    }
  }
  return out;
}

const ids = readdirSync(DIR, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(`${DIR}/${d.name}/example.json`)).map((d) => d.name);
for (const id of ids.filter((i) => !only || i === only)) {
  const meta = JSON.parse(readFileSync(`${DIR}/${id}/example.json`, 'utf8'));
  const configText = existsSync(`${DIR}/${id}/kbach.config.js`) ? readFileSync(`${DIR}/${id}/kbach.config.js`, 'utf8') : 'module.exports = {};';
  const parsed = parseConfig(configText);
  if (parsed.error) {
    fail(`${id}: kbach.config.js: ${parsed.error.message}`);
    continue;
  }
  const themeJson = JSON.stringify(withColorVariables(themeFromConfig(parsed.config)));
  const known = new Map();
  const isKnown = (cls) => {
    if (MARKER.test(cls) || /^(?:group|peer)\/[\w-]+$/.test(cls)) return true;
    if (!known.has(cls)) known.set(cls, JSON.parse(generate_css(cls, themeJson)).rules.length > 0);
    return known.get(cls);
  };
  let count = 0;
  const bad = [];
  const walk = (sub) => {
    for (const e of readdirSync(`${DIR}/${id}/${sub}`, { withFileTypes: true })) {
      const rel = sub ? sub + '/' + e.name : e.name;
      if (e.isDirectory()) walk(rel);
      else if (/\.(html|[jt]sx?)$/.test(e.name) && e.name !== 'kbach.config.js') {
        const text = readFileSync(`${DIR}/${id}/${rel}`, 'utf8');
        for (const { s, line, loose } of classStrings(rel, text)) {
          const all = expand_groups(s).split(/\s+/).filter(Boolean);
          // (a loose string: only when most of its words are classes)
          if (loose && all.filter(isKnown).length * 2 <= all.length) continue;
          for (const cls of all) {
            if (/[${}]/.test(cls)) continue;
            count++;
            if (!isKnown(cls)) bad.push(`${rel}:${line}  ${cls}: not a Kbach class`);
            else if (meta.kind === 'native' && (WEB_ONLY.test(cls) || NATIVE_VARIANTS.test(cls))) bad.push(`${rel}:${line}  ${cls}: web only, no style on a phone`);
          }
        }
      }
    }
  };
  walk('');
  const unique = [...new Set(bad)];
  if (unique.length) {
    fail(`${id}: ${unique.length} class problems`);
    for (const b of unique) console.log('       ' + b);
  } else console.log(`OK   ${id}: ${count} classes, all Kbach classes${meta.kind === 'native' ? ', none web only' : ''}`);
}
if (failures) {
  console.log(`\n${failures} failed`);
  process.exit(1);
}
console.log('\nall passed');
