// `import { Icon } from 'kbach-icons/react'` (or '/react-native') in the playground: the canvas's
// import map points the package's subpaths at modules made from its own dist/ (the version this
// site installs), as data: URLs (the canvas has no origin, so a module from this site would need
// CORS). Added only when the code imports the package (usesIcons).
//
//   kbach-icons, kbach-icons/react   the ESM files as they are: they import only React, from the map
//   kbach-icons/react-native          the PHONE build (dist/native.js, what Android and iOS run),
//                                      its require() given React, React Native (react-native-web:
//                                      its Animated runs the animations) and react-native-svg
//   kbach-icons/brands, /brands/react the brand logos' ESM files, only when the code imports them
//   kbach-icons/brands/react-native   (usesBrands): each is about 90 KB
//   react-native-svg                   a small stand-in that draws real <svg> elements: what
//                                      react-native-svg does on a phone, and a reader's own
//                                      `import Svg, { Path } from 'react-native-svg'` works too
//
// An HTML page needs none of this: its <kb-icon> comes from the package's CDN script, which the
// preview loads from this site (cdn.ts, withLocalCdn).

const loadIndex = () => import('../../node_modules/kbach-icons/dist/index.mjs?raw').then((m) => m.default);
const loadReact = () => import('../../node_modules/kbach-icons/dist/react.mjs?raw').then((m) => m.default);
const loadNative = () => import('../../node_modules/kbach-icons/dist/native.js?raw').then((m) => m.default);
const loadBrands = () => import('../../node_modules/kbach-icons/dist/brands.mjs?raw').then((m) => m.default);
const loadBrandsReact = () => import('../../node_modules/kbach-icons/dist/brands-react.mjs?raw').then((m) => m.default);
const loadBrandsNative = () => import('../../node_modules/kbach-icons/dist/brands-native.js?raw').then((m) => m.default);

const dataUrl = (source: string) => 'data:text/javascript;charset=utf-8,' + encodeURIComponent(source);

// react-native-svg's elements, by the DOM tag each one draws
const SVG_TAGS: Record<string, string> = {
  Svg: 'svg', G: 'g', Path: 'path', Circle: 'circle', Ellipse: 'ellipse', Rect: 'rect', Line: 'line',
  Polyline: 'polyline', Polygon: 'polygon', Text: 'text', TSpan: 'tspan', Defs: 'defs', Use: 'use',
  LinearGradient: 'linearGradient', RadialGradient: 'radialGradient', Stop: 'stop', ClipPath: 'clipPath', Mask: 'mask',
  Filter: 'filter', FeFlood: 'feFlood', FeBlend: 'feBlend', FeGaussianBlur: 'feGaussianBlur', FeOffset: 'feOffset',
  FeColorMatrix: 'feColorMatrix', FeMerge: 'feMerge', FeMergeNode: 'feMergeNode',
};

/** react-native-svg's names over DOM svg elements: a style prop is flattened to CSS, accessibility props to ARIA. */
function svgStandIn(): string {
  return [
    "import * as React from 'react';",
    "import { StyleSheet } from 'react-native';",
    'function make(tag) {',
    '  const El = React.forwardRef(function (props, ref) {',
    '    const { style, accessible, accessibilityLabel, accessibilityRole, testID, ...rest } = props;',
    '    const css = StyleSheet.flatten(style) || undefined;',
    // a transform may also be six numbers (kbach-icons' moving parts): DOM svg needs them as text
    "    if (Array.isArray(rest.transform)) rest.transform = 'matrix(' + rest.transform.join(' ') + ')';",
    "    const aria = accessibilityLabel ? { role: 'img', 'aria-label': accessibilityLabel } : tag === 'svg' ? { 'aria-hidden': true } : {};",
    "    return React.createElement(tag, { ...rest, ...aria, ref, 'data-testid': testID, style: tag === 'svg' ? { flexShrink: 0, ...css } : css });",
    '  });',
    '  El.displayName = tag;',
    '  return El;',
    '}',
    ...Object.entries(SVG_TAGS).map(([name, tag]) => 'export const ' + name + ' = make(' + JSON.stringify(tag) + ');'),
    'export default Svg;',
  ].join('\n');
}

/** The package's phone build, as an ES module, its require() answered from the import map. */
function nativeModule(bundle: string): string {
  const names = [...(/__export\(\w+,\s*\{([\s\S]*?)\}\);/.exec(bundle)?.[1] ?? '').matchAll(/^\s*([A-Za-z_$][\w$]*):/gm)].map((m) => m[1]);
  return [
    "import * as __react from 'react';",
    "import * as __jsx from 'react/jsx-runtime';",
    "import * as __svg from 'react-native-svg';",
    "import * as __rn from 'react-native';",
    'const __module = { exports: {} };',
    '(function (exports, module, require) {',
    bundle,
    // (__esModule: the bundle's interop then takes the default export as Svg, not the namespace)
    "})(__module.exports, __module, (id) => ({ react: __react, 'react/jsx-runtime': __jsx, 'react-native': __rn, 'react-native-svg': { __esModule: true, ...__svg } })[id]);",
    'export const { ' + names.join(', ') + ' } = __module.exports;',
  ].join('\n');
}

/** The import map's entries for kbach-icons (and react-native-svg, on a React Native page); the brand logos' with `brands`. */
export async function iconImports(kind: 'react' | 'native', brands = false): Promise<Record<string, string>> {
  const index = dataUrl(await loadIndex());
  const logos: Record<string, string> = brands ? { 'kbach-icons/brands': dataUrl(await loadBrands()) } : {};
  if (kind === 'react') {
    if (brands) logos['kbach-icons/brands/react'] = dataUrl(await loadBrandsReact());
    return { 'kbach-icons': index, 'kbach-icons/react': dataUrl(await loadReact()), ...logos };
  }
  if (brands) logos['kbach-icons/brands/react-native'] = dataUrl(nativeModule(await loadBrandsNative()));
  return {
    'kbach-icons': index,
    'kbach-icons/react-native': dataUrl(nativeModule(await loadNative())),
    'react-native-svg': dataUrl(svgStandIn()),
    ...logos,
  };
}
