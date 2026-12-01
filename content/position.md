---
title: First, last, odd and even
nav: First, last, odd, even
description: Style an element by where it sits among its siblings, with first:, last:, odd:, even:, only:, empty: and any nth-child formula.
---

Lists and tables look better when their rows aren't all the same: stripes on every other row, no border under the last item, extra space before the first. You could add a class to each of those rows by hand, but every time a row is added or removed, the classes would be in the wrong places. **Position variants** do it for you: put the same classes on every row, and each one applies only to the rows in the right position.

## Stripes with odd: and even: {#odd-even}

```html
<li class="px-4 py-3 odd:bg-gray-1">…</li>
```

Every row gets the same classes. `odd:bg-gray-1` only applies to the 1st, 3rd, 5th… rows:

```preview
<ul class="max-w-xs rounded-xl border border-gray-3 dark:border-gray-9">
  <li class="px-4 py-3 text-sm odd:bg-gray-1 dark:odd:bg-gray-10">Row 1: odd</li>
  <li class="px-4 py-3 text-sm odd:bg-gray-1 dark:odd:bg-gray-10">Row 2</li>
  <li class="px-4 py-3 text-sm odd:bg-gray-1 dark:odd:bg-gray-10">Row 3: odd</li>
  <li class="px-4 py-3 text-sm odd:bg-gray-1 dark:odd:bg-gray-10">Row 4</li>
</ul>
```

Add a row in your code, and the stripes stay right.

## The first and the last {#first-last}

`first:` applies to the first child of its parent, `last:` to the last one. A common use is a divider between items but not after the last:

```preview
<ul class="max-w-xs">
  <li class="border-b border-gray-3 py-3 text-sm last:border-b-0 first:pt-0 dark:border-gray-8">First: no space above</li>
  <li class="border-b border-gray-3 py-3 text-sm last:border-b-0 first:pt-0 dark:border-gray-8">A line under me</li>
  <li class="border-b border-gray-3 py-3 text-sm last:border-b-0 first:pt-0 dark:border-gray-8">Last: no line under me</li>
</ul>
```

`not-first:` is the opposite, every child but the first: `not-first:mt-4` puts space between items, not above the first one.

## Every position variant {#every-variant}

| Variant | Applies to |
| :-- | :-- |
| `first:` `last:` | The first or last child |
| `only:` | A child with no siblings |
| `odd:` `even:` | The 1st, 3rd, 5th… or the 2nd, 4th, 6th… child |
| `first-of-type:` `last-of-type:` `only-of-type:` | The same, counting only siblings of the same tag (only the `<p>`s, say) |
| `empty:` | An element with nothing inside it, not even text |
| `nth-[3n+1]:` | Any `:nth-child()` formula: `nth-[3]:` is the 3rd, `nth-[3n]:` every 3rd |
| `nth-last-[2]:` | Counting from the end: the second to last |
| `nth-of-type-[2]:` `nth-last-of-type-[2]:` | The same, counting only siblings of the same tag |

The formula in `nth-[…]` is CSS's: `n` counts 0, 1, 2…, so `3n+1` is the 1st, 4th, 7th… child. `nth-[odd]` and `nth-[even]` work too.

## Hiding an empty box {#empty}

`empty:` is handy for something that only sometimes has content, like an error message:

```html
<p class="text-sm text-red-6 empty:hidden">{error}</p>
```

With no error, the paragraph is empty and `empty:hidden` removes it, so it takes up no space.

## From the parent: *: {#from-the-parent}

Instead of writing the same class on every child, put it once on the parent with `*:`, which styles every direct child. It combines with the position variants:

```html
<ul class="*:(py-3 odd:bg-gray-1)">…</ul>
```

See [Group, peer and has](/group-peer-has#every-child) for `*:`.

## On React Native {#on-react-native}

A phone app has no CSS selectors, so the position variants do nothing there, with no error. Pick the class in code instead: `className={index % 2 ? 'bg-gray-1' : ''}`. They work on Expo Web.

## Try it {#try-it}

In the [Playground](/playground), write a list of five `<li>` with `py-2 border-b odd:bg-sky-1 last:border-b-0`. Delete a row, then add two: the stripes and the missing last line stay right.

## Common mistakes {#common-mistakes}

- **Putting `first:` on the parent.** `first:` is about the element itself being first. Write it on the children, or use `*:first:` on the parent.
- **Counting from 0.** `nth-[1]:` is the first child, not the second.
- **`empty:` on an element with a space or a line break inside.** A space counts as content, so the element isn't empty. Write the tags with nothing between them: `<p class="empty:hidden"></p>`.

## Recap {#recap}

- Put the same classes on every child; `first:`, `last:`, `odd:`, `even:` and `only:` apply each one in the right place.
- `nth-[…]:` takes any CSS formula, `nth-last-[…]:` counts from the end, and the `-of-type` forms count one tag.
- `empty:hidden` hides an empty element; `not-first:` is every child but the first.
- Web only.
