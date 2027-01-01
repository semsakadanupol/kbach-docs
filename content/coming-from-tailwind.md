---
title: Coming from Tailwind CSS
nav: Coming from Tailwind CSS
description: The class names are the same as in Tailwind CSS v4.3. Here is everything that isn't.
---

You can keep writing `flex`, `p-4`, `md:hover:underline`, `w-[37px]` and `bg-black/50`. Three things are different from the first day:

1. **Colors** go from `1` to `12`.
2. **Settings** are in `kbach.config.js`, not in CSS.
3. **There's no `@apply`.** Use [Compose](/compose).

## Colors {#color-shades}

| Tailwind CSS | Kbach |
| :-- | :-- |
| `bg-blue-500` | `bg-blue-6` |
| `text-gray-900` | `text-gray-10` |
| `border-slate-200` | `border-slate-3` |

[The whole list](/common-mistakes#shades-from-50-to-950). You needn't learn it: the terminal, the [VS Code extension](/editor-setup) and the [Playground](/playground) tell you the right one. The colors are Kbach's own, so they aren't exactly the same.

## Setup {#setup}

| Tailwind CSS | Kbach |
| :-- | :-- |
| `@import "tailwindcss"` | Import `kbach.css`, which [the plugin writes](/web) |
| `@theme { --color-brand: … }` | [`extend.colors`](/theme-colors) |
| `--animate-*` and `@keyframes` | [`extend.animation` and `extend.keyframes`](/animations) |
| `@apply` | [`compose`](/compose) |

## Only in Kbach {#only-in-kbach}

- [One variant for many classes](/variants#variant-groups): `hover:(bg-sky-8 shadow-lg)`
- [About fifty animations](/ready-made-animations): `animate-fade-in-up`, `stagger-100`, `animate-on-view`
- [Sizes that grow with the screen, and room for a phone's notch](/fluid-sizes): `text-fluid-5xl`, `pb-safe`
- [Menus beside their button](/anchored-popups): `anchored/menu`
- [Columns that fit](/grid#fit): `grid-cols-fit-64`
- [A look while it's stuck](/media-queries#scroll-state): `stuck:shadow-lg`
- [`prose`](/prose), built in, with no plugin. Colors follow the text, so there's no `prose-invert`
- [Cut shapes](/effects#clip), [other corners](/borders#corner-shape), [gradient text](/typography#gradient-text)
- [Phone apps](/react-native), with the same names

## Small differences {#behavior}

- `h-screen` is `100dvh`, not `100vh`, so a page isn't cut off by a phone's address bar.
- `disabled:` always wins over other states.
- `theme()` doesn't work in brackets. `--spacing(4)` and `--alpha(…)` do.
- `rotate-none` and `scale-none` take off every transform.
- `divide-x` draws on the left and right sides, also in a page that runs from the right.

## If you know version 3 {#values-follow-tailwind-css-v43}

Kbach has version 4's values:

- `rounded-sm`, `shadow-sm` and `blur-sm` are one size bigger than they were. The old ones end in `-xs`.
- `ring` is 1px, in the text's color.
- `outline-2` draws a line by itself.
- `transition` doesn't include width and height. `transition-all` does.

---

Tailwind CSS is a trademark of Tailwind Labs Inc. Kbach is an independent project and is not affiliated with, sponsored by, or endorsed by Tailwind Labs. Kbach's default theme values derived from Tailwind CSS are used under the MIT License; see `THIRD_PARTY_NOTICES.md` in each package.
