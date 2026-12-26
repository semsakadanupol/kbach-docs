import type { Page } from '../markdown/parse';

// What the docs are made of: every page is a Markdown file in content/. The sidebar order
// is set here. Reading the files is content.ts's job (at build time); this
// file is safe to use anywhere.

export interface DocPage extends Page {
  slug: string;
  title: string;
  description: string;
  /** its section's title (NAV) */
  section: string;
  /** when its file last changed (an ISO date), if known */
  updated?: string;
}

/** A page as the sidebar, the pager and the home page list it. */
export interface PageInfo {
  slug: string;
  title: string;
  /** the shorter name the sidebar uses, else the title */
  nav: string;
  section: string;
}

export const NAV: { title: string; pages: string[] }[] = [
  { title: 'Getting started', pages: ['introduction', 'installation', 'quick-start', 'editor-setup'] },
  { title: 'Core concepts', pages: ['how-it-works', 'utility-classes', 'variants', 'colors', 'icons', 'dark-mode', 'dynamic-classes'] },
  { title: 'Platforms', pages: ['web', 'react-native', 'plain-html'] },
  {
    title: 'Utilities',
    pages: [
      'layout', 'flexbox-grid', 'spacing', 'sizing', 'typography', 'backgrounds', 'borders', 'effects',
      'filters', 'tables', 'transitions-animation', 'ready-made-animations', 'transforms', 'interactivity', 'svg', 'accessibility',
      'fluid-sizes', 'anchored-popups',
      // the variants, one page per kind (Variants in Core concepts is the overview)
      'states', 'position', 'pseudo-elements', 'group-peer-has', 'media-queries', 'attribute-variants',
    ],
  },
  { title: 'Customization', pages: ['configuration', 'theme-colors', 'spacing-scale', 'screens', 'fonts', 'container', 'animations', 'compose'] },
  { title: 'API reference', pages: ['react-api', 'plugin-options', 'react-native-api', 'browser-api', 'cli'] },
  { title: 'Help', pages: ['common-mistakes', 'ai-assistants', 'coming-from-tailwind', 'troubleshooting', 'faq'] },
];
// content/playground.md is its own page (/playground), outside the docs: no sidebar, not in this list.

/** Pages that moved: the old URL keeps working and sends the reader to the new place. */
export const REDIRECTS: Record<string, string> = {
  cdn: 'plain-html',
  'tailwind-differences': 'coming-from-tailwind',
  // a page per setting: the first one shows, and a #section goes to its page
  'spacing-screens-fonts': 'spacing-scale',
};

/** A moved page's old #section that now has a page of its own (DocPageView sends the reader there). */
export const SECTION_REDIRECTS: Record<string, Record<string, string>> = {
  'spacing-screens-fonts': { spacing: 'spacing-scale', screens: 'screens', fonts: 'fonts', container: 'container' },
};

/** The first page of the docs (the header's Docs link). */
export const HOME = 'introduction';

/** Every page has its own path (/<slug>); / is the home page (components/Landing.tsx). */
export function hrefFor(slug: string): string {
  return '/' + slug;
}

// The installed @kbach/react's version, shown in the header. next.config.ts writes it into the
// build env; importing package.json here would put the whole file in every page's JavaScript.
export const KBACH_VERSION: string = process.env.KBACH_VERSION!;
