// The Expo packages a React Native page can import, in the preview: small stand-ins with the
// packages' names, made only for the ones the code imports (nativePackages in setupFiles.ts lists
// them, with the version a download asks for).
//
//   expo-linear-gradient    <LinearGradient>: a View with a CSS gradient that ends where the phone's
//                           does (start and end are points in the box, not an angle)
//   expo-blur               <BlurView>: a View with backdrop-filter
//   @react-native-masked-view/masked-view
//                           <MaskedView>: mask-image, when its mask is a <LinearGradient> (a fade)
//   expo-font               useFonts, loadAsync, isLoaded: adds each font to the page under the name
//                           the app gives it, as on a phone: one file is one family, so its weight
//                           comes from the name (Inter_600SemiBold), not from fontWeight
//   @expo-google-fonts/…    every weight of the family, by the package's names, from Google Fonts
import { usesPackage } from './setupFiles';

const dataUrl = (source: string) => 'data:text/javascript;charset=utf-8,' + encodeURIComponent(source);

function linearGradient(): string {
  return `
import * as React from 'react';
import { View, StyleSheet } from 'react-native-web';
const at = (p, x, y) => (Array.isArray(p) ? p : p ? [p.x, p.y] : [x, y]);
export function image({ colors, locations, start, end }, { width: w, height: h }) {
  const [x0, y0] = at(start, 0.5, 0);
  const [x1, y1] = at(end, 0.5, 1);
  const dx = (x1 - x0) * w;
  const dy = (y1 - y0) * h;
  const long = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / long, dy / long];
  // CSS's own line for this angle goes through the middle, corner to corner: each stop is moved onto it
  const line = Math.abs(w * ux) + Math.abs(h * uy) || 1;
  const from = (x0 - 0.5) * w * ux + (y0 - 0.5) * h * uy + line / 2;
  const stops = colors.map((color, i) => {
    const t = locations?.[i] ?? (colors.length > 1 ? i / (colors.length - 1) : 0);
    return color + ' ' + (((from + t * long) / line) * 100).toFixed(2) + '%';
  });
  return 'linear-gradient(' + ((Math.atan2(uy, ux) * 180) / Math.PI + 90) + 'deg, ' + stops.join(', ') + ')';
}
export const LinearGradient = React.forwardRef(function LinearGradient({ colors, locations, start, end, dither, style, onLayout, ...rest }, ref) {
  const [box, setBox] = React.useState({ width: 1, height: 1 });
  return React.createElement(View, {
    ...rest,
    ref,
    onLayout: (e) => {
      const { width, height } = e.nativeEvent.layout;
      if (width && height) setBox((b) => (b.width === width && b.height === height ? b : { width, height }));
      onLayout?.(e);
    },
    // (flattened: react-native-web reads a shadow's parts from one object)
    style: StyleSheet.flatten([style, { backgroundImage: image({ colors, locations, start, end }, box) }]),
  });
});
`;
}

function blur(): string {
  return `
import * as React from 'react';
import { View, StyleSheet } from 'react-native-web';
const TINT = { light: '249,249,249', default: '255,255,255', dark: '25,25,25' };
export const BlurView = React.forwardRef(function BlurView({ intensity = 50, tint = 'default', blurMethod, blurReductionFactor, blurTarget, style, ...rest }, ref) {
  const amount = Math.min(100, Math.max(0, intensity));
  const filter = 'saturate(180%) blur(' + amount * 0.2 + 'px)';
  const color = 'rgba(' + (TINT[tint] ?? TINT.default) + ',' + (amount / 100) * (tint === 'default' ? 0.3 : 0.78) + ')';
  return React.createElement(View, { ...rest, ref, style: StyleSheet.flatten([{ backgroundColor: color }, style, { backdropFilter: filter, WebkitBackdropFilter: filter }]) });
});
export const BlurTargetView = View;
`;
}

function maskedView(): string {
  return `
import * as React from 'react';
import { View, StyleSheet } from 'react-native-web';
import { LinearGradient, image } from 'expo-linear-gradient';
export default function MaskedView({ maskElement, children, style, ...rest }) {
  const [box, setBox] = React.useState({ width: 1, height: 1 });
  const mask = maskElement?.type === LinearGradient ? image(maskElement.props, box) : undefined;
  return React.createElement(View, {
    ...rest,
    onLayout: (e) => {
      const { width, height } = e.nativeEvent.layout;
      setBox((b) => (b.width === width && b.height === height ? b : { width, height }));
    },
    style: StyleSheet.flatten([style, mask && { maskImage: mask, WebkitMaskImage: mask }]),
  }, children);
}
`;
}

function font(): string {
  return `
import * as React from 'react';
const loaded = new Map();
const text = (url) => fetch(url).then((r) => (r.ok ? r.text() : Promise.reject(new Error('Font not found: ' + url))));
async function add(name, source) {
  const from = source?.default ?? source?.uri ?? source;
  let css;
  if (from?.google) {
    css = (await text('https://fonts.googleapis.com/css2?family=' + from.google + '&display=block'))
      // one file is one family: its own name, and no weight or slant to pick it by
      .replace(/font-family:[^;]+;/g, 'font-family: "' + name + '";')
      .replace(/font-weight:[^;]+;/g, 'font-weight: 400;')
      .replace(/font-style:[^;]+;/g, 'font-style: normal;');
  } else css = '@font-face { font-family: "' + name + '"; src: url(' + JSON.stringify(String(from)) + '); }';
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
  await document.fonts.load('16px "' + name + '"');
}
const one = (name, source) => {
  if (!loaded.has(name)) loaded.set(name, { done: false, wait: add(name, source).then(() => void (loaded.get(name).done = true)) });
  return loaded.get(name).wait;
};
export const isLoaded = (name) => !!loaded.get(name)?.done;
export const isLoading = (name) => loaded.has(name) && !isLoaded(name);
export const getLoadedFonts = () => [...loaded.keys()].filter(isLoaded);
export async function loadAsync(fonts, source) {
  await Promise.all(typeof fonts === 'string' ? [one(fonts, source)] : Object.entries(fonts).map(([name, from]) => one(name, from)));
}
export function useFonts(fonts) {
  const [state, set] = React.useState(() => [Object.keys(typeof fonts === 'string' ? { [fonts]: 1 } : fonts).every(isLoaded), null]);
  React.useEffect(() => {
    let on = true;
    loadAsync(fonts).then(() => on && set([true, null]), (error) => on && set([false, error]));
    return () => void (on = false);
  }, []);
  return state;
}
`;
}

const WEIGHTS = ['100Thin', '200ExtraLight', '300Light', '400Regular', '500Medium', '600SemiBold', '700Bold', '800ExtraBold', '900Black'];

/**
 * A family's fonts. The names in the package start with the family without its spaces
 * (JetBrainsMono_400Regular), as the code imports them; the package's own name (jetbrains-mono)
 * says where the spaces go.
 */
function googleFont(pkg: string, prefix: string): string {
  let at = 0;
  const family = pkg
    .split('/')[1]
    .split('-')
    .map((word) => prefix.slice(at, (at += word.length)))
    .join('+');
  const fonts = WEIGHTS.flatMap((w) => {
    const weight = parseInt(w, 10);
    const google = (query: string) => JSON.stringify({ google: family + query });
    return [
      `export const ${prefix}_${w} = ${google(weight === 400 ? '' : ':wght@' + weight)};`,
      `export const ${prefix}_${w}_Italic = ${google(weight === 400 ? ':ital@1' : ':ital,wght@1,' + weight)};`,
    ];
  });
  return "export { useFonts } from 'expo-font';\n" + fonts.join('\n');
}

/** The import map's entries for the Expo packages this code imports. */
export function expoImports(code: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  const masks = code.some((c) => usesPackage(c, '@react-native-masked-view/masked-view'));
  if (masks) out['@react-native-masked-view/masked-view'] = dataUrl(maskedView());
  if (masks || code.some((c) => usesPackage(c, 'expo-linear-gradient'))) out['expo-linear-gradient'] = dataUrl(linearGradient());
  if (code.some((c) => usesPackage(c, 'expo-blur'))) out['expo-blur'] = dataUrl(blur());
  for (const c of code) {
    for (const [, names, pkg] of c.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"](@expo-google-fonts\/[\w-]+)['"]/g)) {
      const prefix = /([A-Za-z\d]+)_\d{3}/.exec(names)?.[1];
      if (prefix) out[pkg] = dataUrl(googleFont(pkg, prefix));
    }
  }
  if (Object.keys(out).some((name) => name.startsWith('@expo-google-fonts/')) || code.some((c) => usesPackage(c, 'expo-font'))) out['expo-font'] = dataUrl(font());
  return out;
}
