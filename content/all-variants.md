---
title: Every variant
description: All the words you can put in front of a class, and when each one applies.
---

::filter Find a variant: hover, phone, first, checked…

Put it in front of any class, with a colon: `hover:underline`. Two of them mean "both": `md:hover:underline`. [Variants](/variants) explains how they work.

The star stands for a word or a value. `group-*:` is `group-hover:`, `group-checked:` and the rest.

## Point, press, focus {#interaction}

[Hover, focus, states](/states) explains these.

| Variant | When it applies |
| :-- | :-- |
| `hover:` | The pointer is on it |
| `active:` | It's pressed |
| `focus:` | It has the focus |
| `focus-visible:` | It has the focus, and the browser shows it: the keyboard got there |
| `focus-within:` | Something inside it has the focus |
| `visited:` | The link was opened before |
| `target:` | The page's address ends with its `#id` |

## Fields {#fields}

[Fields](/states#form-states) explains these.

| Variant | When it applies |
| :-- | :-- |
| `disabled:` `enabled:` | It can't, or can, be used |
| `checked:` `indeterminate:` | A checkbox is on, or half on |
| `default:` | It's the one chosen from the start |
| `valid:` `invalid:` | What's in it is right, or wrong |
| `user-valid:` `user-invalid:` | The same, once someone has filled it in |
| `required:` `optional:` | It must, or needn't, be filled in |
| `in-range:` `out-of-range:` | Its number is inside, or outside, `min` and `max` |
| `read-only:` | It can't be edited |
| `placeholder-shown:` | It's empty, so its hint shows |
| `autofill:` | The browser filled it in |

## Open, closed {#open}

| Variant | When it applies |
| :-- | :-- |
| `open:` | A `<details>`, a dialog or a popover is open |
| `popover-open:` | A popover is open |
| `fullscreen:` | It fills the screen |
| `inert:` | It's turned off with `inert` |

## Place in a list {#place}

[First, last, odd, even](/position) explains these.

| Variant | Which one |
| :-- | :-- |
| `first:` `last:` `only:` | The first, the last, the only one |
| `odd:` `even:` | Every second one |
| `nth-*:` `nth-last-*:` | By number: `nth-3:`, `nth-[3n]:` |
| `first-of-type:` `last-of-type:` `only-of-type:` `nth-of-type-*:` `nth-last-of-type-*:` | The same, counting one kind of tag |
| `empty:` | One with nothing in it |

## Around it and inside it {#around}

[Group, peer, has](/group-peer-has) explains these. After the dash comes any state from the parts above, an `aria-` or `data-` attribute, or a selector in brackets.

| Variant | When it applies |
| :-- | :-- |
| `group-*:` | The element around it with `group` is in that state |
| `peer-*:` | The element before it with `peer` is |
| `has-*:` | Something inside it is |
| `in-*:` | Anything around it is |
| `not-*:` | It's **not** so |
| `*:` | Styles each child |
| `**:` | Styles everything inside |

## Attributes {#attributes}

[Data, ARIA, selectors](/attribute-variants) explains these.

| Variant | When it applies |
| :-- | :-- |
| `aria-*:` | An ARIA attribute is true: `aria-expanded:` |
| `data-*:` | It has that attribute: `data-open:`, `data-[state=open]:` |
| `[…]:` | Any selector: `[&_a]:`, `[&>li]:` |

## Screen and box {#screen}

[Responsive design](/responsive-design) explains these.

| Variant | When it applies |
| :-- | :-- |
| `sm:` `md:` `lg:` `xl:` `2xl:` | The screen is this wide, or wider |
| `max-*:` `min-*:` | It's narrower: `max-md:`. Or any width: `min-[900px]:` |
| `@xs:` `@sm:` `@md:` `@lg:` `@xl:` `@*xl:` `@*xs:` | The box around it is this wide |
| `@max-*:` `@min-*:` | The box is narrower, or any width |

## Device and settings {#device}

[Device and settings](/media-queries) explains these.

| Variant | When it applies |
| :-- | :-- |
| `dark:` | Dark mode is on |
| `motion-safe:` `motion-reduce:` | Movement is fine, or people asked for less |
| `contrast-more:` `contrast-less:` | People asked for more, or less, contrast |
| `forced-colors:` `inverted-colors:` | Windows' high contrast, or inverted colors |
| `pointer-coarse:` `pointer-fine:` `pointer-none:` | The main pointer is a finger, a mouse, or there's none |
| `any-pointer-coarse:` `any-pointer-fine:` `any-pointer-none:` | The same, for any pointer the device has |
| `portrait:` `landscape:` | Taller than wide, or wider than tall |
| `print:` | It's printed |
| `noscript:` | JavaScript is off |
| `rtl:` `ltr:` | The text runs from the right, or from the left |
| `supports-*:` | The browser can do it: `supports-[display:grid]:` |
| `starting:` | The moment it appears |

## While scrolling {#scrolling}

[While scrolling](/media-queries#scroll-state) explains these.

| Variant | When it applies |
| :-- | :-- |
| `stuck:` `stuck-*:` | A `sticky` element is held at an edge |
| `snapped:` `snapped-*:` | The row stopped on this card |
| `scrollable:` `scrollable-*:` | There's more to see |

## A part of it {#parts}

[Before, after, placeholder](/pseudo-elements) explains these.

| Variant | What it styles |
| :-- | :-- |
| `before:` `after:` | An extra box in it |
| `placeholder:` | The hint in an empty field |
| `selection:` | Selected text |
| `marker:` | The dots or numbers of a list |
| `file:` | The button of a file field |
| `first-letter:` `first-line:` | The first letter, or line |
| `backdrop:` | What's behind a dialog |
| `details-content:` | The part of a `<details>` that opens |

## On React Native {#on-react-native}

`active:`, `focus:`, `disabled:`, `dark:`, the screen sizes, `aria-` and `data-` with a value work. [The details](/variants#on-react-native).
