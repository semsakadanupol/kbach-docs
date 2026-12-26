// `import folder from '…/content/playground/<id>/example.json?example'` (next.config.ts): the
// example's whole folder as one module: example.json's name, kind, hint and tags, its id (the
// folder's name), and every other file by its path in the project (src/components/Card.tsx).
// (a loader is CommonJS)
/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');

module.exports = function exampleLoader(source) {
  const dir = path.dirname(this.resourcePath);
  const files = {};
  const walk = (sub) => {
    for (const entry of fs.readdirSync(path.join(dir, sub), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const rel = sub ? sub + '/' + entry.name : entry.name;
      const full = path.join(dir, rel);
      if (entry.isDirectory()) {
        if (this.addContextDependency) this.addContextDependency(full);
        walk(rel);
      } else if (rel !== 'example.json') {
        if (this.addDependency) this.addDependency(full);
        files[rel] = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
      }
    }
  };
  if (this.addContextDependency) this.addContextDependency(dir);
  walk('');
  return 'export default ' + JSON.stringify({ ...JSON.parse(source), id: path.basename(dir), files }) + ';';
};
