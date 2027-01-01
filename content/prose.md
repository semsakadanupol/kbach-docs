---
title: Articles
nav: Articles
description: One class that makes headings, paragraphs, lists and links look good, for text that has no classes of its own.
---

```preview mark="prose"
<article class="prose text-gray-12 dark:text-white">
  <h2>How to cook rice</h2>
  <p>Good rice needs two things: <strong>clean water</strong> and time. Our <a href="#parts">full guide</a> has more.</p>
  <ul>
    <li>One cup of rice</li>
    <li>Two cups of water</li>
  </ul>
  <blockquote>Don't open the lid. The steam does the work.</blockquote>
</article>
```

Kbach [takes the browser's look away](/reset), so a heading with no class is plain. Put `prose` on the box around an article, and everything in it looks right again.

Use it for text you can't put classes on: from a CMS, from Markdown, or from an editor in your app. For your own buttons, cards and menus, use classes as always.

```jsx {1}
<article className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
```

> [!WARNING] Only with HTML you trust
> `dangerouslySetInnerHTML` runs what's in the text. If other people wrote it, clean it on your server first.

## What it styles {#parts}

| Element | What it gets |
| :-- | :-- |
| `<h1>` to `<h6>` | Bold, with their own sizes and space |
| `<p>` | Space above and below |
| `<a>` | A line under it |
| `<ul>`, `<ol>`, `<li>` | Dots or numbers, and room at the side |
| `<dl>`, `<dt>`, `<dd>` | A bold word, with its meaning under it |
| `<blockquote>` | A line at the side, in italics |
| `<img>`, `<video>`, `<figure>` | Space around them, and never wider than the text |
| `<table>` | As wide as the text, with a line under each row |
| `<code>`, `<pre>` | The code font, on a soft background |
| `<hr>` | A thin line |

Buttons and form fields stay plain: in an article there are hardly any, and yours should look like the rest of your app.

Lines are at most about 65 letters long, which is easy to read. To fill the whole box, add `max-w-none`.

## Size {#size}

```preview mark="prose-sm prose-xl"
<div class="grid gap-8 text-gray-12 sm:grid-cols-2 dark:text-white">
  <div class="prose prose-sm">
    <h3>Small</h3>
    <p>For a comment or a side note.</p>
  </div>
  <div class="prose prose-xl">
    <h3>Extra large</h3>
    <p>For a page with little text.</p>
  </div>
</div>
```

Write it next to `prose`. Everything grows together, the headings and the space too. It works with screens: `prose md:prose-lg`.

::classes prose-sm prose-base prose-lg prose-xl prose-2xl

## Color {#color}

Every color comes from the text's own, so one class changes them all, and dark mode needs only that one: `prose text-gray-12 dark:text-white`.

## Change one thing {#change}

A class on an element inside always wins:

```html
<article class="prose">
  <h2 class="text-sky-8">A blue heading</h2>
</article>
```

Can't you reach the element? Say it on the box, with [a variant](/attribute-variants#arbitrary):

```preview mark="[&_a]:text-sky-8 dark:[&_a]:text-sky-4"
<article class="prose text-gray-12 [&_a]:text-sky-8 dark:text-white dark:[&_a]:text-sky-4">
  <p>Every link in this article is blue, like <a href="#change">this one</a>.</p>
</article>
```

## Keep a part out {#not-prose}

`not-prose` on a box inside the article leaves everything in it alone:

```preview mark="not-prose"
<article class="prose text-gray-12 dark:text-white">
  <p>You need a good pot for this.</p>
  <div class="not-prose flex items-center justify-between gap-4 rounded-xl bg-white p-4 ring-1 ring-gray-3 dark:bg-gray-10 dark:ring-gray-8">
    <p class="font-semibold">Clay pot, $24</p>
    <a href="#not-prose" class="rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9">Add to cart</a>
  </div>
  <p>Then wash the rice until the water is clear.</p>
</article>
```

## On React Native {#react-native}

There's no `prose`. A phone app has no HTML to style: put classes on each `<Text>`.
