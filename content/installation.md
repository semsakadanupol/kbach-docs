---
title: Installation
description: Pick what you make, and follow three short steps. Or run one command that does them for you.
---

```sh
npx kbach-cli init
```

Run this in your project's folder, in a [terminal](/words#tools). It finds out what kind of project it is, shows you its plan, and sets Kbach up. Vite, Next.js and Expo work. To do it by hand, pick a tab below.

> [!TIP] Only want to try it?
> The [Playground](/playground) needs no setup. And if you've never made a web page, [Your first page](/first-page) needs one file, and no install.

## Before you start {#before-you-start}

You need [Node.js](https://nodejs.org) 18 or later, and a project. If you have none yet, make one:

| For | Run |
| :-- | :-- |
| React with Vite | `npm create vite@latest my-app -- --template react-ts` |
| Next.js | `npx create-next-app@latest my-app` |
| A phone app with Expo | `npx create-expo-app@latest my-app` |

Then go into its folder: `cd my-app`.

:::tabs
:::tab React (Vite) {#vite} icon=vite note="Vite plugin"

## Install the package {#vite-install}

```sh tab="npm"
npm install kbach-react
```

```sh tab="pnpm"
pnpm add kbach-react
```

```sh tab="yarn"
yarn add kbach-react
```

```sh tab="bun"
bun add kbach-react
```

## Add the plugin {#vite-plugin}

It finds the classes in your files and writes their CSS.

```ts title="vite.config.ts" {3,6}
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { kbach } from 'kbach-react/vite';

export default defineConfig({
  plugins: [kbach(), react()],
});
```

## Import the CSS once {#vite-css}

```tsx title="src/main.tsx" {4}
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './kbach.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

The plugin makes `src/kbach.css` the first time it runs.

## Use classes {#vite-use}

```tsx title="src/App.tsx"
export default function App() {
  return <h1 className="text-3xl font-bold text-blue-6 underline">Hello world</h1>;
}
```

Run `npm run dev` and open the address it shows. Change a class and save, and the page follows.

Next: [what the plugin does](/web), and [one rule about class names](/dynamic-classes).

:::tab Next.js {#nextjs} icon=nextjs note="PostCSS plugin"

Kbach is a PostCSS plugin here. Any other project that uses PostCSS is set up the same way.

## Install the package {#next-install}

```sh tab="npm"
npm install kbach-react
```

```sh tab="pnpm"
pnpm add kbach-react
```

```sh tab="yarn"
yarn add kbach-react
```

```sh tab="bun"
bun add kbach-react
```

## Add the PostCSS plugin {#next-plugin}

```js title="postcss.config.js"
module.exports = {
  plugins: { 'kbach-react/postcss': {} },
};
```

## Mark where the CSS goes {#next-markers}

Add these two comments to your global CSS file. Kbach writes between them, and leaves the rest alone.

```css title="app/globals.css"
/* kbach:start */
/* kbach:end */
```

`app/layout.tsx` imports this file already in a new Next.js project.

## Use classes {#next-use}

```tsx title="app/page.tsx"
export default function Page() {
  return <h1 className="text-3xl font-bold text-blue-6 underline">Hello world</h1>;
}
```

## If you use variant groups {#next-groups}

[Groups](/variants#variant-groups) like `hover:(bg-blue-7 shadow-lg)` need `withKbach()` around your Next.js config:

```ts title="next.config.ts"
import type { NextConfig } from 'next';
import { withKbach } from 'kbach-react/next';

const nextConfig: NextConfig = {
  // your options
};

export default withKbach(nextConfig);
```

It works with Turbopack and with webpack.

If your site gets a dark mode button, it needs [one small script](/dark-mode#server-rendering) too.

:::tab React Native {#react-native} icon=react note="Babel plugin"

For Expo: Expo Go, your own builds on Android and iOS, and Expo Web. There's no native code, so you don't need a new build.

## Install the package {#rn-install}

```sh tab="npm"
npm install kbach-react-native
```

```sh tab="pnpm"
pnpm add kbach-react-native
```

```sh tab="yarn"
yarn add kbach-react-native
```

```sh tab="bun"
bun add kbach-react-native
```

A React Native app without Expo needs it first: `npx install-expo-modules@latest`.

## Add the Babel plugin {#rn-babel}

Add one line to `plugins`. If your project has no `babel.config.js`, create it:

```js title="babel.config.js" {5}
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: ['kbach-react-native/babel-plugin'],
  };
};
```

> [!WARNING] Without it, nothing is styled
> `className` does nothing then, and there's no error.

## Restart with the cache cleared {#rn-restart}

Do it now, and each time you change `babel.config.js` or `kbach.config.js`:

```sh
npx expo start --clear
```

## Use classes {#rn-use}

```tsx title="App.tsx"
import { Text, View, Pressable } from 'react-native';

export default function App() {
  return (
    <View className="flex-1 items-center justify-center bg-white dark:bg-gray-12">
      <Text className="text-2xl font-bold text-gray-12 dark:text-white">Hello from Kbach</Text>
      <Pressable className="mt-6 rounded-xl bg-blue-6 px-5 py-3 active:bg-blue-7">
        <Text className="font-semibold text-white">Press me</Text>
      </Pressable>
    </View>
  );
}
```

Next: [what's different on a phone](/react-native).

:::tab Plain HTML {#html} icon=html5 note="One script tag"

## Add the script {#html-script}

```html title="index.html" {6}
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <script src="https://cdn.jsdelivr.net/npm/kbach-browser"></script>
  </head>
  <body class="bg-gray-1 p-8">
    <h1 class="text-3xl font-bold text-blue-6">Hello, Kbach</h1>
  </body>
</html>
```

That's all. Open the file in a browser.

Your own colors, a dark mode button, and choosing a version: [Plain HTML](/plain-html).

:::

## Did it work? {#check-your-setup}

```sh
npx kbach-cli doctor
```

It checks your setup and says what's missing. It changes nothing.

## What you need {#requirements}

| For | Versions |
| :-- | :-- |
| React with Vite | React 18 or later, Vite 8, or 7 (from 7.3.8) or 6 (from 6.4.6) |
| Next.js | React 18 or later |
| React Native | React 18 or later, React Native 0.81 or later (Expo SDK 54) |
| Plain HTML | Any browser of today |

## Next {#next-steps}

- [Quick start](/quick-start): build a card in ten minutes.
- [The reset](/reset): why your headings and buttons look plain now.
- [Ready-made parts](/buttons): buttons, menus and forms to copy.
- [Editor setup](/editor-setup): VS Code finishes the class names for you.
