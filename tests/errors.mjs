// The error screen's reading of an error (src/playground/errors.ts): what the canvas sends is
// checked, the code around the line is cut out and the place in it found, and what to do is said.
// Node runs the TypeScript file as it is. (No browser.)
import { canvasError, codeFrame, compileError, errorHelp, errorText, errorTitle, sameError, whereWritten } from '../src/playground/errors.ts';

let failures = 0;
const check = (ok, msg) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) failures++;
};
const source = "import { user } from './user';\n\nexport default function App() {\n  const first = 1;\n  return (\n    <main>\n      <h1>{user.profile.name}</h1>\n    </main>\n  );\n}\n";
const lines = (file) => (file === 'src/App.jsx' ? 11 : file === 'src/user.js' ? 3 : 0);
const sent = {
  type: 'problem',
  name: 'TypeError',
  message: "Cannot read properties of undefined (reading 'name')",
  stack: [{ name: 'App', file: true, line: 7 }, { name: 'renderWithHooks', lib: 'react-dom', line: 90 }, { name: '', file: true, line: 40 }, { name: 'x', file: 'gone.js', line: 1 }],
  components: [{ name: 'App', file: true, line: 7 }],
};

const e = canvasError(sent, 'src/App.jsx', lines);
check(e.file === 'src/App.jsx' && e.line === 7 && errorTitle(e) === "TypeError: Cannot read properties of undefined (reading 'name')", 'an error is where its first frame in the project is ' + JSON.stringify([e.file, e.line]));
check(e.stack.length === 2 && e.stack[1].lib === 'react-dom', 'a frame past the file’s end (the lines that mount App), or in a file that isn’t there, is left out');
const named = canvasError({ ...sent, components: [{ name: 'App' }, { name: 'View' }] }, 'src/App.jsx', lines, (n) => whereWritten([['src/App.jsx', source]], n));
check(named.components.length === 1 && named.components[0].line === 3, 'a component React has no place for is looked up in the code; one that isn’t there is a library’s ' + JSON.stringify(named.components));
const typo = canvasError({ name: 'SyntaxError', message: 'Unexpected token', file: 'src/user.js', line: 2, column: 5, stack: [] }, 'src/App.jsx', lines);
check(typo.file === 'src/user.js' && typo.line === 2 && typo.column === 5, 'a syntax error is where the browser says, with its column');
const odd = canvasError({ name: {}, message: 7, stack: 'no', components: [null, 4, { line: 'x' }], line: -1 }, 'src/App.jsx', lines);
check(odd.name === '' && odd.message && odd.stack.length === 0 && odd.file === null, 'whatever else the page sends is not taken as it comes ' + JSON.stringify(odd));

const f = codeFrame(source, 7, null, e.message);
check(f.lines.map((l) => l.n).join() === '4,5,6,7,8,9' && f.lines.find((l) => l.at).text === '    <h1>{user.profile.name}</h1>', 'the code around it, without the indent its lines share ' + JSON.stringify(f.lines.map((l) => l.text)));
check(f.lines.find((l) => l.at).text.slice(f.caret.from, f.caret.from + f.caret.length) === 'name', 'the name in the message is marked on the line');
check(codeFrame('a\n\tfoo.bar();\n', 2, null, 'foo.bar is not a function').caret.from === 6, 'a.b is not a function marks b');
check(codeFrame('const a = ;', 1, 11, 'Unexpected token').caret.from === 10 && codeFrame('x', 9, 1, 'y').lines.length === 0, 'a compile error’s column is marked; a line the file no longer has shows nothing');

check(/closing tag|has to close/.test(errorHelp(compileError({ file: 'a', line: 1, message: 'Expected corresponding JSX closing tag for <div>.' }), false)), 'a tag left open: what to do');
check(/lodash/.test(errorHelp({ ...e, message: 'Failed to resolve module specifier "lodash". Relative references must start with either "/", "./", or "../".' }, false)), 'a package the playground hasn’t got is named');
check(errorHelp({ ...e, message: 'Something of my own' }, false) === null, 'and nothing is made up for an error it doesn’t know');
check(errorText(e, source).includes('src/App.jsx:7') && errorText(e, source).includes('>    7 | ') && errorText(e, source).includes('at App (src/App.jsx:7)'), 'Copy has the message, the place, the code and the stack');
check(sameError(e, { ...e, stack: [] }) && !sameError(e, typo), 'the same error twice is one');

console.log(failures ? '\n' + failures + ' failed' : '\nall passed');
process.exit(failures ? 1 : 0);
