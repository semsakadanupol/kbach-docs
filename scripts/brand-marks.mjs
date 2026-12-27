// Writes the marks BrandIcon.tsx draws, from @kbach/icons:
// - public/brand/<name>.svg, each mark's shape, used as a CSS mask
// - public/brand/color/<name>.svg, the browsers' logos in full color (Support.tsx)
// - src/components/brandMarks.generated.ts, each mark's color. Files, not inline paths, so a path
//   isn't in both the HTML and the JavaScript. Run after updating the package or adding a mark:
//   node scripts/brand-marks.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { BRAND_ICONS, brandSvg } from '@kbach/icons/brands';

const MARKS = ['react', 'nextjs', 'vite', 'postcss', 'expo', 'html5', 'npm', 'pnpm', 'yarn', 'bun', 'typescript', 'codemirror', 'prettier', 'vercel'];

// (no Edge: Microsoft's logos aren't in @kbach/icons)
const BROWSERS = ['chrome', 'safari', 'firefox'];

const dir = new URL('../public/brand/', import.meta.url);
mkdirSync(new URL('color/', dir), { recursive: true });
for (const name of BROWSERS) writeFileSync(new URL('color/' + name + '.svg', dir), brandSvg(name, 'brand') + '\n');
let ts = "// Written by scripts/brand-marks.mjs from @kbach/icons. Don't edit by hand.\n";
ts += '// Each mark\'s color; its shape is public/brand/<name>.svg.\n\n';
ts += 'export const MARK_COLORS = {\n';
for (const name of MARKS) {
  const icon = BRAND_ICONS[name];
  writeFileSync(new URL(name + '.svg', dir), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${icon.path}"/></svg>\n`);
  ts += `  ${name}: '${icon.hex}',\n`;
}
ts += '} as const;\n';
writeFileSync(new URL('../src/components/brandMarks.generated.ts', import.meta.url), ts);
console.log('brand-marks: ' + MARKS.length + ' marks, public/brand/*.svg and src/components/brandMarks.generated.ts');
