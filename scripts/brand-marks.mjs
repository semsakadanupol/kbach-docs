// Writes the marks BrandIcon.tsx draws, from Simple Icons (CC0):
// - public/brand/<name>.svg, each mark's shape, used as a CSS mask
// - src/components/brandMarks.generated.ts, each mark's color Files, not inline paths, so a path
//   isn't in both the HTML and the JavaScript. Run after updating simple-icons or adding a mark:
//   node scripts/brand-marks.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import * as si from 'simple-icons';

const MARKS = {
  react: si.siReact,
  nextjs: si.siNextdotjs,
  vite: si.siVite,
  postcss: si.siPostcss,
  expo: si.siExpo,
  html5: si.siHtml5,
  npm: si.siNpm,
  pnpm: si.siPnpm,
  yarn: si.siYarn,
  bun: si.siBun,
  typescript: si.siTypescript,
  codemirror: si.siCodemirror,
  prettier: si.siPrettier,
  vercel: si.siVercel,
};

const dir = new URL('../public/brand/', import.meta.url);
mkdirSync(dir, { recursive: true });
let ts = "// Written by scripts/brand-marks.mjs from simple-icons (CC0). Don't edit by hand.\n";
ts += '// Each mark\'s color; its shape is public/brand/<name>.svg.\n\n';
ts += 'export const MARK_COLORS = {\n';
for (const [name, icon] of Object.entries(MARKS)) {
  writeFileSync(new URL(name + '.svg', dir), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${icon.path}"/></svg>\n`);
  ts += `  ${name}: '${icon.hex}',\n`;
}
ts += '} as const;\n';
writeFileSync(new URL('../src/components/brandMarks.generated.ts', import.meta.url), ts);
console.log('brand-marks: ' + Object.keys(MARKS).length + ' marks, public/brand/*.svg and src/components/brandMarks.generated.ts');
