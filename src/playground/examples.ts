import type { ScriptLang } from './script';
import type { PlaygroundFiles } from './share';
import { DEFAULT_CONFIG } from './config';
import { configAsScript, withCdnSetup, withScriptTag } from './cdn';
import { reactIndexFor } from './react';

// The playground's examples, one folder each in content/playground/ (outside the scanned folders:
// their classes come from the engine at runtime). Every example is the same page twice, and the
// header's HTML / React switch flips between them:
//
//   index.html             the HTML version, a whole document. Its <title> names the example
//                          ("Navbar: links fold into a menu below md" is the name and its hint).
//   script.js / script.ts  the HTML version's script (optional)
//   App.jsx / App.tsx      the React version. Its index.html is made from the HTML one's
//                          <html>, <title> and <body> tags (reactIndexFor), so the two match.
//   kbach.config.js        both versions' config (optional)
//
// Every class must be a real Kbach class with the example's config
// (tests/e2e/playground-examples-menu.mjs).
//
// The first example is here; the others are in examplesMore.ts, loaded when needed. Every visit
// starts from the first one's HTML version.
import landingHtml from '../../content/playground/1-landing/index.html?raw';
import landingScript from '../../content/playground/1-landing/script.js?raw';
import landingApp from '../../content/playground/1-landing/App.jsx?raw';
import landingConfig from '../../content/playground/1-landing/kbach.config.js?raw';

/** What an example shows off, for the gallery's tags. */
export type ExampleTag = 'responsive' | 'dark' | 'animation' | 'states' | 'forms' | 'config' | 'typescript';

export interface ExampleSource {
  id: string;
  tags: ExampleTag[];
  html: string;
  script?: string;
  /** the HTML version's script and the React version's App are TypeScript (script.ts, App.tsx) */
  ts?: boolean;
  app: string;
  config?: string;
}

const FIRST: ExampleSource = { id: '1-landing', html: landingHtml, script: landingScript, app: landingApp, config: landingConfig, tags: ['responsive', 'animation', 'dark', 'config'] };

export interface Example {
  id: string;
  name: string;
  hint: string;
  tags: ExampleTag[];
  /** the HTML version: index.html and its script */
  html: PlaygroundFiles;
  /** the React version: App.jsx (index.html from the HTML version's tags) */
  react: PlaygroundFiles;
}

const lf = (s: string) => s.replace(/\r\n/g, '\n');
const DOC_TITLE = /<title>\s*(.*?)\s*<\/title>/i;

function toExample({ id, html, script = '', ts = false, app, config, tags }: ExampleSource): Example {
  const title = DOC_TITLE.exec(html)?.[1] ?? id;
  // "Navbar: links fold into a menu below md" / "Pricing (try the widths)" → a name and a hint
  const parts = /^(.*?)(?::\s*(.*)|\s*\((.*)\))?$/.exec(title)!;
  const hint = parts[2] ?? parts[3] ?? '';
  const lang: ScriptLang = ts ? 'ts' : 'js';
  const cfg = lf(config || DEFAULT_CONFIG);
  return {
    id,
    name: parts[1],
    hint: hint ? hint[0].toUpperCase() + hint.slice(1) : '',
    tags,
    // the HTML version is a plain page: it loads the folder's config as a script (window.kbachConfig),
    // then Kbach's CDN script, and its own script, when it has one, before </body> (cdn.ts)
    html: { html: script.trim() ? withScriptTag(withCdnSetup(lf(html)), lang) : withCdnSetup(lf(html)), script: lf(script), lang, config: configAsScript(cfg), mode: 'html' },
    react: { html: reactIndexFor(lf(html)), script: lf(app), lang, config: cfg, mode: 'react' },
  };
}

/** The examples loaded so far: the first one (where every visit starts), and all of them after loadExamples(). */
export const EXAMPLES: Example[] = [toExample(FIRST)];

let loading: Promise<void> | null = null;

/**
 * The other examples (examplesMore.ts, 320 KB), kept out of the playground's own code since most
 * visits never open the gallery. Needed before the gallery, a link to an example, and a check of
 * code from elsewhere (needsExamples). Rejects when they can't load; the next call tries again.
 */
export function loadExamples(): Promise<void> {
  loading ??= import('./examplesMore').then(
    (m) => void EXAMPLES.push(...m.MORE.map(toExample)),
    (e: unknown) => {
      loading = null;
      throw e;
    },
  );
  return loading;
}

/** Whether every example is in EXAMPLES. */
export function examplesLoaded(): boolean {
  return EXAMPLES.length > 1;
}

const same = (a: PlaygroundFiles, b: PlaygroundFiles) => a.html === b.html && a.script === b.script && a.lang === b.lang && a.config === b.config && a.mode === b.mode;

/** The example these files are, untouched (in either version), if they are one. */
export function exampleOf(files: PlaygroundFiles): Example | null {
  return EXAMPLES.find((e) => same(e[files.mode], files)) ?? null;
}

/** Whether these files are the example's version of their kind, untouched. */
export function isExampleAsIs(example: Example, files: PlaygroundFiles): boolean {
  return same(example[files.mode], files);
}

export function exampleById(id: string | null): Example | null {
  return (id && EXAMPLES.find((e) => e.id === id)) || null;
}
