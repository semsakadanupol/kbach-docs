import { EXAMPLES, examplesLoaded, exampleOf } from './examples';
import type { ScriptLang } from './script';
import { DEFAULT_CONFIG } from './config';
import { configAsScript, upgradeHtmlPage } from './cdn';
import { ensureDocument } from './document';
import type { UserFiles } from './userFiles';

// The playground's code travels in the URL (#code=…&js=…&lang=ts, &mode=react for a React page or
// &mode=native for a React Native one, and &config=… when kbach.config.js differs from the
// default, and &files=… with the reader's own files, userFiles.ts). #example=<id> opens an example
// (a &mode= with it must be its own kind). Otherwise every visit starts from the first example;
// the reader's last code is kept in localStorage for Restore.

/**
 * html: index.html and a script; react: index.html and App.jsx (react.ts); native: App.jsx for
 * React Native, drawn as a phone draws it (nativeModule.ts; its index.html isn't the reader's).
 */
export type PlaygroundMode = 'html' | 'react' | 'native';

/** A mode from a link or from storage: anything else is an HTML page. */
export function modeFrom(text: string | null): PlaygroundMode {
  return text === 'react' || text === 'native' ? text : 'html';
}

export interface PlaygroundFiles {
  html: string;
  script: string;
  lang: ScriptLang;
  /** kbach.config.js: React's `module.exports = { … }`, a plain HTML page's `window.kbachConfig = { … }` (cdn.ts) */
  config: string;
  mode: PlaygroundMode;
  /** the reader's own files, by path (the Explorer's New File; userFiles.ts). None: no such files. */
  extra?: UserFiles;
}

/** The reader's files, or none (an empty object is none too). */
export const extraOf = (files: Pick<PlaygroundFiles, 'extra'>): UserFiles => files.extra ?? {};

/** Files from JSON (a link, storage): only text by text; anything else is none. */
function userFilesFrom(text: string | null): UserFiles | undefined {
  if (!text) return undefined;
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return undefined;
    const entries = Object.entries(parsed).filter((e): e is [string, string] => typeof e[1] === 'string');
    return entries.length ? Object.fromEntries(entries) : undefined;
  } catch {
    return undefined;
  }
}

const CONFIG_KEY = 'kbach-playground-config';
const HTML_KEY = 'kbach-playground-code';
const SCRIPT_KEY = 'kbach-playground-script';
const LANG_KEY = 'kbach-playground-lang';
const EXAMPLE_KEY = 'kbach-playground-example';
const MODE_KEY = 'kbach-playground-mode';
const FILES_KEY = 'kbach-playground-files';

function encode(code: string): string {
  const bytes = new TextEncoder().encode(code);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decode(text: string): string | null {
  try {
    const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}

/** kbach.config.js as it starts for a kind of page: the build plugin's for React and React Native, a plain page's for HTML (cdn.ts). */
export function defaultConfigFor(mode: PlaygroundMode): string {
  return mode === 'html' ? configAsScript(DEFAULT_CONFIG) : DEFAULT_CONFIG;
}

/** A saved or shared kbach.config.js; none, or an empty one: the default. */
function configOrDefault(text: string | null, mode: PlaygroundMode): string {
  return text?.trim() ? text : defaultConfigFor(mode);
}

/** The URL fragment for these files. */
export function shareHash(files: PlaygroundFiles): string {
  let hash = '#code=' + encode(files.html);
  if (files.script.trim()) hash += '&js=' + encode(files.script) + (files.lang === 'ts' ? '&lang=ts' : '');
  if (files.config !== defaultConfigFor(files.mode)) hash += '&config=' + encode(files.config);
  if (files.mode !== 'html') hash += '&mode=' + files.mode;
  if (Object.keys(extraOf(files)).length) hash += '&files=' + encode(JSON.stringify(files.extra));
  return hash;
}

/** The first example: where every visit starts. */
export function defaultFiles(): PlaygroundFiles {
  return EXAMPLES[0]?.files ?? { html: '', script: '', lang: 'js', config: defaultConfigFor('html'), mode: 'html' };
}

/** The files in a shared link (#code=…), if the URL has one. */
export function sharedFiles(): PlaygroundFiles | null {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const shared = params.get('code');
  if (shared === null) return null;
  const html = decode(shared);
  if (html === null) return null;
  const js = params.get('js');
  const config = params.get('config');
  const mode = modeFrom(params.get('mode'));
  const extra = params.get('files');
  // An older HTML link had the build plugin's config and no CDN script: its config becomes a plain
  // page's, and the page loads it and the script. (A newer link whose reader deleted the script
  // gets it back too.) (a whole document first: an older link may hold only the body's markup, with
  // no <head>)
  return upgradeHtmlPage<PlaygroundFiles>({
    html: ensureDocument(html),
    script: (js && decode(js)) ?? '',
    lang: params.get('lang') === 'ts' ? 'ts' : 'js',
    config: configOrDefault(config && decode(config), mode),
    mode,
    extra: userFilesFrom(extra && decode(extra)),
  });
}

/**
 * The example a link names (#example=ledger), if it names one that exists. A &mode= in the link
 * must be the example's own kind of page.
 */
export function linkedExample(): (PlaygroundFiles & { id: string }) | null {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const id = params.get('example');
  const example = id ? EXAMPLES.find((e) => e.id === id) : null;
  const files = example && (!params.get('mode') || modeFrom(params.get('mode')) === example.kind) ? example.files : null;
  return files && id ? { id, ...files } : null;
}

/**
 * Whether the playground can only start with every example loaded (loadExamples): a link names one
 * or holds code that may be one, or there's code from an earlier visit to tell from them.
 */
export function needsExamples(): boolean {
  if (examplesLoaded()) return false;
  if (/(?:code|example)=/.test(window.location.hash)) return true;
  try {
    return !!(window.localStorage.getItem(HTML_KEY) || window.localStorage.getItem(SCRIPT_KEY));
  } catch {
    return false; // storage blocked
  }
}

/**
 * A shared link's files, else a linked example (#example=…), else the first example. A reload always starts
 * clean; the reader's last code is kept apart (savedFiles) to restore.
 */
export function initialFiles(): PlaygroundFiles {
  return sharedFiles() ?? linkedExample() ?? defaultFiles();
}

/** The code the reader last edited, from an earlier visit (null if none), and the example it began as. */
export function savedFiles(): (PlaygroundFiles & { example: string | null }) | null {
  try {
    const html = window.localStorage.getItem(HTML_KEY);
    const script = window.localStorage.getItem(SCRIPT_KEY) ?? '';
    const extra = userFilesFrom(window.localStorage.getItem(FILES_KEY));
    if (!html && !script && !extra) return null;
    const example = window.localStorage.getItem(EXAMPLE_KEY);
    const mode = modeFrom(window.localStorage.getItem(MODE_KEY));
    // (older HTML code had the build plugin's config and no CDN script: upgraded)
    return upgradeHtmlPage<PlaygroundFiles & { example: string | null }>({
      html: html ? ensureDocument(html) : '',
      script,
      lang: window.localStorage.getItem(LANG_KEY) === 'ts' ? 'ts' : 'js',
      config: configOrDefault(window.localStorage.getItem(CONFIG_KEY), mode),
      mode,
      extra,
      example: EXAMPLES.some((e) => e.id === example) ? example : null,
    });
  } catch {
    return null; // storage blocked
  }
}

/** Whether these files are one of the examples, untouched. */
export function isPristineExample(files: PlaygroundFiles): boolean {
  return exampleOf(files) !== null;
}

export function saveFiles(files: PlaygroundFiles, example: string | null): void {
  try {
    window.localStorage.setItem(HTML_KEY, files.html);
    window.localStorage.setItem(SCRIPT_KEY, files.script);
    window.localStorage.setItem(LANG_KEY, files.lang);
    window.localStorage.setItem(CONFIG_KEY, files.config);
    window.localStorage.setItem(MODE_KEY, files.mode);
    if (Object.keys(extraOf(files)).length) window.localStorage.setItem(FILES_KEY, JSON.stringify(files.extra));
    else window.localStorage.removeItem(FILES_KEY);
    if (example) window.localStorage.setItem(EXAMPLE_KEY, example);
    else window.localStorage.removeItem(EXAMPLE_KEY);
  } catch {
    // storage blocked
  }
}
