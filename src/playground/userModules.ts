// The reader's own files as modules for the preview (userFiles.ts says how they run): each one
// compiled like the main script, its relative imports pointed at the others, and put in the
// canvas's import map as a data: URL (the canvas has no origin, so it can't load this site's
// blob: URLs). Names in the map, not URLs, link them, so two files can import each other.
import { compileScript, type Compiled } from './script';
import { MODULE_PREFIX, extensionOf, isCode, isFolder, moduleSource, rewriteImports, type UserFiles } from './userFiles';

export type PageKind = 'html' | 'react' | 'native';

/** Something wrong in one of the files: shown in the console (and on its line, when there is one). */
export interface FileProblem {
  file: string;
  message: string;
  line: number | null;
  column?: number | null;
}

const dataUrl = (source: string) => 'data:text/javascript;charset=utf-8,' + encodeURIComponent(source);

/**
 * Whether a script can import the file at this path: one of the reader's. (Not the main script:
 * it runs as the page's own script, not as a module others can import.)
 */
export function existsIn(files: UserFiles) {
  return (path: string) => path in files && !isFolder(path);
}

/** How a script is compiled for a kind of page: JSX in React and React Native (through @kbach/react-native's runtime there). */
function compileFor(path: string, source: string, kind: PageKind, guard: boolean, check: boolean): Promise<Compiled> {
  const ext = extensionOf(path);
  const jsx = kind !== 'html' || ext === '.jsx' || ext === '.tsx';
  return compileScript(source, ext === '.ts' || ext === '.tsx' ? 'ts' : 'js', {
    guard,
    jsx,
    check,
    ...(kind === 'native' ? { jsxImportSource: '@kbach/react-native' } : {}),
  });
}

/**
 * The import map's entries for the reader's files, and what's wrong in them. `guard`: loop
 * guards, for the preview (not an exported file). `check`: compileScript's.
 */
export async function userModules(files: UserFiles, kind: PageKind, guard = true, check = false): Promise<{ imports: Record<string, string>; problems: FileProblem[] }> {
  const exists = existsIn(files);
  const problems: FileProblem[] = [];
  const imports: Record<string, string> = {};
  await Promise.all(
    Object.entries(files)
      .filter(([path]) => !isFolder(path))
      .map(async ([path, text]) => {
        const { source, error } = moduleSource(path, text, kind);
        if (error) problems.push({ file: path, message: error, line: null });
        let code = source;
        if (isCode(path)) {
          const compiled = await compileFor(path, source, kind, guard, check);
          if (compiled.error) {
            problems.push({ file: path, message: compiled.error.message, line: compiled.error.line, column: compiled.error.column });
            code = 'throw new SyntaxError(' + JSON.stringify(path + ': ' + compiled.error.message) + ');';
          } else code = compiled.code ?? '';
        }
        imports[MODULE_PREFIX + path] = dataUrl(linked(code, path, exists, problems));
      }),
  );
  return { imports, problems };
}

/** A compiled script with its relative imports pointed at the reader's files; each import that names no file is a problem. */
export function linked(code: string, path: string, exists: (path: string) => boolean, problems: FileProblem[]): string {
  // (compiling keeps every line where it was, so the import's line here is its line in the file)
  const lineOf = (spec: string) => code.split('\n').findIndex((l) => l.includes('"' + spec + '"') || l.includes("'" + spec + "'")) + 1 || null;
  return rewriteImports(code, path, exists, (spec) =>
    problems.push({ file: path, message: 'can’t find ' + JSON.stringify(spec) + ': no file by that name (with or without .jsx, .tsx, .js or .ts)', line: lineOf(spec) }),
  );
}
