---
title: Dynamic classes
description: Classes that change while the app runs, like a color picked by the user. How to write them so they always get their CSS.
---

Most classes never change: a button is always `rounded-lg px-4 py-2`. A **dynamic** class is one that depends on something while the app runs. A tab is highlighted when it's selected, a badge is red or green depending on a status, or a color is picked by the user.

```tsx
<button className={selected ? 'bg-blue-6 text-white' : 'bg-gray-2'}>Tab</button>
```

That works perfectly, and so does nearly everything you'll write. There's one rule to learn, and it's about **how** you write the class names. This page explains it, and what to do when you can't follow it.

## Which one do I need? {#which-one}

| Your classes… | Use |
| :-- | :-- |
| Change between a few you can write out in full | Nothing special: write them in full ([the rule](#the-build-only-sees-whole-class-names)) |
| Need joining together with conditions | [`clsx()`](#clsx) |
| Come from a list you know, but aren't written in your code | [`safelist`](#safelist) |
| Come from data you can't know in advance (a database, user input) | [`kb()`](#kb-resolve-at-runtime) |

On React Native and in a plain HTML page, dynamic classes just work, with no rule to follow; see the end of this page.

## The build only sees whole class names

On the web, Kbach's plugin finds classes by **reading your files as text, before the app runs**. It never runs your code. So it can only find a class whose whole name is written somewhere:

```tsx
// ✗ Kbach sees "bg-" and "-6", which aren't classes
<div className={'bg-' + color + '-6'} />
```

`color` is only known once the app runs, so `bg-red-6` is never written anywhere, and gets no CSS. Write the whole name of every class you might use instead. Two ways cover almost everything:

**A few choices: write them right in `className`.** Every quoted string inside `className={…}` is read.

```tsx
// ✓
<div className={color === 'red' ? 'bg-red-6' : 'bg-blue-6'} />
```

**Many choices: a lookup table, with the names in backticks.** Kbach reads every backtick string in a file, wherever it is.

```tsx
// ✓
const BG = {
  red: `bg-red-6`,
  blue: `bg-blue-6`,
  green: `bg-green-6`,
};

<div className={BG[color]} />
```

Use backticks there, not quotes. An ordinary quoted string is read only inside `className` and calls to `clsx()`, `cn()`, `cx()`, `classnames()` and `kb()`. So `{ red: 'bg-red-6' }` looks right, but its colors never show. (Wrapping each name in `clsx('bg-red-6')` works too, if you'd rather keep quotes.)

The plugin reads the `src`, `app`, `pages` and `components` folders. If your components live somewhere else, add the folder with the [`include` option](/plugin-options).

## clsx

`clsx()` joins class names and drops anything falsy. It's the same as the popular package, built in:

```tsx
import { clsx } from '@kbach/react';

<button className={clsx('rounded-lg px-4 py-2', primary ? 'bg-blue-6 text-white' : 'bg-gray-2', disabled && 'opacity-50')} />;
```

It takes strings, arrays and objects: `clsx({ 'font-bold': active })`.

## safelist

When you know every value in advance, list them in the plugin options. The CSS stays fully static:

```ts title="vite.config.ts"
kbach({ safelist: ['bg-blue-6', 'bg-red-6', 'bg-green-6'] });
```

## kb(): resolve at runtime

When the class really comes from runtime data, from a CMS, user input or a database, resolve it in the browser with `kb()`. It runs the engine, adds the CSS to the page and returns the class name to use:

```tsx title="main.tsx"
import { initKbach } from '@kbach/react';

await initKbach(); // loads the engine once, before the first kb() call
```

```tsx
import { kb } from '@kbach/react';

function Badge({ color }: { color: string }) {
  return <span className={kb('rounded-full px-2 py-0.5 bg-' + color + '-2 text-' + color + '-9')}>New</span>;
}
```

Use the string `kb()` returns. It's almost always the one you passed in; it differs only for a light/dark color whose values aren't hex, which comes back as one class per mode. Classes that `kbach.css` already defines are left to it, so the two stylesheets never fight over which rule wins.

`kb()` loads about 195 KB of WebAssembly, gzipped, so use it only where you need it. The live examples and the [Playground](/playground) on this site use it.

## Every className at runtime

There's one more option: send every `className` through `kb()` automatically. Set the JSX import source, and call `initKbach()` before the first render:

```json title="tsconfig.json"
{
  "compilerOptions": {
    "jsxImportSource": "@kbach/react"
  }
}
```

Most apps don't need this. The static build plus a few `kb()` calls is smaller and faster.

## On React Native

Everything is resolved when it renders, so dynamic class names just work on native. There's no scan and no `initKbach()`.

## In a plain HTML page {#in-a-plain-html-page}

The CDN script watches the page, so a class you add from JavaScript is styled when it appears, whole or built from pieces: `el.classList.add('bg-' + color + '-6')` just works.
