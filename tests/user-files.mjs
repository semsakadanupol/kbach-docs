// The reader's own files (src/playground/userFiles.ts): paths and names the Explorer takes,
// imports found as a bundler finds them, index.html loading them, and each file as a module.
// Node runs the TypeScript file as it is. (No browser.)
import { added, clashes, editorModeFor, foldersIn, joinPath, moduleSource, moveInto, movedImports, movedLinks, nameProblem, pageUsesUserFiles, relativeSpec, removed, renamed, resolveFile, rewriteImports, withUserFiles } from '../src/playground/userFiles.ts';

let failures = 0;
const check = (ok, msg) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) failures++;
};

// --- paths
check(joinPath('src/App.jsx', './components/Button') === 'src/components/Button' && joinPath('src/a/b.js', '../c.js') === 'src/c.js', 'joinPath: ./ and ../ from the file’s folder');
check(joinPath('App.jsx', '../x.js') === null, 'joinPath: leaving the project is no path');
const files = { 'src/components/Button.jsx': 'x', 'src/lib/index.ts': 'y', 'data.json': '{}', 'src/empty/': '' };
const has = (p) => p in files && !p.endsWith('/');
check(resolveFile('src/App.jsx', './components/Button', has) === 'src/components/Button.jsx', 'resolveFile: the extension can be left out');
check(resolveFile('src/App.jsx', './lib', has) === 'src/lib/index.ts', 'resolveFile: a folder means its index file');
check(resolveFile('src/App.jsx', '../data.json', has) === 'data.json' && resolveFile('src/App.jsx', './nope', has) === null, 'resolveFile: a whole name works; a missing file is null');

// --- names typed in the Explorer
check(nameProblem('components/Button.jsx') === null && nameProblem('styles.css') === null, 'nameProblem: a name, with folders or not, is fine');
check(['', '  ', '/a', 'a/', 'a//b', '../a', 'a/./b', 'a:b', 'a\\b'].every((n) => nameProblem(n) !== null), 'nameProblem: empty, slashes at the ends, //, . and .., : and \\ are refused');
const project = ['index.html', 'src/App.jsx', 'src/components/Button.jsx'];
check(clashes('src/App.jsx', project) && clashes('src/', project) && clashes('src/App.jsx/x.js', project), 'clashes: the same file, an existing folder, a folder where a file is');
check(clashes('src', project) && !clashes('src/Card.jsx', project) && !clashes('lib/', project), 'clashes: a file where a folder is; a new name is fine');
check([...foldersIn(['src/components/Button.jsx', 'lib/'])].sort().join(' ') === 'lib/ src/ src/components/', 'foldersIn: every folder the paths make');

// --- add, rename, remove
check(JSON.stringify(added({ 'lib/': '' }, 'lib/a.js', 'A')) === JSON.stringify({ 'lib/a.js': 'A' }), 'added: a file in an empty folder takes its place');
check(JSON.stringify(renamed({ 'lib/a.js': 'A', 'lib/b/c.js': 'C', 'd.js': 'D' }, 'lib/', 'util/')) === JSON.stringify({ 'util/a.js': 'A', 'util/b/c.js': 'C', 'd.js': 'D' }), 'renamed: a folder moves with all in it');
check(JSON.stringify(removed({ 'lib/a.js': 'A', 'd.js': 'D' }, 'lib/a.js')) === JSON.stringify({ 'd.js': 'D', 'lib/': '' }), 'removed: the last file in a folder leaves the folder');
check(JSON.stringify(removed({ 'lib/a.js': 'A', 'lib/b/c.js': 'C', 'd.js': 'D' }, 'lib/')) === JSON.stringify({ 'd.js': 'D' }), 'removed: a folder goes with all in it');

// --- imports in compiled code
const missing = [];
const code = "import Button from './components/Button';\nimport { x } from \"./lib\";\nimport './nope';\nconst m = import('../data.json');\nexport * from './components/Button';\nimport React from 'react';";
const out = rewriteImports(code, 'src/App.jsx', has, (s) => missing.push(s));
check(out.includes("from '@play/src/components/Button.jsx'") && out.includes('from "@play/src/lib/index.ts"') && out.includes("import('@play/data.json')") && out.includes("export * from '@play/src/components/Button.jsx'"), 'rewriteImports: each relative import names its file’s module');
check(out.includes("import '@play/missing/./nope'") && JSON.stringify(missing) === '["./nope"]' && out.includes("from 'react'"), 'rewriteImports: a missing file is reported, and named so the page asks the server for nothing; a package is left');

// --- index.html loading the reader's files
const page = '<head><link rel="stylesheet" href="style.css" /><link rel="stylesheet" href="https://x.com/a.css"><script src="kbach.config.js"></script></head><body><img src="logo.svg"><script type="module" src="./app.js"></script><script src="/old.js"></script></body>';
const mine = { 'style.css': 'p { color: red }', 'logo.svg': '<svg/>', 'app.js': 'go()', 'old.js': 'old()' };
const done = withUserFiles(page, mine);
check(done.includes('<style data-file="style.css">p { color: red }</style>') && done.includes('href="https://x.com/a.css"') && done.includes('<script src="kbach.config.js"></script>'), 'withUserFiles: a stylesheet of the reader’s is put in; a CDN’s and kbach.config.js stay');
check(done.includes('<script type="module">import "@play/app.js";</script>') && done.includes('<script data-file="old.js">\nold()\n</script>') && done.includes('src="data:image/svg+xml'), 'withUserFiles: a module script imports its module, a classic one is put in, an SVG image is a data: URL');
check(pageUsesUserFiles(page, mine) && !pageUsesUserFiles(page, {}) && !pageUsesUserFiles('<p>hi</p>', mine), 'pageUsesUserFiles: only when index.html loads one');

// --- each file as a module
check(moduleSource('a.css', 'p{}', 'react').source.includes('document.head.appendChild(style)') && moduleSource('a.css', 'p{}', 'native').source.startsWith('console.warn('), 'moduleSource: imported CSS goes in the page; on React Native it only says there’s no CSS');
check(moduleSource('a.json', '{"n":1}', 'react').source === 'export default {"n":1};' && !!moduleSource('b.json', '{', 'react').error, 'moduleSource: JSON is its value; broken JSON is a problem');
check(moduleSource('notes.md', '# Hi', 'html').source === 'export default "# Hi";', 'moduleSource: any other file is its text');
check(editorModeFor('a.css') === 'style' && editorModeFor('a.tsx') === 'tsx' && editorModeFor('a.json') === 'json' && editorModeFor('a.svg') === 'html' && editorModeFor('README') === 'text', 'editorModeFor: by the extension');

// --- moving files, as the Explorer's drag and drop and Cut / Paste do
const tree = ['index.html', 'src/App.jsx', 'src/components/Button.jsx', 'src/components/Card.jsx', 'src/lib/index.ts', 'src/lib/math.ts', 'styles.css'];
const there = (p) => tree.includes(p);
check(relativeSpec('src/App.jsx', 'src/components/Button') === './components/Button' && relativeSpec('src/components/Button.jsx', 'src/lib') === '../lib' && relativeSpec('a/b/c.js', 'd.js') === '../../d.js', 'relativeSpec: ./ in the same folder or under it, ../ for each folder up');
const two = moveInto(['src/components/Button.jsx', 'src/components/Card.jsx'], 'src/ui/', tree);
check(two && 'moved' in two && two.moving.length === 2 && two.moved('src/components/Card.jsx') === 'src/ui/Card.jsx' && two.moved('src/App.jsx') === 'src/App.jsx', 'moveInto: several files go into the folder, by their names; the rest stay');
const folder = moveInto(['src/components/', 'src/components/Button.jsx'], '', tree);
check(folder && 'moved' in folder && folder.moving.join() === 'src/components/' && folder.moved('src/components/Button.jsx') === 'components/Button.jsx', 'moveInto: a folder brings what’s in it, and a file picked inside it isn’t moved twice');
check(moveInto(['src/App.jsx'], 'src/', tree) === null, 'moveInto: into its own folder, nothing changes');
check(/inside itself/.test(moveInto(['src/'], 'src/components/', tree)?.problem ?? ''), 'moveInto: a folder can’t go inside itself');
check(/already in/.test(moveInto(['src/lib/index.ts'], 'src/', [...tree, 'src/index.ts'])?.problem ?? '') && /already in/.test(moveInto(['src/a/x.js', 'src/b/x.js'], '', [...tree, 'src/a/x.js', 'src/b/x.js'])?.problem ?? ''), 'moveInto: a name already there, or two of the same name, is refused');
const moved = two.moved;
const app = "import Button from './components/Button';\nimport { Card } from './components/Card.jsx';\nimport { add } from './lib';\nimport x from './nope';\n";
check(movedImports(app, 'src/App.jsx', 'src/App.jsx', moved, there) === "import Button from './ui/Button';\nimport { Card } from './ui/Card.jsx';\nimport { add } from './lib';\nimport x from './nope';\n", 'movedImports: an importer’s imports follow the moved files, in their form; others, and missing ones, stay');
check(movedImports("import { add } from '../lib';\nimport Card from './Card';", 'src/components/Button.jsx', 'src/ui/Button.jsx', moved, there) === "import { add } from '../lib';\nimport Card from './Card';", 'movedImports: a moved file’s imports of what moved with it, or of a folder the same distance away, stay');
const deeper = moveInto(['src/components/Button.jsx'], 'src/components/forms/', tree).moved;
check(movedImports("import { add } from '../lib/math';", 'src/components/Button.jsx', 'src/components/forms/Button.jsx', deeper, there) === "import { add } from '../../lib/math';", 'movedImports: a moved file’s own imports are pointed from where it is now');
const css = moveInto(['styles.css'], 'src/', tree).moved;
check(movedLinks('<link rel="stylesheet" href="./styles.css"><script src="https://cdn.x/y.js"></script><a href="#top">', css, there) === '<link rel="stylesheet" href="./src/styles.css"><script src="https://cdn.x/y.js"></script><a href="#top">', 'movedLinks: index.html’s link to a moved file follows it; a CDN and #top stay');

console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
process.exit(failures ? 1 : 0);
