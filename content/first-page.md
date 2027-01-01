---
title: Your first page
description: Make a web page from nothing. You need a browser and a text editor, and nothing to install.
---

```preview
<div class="rounded-2xl bg-gray-1 p-8 font-sans dark:bg-gray-11">
  <h1 class="text-3xl font-bold text-indigo-7 dark:text-indigo-4">Hello!</h1>
  <p class="mt-2 text-gray-8 dark:text-gray-3">This is my first page.</p>
</div>
```

This is what you'll have in a few minutes. You don't need to know HTML or CSS yet.

## 1. Make a file {#make-a-file}

Open a text editor. [VS Code](https://code.visualstudio.com) is free, and it's what most people use. Make a new file, and paste all of this:

```html title="index.html"
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>My first page</title>
    <script src="https://cdn.jsdelivr.net/npm/kbach-browser"></script>
  </head>
  <body class="bg-gray-1 p-8 font-sans">
    <h1 class="text-3xl font-bold text-indigo-7">Hello!</h1>
    <p class="mt-2 text-gray-8">This is my first page.</p>
  </body>
</html>
```

Save it as `index.html`, on your desktop or in a new folder.

## 2. Open it {#open-it}

Double-click the file. Your browser opens it, and you see your page. It has to be online, because the page gets Kbach from the internet.

> [!NOTE] Do you see the code, and not the page?
> The file's name probably ends in `.txt`. Give it the name `index.html`.

## 3. What did I paste? {#what-is-it}

A page is made of **elements**. Most have a start, `<p>`, and an end, `</p>`, with something between them.

| Part | What it's for |
| :-- | :-- |
| `<head>` | Things about the page that nobody sees on it |
| `<meta name="viewport" …>` | Makes the page fit a phone's screen |
| `<title>` | The name on the browser's tab |
| `<script src="…kbach-browser">` | Loads Kbach |
| `<body>` | Everything you see |
| `<h1>` | The main heading |
| `<p>` | A paragraph |

The words in `class="…"` are Kbach's. Look at the heading:

- `text-3xl` is its size.
- `font-bold` makes it bold.
- `text-indigo-7` is its color: indigo, shade 7.

## 4. Change a word {#change-it}

Change `text-indigo-7` to `text-rose-7`. Save the file, go back to the browser, and reload the page. The heading is red now.

That's how you work with Kbach: **change a word, save, look.** Try some more:

| Change | To | And |
| :-- | :-- | :-- |
| `text-3xl` | `text-5xl` | The heading is much bigger |
| `mt-2` | `mt-8` | There's more space above the paragraph |
| `bg-gray-1` | `bg-amber-2` | The page is light yellow |

## 5. Add a card {#add-a-card}

Paste this under your paragraph, above `</body>`:

```preview mark="max-w-sm rounded-xl bg-white p-6 shadow-lg"
<div class="mt-8 max-w-sm rounded-xl bg-white p-6 shadow-lg">
  <h2 class="text-lg font-semibold text-gray-12">Mango rice</h2>
  <p class="mt-1 text-gray-8">Ready in twenty minutes.</p>
  <button class="mt-4 rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9" type="button">Cook it</button>
</div>
```

A `<div>` is a box with no look of its own. The classes make it a card: `max-w-sm` stops it from getting too wide, and `hover:bg-indigo-8` makes the button darker while you point at it.

## What next? {#next}

1. **[Quick start](/quick-start)** builds a card step by step, and explains each idea.
2. **[Utility classes](/utility-classes)** shows how the names are made. Once you know that, you can guess most of them.
3. **[Ready-made parts](/buttons)** has buttons, menus and forms to copy into your page.

When you know some React, [install Kbach](/installation) in a project. The classes stay the same.
