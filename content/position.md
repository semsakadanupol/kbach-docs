---
title: First, last, odd and even
nav: First, last, odd, even
description: Style an item by its place in a list. Every other row, no line under the last one.
---

```preview mark="odd:bg-gray-2 last:border-b-0"
<ul class="max-w-sm overflow-hidden rounded-xl border border-gray-3 text-gray-12 dark:(border-gray-8 text-white)">
  <li class="border-b border-gray-3 px-4 py-3 odd:bg-gray-2 last:border-b-0 dark:(border-gray-8 odd:bg-gray-9)">Rice</li>
  <li class="border-b border-gray-3 px-4 py-3 odd:bg-gray-2 last:border-b-0 dark:(border-gray-8 odd:bg-gray-9)">Mango</li>
  <li class="border-b border-gray-3 px-4 py-3 odd:bg-gray-2 last:border-b-0 dark:(border-gray-8 odd:bg-gray-9)">Pepper</li>
  <li class="border-b border-gray-3 px-4 py-3 odd:bg-gray-2 last:border-b-0 dark:(border-gray-8 odd:bg-gray-9)">Coffee</li>
</ul>
```

Every row has the **same** classes. `odd:` is for the 1st and the 3rd, and `last:` takes the line off the last one. Add a row, and it's still right.

## Every variant for a place {#every-variant}

| Variant | Which one |
| :-- | :-- |
| `first:` `last:` | The first, the last |
| `odd:` `even:` | 1st, 3rd, 5th… or 2nd, 4th, 6th… |
| `only:` | The only child |
| `nth-[3]:` | The third |
| `nth-[3n]:` | Every third |
| `nth-last-[2]:` | The second from the end |
| `not-first:` `not-last:` | Every one but the first, or the last |
| `empty:` | One with nothing in it |

They go on the **items**, not on the list. To write them once, on the list, put [`*:`](/group-peer-has#every-child) in front: `*:odd:bg-gray-2`.

`first-of-type:`, `last-of-type:`, `only-of-type:`, `nth-of-type-[2]:` and `nth-last-of-type-[2]:` count only elements with the same tag.

## Hide a box with nothing in it {#empty}

A place for an error message is often empty. `empty:hidden` removes it, with its padding:

```html
<p class="rounded-lg bg-rose-2 p-3 empty:hidden"></p>
```

A space or a line break inside counts as something.

## On React Native {#on-react-native}

These do nothing on a phone. Choose the class in your code: `className={index % 2 ? 'bg-gray-2' : ''}`.
