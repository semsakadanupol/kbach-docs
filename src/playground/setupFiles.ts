// The files a real project of each kind has besides the reader's own: the playground shows them
// in the Explorer, read-only, and a download (projectZip.ts) writes the same text. (No imports:
// Node's test runner reads this file as it is.)
//
//   HTML          README.md (style.css is the reader's to write in: STYLE_FILE). index.html itself loads
//                 kbach.config.js and Kbach's CDN script (cdn.ts)
//   React         package.json, vite.config.js, src/main.jsx, .gitignore, README.md, and
//                 tsconfig.json in TypeScript: a Vite project, as Installation sets one up
//   React Native  package.json, app.json, babel.config.js, index.js, .gitignore, README.md, and
//                 tsconfig.json in TypeScript: an Expo app, as the React Native page sets one up

/** The kind of page: the same three names as PlaygroundMode (share.ts). */
type Kind = 'html' | 'react' | 'native';

export type SetupId = 'pkg' | 'vite' | 'main' | 'babel' | 'entry' | 'app' | 'tsconfig' | 'gitignore' | 'readme';

export interface SetupFile {
  id: SetupId;
  /** where it goes in a project: src/main.jsx */
  path: string;
  /** what its tab says: main.jsx */
  name: string;
  text: string;
  /** what it's for, for its tab's tooltip */
  about: string;
}

/** The Expo versions a React Native download asks for: one Expo SDK's set, as create-expo-app installs it. */
export const EXPO_VERSIONS = {
  expo: '~58.1.4',
  react: '19.3.0',
  'react-native': '0.88.2',
  // (the version Expo's bundledNativeModules.json names for this SDK)
  'react-native-safe-area-context': '~5.11.1',
  'react-native-svg': '15.16.0',
  'expo-linear-gradient': '~58.0.4',
  'expo-blur': '~58.0.7',
  'expo-font': '~58.0.12',
  '@react-native-masked-view/masked-view': '0.3.2',
  typescript: '~6.0.3',
  '@types/react': '~19.3.0',
} as const;

/** The package a React Native app reads the notch and home bar from (the playground has its own, nativeModule.ts). */
export const SAFE_AREA_PACKAGE = 'react-native-safe-area-context';
/** Whether code imports it. */
export const usesSafeArea = (code: string) => code.includes("'" + SAFE_AREA_PACKAGE + "'") || code.includes('"' + SAFE_AREA_PACKAGE + '"');

/** Kbach's icons, and the package that draws them on a phone (the playground has stand-ins, iconsModule.ts). */
export const ICONS_PACKAGE = '@kbach/icons';
export const SVG_PACKAGE = 'react-native-svg';
/** Whether code imports @kbach/icons (its root or a subpath, `@kbach/icons/brands/react` too). */
export const usesIcons = (code: string) => /['"]@kbach\/icons(?:\/[\w-]+)*['"]/.test(code);
/** Whether code imports the brand logos (`@kbach/icons/brands…`): they're added to the import map only then. */
export const usesBrands = (code: string) => /['"]@kbach\/icons\/brands(?:\/[\w-]+)?['"]/.test(code);
/** Whether code imports react-native-svg itself (a drawing of its own). */
export const usesSvg = (code: string) => code.includes("'" + SVG_PACKAGE + "'") || code.includes('"' + SVG_PACKAGE + '"');

/** Whether code imports a package by this exact name. */
export const usesPackage = (code: string, name: string) => code.includes("'" + name + "'") || code.includes('"' + name + '"');

/** The Expo packages React Native code imports (expoModules.ts has the preview's), with the versions a download asks for. */
export function nativePackages(code: string[]): Record<string, string> {
  const fonts = [...new Set(code.flatMap((c) => c.match(/@expo-google-fonts\/[\w-]+/g) ?? []))].sort();
  const expo = (['@react-native-masked-view/masked-view', 'expo-blur', 'expo-font', 'expo-linear-gradient'] as const).filter((name) => code.some((c) => usesPackage(c, name)) || (name === 'expo-font' && fonts.length > 0));
  return { ...Object.fromEntries(fonts.map((name) => [name, '^0.4.0'])), ...Object.fromEntries(expo.map((name) => [name, EXPO_VERSIONS[name]])) };
}

/** A folder name made from the project's name: a download's folder, package.json's name. */
export function packageName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'kbach-playground';
}

const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
const lines = (...l: string[]) => l.join('\n') + '\n';

const SITE = 'https://kbach.vercel.app';

/**
 * What else the files say: whether the page has a script (README.md), and what
 * package.json needs besides Kbach: react-native-safe-area-context, Kbach's icons, react-native-svg (on React Native, for the icons or a drawing of its own), and the Expo
 * packages (nativePackages).
 */
export interface SetupOptions {
  hasScript?: boolean;
  safeArea?: boolean;
  icons?: boolean;
  svg?: boolean;
  packages?: Record<string, string>;
}

/** CSS laid out to read and edit: a declaration to a line, a rule after a rule. */
const ruleLines = (css: string) =>
  css
    .replace(/\s*\{\s*/g, ' {\n  ')
    .replace(/;\s*(?=[^\s}])/g, ';\n  ')
    .replace(/;?\s*\}\s*/g, ';\n}\n')
    .trim() + '\n';

/** An HTML page's own stylesheet, by its path in the project. It's on the page with no link of its own. */
export const STYLE_FILE = 'style.css';

/** What style.css starts as: the page basics (`basics`: canvasBase), the reader's to change. */
export const startStyle = (basics: string) => '/* Your own CSS goes here. It’s already on the page.\n   The rules below are the page’s padding, font and colors: change them as you like. */\n' + ruleLines(basics);

/**
 * The setup files for a kind of page, in the order the tabs show them. `kbachVersion`: the
 * installed Kbach's, for package.json.
 */
export function setupFiles(kind: Kind, lang: 'js' | 'ts', name: string, kbachVersion: string, opts: SetupOptions = {}): SetupFile[] {
  const ts = lang === 'ts';
  const x = ts ? 'tsx' : 'jsx';
  if (kind === 'react') {
    return [
      {
        id: 'main',
        path: 'src/main.' + x,
        name: 'main.' + x,
        about: 'src/main.' + x + ': mounts App and imports kbach.css, the CSS the plugin writes (read-only)',
        text:
          "import { StrictMode } from 'react';\nimport { createRoot } from 'react-dom/client';\nimport App from './App';\nimport './kbach.css';\n\ncreateRoot(document.getElementById('root')" +
          (ts ? '!' : '') +
          ').render(\n  <StrictMode>\n    <App />\n  </StrictMode>,\n);\n',
      },
      {
        id: 'vite',
        path: 'vite.config.' + lang,
        name: 'vite.config.' + lang,
        about: 'vite.config.' + lang + ': Kbach’s build plugin, kbach(), reads kbach.config.js and writes kbach.css (read-only)',
        text: "import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\nimport { kbach } from '@kbach/react/vite';\n\nexport default defineConfig({\n  plugins: [kbach(), react()],\n});\n",
      },
      {
        id: 'pkg',
        path: 'package.json',
        name: 'package.json',
        about: 'package.json: @kbach/react with React and Vite (read-only)',
        text: json({
          name: packageName(name),
          private: true,
          version: '0.0.0',
          type: 'module',
          scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
          dependencies: { '@kbach/react': '^' + kbachVersion, ...(opts.icons ? { [ICONS_PACKAGE]: '^' + kbachVersion } : {}), react: '^19.2.0', 'react-dom': '^19.2.0' },
          devDependencies: { '@vitejs/plugin-react': '^6.3.0', vite: '^8.4.0', ...(ts ? { typescript: '~6.0.3', '@types/react': '^19.2.0', '@types/react-dom': '^19.2.0' } : {}) },
        }),
      },
      ...(ts
        ? [
            {
              id: 'tsconfig' as const,
              path: 'tsconfig.json',
              name: 'tsconfig.json',
              about: 'tsconfig.json: the TypeScript settings of a Vite + React project, the ones the playground checks with (read-only)',
              text: json({
                compilerOptions: {
                  target: 'ES2022',
                  lib: ['ES2022', 'DOM', 'DOM.Iterable'],
                  module: 'ESNext',
                  moduleResolution: 'bundler',
                  moduleDetection: 'force',
                  jsx: 'react-jsx',
                  strict: true,
                  noEmit: true,
                  skipLibCheck: true,
                  isolatedModules: true,
                  allowImportingTsExtensions: true,
                  resolveJsonModule: true,
                  types: ['vite/client'],
                },
                include: ['src', 'vite.config.ts'],
              }),
            },
          ]
        : []),
      {
        id: 'gitignore',
        path: '.gitignore',
        name: '.gitignore',
        about: '.gitignore: what git leaves out, as Vite’s template has it (read-only)',
        text: lines('# Logs', 'logs', '*.log', 'npm-debug.log*', '', 'node_modules', 'dist', 'dist-ssr', '*.local', '', '# Editor directories and files', '.vscode/*', '!.vscode/extensions.json', '.idea', '.DS_Store'),
      },
      {
        id: 'readme',
        path: 'README.md',
        name: 'README.md',
        about: 'README.md: how to run the project (read-only)',
        text: lines(
          '# ' + name,
          '',
          'A React page made in the [Kbach playground](' + SITE + '/playground), as a Vite project set up the way [Installation](' + SITE + '/installation) does.',
          '',
          '```sh',
          'npm install',
          'npm run dev',
          '```',
          '',
          '- `src/App.' + x + '`: the page.',
          '- `kbach.config.js`: Kbach’s settings, read by the plugin in `vite.config.' + lang + '`.',
          '- `src/kbach.css`: the CSS for your classes. The plugin writes it: don’t edit it by hand.',
        ),
      },
    ];
  }
  if (kind === 'native') {
    return [
      {
        id: 'app',
        path: 'app.json',
        name: 'app.json',
        about: 'app.json: the app’s name and settings for Expo. "userInterfaceStyle": "automatic" lets it follow the phone’s light or dark mode; "orientation": "default" lets it turn, as an open foldable needs (read-only)',
        text: json({ expo: { name, slug: packageName(name), version: '1.0.0', orientation: 'default', userInterfaceStyle: 'automatic', ios: { supportsTablet: true } } }),
      },
      {
        id: 'babel',
        path: 'babel.config.js',
        name: 'babel.config.js',
        about: 'babel.config.js: Kbach’s plugin makes className work and applies kbach.config.js (read-only)',
        text: "module.exports = function (api) {\n  api.cache(true);\n  return {\n    presets: ['babel-preset-expo'],\n    plugins: ['@kbach/react-native/babel-plugin'],\n  };\n};\n",
      },
      {
        id: 'entry',
        path: 'index.' + lang,
        name: 'index.' + lang,
        about: 'index.' + lang + ': Expo starts the app from App (read-only)',
        text: "import { registerRootComponent } from 'expo';\nimport App from './App';\n\nregisterRootComponent(App);\n",
      },
      {
        id: 'pkg',
        path: 'package.json',
        name: 'package.json',
        about: 'package.json: @kbach/react-native with Expo (read-only)',
        text: json({
          name: packageName(name),
          version: '1.0.0',
          private: true,
          main: 'index.' + lang,
          scripts: { start: 'expo start', android: 'expo start --android', ios: 'expo start --ios' },
          dependencies: {
            '@kbach/react-native': '^' + kbachVersion,
            ...opts.packages,
            ...(opts.icons ? { [ICONS_PACKAGE]: '^' + kbachVersion } : {}),
            expo: EXPO_VERSIONS.expo,
            react: EXPO_VERSIONS.react,
            'react-native': EXPO_VERSIONS['react-native'],
            ...(opts.safeArea ? { [SAFE_AREA_PACKAGE]: EXPO_VERSIONS[SAFE_AREA_PACKAGE] } : {}),
            ...(opts.icons || opts.svg ? { [SVG_PACKAGE]: EXPO_VERSIONS[SVG_PACKAGE] } : {}),
          },
          ...(ts ? { devDependencies: { '@types/react': EXPO_VERSIONS['@types/react'], typescript: EXPO_VERSIONS.typescript } } : {}),
        }),
      },
      ...(ts
        ? [
            {
              id: 'tsconfig' as const,
              path: 'tsconfig.json',
              name: 'tsconfig.json',
              about: 'tsconfig.json: Expo’s TypeScript settings (read-only)',
              text: json({ extends: 'expo/tsconfig.base', compilerOptions: { strict: true } }),
            },
          ]
        : []),
      {
        id: 'gitignore',
        path: '.gitignore',
        name: '.gitignore',
        about: '.gitignore: what git leaves out, as Expo’s template has it (read-only)',
        text: lines('# dependencies', 'node_modules/', '', '# Expo', '.expo/', 'dist/', 'web-build/', 'expo-env.d.ts', '', '# debug', 'npm-debug.*', '', '# macOS', '.DS_Store'),
      },
      {
        id: 'readme',
        path: 'README.md',
        name: 'README.md',
        about: 'README.md: how to run the app (read-only)',
        text: lines(
          '# ' + name,
          '',
          'A React Native app made in the [Kbach playground](' + SITE + '/playground): an Expo app, set up the way [React Native](' + SITE + '/react-native) does.',
          '',
          '```sh',
          'npm install',
          'npx expo start',
          '```',
          '',
          'Then scan the QR code with Expo Go, or press `a` for Android or `i` for iOS.',
          '',
          '- `App.' + x + '`: the app.',
          '- `kbach.config.js`: Kbach’s settings. The plugin in `babel.config.js` applies them.',
          '- `babel.config.js`: Kbach’s plugin, so `className` works. After changing it or the config, start again with `npx expo start --clear`.',
        ),
      },
    ];
  }
  return [
    {
      id: 'readme',
      path: 'README.md',
      name: 'README.md',
      about: 'README.md: what each file is, and how to open the page (read-only)',
      text: lines(
        '# ' + name,
        '',
        'A plain HTML page made in the [Kbach playground](' + SITE + '/playground).',
        '',
        '- `index.html`: the page. It loads `kbach.config.js`, then Kbach from its CDN, and its script.',
        '- `kbach.config.js`: Kbach’s settings (`window.kbachConfig`). See [Plain HTML](' + SITE + '/plain-html).',
        ...(opts.hasScript ? [ts ? '- `script.ts`: the page’s script, and `script.js`, what it compiles to (`index.html` loads that one).' : '- `script.js`: the page’s script.'] : []),
        '- `kbach.css`: the CSS Kbach generated for the page’s classes, so it’s styled from the first paint. The CDN script styles what a script adds later, and runs dark mode.',
        '- `style.css`: your own CSS, with the page’s padding, font and colors to start from.',
        '',
        'Open it through a local server, not as a file: a browser won’t load a module script from `file://`.',
        '',
        '```sh',
        'npx serve .',
        '```',
      ),
    },
  ];
}
