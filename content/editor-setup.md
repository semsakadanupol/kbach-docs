---
title: Editor setup
description: Kbach IntelliSense for VS Code suggests class names as you type, shows what each one does, and warns you about typos. It checks every class with the real engine.
---

::extension

An editor extension is a small add-on for your code editor. This one makes VS Code understand Kbach, so you don't have to remember class names or keep the docs open while you write. It's the single most helpful thing to install when you're learning.

## What you get {#what-you-get}

- **Suggestions as you type** inside `className`, and `class` in an HTML page, with the CSS each class makes shown next to it. Color suggestions include your own colors from `kbach.config.js`.
- **Hover** over a class to see its CSS, with a color swatch for colors.
- **Typo warnings** for classes that don't exist, with a one-click fix when one is close (`bg-blu-6` becomes `bg-blue-6`). A class your own CSS defines (`.card` in `styles.css`) isn't one of them: the extension reads your project's `.css`, `.scss` and `.less` files, and an HTML page's `<style>` and linked stylesheets.
- **React Native warnings**: in a React Native project, a class that is valid but does nothing on a phone (like `grid`, `group-hover:` or `before:`) is underlined.
- **A color picker** for colors you type in brackets, like `bg-[#c7a25d]`.
- **Conflict warnings** when two classes set the same thing, so only one of them can win: `p-4 … p-6`, `flex grid`, or the same class written twice. A quick fix removes the extra one. Classes meant to work together, like `shadow-lg ring-2`, aren't flagged.
- **Fix on save:** every unknown class with a sure fix, fixed when you save. See [Settings](#settings).
- **Variant groups and compose:** each class inside `hover:(bg-blue-7 shadow-lg)` is checked and explained like a normal class. With the cursor on a class, the lightbulb offers **Group the "hover:" classes** (`hover:bg-blue-7 hover:shadow-lg` becomes `hover:(bg-blue-7 shadow-lg)`), and inside a group, **Ungroup**. Your [compose](/compose) names are suggested and explained too.

The extension runs the same engine as your build, so what it shows is what you get.

## Install {#install}

In VS Code, open the Extensions view (<kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>X</kbd>, or <kbd>⌘</kbd> <kbd>Shift</kbd> <kbd>X</kbd> on macOS), search for **Kbach IntelliSense** and choose **Install**. Or from a terminal:

```sh
code --install-extension kbach.kbach-vscode
```

It starts by itself when you open a `.js`, `.jsx`, `.ts`, `.tsx` or `.html` file. There's nothing to set up.

## Which files {#which-files}

Like Prettier, it decides file by file. It works in a file that imports `@kbach/…`, an HTML page that loads Kbach, and any file in a project with an `@kbach/*` package or a `kbach.config.js`. In a monorepo each app decides for itself, so a Tailwind app next to a Kbach one gets no warnings. `node_modules`, build output and minified files are always left alone.

The status bar shows **✓ Kbach** when it works in the open file and **⊘ Kbach** when it doesn't. Hover it to see why, and click it for the log.

## Settings {#settings}

| Setting | Default | |
| :-- | :-- | :-- |
| `kbach.enable` | `true` | Turn it off, everywhere or for one folder |
| `kbach.detect` | `"project"` | `"always"` makes it work in every JS, TS and HTML file |
| `kbach.exclude` | `[]` | Files to leave alone, such as `"**/legacy/**"` |
| `kbach.lint.unknownClass`, `kbach.lint.conflict`, `kbach.lint.nativeUnsupported` | `"warning"` | Show it as `"error"`, `"warning"`, `"info"` or `"hint"`, or `"ignore"` it |

To fix unknown classes every time you save, add this to your settings:

```json
"editor.codeActionsOnSave": { "source.fixAll.kbach": "explicit" }
```

Conflicts aren't fixed for you, since only you know which of the two classes you meant. If the extension misses a change made outside VS Code, run **Kbach: Restart** from the Command Palette.

## Good to know {#good-to-know}

- The suggestion list has the common classes and the spacing and color scales, but not every class the engine knows. A class that isn't suggested can still be valid. Hover and the typo warnings always ask the real engine, so they're never wrong about that.
- The extension notices when `kbach.config.js` changes, so new colors show up without restarting VS Code.
- In an `.html` file it reads the page's config the way the page does, so your own colors are suggested there too. A page that uses other CSS is left alone, so its classes aren't flagged as unknown. (The CDN script itself doesn't warn about typos, since a page can mix in classes from other CSS: the extension is where you see them.)
