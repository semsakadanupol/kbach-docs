---
title: Long text
nav: Long text
description: Cut text short, choose where lines break, and stop a long word leaving its box.
---

```preview mark="truncate line-clamp-2"
<div class="max-w-xs rounded-xl bg-white p-4 shadow-md ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
  <p class="truncate font-semibold text-gray-12 dark:text-white">A weekend by the river in Kampot, Cambodia</p>
  <p class="mt-1 line-clamp-2 text-sm text-gray-8 dark:text-gray-3">Rent a bicycle, follow the river north to the salt fields, and be back before the evening rain. Bring water, a hat and something for the mosquitoes.</p>
</div>
```

`truncate` keeps one line. `line-clamp-2` keeps two. Both end with … where the text is cut.

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| One line that ends with … | `truncate` |
| At most three lines | `line-clamp-3` |
| A heading with lines about as long as each other | `text-balance` |
| No single word on a paragraph's last line | `text-pretty` |
| A label that never breaks | `whitespace-nowrap` |
| A long link that stays in its box | `wrap-break-word` |
| To keep the line breaks someone typed | `whitespace-pre-line` |

## Cut it short {#truncate}

`truncate` needs a box with a width. In a flex row, the box also needs [`min-w-0`](/sizing#truncate).

::classes truncate text-ellipsis text-clip line-clamp-1 line-clamp-2 line-clamp-3 line-clamp-none

## Where lines break {#text-wrap}

```preview mark="text-balance"
<div class="grid gap-6 text-xl font-semibold text-gray-12 sm:grid-cols-2 dark:text-white">
  <p>One set of classes for React, React Native and plain HTML</p>
  <p class="text-balance">One set of classes for React, React Native and plain HTML</p>
</div>
```

`text-balance` is for headings, and `text-pretty` for paragraphs.

::classes text-wrap text-nowrap text-balance text-pretty

## A long word {#word-break}

A link or an ID has no space to break at, so it runs out of its box:

```preview mark="wrap-break-word"
<div class="flex gap-10 text-sm text-gray-12 dark:text-white">
  <p class="w-28 rounded-lg bg-gray-2 p-3 dark:bg-gray-9">kbach-docs-order-2041</p>
  <p class="w-28 rounded-lg bg-gray-2 p-3 wrap-break-word dark:bg-gray-9">Aaaaaaaaaaaaaaaaaaaaaaaaah</p>
</div>
```

`wrap-break-word` breaks a word only when it doesn't fit. `break-all` breaks anywhere.

::classes wrap-break-word wrap-anywhere wrap-normal break-normal break-all break-keep

### With a hyphen {#hyphens}

`hyphens-auto` adds a hyphen where a word breaks, by the rules of the language in `<html lang="…">`.

::classes hyphens-none hyphens-manual hyphens-auto

## Spaces and line breaks {#whitespace}

HTML shows any number of spaces and line breaks as one space. `whitespace-pre-line` keeps the breaks, for text someone typed in a form. `whitespace-pre-wrap` keeps the spaces too.

::classes whitespace-normal whitespace-nowrap whitespace-pre whitespace-pre-line whitespace-pre-wrap whitespace-break-spaces

### Tabs in code {#tab-size}

A tab is as wide as 8 letters in a browser. That's a lot for code, so `tab-2` or `tab-4` on the `<pre>` makes it narrower.

::classes tab-2 tab-4 tab-8 tab-[3]

## Push the first line in {#text-indent}

As in a printed book.

::classes indent-0 indent-4 indent-8 -indent-4 indent-[2em]

## On React Native {#react-native}

Text there is cut with a prop on the `<Text>`: `numberOfLines={2}`.
