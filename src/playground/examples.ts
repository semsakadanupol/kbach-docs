import type { ScriptLang } from './script';
import type { PlaygroundFiles, PlaygroundMode } from './share';
import type { UserFiles } from './userFiles';
import { DEFAULT_CONFIG } from './config';
import { configAsScript, withCdnSetup, withScriptTag } from './cdn';
import { NATIVE_INDEX_HTML } from './nativeModule';

// The playground's examples: three designs, each made in all three kinds of page (HTML, React,
// React Native), one folder each in content/playground/ (outside the scanned folders: their classes
// come from the engine at runtime). The three share the config and the data; scripts/
// example-folder.cjs says how a folder is laid out. An example here is one design in one kind, the
// project as it would be on disk, in folders of reusable parts:
//
//   index.html          an HTML page's page; a React page's index.html, as Vite has it (with its
//                       <div id="root">). React Native has none.
//   script.js           an HTML page's script, a module: it imports the project's other files
//   src/App.tsx         React's App (and src/components/…, src/lib/…)
//   App.tsx             React Native's App (and components/…, lib/…)
//   kbach.config.js     the config
//
// React and React Native are in TypeScript and JavaScript: every .tsx / .ts has its .jsx / .js
// beside it, and the JS / TS switch loads the other set while the code is the example as it is.
// The .tsx is the one to edit: tests/example-types.mjs checks that it type-checks, and that
// without its types it's the .jsx (--write makes the .jsx from it).
//
// Every class must be a real Kbach class with the example's config
// (tests/example-classes.mjs).
//
// The first example is here; the others are in examplesMore.ts, loaded when needed. Every visit
// starts from the first one, an HTML page.
import first from '../../content/playground/atelier/html/example.json?example';

/** What an example shows off, for the gallery's tags. */
export type ExampleTag = 'responsive' | 'dark' | 'animation' | 'states' | 'forms' | 'config' | 'components';

/** An example's folder, as scripts/example-loader.cjs reads it. */
export interface ExampleFolder {
  /** the design's name in content/playground/, the same in every kind */
  id: string;
  kind: PlaygroundMode;
  name: string;
  hint: string;
  tags: ExampleTag[];
  /** the language it starts in (React and React Native; js if not given) */
  lang?: ScriptLang;
  /** every file but example.json, by its path in the folder */
  files: Record<string, string>;
}

export interface Example {
  id: string;
  kind: PlaygroundMode;
  name: string;
  hint: string;
  tags: ExampleTag[];
  /** the example, in the language it starts in */
  files: PlaygroundFiles;
  /** in the other language, if it has one (React and React Native) */
  other?: PlaygroundFiles;
}

const lf = (s: string) => s.replace(/\r\n/g, '\n');
// (preview.ts's mainScriptPath, without bringing preview.ts into every page that reads a link)
const mainScriptPath = (kind: PlaygroundMode, lang: ScriptLang) => (kind === 'html' ? 'script.' + lang : (kind === 'react' ? 'src/App.' : 'App.') + (lang === 'ts' ? 'tsx' : 'jsx'));
const SCRIPT_EXT = /\.(tsx?|jsx?)$/;
const twinOf = (path: string) => path.replace(SCRIPT_EXT, (_, ext: string) => '.' + ({ tsx: 'jsx', ts: 'js', jsx: 'tsx', js: 'ts' } as Record<string, string>)[ext]);
const isTs = (path: string) => /\.tsx?$/.test(path);

/** The folder's files in one language: a file with a twin in the other language only in its own. */
function filesIn(folder: ExampleFolder, lang: ScriptLang): PlaygroundFiles {
  const { kind, files } = folder;
  const main = mainScriptPath(kind, lang);
  const config = lf(files['kbach.config.js'] ?? DEFAULT_CONFIG);
  const extra: UserFiles = {};
  for (const [path, text] of Object.entries(files)) {
    if (path === 'index.html' || path === 'kbach.config.js' || path === main || path === mainScriptPath(kind, lang === 'ts' ? 'js' : 'ts')) continue;
    if (SCRIPT_EXT.test(path) && twinOf(path) in files && isTs(path) !== (lang === 'ts')) continue;
    extra[path] = lf(text);
  }
  const script = lf(files[main] ?? '');
  const index = lf(files['index.html'] ?? '');
  // a plain page loads the folder's config as a script (window.kbachConfig), then Kbach's CDN
  // script, and its own script, when it has one, before </body> (cdn.ts)
  const html = kind === 'html' ? (script.trim() ? withScriptTag(withCdnSetup(index), lang) : withCdnSetup(index)) : kind === 'react' ? index : NATIVE_INDEX_HTML;
  return { html, script, lang, config: kind === 'html' ? configAsScript(config) : config, mode: kind, extra };
}

function toExample(folder: ExampleFolder): Example {
  const lang: ScriptLang = folder.lang ?? 'js';
  const otherLang: ScriptLang = lang === 'ts' ? 'js' : 'ts';
  const hasOther = mainScriptPath(folder.kind, otherLang) in folder.files;
  return {
    id: folder.id,
    kind: folder.kind,
    name: folder.name,
    hint: folder.hint,
    tags: folder.tags,
    files: filesIn(folder, lang),
    ...(hasOther ? { other: filesIn(folder, otherLang) } : {}),
  };
}

/** The examples loaded so far: the first one (where every visit starts), and all of them after loadExamples(). */
export const EXAMPLES: Example[] = [toExample(first)];

let loading: Promise<void> | null = null;

/**
 * The other examples (examplesMore.ts), kept out of the playground's own code since most visits
 * never open the gallery. Needed before the gallery, a link to an example, and a check of code
 * from elsewhere (needsExamples). Rejects when they can't load; the next call tries again.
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

const sameFiles = (a: UserFiles, b: UserFiles) => {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => k in b && a[k] === b[k]);
};
// (a file of the reader's added, or one of the example's changed: it's the reader's page)
const same = (a: PlaygroundFiles | undefined, b: PlaygroundFiles) =>
  !!a && a.html === b.html && a.script === b.script && a.lang === b.lang && a.config === b.config && a.mode === b.mode && sameFiles(a.extra ?? {}, b.extra ?? {});

/** The example's files, in this language if it has one, else in the one it starts in. */
export function exampleFiles(example: Example, lang?: ScriptLang): PlaygroundFiles {
  return lang && example.other?.lang === lang ? example.other : example.files;
}

const isVersionOf = (e: Example, files: PlaygroundFiles) => same(e.files, files) || same(e.other, files);

/** The example these files are, untouched (in either language), if they are one. */
export function exampleOf(files: PlaygroundFiles): Example | null {
  return EXAMPLES.find((e) => isVersionOf(e, files)) ?? null;
}

/** Whether these files are the example, untouched, in either language. */
export function isExampleAsIs(example: Example, files: PlaygroundFiles): boolean {
  return isVersionOf(example, files);
}

/** A design in this kind of page; without a kind, the first one it was made in. */
export function exampleById(id: string | null, kind?: PlaygroundMode): Example | null {
  return (id && EXAMPLES.find((e) => e.id === id && (!kind || e.kind === kind))) || null;
}
