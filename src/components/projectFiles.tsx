// The playground's project as the editor shows it: each file's id, path and icon, for the tabs and
// the Explorer. A tab is named by the file's path in the project a download gives (projectZip.ts).
import type { ReactNode } from 'react';
import type { ScriptLang } from '../playground/script';
import type { SetupFile, SetupId } from '../playground/setupFiles';
import type { PlaygroundMode } from '../playground/share';
import { editorModeFor, extensionOf, type UserFiles } from '../playground/userFiles';

/** Each kind of page by name, for buttons, menus and notices. */
export const KIND_NAMES: Record<PlaygroundMode, string> = { html: 'HTML', react: 'React', native: 'React Native' };

/**
 * A file's id: the kind's own files, a project's setup files (read-only: setup-<id>,
 * setupFiles.ts), Kbach's two outputs, and the reader's own files (file:<path>, userFiles.ts).
 * 'none': every tab closed.
 */
export type FileId = 'html' | 'script' | 'config' | 'css' | 'native' | `setup-${SetupId}` | `file:${string}` | 'none';

/** A tab that's only there once opened (from the Explorer, Ctrl+P): a setup file, or one of the reader's. */
export const opensOnDemand = (id: FileId) => id.startsWith('file:') || id.startsWith('setup-');

/** The file a kind of page opens on: index.html, or App.jsx. */
export const mainFile = (mode: PlaygroundMode): FileId => (mode === 'html' ? 'html' : 'script');

/** The main script's name: script.js or .ts for a page, App.jsx or .tsx for an app. */
export const scriptName = (mode: PlaygroundMode, lang: ScriptLang) => (mode === 'html' ? 'script.' + lang : 'App.' + (lang === 'ts' ? 'tsx' : 'jsx'));

/** The status bar's name for the language of one of the reader's files. */
export const LANGUAGE_NAMES: Record<ReturnType<typeof editorModeFor>, string> = {
  html: 'HTML',
  js: 'JavaScript',
  ts: 'TypeScript',
  jsx: 'JavaScript JSX',
  tsx: 'TypeScript JSX',
  style: 'CSS',
  json: 'JSON',
  text: 'Plain text',
};

/** A file in the tabs and the Explorer. */
export interface ProjectFile {
  id: FileId;
  /** its path in the project: src/App.jsx */
  name: string;
  icon: ReactNode;
  title?: string;
  error?: boolean;
  /** made by Kbach (kbach.css, native-styles.js): last, set apart, read-only */
  generated?: boolean;
  /** not a file of the project (native-styles.js: what a phone would get), so the Explorer lists it apart and a download leaves it out */
  output?: boolean;
}

/** A file's icon, as VS Code draws them: a few letters in the language's color. */
export function fileIcon(text: string, color: string): ReactNode {
  return (
    <span className="w-4 shrink-0 text-center font-mono text-[10px] font-bold" style={{ color }} aria-hidden="true">
      {text}
    </span>
  );
}

/** A file's icon, by its name and extension, as VS Code draws it. */
function pathIcon(path: string): ReactNode {
  const name = path.slice(path.lastIndexOf('/') + 1);
  if (name === '.gitignore') return fileIcon('◆', '#f05033');
  if (name === 'tsconfig.json') return fileIcon('{}', '#3178c6');
  if (/^vite\.config\./.test(name)) return fileIcon('V', '#bd34fe');
  if (/^babel\.config\./.test(name)) return fileIcon('B', '#f5da55');
  const ext = extensionOf(path);
  if (ext === '.md') return fileIcon('M↓', '#519aba');
  if (ext === '.ts' || ext === '.tsx') return fileIcon('TS', '#3178c6');
  if (ext === '.js' || ext === '.jsx') return fileIcon('JS', '#cbcb41');
  if (ext === '.css') return fileIcon('#', '#519aba');
  if (ext === '.json') return fileIcon('{}', '#cbcb41');
  if (ext === '.html' || ext === '.htm' || ext === '.svg') return fileIcon('<>', '#e37933');
  return fileIcon('≡', '#8b949e');
}

/** One of the reader's files. */
export function userFile(path: string, error: boolean): ProjectFile {
  return { id: `file:${path}`, name: path, icon: pathIcon(path), title: path, error };
}

/**
 * A kind's files, in its project's order: the main file first (a page's index.html, an app's
 * App.jsx), its setup files among them (all of a real project's: setupFiles.ts), then Kbach's
 * two outputs. `scriptError`, `configError`: their tab says so.
 */
export function kindFiles(o: { mode: PlaygroundMode; lang: ScriptLang; setup: SetupFile[]; scriptError: boolean; configError: boolean }): ProjectFile[] {
  const { mode, lang } = o;
  const react = mode === 'react';
  const native = mode === 'native';
  const name = scriptName(mode, lang);
  const html: ProjectFile = { id: 'html', name: 'index.html', icon: fileIcon('<>', '#e37933') };
  const script: ProjectFile =
    mode === 'html'
      ? { id: 'script', name, icon: lang === 'ts' ? fileIcon('TS', '#3178c6') : fileIcon('JS', '#cbcb41'), error: o.scriptError }
      : {
          id: 'script',
          // (a Vite project keeps it in src/, an Expo app at the top)
          name: (react ? 'src/' : '') + name,
          icon: fileIcon(lang === 'ts' ? 'TSX' : 'JSX', '#61dafb'),
          title: name + (native ? ': the React Native app the preview shows, as a phone draws it' : ': the React component the preview shows'),
          error: o.scriptError,
        };
  const config: ProjectFile = {
    id: 'config',
    name: 'kbach.config.js',
    icon: fileIcon('{}', '#cbcb41'),
    title: react
      ? 'kbach.config.js: colors, breakpoints, dark mode (as in a project: the build plugin reads it)'
      : native
        ? 'kbach.config.js: colors, breakpoints, dark mode (as in an Expo app: the babel plugin reads it)'
        : 'kbach.config.js: colors, breakpoints, dark mode (window.kbachConfig: index.html loads it before Kbach’s CDN script)',
    error: o.configError,
  };
  // the rest of a real project of this kind (package.json, vite.config.js, app.json, README.md, …): read-only
  const setup = (...ids: SetupId[]): ProjectFile[] =>
    ids.flatMap((id) => {
      const f = o.setup.find((x) => x.id === id);
      return f ? [{ id: `setup-${f.id}` as const, name: f.path, icon: pathIcon(f.path), title: f.about }] : [];
    });
  const generated: ProjectFile[] = [
    // (React Native: no CSS; the preview already draws its style objects)
    ...(native ? [] : [{ id: 'css' as const, name: react ? 'src/kbach.css' : 'kbach.css', icon: fileIcon('#', '#519aba'), title: 'The CSS Kbach generated for your classes (read-only)' }]),
    { id: 'native', name: 'native-styles.js', icon: fileIcon('RN', '#58c4dc'), title: 'The style objects @kbach/react-native gives these classes on a phone (read-only)', output: true },
  ];
  return [
    ...(react
      ? [script, html, ...setup('main'), config, ...setup('vite', 'tsconfig', 'pkg', 'gitignore', 'readme')]
      : native
        ? [script, ...setup('entry', 'app'), config, ...setup('babel', 'tsconfig', 'pkg', 'gitignore', 'readme')]
        : [html, script, config, ...setup('style', 'readme')]),
    ...generated.map((f) => ({ ...f, generated: true })),
  ];
}

/**
 * The tabs, as VS Code's open editors: the kind's own files until closed, then the setup and the
 * reader's files in the order they were opened, then Kbach's outputs.
 */
export function openTabs(project: ProjectFile[], opened: FileId[], closed: ReadonlySet<FileId>, extra: UserFiles, hasError: (path: string) => boolean): ProjectFile[] {
  return [
    ...project.filter((f) => !f.generated && !opensOnDemand(f.id) && !closed.has(f.id)),
    ...opened.flatMap((id) => (id.startsWith('file:') ? (id.slice(5) in extra ? [userFile(id.slice(5), hasError(id.slice(5)))] : []) : project.filter((f) => f.id === id))),
    ...project.filter((f) => f.generated && !closed.has(f.id)),
  ];
}
