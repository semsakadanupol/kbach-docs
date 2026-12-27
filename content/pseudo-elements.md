---
title: Before, after and placeholder
nav: Before, after, placeholder
description: Style parts that aren't in your HTML, like an extra line under a word, the hint in a field, or selected text.
---

```preview mark="after:(absolute -bottom-1 left-0 h-1 w-0 bg-sky-6 transition-all) hover:after:w-full"
<a href="#before-and-after" class="relative inline-block text-xl font-semibold text-gray-12 after:(absolute -bottom-1 left-0 h-1 w-0 bg-sky-6 transition-all) hover:after:w-full dark:text-white">Point at this link</a>
```

The line isn't in the HTML. `after:` draws an extra box inside the link, and the classes make it a line that grows.

## Find the variant you need {#every-variant}

| Style… | Use |
| :-- | :-- |
| An extra box, at the start or the end | `before:` `after:` |
| The hint in an empty field | `placeholder:` |
| Text that's selected | `selection:` |
| The dots or numbers of a list | `marker:` |
| The button of a file field | `file:` |
| The first letter, or the first line | `first-letter:` `first-line:` |
| The dark layer behind a `<dialog>` | `backdrop:` |
| The part of a `<details>` that opens | `details-content:` |

::support selection: details-content:

## An extra box {#before-and-after}

It's empty, so you see it only when it has a size and a color. To place it, put `relative` on the element and `after:absolute` on the box.

An `<img>` and an `<input>` can't have one. Put a box around them.

### With text in it {#content}

```preview mark="before:content-['★'] after:content-['(new)']"
<p class="text-gray-12 before:(mr-2 text-amber-6) before:content-['★'] after:(ml-2 text-sm text-gray-7) after:content-['(new)'] dark:(text-white after:text-gray-4)">Kampot pepper</p>
```

Use `_` for a space. Keep words that matter in the HTML, because people can't select these.

::classes content-none content-['→']

## The hint in a field {#placeholder}

```preview mark="placeholder:(text-indigo-6 italic)"
<input aria-label="Name" placeholder="What's your name?" class="h-11 w-full max-w-xs rounded-lg border border-gray-4 bg-white px-3 text-gray-12 placeholder:(text-indigo-6 italic) dark:(border-gray-7 bg-gray-10 text-white placeholder:text-indigo-4)" />
```

A hint goes away when you type, so a field still needs a label.

## Selected text and list dots {#selection}

Put these on the parent, and everything inside follows:

```preview mark="selection:(bg-amber-4 text-black) marker:text-rose-6"
<ul class="list-disc pl-6 text-gray-12 selection:(bg-amber-4 text-black) marker:text-rose-6 dark:text-white">
  <li>The dots are red.</li>
  <li>Select this text, and it turns yellow.</li>
</ul>
```

## A big first letter {#first-letter}

```preview mark="first-letter:(float-left mr-3 text-6xl font-bold text-sky-8)"
<p class="max-w-sm text-gray-12 first-letter:(float-left mr-3 text-6xl font-bold text-sky-8) dark:text-white">Rain came early that year, and the river rose to the steps of the market. Nobody minded. There was fish for everyone.</p>
```

## On React Native {#on-react-native}

These do nothing on a phone. For an extra box, add a `<View>`.
