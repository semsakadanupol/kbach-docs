---
title: Introduction
description: Kbach styles your page with short class names in your HTML. The same names work on the web and in a phone app.
---

```preview mark="rounded-xl bg-white p-6 shadow-lg"
<div class="max-w-sm rounded-xl bg-white p-6 shadow-lg dark:bg-gray-10">
  <h2 class="text-lg font-semibold text-gray-12 dark:text-white">Mango rice</h2>
  <p class="mt-2 text-gray-8 dark:text-gray-3">Sweet, warm, and ready in twenty minutes.</p>
</div>
```

A **class** is a word you put on a part of your page to say how it looks. In Kbach, each class does one thing:

- `rounded-xl` rounds the corners.
- `bg-white` makes the background white.
- `p-6` puts space inside.
- `shadow-lg` adds the shadow.

To change the card, you change a word.

## Why not write CSS? {#why}

CSS is the language that styles web pages. Here is the same box, first with CSS of your own, then with Kbach:

```html tab="With CSS"
<style>
  .recipe-card {
    border-radius: 0.75rem;
    background-color: white;
    padding: 24px;
    box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
  }
</style>

<div class="recipe-card">Mango rice</div>
```

```html tab="With Kbach"
<div class="rounded-xl bg-white p-6 shadow-lg">Mango rice</div>
```

With Kbach:

- **You don't invent names.** There's no `recipe-card` to think of, and to find again later.
- **You stay in one place.** The look is written on the box itself, not in another file.
- **A change is safe.** It changes this box, and no other.
- **Sizes and colors match.** You pick from a set that goes well together.

## Where it works {#where-it-runs}

| You make… | Use | Your classes become |
| :-- | :-- | :-- |
| A plain HTML page | `kbach-browser` | CSS, made in the browser |
| A site with React or Next.js | `kbach-react` | One CSS file, made when you build |
| A phone app with Expo | `kbach-react-native` | React Native styles, in the app |

The names and the colors are the same in all three. A phone can't do everything a browser can, so some classes are marked **Web only**.

## Where do I start? {#where-to-go-next}

| You… | Go to |
| :-- | :-- |
| Have never made a web page | [Your first page](/first-page): one file, nothing to install |
| Have a project, and want Kbach in it | [Installation](/installation) |
| Want to learn by building something | [Quick start](/quick-start): a card, in six small steps |
| Want to try it, right now | [The playground](/playground), in your browser |
| Need a button, a menu or a form to copy | [Ready-made parts](/buttons) |
| Know Tailwind CSS | [Coming from Tailwind CSS](/coming-from-tailwind) |

## How to read these docs {#how-to-read}

Most pages are built the same way, so you always know where to look:

1. **An example,** with its code under it. The marked words are what the example is about.
2. **"Find the class you need":** what you want on the left, the class on the right.
3. **One part for each task,** the most used first.
4. **A table of classes,** each with the CSS it makes. It also says where they work.

Looking for one thing? Use **Search** at the top, or the list of [every class](/all-classes). If you meet a word you don't know, look in [Words to know](/words).
