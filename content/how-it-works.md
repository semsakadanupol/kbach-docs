---
title: How Kbach works
description: What happens between the class you write and what you see, on the web, on a phone and in a plain HTML page.
---

One engine knows what every class means. You give it `p-4`, and it answers "16 pixels of padding". All of Kbach uses it, so a class means the same everywhere.

What's different is when it's asked, and what comes out:

| Where | When | What comes out |
| :-- | :-- | :-- |
| React on the web | When you build | One CSS file |
| React Native | When an element is drawn | A style object |
| Plain HTML | When the page opens | CSS, in the page |

## React on the web {#on-the-web}

A plugin reads your code, collects the class names, and writes `kbach.css`. In the browser, `className` is only text. Nothing has to run, so the page is styled at once.

Because the plugin **reads** your code, each class must be written there [in full](/dynamic-classes). More: [React on the web](/web).

## React Native {#in-react-native}

A phone has no CSS. When an element is drawn, its classes become a style: `p-4 bg-blue-6` is `{ padding: 16, backgroundColor: '#3b82f6' }`. Kbach remembers the answer, so it asks only once.

It's all JavaScript, so there's nothing native to build. More: [React Native](/react-native).

## Plain HTML {#in-plain-html}

A script loads the engine in the browser, reads the classes on the page, and adds their CSS. It watches the page and does the same for what comes later. More: [Plain HTML](/plain-html).

## Why some classes are web only {#why-some-classes-only-work-on-the-web}

React Native draws boxes, rows, borders, shadows and text. It has no grid, no gradients and no filters, so there's nothing that `grid-cols-3` could become. Such a class is skipped, and it still works if you open the same app in a browser.
