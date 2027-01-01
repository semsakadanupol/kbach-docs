---
title: FAQ
nav: FAQ
description: Short answers, before you decide to use Kbach.
---

## Is it free? {#is-it-free}

Yes. It's open source, with the MIT license. The code is on [GitHub](https://github.com/semsakadanupol/kbach).

## Is it Tailwind CSS? {#is-kbach-a-copy-of-tailwind-css}

No. Kbach has its own engine and its own colors, and it works in phone apps too. It uses the same class names on purpose, because many people know them. [What's different](/coming-from-tailwind). The two projects aren't connected.

## Do I have to know Tailwind first? {#do-i-need-to-know-tailwind-css}

No. Start with [Your first page](/first-page), or with the [Quick start](/quick-start) if you've made one before.

## Does it have ready-made buttons and menus? {#components}

Not as a package: you copy the code from [Ready-made parts](/buttons), and it's yours to change.

## Does it make my site slow? {#how-much-does-it-add-to-my-app}

- **React on the web:** no. Your visitors get one CSS file, with only the classes you use.
- **Plain HTML:** the page downloads about 240 KB, compressed, once.
- **React Native:** each list of classes is worked out once, and remembered.

## Which frameworks? {#does-it-work-with-vue-svelte-or-another-framework}

React with Vite, Next.js, React Router, and Expo. For Vue, Svelte or anything else, use [the script for plain HTML](/plain-html). It reads the page itself, so it doesn't matter what made it.

## Which browsers? {#which-browsers-does-it-work-in}

Chrome, Edge, Firefox and Safari of today. Kbach writes what older versions of them need, too.

A few newer classes need a newer browser. Without it they do nothing, and the page only looks plainer: [see which ones](/browser-support).

## iPhone and Android? {#does-it-work-on-ios}

Both, and they look the same, in Expo Go and in your own builds.

## Can I use my own CSS too? {#can-i-use-my-own-css-too}

Yes. Kbach writes rules for its own classes only, and says nothing about yours.

## Where do I ask, or report a bug? {#where-do-i-report-a-bug}

On [GitHub](https://github.com/semsakadanupol/kbach/issues). Every page here has a **Report an issue** link at the bottom.
