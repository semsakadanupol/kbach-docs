---
title: Before, after and pseudo-elements
nav: Before, after, pseudo-elements
description: Style parts of an element that aren't in your HTML, a decoration before or after it, its placeholder, its selected text, a list's bullets, with before:, after: and the other pseudo-element variants.
---

Some parts of a page aren't elements you wrote: the placeholder text in an empty field, the bullets of a list, the highlight when you select text. And sometimes you want a small decoration, an underline or a badge, without adding an element just for it. **Pseudo-elements** are those parts, and Kbach styles them with variants like `before:`, `after:` and `placeholder:`.

## before: and after: {#before-and-after}

`before:` adds a box at the start of an element, inside it, and `after:` one at the end. They're empty until you style them. Kbach fills in the `content: ""` they need, so a few classes are enough to draw one:

```html
<p class="relative after:(absolute -bottom-1 left-0 h-1 w-full bg-amber-5)">Title</p>
```

`after:(…)` is a [variant group](/variants#variant-groups): every class in the brackets is for the `after:` box, the same as writing `after:absolute after:-bottom-1 after:left-0 …` one by one. Read them in order: `relative` on the paragraph, so the box is placed against it; then the box itself is `absolute`, 4px below the bottom (`-bottom-1`), from the left edge (`left-0`), 4px tall (`h-1`), full width (`w-full`) and amber.

```preview
<p class="relative inline-block text-lg font-semibold text-gray-12 after:(absolute -bottom-1 left-0 h-1 w-full rounded-full bg-linear-to-r from-amber-4 to-rose-5) dark:text-white">An underline drawn with after:</p>
```

### Text in before: and after: {#content}

To put text or a symbol in the box, give it content with `content-['…']`, using underscores for spaces:

```preview
<p class="text-gray-11 before:mr-2 before:text-amber-6 before:content-['★'] after:ml-2 after:text-sm after:text-gray-6 after:content-['(new)'] dark:text-gray-2">A starred item</p>
```

### Combined with other variants {#combined}

`hover:after:` styles the box while the element is hovered. Here the underline grows in:

```preview
<a href="#" class="relative inline-block font-semibold text-indigo-7 after:(absolute -bottom-0.5 left-0 h-0.5 w-0 bg-indigo-6 transition-all) hover:after:w-full dark:text-indigo-4">Hover this link</a>
```

## Placeholders {#placeholder}

`placeholder:` styles the gray hint text in an empty field:

```preview
<input class="w-full max-w-sm rounded-lg border border-gray-3 px-3 py-2 placeholder:(italic text-indigo-4) dark:border-gray-8" placeholder="An italic, indigo placeholder" />
```

## Selected text {#selection}

`selection:` styles text when someone selects it with the mouse. Put it on a parent, and it applies to all the text inside:

```preview
<p class="max-w-md text-gray-11 selection:(bg-amber-3 text-amber-12) dark:text-gray-2">Select some of this text with your mouse: the highlight is amber instead of the browser's blue.</p>
```

## List bullets {#marker}

`marker:` styles the bullets or numbers of a list. Like `selection:`, it works from the list itself, for every item:

```preview
<ul class="list-disc pl-6 marker:text-rose-5">
  <li>The bullets are rose</li>
  <li>The text keeps its color</li>
</ul>
```

## Every pseudo-element variant {#every-variant}

| Variant | Styles |
| :-- | :-- |
| `before:` `after:` | A box at the start or the end of the element (content filled in for you) |
| `placeholder:` | The hint text of an empty `<input>` or `<textarea>` |
| `selection:` | Selected text, inside the element |
| `marker:` | The bullets or numbers of list items, inside the element |
| `first-line:` | The first line of a paragraph |
| `first-letter:` | The first letter, for a drop cap |
| `file:` | The button of an `<input type="file">` |
| `backdrop:` | The dimmed layer behind an open `<dialog>` or a full-screen element |
| `details-content:` | The part of a `<details>` that opens |

```preview
<p class="max-w-md text-gray-11 first-letter:(float-left mr-2 text-5xl font-bold text-amber-7) dark:text-gray-2">Once upon a time, a paragraph began with a large first letter, a drop cap, styled with first-letter: and nothing else.</p>
```

## On React Native {#on-react-native}

A phone app has no pseudo-elements, so these variants do nothing there, with no error. For a decoration, add a real `<View>`. They work on Expo Web.

## Try it {#try-it}

In the [Playground](/playground), give a heading `relative inline-block` and an `after:` underline: `after:absolute after:left-0 after:-bottom-1 after:h-1 after:w-full after:bg-pink-5`. Then add `after:w-0 after:transition-all hover:after:w-full` and hover it.

## Common mistakes {#common-mistakes}

- **An `after:` box you can't see.** It's empty: give it a size (`after:(h-1 w-full)`) or text (`after:content-['→']`), and usually `after:absolute` with `relative` on the element.
- **`before:` on an `<input>` or `<img>`.** These elements can't hold content, so they have no `before:` or `after:`. Wrap them, and decorate the wrapper.
- **Spaces in `content-[…]`.** Write underscores: `after:content-['read_more']`.

## Recap {#recap}

- `before:` and `after:` draw a box at the start or end of an element, with `content: ""` filled in.
- `content-['…']` puts text in it; `hover:after:` styles it on hover.
- `placeholder:`, `selection:`, `marker:`, `first-letter:`, `file:` and `backdrop:` style the parts the browser draws.
- Web only.
