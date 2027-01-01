---
title: Text
nav: Text
description: The font, size, weight, color and spacing of text.
---

```preview mark="text-3xl font-bold tracking-tight leading-relaxed text-gray-8 text-gray-12"
<div>
  <h2 class="text-3xl font-bold tracking-tight text-gray-12 dark:text-white">Welcome to Kampot</h2>
  <p class="mt-2 leading-relaxed text-gray-8 dark:text-gray-3">A quiet town by the river, known for its pepper and its old streets.</p>
</div>
```

Most text needs three choices: a **size**, a **weight** and a **color**.

> [!NOTE] A heading looks like plain text
> Kbach's [reset](/reset) gives `<h1>` to `<h6>` the size and weight of a paragraph. The tag says what the text is, for search engines and screen readers. The classes say how it looks.

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| Bigger or smaller text | `text-xl`, `text-sm` |
| Bold | `font-semibold`, `font-bold` |
| Softer text | `text-gray-7` |
| Text in the middle | `text-center` |
| More room between lines | `leading-relaxed` |
| A small label in capitals | `text-xs font-semibold tracking-wide uppercase` |
| Numbers that line up | `tabular-nums` |
| A headline that's smaller on a phone | [`text-fluid-5xl`](/fluid-sizes) |
| A long line that ends with … | [`truncate`](/text-wrapping#truncate) |

## Size {#font-size}

```preview mark="text-sm text-base text-xl text-3xl text-5xl"
<div class="space-y-2 font-medium text-gray-12 dark:text-white">
  <p class="text-sm">text-sm, 14px</p>
  <p class="text-base">text-base, 16px</p>
  <p class="text-xl">text-xl, 20px</p>
  <p class="text-3xl">text-3xl, 30px</p>
  <p class="text-5xl">text-5xl</p>
</div>
```

`text-base` is the normal size. Every size brings a line height that suits it. To change both at once, use a slash: `text-sm/6` is 14px text on 24px lines.

The sizes are in `rem`, so they follow the text size a reader sets in their browser.

::classes text-xs text-sm text-base text-lg text-xl text-2xl text-3xl text-4xl text-5xl text-6xl text-7xl text-8xl text-9xl text-[15px] text-sm/6 text-lg/tight text-base/[1.75]

## Weight {#font-weight}

```preview mark="font-normal font-medium font-semibold font-bold"
<div class="space-y-1 text-xl text-gray-12 dark:text-white">
  <p class="font-normal">font-normal for reading</p>
  <p class="font-medium">font-medium for labels</p>
  <p class="font-semibold">font-semibold for buttons</p>
  <p class="font-bold">font-bold for headings</p>
</div>
```

Do two weights look the same? Then the font doesn't have one of them.

::classes font-thin font-extralight font-light font-normal font-medium font-semibold font-bold font-extrabold font-black font-[550]

## Color {#text-color}

`text-` and any color from the [palette](/colors). On a white page, these cover almost everything:

```preview mark="text-gray-12 text-gray-8 text-gray-7"
<div class="space-y-1 text-lg">
  <p class="font-semibold text-gray-12 dark:text-white">text-gray-12 for headings</p>
  <p class="text-gray-8 dark:text-gray-3">text-gray-8 for paragraphs</p>
  <p class="text-gray-7 dark:text-gray-4">text-gray-7 for small notes</p>
</div>
```

::classes text-black text-white text-gray-{1,3,6,9,12} text-sky-{1..12} text-sky-6/50 text-inherit text-current text-transparent

## Room between lines {#line-height}

A long paragraph reads better with more room, and a big heading with less:

```preview mark="leading-tight leading-relaxed"
<div class="grid gap-6 text-sm text-gray-12 sm:grid-cols-2 dark:text-gray-2">
  <p class="leading-tight">leading-tight. The river runs through the middle of the town, and in the evening the boats come back one after another with their lamps on.</p>
  <p class="leading-relaxed">leading-relaxed. The river runs through the middle of the town, and in the evening the boats come back one after another with their lamps on.</p>
</div>
```

A name is a multiple of the text's size. A number is a fixed height: `leading-6` is 24px. For easy reading, also keep the lines [short](/sizing#min-and-max-width) with `max-w-prose`.

::classes leading-none leading-tight leading-snug leading-normal leading-relaxed leading-loose leading-4 leading-6 leading-8 leading-[1.1]

## Room between letters {#letter-spacing}

Tighten a big heading. Loosen small capitals:

```preview mark="tracking-tight tracking-wide"
<div class="text-gray-12 dark:text-white">
  <p class="text-xs font-semibold tracking-wide uppercase">New arrivals</p>
  <p class="text-3xl font-bold tracking-tight">Made by hand in Siem Reap</p>
</div>
```

::classes tracking-tighter tracking-tight tracking-normal tracking-wide tracking-wider tracking-widest tracking-[.2em]

## Font {#font-family}

```preview mark="font-sans font-serif font-mono"
<div class="space-y-2 text-lg text-gray-12 dark:text-white">
  <p class="font-sans">font-sans, for most pages</p>
  <p class="font-serif">font-serif, like a book</p>
  <p class="font-mono">font-mono, for code</p>
</div>
```

These are fonts already on the reader's computer. With no class, the browser picks one, often a serif, so put `font-sans` on `<body>`. To add your own, see [Fonts](/fonts).

::classes font-sans font-serif font-mono

## Left, right or centered {#text-align}

`text-start` and `text-end` swap in right-to-left languages. Center a heading or a short message, not a paragraph.

::classes text-left text-center text-right text-justify text-start text-end

## Underline {#text-decoration}

Kbach's reset takes the blue and the underline off links. In a paragraph, give them back, so people can see what's a link:

```preview mark="underline decoration-2 underline-offset-4 decoration-sky-6"
<p class="text-lg text-gray-12 dark:text-white">Read about the <a href="#text-decoration" class="font-medium underline decoration-sky-6 decoration-2 underline-offset-4">old market</a> first.</p>
```

::classes underline overline line-through no-underline decoration-sky-6 decoration-solid decoration-double decoration-dotted decoration-dashed decoration-wavy decoration-0 decoration-1 decoration-2 decoration-4 decoration-from-font decoration-auto underline-offset-1 underline-offset-2 underline-offset-4 underline-offset-8 underline-offset-auto

## Capitals and italics {#text-transform}

Write the text normally and let the class change how it looks: `uppercase` shows "save" as SAVE.

::classes uppercase lowercase capitalize normal-case italic not-italic

## Numbers that line up {#tabular-nums}

```preview mark="tabular-nums"
<div class="grid max-w-xs grid-cols-2 gap-6 text-right text-gray-12 dark:text-white">
  <div><p>1,111.11</p><p>9,999.99</p></div>
  <div class="tabular-nums"><p>1,111.11</p><p>9,999.99</p></div>
</div>
```

On the right, every digit has the same width. Use it for prices, and for a clock that shouldn't jiggle.

::classes tabular-nums proportional-nums normal-nums lining-nums oldstyle-nums slashed-zero ordinal diagonal-fractions stacked-fractions

## Color in the letters {#gradient-text}

`text-gradient` shows the box's [gradient](/backgrounds#gradients) through the letters:

```preview mark="text-gradient w-fit"
<p class="w-fit bg-linear-to-r from-sky-6 to-pink-6 text-4xl font-bold text-gradient">Colorful letters</p>
```

`w-fit` keeps the box as wide as the text. In a wider box you'd see only the first color.

::classes text-gradient

### An outline {#text-outline}

```preview mark="text-stroke-2 text-stroke-4 text-stroke-violet-6 text-transparent"
<div class="space-y-1 text-5xl font-black">
  <p class="text-stroke-4 text-stroke-violet-6 text-white">Outlined</p>
  <p class="text-stroke-2 text-stroke-violet-6 text-transparent">Hollow</p>
</div>
```

Give the line a color, or it takes the text's own. Keep it for big, bold text.

::classes text-stroke text-stroke-0 text-stroke-1 text-stroke-2 text-stroke-4 text-stroke-[0.05em] text-stroke-violet-6 text-stroke-black/50

## An icon in a line of text {#vertical-align}

`align-middle` moves an inline icon or badge to the middle of the line. For an icon beside a label, [`flex items-center`](/flexbox#align) is easier. In a table, these place a cell's content.

::classes align-baseline align-top align-middle align-bottom align-text-top align-text-bottom align-sub align-super align-[4px]

## Smoother or narrower letters {#font-smoothing}

`antialiased` draws thinner letters on a Mac. `font-stretch-*` picks a narrower or wider cut, in a font that has one.

::classes antialiased subpixel-antialiased font-stretch-normal font-stretch-condensed font-stretch-expanded font-stretch-50%

## On React Native {#react-native}

Put these on a `<Text>`: a `View` doesn't pass them down to the text inside it. A custom font's bold is a font of its own; see [Fonts](/fonts).
