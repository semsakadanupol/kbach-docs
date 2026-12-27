---
title: Dynamic classes
description: Classes that change while your app runs. One rule makes them always work.
---

**Write the whole name of every class you might use.**

```tsx
// ✓ Both names are there
<div className={late ? 'bg-rose-6' : 'bg-emerald-6'} />

// ✗ Kbach sees "bg-" and "-6"
<div className={'bg-' + color + '-6'} />
```

On the web, Kbach [reads your code before it runs](/how-it-works#on-the-web). In the second line, `bg-rose-6` isn't written anywhere, so it gets no CSS.

React Native and plain HTML don't have this rule. There, both lines work.

## Which way is for me? {#which-one}

| Your classes… | Use |
| :-- | :-- |
| Change between two or three | A condition, as above |
| Come from a list of many | [A table](#lookup-table) |
| Have many conditions | [`clsx()`](#clsx) |
| Aren't written in your code, but you know them | [`safelist`](#safelist) |
| Could be anything, like a color someone picks | [`kb()`](#kb-resolve-at-runtime), or [a style](#style) |

## A table {#lookup-table}

```tsx
const BADGE = {
  new: `bg-sky-8 text-white`,
  sale: `bg-rose-7 text-white`,
  gone: `bg-gray-3 text-gray-10`,
};

<span className={BADGE[kind]}>…</span>
```

> [!IMPORTANT] Use backticks here
> Kbach reads all text in backticks. Text in quotes counts only inside `className` and `clsx()`. With quotes, this table looks right, but has no colors.

## clsx() {#clsx}

It joins classes, and leaves out what's false:

```tsx
import { clsx } from '@kbach/react';

<button className={clsx('rounded-lg px-4 py-2', wide && 'w-full', { 'opacity-50': busy })} />
```

## safelist {#safelist}

If the names come from a file or a database, but you know which ones there are, list them:

```ts title="vite.config.ts"
kbach({ safelist: ['bg-sky-8', 'bg-rose-7', 'bg-emerald-7'] });
```

## Only a value changes {#style}

For a color someone picks, or how far a bar has got, no class is needed. Use a style:

```tsx
<div className="h-2 rounded-full bg-sky-8" style={{ width: percent + '%' }} />
```

## kb(): any class, while the app runs {#kb-resolve-at-runtime}

`kb()` makes the CSS in the browser, for a class that nobody could know before:

```tsx title="main.tsx"
import { initKbach } from '@kbach/react';

await initKbach(); // once, before the first kb()
```

```tsx
import { kb } from '@kbach/react';

<span className={kb('bg-' + color + '-2 text-' + color + '-10')}>New</span>;
```

It downloads the engine, about 230 KB. Try the other ways first.

### For every className {#every-classname-at-runtime}

Set `"jsxImportSource": "@kbach/react"` in `tsconfig.json`, and every `className` goes through `kb()`. Few apps need it.
