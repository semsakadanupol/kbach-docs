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
  /** nothing on it does anything on React Native */
  webOnly?: boolean;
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
  { title: 'Start here', pages: ['introduction', 'first-page', 'installation', 'quick-start', 'editor-setup', 'words'] },
  { title: 'Basics', pages: ['utility-classes', 'responsive-design', 'colors', 'dark-mode', 'reset', 'dynamic-classes', 'icons', 'how-it-works'] },
  { title: 'Ready-made parts', pages: ['buttons', 'cards', 'badges-and-alerts', 'nav-bars', 'menus-and-dialogs', 'form-layouts', 'page-sections', 'loading-and-empty'] },
  { title: 'Web, phone, HTML', pages: ['web', 'react-native', 'plain-html'] },
  { title: 'Layout', pages: ['layout', 'flexbox', 'grid', 'spacing', 'sizing', 'display', 'positioning', 'overflow', 'images', 'columns', 'anchored-popups'] },
  { title: 'Style', pages: ['typography', 'text-wrapping', 'lists', 'prose', 'fluid-sizes', 'backgrounds', 'borders', 'effects', 'filters', 'tables', 'svg'] },
  { title: 'Motion and input', pages: ['transitions-animation', 'ready-made-animations', 'transforms', 'interactivity', 'scrolling', 'forms', 'accessibility'] },
  // Variants is the overview, then a page per kind
  { title: 'Variants', pages: ['variants', 'states', 'media-queries', 'group-peer-has', 'position', 'attribute-variants', 'pseudo-elements'] },
  { title: 'Make it yours', pages: ['configuration', 'theme-colors', 'spacing-scale', 'screens', 'fonts', 'container', 'animations', 'compose'] },
  { title: 'Reference', pages: ['all-classes', 'all-variants', 'browser-support', 'react-api', 'plugin-options', 'react-native-api', 'browser-api', 'cli'] },
  { title: 'Help', pages: ['common-mistakes', 'troubleshooting', 'faq', 'coming-from-tailwind', 'ai-assistants'] },
];
// content/playground.md is its own page (/playground), outside the docs: no sidebar, not in this list.

/** Pages that moved: the old URL keeps working and sends the reader to the new place. */
export const REDIRECTS: Record<string, string> = {
  cdn: 'plain-html',
  'tailwind-differences': 'coming-from-tailwind',
  // a page per setting: the first one shows, and a #section goes to its page
  'spacing-screens-fonts': 'spacing-scale',
  'flexbox-grid': 'flexbox',
};

/** An old #section that's on another page now: "page" or "page#section", by the page it was on, moved or not (DocPageView sends the reader there). */
export const SECTION_REDIRECTS: Record<string, Record<string, string>> = {
  'media-queries': { 'screen-size': 'responsive-design#screen-size', 'container-queries': 'responsive-design#container-queries' },
  'spacing-screens-fonts': { spacing: 'spacing-scale', screens: 'screens', fonts: 'fonts', container: 'container' },
  'flexbox-grid': {
    'grid-template-columns': 'grid#columns',
    fit: 'grid#fit',
    'grid-column-span-start-and-end': 'grid#span',
    'grid-template-rows': 'grid#rows',
    'grid-row-span-start-and-end': 'grid#span',
    'grid-auto-flow': 'grid#flow',
    'grid-auto-columns-and-rows': 'grid#auto-sizes',
    'justify-items-and-self': 'grid#align',
    'place-content-items-and-self': 'grid#align',
    'flex-grow-and-shrink': 'flexbox#share',
    'flex-basis': 'flexbox#basis',
    'justify-content': 'flexbox#justify',
    'align-items-and-self': 'flexbox#align',
    'align-content': 'flexbox#wrap',
    'lining-up': 'flexbox#justify',
    'flex-direction': 'flexbox#direction',
    'flex-wrap': 'flexbox#wrap',
  },
  installation: {
    'html-config': 'plain-html#your-colors-and-settings',
    'html-toggle': 'plain-html#a-dark-mode-switch',
    'html-self-host': 'plain-html#host-the-files-yourself',
  },
  layout: {
    display: 'display',
    visibility: 'display',
    container: 'container',
    'box-sizing': 'display',
    position: 'positioning',
    'top-right-bottom-and-left': 'positioning',
    'z-index': 'positioning',
    isolation: 'positioning',
    overflow: 'overflow',
    'overscroll-behavior': 'overflow',
    'aspect-ratio': 'images',
    'object-fit-and-position': 'images',
    columns: 'columns',
    'break-before-after-and-inside': 'columns',
    'float-and-clear': 'columns',
    'box-decoration-break': 'columns',
  },
  typography: {
    'line-clamp': 'text-wrapping',
    'text-overflow': 'text-wrapping',
    'text-wrap': 'text-wrapping',
    'text-indent': 'text-wrapping',
    whitespace: 'text-wrapping',
    'word-break-and-overflow-wrap': 'text-wrapping',
    hyphens: 'text-wrapping',
    lists: 'lists',
    'content-before-and-after': 'pseudo-elements#content',
  },
  interactivity: {
    'accent-color': 'forms#accent-color',
    'caret-color': 'forms#accent-color',
    appearance: 'forms#appearance',
    'field-sizing': 'forms#field-sizing',
    resize: 'forms#field-sizing',
    'color-scheme': 'forms#color-scheme',
    'scroll-behavior': 'scrolling#scroll-behavior',
    'scroll-snap': 'scrolling#scroll-snap',
    'scroll-margin-and-padding': 'scrolling#scroll-margin-and-padding',
    'drag-with-a-mouse': 'scrolling#drag-with-a-mouse',
  },
  variants: {
    states: 'states',
    responsive: 'responsive-design#screen-size',
    'container-queries': 'responsive-design#container-queries',
    'scroll-state': 'media-queries#scroll-state',
    'pseudo-elements': 'pseudo-elements',
  },
};

/** The first page of the docs (the header's Docs link). */
export const HOME = 'introduction';

/** Every page has its own path (/<slug>); / is the home page (components/Landing.tsx). */
export function hrefFor(slug: string): string {
  return '/' + slug;
}

// The installed kbach-react's version, shown in the header. next.config.ts writes it into the
// build env; importing package.json here would put the whole file in every page's JavaScript.
export const KBACH_VERSION: string = process.env.KBACH_VERSION!;

/**
 * Install commands and CDN addresses as they work today. While the version is a beta, npm's `latest`
 * isn't a Kbach that works, so each gets `@beta`. Write them without it: a stable version needs none.
 */
export function withBeta(text: string): string {
  if (!KBACH_VERSION.includes('-')) return text;
  return text
    .replace(/(cdn\.jsdelivr\.net\/npm\/kbach-[a-z]+)(?![\w@-])/g, '$1@beta')
    .replace(/\b(?:npm install(?: -g)?|pnpm add|yarn add|bun add|npx)(?: kbach-[a-z-]+)+(?![\w@])/g, (command) => command.replace(/kbach-[a-z-]+/g, '$&@beta'));
}
