---
title: React on the web
nav: React on the web
description: What the Vite and PostCSS plugins do, where they look for classes, and what's in kbach.css.
---

The plugin reads your files, finds the classes, and writes their CSS to `kbach.css`. It works while you build, so in the browser there's only a CSS file. No Kbach code runs there to style your page.

[Install it](/installation) first, if you haven't.

## Where it looks {#where-it-looks}

In the folders `src`, `app`, `pages` and `components`, in `.js`, `.jsx`, `.ts` and `.tsx` files. For another folder, use the [`include` option](/plugin-options#include).

In a file, it reads:

- `className="…"` and `className={…}`
- `clsx()`, `cn()`, `cx()`, `classnames()` and `kb()`
- text in backticks

> [!IMPORTANT] Write the whole name
> It reads your code, but doesn't run it. It can't find a class that you put together from pieces. [Dynamic classes](/dynamic-classes) shows what to do.

## A class that doesn't exist {#unknown-class-warnings}

You see it in the terminal, with a suggestion:

```text
→ [Kbach] Unknown class bg-blue-500 — did you mean bg-blue-6? Kbach color shades run 1–12, not 50–950.
  at src/App.tsx:12:24
```

A class from your own CSS file isn't reported.

## What's in kbach.css {#whats-in-kbach-css}

Only the classes you use, your colors, and a **reset**. The reset takes the browser's own style off, so every browser starts the same:

- A heading looks like normal text until you give it a size.
- Links have no color and no line under them.
- Lists have no dots.
- Buttons have no background, and their text starts at the left. Add `text-center` to a wide one.
- Pictures never get wider than the box they're in.

It doesn't choose a font. Put `font-sans` on `<body>`.

Don't edit this file: the next change writes over it. In a file that you made yourself, Kbach writes only between `/* kbach:start */` and `/* kbach:end */`.

## Server rendering {#server-rendering}

It works, because the CSS is a file. If your site has a dark mode button, add [one small script](/dark-mode#server-rendering).
