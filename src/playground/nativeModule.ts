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

/**
 * Animated.View, Text and Image that write each frame to the element itself, as a phone's native
 * driver does. react-native-web's own draw the component again through React at every frame, and a
 * few moving bars then keep the whole playground busy. What can't be written this way (another
 * style, a prop) still goes through React; the other animated components are react-native-web's.
 */
const FAST_ANIMATED = `
const __isNode = (v) => !!v && typeof v === 'object' && typeof v.__getValue === 'function' && typeof v.__addChild === 'function';
const __now = (v) => (__isNode(v) ? v.__getValue() : v);
const __transformNow = (list) => list.map((t) => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, __now(v)])));
const __px = (v) => (typeof v === 'number' ? v + 'px' : v);
const __same = (v) => String(v);
const __WRITE = {
  opacity: __same, color: __same, backgroundColor: __same,
  width: __px, height: __px, top: __px, right: __px, bottom: __px, left: __px, borderRadius: __px,
  transform: (list) => list.map((t) => {
    const [k] = Object.keys(t);
    const v = t[k];
    return k + '(' + (Array.isArray(v) ? v.join(',') : k.startsWith('scale') ? v : __px(v)) + ')';
  }).join(' '),
};
/** A style's animated keys, and every node in them. */
function __moving(flat) {
  const keys = [];
  const nodes = new Set();
  for (const key in flat) {
    const v = flat[key];
    const found = key === 'transform' && Array.isArray(v) ? v.flatMap((t) => Object.values(t)).filter(__isNode) : __isNode(v) ? [v] : [];
    if (found.length) keys.push(key);
    found.forEach((n) => nodes.add(n));
  }
  return { keys, nodes };
}
const __styleNow = (flat, key) => (key === 'transform' && Array.isArray(flat[key]) ? __transformNow(flat[key]) : __now(flat[key]));
function __fast(Base, Slow, name) {
  const Direct = __react.forwardRef(function (props, ref) {
    const [, redraw] = __react.useReducer((n) => n + 1, 0);
    const own = __react.useRef({ el: null, flat: {}, keys: [], nodes: new Set(), watcher: null }).current;
    const flat = __rnw.StyleSheet.flatten(props.style) || {};
    const { keys, nodes } = __moving(flat);
    const setEl = __react.useCallback((el) => {
      own.el = el;
      if (typeof ref === 'function') return ref(el);
      if (ref) ref.current = el;
    }, [ref]);
    // (Animated calls update() on what its values end in, once a frame)
    own.watcher ||= {
      update() {
        if (!own.el || !own.el.style || own.keys.some((key) => !__WRITE[key])) return redraw();
        for (const key of own.keys) own.el.style[key] = __WRITE[key](__styleNow(own.flat, key));
      },
      __getChildren: () => [],
    };
    __react.useLayoutEffect(() => {
      const was = own.nodes;
      const gone = own.keys.filter((key) => !keys.includes(key) && __WRITE[key]);
      Object.assign(own, { flat, keys, nodes });
      // (the new ones first: a value nothing listens to stops its animation)
      nodes.forEach((n) => was.has(n) || n.__addChild(own.watcher));
      was.forEach((n) => nodes.has(n) || n.__removeChild(own.watcher));
      // React only writes what differs from its own last drawing, which a frame has changed since
      if (own.el && own.el.style) {
        for (const key of gone) own.el.style[key] = flat[key] == null ? '' : __WRITE[key](flat[key]);
        for (const key of keys) if (__WRITE[key]) own.el.style[key] = __WRITE[key](__styleNow(flat, key));
      }
    });
    __react.useLayoutEffect(() => () => {
      own.nodes.forEach((n) => n.__removeChild(own.watcher));
      own.nodes = new Set();
    }, []);
    const style = { ...flat };
    for (const key of keys) style[key] = __styleNow(flat, key);
    return __react.createElement(Base, { ...props, style, ref: setEl });
  });
  const Either = __react.forwardRef((props, ref) => {
    for (const key in props) if (key !== 'style' && __isNode(props[key])) return __react.createElement(Slow, { ...props, ref });
    return __react.createElement(Direct, { ...props, ref });
  });
  Either.displayName = 'Animated.' + name;
  return Either;
}
export const Animated = {
  ...__rnw.Animated,
  View: __fast(__rnw.View, __rnw.Animated.View, 'View'),
  Text: __fast(__rnw.Text, __rnw.Animated.Text, 'Text'),
  Image: __fast(__rnw.Image, __rnw.Animated.Image, 'Image'),
};`;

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
    'function __wrap(name, Component, keys) {',
    '  if (!Component) return Component;',
    '  const Phone = __react.forwardRef(function (props, ref) {',
    '    const next = { ...props, ref };',
    // what the Inspect panel reads: the element's name and its className (canvas-runtime.js: tagOf, classList)
    "    if (typeof props.className === 'string') next.dataSet = { ...props.dataSet, kbname: name, kbclass: props.className };",
    '    for (const key of keys) {',
    '      const style = props[key];',
    "      if (style != null) next[key] = typeof style === 'function' ? (state) => __phone(style(state)) : __phone(style);",
    '    }',
    // what's wider than a list that scrolls up and down is cut at its sides, not scrolled to
    "    if (keys.includes('contentContainerStyle') && !props.horizontal) next.contentContainerStyle = [next.contentContainerStyle, { overflowX: 'clip' }];",
    '    return __react.createElement(Component, next);',
    '  });',
    '  Phone.__kbPhone = true;',
    '  Phone.displayName = Component.displayName || Component.name;',
    '  return Phone;',
    '}',
    ...Object.entries(STYLED).map(([name, extra]) => 'export const ' + name + ' = __wrap(' + JSON.stringify(name) + ', __rnw.' + name + ', ' + JSON.stringify(['style', ...extra]) + ');'),
    FAST_ANIMATED,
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
    "const __made = __require('./jsx-runtime');",
    // The Inspect panel changes an element's classes without running the app again (canvas-runtime.js,
    // set-classes): className becomes style as an element is made, so each of react-native's own is
    // made inside one that knows the classes it has now, and redraws alone when they change.
    'const __live = { byId: new Map(), byClass: new Map(), version: 0, all: new Set() };',
    'const __subscribe = (f) => (__live.all.add(f), () => __live.all.delete(f));',
    'const __version = () => __live.version;',
    "addEventListener('kbach-live-classes', (e) => {",
    '  const { ids, from, to } = e.detail;',
    '  const follow = (map, key) => {',
    '    for (const [k, v] of map) if (v.to === from && (key === undefined || k === key)) v.to = to;',
    '  };',
    '  for (const id of ids) {',
    '    follow(__live.byId, id);',
    '    if (__live.byId.get(id)?.to !== to) __live.byId.set(id, { from, to });',
    '  }',
    // every element with these classes: one drawn later (a list's next row) has the new ones too
    '  if (e.detail.every) {',
    '    follow(__live.byClass);',
    '    __live.byClass.set(from, { to });',
    '  }',
    '  __live.version++;',
    '  __live.all.forEach((f) => f());',
    '});',
    'function __Live({ __kbType, __kbMake, ...props }) {',
    '  const id = __react.useId();',
    '  __react.useSyncExternalStore(__subscribe, __version);',
    '  const was = props.className;',
    '  const mine = __live.byId.get(id);',
    // (an element whose own code gave it other classes since keeps those)
    '  const className = mine && mine.from === was ? mine.to : (__live.byClass.get(was)?.to ?? was);',
    '  return __made[__kbMake](__kbType, { ...props, className, dataSet: { ...props.dataSet, kbid: id } });',
    '}',
    'const __alive = (make) => (type, props, key) =>',
    "  type && type.__kbPhone && props && typeof props.className === 'string' ? __jsx.jsx(__Live, { ...props, __kbType: type, __kbMake: make }, key) : __made[make](type, props, key);",
    "export const jsxRuntime = { ...__made, jsx: __alive('jsx'), jsxs: __alive('jsxs') };",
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
