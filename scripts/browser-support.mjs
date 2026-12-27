// Writes two files in src/reference/. support.generated.json: which browsers draw the classes in
// each table of the docs, and whether React Native does. classes.generated.json: each table's rows
// with their CSS, so a page needn't load the engine to show them. Nothing is written by hand:
// - the CSS is what the engine makes for each class of a "::classes" or "::support" line;
// - each property, value, selector and at-rule in it is looked up in MDN's browser data
//   (@mdn/browser-compat-data, CC0), so new versions arrive by updating that package.
// Part of `dev` and `build`:
//   node scripts/browser-support.mjs
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { generate_css, resolve_style_json } from '@kbach/core-engine/node';
import { defaultTheme } from '@kbach/react';
import { expandClasses } from '../src/reference/expand.ts';
import { worksOnNative } from '../src/reference/native.ts';
import { prettyRules, swatchColor } from '../src/reference/prettyCss.ts';

const root = new URL('../', import.meta.url);
const bcd = JSON.parse(readFileSync(new URL('node_modules/@mdn/browser-compat-data/data.json', root), 'utf8'));
const theme = JSON.stringify(defaultTheme);
const { css, browsers } = bcd;

/** Every browser has had it this long: it needs no mark. The same 30 months as Baseline's "widely available". */
const MONTHS = 30;
const today = new Date(bcd.__meta.timestamp);
const ago = (months) => new Date(new Date(today).setMonth(today.getMonth() - months)).toISOString().slice(0, 10);
const longAgo = ago(MONTHS);
/** A version this old is only a number: the browser's name says enough. */
const veryLongAgo = ago(60);

const BROWSERS = ['chrome', 'edge', 'safari', 'firefox'];
/** What has no effect to miss where it isn't supported. */
const IGNORED = [
  /^font-family\.ui-/, // the next font in the list is used
  /^cursor\.?/, // (an iPhone has no pointer)
];
/** Values MDN lists somewhere else than under their property. */
const FUNCTIONS = {
  'color-mix': css.types.color?.['color-mix'],
  linear: css.types['easing-function']?.['linear-function'],
};

const released = (browser, version) => browsers[browser].releases[version]?.release_date;

/** The first version of `browser` that has it, or null. `prefixes`: the prefixed names Kbach writes too. */
function since(compat, browser, prefixes) {
  const found = [compat.support[browser] ?? []]
    .flat()
    .filter((s) => typeof s.version_added === 'string' && s.version_added !== 'preview' && !s.flags && !s.alternative_name && (!s.prefix || prefixes.has(s.prefix)))
    // taken out again, and not because a fuller version came
    .filter((s, _, all) => !s.version_removed || all.some((o) => o !== s && o.version_added.replace('≤', '') === s.version_removed))
    .map((s) => s.version_added.replace('≤', ''))
    .filter((v) => released(browser, v) && new Date(released(browser, v)) <= today)
    .sort((a, b) => parseFloat(a) - parseFloat(b));
  return found[0] ?? null;
}

/** What one CSS rule needs of a browser: MDN's entry, and the prefixes it's also written with. */
function needs(rule) {
  const out = [];
  const none = new Set();
  const add = (compat, prefixes = none) => compat && out.push([compat, prefixes]);
  const written = new Set([...rule.matchAll(/(?:^|[{;]\s*)-(webkit|moz)-([a-z-]+)\s*:/g)].map((m) => m[2] + ' -' + m[1] + '-'));
  for (const [, property, raw] of rule.matchAll(/(?:^|[{;]\s*)([a-z-]+)\s*:\s*([^;{}]+)/g)) {
    if (property.startsWith('-')) continue; // Kbach writes the plain one beside it
    const entry = css.properties[property];
    const value = raw.trim();
    // --kb-animate-timeline and others a class only leaves room for: without them, nothing is lost
    if (!entry || /^var\(--kb-[\w-]+,\s*(auto|normal)\)$/.test(value)) continue;
    const prefixes = new Set(['-webkit-', '-moz-'].filter((p) => written.has(property + ' ' + p)));
    const values = [...new Set(value.match(/(?<![\w-])[a-z][a-z-]*/g) ?? [])].filter((v) => entry[v]?.__compat);
    const ignored = (key) => IGNORED.some((r) => r.test(key));
    // a value has its own versions, which count from when the property came
    if (values.length === 0 && !ignored(property)) add(entry.__compat, prefixes);
    for (const v of values) if (!ignored(property + '.' + v)) add(entry[v].__compat, new Set(prefixes).add(prefixes.size ? '-webkit-' : ''));
    for (const [, fn] of value.matchAll(/(?<![\w-])([a-z-]+)\(/g)) add(FUNCTIONS[fn]?.__compat);
  }
  // the selector, without what's in :is() and :where(): a browser skips the parts of those it doesn't know
  let selectors = rule.replace(/\{[^{}]*\}/g, '{');
  for (let before; before !== selectors; ) selectors = ((before = selectors), selectors.replace(/:(is|where)\([^()]*\)/g, ''));
  for (const [, name] of selectors.matchAll(/(?<!\\):{1,2}([a-z][a-z-]*)(?=[\s,{:.)(])/g)) add(css.selectors[name]?.__compat);
  for (const [, name, rest] of rule.matchAll(/@([a-z-]+)([^{]*)\{/g)) {
    if (name === 'media') for (const [, feature] of rest.matchAll(/\(\s*([a-z-]+)/g)) add(css['at-rules'].media[feature]?.__compat);
    else if (name === 'container') add((/scroll-state\(/.test(rest) ? css['at-rules'].container['scroll-state_queries'] : css['at-rules'].container).__compat);
    else if (name === 'starting-style') add(css['at-rules']['starting-style'].__compat);
  }
  return out;
}

const looked = new Map();
/** The first version of each browser that draws a class ('': for years, null: not yet), or false when every browser has for long. */
function supportOf(cls) {
  // a variant alone, "stuck:"
  const full = cls.endsWith(':') ? cls + 'block' : cls;
  if (looked.has(full)) return looked.get(full);
  const all = JSON.parse(generate_css(full, theme)).rules.flatMap((r) => needs(r.rule));
  const versions = {};
  let newest = '';
  for (const b of BROWSERS) {
    const each = all.map(([compat, prefixes]) => since(compat, b, prefixes));
    versions[b] = each.includes(null) ? null : each.sort((x, y) => parseFloat(y) - parseFloat(x))[0];
    if (versions[b]) newest = [newest, released(b, versions[b])].sort().at(-1);
  }
  const phone = all.every(([compat, prefixes]) => since(compat, 'safari_ios', prefixes));
  const missing = Object.values(versions).includes(null);
  for (const b of BROWSERS) if (versions[b] && released(b, versions[b]) <= veryLongAgo) versions[b] = '';
  const result = !missing && phone && newest <= longAgo ? false : { ...versions, ...(phone || versions.safari === null ? {} : { iphone: false }), newest };
  looked.set(full, result);
  return result;
}

/** A table's row: the class, its CSS as a reader needs it, its color, and whether React Native ignores it. */
function rowOf(cls) {
  const blocks = prettyRules(JSON.parse(generate_css(cls, theme)).rules);
  const swatch = swatchColor(blocks);
  // a class with a variant (hover:, md:) depends on a state the table doesn't have: no mark
  return { cls, blocks, ...(swatch && { swatch }), ...(!cls.includes(':') && !onNative(cls) && { webOnly: true }) };
}

const onNative = (cls) => !cls.includes(':') && worksOnNative(resolve_style_json(cls, theme, 'light', false, 1600));

/** The pages about variants: a newer one named there needs a ::support line that says so. */
const VARIANT_PAGES = ['states', 'media-queries', 'group-peer-has', 'position', 'attribute-variants', 'pseudo-elements'];
const unmarked = [];

const tables = {};
const rows = {};
const list = [];
const webOnly = [];
const content = new URL('content/', root);
for (const file of readdirSync(content).filter((f) => f.endsWith('.md')).sort()) {
  const slug = file.slice(0, -3);
  let section = '';
  const natives = [];
  const said = new Set();
  const named = new Set();
  for (const line of readFileSync(new URL(file, content), 'utf8').replace(/\r\n/g, '\n').split('\n')) {
    section = line.match(/^#{2,4} .*\{#([\w-]+)\}\s*$/)?.[1] ?? section;
    // (the tables' first column: "| `starting:` | …")
    if (VARIANT_PAGES.includes(slug) && line.startsWith('|')) for (const [, v] of line.matchAll(/`([a-z][\w-]*:)`/g)) named.add(v);
    const m = line.match(/^::(classes|support) (.+)$/);
    if (!m || /^(missing|new)$/.test(m[2])) continue;
    const classes = expandClasses(m[2]);
    for (const c of classes) said.add(c);
    const native = classes.filter(onNative).length;
    if (m[1] === 'classes') {
      natives.push(native);
      rows[m[2]] = classes.map(rowOf);
    }
    const groups = new Map();
    for (const cls of classes) {
      const s = supportOf(cls);
      if (!s) continue;
      const key = JSON.stringify(s);
      if (!groups.has(key)) groups.set(key, { classes: [], ...s });
      groups.get(key).classes.push(cls);
    }
    const newer = [...groups.values()];
    tables[m[2]] = { count: classes.length, native: native === 0 ? 'none' : native === classes.length ? 'all' : 'some', newer };
    for (const g of newer) list.push({ page: slug, section, ...g });
  }
  for (const v of named) if (!said.has(v) && supportOf(v)) unmarked.push(`content/${file}: "${v}" isn't in every browser. Add it to a line: ::support ${v}`);
  if (natives.length && natives.every((n) => n === 0)) webOnly.push(slug);
}
if (unmarked.length) {
  console.error(unmarked.join('\n'));
  process.exit(1);
}
const reach = (g) => BROWSERS.filter((b) => g[b] !== null).length - (g.iphone === false ? 0.5 : 0);
list.sort((a, b) => reach(a) - reach(b) || b.newest.localeCompare(a.newest));

function write(name, json) {
  const out = new URL('src/reference/' + name, root);
  if (!existsSync(out) || readFileSync(out, 'utf8').replace(/\r\n/g, '\n') !== json) writeFileSync(out, json);
}
write('support.generated.json', JSON.stringify({ data: bcd.__meta, webOnly, tables, list }, null, 1) + '\n');
// (a line a table)
write('classes.generated.json', '{\n' + Object.entries(rows).map(([args, r]) => JSON.stringify(args) + ': ' + JSON.stringify(r)).join(',\n') + '\n}\n');
console.log(`browser-support: ${Object.keys(tables).length} tables, ${list.length} newer features, ${webOnly.length} web only pages (MDN data of ${bcd.__meta.timestamp.slice(0, 10)})`);
