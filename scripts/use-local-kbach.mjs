// Installs Kbach from the Kbach repository this folder sits in (../../packages), packed as npm
// would publish it: @kbach/core-engine, @kbach/react, @kbach/browser, @kbach/react-native and @kbach/icons.
// Build them there first (npm run build in each). Then:
//
//   npm run kbach:update
//
// The packs go to kbach-packs/ and package.json points at them (file:kbach-packs/…), so a fresh
// `npm install` here installs the same ones.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const repo = resolve(root, '..', '..', 'packages');
const packs = join(root, 'kbach-packs');
// each package, and a file its build makes (no build, no pack)
const PACKAGES = {
  'core-engine': 'dist/kbach_core_engine_bg.wasm',
  react: 'dist/index.js',
  browser: 'dist/kbach.js',
  'react-native': 'dist/index.js',
  icons: 'dist/kb-icons.js',
};

const missing = Object.entries(PACKAGES).filter(([dir, file]) => !existsSync(join(repo, dir, file)));
if (missing.length) {
  console.error('Not built: ' + missing.map(([dir]) => 'packages/' + dir).join(', ') + '. Run npm run build there first.');
  process.exit(1);
}

// One command string: npm is npm.cmd on Windows, which needs a shell, and Node warns about
// passing an argument list together with a shell.
const run = (args, cwd) => {
  const r = spawnSync(['npm', ...args.map((a) => `"${a}"`)].join(' '), { cwd, stdio: 'inherit', shell: true });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

mkdirSync(packs, { recursive: true });
for (const f of readdirSync(packs)) if (f.endsWith('.tgz')) rmSync(join(packs, f));
for (const dir of Object.keys(PACKAGES)) run(['pack', '--pack-destination', packs], join(repo, dir));
const tgzs = readdirSync(packs).filter((f) => f.endsWith('.tgz'));
run(['install', '--no-audit', '--no-fund', ...tgzs.map((f) => './kbach-packs/' + f)], root);
console.log('\nInstalled ' + tgzs.join(', ') + '.\nRestart npm run dev, so Next.js and the PostCSS plugin load them.');
