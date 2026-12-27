// The last step of a build: puts each old release's docs (versions/<version>.zip, made by
// freeze-version.mjs) in out/v<version>/, beside the newest ones. An old copy's own build skips it.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { unzipSync } from 'fflate';

const folder = join(process.cwd(), 'versions');
if (!process.env.KBACH_DOCS_BASE && existsSync(folder)) {
  for (const zip of readdirSync(folder).filter((f) => f.endsWith('.zip'))) {
    const version = zip.slice(0, -4);
    const to = join(process.cwd(), 'out', 'v' + version);
    const files = Object.entries(unzipSync(readFileSync(join(folder, zip))));
    for (const [name, data] of files) {
      const path = join(to, name);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, data);
    }
    console.log('unpack-versions: ' + files.length + ' files in out/v' + version + '/');
  }
}
