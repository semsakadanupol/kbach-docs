---
title: Variants
description: A word in front of a class that says when it applies, on hover, on a wide screen, in dark mode.
---

```preview mark="hover:bg-indigo-8 sm:px-10 dark:bg-indigo-8"
<button class="rounded-lg bg-indigo-7 px-5 py-3 font-semibold text-white hover:bg-indigo-8 sm:px-10 dark:bg-indigo-8" type="button">Save</button>
```

`bg-indigo-7` is the button's color, always. `hover:bg-indigo-8` is its color **while the pointer is on it**, `sm:px-10` makes it wider **on screens from 640px**, and `dark:bg-indigo-8` changes it **in dark mode**.

The word before the colon is a **variant**. Any class can come after it.

## Find the variant you need {#learn-each-kind}

| It depends on… | Like | Page |
| :-- | :-- | :-- |
| What someone does to it | `hover:` `focus-visible:` `active:` `disabled:` | [Hover, focus, states](/states) |
| How wide the screen is | `sm:` `md:` `max-md:` `@md:` | [Responsive design](/responsive-design) |
| The device, or its settings | `dark:` `print:` `pointer-coarse:` | [Device and settings](/media-queries) |
| Something around it or in it | `group-hover:` `peer-checked:` `has-checked:` | [Group, peer, has](/group-peer-has) |
| Its place in a list | `first:` `last:` `odd:` | [First, last, odd, even](/position) |
| An attribute | `aria-expanded:` `data-open:` | [Data, ARIA, selectors](/attribute-variants) |

And some variants style a part of the element, like `before:` and `placeholder:`: [Before, after, placeholder](/pseudo-elements).

## Two conditions {#how-variants-work}

Put one variant after another, and both must be true. `dark:hover:bg-sky-4` is for hover, in dark mode. The order doesn't matter, except with [`*:`](/group-peer-has#every-child).

`not-` turns one around: `not-hover:`, `not-first:`, `not-dark:`.

## Several classes, one variant {#variant-groups}

Write the variant once, and put the classes in brackets:

```preview mark="hover:(bg-indigo-8 shadow-lg -translate-y-1)"
<button class="rounded-lg bg-indigo-7 px-5 py-3 font-semibold text-white transition hover:(bg-indigo-8 shadow-lg -translate-y-1)" type="button">Point at me</button>
```

It means the same as `hover:bg-indigo-8 hover:shadow-lg hover:-translate-y-1`. You can also:

- put a group in a group: `md:(px-8 hover:(bg-sky-8 shadow-lg))`
- use more than one variant: `dark:hover:(bg-sky-4 text-black)`
- break it over several lines.

Next.js needs [one more step](/installation#next-groups) for groups. Everywhere else they work as they are.

## Which class wins {#which-class-wins}

The order you write classes in makes no difference. A class with a variant wins over one without. Between two variants, the one lower in this list wins:

1. `first:`, `last:`, `odd:`, `even:`, `nth-*`
2. `open:`, `inert:`
3. `hover:`, `focus:`, `focus-visible:`, `active:`, then the form states and `aria-*`
4. `has-*`, `not-*`, `data-*`, `before:`, `after:`, `*:`
5. `group-*`, `peer-*`, `in-*`
6. `dark:`
7. `motion-safe:`, `print:` and the other device variants
8. Screen sizes, smallest first, then `max-*`, `@md:`, `stuck:` and `supports-*`
9. `starting:`

With two variants on one class, the lower one counts. If that's a tie, the other one decides: `dark:active:` wins over `dark:hover:`.

Two exceptions: `disabled:` wins over every other state, and a class with [`!`](/utility-classes#important) wins over everything.

## On React Native {#on-react-native}

| Variant | When it applies |
| :-- | :-- |
| `active:` | A `Pressable` is pressed |
| `dark:` | The phone, or your app, is in dark mode |
| `sm:`, `md:`…, `max-md:`, `min-[500px]:` | The app's window is that wide |
| `focus:` | The element has focus |
| `disabled:` | The element has the `disabled` prop |
| `aria-selected:`, `data-[state=open]:` and others like them | The element has that prop |
| `hover:` | A mouse or a trackpad is on it. Never with a finger |

`not-` works before `dark:` and the screen sizes. The other variants do nothing on a phone.

`disabled:`, `aria-` and `data-` look at the element's **own** props. In a disabled `Pressable`, give the `Text` the prop too: `<Text disabled className="disabled:text-gray-5">`.
