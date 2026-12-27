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

Each class does one thing. `rounded-xl` rounds the corners, `bg-white` makes the background white, `p-6` puts space inside, and `shadow-lg` adds the shadow. You can read what the card looks like, and to change it, you change a word.

There's no stylesheet to write, and no names to invent.

## Where it works {#where-it-runs}

| You make… | Use | Your classes become |
| :-- | :-- | :-- |
| A site with React or Next.js | `@kbach/react` | One CSS file, made when you build |
| A phone app with Expo | `@kbach/react-native` | React Native styles, in the app |
| A plain HTML page | `@kbach/browser` | CSS, made in the browser |

The names and the colors are the same in all three. A phone can't do everything a browser can, so some classes are marked **Web only**. A new one says [which browsers have it](/browser-support).

## Start {#where-to-go-next}

1. **Try it.** The [Playground](/playground) works in your browser, with nothing to install.
2. **[Install it](/installation)** in your project.
3. **[Build a card](/quick-start)** in ten minutes, and learn the ideas on the way.

If you know Tailwind CSS, you know most of the names. Colors are what's most different: [Coming from Tailwind CSS](/coming-from-tailwind).
