// Keeps the docs of the release that's installed, before they move on to the next one:
//
//   npm run docs:freeze            asks for nothing: the version is the installed @kbach/react's
//   npm run docs:freeze -- 0.0.1   under another name
//
// It builds the site for the folder /v<version>, with the engine it has now, and writes
// versions/<version>.zip (the pages, without the playground) and versions/<version>.json (its place
// in the version menu). Commit both. Every later build unpacks them (unpack-versions.mjs).
// It uses out/: run `npm run build` afterwards for the newest docs.
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { zipSync } from 'fflate';

const root = process.cwd();
const version = process.argv[2] ?? JSON.parse(readFileSync(join(root, 'node_modules/@kbach/react/package.json'), 'utf8')).version;
if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version)) throw new Error('Not a version: ' + version);
const base = '/v' + version;
const at = (ext) => join(root, 'versions', version + ext);
if (statSync(at('.zip'), { throwIfNoEntry: false })) throw new Error('versions/' + version + '.zip is there already. Delete it first to make it again.');

execSync('npm run build', { stdio: 'inherit', env: { ...process.env, KBACH_DOCS_BASE: base } });

const out = join(root, 'out');
/** Left out: the playground and what only it loads, and the files for search engines and assistants (the newest docs' count). */
const SKIP = /^(playground(\/|\.)|ts\/|kbach\/|kbach-(assets|browser)\.d\.ts|sitemap\.xml|robots\.txt|llms(-full)?\.txt|versions\.json|og\.png|[\w-]+\.(txt)$|google|BingSiteAuth)/;
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

const files = {};
for (const path of walk(out)) {
  const name = relative(out, path).split(sep).join('/');
  const prefetch = existsAsPage(name);
  if (SKIP.test(name) && !prefetch) continue;
  let data = readFileSync(path);
  // a stylesheet's own addresses don't get the folder from Next.js
  if (/\.(css|html)$/.test(name)) data = Buffer.from(data.toString('utf8').replace(/url\((["']?)\/fonts\//g, 'url($1' + base + '/fonts/'));
  files[name] = new Uint8Array(data);
}

/** A page's prefetch file (sizing.txt), which a link on hover asks for. */
function existsAsPage(name) {
  return name.endsWith('.txt') && !name.startsWith('playground') && !name.startsWith('llms') && !!statSync(join(out, name.replace(/\.txt$/, '.html')), { throwIfNoEntry: false });
}

const versions = JSON.parse(readFileSync(join(out, 'versions.json'), 'utf8'));
mkdirSync(join(root, 'versions'), { recursive: true });
writeFileSync(at('.zip'), zipSync(files, { level: 9 }));
writeFileSync(at('.json'), JSON.stringify({ id: version, base, pages: versions[0].pages }, null, 2) + '\n');
console.log('Kept ' + version + ': ' + Object.keys(files).length + ' files, versions/' + version + '.zip is ' + (statSync(at('.zip')).size / 1048576).toFixed(1) + ' MB.');
