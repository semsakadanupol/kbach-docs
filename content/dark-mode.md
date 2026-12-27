---
title: Dark mode
description: A second look for the evening. It follows the device by itself, or you add a button for it.
---

```preview mark="dark:bg-gray-10 dark:text-white dark:text-gray-3"
<div class="max-w-sm rounded-xl bg-white p-6 shadow-lg dark:bg-gray-10">
  <p class="font-semibold text-gray-12 dark:text-white">Good evening</p>
  <p class="mt-1 text-gray-8 dark:text-gray-3">Switch the theme at the top of this page.</p>
</div>
```

`dark:` in front of a class means "only in dark mode". There's nothing to set up: it follows the light or dark setting of people's phone or computer.

## Add a button {#add-a-toggle}

First, one line in your config:

```js title="kbach.config.js"
export default {
  darkMode: 'class',
};
```

Then the button:

```tsx title="ThemeButton.tsx"
import { useTheme } from '@kbach/react'; // or '@kbach/react-native'

export function ThemeButton() {
  const { isDark, toggle } = useTheme();
  return <button onClick={toggle}>{isDark ? 'Light' : 'Dark'}</button>;
}
```

On the web, what people choose is remembered for their next visit. `useTheme()` also has `mode` and `setMode()`, for a menu with **Light**, **Dark** and **System**. See the [React API](/react-api#usetheme).

| `darkMode` | It's dark when |
| :-- | :-- |
| `'media'` | The device is. This is what you have at first, and a button does nothing |
| `'class'` | `<html>` has the class `dark` |
| `'attribute'` | `<html>` has `data-theme="dark"` |

A [plain HTML page](/plain-html#a-dark-mode-switch) uses `Kbach.toggle()`.

## No white flash {#avoid-a-flash-on-load}

Someone who chose dark shouldn't see a white page first. **With Vite, that's done for you.** The plugin puts a tiny script in `index.html` that sets the theme before the page shows.

### Next.js and React Router {#server-rendering}

Here the server makes the page, so you add that script yourself, first in the `<head>`:

```tsx title="app/layout.tsx" {5,7}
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

`suppressHydrationWarning` is needed because the script changes `<html>` before React starts, and React would report that. On React Router, do the same in `app/root.tsx`.

## Start dark {#a-default-mode}

For people who haven't chosen yet:

```tsx
import { ThemeProvider } from '@kbach/react';

<ThemeProvider defaultMode="dark">
  <App />
</ThemeProvider>;
```

Tell the script too: `kbach({ themeScript: { defaultMode: 'dark' } })` in Vite, or `<KbachThemeScript defaultMode="dark" />`.

## Fewer dark: classes {#colors-that-switch-by-themselves}

A color can have a light and a dark value of its own. Then `bg-card text-ink` is right in both, with no `dark:`. This site does that. See [Your colors](/theme-colors#colors-for-light-and-dark-mode).

## What makes a good dark mode {#good-dark-mode}

- **Dark gray, not black.** `gray-11` or `gray-12` is easier on the eyes.
- **What's nearer is lighter.** Shadows hardly show on a dark page, so give a card a lighter shade than the page.
- **Softer colors.** Text that's `sky-8` on white should be `sky-4` or `sky-5` here.

## On React Native {#react-native}

`dark:` and `useTheme()` work with nothing to set up, the button too. To remember what people choose, give Kbach a place to save it:

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider } from '@kbach/react-native';

<ThemeProvider persist={AsyncStorage}>
  <App />
</ThemeProvider>;
```
