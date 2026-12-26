// `import text from './file?raw'`: the file's text (next.config.mjs's rule, scripts/raw-loader.cjs).
declare module '*?raw' {
  const text: string;
  export default text;
}

// `import folder from '…/<id>/example.json?example'`: an example's folder (scripts/example-loader.cjs).
declare module '*?example' {
  const folder: import('./playground/examples').ExampleFolder;
  export default folder;
}
