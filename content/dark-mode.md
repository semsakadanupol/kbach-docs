---
title: Dark mode
description: Give your app a dark look with dark: classes. It follows the device's setting by itself, or you can add a switch.
---

## It works out of the box {#it-works-out-of-the-box}

Put `dark:` in front of a class to use it only in dark mode: `bg-white dark:bg-gray-11` is white normally and dark gray in dark mode. By default, dark mode follows the device's own light or dark setting, so there's nothing to set up.

```preview
<div class="max-w-sm rounded-2xl border border-gray-3 bg-white p-6 dark:(border-gray-9 bg-gray-11)">
  <p class="text-sm font-medium text-amber-7 dark:text-amber-4">Try the theme switch at the top of this page</p>
  <p class="mt-2 text-gray-11 dark:text-gray-3">This card uses dark: classes, and this site uses the 'class' strategy, so it follows the switch.</p>
</div>
```

## Add a toggle {#add-a-toggle}

To let people choose, pick a strategy in `kbach.config.js`:

```js title="kbach.config.js"
export default {
  darkMode: 'class', // or 'attribute'
};
```

| Strategy | Dark mode is on when | Use it when |
| :-- | :-- | :-- |
| `'media'` (default) | The system is set to dark | You don't need a toggle |
| `'class'` | `<html>` has the `dark` class | You want a toggle |
| `'attribute'` | `<html>` has `data-theme="dark"` | You want a toggle, and prefer an attribute |

The plugin reads the strategy from the config, and the runtime reads it back from the generated CSS, so nothing else needs to know about it.

Then use `useTheme()` anywhere. No provider is needed:

```tsx title="ThemeToggle.tsx"
import { useTheme } from '@kbach/react';

export function ThemeToggle() {
  const { mode, isDark, setMode, toggle } = useTheme();
  return (
    <div className="flex gap-2">
      <button onClick={toggle}>{isDark ? 'Light' : 'Dark'}</button>
      <select value={mode} onChange={(e) => setMode(e.target.value as 'light' | 'dark' | 'system')}>
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </div>
  );
}
```

| Field | Type | What it is |
| :-- | :-- | :-- |
| `mode` | `'light' \| 'dark' \| 'system'` | The person's choice. `'system'` follows the OS, live |
| `isDark` | `boolean` | Whether dark mode is on right now |
| `setMode(mode)` | function | Sets the choice |
| `toggle()` | function | Switches between light and dark |

The choice is saved in `localStorage` under `kbach-theme` and restored on the next visit.

## Avoid a flash on load {#avoid-a-flash-on-load}

Your app's JavaScript loads a moment after the page first paints. Without help, someone who chose dark mode would see the light page for that moment, then a flash to dark.

With Vite you don't need to do anything. The plugin adds a tiny script to the top of `index.html`'s `<head>`. It reads the saved choice and sets `dark` (or `data-theme`) on `<html>` before anything is drawn. It's added for `'class'` and `'attribute'`. With `'media'` the CSS follows the system by itself, so there's nothing to add.

> The script and `KbachThemeScript` are new in the beta: `npm i @kbach/react@beta`. On 1.1.0, the normal install, add the script to `index.html` yourself, or accept the moment of light.

If your `ThemeProvider` has a `defaultMode`, give the plugin the same one, so a first-time visitor gets that mode from the first paint too:

```ts title="vite.config.ts"
kbach({ themeScript: { defaultMode: 'dark' } })
```

To leave `index.html` alone, pass `themeScript: false`.

With server rendering there's no `index.html`, so add `KbachThemeScript` to the `<head>` of your root layout (see [the next section](#server-rendering)).

## With server rendering: Next.js, React Router {#server-rendering}

With `'class'` or `'attribute'`, Kbach adds `dark` (or `data-theme`) to `<html>` in the browser before React takes over the page. The server's HTML didn't have it, so React reports *"A tree hydrated but some attributes of the server rendered HTML didn't match the client properties"*. The difference is expected. Tell React so on `<html>`:

```tsx title="app/layout.tsx"
<html lang="en" suppressHydrationWarning>
```

It only covers `<html>`'s own attributes; React still checks everything inside it.

To avoid the flash on load, render `KbachThemeScript` first in `<head>`. It writes the same small script into the server's HTML, so the browser runs it before the first paint:

```tsx title="app/layout.tsx"
import { KbachThemeScript } from '@kbach/react';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <KbachThemeScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

On React Router it goes in the `<head>` of `app/root.tsx`, before `<Meta />` and `<Links />`. If your `ThemeProvider` has a `defaultMode`, pass the same one: `<KbachThemeScript defaultMode="dark" />`.

## A default mode {#a-default-mode}

`<ThemeProvider>` is optional. Its one job is to set the starting mode for people who haven't chosen yet:

```tsx
import { ThemeProvider } from '@kbach/react';

<ThemeProvider defaultMode="dark">
  <App />
</ThemeProvider>;
```

A saved choice always wins over `defaultMode`.

## Outside React {#outside-react}

```ts
import { getGlobalDarkMode, getGlobalThemeMode, setGlobalThemeMode, toggleGlobalDarkMode, subscribeGlobalDarkMode } from '@kbach/react';

setGlobalThemeMode('dark');
const off = subscribeGlobalDarkMode(() => console.log(getGlobalDarkMode()));
```

## Colors that switch by themselves {#colors-that-switch-by-themselves}

Writing `bg-white dark:bg-gray-12` on every element gets repetitive. A **mode-aware color** holds both values, so one class does it:

```js title="kbach.config.js"
export default {
  darkMode: 'class',
  extend: {
    colors: {
      page: { light: '#ffffff', dark: '#0b0f14' },
      ink: { light: '#111827', dark: '#e5e7eb' },
    },
  },
};
```

Now `bg-page text-ink` is right in both modes. This site is built that way. See [Theme colors](/theme-colors).

## React Native {#react-native}

On native, `dark:` follows the current color scheme with no setup, and `useTheme()` works the same way. To keep the choice across launches, pass any async storage to `ThemeProvider`:

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider } from '@kbach/react-native';

<ThemeProvider persist={AsyncStorage}>
  <App />
</ThemeProvider>;
```

## In a plain HTML page {#in-a-plain-html-page}

`dark:` follows the device's setting here too. For a switch, set the strategy in `window.kbachConfig` and call `Kbach.toggle()` or `Kbach.setMode('dark')`:

```html
<script>
  window.kbachConfig = { darkMode: 'class' };
</script>
<script src="https://cdn.jsdelivr.net/npm/@kbach/browser"></script>

<button onclick="Kbach.toggle()">Toggle theme</button>
```

The choice is saved and restored the same way, under `kbach-theme`. See [CDN script API](/browser-api).
