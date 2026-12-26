// What importing one of the reader's files that isn't a script gives, for the editor's TypeScript
// service: the same as the preview (moduleSource in userFiles.ts) and as Vite gives. A JSON file
// is read as itself (resolveJsonModule in options.ts).
export const ASSET_TYPES_PATH = '/kbach-assets.d.ts';

export const ASSET_TYPES = `/** A stylesheet: importing it adds it to the page. */
declare module '*.css' {}
/** An SVG picture: its URL, for an <img src>. */
declare module '*.svg' {
  const url: string;
  export default url;
}
/** A text file: its text. */
declare module '*.txt' {
  const text: string;
  export default text;
}
declare module '*.md' {
  const text: string;
  export default text;
}
/** Google's fonts for a React Native app (expoModules.ts): a package per family, a name per weight. */
declare module '@expo-google-fonts/*';
`;
