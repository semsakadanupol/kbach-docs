import type { CSSProperties } from 'react';
import { clsx } from '@kbach/react';
import { MARK_COLORS } from './brandMarks.generated';

// The official marks of what Kbach works with (Simple Icons, CC0), in each
// brand's own color. The site uses them in the home page's "Works with" row,
// the Installation page's setup tabs, and the npm / pnpm / yarn / bun (and
// Expo / React Native CLI) tabs of its code blocks. TOOLS are what the site
// itself is built with (the footer's "Built with" row): not a tab's brand, so
// a code tab named "TypeScript" doesn't take an icon from them.
//
// Each mark's shape is a file (public/brand/<name>.svg) used as a CSS mask, painted in its color:
// the page carries a color and a file name, not the path. Until 2026-12-17 each path was drawn
// inline, so it was in the HTML and again in the JavaScript (PageSpeed). scripts/brand-marks.mjs
// writes the files and the colors.

const BRAND_NAMES = ['react', 'nextjs', 'vite', 'postcss', 'expo', 'html5', 'npm', 'pnpm', 'yarn', 'bun'] as const;

export type Brand = (typeof BRAND_NAMES)[number];

export type Tool = 'typescript' | 'codemirror' | 'prettier' | 'vercel';

const BRANDS = new Set<string>(BRAND_NAMES);

export function isBrand(name: string | undefined): name is Brand {
  return !!name && BRANDS.has(name);
}

/** The brand a code-block tab names ("npm", "Expo", "React Native CLI"), if it's one of ours. */
export function brandForTab(label: string | undefined): Brand | null {
  const key = (label ?? '').trim().toLowerCase();
  if (key === 'react native cli' || key === 'react native') return 'react';
  return isBrand(key) ? key : null;
}

/** A mark that's black or near it (Next.js, Expo, Bun): drawn in the text color, so dark mode shows it. */
function isInk(hex: string): boolean {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 48;
}

/** A brand's official mark, 1em square by default (className sizes it). */
export function BrandIcon({ brand, className }: { brand: Brand | Tool; className?: string }) {
  const hex = MARK_COLORS[brand];
  const mask = 'url(/brand/' + brand + '.svg) center / contain no-repeat';
  const style: CSSProperties = { backgroundColor: isInk(hex) ? 'currentColor' : '#' + hex, mask, WebkitMask: mask };
  return <span aria-hidden="true" className={clsx('inline-block size-[1em] shrink-0', className)} style={style} />;
}
