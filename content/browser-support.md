---
title: Browser support
description: Which classes work in every browser, which need a new one, and which work only on the web.
---

Most classes work in every browser: Chrome, Edge, Safari and Firefox, on a computer and on a phone. This page lists the ones that don't, or that are new.

## Read the marks {#marks}

Each table of classes in these docs says where they work:

| It says | It means |
| :-- | :-- |
| **Every browser** | All four have had it for two and a half years or longer |
| **Safari 26+** | It works in Safari from version 26. A name with no number has had it for years |
| **Not Firefox** | No version of Firefox does it yet |
| **Web only** | It does nothing in [a phone app with React Native](/react-native#what-doesnt-work) |
| **Web and React Native** | It works in both |

On an iPhone, other browsers use Safari's engine. So Chrome there can do what Safari can.

## Not in every browser {#not-everywhere}

Use these for something extra. The page has to work without them.

::support missing

## In every browser, but new {#new}

They need a browser that's up to date:

::support new

## What happens without it? {#without}

The browser skips the line it doesn't know, and the rest of your classes still work. `corner-squircle` shows a round corner, and `text-pretty` wraps the text as usual.

To give those browsers something else, put [`supports-`](/media-queries#every-variant) in front of the class that's new:

```html
<div class="shadow-md supports-[corner-shape:squircle]:shadow-none">
```

The versions come from [MDN's browser data](https://github.com/mdn/browser-compat-data), checked against the CSS that each class makes.
