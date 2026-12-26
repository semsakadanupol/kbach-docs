// React Native mode's preview: what a phone draws. The reader's App.jsx imports from
// 'react-native' and '@kbach/react-native' as in an Expo app, and the canvas's import map
// (react.ts) points those at modules made here:
//
//   react-native-web          react-native-web itself, from esm.sh, pinned (it draws Views as divs)
//   react-native              react-native-web, with every style first put through the docs' list
//                             of what a phone uses (reference/native.ts): a phone ignores
//                             `display: 'grid'`, a web font, a `16px` string, so the preview does too
//   @kbach/react-native       the package's PHONE build (dist/index.js, the one Android and iOS
//   …/jsx-runtime             run, with its JavaScript engine), the version this site installs.
//                             App.jsx's JSX goes through its jsx-runtime, as the babel plugin does
//                             in an app (compileScript's jsxImportSource)
//   react-native-safe-area-context
//                             a small stand-in with the package's names: the insets are the device
//                             frame's bars (canvas-runtime.js's window.__kbSafeArea), and follow a
//                             rotation or another phone
//
// The package's files are CommonJS: one module runs them all with a small require(), so index.js
// and jsx-runtime.js share theme.js and the dark mode store, as in an app. The playground's
// kbach.config.js is applied (the babel plugin's job), and dark mode follows the preview's moon
// button. They're data: URLs: the canvas has no origin, so a module from this site would need CORS.
// Made only for React Native pages; the package's files are fetched the first time.
import { nativeUsesSource } from '../reference/native';

/** react-native-web, the version Expo SDK 58 installs. */
export const RNW_VERSION = '0.21.4';

/** The package's phone build: its entry files and the files they share, by the name require() uses. */
const loadPackage = () =>
  Promise.all([
    import('../../node_modules/@kbach/react-native/dist/index.js?raw'),
    import('../../node_modules/@kbach/react-native/dist/jsx-runtime.js?raw'),
    import('../../node_modules/@kbach/react-native/dist/theme.js?raw'),
    import('../../node_modules/@kbach/react-native/dist/darkModeStore.js?raw'),
    import('../../node_modules/@kbach/react-native/dist/dynamicTokens.js?raw'),
  ]).then(([index, jsxRuntime, theme, darkModeStore, dynamicTokens]) => ({
    './index': index.default,
    './jsx-runtime': jsxRuntime.default,
    './theme': theme.default,
    './darkModeStore': darkModeStore.default,
    './dynamicTokens': dynamicTokens.default,
  }));

const dataUrl = (source: string) => 'data:text/javascript;charset=utf-8,' + encodeURIComponent(source);

/** A CommonJS bundle's export names, from esbuild's __export(…, { name: () => … }) list. */
function exportNames(bundle: string): string[] {
  const list = /__export\(\w+,\s*\{([\s\S]*?)\}\);/.exec(bundle)?.[1] ?? '';
  return [...list.matchAll(/^\s*([A-Za-z_$][\w$]*):/gm)].map((m) => m[1]);
}

// react-native-web's components that take a style, and the other style props each one has
const STYLED: Record<string, string[]> = {
  View: [],
  Text: [],
  Pressable: [],
  Image: [],
  ImageBackground: ['imageStyle'],
  ScrollView: ['contentContainerStyle'],
  FlatList: ['contentContainerStyle', 'columnWrapperStyle'],
  SectionList: ['contentContainerStyle'],
  TextInput: [],
  TouchableOpacity: [],
  TouchableHighlight: [],
  SafeAreaView: [],
  KeyboardAvoidingView: ['contentContainerStyle'],
  ActivityIndicator: [],
  Switch: [],
};

/** 'react-native': react-native-web, its styled components keeping only what a phone uses. */
function phoneReactNative(): string {
  return [
    "import * as __react from 'react';",
    "import * as __rnw from 'react-native-web';",
    "export * from 'react-native-web';",
    '// What a phone uses, from the Kbach docs (reference/native.ts): anything else is dropped.',
    nativeUsesSource(),
    'function __phone(style) {',
    '  if (!style) return style;',
    '  const flat = __rnw.StyleSheet.flatten(style) || {};',
    '  const out = {};',
    '  for (const key in flat) if (nativeUses(key, flat[key])) out[key] = flat[key];',
    // (a browser scrolls a hidden overflow when text is dragged past its edge; a phone never does)
    "  if (out.overflow === 'hidden') out.overflow = 'clip';",
    '  return out;',
    '}',
    'function __wrap(Component, keys) {',
    '  if (!Component) return Component;',
    '  const Phone = __react.forwardRef(function (props, ref) {',
    '    const next = { ...props, ref };',
    '    for (const key of keys) {',
    '      const style = props[key];',
    "      if (style != null) next[key] = typeof style === 'function' ? (state) => __phone(style(state)) : __phone(style);",
    '    }',
    // what's wider than a list that scrolls up and down is cut at its sides, not scrolled to
    "    if (keys.includes('contentContainerStyle') && !props.horizontal) next.contentContainerStyle = [next.contentContainerStyle, { overflowX: 'clip' }];",
    '    return __react.createElement(Component, next);',
    '  });',
    '  Phone.displayName = Component.displayName || Component.name;',
    '  return Phone;',
    '}',
    ...Object.entries(STYLED).map(([name, extra]) => 'export const ' + name + ' = __wrap(__rnw.' + name + ', ' + JSON.stringify(['style', ...extra]) + ');'),
  ].join('\n');
}

/** The package's phone build, run once for the page: index and jsx-runtime, sharing their files. */
function phoneCore(files: Record<string, string>, config: object): string {
  return [
    "import * as __react from 'react';",
    "import * as __jsx from 'react/jsx-runtime';",
    "import * as __rn from 'react-native';",
    "const __outside = { react: __react, 'react/jsx-runtime': __jsx, 'react-native': __rn };",
    // its dark mode store starts from the preview's mode (the moon button), not the system's
    "try { localStorage.setItem('kbach-theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light'); } catch {}",
    'const __files = {',
    ...Object.entries(files).map(([id, code]) => JSON.stringify(id) + ': function (exports, module, require) {\n' + code + '\n},'),
    '};',
    'const __loaded = {};',
    'function __require(id) {',
    '  if (id in __outside) return __outside[id];',
    "  const key = id.replace(/\\.js$/, '');",
    '  if (!__loaded[key]) {',
    "    if (!__files[key]) throw new Error('@kbach/react-native in the playground has no ' + id);",
    '    const module = (__loaded[key] = { exports: {} });',
    '    __files[key](module.exports, module, __require);',
    '  }',
    '  return __loaded[key].exports;',
    '}',
    "export const index = __require('./index');",
    "export const jsxRuntime = __require('./jsx-runtime');",
    '// kbach.config.js, as the babel plugin applies it in an app',
    'index.applyKbachConfig(' + JSON.stringify(config) + ');',
    // the moon button above the preview, pressed later: the store follows, so useTheme() does
    "addEventListener('kbach-preview-dark', (e) => index.setGlobalThemeMode(e.detail ? 'dark' : 'light'));",
  ].join('\n');
}

/** react-native-safe-area-context's API, over the insets the canvas runtime keeps. */
function safeAreaContext(): string {
  return [
    "import * as React from 'react';",
    "import { View, StyleSheet } from 'react-native';",
    'const h = React.createElement;',
    'const EDGES = { top: "Top", right: "Right", bottom: "Bottom", left: "Left" };',
    'const insetsNow = () => ({ top: 0, right: 0, bottom: 0, left: 0, ...window.__kbSafeArea });',
    'const frameNow = () => ({ x: 0, y: 0, width: innerWidth, height: innerHeight });',
    'function useLive(read, event) {',
    '  const [value, set] = React.useState(read);',
    '  React.useEffect(() => {',
    '    const on = () => set(read());',
    '    addEventListener(event, on);',
    '    on();',
    '    return () => removeEventListener(event, on);',
    '  }, []);',
    '  return value;',
    '}',
    'export const SafeAreaInsetsContext = React.createContext(null);',
    'export const SafeAreaFrameContext = React.createContext(null);',
    'export const SafeAreaConsumer = SafeAreaInsetsContext.Consumer;',
    'export const initialWindowMetrics = { insets: insetsNow(), frame: frameNow() };',
    'export function SafeAreaProvider({ children, style, initialMetrics, initialSafeAreaInsets, ...rest }) {',
    "  const insets = useLive(insetsNow, 'kb-safe-area');",
    "  const frame = useLive(frameNow, 'resize');",
    '  return h(SafeAreaFrameContext.Provider, { value: frame },',
    '    h(SafeAreaInsetsContext.Provider, { value: insets }, h(View, { ...rest, style: [{ flex: 1 }, style] }, children)));',
    '}',
    'function need(value) {',
    "  if (!value) throw new Error('No safe area value available. Make sure you are rendering <SafeAreaProvider> at the top of your app.');",
    '  return value;',
    '}',
    'export const useSafeAreaInsets = () => need(React.useContext(SafeAreaInsetsContext));',
    'export const useSafeAreaFrame = () => need(React.useContext(SafeAreaFrameContext));',
    'export const useSafeArea = useSafeAreaInsets;',
    'export function withSafeAreaInsets(Component) {',
    '  return React.forwardRef((props, ref) => h(Component, { ...props, ref, insets: useSafeAreaInsets() }));',
    '}',
    // edges: a list (each one additive) or { top: 'additive' | 'maximum' | 'off', … }; mode: padding or margin
    "export const SafeAreaView = React.forwardRef(function SafeAreaView({ edges, mode = 'padding', style, ...rest }, ref) {",
    '  const insets = useSafeAreaInsets();',
    '  const flat = StyleSheet.flatten(style) || {};',
    '  const on = Array.isArray(edges) ? Object.fromEntries(edges.map((e) => [e, "additive"])) : { top: "additive", right: "additive", bottom: "additive", left: "additive", ...edges };',
    '  const add = {};',
    '  for (const edge in EDGES) {',
    '    const how = on[edge];',
    "    if (!how || how === 'off') continue;",
    '    const axis = edge === "top" || edge === "bottom" ? "Vertical" : "Horizontal";',
    '    const key = mode + EDGES[edge];',
    '    const own = flat[key] ?? flat[mode + axis] ?? flat[mode] ?? 0;',
    "    const base = typeof own === 'number' ? own : 0;",
    "    add[key] = how === 'maximum' ? Math.max(base, insets[edge]) : base + insets[edge];",
    '  }',
    '  return h(View, { ...rest, ref, style: [style, add] });',
    '});',
  ].join('\n');
}

/**
 * The import map's entries for a React Native page, with this kbach.config.js (its parsed
 * object). React and react-dom come from react.ts's own entries.
 */
export async function nativeImports(config: object): Promise<Record<string, string>> {
  const files = await loadPackage();
  const core = dataUrl(phoneCore(files, config));
  const reexport = (from: string, names: string[]) =>
    dataUrl("import { " + from + " as __m } from '@kbach/react-native/__phone';\nexport const { " + names.join(', ') + ' } = __m;\nexport default __m;');
  const jsx = reexport('jsxRuntime', ['jsx', 'jsxs', 'Fragment']);
  return {
    // (external: it uses the import map's React, the canvas's one copy)
    'react-native-web': 'https://esm.sh/react-native-web@' + RNW_VERSION + '?external=react,react-dom',
    'react-native': dataUrl(phoneReactNative()),
    '@kbach/react-native/__phone': core,
    '@kbach/react-native': reexport('index', exportNames(files['./index'])),
    '@kbach/react-native/jsx-runtime': jsx,
    '@kbach/react-native/jsx-dev-runtime': jsx,
    'react-native-safe-area-context': dataUrl(safeAreaContext()),
  };
}

/** index.html for a React Native page: not a file the reader sees; the element the app is mounted in, the screen's size. */
export const NATIVE_INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React Native app</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
`;

/** The preview's page for a phone app: the screen, filled, with no page margin (the app draws everything). */
export const NATIVE_BASE =
  'html, body { height: 100%; margin: 0; padding: 0; } body { overflow: hidden; background: #ffffff; } html.dark body { background: #000000; }' +
  ' #root { display: flex; flex-direction: column; height: 100%; }';
