// Writes src/components/siteIcons.generated.ts: the Kbach icons this site's own interface uses
// (icons.tsx), taken from @kbach/icons. Importing the package there would put all of its icons in
// every page's script. And src/components/siteMotions.generated.ts: how those icons and the home
// page's (src/lib/homeIcons.json) move, which src/lib/iconMotion.ts fetches when one plays.
// Part of `dev` and `build`; to use another icon, add its name here:
//   node scripts/site-icons.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { iconMotionCss, iconSvg } from '@kbach/icons';
import { brandSvg } from '@kbach/icons/brands';

const ICONS = [
  'alert-triangle', 'arrow-left', 'arrow-right', 'arrow-up', 'book', 'bug', 'check', 'chevron-down', 'chevron-right', 'close', 'code', 'copy',
  'download', 'edit', 'external-link', 'eye', 'file', 'file-plus', 'files', 'folder', 'folder-plus', 'globe', 'grid', 'hash', 'history', 'info', 'inspect',
  'keyboard', 'layers', 'layout', 'life-buoy', 'lightbulb', 'link', 'list', 'menu', 'minus-square', 'monitor', 'moon', 'more-horizontal', 'palette', 'panel-bottom',
  'panel-right', 'panel-top', 'play', 'plus', 'pointer', 'refresh', 'rotate-ccw', 'rotate-device', 'search', 'server', 'share', 'sidebar', 'sliders', 'smartphone', 'sparkles',
  'star', 'sun', 'tablet', 'terminal', 'toggle-on', 'trash', 'wrap-text', 'zap',
];

const inside = (svg) => svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>')).replace(/<title>.*?<\/title>/, '');
let ts = "// Written by scripts/site-icons.mjs from @kbach/icons. Don't edit by hand.\n";
ts += '// What goes inside each <svg>; $id stands for an id of its own, for the masks.\n\n';
ts += 'export const SITE_ICONS = {\n';
for (const name of ICONS) {
  const svg = iconSvg(name, { animate: 'auto' }); // its parts marked, for the motion
  if (!svg) throw new Error('@kbach/icons has no "' + name + '"');
  ts += `  '${name}': '${inside(svg).replaceAll(`kb-${name}-outline-`, '$id')}',\n`;
}
ts += '} as const;\n\n';
ts += `export const GITHUB_MARK = '${inside(brandSvg('github', 'mono'))}';\n`;
writeFileSync(new URL('../src/components/siteIcons.generated.ts', import.meta.url), ts);

const home = JSON.parse(readFileSync(new URL('../src/lib/homeIcons.json', import.meta.url), 'utf8'));
let motions = "// Written by scripts/site-icons.mjs from @kbach/icons. Don't edit by hand.\n";
motions += '// Each icon\'s own motion, as CSS. Only src/lib/iconMotion.ts loads this, when an icon plays.\n\n';
motions += 'export const SITE_MOTIONS: Record<string, string> = {\n';
for (const name of [...new Set([...ICONS, ...home])].sort()) motions += `  '${name}': '${iconMotionCss(name)}',\n`;
writeFileSync(new URL('../src/components/siteMotions.generated.ts', import.meta.url), motions + '};\n');
console.log('site-icons: ' + ICONS.length + ' icons, and their motions');
