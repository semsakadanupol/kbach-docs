---
title: Editor setup
description: A free VS Code extension that finishes class names for you, shows what each one does, and marks the ones that don't exist.
---

::extension

## Install it {#install}

In VS Code, open Extensions, search for **Kbach IntelliSense** and choose **Install**. Or use a terminal:

```sh
code --install-extension kbach.kbach-vscode
```

There's nothing to set up. It reads your `kbach.config.js`, so it knows your colors too.

## What it does {#what-you-get}

- **It suggests classes** as you type, each with its CSS.
- **It explains a class** when you point at it.
- **It marks a class that doesn't exist,** and fixes it in one click: `bg-blu-6` becomes `bg-blue-6`.
- **It marks two classes that fight,** like `p-4 p-6`.
- **It marks classes a phone can't show,** in a React Native project.
- **It shows a color picker** for a color in brackets, like `bg-[#c7a25d]`.
- **It writes groups:** put the cursor on a class and choose **Group the "hover:" classes** from the lightbulb.

> [!NOTE]
> The list has the common classes, not every one. If a class isn't suggested but isn't marked either, it's fine.

## Where it works {#which-files}

In JavaScript, TypeScript and HTML files that belong to a project with Kbach. Look at the status bar: **✓ Kbach** means it's on for this file, and **⊘ Kbach** means it's off. Point at it to see why.

## Settings {#settings}

| Setting | At first | What it does |
| :-- | :-- | :-- |
| `kbach.enable` | `true` | On or off, everywhere or in one folder |
| `kbach.detect` | `"project"` | `"always"` turns it on for every file |
| `kbach.exclude` | `[]` | Files to skip, like `"**/legacy/**"` |
| `kbach.lint.unknownClass` | `"warning"` | A class that doesn't exist |
| `kbach.lint.conflict` | `"warning"` | Two classes that fight |
| `kbach.lint.nativeUnsupported` | `"warning"` | A class a phone can't show |

The last three can be `"error"`, `"warning"`, `"info"`, `"hint"` or `"ignore"`.

To fix wrong classes each time you save:

```json title="settings.json"
"editor.codeActionsOnSave": { "source.fixAll.kbach": "explicit" }
```

If it seems stuck, run **Kbach: Restart** from the Command Palette.
