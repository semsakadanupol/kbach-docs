---
title: Plain HTML
description: One script tag, and every class on the page works. Nothing to install and nothing to build.
---

```html title="index.html" {6}
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <script src="https://cdn.jsdelivr.net/npm/kbach-browser"></script>
  </head>
  <body class="bg-gray-1 p-8 font-sans">
    <h1 class="text-3xl font-bold text-indigo-7">Hello</h1>
  </body>
</html>
```

Save it, open it in a browser, and it's styled. The script reads the classes on the page and makes their CSS. It keeps watching, so an element that you add later is styled too.

## Your colors and settings {#your-colors-and-settings}

Put them in `window.kbachConfig`, in a script **before** Kbach's:

```html
<script>
  window.kbachConfig = {
    darkMode: 'class',
    extend: { colors: { brand: '#ff6b35' } },
    compose: { btn: 'rounded-lg bg-brand px-4 py-2 font-semibold' },
  };
</script>
<script src="https://cdn.jsdelivr.net/npm/kbach-browser"></script>
```

It's the same as [kbach.config.js](/configuration), so everything in those pages works here.

> [!WARNING] The order matters
> Kbach reads the settings once, when it starts. If they come after it, nothing happens, and there's no error.

## A dark mode button {#a-dark-mode-switch}

With `darkMode: 'class'`, as above:

```html
<button class="btn" onclick="Kbach.toggle()">Dark or light</button>
```

It remembers what people choose. [What else `Kbach` can do](/browser-api).

## Add a script {#scripts}

Some [ready-made parts](/buttons#busy) need a little JavaScript. Under the example you find it in three tabs, each with a copy button: take the one that fits your project.

**JavaScript,** for a plain page: save it as a file beside your page, and load it at the end of the `<body>`:

```html {3}
  <body>
    <!-- your page -->
    <script src="save.js"></script>
  </body>
```

At the end, because the script looks for elements of your page. They have to be there first.

**TypeScript,** for a project with a build tool, like [Vite](/installation). A browser can't read a `.ts` file by itself.

**React** is the whole part as one component, the HTML included. You don't need the other two.

## Is it right for your site? {#things-to-know}

It's good for a small site, a prototype, or a page that another tool makes. Two things to know:

- **It downloads the engine,** about 240 KB, compressed. The browser keeps them after the first visit.
- **On the first visit, the page can show for a moment without style.** If that matters, use [React with the plugin](/web), which makes the CSS before.

## For a real site: choose a version {#pin-a-version}

The short address always gives the newest version. To stay on one, add its number after an `@`:

```html
<script src="https://cdn.jsdelivr.net/npm/kbach-browser@0.0.1"></script>
```

## Use your own server {#host-the-files-yourself}

Copy `kbach.js` and `kbach_core_engine_bg.wasm` from the package's `dist` folder, and keep them together. If the second is somewhere else, say where:

```html
<script src="/js/kbach.js" data-wasm="/files/kbach_core_engine_bg.wasm"></script>
```

Then open the page through a server, like `npx serve`. A page opened straight from your disk can't load the engine.

## Find a wrong class {#check-your-page}

The script says nothing about a class it doesn't know, because it may be from your own CSS. The [VS Code extension](/editor-setup) marks it, and so does the [Playground](/playground).
