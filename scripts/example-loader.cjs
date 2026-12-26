// `import folder from '…/content/playground/<id>/<kind>/example.json?example'` (next.config.ts):
// the example's whole project as one module: example.json's name, hint and tags, its id and kind
// (the folders' names), and every file by its path in the project (src/components/Card.tsx).
// (a loader is CommonJS)
/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');
const { readExample } = require('./example-folder.cjs');

module.exports = function exampleLoader() {
  const { id, kind, meta, sources, dirs } = readExample(path.dirname(this.resourcePath));
  const files = {};
  const folders = new Set(dirs.filter((d) => fs.existsSync(d)));
  for (const [rel, full] of Object.entries(sources)) {
    // (an editor's temporary file, gone again since the folder was listed)
    if (!fs.existsSync(full)) continue;
    if (this.addDependency) this.addDependency(full);
    folders.add(path.dirname(full));
    files[rel] = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
  }
  // (a file added to one of its folders is noticed too)
  if (this.addContextDependency) for (const dir of folders) this.addContextDependency(dir);
  return 'export default ' + JSON.stringify({ ...meta, id, kind, files }) + ';';
};
