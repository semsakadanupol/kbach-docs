// The playground's TypeScript settings: a Vite + React project's (the tsconfig a new one comes
// with), for the worker (ts.worker.ts) and for scripts/ts-files.mjs, which gathers the lib files
// these options need. A function of the `typescript` module, for its enums.
import type * as TS from 'typescript';

export const COMPILER_OPTIONS = (ts: typeof TS): TS.CompilerOptions => ({
  target: ts.ScriptTarget.ES2022,
  lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  // every file is a module: script.js's top-level names don't clash with kbach.config.js's
  moduleDetection: ts.ModuleDetectionKind.Force,
  allowJs: true,
  checkJs: false,
  strict: true,
  noEmit: true,
  esModuleInterop: true,
  skipLibCheck: true,
  isolatedModules: true,
  allowImportingTsExtensions: true,
  // (the reader's JSON files, imported as their value)
  resolveJsonModule: true,
});

/** The playground's files, as the TypeScript service names them. */
export const PATHS = {
  config: '/kbach.config.js',
  // (where the project keeps it, so its imports of the reader's own files resolve: src/App.jsx in
  // a Vite project, App.jsx at the top of an Expo app)
  script: (kind: 'html' | 'react' | 'native', ts: boolean) => (kind === 'html' ? (ts ? '/script.ts' : '/script.js') : (kind === 'react' ? '/src/App.' : '/App.') + (ts ? 'tsx' : 'jsx')),
};
