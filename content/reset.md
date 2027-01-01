---
title: The reset
description: Before your first class, Kbach takes the browser's own look away. Here is what changes, and how to get it back.
---

```html tab="What you write"
<h1>Our menu</h1>
<ul>
  <li>Mango rice</li>
  <li>Pepper crab</li>
</ul>
<button>Order</button>
```

```text tab="What you see"
Our menu
Mango rice
Pepper crab
Order
```

Every browser has a look of its own: big headings, dots before a list, blue links, gray buttons. Kbach takes that away, so **every browser starts the same, and only your classes decide.**

It surprises nearly everyone once: the heading isn't big, and the button doesn't look like a button. Nothing is broken.

## Get the look you want {#get-it-back}

| You want… | Write |
| :-- | :-- |
| A big heading | `text-3xl font-bold` |
| Space between paragraphs | `space-y-4` on the box around them |
| A link that looks like one | `text-sky-8 underline` |
| Dots before a list | `list-disc pl-5` |
| A button | `rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white` |
| A field with a line around it | `rounded-lg border border-gray-4 px-3 py-2` |

With them, the same page looks like this:

```preview mark="text-3xl font-bold list-disc pl-5 rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white"
<div class="text-gray-12 dark:text-white">
  <h1 class="text-3xl font-bold">Our menu</h1>
  <ul class="mt-3 list-disc space-y-1 pl-5">
    <li>Mango rice</li>
    <li>Pepper crab</li>
  </ul>
  <button class="mt-4 rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white" type="button">Order</button>
</div>
```

## Everything it changes {#everything}

| Element | What the reset does |
| :-- | :-- |
| Every element | Its size includes its padding and border. No border, until a class gives it one |
| `<body>` | No space around the page |
| `<h1>` to `<h6>` | The size and weight of normal text, and no space around them |
| `<p>` | No space above or below |
| `<a>` | The color of the text around it, and no line under it |
| `<ul>`, `<ol>` | No dots or numbers, and no space |
| `<img>`, `<video>`, `<svg>` | On a line of their own, and never wider than the box they're in |
| `<button>` | No background and no padding, the font of the text around it, and a hand under the pointer. Its text starts at the left, so a wide one needs `text-center` |
| `<input>`, `<textarea>` | No browser look, no padding, and the font and color of the text around them. A text area can only be made taller |
| Checkbox, radio, slider | They keep their look, in the color of the text. [`accent-*`](/forms#accent-color) gives them another |
| `<select>` | It keeps its look, with the font of the text around it |
| `<table>` | The lines of two cells become one |
| `<fieldset>` | No space |

On the web, Kbach reads your code, and puts only the parts for the elements you use in `kbach.css`.

## What it leaves alone {#what-stays}

- **Bold and italic words:** `<strong>` and `<em>` still are.
- **Space around `<dl>`, `<dd>`, `<figure>`, `<blockquote>`, `<pre>` and `<hr>`.** Add `m-0` where you don't want it.
- **The font.** Put `font-sans` on `<body>`, or you get the browser's own, often one with little feet, like in a newspaper.

## Text that comes from somewhere else {#content}

An article from a CMS, or from Markdown, has headings and lists with no classes, so it looks flat. Style the children from the outside, with [a variant](/attribute-variants#arbitrary):

```preview mark="[&_h2]:text-xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline"
<article class="space-y-3 text-gray-12 dark:text-white [&_a]:underline [&_h2]:text-xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:pl-5">
  <h2>How to cook rice</h2>
  <p>Wash it first. Then read <a href="#content">the second part</a>.</p>
  <ul>
    <li>One cup of rice</li>
    <li>Two cups of water</li>
  </ul>
</article>
```

## On React Native {#react-native}

There's no reset. A `View` and a `Text` have no look of their own to take away.
