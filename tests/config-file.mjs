// kbach.config.js's frame (src/playground/configFile.ts): which edits go through, what select all
// makes, a pasted config in the page's own form. Node runs the TypeScript file as it is. (No browser.)
import { cleanAround, configAs, configEdit, configParts, configWith, isWholeConfig, pastedConfig } from '../src/playground/configFile.ts';
import { DEFAULT_CONFIG, parseConfig } from '../src/playground/config.ts';
import { configAsScript } from '../src/playground/cdn.ts';

let failures = 0;
const check = (ok, msg) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) failures++;
};

const page = configAsScript(DEFAULT_CONFIG);
/** the file after one edit of `doc`, from `from` to `to` (places, or the text that starts there) */
const at = (doc, x) => (typeof x === 'number' ? x : doc.indexOf(x));
const edit = (doc, from, to, insert, kind = 'page') => {
  const change = { from: at(doc, from), to: at(doc, to), insert };
  const r = configEdit(kind, doc, [change]);
  if (r === null) return doc;
  const list = r === 'keep' ? [change] : r.changes;
  let out = '';
  let pos = 0;
  for (const c of list) {
    out += doc.slice(pos, c.from) + c.insert;
    pos = c.to;
  }
  return out + doc.slice(pos);
};
const works = (text) => !parseConfig(text).error;
const show = (t) => '\n' + t;

// --- the frame
for (const [name, text] of [['HTML', page], ['React', DEFAULT_CONFIG]]) {
  const p = configParts(text);
  check(text.slice(p.open.from, p.open.to) === (name === 'HTML' ? 'window.kbachConfig = {' : 'module.exports = {') && text.slice(p.close.from, p.close.to) === '};', name + ': the frame is the opening line and };');
}
check(configParts('') === null && configParts('export default config') === null, 'no frame in an empty file or a named export');

// --- delete
const empty = edit(page, 0, page.length, '');
check(works(empty) && /^\/\*\* @type/.test(empty) && /window\.kbachConfig = \{/.test(empty) && /darkMode: 'class'/.test(empty) && !/extend/.test(empty), 'select all + Delete leaves a working, empty config:' + show(empty));
check(edit(empty, 0, empty.length, '') === empty, 'and again: the same');
check(edit(page, 'dow.kb', 'kbachConfig', '') === page, 'deleting in window.kbachConfig does nothing');
check(edit(page, '= {', page.indexOf('= {') + 3, '') === page, 'nor does deleting its {');
check(edit(page, page.lastIndexOf('}'), page.lastIndexOf('}') + 1, '') === page, 'nor deleting the last }');
const tail = edit(page, '  extend: {', page.length, '');
check(works(tail) && !/extend/.test(tail) && /\},\n\n?\};\n$/.test(tail), 'deleting from the middle to the end of the file keeps the }; on its own line:' + show(tail));
const top = edit(page, 0, "  extend: {", '');
check(works(top) && /\{\n  extend: \{/.test(top) && !/darkMode/.test(top), 'deleting from the top to the middle keeps the opening line:' + show(top));
check(edit(page, 0, 'window', '') === page.slice(page.indexOf('window')), 'the @type comment is the reader’s: it can go');
const inside = edit(page, '    spacing: {}', '    screens', '');
check(works(inside) && !/spacing/.test(inside), 'an edit inside goes through');

// --- replace
const typed = edit(page, 0, page.length, 'e');
check(/darkMode: 'class',\n  e\n\};\n$/.test(typed), 'select all + a letter: it starts the first setting, inside the frame:' + show(typed));
const piece = edit(page, 0, page.length, "extend: {\n      colors: { brand: '#ff0000' },\n    },");
check(works(piece) && parseConfig(piece).config.extend.colors.brand === '#ff0000' && parseConfig(piece).config.darkMode === 'class' && /\n  extend: \{\n    colors: \{.*\n  \},\n\};\n$/.test(piece), 'select all + a pasted piece works:' + show(piece));
const media = edit(page, 0, page.length, "darkMode: 'media',");
check(parseConfig(media).config.darkMode === 'media' && media.match(/darkMode/g).length === 1, 'a piece with its own darkMode is the only one');
const object = edit(page, 0, page.length, "{ extend: { colors: { brand: '#00ff00' } } }");
check(works(object) && parseConfig(object).config.extend.colors.brand === '#00ff00', 'select all + the object alone: its braces aren’t doubled:' + show(object));
const whole = "module.exports = {\n  extend: { colors: { brand: '#0000ff' } },\n};\n";
check(edit(page, 0, page.length, whole) === whole.replace('module.exports', 'window.kbachConfig'), 'select all + a whole config replaces the file, in the page’s own form');
check(edit(DEFAULT_CONFIG, 0, DEFAULT_CONFIG.length, whole, 'plugin') === whole, 'and as it is in React');
check(edit('', 0, 0, 'x').includes('window.kbachConfig = {'), 'typing in an empty file gives it the frame');
const wrapped = configEdit('page', page, [{ from: 0, to: 0, insert: '{' }, { from: page.length, to: page.length, insert: '}' }]);
check(wrapped === null, 'select all + { (the editor puts braces around it) does nothing');

// --- being typed in: an extra } can be taken out again, a comment can be started anywhere around
const extra = page.replace('  extend: {', '  } extend: {');
check(edit(extra, '} extend', extra.indexOf('} extend') + 2, '') === page, 'an extra } typed inside can be deleted');
check(edit(page, 0, 0, '/') === '/' + page && edit(page, page.length, page.length, '// mine') === page + '// mine', 'comments can be typed above and below');
check(edit(page, 0, 0, 'const x = 1;') === page, 'code above can’t: it wouldn’t run');
check(cleanAround(page) && isWholeConfig("window.kbachConfig = { a: '}', /* } */ b: {} }"), 'braces in strings and comments are text');
check(!isWholeConfig('window.kbachConfig = { a: { }') && !isWholeConfig('window.kbachConfig = { } b }'), 'unmatched braces are no whole config');

// --- pasted
check(pastedConfig('page', whole) === whole.replace('module.exports', 'window.kbachConfig') && pastedConfig('plugin', page) === DEFAULT_CONFIG, 'a pasted config takes the page’s form, both ways');
check(pastedConfig('plugin', 'export default {\n  extend: {},\n};') === 'export default {\n  extend: {},\n};\n', 'export default stays in React');
check(pastedConfig('page', "/** @type {import('tailwindcss').Config} */\nexport default {\n  theme: {},\n}") === "/** @type {import('tailwindcss').Config} */\nwindow.kbachConfig = {\n  theme: {},\n}\n", 'on a plain page it sets window.kbachConfig');
check(pastedConfig('page', "extend: { colors: {} }") === null && pastedConfig('page', "brand: '#fff', // not module.exports = {}") === null, 'a piece of a config is pasted as usual');
check(configAs('page', page) === page && configWith('plugin', '').code.startsWith("/** @type {import('@kbach/react').KbachConfig} */\nmodule.exports = {"), 'each kind has its own opening line');

// --- every example's config has the frame, and survives select all + Delete
const { readdirSync, readFileSync, existsSync } = await import('node:fs');
const dir = new URL('../content/playground/', import.meta.url);
const bad = readdirSync(dir).filter((d) => {
  const f = new URL(d + '/kbach.config.js', dir);
  if (!existsSync(f)) return false;
  const text = readFileSync(f, 'utf8').replaceAll('\r\n', '\n');
  return !configParts(text) || !isWholeConfig(text) || !cleanAround(text) || !works(edit(text, 0, text.length, '', 'plugin'));
});
check(bad.length === 0, 'every example’s config has it ' + bad.join(', '));

console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
process.exit(failures ? 1 : 0);
